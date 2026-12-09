// Solana JSON-RPC client for one lookup (port of analysis/rpc.py as used by analysis/lookup.py).
// - Every HTTP attempt is one call: it is reserved from today's budget (DAILY_RPC_CAP) before it is sent.
// - 429, 5xx, timeouts and connection errors are retried with backoff (up to 5 tries), never past the lookup's deadline.
//   A provider rate limit inside a 200 answer (-32429, 429, -32005) is retried too. Unlike rpc.py, 400/401/403/404 are
//   not retried: they do not change within seconds.
// - 8 rate-limited answers in a row stop the lookup (rpc.py's rule), as Stop("rate-limited repeatedly").
// - 5 calls per second per lookup (lookup.py shares 5/s across lookup processes).
// - The URL holds the key: it is never logged, and errors carry a class name or a status code only.
import { RPC_GAP_MS, RPC_REQUEST_TIMEOUT_MS } from "./config.js";

export class Stop extends Error {
  constructor(why) {
    super(why);
    this.name = "Stop";
  }
}

/** Returned (not thrown) when the RPC answers with an error or gives up. */
export class RpcErr {
  constructor(code, message = "") {
    this.code = code;
    this.message = String(message).slice(0, 200);
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function makeRpc({ url, store, cap, deadline }) {
  const st = { calls: 0, byMethod: {}, statuses: {}, retries: 0, rateLimited: 0, consec429: 0, nextT: 0 };

  async function slot() {
    const now = Date.now();
    const t = Math.max(now, st.nextT);
    st.nextT = t + RPC_GAP_MS;
    if (t > now) await sleep(t - now);
  }

  async function call(method, params) {
    const body = JSON.stringify({ jsonrpc: "2.0", id: 1, method, params });
    for (let attempt = 0; attempt < 5; attempt++) {
      if (Date.now() >= deadline) return new RpcErr("timeout");
      if (!(await store.take("rpc", 1, cap))) throw new Stop("RPC call cap reached");
      st.calls += 1;
      st.byMethod[method] = (st.byMethod[method] ?? 0) + 1;
      if (attempt) st.retries += 1;
      await slot();
      let r = null;
      let code;
      try {
        const left = Math.max(1000, Math.min(RPC_REQUEST_TIMEOUT_MS, deadline - Date.now()));
        r = await fetch(url, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body,
          signal: AbortSignal.timeout(left),
        });
        code = String(r.status);
      } catch (e) {
        code = "exc:" + (e?.name ?? "Error"); // the message can hold the URL: class name only
        r = null;
      }
      st.statuses[code] = (st.statuses[code] ?? 0) + 1;
      if (code === "429") {
        st.rateLimited += 1;
        st.consec429 += 1;
      } else {
        st.consec429 = 0;
      }
      if (st.consec429 >= 8) throw new Stop("rate-limited repeatedly");
      if (r && r.status === 200) {
        let j;
        try {
          j = await r.json();
        } catch (e) {
          return new RpcErr("bad_json", e?.name ?? "Error");
        }
        if (j && typeof j === "object" && j.error) {
          const c = j.error.code;
          if (c === -32429 || c === 429 || c === -32005) {
            st.rateLimited += 1;
            st.consec429 += 1;
            if (st.consec429 >= 8) throw new Stop("rate-limited repeatedly");
            const wait = 2 ** attempt * 1000;
            if (Date.now() + wait >= deadline) return new RpcErr("timeout");
            await sleep(wait);
            continue;
          }
          return new RpcErr(c, j.error.message ?? "");
        }
        return j ? j.result : null;
      }
      if (r) {
        try {
          await r.arrayBuffer(); // free the connection
        } catch {
          /* ignore */
        }
      }
      if (r && [400, 401, 403, 404].includes(r.status)) return new RpcErr("http_" + r.status);
      const wait = Math.min(30, 2 ** attempt * (code === "429" ? 2 : 1)) * 1000;
      if (Date.now() + wait >= deadline) return new RpcErr("timeout");
      await sleep(wait);
    }
    return new RpcErr("gave_up", "no answer after 5 tries");
  }

  return { call, state: st };
}
