import { Phone } from "lucide-react";
import { getLang } from "@/lib/lang";
import { P } from "@/lib/patient";

export default async function PatientHelp() {
  const lang = await getLang();
  const t = P[lang];
  return (
    <section className="flex flex-col gap-3">
      <h1 className="text-[28px] leading-[1.1] font-semibold tracking-[-0.03em]">{t.helpH}</h1>
      <a href="tel:911" className="flex items-center gap-3 rounded-[20px] bg-high px-5 py-4 text-[17px] font-bold text-white shadow-[0_10px_24px_rgb(198_40_40/0.3)]">
        <Phone size={20} aria-hidden /> {t.e911}
      </a>
      <ol className="flex flex-col gap-3">
        {t.helpList.map(([h, body], i) => (
          <li key={h} className="glass flex gap-4 px-5 py-4">
            <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-soft font-bold text-ink">
              {i + 1}
            </span>
            <div>
              <p className="text-[16px] font-semibold">{h}</p>
              <p className="text-[15px] text-muted">{body}</p>
            </div>
          </li>
        ))}
      </ol>
      <a
        href="https://www.google.com/maps/search/pharmacy+near+me"
        target="_blank"
        rel="noreferrer"
        className="glass px-5 py-4 text-center text-[16px] font-semibold text-ink"
      >
        {t.findPharmacy}
      </a>
    </section>
  );
}
