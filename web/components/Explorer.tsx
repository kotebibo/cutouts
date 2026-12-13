"use client";

import "./map.css";
import { MAP_LEDE } from "@/lib/copy";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LinearInterpolator } from "@deck.gl/core";
import MapView, { type MapViewState } from "./MapView";
import SearchBox from "./SearchBox";
import DetailsPanel from "./DetailsPanel";
import MapLegend from "./map/MapLegend";
import MorePanel from "./map/MorePanel";
import PlayControl from "./map/PlayControl";
import { groupShapes } from "./map/hulls";
import { timeDomain } from "./map/time";
import { centreOn, fitView, groupRows, groupView, insetsFor, structureBox, type Bounds } from "./map/view";
import { loadDataset, loadStrings, type Dataset, type GroupRow } from "@/lib/data";
import { computeColoring, css, LARGEST_GROUP, type ColorMode } from "@/lib/colors";
import { activityTitle } from "@/lib/activity";
import { int } from "@/lib/format";
import { readUrl, writeUrl, type UrlState } from "@/lib/url";
import { resolveCoreId } from "@/lib/groups";
import { recentInGroup, viewCounts, type AgeMode } from "@/lib/age";
import { ATTRIBUTION, COINGECKO_URL, DATASET_CAVEAT, DATASET_DESC, DISCLAIMER } from "@/lib/dataset";
import { confirmedCoreIds, familyColumn, referenceCore } from "@/lib/launch";
import { Tagged } from "@/lib/Fact";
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

// On screen a core is a "group" and a sub-core a "sub-group" (owner, 9 Dec). The default view colours by group; the
// other colourings, the age filter and the unlinked strip sit inside "More" (owner, 11 Dec).
const MODE_NAME: Record<ColorMode, string> = { core: "Group", family: "Family", sub: "Sub-group", hub: "Hub group", activity: "Activity" };
const MODE_ORDER: ColorMode[] = ["core", "family", "sub", "hub", "activity"];
const MODE_HELP: Record<ColorMode, string> = {
  core: `A group is ${CORE_MIN_TOKENS} or more tokens that stay together in at least ${CORE_MIN_RUNS} of ${LOUVAIN_RUNS} clustering runs. The largest is drawn dim; the next largest get their own colour; the rest share muted tones.`,
  family: `Families join groups that share token names beyond chance, or first-minute buyers (${FAMILY_BUYER_OVERLAP_MIN_PCT}%+ overlap). Light grey: a group in no family.`,
  sub: `Sub-groups split each group into finer clusters. The ${COLOUR_SLOTS} largest get their own colour.`,
  hub: "Hubs are wallets spread across many tokens, grouped by the tokens they share; a token takes the hub group with the most hubs among its traders or holders.",
  activity: `Each token's last trading day before the data pull (${PULL_DATE_TEXT}).`,
};

function modeAvailable(ds: Dataset, m: ColorMode) {
  if (m === "family") return familyColumn(ds) !== null;
  return m === "core" ? !!ds.core : m === "sub" ? !!ds.sub : m === "hub" ? !!ds.hub : ds.has("activity_status_1usd") || ds.has("activity_status");
}

