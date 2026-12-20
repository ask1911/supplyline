import Image from "next/image";
import Link from "next/link";
import LangSwitch from "@/components/LangSwitch";
import PatientNav from "@/components/patient/PatientNav";
import NotifySync from "@/components/patient/NotifySync";
import { getSummary } from "@/lib/data";
import { T, fmtDate } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { P } from "@/lib/patient";

export const metadata = { title: "Supplyline for patients" };

export default async function PatientLayout({
  children,
}: LayoutProps<"/patient">) {
  const lang = await getLang();
  const p = P[lang];
  return (
    <div className="min-h-screen bg-[radial-gradient(120%_60%_at_0%_0%,#d9f2e3_0%,rgb(245_243_238/0)_60%),linear-gradient(180deg,#eef6f0_0%,#f5f3ee_45%)]">
      <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col">
        <header className="flex items-center justify-between gap-3 px-5 pt-5 pb-2">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/sp-mark.png"
              alt={T[lang].homeAlt}
              width={56}
              height={26}
              className="h-[22px] w-auto"
            />
            <span className="font-wordmark text-[21px] text-brand">
              Supplyline
            </span>
          </Link>
          <LangSwitch lang={lang} />
        </header>
        <main className="flex flex-1 flex-col gap-4 px-4 pt-5 pb-6">
          {children}
        </main>
        <p className="px-5 pb-28 text-center text-[12px] text-muted">
          {p.disclaimer} {p.dataDate(fmtDate(getSummary().data_date, lang))}
        </p>
        <PatientNav lang={lang} />
      <NotifySync lang={lang} />
      </div>
    </div>
  );
}
