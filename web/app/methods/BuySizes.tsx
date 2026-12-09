"use client";

// "First-minute buy sizes" on How it works: the histogram (components/LaunchChart.tsx) on a panel, from /data/launch.json.
import LaunchChart from "@/components/LaunchChart";
import { useLaunchDoc } from "./launchDoc";
import s from "./methods.module.css";

export default function BuySizes() {
  const { load, retry } = useLaunchDoc();
  return (
    <div className={s.chart} aria-busy={load.state === "loading"}>
      {load.state === "loading" && <div className="chart-skel" aria-hidden="true" />}
      {load.state === "error" && (
        <p className={s.loadNote}>
          The chart data could not be loaded ({load.message}).{" "}
          <button type="button" className="btn btn-quiet" onClick={retry}>
            Try again
          </button>
        </p>
      )}
      {load.state === "ready" && <LaunchChart doc={load.doc} />}
    </div>
  );
}
