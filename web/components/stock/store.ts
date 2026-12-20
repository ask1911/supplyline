"use client";

import { useSyncExternalStore } from "react";

/* "My stock" lives only in this browser. The CSV is read here; only DINs are sent to /api/lookup. */

export type StockRow = { din: string; on_hand: number; monthly_use: number };

const KEY = "supplyline.stock";
const EVENT = "supplyline-stock";
const EMPTY: StockRow[] = [];
let cacheRaw: string | null = null;
let cacheVal: StockRow[] = EMPTY;

function read(): StockRow[] {
  const raw = localStorage.getItem(KEY);
  if (raw === cacheRaw) return cacheVal;
  cacheRaw = raw;
  try {
    const v = JSON.parse(raw ?? "[]");
    cacheVal = Array.isArray(v) ? v : EMPTY;
  } catch {
    cacheVal = EMPTY;
  }
  return cacheVal;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function saveStock(rows: StockRow[]) {
  localStorage.setItem(KEY, JSON.stringify(rows));
  window.dispatchEvent(new Event(EVENT));
}

export const useStock = () => useSyncExternalStore(subscribe, read, () => EMPTY);

/** Parse "din,on_hand,monthly_use" CSV (header optional, comma/semicolon/tab, French decimals ok). */
export function parseStockCsv(text: string): { rows: StockRow[]; skipped: number } {
  const rows: StockRow[] = [];
  let skipped = 0;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const sep = line.includes(";") ? ";" : line.includes("\t") ? "\t" : ",";
    const cells = line.split(sep).map((c) => c.trim().replace(/^"|"$/g, ""));
    const din = cells[0]?.replace(/\D/g, "");
    const num = (s?: string) => Number((s ?? "").replace(/\s/g, "").replace(",", "."));
    const on = num(cells[1]);
    const use = num(cells[2]);
    if (!din || din.length > 8 || !Number.isFinite(on) || !Number.isFinite(use) || on < 0 || use < 0) {
      if (!/din/i.test(line)) skipped++; // header lines aren't errors
      continue;
    }
    rows.push({ din: din.padStart(8, "0"), on_hand: on, monthly_use: use });
  }
  return { rows, skipped };
}

export type Action = "act" | "plan" | "reorder" | "watch" | "ok";

/** What the pharmacist should do. Days left = on hand ÷ (monthly use ÷ 30). Never suggests over-ordering. */
export function stockAction(status: string, level: string, daysLeft: number | null): Action {
  const soon = daysLeft !== null && daysLeft < 30;
  if (status === "short") return soon ? "act" : "plan";
  if (status === "anticipated" || level === "high") return soon ? "reorder" : "watch";
  if (level === "rising") return "watch";
  return "ok";
}
