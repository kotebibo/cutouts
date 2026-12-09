// Limits and result cache. With UPSTASH_REDIS_REST_URL + _TOKEN (or the Marketplace's KV_REST_API_URL + _TOKEN) they are
// shared by every instance through Upstash's REST API; otherwise (or when a Redis call fails) each instance keeps its own
// counters in memory and the response says the limits are approximate (header x-lookup-limits).
//
// Keys (all expire on their own):
//   lk:v:<visitor hash>       sorted set of lookup start times (ms), sliding window per visitor
//   lk:d:rpc:<YYYY-MM-DD>     RPC calls made that UTC day (every HTTP attempt, reserved before it is sent)
//   lk:d:cg:<YYYY-MM-DD>      CoinGecko calls made that UTC day
//   lk:r:<version>:<token>    a complete result, 24 hours
//   lk:off                    when set to anything, the route answers 503 (switch without a redeploy)
import { createHash, randomUUID } from "node:crypto";

const REDIS_TIMEOUT_MS = 2500;
const DAY_KEY_TTL_S = 3 * 86400;

// ---------------------------------------------------------------- memory fallback (per instance)
const mem = {
  visitors: new Map(), // key -> [start ms]
  days: new Map(), // "rpc:2026-12-09" -> calls
  results: new Map(), // key -> {until, body}
};

export const utcDay = (ms = Date.now()) => new Date(ms).toISOString().slice(0, 10);

/** A visitor key: the client IP (IPv6 per /64, as web/scripts/serve.mjs), hashed so no address is stored. */
export function visitorKey(ip) {
  let k = String(ip || "unknown").trim().toLowerCase();
  if (k.startsWith("::ffff:")) k = k.slice(7);
  if (k.includes(":")) {
    const [a, b] = k.split("::");
    const left = a ? a.split(":") : [];
    const right = b !== undefined && b ? b.split(":") : [];
    const full = k.includes("::") ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right] : k.split(":");
    k = full.slice(0, 4).join(":") + "::/64";
  }
  return createHash("sha256").update("cutouts-lookup:" + k).digest("hex").slice(0, 24);
}

class RedisError extends Error {
  constructor(code) {
    super(code);
    this.name = "RedisError";
  }
}

export class Store {
  constructor(s) {
    this.url = s.redisUrl;
    this.token = s.redisToken;
    this.shared = Boolean(this.url && this.token);
    this.degraded = false; // a Redis call failed during this request: memory was used for it
  }

  /** "shared" or "approximate", for the x-lookup-limits header. */
  get mode() {
    return this.shared && !this.degraded ? "shared" : "approximate";
  }

