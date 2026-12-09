// Loads and decodes the static files written by scripts/build_data.py (see that file for the layout).
import { RECENT_FROM_SEC } from "./age";
import { decodeEntities } from "./format";

const DECODED_COLUMNS = new Set(["name", "symbol"]);

export type ColKind = "num" | "int" | "bool" | "time" | "dict" | "str";

export type ColMeta = {
  name: string;
  source: string;
  kind: ColKind;
  dtype?: string;
  null?: number | null;
  file: string;
  offset?: number;
  byte_length?: number;
  values?: string[];
  offsets_offset?: number;
  bytes_offset?: number;
  bytes_length?: number;
  min?: number;
  max?: number;
};

export type GroupInfo = { file: string; id_column: string; rows: number; columns_from_file: string[] };

export type Manifest = {
  version: string;
  generated_utc: string;
  rows: number;
  snapshot_note: string;
  core_column: string | null;
  sub_core_column: string | null;
  optional_columns_found: string[];
  cores: GroupInfo | null;
  subcores: GroupInfo | null;
  /** landing chart data (launch.json), when build-data wrote it */
  launch?: { file: string } | null;
  /** downloadable files copied into public/data (wallet_pools.csv and its column guide) */
  downloads?: { csv?: string; dictionary?: string };
  columns: ColMeta[];
  outputs: Record<string, { bytes: number; rows?: number }>;
  sources: Record<string, { file: string; modified_utc: string; bytes: number; rows: number; columns: string[] }>;
};

export type GroupRow = {
  id: number;
  label: string;
  tokens: number;
  linked_tokens?: number;
  cx: number;
  cy: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** parent core (sub-cores): parent_core_id from the file, else the most common core among its tokens */
  core_id?: number | null;
  parent_core_id?: number | null;
  confidence?: string | null;
  confidence_share_c250?: number | null;
  confidence_share_c1000?: number | null;
  merged_into?: number | null;
  share_active_7d?: number | null;
  borrowed_name_count?: number | null;
  /**
   * From related_cores.parquet (both directions), written by build-data. With shuffled_mean_names in the file, only
   * pairs above the 99th percentile of 200 shuffles are in it. An empty list: the file has no pair for this core.
   */
  related?: {
    id: number;
    shared_names?: number | null;
    shared_devs?: number | null;
    shuffled_mean_names?: number | null;
    shuffled_p99_names?: number | null;
    [k: string]: unknown;
  }[];
  /** string column in cores.parquet, used when related_cores.parquet is absent */
  related_cores?: string | null;
  /** tokens of this group in the loaded points (computed in the browser; 0 for merged / removed groups) */
  points: number;
  [k: string]: unknown;
};

type NumArray = Float32Array | Float64Array | Int8Array | Int16Array | Int32Array | Uint8Array | Uint16Array | Uint32Array;

const CTORS: Record<string, { new (b: ArrayBuffer, o: number, n: number): NumArray }> = {
  float32: Float32Array,
  float64: Float64Array,
  int8: Int8Array,
  int16: Int16Array,
  int32: Int32Array,
  uint8: Uint8Array,
  uint16: Uint16Array,
  uint32: Uint32Array,
};

const BASE = "/data/"; // absolute: the map page is /map/

async function getBuf(file: string, version: string): Promise<ArrayBuffer> {
  const r = await fetch(`${BASE}${file}?v=${version}`);
  if (!r.ok) throw new Error(`${file}: HTTP ${r.status}`);
  return r.arrayBuffer();
}

async function getJson<T>(file: string, version?: string): Promise<T> {
  const r = await fetch(`${BASE}${file}${version ? `?v=${version}` : ""}`, { cache: version ? "default" : "no-cache" });
  if (!r.ok) throw new Error(`${file}: HTTP ${r.status}`);
  return r.json() as Promise<T>;
}

/** Integer id column as Int32Array with 0 for "none" (ids are expected to be >= 1). */
function idColumn(raw: NumArray | undefined, meta: ColMeta | undefined, n: number): Int32Array | null {
  if (!raw || !meta) return null;
  const out = new Int32Array(n);
  const nul = meta.null;
  for (let i = 0; i < n; i++) {
    const v = raw[i];
    out[i] = v === nul || Number.isNaN(v) || v < 0 ? 0 : v;
  }
  return out;
}

function toGroups(doc: { rows: Record<string, unknown>[] }, idKey: string): GroupRow[] {
  return doc.rows.map((r) => ({ ...(r as object), id: Number(r[idKey]) }) as GroupRow);
}

export class Dataset {
  readonly manifest: Manifest;
  readonly n: number;
  readonly meta = new Map<string, ColMeta>();
  readonly raw = new Map<string, NumArray>();
  readonly strings = new Map<string, string[]>();

