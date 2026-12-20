"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, Lock, Sparkles, Trash2, Upload } from "lucide-react";
import Badge from "@/components/Badge";
import { useLookup } from "@/components/patient/useLookup";
import { type Lang } from "@/lib/i18n";
import { parseStockCsv, saveStock, stockAction, useStock, type Action } from "./store";

const L = {
  en: {
    title: "My stock",
    sub: "Load your inventory to see which of your products are at risk and how many days you have left. The file is read in your browser and saved only on this computer; only DINs are looked up.",
    upload: "Load CSV",
    paste: "…or paste rows: din, on hand, monthly use",
    load: "Load pasted rows",
    sample: "Download sample CSV",
    trySample: "Try with sample data",
    clear: "Clear",
    format: "Columns: DIN, units on hand, units used per month. Header optional; comma, semicolon or tab.",
    loaded: (n: number, s: number) => `${n} product${n === 1 ? "" : "s"} loaded${s ? ` · ${s} row${s === 1 ? "" : "s"} skipped` : ""}.`,
    empty: "No stock loaded yet.",
    th: ["Product", "Status", "On hand", "Days left", "What to do"],
    unknown: "Not in Health Canada’s marketed list",
    days: (n: number) => `${n} days`,
    noUse: "–",
    act: { act: "Act now: switch or source", plan: "Plan a switch", reorder: "Reorder your normal quantity now", watch: "Watch", ok: "OK" } as Record<Action, string>,
    note: "Order your normal quantity: over-ordering empties shelves for other pharmacies and makes shortages worse.",
    reps: (n: number) => (n >= 5 ? "5+ replacements" : n ? `${n} replacement${n > 1 ? "s" : ""}` : "no replacement listed"),
    count: (n: number, a: number) => `${n} products · ${a} need action`,
  },
  fr: {
    title: "Mon stock",
    sub: "Chargez votre inventaire pour voir quels produits sont à risque et combien de jours il vous reste. Le fichier est lu dans votre navigateur et enregistré seulement sur cet ordinateur; seuls les DIN sont consultés.",
    upload: "Charger un CSV",
    paste: "…ou collez des lignes : DIN, en stock, utilisation mensuelle",
    load: "Charger les lignes collées",
    sample: "Télécharger un CSV d’exemple",
    trySample: "Essayer avec des données d’exemple",
    clear: "Effacer",
    format: "Colonnes : DIN, unités en stock, unités utilisées par mois. En-tête facultatif; virgule, point-virgule ou tabulation.",
    loaded: (n: number, s: number) => `${n} produit${n > 1 ? "s" : ""} chargé${n > 1 ? "s" : ""}${s ? ` · ${s} ligne${s > 1 ? "s" : ""} ignorée${s > 1 ? "s" : ""}` : ""}.`,
    empty: "Aucun stock chargé.",
    th: ["Produit", "Statut", "En stock", "Jours restants", "Quoi faire"],
    unknown: "Absent de la liste des produits commercialisés de Santé Canada",
    days: (n: number) => `${n} jours`,
    noUse: "–",
    act: {
      act: "Agir maintenant : remplacer ou trouver",
      plan: "Prévoir un remplacement",
      reorder: "Commander votre quantité habituelle maintenant",
      watch: "Surveiller",
      ok: "OK",
    } as Record<Action, string>,
    note: "Commandez votre quantité habituelle : commander trop vide les tablettes des autres pharmacies et aggrave les pénuries.",
    reps: (n: number) => (n >= 5 ? "5+ remplacements" : n ? `${n} remplacement${n > 1 ? "s" : ""}` : "aucun remplacement listé"),
    count: (n: number, a: number) => `${n} produits · ${a} à traiter`,
  },
};

const ORDER: Record<Action, number> = { act: 0, reorder: 1, plan: 2, watch: 3, ok: 4 };
const TONE: Record<Action, string> = {
  act: "bg-high text-white",
  reorder: "bg-high-bg text-high",
  plan: "bg-high-bg text-high",
  watch: "bg-rising-bg text-[#92400E]",
  ok: "bg-soft text-ink",
};

const SAMPLE = `din,on_hand,monthly_use
02293366,40,120
02244305,300,450
01962817,90,60
00878928,500,300
02099233,1000,600
`;

