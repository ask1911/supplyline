import Image from "next/image";
import Link from "next/link";
import LangSwitch from "@/components/LangSwitch";
import PatientNav from "@/components/patient/PatientNav";
import { getSummary } from "@/lib/data";
import { T, fmtDate } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { P } from "@/lib/patient";

export const metadata = { title: "Supplyline for patients" };

export default async function PatientLayout({ children }: LayoutProps<"/patient">) {
  const lang = await getLang();
  const p = P[lang];
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col">
      <header className="flex items-center justify-between gap-3 rounded-b-3xl bg-ink px-5 pt-5 pb-4 text-white shadow-[0_12px_30px_rgb(0_77_53/0.25)]">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/sp-mark.png" alt={T[lang].homeAlt} width={56} height={26} className="h-[26px] w-auto brightness-0 invert" />
          <span className="font-wordmark text-[22px]">Supplyline</span>
        </Link>
        <LangSwitch lang={lang} onDark />
      </header>
      <main className="flex flex-1 flex-col gap-4 px-4 pt-5 pb-6">{children}</main>
      <p className="px-5 pb-28 text-center text-[12px] text-muted">
        {p.disclaimer} {p.dataDate(fmtDate(getSummary().data_date, lang))}
      </p>
      <PatientNav lang={lang} />
    </div>
  );
}
