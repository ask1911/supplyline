"use client";

import { useSyncExternalStore } from "react";

/* "My medications" lives only in this browser (localStorage). Nothing about the person is sent anywhere:
   to show statuses we send just the DINs to /api/lookup. */

const KEY = "supplyline.meds";
const EVENT = "supplyline-meds";
const EMPTY: string[] = [];
let cacheRaw: string | null = null;
let cacheVal: string[] = EMPTY;

function read(): string[] {
  const raw = localStorage.getItem(KEY);
  if (raw === cacheRaw) return cacheVal;
  cacheRaw = raw;
  try {
    const v = JSON.parse(raw ?? "[]");
    cacheVal = Array.isArray(v) ? v.filter((x) => typeof x === "string") : EMPTY;
  } catch {
    cacheVal = EMPTY;
  }
  return cacheVal;
}

function write(dins: string[]) {
  localStorage.setItem(KEY, JSON.stringify(dins));
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useMeds() {
  const meds = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    meds,
    has: (din: string) => meds.includes(din),
    toggle: (din: string) => write(meds.includes(din) ? meds.filter((d) => d !== din) : [...meds, din]),
    remove: (din: string) => write(meds.filter((d) => d !== din)),
  };
}
