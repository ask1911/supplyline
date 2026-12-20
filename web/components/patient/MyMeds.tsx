"use client";

import Link from "next/link";
import { ArrowUpRight, Lock, Search } from "lucide-react";
import Pill from "./Pill";
import { useMeds } from "./store";
import { useLookup } from "./useLookup";
import type { Lang } from "@/lib/i18n";
import { P, STATUS, statusKey } from "@/lib/patient";

const ORDER = { short: 0, anticipated: 1, high: 2, rising: 3, low: 4 } as const;

export default function MyMeds({ lang }: { lang: Lang }) {
  const t = P[lang];
  const { meds, remove } = useMeds();
  const { loading, drugs } = useLookup(meds, lang);

  const list = meds
    .map((din) => drugs[din])
    .filter(Boolean)
    .sort((a, b) => ORDER[statusKey(a.status, a.level)] - ORDER[statusKey(b.status, b.level)]);
  const attention = list.filter((d) => ORDER[statusKey(d.status, d.level)] <= 2).length;

  return (
    <section aria-labelledby="mm-h" className="flex flex-col gap-3">
      <h1 id="mm-h" className="text-[34px] leading-[1.05] font-semibold tracking-[-0.03em]">
        {t.myMedsH[0]}
        <span className="accent text-ink">{t.myMedsH[1]}</span>
      </h1>
      {list.length > 0 && !loading && (
        <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#5bd39a_0%,#1f9d6a_55%,#0b6b4a_100%)] px-6 pt-5 pb-6 text-white">
          <span className="inline-block rounded-full border border-white/40 px-3 py-1 text-[12px] font-medium">
            {t.medsCount(list.length)}
          </span>
          <p className="mt-6 text-[30px] leading-[1.05] font-semibold tracking-[-0.02em]">
            {attention === 0 ? t.allClear : t.needLook(attention)}
          </p>
          <p className="mt-2 max-w-[300px] text-[14px] leading-snug text-white/85">{attention === 0 ? t.allClearSub : t.needLookSub}</p>
          <Link
            href="/patient/search"
            aria-label={t.search}
            className="absolute top-5 right-5 grid size-11 place-items-center rounded-full bg-white text-ink"
          >
            <Search size={19} aria-hidden />
          </Link>
        </div>
      )}
      {meds.length === 0 ? (
        <div className="glass flex flex-col items-start gap-3 px-5 py-5">
          <p className="text-[16px]">{t.noPins}</p>
          <Link href="/patient/search" className="rounded-full bg-ink px-5 py-2.5 text-[15px] font-semibold text-white">
            {t.search}
          </Link>
        </div>
      ) : loading ? (
        <div className="glass h-28 animate-pulse" aria-busy="true" />
      ) : (
        <ul className="flex flex-col gap-3">
          {list.map((d) => {
            const k = statusKey(d.status, d.level);
            return (
              <li key={d.din} className="glass flex flex-col gap-2 rounded-[26px] px-5 py-4">
                <div className="flex items-start gap-3">
                  <Link href={`/patient/drug/${d.din}`} className="min-w-0 flex-1">
                    <p className="text-[19px] font-semibold tracking-[-0.01em]">{d.name}</p>
                    <p className="text-[13px] text-muted">{d.line}</p>
                  </Link>
                  <Link
                    href={`/patient/drug/${d.din}`}
                    aria-label={`${t.means}: ${d.name}`}
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-page text-text hover:bg-soft"
                  >
                    <ArrowUpRight size={18} aria-hidden />
                  </Link>
                </div>
                <div>
                  <Pill status={d.status} level={d.level} lang={lang} />
                </div>
                <p className="text-[15px]">{STATUS[k][lang].short}</p>
                <div className="flex gap-4 text-[14px] font-semibold">
                  <Link href={`/patient/drug/${d.din}`} className="text-ink hover:underline">
                    {t.means} ›
                  </Link>
                  <button type="button" onClick={() => remove(d.din)} className="text-muted hover:text-high">
                    {t.remove}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="flex items-center gap-2 text-[13px] text-muted">
        <Lock size={14} aria-hidden /> {t.saved}
      </p>
    </section>
  );
}
