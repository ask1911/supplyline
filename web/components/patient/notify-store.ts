"use client";

import { useSyncExternalStore } from "react";

/* This phone's notification sign-ups: only the ids and unsubscribe tokens the server handed back
   (and the email address, so it can be kept up to date when the saved medications change). */

export type NotifyState = { push?: { id: string; token: string }; email?: { id: string; token: string; address: string; pending?: boolean } };

const KEY = "supplyline.notify";
const EVENT = "supplyline-notify";
const EMPTY: NotifyState = {};
let raw: string | null = null;
let val: NotifyState = EMPTY;

function read(): NotifyState {
  const r = localStorage.getItem(KEY);
  if (r === raw) return val;
  raw = r;
  try {
    val = r ? (JSON.parse(r) as NotifyState) : EMPTY;
  } catch {
    val = EMPTY;
  }
  return val;
}

export function setNotify(next: NotifyState) {
  localStorage.setItem(KEY, JSON.stringify(next));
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

export const useNotify = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export const readNotify = () => read();

export function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const data = window.atob(base64);
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; ++i) out[i] = data.charCodeAt(i);
  return out;
}

export async function registerSW() {
  if (!("serviceWorker" in navigator)) return null;
  return navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
}

export async function postSubscribe(body: Record<string, unknown>) {
  const r = await fetch("/api/notify/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok && j.ok, ...j } as { ok: boolean; id?: string; token?: string; why?: string; confirmed?: boolean };
}
