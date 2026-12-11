"use client";

import "./map.css";
import { MAP_LEDE } from "@/lib/copy";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LinearInterpolator } from "@deck.gl/core";
import MapView, { type MapViewState } from "./MapView";
import SearchBox from "./SearchBox";
import DetailsPanel from "./DetailsPanel";
import { loadDataset, loadStrings, type Dataset, type GroupRow } from "@/lib/data";
import { computeColoring, css, type ColorMode, type LegendItem } from "@/lib/colors";
import { activityTitle } from "@/lib/activity";
import { int } from "@/lib/format";
import { readUrl, writeUrl, type UrlState } from "@/lib/url";
import { resolveCoreId } from "@/lib/groups";
import { recentInGroup, viewCounts, type AgeMode } from "@/lib/age";
import { ATTRIBUTION, COINGECKO_URL, DATASET_CAVEAT, DATASET_DESC, DISCLAIMER } from "@/lib/dataset";
import { BADGE_LABEL, confirmedCoreIds, familyColumn } from "@/lib/launch";
import { F, Tagged } from "@/lib/Fact";
import {
  COLOUR_SLOTS,
  CORE_MIN_RUNS,
  CORE_MIN_TOKENS,
  FAMILY_BUYER_OVERLAP_MIN_PCT,
  LOUVAIN_RUNS,
  PULL_DATE_TEXT,
  RECENT_DAYS,
  RECENT_FROM_TEXT,
  SAMPLE_MAX_DAYS,
  SAMPLE_MIN_DAYS,
} from "@/lib/rules";

const INTERP = new LinearInterpolator({ transitionProps: ["target", "zoom"] });

type Bounds = [number, number, number, number];

/** Width the details card covers on the right of the map (0 on narrow maps, where the card sits at the bottom). */
const panelW = (w: number) => (w >= 640 ? 352 : 0);

function fitZoomFor(b: Bounds, w: number, h: number, pad = 1.08) {
  const dx = Math.max(b[2] - b[0], 0.05) * pad;
  const dy = Math.max(b[3] - b[1], 0.05) * pad;
  return Math.log2(Math.min(w / dx, h / dy));
}

// On screen a core is a "group" and a sub-core a "sub-group" (owner, 9 Dec). The default view shows groups only;
// sub-groups, hub groups and the other colourings sit inside "More".
const MODE_NAME: Record<ColorMode, string> = { core: "Group", family: "Family", sub: "Sub-group", hub: "Hub group", activity: "Activity" };
const MODE_ORDER: ColorMode[] = ["core", "family", "sub", "hub", "activity"];
const MODE_HELP: Record<ColorMode, string> = {
  core: `A group is ${CORE_MIN_TOKENS} or more tokens that stay together in at least ${CORE_MIN_RUNS} of ${LOUVAIN_RUNS} clustering runs. The ${COLOUR_SLOTS} largest get their own colour; the rest share muted tones.`,
  family: `Families join groups that share token names beyond chance, or first-minute buyers (${FAMILY_BUYER_OVERLAP_MIN_PCT}%+ overlap). Light grey: a group in no family.`,
  sub: `Sub-groups split each group into finer clusters. The ${COLOUR_SLOTS} largest get their own colour.`,
  hub: "Hubs are wallets spread across many tokens, grouped by the tokens they share; a token takes the hub group with the most hubs among its traders or holders.",
  activity: `Each token's last trading day before the data pull (${PULL_DATE_TEXT}).`,
};

function modeAvailable(ds: Dataset, m: ColorMode) {
  if (m === "family") return familyColumn(ds) !== null;
  return m === "core" ? !!ds.core : m === "sub" ? !!ds.sub : m === "hub" ? !!ds.hub : ds.has("activity_status_1usd") || ds.has("activity_status");
}