  async _post(path, body) {
    let r;
    try {
      r = await fetch(this.url + path, {
        method: "POST",
        headers: { authorization: `Bearer ${this.token}`, "content-type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
      });
    } catch (e) {
      throw new RedisError("fetch:" + (e?.name ?? "Error"));
    }
    if (!r.ok) throw new RedisError("http:" + r.status);
    let j;
    try {
      j = await r.json();
    } catch {
      throw new RedisError("json");
    }
    return j;
  }

  /** One transaction (Upstash /multi-exec) or a pipeline (/pipeline): [[cmd, ...args], ...] -> [result, ...]. */
  async _many(cmds, atomic = false) {
    const j = await this._post(atomic ? "/multi-exec" : "/pipeline", cmds);
    if (!Array.isArray(j)) throw new RedisError("shape");
    return j.map((x) => {
      if (x && typeof x === "object" && "error" in x) throw new RedisError("cmd");
      return x?.result;
    });
  }

  async _one(cmd) {
    const j = await this._post("", cmd);
    if (j && typeof j === "object" && "error" in j) throw new RedisError("cmd");
    return j?.result;
  }

  async _try(redisFn, memFn) {
    if (this.shared && !this.degraded) {
      try {
        return await redisFn();
      } catch (e) {
        this.degraded = true;
        console.error(`lookup store: ${e?.name ?? "Error"} ${e instanceof RedisError ? e.message : ""}`.trim());
      }
    }
    return memFn();
  }

  // ------------------------------------------------------------ kill switch
  async isOff() {
    return this._try(
      async () => (await this._one(["GET", "lk:off"])) !== null,
      () => false,
    );
  }

  // ------------------------------------------------------------ per visitor
  /** Counts one lookup for the visitor unless the window is full. -> {ok, retryAfterS} */
  async visitorHit(key, limit, windowS) {
    const now = Date.now();
    const win = windowS * 1000;
    return this._try(
      async () => {
        const k = `lk:v:${key}`;
        const member = `${now}-${randomUUID().slice(0, 8)}`;
        const [, , n] = await this._many(
          [
            ["ZREMRANGEBYSCORE", k, "0", String(now - win)],
            ["ZADD", k, String(now), member],
            ["ZCARD", k],
            ["PEXPIRE", k, String(win)],
          ],
          true,
        );
        if (Number(n) <= limit) return { ok: true, retryAfterS: 0 };
        // over the limit: this attempt does not count; the wait runs from the oldest lookup still in the window
        const [, first] = await this._many([
          ["ZREM", k, member],
          ["ZRANGE", k, "0", "0", "WITHSCORES"],
        ]);
        const oldest = Array.isArray(first) && first.length >= 2 ? Number(first[1]) : now;
        return { ok: false, retryAfterS: Math.max(1, Math.ceil((oldest + win - now) / 1000)) };
      },
      () => {
        const list = (mem.visitors.get(key) || []).filter((t) => now - t < win);
        if (list.length >= limit) {
          mem.visitors.set(key, list);
          return { ok: false, retryAfterS: Math.max(1, Math.ceil((list[0] + win - now) / 1000)) };
        }
        list.push(now);
        mem.visitors.set(key, list);
        if (mem.visitors.size > 50_000) mem.visitors.clear();
        return { ok: true, retryAfterS: 0 };
      },
    );
  }

  // ------------------------------------------------------------ daily budgets
  /** Calls already made today of one kind ("rpc" or "cg"). */
  async used(kind) {
    const day = utcDay();
    return this._try(
      async () => Number((await this._one(["GET", `lk:d:${kind}:${day}`])) ?? 0) || 0,
      () => mem.days.get(`${kind}:${day}`) ?? 0,
    );
  }

  /** Reserves n calls of today's budget; false (nothing reserved) when that would pass the cap. */
  async take(kind, n, cap) {
    if (cap <= 0) return false;
    const day = utcDay();
    return this._try(
      async () => {
        const k = `lk:d:${kind}:${day}`;
        const [v] = await this._many([
          ["INCRBY", k, String(n)],
          ["EXPIRE", k, String(DAY_KEY_TTL_S)],
        ]);
        if (Number(v) <= cap) return true;
        await this._one(["DECRBY", k, String(n)]);
        return false;
      },
      () => {
        const k = `${kind}:${day}`;
        const v = (mem.days.get(k) ?? 0) + n;
        if (v > cap) return false;
        mem.days.set(k, v);
        if (mem.days.size > 64) for (const key of [...mem.days.keys()].slice(0, 32)) mem.days.delete(key);
        return true;
      },
    );
  }

  // ------------------------------------------------------------ result cache
  async getResult(key) {
    const memHit = () => {
      const e = mem.results.get(key);
      if (!e) return null;
      if (e.until <= Date.now()) {
        mem.results.delete(key);
        return null;
      }
      return e.body;
    };
    const local = memHit();
    if (local) return local;
    return this._try(
      async () => {
        const v = await this._one(["GET", `lk:r:${key}`]);
        if (typeof v !== "string") return null;
        try {
          return JSON.parse(v);
        } catch {
          return null;
        }
      },
      () => null,
    );
  }

  async setResult(key, body, ttlS) {
    mem.results.set(key, { until: Date.now() + ttlS * 1000, body });
    if (mem.results.size > 300) mem.results.delete(mem.results.keys().next().value);
    return this._try(
      async () => {
        await this._one(["SET", `lk:r:${key}`, JSON.stringify(body), "EX", String(ttlS)]);
        return true;
      },
      () => false,
    );
  }
}

/** Tests only: forget the memory counters (a new "instance"). */
export function resetMemory() {
  mem.visitors.clear();
  mem.days.clear();
  mem.results.clear();
}
