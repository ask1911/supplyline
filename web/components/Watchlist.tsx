"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown, Globe } from "lucide-react";
import Badge from "./Badge";
import { T, type Lang } from "@/lib/i18n";
import type { WatchRow } from "@/lib/view";

const PAGE = 40;

export default function Watchlist({ rows, lang }: { rows: WatchRow[]; lang: Lang }) {
  const t = T[lang];
  const [level, setLevel] = useState<"all" | "high" | "rising">("all");
  const [firstOnly, setFirstOnly] = useState(false);
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<string | null>(null);

  const counts = useMemo(
    () => {
      const base = firstOnly ? rows.filter((r) => r.first) : rows;
      return { all: base.length, high: base.filter((r) => r.level === "high").length, rising: base.filter((r) => r.level === "rising").length };
    },
    [rows, firstOnly],
  );

  const firstCount = useMemo(() => rows.filter((r) => r.first).length, [rows]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (level === "all" || r.level === level) &&
        (!firstOnly || r.first) &&
        (!term || `${r.name} ${r.line} ${r.maker} ${r.din}`.toLowerCase().includes(term)),
    );
  }, [rows, level, firstOnly, q]);

  const pills: ["all" | "high" | "rising", string][] = [
    ["all", t.all],
    ["high", t.high],
    ["rising", t.rising],
  ];

  return (
    <section className="glass overflow-hidden" aria-labelledby="watch-h">
      <div className="flex flex-wrap items-end justify-between gap-4 px-6 pt-5 pb-4">
        <div>
          <h2 id="watch-h" className="text-[22px] font-semibold tracking-[-0.01em]">
            {t.watchTitle}
          </h2>
          <p className="text-[14px] text-muted">{t.watchSub}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label={t.thRisk} className="flex gap-1 rounded-full bg-soft p-1">
            {pills.map(([k, label]) => (
              <button
                key={k}
                type="button"
                aria-pressed={level === k}
                onClick={() => {
                  setLevel(k);
                  setShown(PAGE);
                }}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${level === k ? "bg-white text-ink" : "text-muted hover:text-ink"}`}
              >
                {label} <span className="font-normal">{counts[k]}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={firstOnly}
            onClick={() => {
              setFirstOnly((v) => !v);
              setLevel("all");
              setShown(PAGE);
            }}
            className={`rounded-full border px-3.5 py-2 text-[13px] font-semibold ${firstOnly ? "border-ink bg-ink text-white" : "border-line bg-card text-muted hover:text-ink"}`}
          >
            {t.firstOnly} <span className="font-normal">{firstCount}</span>
          </button>
          <label className="sr-only" htmlFor="wl-filter">
            {t.filter}
          </label>
          <input
            id="wl-filter"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setShown(PAGE);
            }}
            placeholder={t.filter}
            className="w-52 rounded-full border border-line bg-card px-4 py-2 text-[14px] outline-none placeholder:text-muted focus:border-brand"
          />
        </div>
      </div>

      {firstOnly && <p className="px-6 pb-4 text-[14px] text-muted">{t.firstNote}</p>}

      <div className="overflow-x-auto">
        <table className="w-full md:min-w-[760px] border-separate border-spacing-0 text-[14px]">
          <thead>
            <tr className="text-left text-[13px] text-muted">
              {[t.thDrug, t.thMaker, t.thRisk, t.thWhy, ""].map((h, i) => (
                <th key={i} scope="col" className={`border-b border-line bg-page px-4 py-2.5 font-semibold first:pl-4 md:first:pl-6 ${i >= 1 ? "hidden md:table-cell" : ""}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.slice(0, shown).map((r) => {
              const isOpen = open === r.din;
              return (
                <tr key={r.din} className="align-top hover:bg-page/70">
                  <td className="border-b border-line px-4 py-3 pl-4 md:pl-6">
                    <Link href={`/pharmacist/drug/${r.din}`} className="font-semibold text-text hover:text-ink hover:underline">
                      {r.name}
                    </Link>
                    <div className="line-clamp-2 text-[13px] text-muted">{r.line}</div>
                    <div className="mt-1.5 flex flex-col items-start gap-1 md:hidden">
                      <Badge level={r.level} lang={lang} />
                      <p className="text-[13px]">{r.reasons[0]}</p>
                    </div>
                  </td>
                  <td className="hidden border-b border-line px-4 py-3 text-muted md:table-cell">{r.maker}</td>
                  <td className="hidden border-b border-line px-4 py-3 md:table-cell">
                    <div className="flex flex-col items-start gap-1.5">
                      <Badge level={r.level} lang={lang} />
                      {r.us && (
                        <span className="inline-flex items-center gap-1 text-[12px] text-muted">
                          <Globe size={13} aria-hidden /> {t.usShort}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="hidden border-b border-line px-4 py-3 md:table-cell">
                    <p>{r.reasons[0]}</p>
                    {r.reasons.length > 1 && (
                      <>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpen(isOpen ? null : r.din)}
                          className="mt-1 inline-flex items-center gap-1 text-[13px] font-semibold text-ink hover:underline"
                        >
                          {t.why} <ChevronDown size={14} aria-hidden className={isOpen ? "rotate-180" : ""} />
                        </button>
                        {isOpen && (
                          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[13px] text-muted">
                            {r.reasons.slice(1).map((x) => (
                              <li key={x}>{x}</li>
                            ))}
                          </ul>
                        )}
                      </>
                    )}
                  </td>
                  <td className="hidden border-b border-line px-4 py-3 pr-6 text-right md:table-cell">
                    <Link href={`/pharmacist/drug/${r.din}`} className="whitespace-nowrap text-[13px] font-semibold text-ink hover:underline">
                      {t.open} →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {list.length === 0 && <p className="px-6 py-8 text-center text-muted">{t.noMatch}</p>}
      {list.length > shown && (
        <div className="flex justify-center p-4">
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE)}
            className="rounded-full border border-line bg-white px-5 py-2 text-[14px] font-semibold text-ink hover:bg-soft"
          >
            {t.showMore(Math.min(PAGE, list.length - shown))}
          </button>
        </div>
      )}
    </section>
  );
}
