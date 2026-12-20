import Link from "next/link";
import { notFound } from "next/navigation";
import Pill from "@/components/patient/Pill";
import SaveButton from "@/components/patient/SaveButton";
import CopyQuestions from "@/components/patient/CopyQuestions";
import { getDrug } from "@/lib/data";
import { nice } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { P, STATUS, plainReasons, plainReportReason, statusKey } from "@/lib/patient";
import { drugLine, drugName } from "@/lib/view";

export async function generateMetadata({ params }: PageProps<"/patient/drug/[din]">) {
  const d = getDrug((await params).din);
  return { title: d ? `${nice(d.brand)} · Supplyline` : "Supplyline" };
}

export default async function PatientDrug({ params }: PageProps<"/patient/drug/[din]">) {
  const d = getDrug((await params).din);
  if (!d) notFound();
  const lang = await getLang();
  const t = P[lang];
  const k = statusKey(d.status, d.level);
  const s = STATUS[k][lang];
  const why =
    d.status !== "ok"
      ? [plainReportReason(d.report?.reason, lang)].filter((x): x is string => !!x)
      : plainReasons((d.reasons ?? []).map((r) => r.key), lang);
  const tone =
    k === "short" ? "border-l-high" : k === "anticipated" || k === "high" ? "border-l-high" : k === "rising" ? "border-l-rising" : "border-l-brand";

  return (
    <>
      <Link href="/patient" className="text-[15px] font-semibold text-ink">
        {t.back}
      </Link>
      <header className="flex flex-col gap-2">
        <h1 className="text-[32px] leading-[1.05] font-semibold tracking-[-0.03em]">{drugName(d, lang)}</h1>
        <p className="text-[14px] text-muted">
          {drugLine(d, lang)} · {nice(d.company)}
        </p>
        <div>
          <Pill status={d.status} level={d.level} lang={lang} />
        </div>
      </header>

      <section className={`glass border-l-[6px] ${tone} px-5 py-4`}>
        <h2 className="mb-1 text-[17px] font-bold">{t.means}</h2>
        <p className="text-[16px] leading-relaxed">{s.means}</p>
        {k !== "low" && k !== "rising" && <p className="mt-3 text-[15px] text-muted">{t.others(d.replacements.length)}</p>}
      </section>

      {why.length > 0 && (
        <details className="glass px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
          <summary className="cursor-pointer list-none text-[17px] font-bold">{t.why} ▾</summary>
          <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-[15px]">
            {why.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </details>
      )}

      {k !== "low" && (
        <section className="glass px-5 py-4">
          <h2 className="mb-2 text-[17px] font-bold">{t.qs}</h2>
          <ol className="flex list-decimal flex-col gap-1 pl-5 text-[15px]">
            {t.q.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
          <CopyQuestions text={t.q.join("\n")} label={t.copy} done={t.copied} />
        </section>
      )}

      <SaveButton din={d.din} save={t.save} saved={t.savedBtn} />
      <Link href="/patient/help" className="text-center text-[15px] font-semibold text-ink">
        {t.cant}
      </Link>
    </>
  );
}