export default function Explorer() {
  // the URL hash as it was on load (this component renders in the browser only, so it can read it during the first render)
  const [url0] = useState<UrlState>(readUrl);
  // "More" starts open when a link asks for something only it controls
  const [moreOpen0] = useState(() => (url0.mode !== undefined && url0.mode !== "core") || !!url0.unlinked || url0.age === "recent");
  const [ds, setDs] = useState<Dataset | null>(null);
  const [stage, setStage] = useState("starting");
  const [error, setError] = useState<string | null>(null);
  const [sv, setSv] = useState(0);
  const [mode, setMode] = useState<ColorMode>(url0.mode ?? "core");
  const [showUnlinked, setShowUnlinked] = useState(url0.unlinked ?? false);
  // default view: every age (owner, 9 Dec); "recent" shows tokens 30 days old or less at the pull (URL: age=recent)
  const [age, setAge] = useState<AgeMode>(url0.age ?? "all");
  const [selToken, setSelToken] = useState<number | null>(null);
  const [selCore, setSelCore] = useState<number | null>(null);
  const [selSub, setSelSub] = useState<number | null>(null);
  // a family highlighted from the family legend (not kept in the URL)
  const [selFamily, setSelFamily] = useState<number | null>(null);
  const [initialView, setInitialView] = useState<MapViewState | null>(null);
  const [fitZoom, setFitZoom] = useState(0);
  const [size, setSize] = useState({ w: 1000, h: 800 });
  const mapRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<{ target: number[]; zoom: number } | null>(null);
  const nonce = useRef(0);
  const urlInit = useRef<UrlState>(url0);
  const urlTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ---- load
  useEffect(() => {
    const u = { ...url0 };
    let cancelled = false;
    (async () => {
      const d = await loadDataset(setStage);
      if (cancelled) return;
      const el = mapRef.current;
      const w = el?.clientWidth || 1000;
      const h = el?.clientHeight || 800;
      const fz = fitZoomFor(u.unlinked ? d.fullBounds : d.bounds, w, h);
      setFitZoom(fz);
      if (u.mode && !modeAvailable(d, u.mode)) setMode("core");
      if (u.sub && d.subById.has(u.sub)) {
        setSelSub(u.sub);
        const parent = d.subById.get(u.sub)!.core_id;
        if (!u.core && parent) u.core = parent;
      }
      if (u.core) u.core = resolveCoreId(d, u.core) ?? undefined; // old links to a merged / absorbed group
      if (u.core && d.coreById.has(u.core)) setSelCore(u.core);
      // a link to a group with no token in the 30-day view switches to all ages so its tokens are shown (as for tokens)
      if (u.age === "recent" && !u.token) {
        const n = u.sub ? recentInGroup(d, d.sub, u.sub) : u.core ? recentInGroup(d, d.core, u.core) : null;
        if (n === 0) setAge("all");
      }
      const b = u.unlinked ? d.fullBounds : d.bounds;
      const hasView = u.x !== undefined && u.y !== undefined && u.z !== undefined;
      const target: [number, number, number] = hasView ? [u.x!, u.y!, 0] : [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, 0];
      const g = !hasView && !u.token ? ((u.sub ? d.subById.get(u.sub) : undefined) ?? (u.core ? d.coreById.get(u.core) : undefined)) : undefined;
      if (g && Number.isFinite(g.x0)) {
        target[0] = (g.x0 + g.x1) / 2;
        target[1] = (g.y0 + g.y1) / 2;
      }
      const zoom = g && Number.isFinite(g.x0) ? Math.min(fitZoomFor([g.x0, g.y0, g.x1, g.y1], w - panelW(w), h, 1.4), fz + 8) : hasView ? u.z! : fz;
      if (g && Number.isFinite(g.x0)) target[0] += panelW(w) / 2 / Math.pow(2, zoom);
      setInitialView({ target, zoom, minZoom: fz - 2, maxZoom: fz + 11 });
      viewRef.current = { target, zoom };
      setDs(d);
      setStage("names");
      await loadStrings(d, "strings.bin");
      if (cancelled) return;
      setSv((v) => v + 1);
      if (u.token) {
        const i = d.findAddress(u.token);
        if (i >= 0) {
          setSelToken(i);
          if (!d.linked[i]) setShowUnlinked(true);
          if (d.recent && !d.recent[i]) setAge("all"); // a linked token outside the 30-day view: show all ages
          if (!hasView) {
            nonce.current++;
            const tx = d.positions[2 * i] + panelW(w) / 2 / Math.pow(2, fz + 5);
            const tgt: [number, number, number] = [tx, d.positions[2 * i + 1], 0];
            setInitialView((prev) => ({ ...prev, target: tgt, zoom: fz + 5, nonce: nonce.current }));
            viewRef.current = { target: tgt, zoom: fz + 5 };
          }
        }
      }
      setStage("ready");
      await loadStrings(d, "pools.bin");
      if (!cancelled) setSv((v) => v + 1);
    })().catch((e) => setError(String(e?.message ?? e)));
    return () => {
      cancelled = true;
    };
  }, [url0]);

  // ---- size
  useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const effMode: ColorMode = ds && !modeAvailable(ds, mode) ? "core" : mode;
  // groups with the "Pattern confirmed" badge: ringed in amber on the map in every colour mode
  const confirmed = useMemo(() => (ds ? confirmedCoreIds(ds) : new Set<number>()), [ds]);
  // age filter as a row mask (1 = in view); null when showing all ages or the data has no creation_time
  const ageKeep = ds && ds.recent && age === "recent" ? ds.recent : null;
  const coloring = useMemo(() => (ds ? computeColoring(ds, effMode, ageKeep) : null), [ds, effMode, ageKeep]);
  const view = useMemo(() => (ds ? viewCounts(ds, ageKeep, showUnlinked) : null), [ds, ageKeep, showUnlinked]);
  const showAllAges = useCallback(() => setAge("all"), []);

  const highlight = useMemo(() => {
    if (!ds) return null;
    if (selSub && ds.sub) return ds.rowsWhere(ds.sub, selSub);
    const fam = selFamily ? familyColumn(ds) : null;
    if (fam && selFamily) return ds.rowsWhere(fam, selFamily);
    if (selCore && ds.core) return ds.rowsWhere(ds.core, selCore);
    return null;
  }, [ds, selCore, selSub, selFamily]);
  const highlightGroup: GroupRow | null = ds ? ((selSub ? ds.subById.get(selSub) : selCore ? ds.coreById.get(selCore) : null) ?? null) : null;

  // ---- camera
  const flyTo = useCallback((x: number, y: number, zoom: number) => {
    nonce.current++;
    setInitialView((prev) => {
      const minZ = prev?.minZoom ?? -10;
      const maxZ = prev?.maxZoom ?? 20;
      return {
        ...prev,
        target: [x, y, 0],
        zoom: Math.min(maxZ, Math.max(minZ, zoom)),
        transitionDuration: 650,
        transitionInterpolator: INTERP,
        nonce: nonce.current,
      };
    });
  }, []);

  const flyToBounds = useCallback(
    (b: Bounds, maxExtra = 8, withPanel = true) => {
      const pw = withPanel ? panelW(size.w) : 0;
      const z = Math.min(fitZoomFor(b, size.w - pw, size.h, 1.4), fitZoom + maxExtra);
      flyTo((b[0] + b[2]) / 2 + pw / 2 / Math.pow(2, z), (b[1] + b[3]) / 2, z);
    },
    [flyTo, size, fitZoom],
  );

  const flyToGroup = useCallback(
    (g: GroupRow | undefined) => {
      if (!g || !Number.isFinite(g.x0)) return;
      flyToBounds([g.x0, g.y0, g.x1, g.y1]);
    },
    [flyToBounds],
  );

  // phones stack the panel under the map: bring the map back into view when a pick in the panel changes it
  const revealMap = useCallback(() => {
    const el = mapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight + 2) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: r.height > window.innerHeight ? "start" : "end" });
    }
  }, []);

  // ---- selection
  const selectToken = useCallback(
    (i: number) => {
      if (!ds) return;
      setSelToken(i);
      if (!ds.linked[i]) setShowUnlinked(true);
      if (ds.recent && !ds.recent[i]) setAge("all");
      const z = Math.max(viewRef.current?.zoom ?? 0, fitZoom + 5);
      flyTo(ds.positions[2 * i] + panelW(size.w) / 2 / Math.pow(2, z), ds.positions[2 * i + 1], z);
      revealMap();
    },
    [ds, fitZoom, flyTo, size, revealMap],
  );

  // a group with no token in the 30-day view would show as an empty patch: switch to all ages, as links to it do
  const showGroupAges = useCallback(
    (ids: Int32Array | null, id: number) => {
      if (ds && age === "recent" && recentInGroup(ds, ids, id) === 0) setAge("all");
    },
    [ds, age],
  );

  const selectCore = useCallback(
    (id: number | null, fly = true) => {
      if (id && ds) id = resolveCoreId(ds, id) ?? id;
      setSelToken(null);
      setSelSub(null);
      setSelFamily(null);
      setSelCore(id);
      if (id && ds) {
        showGroupAges(ds.core, id);
        if (fly) flyToGroup(ds.coreById.get(id));
      }
    },
    [ds, flyToGroup, showGroupAges],
  );

  const selectSub = useCallback(
    (id: number | null, fly = true) => {
      setSelToken(null);
      setSelSub(id);
      if (id && ds) {
        const g = ds.subById.get(id);
        if (g?.core_id) setSelCore(g.core_id);
        showGroupAges(ds.sub, id);
        if (fly) flyToGroup(g);
      }
    },
    [ds, flyToGroup, showGroupAges],
  );

  const toggleFamily = useCallback((id: number) => setSelFamily((f) => (f === id ? null : id)), []);

  const closeAll = useCallback(() => {
    setSelToken(null);
    setSelCore(null);
    setSelSub(null);
    setSelFamily(null);
  }, []);

  // links that change only the hash ("#c=<group>") open their target without a reload
  useEffect(() => {
    if (!ds) return;
    const onHash = () => {
      const u = readUrl();
      if (u.mode && modeAvailable(ds, u.mode)) setMode(u.mode);
      if (u.age) setAge(u.age);
      if (u.token) {
        const i = ds.findAddress(u.token);
        if (i >= 0) {
          selectToken(i);
          return;
        }
      }
      // a pasted link with a view (x, y, z) keeps that view; a bare group or sub-group link flies to the group
      const hasView = u.x !== undefined && u.y !== undefined && u.z !== undefined;
      if (u.sub && ds.subById.has(u.sub)) {
        if (!u.age && recentInGroup(ds, ds.sub, u.sub) === 0) setAge("all");
        selectSub(u.sub, !hasView);
      } else if (u.core) {
        if (!u.age && recentInGroup(ds, ds.core, resolveCoreId(ds, u.core) ?? u.core) === 0) setAge("all");
        selectCore(u.core, !hasView);
      } else if (!hasView) return;
      if (hasView) flyTo(u.x!, u.y!, u.z!);
      revealMap();
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [ds, selectCore, selectSub, selectToken, flyTo, revealMap]);

  // map click: select; if the token sits under the details card, pan it into the visible part (zoom unchanged)
  const onPick = useCallback(
    (i: number | null, screenX?: number) => {
      setSelToken(i);
      const pw = panelW(size.w);
      if (i === null || !ds || screenX === undefined || pw === 0 || screenX < size.w - pw - 24) return;
      const z = viewRef.current?.zoom ?? fitZoom;
      flyTo(ds.positions[2 * i] + pw / 2 / Math.pow(2, z), ds.positions[2 * i + 1], z);
    },
    [ds, size, fitZoom, flyTo],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !(e.target instanceof HTMLInputElement)) closeAll();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeAll]);

  // ---- URL
  const writeNow = useCallback(() => {
    if (!ds) return;
    const v = viewRef.current;
    const token = selToken !== null ? ds.address(selToken) || undefined : sv === 0 ? urlInit.current.token : undefined;
    writeUrl({
      x: v?.target[0],
      y: v?.target[1],
      z: v?.zoom,
      token,
      core: selCore ?? undefined,
      sub: selSub ?? undefined,
      mode: effMode,
      unlinked: showUnlinked,
      age,
    });
  }, [ds, selToken, selCore, selSub, effMode, showUnlinked, age, sv]);
  const writeRef = useRef(writeNow);
  useEffect(() => {
    writeRef.current = writeNow;
    writeNow();
  }, [writeNow]);

  // a click on a group label on the map: select the group and fly to it (a second click flies there again, it does not clear)
  const onPickGroup = useCallback(
    (kind: "core" | "sub", id: number) => {
      if (kind === "sub") selectSub(id);
      else selectCore(id);
    },
    [selectCore, selectSub],
  );

  const onViewChange = useCallback((vs: { target: number[]; zoom: number }) => {
    viewRef.current = vs;
    if (urlTimer.current) clearTimeout(urlTimer.current);
    urlTimer.current = setTimeout(() => writeRef.current(), 300);
  }, []);

  const showPanel = selToken !== null || selCore !== null || selSub !== null;

  const fitAll = () => {
    if (ds) flyToBounds(showUnlinked ? ds.fullBounds : ds.bounds, 0, showPanel);
  };

  // the legend's picks: a group or sub-group is highlighted and opens its card (a second press clears the selection);
  // a family is highlighted
  const legendPick =
    effMode === "core"
      ? (id: number) => {
          if (selCore === id && !selSub) return closeAll();
          selectCore(id);
          revealMap();
        }
      : effMode === "sub"
        ? (id: number) => {
            if (selSub === id) return closeAll();
            selectSub(id);
            revealMap();
          }
        : effMode === "family"
          ? toggleFamily
          : undefined;
  const legendActive = effMode === "core" ? (selSub ? null : selCore) : effMode === "sub" ? selSub : effMode === "family" ? selFamily : null;
  const legendTitle = !ds
    ? ""
    : effMode === "core"
      ? "Largest groups"
      : effMode === "family"
        ? "Families"
        : effMode === "sub"
          ? "Largest sub-groups"
          : effMode === "hub"
            ? "Hub groups"
            : activityTitle((c) => ds.has(c));

  return (
    <div className="app">
      <aside className="sidebar" aria-label="Map key and controls">
        <header className="side-head">
          <h1 className="atlas-h1">Map</h1>
          <p className="atlas-sub">
            <Tagged text={MAP_LEDE} keys={["dataset_tokens"]} />
          </p>
        </header>
        {ds && coloring && view ? (
          <>
            <SearchBox ds={ds} ready={sv > 0} onPick={selectToken} ageKeep={ageKeep} onShowAllAges={showAllAges} />
            <section className="side-sec" aria-labelledby="legend-h">
              {confirmed.size > 0 && (
                <p className="legend-confirmed">
                  <span className="swatch swatch-ring" aria-hidden="true" />
                  <span className="legend-label">{BADGE_LABEL.confirmed}</span>
                  <span className="legend-num"><F k="launch_confirmed" /> groups</span>
                </p>
              )}
              <div className="legend-head">
                <h2 id="legend-h" className="section-title">
                  {legendTitle}
                </h2>
                <span className="legend-unit" aria-hidden="true">
                  Tokens
                </span>
              </div>
              <Legend items={coloring.legend} onPick={legendPick} active={legendActive} />
              {effMode !== "core" && (
                <button type="button" className="text-btn" onClick={() => setMode("core")}>
                  Colour by group again
                </button>
              )}
            </section>
            <details className="more" open={moreOpen0 || undefined}>
              <summary>
                <span>More</span>
                <svg className="more-chev" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                  <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" />
                </svg>
              </summary>
              <div className="more-body">
                <fieldset className="more-set">
                  <legend className="section-title">Colour by</legend>
                  <div className="seg seg-modes">
                    {MODE_ORDER.filter((m) => modeAvailable(ds, m)).map((m) => (
                      <button key={m} type="button" className={effMode === m ? "on" : ""} aria-pressed={effMode === m} onClick={() => setMode(m)}>
                        {MODE_NAME[m]}
                      </button>
                    ))}
                  </div>
                  <p className="help">{MODE_HELP[effMode]}</p>
                </fieldset>
                {ds.recent && (
                  <fieldset className="more-set">
                    <legend className="section-title">Token age at the pull</legend>
                    <div className="seg">
                      <button type="button" className={age === "all" ? "on" : ""} aria-pressed={age === "all"} onClick={() => setAge("all")}>
                        All ages
                      </button>
                      <button type="button" className={age === "recent" ? "on" : ""} aria-pressed={age === "recent"} onClick={() => setAge("recent")}>
                        {RECENT_DAYS} days or less
                      </button>
                    </div>
                    <p className="help">
                      {age === "recent"
                        ? `${int(ds.recentCount)} of ${int(ds.n)} tokens, created on or after ${RECENT_FROM_TEXT}. Group sizes cover all ages.`
                        : `All ${int(ds.n)} tokens, created ${SAMPLE_MIN_DAYS} to ${SAMPLE_MAX_DAYS} days before the pull (${PULL_DATE_TEXT}).`}
                    </p>
                  </fieldset>
                )}
                <label className="toggle">
                  <input type="checkbox" checked={showUnlinked} onChange={(e) => setShowUnlinked(e.target.checked)} />
                  <span>
                    Show tokens not linked to others ({int(view.unlinkedInAge)}), in a strip below the map
                  </span>
                </label>
              </div>
            </details>
          </>
        ) : (
          !error && <p className="side-loading">Loading the map…</p>
        )}
        <p className="side-note">
          <Tagged text={DATASET_DESC} keys={["dataset_tokens"]} />. {DATASET_CAVEAT}
        </p>
        <footer className="side-foot">
          <p>{DISCLAIMER}</p>
        </footer>
      </aside>
      <div className="map-wrap" ref={mapRef} role="region" aria-label="Map of the tokens">
        {ds && coloring && view && initialView && (
          <MapView
            ds={ds}
            stringsVersion={sv}
            coloring={coloring}
            mode={effMode}
            showUnlinked={showUnlinked}
            ageKeep={ageKeep}
            view={view}
            highlight={highlight}
            highlightGroup={highlightGroup}
            selectedToken={selToken}
            confirmed={confirmed}
            initialViewState={initialView}
            fitZoom={fitZoom}
            width={size.w}
            onViewChange={onViewChange}
            onPick={onPick}
            onPickGroup={onPickGroup}
          />
        )}
        {!ds && !error && <div className="loading">Loading {stage}…</div>}
        {error && <div className="error">Could not load data: {error}. Run `npm run build-data`.</div>}
        <div className="map-controls">
          <button type="button" className="map-btn" onClick={fitAll} aria-label="Fit the whole map">
            Fit
          </button>
        </div>
        <a className="attribution" href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
          {ATTRIBUTION}
        </a>
        {ds && showPanel && <DetailsPanel ds={ds} v={sv} token={selToken} core={selCore} sub={selSub} onSelectCore={selectCore} onClose={closeAll} />}
      </div>
    </div>
  );
}

function Legend({ items, onPick, active = null }: { items: LegendItem[]; onPick?: (id: number) => void; active?: number | null }) {
  return (
    <ul className="legend">
      {items.map((it, k) => {
        const body = (
          <>
            <span className="swatch" style={{ background: css(it.color) }} aria-hidden="true" />
            <span className="legend-label">{it.label}</span>
            <span className="legend-num">{int(it.count)}</span>
          </>
        );
        return (
          <li key={k}>
            {onPick && it.id !== undefined ? (
              <button
                type="button"
                className={`legend-row legend-btn${active !== null && it.id === active ? " on" : ""}`}
                onClick={() => onPick(it.id!)}
                aria-pressed={it.id === active}
              >
                {body}
              </button>
            ) : (
              <div className="legend-row">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
