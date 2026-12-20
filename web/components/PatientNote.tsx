"use client";

import { useState, useTransition } from "react";
import { Copy, FileText, Printer } from "lucide-react";
import { makeNote } from "@/app/actions";
import type { Lang } from "@/lib/i18n";

const L = {
  en: {
    title: "Patient note",
    sub: "A plain-language note for the patient, in English or French. Written from Health Canada facts only; it never tells people to buy extra.",
    lang: "Note language",
    reading: "Reading level",
    simple: "Simple",
    standard: "Standard",
    repl: "Switch to (optional)",
    none: "No switch",
    make: "Create note",
    making: "Writing…",
    copy: "Copy",
    copied: "Copied",
    print: "Print",
    fromTemplate: "Written from the fixed template (free, always available).",
    fromAi: "Reworded by Claude, then checked: no new numbers, no stockpiling words.",
    aiFailed: "The AI version failed a safety check, so the template is shown.",
  },
  fr: {
    title: "Note pour le patient",
    sub: "Une note en langage simple pour le patient, en français ou en anglais. Rédigée seulement à partir des faits de Santé Canada; elle ne dit jamais d’en acheter plus.",
    lang: "Langue de la note",
    reading: "Niveau de lecture",
    simple: "Simple",
    standard: "Standard",
    repl: "Remplacer par (facultatif)",
    none: "Aucun remplacement",
    make: "Créer la note",
    making: "Rédaction…",
    copy: "Copier",
    copied: "Copié",
    print: "Imprimer",
    fromTemplate: "Rédigée à partir du modèle fixe (gratuit, toujours disponible).",
    fromAi: "Reformulée par Claude, puis vérifiée : aucun nouveau chiffre, aucun mot incitant à faire des réserves.",
    aiFailed: "La version IA n’a pas passé une vérification de sécurité; le modèle est affiché.",
  },
};

type Option = { din: string; label: string };

export default function PatientNote({ din, lang, replacements }: { din: string; lang: Lang; replacements: Option[] }) {
  const t = L[lang];
  const [noteLang, setNoteLang] = useState<Lang>(lang);
  const [reading, setReading] = useState<"simple" | "standard">("standard");
  const [repl, setRepl] = useState<string>("");
  const [note, setNote] = useState<{ text: string; source: string; why?: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();

  const create = () =>
    start(async () => {
      setCopied(false);
      setNote(await makeNote({ din, lang: noteLang, reading, replDin: repl || null }));
    });

  const seg = (on: boolean) => `rounded-full px-3 py-1.5 text-[13px] font-semibold ${on ? "bg-ink text-white" : "text-muted hover:text-ink"}`;

  return (
    <section id="note" className="glass scroll-mt-4 px-6 py-5 lg:col-span-2 print:shadow-none" aria-labelledby="note-h">
      <h2 id="note-h" className="mb-1 flex items-center gap-2 text-[18px] font-bold print:hidden">
        <FileText size={18} aria-hidden /> {t.title}
      </h2>
      <p className="mb-4 text-[14px] text-muted print:hidden">{t.sub}</p>
      <div className="flex flex-wrap items-end gap-4 print:hidden">
        <fieldset>
          <legend className="mb-1 text-[12px] font-semibold text-muted">{t.lang}</legend>
          <div className="flex rounded-full bg-soft p-1">
            {(["en", "fr"] as const).map((l) => (
              <button key={l} type="button" aria-pressed={noteLang === l} onClick={() => setNoteLang(l)} className={seg(noteLang === l)}>
                {l === "en" ? "English" : "Français"}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1 text-[12px] font-semibold text-muted">{t.reading}</legend>
          <div className="flex rounded-full bg-soft p-1">
            {(["simple", "standard"] as const).map((r) => (
              <button key={r} type="button" aria-pressed={reading === r} onClick={() => setReading(r)} className={seg(reading === r)}>
                {t[r]}
              </button>
            ))}
          </div>
        </fieldset>
        {replacements.length > 0 && (
          <label className="flex flex-col">
            <span className="mb-1 text-[12px] font-semibold text-muted">{t.repl}</span>
            <select value={repl} onChange={(e) => setRepl(e.target.value)} className="max-w-72 rounded-full border border-[rgb(0_77_53/0.15)] bg-white px-3 py-2 text-[14px]">
              <option value="">{t.none}</option>
              {replacements.map((o) => (
                <option key={o.din} value={o.din}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <button
          type="button"
          onClick={create}
          disabled={pending}
          className="rounded-full bg-ink px-5 py-2.5 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgb(0_107_74/0.3)] disabled:opacity-60"
        >
          {pending ? t.making : t.make}
        </button>
      </div>

      {note && note.text && (
        <div className="mt-5" aria-live="polite">
          <div lang={noteLang} className="whitespace-pre-line rounded-2xl border border-[rgb(0_77_53/0.12)] bg-white px-5 py-4 text-[15px] leading-relaxed print:border-0 print:px-0">
            {note.text}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 print:hidden">
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(note.text).then(() => setCopied(true))}
              className="flex items-center gap-1.5 rounded-full bg-soft px-4 py-2 text-[13px] font-semibold text-ink"
            >
              <Copy size={14} aria-hidden /> {copied ? t.copied : t.copy}
            </button>
            <button type="button" onClick={() => window.print()} className="flex items-center gap-1.5 rounded-full bg-soft px-4 py-2 text-[13px] font-semibold text-ink">
              <Printer size={14} aria-hidden /> {t.print}
            </button>
            <span className="text-[12px] text-muted">
              {note.source === "ai" ? t.fromAi : note.why?.startsWith("ai-check") ? t.aiFailed : t.fromTemplate}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
