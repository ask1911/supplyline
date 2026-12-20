"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight, Pill as PillIcon, Search, Tag, X } from "lucide-react";
import Pill from "./Pill";
import { useMeds } from "./store";
import type { Lang } from "@/lib/i18n";
import { P } from "@/lib/patient";

type Hit = { din: string; name: string; line: string; status: string; level: string };
type Suggestion = { kind: "medicine" | "brand"; label: string; sub: string; query: string; products: number; short: number; fuzzy: boolean };

export default function SearchMeds({ lang }: { lang: Lang }) {
  const t = P[lang];
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [res, setRes] = useState<{ q: string; hits: Hit[]; sugg: Suggestion[] } | null>(null);
  const { has, toggle } = useMeds();
  const term = q.trim();

  useEffect(() => {
    if (term.length < 2) return;
    const ctl = new AbortController();
    const id = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}&lang=${lang}`, { signal: ctl.signal })
        .then((r) => r.json())
        .then((j) => setRes({ q: term, hits: j.results ?? [], sugg: j.suggestions ?? [] }))
        .catch(() => {});
    }, 150);
    return () => {
      clearTimeout(id);
      ctl.abort();
    };
  }, [term, lang]);

  const fresh = res && res.q === term ? res : null;
  const hits = fresh?.hits ?? null;
  // once a suggestion is picked, show its products instead of more suggestions
  const sugg = fresh && picked !== term ? fresh.sugg : [];
  const allFuzzy = sugg.length > 0 && sugg.every((s) => s.fuzzy);

  return (
    <section className="flex flex-col gap-3">
      <h1 className="text-[32px] leading-[1.08] font-semibold tracking-[-0.03em]">{t.search}</h1>
      <label className="glass flex items-center gap-2 rounded-full px-4 py-3 focus-within:ring-2 focus-within:ring-brand">
        <Search size={20} aria-hidden className="text-muted" />
        <span className="sr-only">{t.searchPh}</span>
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPicked(null);
          }}
          placeholder={t.searchPh}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted focus-visible:outline-none"
        />
        {q && (
          <button
            type="button"
            aria-label={lang === "fr" ? "Effacer" : "Clear"}
            onClick={() => {
              setQ("");
              setPicked(null);
            }}
            className="rounded-full p-1 text-muted hover:text-ink"
          >
            <X size={18} aria-hidden />
          </button>
        )}
      </label>
      {term.length < 2 && <p className="text-[14px] text-muted">{t.searchHint}</p>}

      {sugg.length > 0 && (
        <section aria-labelledby="sugg-h" className="glass px-2 py-2">
          <h2 id="sugg-h" className="px-3 pt-1 pb-1.5 text-[13px] font-semibold tracking-wide text-muted uppercase">
            {allFuzzy ? t.didYouMean : t.suggestH}
          </h2>
          <ul>
            {sugg.map((s) => (
              <li key={`${s.kind}|${s.label}|${s.sub}`}>
                <button
                  type="button"
                  onClick={() => {
                    setQ(s.query);
                    setPicked(s.query);
                  }}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-soft"
                >
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-soft text-ink">
                    {s.kind === "medicine" ? <PillIcon size={18} /> : <Tag size={16} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{s.label}</span>
                    <span className="block truncate text-[13px] text-muted">
                      {s.kind === "medicine" ? `${t.productsN(s.products)}${s.sub ? ` · ${s.sub}` : ""}` : t.brandOf(s.sub)}
                    </span>
                  </span>
                  <ChevronRight size={18} aria-hidden className="text-muted" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {term.length >= 2 && hits && hits.length === 0 && sugg.length === 0 && <p className="text-[15px] text-muted">{t.noResults}</p>}
      {term.length >= 2 && hits && hits.length > 0 && (
        <>
          <h2 className="px-1 pt-1 text-[13px] font-semibold tracking-wide text-muted uppercase">{t.resultsH(hits.length)}</h2>
          <ul className="flex flex-col gap-2" aria-live="polite">
            {hits.map((h) => (
              <li key={h.din} className="glass flex items-center gap-3 px-4 py-3">
                <Link href={`/patient/drug/${h.din}`} className="min-w-0 flex-1">
                  <p className="font-semibold">{h.name}</p>
                  <p className="truncate text-[13px] text-muted">{h.line}</p>
                  <div className="mt-1">
                    <Pill status={h.status} level={h.level} lang={lang} />
                  </div>
                </Link>
                <button
                  type="button"
                  aria-pressed={has(h.din)}
                  aria-label={`${has(h.din) ? t.remove : t.save}: ${h.name}`}
                  onClick={() => toggle(h.din)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] font-semibold ${has(h.din) ? "bg-soft text-ink" : "bg-ink text-white"}`}
                >
                  {has(h.din) ? "✓" : "+"}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
