"use client";

import Link from "next/link";
import { useEffect } from "react";
import EmailAlert from "@/components/EmailAlert";
import NotifyCard from "./NotifyCard";
import { changedOf, markSeen } from "./seen";
import Pill from "./Pill";
import { useMeds } from "./store";
import { useLookup } from "./useLookup";
import type { Lang } from "@/lib/i18n";
import { P, STATUS, statusKey } from "@/lib/patient";

/** What changed since last month for the medications saved on this phone. */
export default function Changes({ lang, emailOn }: { lang: Lang; emailOn: boolean }) {
  const t = P[lang];
  const { meds } = useMeds();
  const { loading, drugs } = useLookup(meds, lang);

  const changed = changedOf(drugs);
  useEffect(() => {
    if (!loading) markSeen(changed);
  }, [loading, changed]);

  return (
    <section className="flex flex-col gap-3">
      <h1 className="text-[32px] leading-[1.08] font-semibold tracking-[-0.03em]">{t.changesH}</h1>
      {meds.length === 0 ? (
        <p className="glass px-5 py-4 text-[15px]">{t.changesEmpty}</p>
      ) : loading ? (
        <div className="glass h-24 animate-pulse" aria-busy="true" />
      ) : changed.length === 0 ? (
        <p className="glass px-5 py-4 text-[15px]">{t.changesNone}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {changed.map((d) => (
            <li key={d.din} className="glass flex flex-col gap-2 px-5 py-4">
              <Link href={`/patient/drug/${d.din}`} className="text-[17px] font-semibold hover:underline">
                {d.name}
              </Link>
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
                {t.was}: <span className="font-semibold text-text">{t.wasLabel[d.prev ?? "low"]}</span> → {t.now}:
                <Pill status={d.status} level={d.level} lang={lang} />
              </div>
              <p className="text-[15px]">{STATUS[statusKey(d.status, d.level)][lang].short}</p>
            </li>
          ))}
        </ul>
      )}
      {meds.length > 0 && <NotifyCard lang={lang} emailOn={emailOn} />}
      <EmailAlert lang={lang} emailOn={emailOn} audience="patient" dins={meds} />
    </section>
  );
}