const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The map page (owner's brief, 11 Dec: "MAP, FULL SCREEN"): the map fills the window under the masthead, with a
 * floating "Find a token" plate at the top, Fit and More beside it, the key bottom left, the play control at the foot,
 * the attribution bottom right and one card for the selection (a bottom sheet on phones).
 */
export default function Explorer() {
  // the URL hash as it was on load (this component renders in the browser only, so it can read it during the first render)
  const [url0] = useState<UrlState>(readUrl);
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
  // a family highlighted from the family key (not kept in the URL)
  const [selFamily, setSelFamily] = useState<number | null>(null);
  // the key's "Pattern confirmed": the nine confirmed groups highlighted together (not kept in the URL)
  const [focusConf, setFocusConf] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  // play control: tokens created up to `cut` days after the earliest are drawn (null = all, the map at rest)
  const [cut, setCut] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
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
      // the frame: the bulk of the linked tokens (structureBox, the sparse outer ring left out); with the unlinked strip
      // shown, everything
      const fit = fitView(u.unlinked ? d.fullBounds : (structureBox(d.positions, d.linked, d.n) ?? d.bounds), w, h, insetsFor(w, h, false));
      const fz = fit.zoom;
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
      const hasView = u.x !== undefined && u.y !== undefined && u.z !== undefined;
      let target: [number, number, number] = hasView ? [u.x!, u.y!, 0] : fit.target;
      let zoom = hasView ? u.z! : fz;
      const g = !hasView && !u.token ? ((u.sub ? d.subById.get(u.sub) : undefined) ?? (u.core ? d.coreById.get(u.core) : undefined)) : undefined;
      if (g && Number.isFinite(g.x0)) {
        // as flyToGroup: in until the group's tokens are separate dots (a confirmed group's box: its outlined parts)
        const shape = d.coreById.get(g.id) === g && confirmedCoreIds(d).has(g.id) ? groupShapes(d, new Set([g.id])).get(g.id) : undefined;
        const v = groupView(d.positions, groupRows(d, g), shape?.box ?? [g.x0, g.y0, g.x1, g.y1], w, h, insetsFor(w, h, true), fz + 11);
        target = v.target;
        zoom = v.zoom;
      }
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
            const tgt = centreOn(d.positions[2 * i], d.positions[2 * i + 1], fz + 5, insetsFor(w, h, true));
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
  // groups with the "Pattern confirmed" badge: outlined in foil on the map in every colour mode
  const confirmed = useMemo(() => (ds ? confirmedCoreIds(ds) : new Set<number>()), [ds]);
  const shapes = useMemo(() => (ds ? groupShapes(ds, confirmed) : new Map()), [ds, confirmed]);
  const largestId = useMemo(() => (ds ? (referenceCore(ds)?.id ?? null) : null), [ds]);
  const time = useMemo(() => (ds ? timeDomain(ds) : null), [ds]);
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
    if (focusConf && ds.core && confirmed.size) {
      const rows: number[] = [];
      for (let i = 0; i < ds.n; i++) if (confirmed.has(ds.core[i])) rows.push(i);
      return rows;
    }
    return null;
  }, [ds, selCore, selSub, selFamily, focusConf, confirmed]);
  const highlightGroup: GroupRow | null = ds ? ((selSub ? ds.subById.get(selSub) : selCore ? ds.coreById.get(selCore) : null) ?? null) : null;

  // ---- camera
  const flyTo = useCallback((target: [number, number, number], zoom: number) => {
    nonce.current++;
    setInitialView((prev) => {
      const minZ = prev?.minZoom ?? -10;
      const maxZ = prev?.maxZoom ?? 20;
      return {
        ...prev,
        target,
        zoom: Math.min(maxZ, Math.max(minZ, zoom)),
        transitionDuration: calm() ? 0 : 650,
        transitionInterpolator: INTERP,
        nonce: nonce.current,
      };
    });
  }, []);

  const flyToBounds = useCallback(
    (b: Bounds, maxExtra = 8, withCard = true) => {
      const v = fitView(b, size.w, size.h, insetsFor(size.w, size.h, withCard), withCard ? 1.4 : 1.08, fitZoom + maxExtra);
      flyTo(v.target, v.zoom);
    },
    [flyTo, size, fitZoom],
  );

  const flyToGroup = useCallback(
    (g: GroupRow | undefined) => {
      if (!ds || !g || !Number.isFinite(g.x0)) return;
      // in until the group's tokens are separate dots, on its densest stretch (components/map/view.ts groupView); a
      // confirmed group's box is the box around its outlined parts (stray tokens elsewhere left out)
      const sh = ds.coreById.get(g.id) === g ? shapes.get(g.id) : undefined;
      const v = groupView(ds.positions, groupRows(ds, g), sh?.box ?? [g.x0, g.y0, g.x1, g.y1], size.w, size.h, insetsFor(size.w, size.h, true), fitZoom + 11);
      flyTo(v.target, v.zoom);
    },
    [ds, shapes, size, fitZoom, flyTo],
  );

  // the frame: the bulk of the linked tokens (the sparse outer ring left out); with the unlinked strip shown, everything
  const frame = useMemo(() => (ds ? (structureBox(ds.positions, ds.linked, ds.n) ?? ds.bounds) : null), [ds]);

  // ---- selection
  const selectToken = useCallback(
    (i: number) => {
      if (!ds) return;
      setSelToken(i);
      setFocusConf(false);
      if (!ds.linked[i]) setShowUnlinked(true);
      if (ds.recent && !ds.recent[i]) setAge("all");
      // a picked token is always drawn: the play control stops and the map is full again
      setPlaying(false);
      setCut(null);
      const z = Math.max(viewRef.current?.zoom ?? 0, fitZoom + 5);
      flyTo(centreOn(ds.positions[2 * i], ds.positions[2 * i + 1], z, insetsFor(size.w, size.h, true)), z);
    },
    [ds, fitZoom, flyTo, size],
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
      setFocusConf(false);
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
      setFocusConf(false);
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
    setFocusConf(false);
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
      if (hasView) flyTo([u.x!, u.y!, 0], u.z!);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [ds, selectCore, selectSub, selectToken, flyTo]);

  // map click: select; if the token sits under the card (right) or the bottom sheet (phones), pan it into the free part
  const onPick = useCallback(
    (i: number | null, sx?: number, sy?: number) => {
      setSelToken(i);
      if (i !== null) setFocusConf(false);
      if (i === null || !ds || sx === undefined || sy === undefined) return;
      const ins = insetsFor(size.w, size.h, true);
      if (sx < size.w - ins.right - 24 && sy < size.h - ins.bottom - 24) return;
      const z = viewRef.current?.zoom ?? fitZoom;
      flyTo(centreOn(ds.positions[2 * i], ds.positions[2 * i + 1], z, ins), z);
    },
    [ds, size, fitZoom, flyTo],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (moreOpen) {
        setMoreOpen(false);
        const btn = document.querySelector<HTMLButtonElement>(".mx-more-btn");
        if (btn && document.activeElement && btn.parentElement?.contains(document.activeElement)) btn.focus();
        return;
      }
      if (!(e.target instanceof HTMLInputElement)) closeAll();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeAll, moreOpen]);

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

  // a click on a group label (or a confirmed group's outline): select the group and fly to it (a second click flies
  // there again, it does not clear)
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

  const showCard = selToken !== null || selCore !== null || selSub !== null;

  const fitAll = () => {
    if (ds && frame) flyToBounds(showUnlinked ? ds.fullBounds : frame, 0, showCard);
  };

  const closeMore = useCallback(() => setMoreOpen(false), []);
  const onPlaying = useCallback((on: boolean) => setPlaying(on), []);

  // the key's picks in the other colourings: a sub-group opens its card (a second press clears it); a family is
  // highlighted
  const legendPick =
    effMode === "sub"
      ? (id: number) => {
          if (selSub === id) return closeAll();
          selectSub(id);
        }
      : effMode === "family"
        ? toggleFamily
        : undefined;
  const legendActive = effMode === "sub" ? selSub : effMode === "family" ? selFamily : null;
  const legendTitle = !ds
    ? ""
    : effMode === "family"
      ? "Families"
      : effMode === "sub"
        ? "Largest sub-groups"
        : effMode === "hub"
          ? "Hub groups"
          : effMode === "activity"
            ? activityTitle((c) => ds.has(c))
            : "Groups";

  // the key's little tiles: dots in the confirmed groups' colours, and in a few other groups' colours
  const runs = useMemo(() => {
    if (!ds || !ds.core || !coloring || effMode !== "core") return { conf: [] as string[], other: [] as string[] };
    const items = coloring.legend.filter((it) => it.id !== undefined);
    const conf = items.filter((it) => confirmed.has(it.id!)).map((it) => css(it.color));
    const other = items.filter((it) => !confirmed.has(it.id!) && it.id !== largestId).map((it) => css(it.color));
    return { conf: conf.length ? conf.slice(0, 3) : ["#d6006f"], other: other.slice(0, 4) };
  }, [ds, coloring, effMode, confirmed, largestId]);

  const pickLargest = useCallback(() => {
    if (largestId === null) return;
    if (selCore === largestId && !selSub && selToken === null) return closeAll();
    selectCore(largestId);
  }, [largestId, selCore, selSub, selToken, closeAll, selectCore]);

  const toggleConfirmed = useCallback(() => {
    setSelToken(null);
    setSelCore(null);
    setSelSub(null);
    setSelFamily(null);
    setFocusConf((f) => !f);
  }, []);

  return (
    <div className="mx">
      <h1 className="sr-only">Map</h1>
      <p id="mx-lede" className="sr-only">
        <Tagged text={MAP_LEDE} keys={["dataset_tokens"]} />
      </p>
      <div className={`mx-stage${showCard ? " has-card" : ""}${moreOpen ? " more-open" : ""}`} ref={mapRef} role="region" aria-label="Map of the tokens" aria-describedby="mx-lede">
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
            shapes={shapes}
            largestId={largestId}
            focusConfirmed={focusConf}
            days={time?.days ?? null}
            cut={cut}
            playing={playing}
            initialViewState={initialView}
            fitZoom={fitZoom}
            width={size.w}
            onViewChange={onViewChange}
            onPick={onPick}
            onPickGroup={onPickGroup}
          />
        )}
        {!ds && !error && <div className="loading">Loading the map ({stage})…</div>}
        {error && <div className="error">Could not load data: {error}. Run `npm run build-data`.</div>}

        <div className="mx-top">
          {ds ? (
            <SearchBox ds={ds} ready={sv > 0} onPick={selectToken} ageKeep={ageKeep} onShowAllAges={showAllAges} />
          ) : (
            <div className="mx-search mx-search-wait" aria-hidden="true">
              <span className="mx-search-label">Find a token</span>
            </div>
          )}
          <div className="mx-tools">
            <button type="button" className="mx-btn" onClick={fitAll} aria-label="Fit the whole map">
              Fit
            </button>
            {ds && view && (
              <MorePanel open={moreOpen} onToggle={() => setMoreOpen((o) => !o)} onClose={closeMore}>
                <fieldset className="mx-set">
                  <legend className="mx-set-title">Colour by</legend>
                  <div className="mx-seg mx-seg-modes">
                    {MODE_ORDER.filter((m) => modeAvailable(ds, m)).map((m) => (
                      <button key={m} type="button" className={effMode === m ? "on" : ""} aria-pressed={effMode === m} onClick={() => setMode(m)}>
                        {MODE_NAME[m]}
                      </button>
                    ))}
                  </div>
                  <p className="mx-help">{MODE_HELP[effMode]}</p>
                </fieldset>
                {ds.recent && (
                  <fieldset className="mx-set">
                    <legend className="mx-set-title">Token age at the pull</legend>
                    <div className="mx-seg">
                      <button type="button" className={age === "all" ? "on" : ""} aria-pressed={age === "all"} onClick={() => setAge("all")}>
                        All ages
                      </button>
                      <button type="button" className={age === "recent" ? "on" : ""} aria-pressed={age === "recent"} onClick={() => setAge("recent")}>
                        {RECENT_DAYS} days or less
                      </button>
                    </div>
                    <p className="mx-help">
                      {age === "recent"
                        ? `${int(ds.recentCount)} of ${int(ds.n)} tokens, created on or after ${RECENT_FROM_TEXT}. Group sizes cover all ages.`
                        : `All ${int(ds.n)} tokens, created ${SAMPLE_MIN_DAYS} to ${SAMPLE_MAX_DAYS} days before the pull (${PULL_DATE_TEXT}).`}
                    </p>
                  </fieldset>
                )}
                <label className="mx-toggle">
                  <input type="checkbox" checked={showUnlinked} onChange={(e) => setShowUnlinked(e.target.checked)} />
                  <span>Show tokens not linked to others ({int(view.unlinkedInAge)}), in a strip below the map</span>
                </label>
                <div className="mx-set mx-about">
                  <h2 className="mx-set-title">About this map</h2>
                  <p className="mx-help">
                    <Tagged text={MAP_LEDE} keys={["dataset_tokens"]} />
                  </p>
                  <p className="mx-help">
                    <Tagged text={DATASET_DESC} keys={["dataset_tokens"]} />. {DATASET_CAVEAT}
                  </p>
                </div>
              </MorePanel>
            )}
          </div>
        </div>

        {ds && coloring && (
          <div className="mx-dock">
            <MapLegend
              mode={effMode}
              hasConfirmed={confirmed.size > 0}
              focusConfirmed={focusConf}
              onToggleConfirmed={toggleConfirmed}
              confirmedRun={runs.conf}
              otherRun={runs.other}
              largestTone={LARGEST_GROUP}
              largestActive={largestId !== null && selCore === largestId && !selSub && selToken === null}
              onPickLargest={largestId !== null ? pickLargest : null}
              title={legendTitle}
              items={coloring.legend}
              onPick={legendPick}
              active={legendActive}
              onBackToGroups={() => setMode("core")}
            />
            {time && <PlayControl t0={time.t0} t1={time.t1} cut={cut} onCut={setCut} playing={playing} onPlaying={onPlaying} />}
          </div>
        )}

        {ds && showCard && <DetailsPanel ds={ds} v={sv} token={selToken} core={selCore} sub={selSub} onSelectCore={selectCore} onClose={closeAll} />}
      </div>
      <footer className="mx-foot">
        <p className="mx-disclaimer">{DISCLAIMER}</p>
        <a className="mx-attr" href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
          {ATTRIBUTION}
        </a>
      </footer>
    </div>
  );
}
