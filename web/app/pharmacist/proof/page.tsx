import Badge from "@/components/Badge";
import { getSummary, heldYears } from "@/lib/data";
import { SIGNAL_NAMES, T, fmtNum, type Lang } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata = { title: "Does it work? · Supplyline" };

function Bar({ label, model, base, max, lang, unit = "" }: { label: string; model: number; base: number; max: number; lang: Lang; unit?: string }) {
  const t = T[lang];
  const pct = (v: number) => `${Math.max(2, (v / max) * 100)}%`;
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-[14px] font-medium">{label}</p>
      {[
        [t.mModel, model, "bg-ink"],
        [t.mBase, base, "bg-[#9CB5AA]"],
      ].map(([name, v, c]) => (
        <div key={name as string} className="flex items-center gap-3 text-[13px]">
          <span className="w-28 shrink-0 text-muted">{name}</span>
          <div className="h-3 flex-1 rounded-full bg-soft">
            <div className={`h-3 rounded-full ${c}`} style={{ width: pct(v as number) }} />
          </div>
          <span className="w-14 text-right font-semibold tabular-nums">{fmtNum(v as number, lang)}
            {unit}
          </span>
        </div>
      ))}
    </div>
  );
}

export default async function Proof() {
  const lang = await getLang();
  const t = T[lang];
  const s = getSummary();
  const held = s.backtest.results.recent_2025_2026;
  const test = s.backtest.results.test_2023_2024;
  const pct1 = (x: number) => Math.round(x * 1000) / 10;

  const fair = s.backtest.fair;
  const r2 = (x: number) => Math.round(x * 100) / 100;

  const signals = Object.entries(s.backtest.permutation_importance_pr_auc_drop)
    .filter(([k]) => SIGNAL_NAMES[k])
    .slice(0, 5);
  const maxSig = signals[0]?.[1] ?? 1;

  const block = (title: string, r: typeof held) => (
    <section className="glass flex flex-col gap-5 px-6 py-5">
      <h2 className="text-[16px] font-bold">{title}</h2>
      <Bar label={t.mRoc} model={r.model.roc_auc} base={r.baseline.roc_auc} max={1} lang={lang} />
      <Bar label={t.mPr(r.model.base_rate)} model={r.model.pr_auc} base={r.baseline.pr_auc} max={Math.max(r.model.pr_auc, r.baseline.pr_auc) * 1.25} lang={lang} />
      <Bar
        label={t.mTop}
        model={pct1(r.model.precision_top100)}
        base={pct1(r.baseline.precision_top100)}
        max={Math.max(r.model.precision_top100, r.baseline.precision_top100) * 125}
        lang={lang}
        unit={lang === "fr" ? " %" : "%"}
      />
    </section>
  );

  return (
    <>
      <section className="glass px-6 py-5">
        <h1 className="text-[28px] font-semibold tracking-[-0.02em]">{t.proofTitle}</h1>
        <p className="mt-1 max-w-3xl text-[15px] text-muted">{t.proofSub}</p>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {block(t.proofHeld(heldYears(lang)), held)}
        {block(t.proofTest, test)}

        <section className="glass px-6 py-5 lg:col-span-2">
          <h2 className="text-[16px] font-bold">{t.fairTitle}</h2>
          <p className="mb-4 text-[14px] text-muted">{t.fairSub(heldYears(lang))}</p>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              [t.fairFirstQ, t.fairFirst(r2(fair.first_time.roc_auc), fair.first_time.flagged_times_average), t.fairFirstMiss(pct1(fair.first_time.flagged_hit_rate), pct1(fair.first_time.caught))],
              [t.fairRuleQ, t.fairRule(s.levels.high.times_average, fair.rule_same_size.times_average)],
              [t.fairMissQ, t.fairMiss(Math.round(fair.caught_high * 100), Math.round(fair.caught_high_or_rising * 100))],
            ].map(([q, ...answers]) => (
              <div key={q}>
                <h3 className="mb-1.5 text-[15px] font-semibold">{q}</h3>
                {answers.map((a) => (
                  <p key={a} className="mb-1.5 text-[14px] leading-relaxed text-muted">
                    {a}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section className="glass px-6 py-5">
          <h2 className="mb-4 text-[16px] font-bold">{t.levelsTitle}</h2>
          <ul className="flex flex-col gap-3">
            {(["high", "rising", "low"] as const).map((lv) => (
              <li key={lv} className="flex flex-wrap items-center gap-3 text-[14px]">
                <span className="w-28">
                  <Badge level={lv} lang={lang} />
                </span>
                <span className="flex-1 text-muted">
                  {t.levelRow(pct1(s.levels[lv].share_of_drugs), pct1(s.levels[lv].hit_rate), s.levels[lv].times_average)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="glass px-6 py-5">
          <h2 className="mb-4 text-[16px] font-bold">{t.signalsTitle}</h2>
          <ol className="flex flex-col gap-2.5">
            {signals.map(([k, v]) => (
              <li key={k} className="flex items-center gap-3 text-[14px]">
                <span className="w-64 shrink-0">{SIGNAL_NAMES[k][lang]}</span>
                <div className="h-2.5 flex-1 rounded-full bg-soft">
                  <div className="h-2.5 rounded-full bg-brand" style={{ width: `${(v / maxSig) * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="glass px-6 py-5 lg:col-span-2">
          <h2 className="mb-3 text-[16px] font-bold">{t.limitsTitle}</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-[15px]">
            {t.limits.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
