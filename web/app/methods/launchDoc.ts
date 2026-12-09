// /data/launch.json (written by build-data): the buy-size histogram and the start-here groups. Both sections of How it
// works read it (client components only); one request serves both (a failed request is forgotten, so "Try again" asks
// again).
import { useCallback, useEffect, useState } from "react";
import type { LaunchDoc } from "@/lib/launch";

export type LaunchLoad = { state: "loading" } | { state: "ready"; doc: LaunchDoc } | { state: "error"; message: string };

let pending: Promise<LaunchDoc> | null = null;

function request(): Promise<LaunchDoc> {
  if (!pending) {
    pending = fetch("/data/launch.json", { cache: "no-cache" })
      .then((r) => (r.ok ? (r.json() as Promise<LaunchDoc>) : Promise.reject(new Error(r.status === 404 ? "not built yet" : `HTTP ${r.status}`))))
      .catch((e: Error) => {
        pending = null;
        throw e;
      });
  }
  return pending;
}

export function useLaunchDoc(): { load: LaunchLoad; retry: () => void } {
  const [load, setLoad] = useState<LaunchLoad>({ state: "loading" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    request()
      .then((doc) => live && setLoad({ state: "ready", doc }))
      .catch((e: Error) => live && setLoad({ state: "error", message: e.message }));
    return () => {
      live = false;
    };
  }, [attempt]);
  const retry = useCallback(() => {
    setLoad({ state: "loading" });
    setAttempt((a) => a + 1);
  }, []);
  return { load, retry };
}
