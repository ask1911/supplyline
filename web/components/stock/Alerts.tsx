"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Mail } from "lucide-react";
import Badge from "@/components/Badge";
import { levelLabel, type Lang } from "@/lib/i18n";
import { useStock } from "./store";

export type AlertRow = {
  din: string;
  name: string;
  line: string;
  kind: "new_short" | "raised" | "resolved" | "lowered";
  flagged: boolean;
  status: string;
  level: string;
  prev: string;
  score: number;
};

const L = {
  en: {
    title: "What changed this month",
    sub: (a: string, b: string) => `Compared with the ${a} snapshot. Data from Health Canada, ${b}.`,
    groups: { new_short: "Newly short or expected short", raised: "Risk went up", resolved: "Back in supply", lowered: "Risk went down" },
    flagged: "We had flagged it",
    flaggedNote: (n: number, total: number) => `${n} of ${total} new shortages were already on our High or Rising list a month ago.`,
    caveat: "In-sample: the live model was trained on months that overlap this snapshot. For the honest out-of-sample test, see “Does it work?”.",
    onlyStock: "Only my stock",
    noStock: "Load your stock on the My stock page to filter.",
    none: "Nothing here.",
    was: "Was",
    email: "Email alerts",
    emailSoon: "Planned: a monthly email with these changes for your stock, with your consent. Not built yet.",
    more: (n: number) => `Show ${n} more`,
    shortWas: "Short",
  },
  fr: {
    title: "Ce qui a changé ce mois-ci",
    sub: (a: string, b: string) => `Comparé à l’instantané du ${a}. Données de Santé Canada, ${b}.`,
    groups: {
      new_short: "Nouvelles pénuries ou pénuries prévues",
      raised: "Risque en hausse",
      resolved: "De retour en stock",
      lowered: "Risque en baisse",
    },
    flagged: "Nous l’avions signalé",
    flaggedNote: (n: number, total: number) => `${n} des ${total} nouvelles pénuries étaient déjà sur notre liste Élevé ou En hausse il y a un mois.`,
    caveat: "Résultat en échantillon : le modèle actuel a été entraîné sur des mois qui chevauchent cet instantané. Pour le test honnête hors échantillon, voir « Est-ce que ça marche? ».",
    onlyStock: "Seulement mon stock",
    noStock: "Chargez votre stock dans la page Mon stock pour filtrer.",
    none: "Rien ici.",
    was: "Avant",
    email: "Alertes par courriel",
    emailSoon: "Prévu : un courriel mensuel avec ces changements pour votre stock, avec votre consentement. Pas encore fait.",
    more: (n: number) => `Afficher ${n} de plus`,
    shortWas: "En pénurie",
  },
};

const KINDS = ["new_short", "raised", "resolved", "lowered"] as const;
const PAGE = 12;

export default function Alerts({ rows, lang, from, to }: { rows: AlertRow[]; lang: Lang; from: string; to: string }) {
  const t = L[lang];
  const stock = useStock();
  const [onlyStock, setOnlyStock] = useState(false);
  const [open, setOpen] = useState<Record<string, number>>({});
  const mine = new Set(stock.map((r) => r.din));
  const list = onlyStock ? rows.filter((r) => mine.has(r.din)) : rows;
  const newShort = rows.filter((r) => r.kind === "new_short");
  const flagged = newShort.filter((r) => r.flagged).length;

  return (
    <>
      <section className="glass flex flex-wrap items-start justify-between gap-4 px-6 py-5">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.01em]">{t.title}</h1>
          <p className="mt-1 text-[14px] text-muted">{t.sub(from, to)}</p>
          <p className="mt-3 flex items-center gap-2 rounded-2xl bg-soft px-4 py-2 text-[14px] font-semibold text-ink">
            <Check size={16} aria-hidden /> {t.flaggedNote(flagged, newShort.length)}
          </p>
          <p className="mt-1.5 max-w-2xl text-[12px] text-muted">
            {t.caveat}{" "}
            <Link href="/pharmacist/proof" className="font-semibold text-ink hover:underline">
              →
            </Link>
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <label className="flex items-center gap-2 text-[14px] font-semibold">
            <input type="checkbox" checked={onlyStock} onChange={(e) => setOnlyStock(e.target.checked)} disabled={stock.length === 0} className="size-4 accent-[#006b4a]" />
            {t.onlyStock}
          </label>
          {stock.length === 0 && <p className="text-[12px] text-muted">{t.noStock}</p>}
        </div>
      </section>

      {KINDS.map((k) => {
        const items = list.filter((r) => r.kind === k).sort((a, b) => Number(b.flagged) - Number(a.flagged) || b.score - a.score);
        const shown = open[k] ?? PAGE;
        return (
          <section key={k} className="glass px-2 py-2" aria-labelledby={`h-${k}`}>
            <h2 id={`h-${k}`} className="px-4 pt-3 pb-2 text-[18px] font-bold">
              {t.groups[k]} <span className="text-muted">({items.length})</span>
            </h2>
            {items.length === 0 ? (
              <p className="px-4 pb-4 text-[14px] text-muted">{t.none}</p>
            ) : (
              <ul>
                {items.slice(0, shown).map((r) => (
                  <li key={r.din} className="flex flex-wrap items-center gap-3 border-t border-[rgb(0_77_53/0.08)] px-4 py-3">
                    <div className="min-w-0 flex-1">
                      <Link href={`/pharmacist/drug/${r.din}`} className="font-semibold hover:text-ink hover:underline">
                        {r.name}
                      </Link>
                      <p className="truncate text-[13px] text-muted">{r.line}</p>
                    </div>
                    {r.flagged && (
                      <span className="flex items-center gap-1 rounded-full bg-soft px-2.5 py-1 text-[12px] font-semibold text-ink">
                        <Check size={13} aria-hidden /> {t.flagged}
                      </span>
                    )}
                    <span className="text-[13px] text-muted">
                      {t.was}: {r.prev === "short" ? t.shortWas : levelLabel(r.prev, lang)} →
                    </span>
                    <Badge level={r.level} status={r.status} lang={lang} />
                  </li>
                ))}
              </ul>
            )}
            {items.length > shown && (
              <button
                type="button"
                onClick={() => setOpen({ ...open, [k]: shown + 40 })}
                className="mx-4 mb-3 rounded-full bg-soft px-4 py-2 text-[14px] font-semibold text-ink"
              >
                {t.more(Math.min(40, items.length - shown))}
              </button>
            )}
          </section>
        );
      })}

      <section className="glass flex items-start gap-3 px-6 py-4 text-[14px]">
        <Mail size={18} aria-hidden className="mt-0.5 text-muted" />
        <p>
          <strong>{t.email}</strong> · <span className="text-muted">{t.emailSoon}</span>
        </p>
      </section>
    </>
  );
}
