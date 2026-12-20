"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import Pill from "./Pill";
import { useMeds } from "./store";
import type { Lang } from "@/lib/i18n";
import { P } from "@/lib/patient";

type Hit = { din: string; name: string; line: string; status: string; level: string };

export default function SearchMeds({ lang }: { lang: Lang }) {
  const t = P[lang];
  const [q, setQ] = useState("");
  const [res, setRes] = useState<{ q: string; hits: Hit[] } | null>(null);
  const { has, toggle } = useMeds();
  const term = q.trim();

  useEffect(() => {
    if (term.length < 2) return;
    const ctl = new AbortController();
    const id = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}&lang=${lang}`, { signal: ctl.signal })
        .then((r) => r.json())
        .then((j) => setRes({ q: term, hits: j.results ?? [] }))
        .catch(() => {});
    }, 200);
    return () => {
      clearTimeout(id);
      ctl.abort();
    };
  }, [term, lang]);

  const hits = res && res.q === term ? res.hits : null;

  return (
    <section className="flex flex-col gap-3">
      <h1 className="text-[26px] font-bold">{t.search}</h1>
      <label className="glass flex items-center gap-2 rounded-full px-4 py-3">
        <Search size={20} aria-hidden className="text-muted" />
        <span className="sr-only">{t.searchPh}</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.searchPh}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted"
        />
      </label>
      {term.length < 2 && <p className="text-[14px] text-muted">{t.searchHint}</p>}
      {term.length >= 2 && hits && hits.length === 0 && <p className="text-[15px] text-muted">{t.noResults}</p>}
      {term.length >= 2 && hits && (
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
      )}
    </section>
  );
}