  /** interleaved x,y */
  readonly positions: Float32Array;
  readonly linked: Uint8Array;
  readonly linkedCount: number;
  readonly core: Int32Array | null;
  readonly sub: Int32Array | null;
  readonly hub: Int32Array | null;
  readonly vol: Float32Array | null;
  /** 1 = created on or after 2 Nov 2026 00:00 UTC (30 days old or less at the pull); null without creation_time */
  readonly recent: Uint8Array | null;
  readonly recentCount: number;
  readonly cores: GroupRow[];
  readonly coreById = new Map<number, GroupRow>();
  readonly subcores: GroupRow[];
  readonly subById = new Map<number, GroupRow>();
  /** linked extent */
  readonly bounds: [number, number, number, number];
  readonly fullBounds: [number, number, number, number];
  readonly unlinkedBounds: [number, number, number, number] | null;

  private addressIndex: Map<string, number> | null = null;
  private lowerNames: string[] | null = null;

  constructor(manifest: Manifest, points: ArrayBuffer, cores: GroupRow[], subcores: GroupRow[]) {
    this.manifest = manifest;
    const n = (this.n = manifest.rows);
    for (const c of manifest.columns) {
      this.meta.set(c.name, c);
      if (c.file === "points.bin" && c.dtype && c.offset !== undefined) {
        this.raw.set(c.name, new CTORS[c.dtype](points, c.offset, n));
      }
    }
    const x = this.raw.get("x")!;
    const y = this.raw.get("y")!;
    this.positions = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      this.positions[2 * i] = x[i];
      this.positions[2 * i + 1] = y[i];
    }
    const lk = this.raw.get("linked");
    this.linked = new Uint8Array(n);
    let cnt = 0;
    for (let i = 0; i < n; i++) {
      const v = lk ? lk[i] : 1;
      this.linked[i] = v === 0 ? 0 : 1;
      cnt += this.linked[i];
    }
    this.linkedCount = cnt;
    this.core = manifest.core_column ? idColumn(this.raw.get(manifest.core_column), this.meta.get(manifest.core_column), n) : null;
    this.sub = manifest.sub_core_column
      ? idColumn(this.raw.get(manifest.sub_core_column), this.meta.get(manifest.sub_core_column), n)
      : null;
    this.hub = idColumn(this.raw.get("hub_group"), this.meta.get("hub_group"), n);
    this.vol = (this.raw.get("vol24_usd") as Float32Array) ?? null;
    const ct = this.raw.get("creation_time");
    const ctMeta = this.meta.get("creation_time");
    let rc = 0;
    if (ct && ctMeta?.kind === "time") {
      const rec = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        const v = ct[i];
        rec[i] = v !== ctMeta.null && v >= RECENT_FROM_SEC ? 1 : 0; // no creation time: outside the 30-day view
        rc += rec[i];
      }
      this.recent = rec;
    } else this.recent = null;
    this.recentCount = rc;

    this.cores = cores;
    for (const c of cores) this.coreById.set(c.id, c);
    this.subcores = subcores;
    for (const s of subcores) this.subById.set(s.id, s);
    const countInto = (ids: Int32Array | null, groups: GroupRow[]) => {
      const m = new Map<number, number>();
      if (ids) for (let i = 0; i < n; i++) if (ids[i] > 0) m.set(ids[i], (m.get(ids[i]) ?? 0) + 1);
      for (const g of groups) g.points = m.get(g.id) ?? 0;
    };
    countInto(this.core, cores);
    countInto(this.sub, subcores);
    for (const s of subcores) {
      const parent = s.parent_core_id ?? s.core_id;
      s.core_id = parent === null || parent === undefined ? null : Number(parent);
    }

    const ext = (want: (i: number) => boolean): [number, number, number, number] | null => {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i < n; i++) {
        if (!want(i)) continue;
        const px = x[i], py = y[i];
        if (!Number.isFinite(px) || !Number.isFinite(py)) continue;
        if (px < x0) x0 = px;
        if (px > x1) x1 = px;
        if (py < y0) y0 = py;
        if (py > y1) y1 = py;
      }
      return x0 === Infinity ? null : [x0, y0, x1, y1];
    };
    this.bounds = ext((i) => this.linked[i] === 1) ?? [-1, -1, 1, 1];
    this.fullBounds = ext(() => true) ?? this.bounds;
    this.unlinkedBounds = ext((i) => this.linked[i] === 0);
  }

  has(name: string) {
    return this.meta.has(name);
  }

  addStrings(buf: ArrayBuffer, file: string) {
    for (const c of this.manifest.columns) {
      if (c.kind !== "str" || c.file !== file) continue;
      const offs = new Uint32Array(buf, c.offsets_offset!, this.n + 1);
      const text = new TextDecoder().decode(new Uint8Array(buf, c.bytes_offset!, c.bytes_length!));
      const arr = new Array<string>(this.n);
      for (let i = 0; i < this.n; i++) arr[i] = text.slice(offs[i], offs[i + 1]);
      // some names and symbols arrive HTML-encoded ("Johnson &amp; Johnson"): decoded once here for panel, search and labels
      if (DECODED_COLUMNS.has(c.name)) for (let i = 0; i < this.n; i++) if (arr[i].includes("&")) arr[i] = decodeEntities(arr[i]);
      this.strings.set(c.name, arr);
    }
    this.addressIndex = null;
    this.lowerNames = null;
  }

  str(name: string, i: number): string | null {
    const a = this.strings.get(name);
    return a ? a[i] : null;
  }

  name(i: number) {
    return this.str("name", i) || this.str("symbol", i) || "";
  }

  address(i: number) {
    return this.str("token_address", i) ?? "";
  }

  num(name: string, i: number): number | null {
    const a = this.raw.get(name);
    const m = this.meta.get(name);
    if (!a || !m) return null;
    const v = a[i];
    if (Number.isNaN(v) || (m.null !== null && m.null !== undefined && v === m.null)) return null;
    return v;
  }

  /** Decoded value of any column for row i (dictionary -> string, time -> epoch seconds, bool -> boolean). */
  value(name: string, i: number): string | number | boolean | null {
    const m = this.meta.get(name);
    if (!m) return null;
    if (m.kind === "str") return this.str(name, i);
    const v = this.num(name, i);
    if (v === null) return null;
    if (m.kind === "dict") return m.values?.[v] ?? null;
    if (m.kind === "bool") return v === 1;
    return v;
  }

  findAddress(addr: string): number {
    const a = this.strings.get("token_address");
    if (!a) return -1;
    if (!this.addressIndex) {
      this.addressIndex = new Map();
      a.forEach((s, i) => this.addressIndex!.set(s, i));
    }
    return this.addressIndex.get(addr) ?? -1;
  }

  /** Name / symbol substring and address prefix search. Prefix matches rank first. `keep` limits the rows searched. */
  search(q: string, limit = 30, keep?: (i: number) => boolean): number[] {
    const query = q.trim().toLowerCase();
    if (!query) return [];
    const names = this.strings.get("name");
    const syms = this.strings.get("symbol");
    const addrs = this.strings.get("token_address");
    if (!this.lowerNames && names) {
      this.lowerNames = names.map((s, i) => (s + " " + (syms ? syms[i] : "")).toLowerCase());
    }
    const prefix: number[] = [];
    const inner: number[] = [];
    const ln = this.lowerNames;
    if (ln) {
      for (let i = 0; i < this.n && prefix.length < limit; i++) {
        if (keep && !keep(i)) continue;
        const p = ln[i].indexOf(query);
        if (p === 0) prefix.push(i);
        else if (p > 0 && inner.length < limit) inner.push(i);
      }
    }
    const out = [...prefix, ...inner];
    if (addrs && query.length >= 4 && !/\s/.test(query) && out.length < limit) {
      const raw = q.trim();
      for (let i = 0; i < this.n && out.length < limit; i++) if ((!keep || keep(i)) && addrs[i].startsWith(raw)) out.push(i);
    }
    return Array.from(new Set(out)).slice(0, limit);
  }

  rowsWhere(col: Int32Array, id: number): number[] {
    const out: number[] = [];
    for (let i = 0; i < this.n; i++) if (col[i] === id) out.push(i);
    return out;
  }
}

