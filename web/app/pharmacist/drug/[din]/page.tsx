import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText, Globe } from "lucide-react";
import Badge from "@/components/Badge";
import PatientNote from "@/components/PatientNote";
import { getDrug, getSameIngredient, getSummary, heldYears, type Drug } from "@/lib/data";
import { T, fmtDate, fmtNum, levelLabel, nice, reportReason, type Lang } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { drugLine, drugName, reasonLines } from "@/lib/view";

export async function generateMetadata({ params }: PageProps<"/pharmacist/drug/[din]">) {
  const d = getDrug((await params).din);
  return { title: d ? `${nice(d.brand)} · Supplyline` : "Supplyline" };
}

function Card({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`glass px-6 py-5 ${className}`}>
      <h2 className="mb-3 text-[18px] font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Replacements({ d, lang }: { d: Drug; lang: Lang }) {
  const t = T[lang];
  const reps = d.replacements.map((r) => ({ ...r, drug: getDrug(r.din) })).filter((r) => r.drug);
  return (
    <Card title={t.replTitle} className="lg:col-span-2">
      <p className="mb-4 text-[14px] text-muted">{t.replSub}</p>
      {reps.length === 0 ? (
        <p className="rounded-2xl bg-soft px-4 py-3 text-[14px]">{t.replNone}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {reps.map(({ drug: r, same_strength, same_form }) => (
            <li key={r!.din} className="flex flex-wrap items-center gap-3 rounded-2xl border border-[rgb(0_77_53/0.10)] bg-white/80 px-4 py-3">
              <div className="min-w-0 flex-1">
                <Link href={`/pharmacist/drug/${r!.din}`} className="font-semibold hover:text-ink hover:underline">
                  {drugName(r!, lang)}
                </Link>
                <p className="text-[13px] text-muted">
                  {nice(r!.company)} · {drugLine(r!, lang)} · {t.din} {r!.din}
                </p>
              </div>
              <span className="rounded-full bg-soft px-2.5 py-1 text-[12px] font-semibold text-ink">
                {same_strength ? t.sameStrength : t.diffStrength}
                {!same_form && ` · ${t.diffForm}`}
              </span>
              <Badge level={r!.level} status={r!.status} lang={lang} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default async function DrugPage({ params }: PageProps<"/pharmacist/drug/[din]">) {
  const d = getDrug((await params).din);
  if (!d) notFound();
  const lang = await getLang();
  const t = T[lang];
  const s = getSummary();
  const supply = getSameIngredient(d);
  const reasons = reasonLines(d, lang);
  const lv = d.level === "high" ? s.levels.high : d.level === "rising" ? s.levels.rising : s.levels.low;

  return (
    <>
      <section className="glass flex flex-wrap items-start justify-between gap-4 px-6 py-5">
        <div className="min-w-0">
          <Link href="/pharmacist" className="text-[14px] font-semibold text-ink hover:underline">
            {t.back}
          </Link>
          <h1 className="mt-1 text-[32px] leading-tight font-bold tracking-[-0.02em]">{drugName(d, lang)}</h1>
          <p className="text-[15px] text-muted">
            {drugLine(d, lang)} · {nice(d.company)} · {t.din} {d.din}
          </p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <Badge level={d.level} status={d.status} lang={lang} />
          <a
            href="#note"
            className="flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgb(0_107_74/0.3)] hover:-translate-y-0.5"
          >
            <FileText size={16} aria-hidden /> {t.noteJump}
          </a>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {d.status === "ok" ? (
          <Card title={t.riskTitle}>
            <p className="text-[28px] font-bold">{levelLabel(d.level, lang)}</p>
            <p className="mt-1 text-[14px] text-muted">
              {t.levelMeaning(levelLabel(d.level, lang), Math.round(lv.hit_rate * 1000) / 10, lv.times_average, heldYears(lang))}
            </p>
            <h3 className="mt-5 mb-2 text-[15px] font-semibold">{t.whyTitle}</h3>
            {reasons.length ? (
              <ul className="list-disc space-y-1.5 pl-5 text-[15px]">
                {reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            ) : (
              <p className="text-[15px] text-muted">{t.whyNone}</p>
            )}
          </Card>
        ) : (
          <Card title={t.reportTitle}>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[15px]">
              <dt className="text-muted">{t.thReason}</dt>
              <dd className="font-semibold">{reportReason(d.report?.reason, lang)}</dd>
              <dt className="text-muted">{t.thSince}</dt>
              <dd>{fmtDate(d.report?.start, lang)}</dd>
              <dt className="text-muted">{t.thEnd}</dt>
              <dd>{fmtDate(d.report?.estimated_end, lang)}</dd>
              <dt className="text-muted">{t.reportId}</dt>
              <dd>#{d.report?.id}</dd>
            </dl>
            {d.report?.tier3 && <p className="mt-3 rounded-2xl bg-high-bg px-4 py-2 text-[14px] font-semibold text-high">{t.tier3}</p>}
            <a
              href={`https://healthproductshortages.ca/shortage/${d.report?.id}`}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-block text-[14px] font-semibold text-ink hover:underline"
            >
              {t.viewReport}
            </a>
          </Card>
        )}

        <Card title={t.supplyTitle}>
          <dl className="grid grid-cols-[1fr_auto] gap-y-3 text-[15px]">
            <dt className="text-muted">{t.sameIngredient}</dt>
            <dd className="text-right text-[20px] font-bold">{fmtNum(supply.products, lang)}</dd>
            <dt className="text-muted">{t.makers}</dt>
            <dd className="text-right text-[20px] font-bold">{fmtNum(supply.makers, lang)}</dd>
            <dt className="text-muted">{t.shortAmong}</dt>
            <dd className={`text-right text-[20px] font-bold ${supply.shortNow ? "text-high" : ""}`}>{fmtNum(supply.shortNow, lang)}</dd>
          </dl>
          <div className={`mt-4 flex items-start gap-2 rounded-2xl px-4 py-3 text-[14px] ${d.us_short ? "bg-rising-bg text-[#92400E]" : "bg-soft text-muted"}`}>
            <Globe size={18} aria-hidden className="mt-0.5 shrink-0" />
            <span>
              <strong>{d.us_short ? t.usShort : t.usNo}</strong>
              {d.us_short && <> · {t.usShortNote}</>}
            </span>
          </div>
        </Card>

        <Replacements d={d} lang={lang} />
        <PatientNote
          din={d.din}
          lang={lang}
          replacements={d.replacements.flatMap((r) => {
            const x = getDrug(r.din);
            return x ? [{ din: x.din, label: `${drugName(x, lang)} · ${drugLine(x, lang)} · ${nice(x.company)}` }] : [];
          })}
        />
      </div>
    </>
  );
}