export default function StockTool({ lang }: { lang: Lang }) {
  const t = L[lang];
  const stock = useStock();
  const [paste, setPaste] = useState("");
  const [msg, setMsg] = useState("");
  const { loading, drugs } = useLookup(
    stock.map((r) => r.din),
    lang,
  );

  const load = (text: string) => {
    const { rows, skipped } = parseStockCsv(text);
    saveStock(rows);
    setMsg(t.loaded(rows.length, skipped));
  };

  const rows = stock
    .map((r) => {
      const d = drugs[r.din];
      const daysLeft = r.monthly_use > 0 ? Math.floor(r.on_hand / (r.monthly_use / 30)) : null;
      const action = d ? stockAction(d.status, d.level, daysLeft) : "ok";
      return { ...r, d, daysLeft, action };
    })
    .sort((a, b) => ORDER[a.action] - ORDER[b.action] || (a.daysLeft ?? 1e9) - (b.daysLeft ?? 1e9));
  const needAction = rows.filter((r) => r.action === "act" || r.action === "reorder" || r.action === "plan").length;

  const sampleHref = `data:text/csv;charset=utf-8,${encodeURIComponent(SAMPLE)}`;

  return (
    <>
      <section className="glass px-6 py-5">
        <h1 className="text-[28px] font-bold tracking-[-0.01em]">{t.title}</h1>
        <p className="mt-1 max-w-3xl text-[15px] text-muted">{t.sub}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="flex cursor-pointer items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgb(0_107_74/0.3)] focus-within:outline-2">
            <Upload size={16} aria-hidden /> {t.upload}
            <input
              type="file"
              accept=".csv,text/csv,text/plain"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) load(await f.text());
                e.target.value = "";
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => load(SAMPLE)}
            className="flex items-center gap-2 rounded-full bg-soft px-4 py-2.5 text-[14px] font-semibold text-ink ring-1 ring-[rgb(0_107_74/0.25)] hover:bg-white"
          >
            <Sparkles size={16} aria-hidden /> {t.trySample}
          </button>
          <a href={sampleHref} download="supplyline-stock-sample.csv" className="flex items-center gap-2 rounded-full px-3 py-2.5 text-[14px] font-semibold text-muted hover:text-ink">
            <Download size={16} aria-hidden /> {t.sample}
          </a>
          {stock.length > 0 && (
            <button
              type="button"
              onClick={() => {
                saveStock([]);
                setMsg("");
              }}
              className="flex items-center gap-2 rounded-full px-4 py-2.5 text-[14px] font-semibold text-muted hover:text-high"
            >
              <Trash2 size={16} aria-hidden /> {t.clear}
            </button>
          )}
        </div>
        <details className="mt-3">
          <summary className="cursor-pointer text-[14px] font-semibold text-ink">{t.paste}</summary>
          <textarea
            value={paste}
            onChange={(e) => setPaste(e.target.value)}
            rows={4}
            aria-label={t.paste}
            placeholder={SAMPLE}
            className="mt-2 w-full max-w-xl rounded-2xl border border-[rgb(0_77_53/0.15)] bg-white px-4 py-3 font-mono text-[13px]"
          />
          <button type="button" onClick={() => load(paste)} className="mt-2 block rounded-full bg-soft px-4 py-2 text-[14px] font-semibold text-ink">
            {t.load}
          </button>
        </details>
        <p className="mt-3 text-[13px] text-muted">{t.format}</p>
        {msg && (
          <p role="status" className="mt-2 text-[14px] font-semibold text-ink">
            {msg}
          </p>
        )}
        <p className="mt-2 flex items-center gap-2 text-[13px] text-muted">
          <Lock size={14} aria-hidden /> {lang === "fr" ? "Rien n’est envoyé sauf les DIN." : "Nothing leaves this computer except DINs."}
        </p>
      </section>

      <section className="glass overflow-x-auto px-2 py-2">
        {stock.length === 0 ? (
          <p className="px-4 py-6 text-[15px] text-muted">{t.empty}</p>
        ) : loading ? (
          <div className="h-40 animate-pulse" aria-busy="true" />
        ) : (
          <>
            <p className="px-4 pt-3 text-[14px] font-semibold">{t.count(rows.length, needAction)}</p>
            <table className="w-full min-w-[720px] text-left text-[14px]">
              <thead>
                <tr className="text-[12px] tracking-wide text-muted uppercase">
                  {t.th.map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.din} className="border-t border-[rgb(0_77_53/0.08)] align-top">
                    <td className="px-4 py-3">
                      {r.d ? (
                        <>
                          <Link href={`/pharmacist/drug/${r.din}`} className="font-semibold hover:text-ink hover:underline">
                            {r.d.name}
                          </Link>
                          <p className="text-[13px] text-muted">
                            {r.d.line} · {r.d.maker} · DIN {r.din}
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="font-semibold">DIN {r.din}</p>
                          <p className="text-[13px] text-muted">{t.unknown}</p>
                        </>
                      )}
                    </td>
                    <td className="px-4 py-3">{r.d && <Badge level={r.d.level} status={r.d.status} lang={lang} />}</td>
                    <td className="px-4 py-3 tabular-nums">{r.on_hand.toLocaleString(lang === "fr" ? "fr-CA" : "en-CA")}</td>
                    <td className={`px-4 py-3 font-semibold tabular-nums ${r.daysLeft !== null && r.daysLeft < 30 ? "text-high" : ""}`}>
                      {r.daysLeft === null ? t.noUse : t.days(r.daysLeft)}
                    </td>
                    <td className="px-4 py-3">
                      {r.d ? (
                        <span className={`inline-block rounded-full px-3 py-1 text-[13px] font-semibold ${TONE[r.action]}`}>{t.act[r.action]}</span>
                      ) : (
                        <span className="text-muted">–</span>
                      )}
                      {r.d && (r.action === "act" || r.action === "plan") && (
                        <p className="mt-1 text-[12px] text-muted">{t.reps(r.d.replacements)}</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="px-4 py-3 text-[13px] text-muted">{t.note}</p>
          </>
        )}
      </section>
    </>
  );
}
