"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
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

  return (
    <section aria-labelledby="mm-h" className="flex flex-col gap-3">
      <h1 id="mm-h" className="text-[26px] font-bold tracking-[-0.01em]">
        {t.myMeds}
      </h1>
      {meds.length === 0 ? (
        <div className="glass flex flex-col items-start gap-3 px-5 py-5">
          <p className="text-[16px]">{t.noPins}</p>
          <Link href="/patient/search" className="rounded-full bg-ink px-5 py-2.5 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgb(0_107_74/0.3)]">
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
              <li key={d.din} className="glass flex flex-col gap-2 px-5 py-4">
                <Link href={`/patient/drug/${d.din}`} className="min-w-0">
                  <p className="text-[18px] font-semibold">{d.name}</p>
                  <p className="text-[13px] text-muted">{d.line}</p>
                </Link>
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
