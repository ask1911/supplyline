"use client";

import { useSyncExternalStore } from "react";
import type { Looked } from "./useLookup";
import { statusKey } from "@/lib/patient";

/* Which changes the person has already looked at (kept only on this phone), for the dot on the Changes tab
   and the number on the home-screen icon. */

const KEY = "supplyline.seenChanges";
const EVENT = "supplyline-seen";

export function changedOf(drugs: Record<string, Looked>) {
  return Object.values(drugs).filter((d) => {
    const now = statusKey(d.status, d.level);
    const was = d.prev === "short" ? "short" : d.prev;
    return !!was && was !== now && !(was === "short" && now === "anticipated");
  });
}

const sig = (list: Looked[]) =>
  list
    .map((d) => `${d.din}:${d.status}:${d.level}`)
    .sort()
    .join(",");

export function markSeen(list: Looked[]) {
  const s = sig(list);
  if (localStorage.getItem(KEY) === s) return;
  localStorage.setItem(KEY, s);
  window.dispatchEvent(new Event(EVENT));
  const nav = navigator as Navigator & { clearAppBadge?: () => Promise<void> };
  nav.clearAppBadge?.().catch(() => {});
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Changes not looked at yet: the ones whose din:status isn't in the last seen list. */
export function useUnseen(list: Looked[]) {
  const seen = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) ?? "", () => null);
  if (seen === null) return 0;
  const had = new Set(seen.split(",").filter(Boolean));
  return list.filter((d) => !had.has(`${d.din}:${d.status}:${d.level}`)).length;
}