export type LoadProgress = (stage: string) => void;

type GroupDoc = { rows: Record<string, unknown>[] };
type Parts = { manifest: Manifest; points: ArrayBuffer; coresDoc: GroupDoc | null; subsDoc: GroupDoc | null };

let early: Promise<Parts> | null = null;

async function fetchParts(): Promise<Parts> {
  const manifest = await getJson<Manifest>("manifest.json");
  const v = manifest.version;
  const [points, coresDoc, subsDoc] = await Promise.all([
    getBuf("points.bin", v),
    manifest.cores ? getJson<GroupDoc>(manifest.cores.file, v) : Promise.resolve(null),
    manifest.subcores ? getJson<GroupDoc>(manifest.subcores.file, v) : Promise.resolve(null),
  ]);
  return { manifest, points, coresDoc, subsDoc };
}

/**
 * Starts fetching the manifest, points and group tables. The landing calls it as soon as its script runs, so the data
 * downloads while the map code (deck.gl) does; loadDataset then picks up the same requests.
 */
export function prefetchDataset(): Promise<Parts> {
  if (!early) {
    early = fetchParts();
    early.catch(() => {
      early = null; // a failed prefetch is retried by the next load
    });
  }
  return early;
}

/** Loads manifest + numeric points + group tables. Strings are loaded separately with loadStrings. */
export async function loadDataset(progress: LoadProgress): Promise<Dataset> {
  progress("points");
  const { manifest, points, coresDoc, subsDoc } = await prefetchDataset();
  early = null; // the buffers now belong to this Dataset; another load fetches again
  const cores = coresDoc ? toGroups(coresDoc, "core_id") : [];
  const subs = subsDoc ? toGroups(subsDoc, "sub_core_id") : [];
  return new Dataset(manifest, points, cores, subs);
}

export async function loadStrings(ds: Dataset, file: string): Promise<boolean> {
  if (!ds.manifest.outputs[file]) return false;
  const buf = await getBuf(file, ds.manifest.version);
  ds.addStrings(buf, file);
  return true;
}
