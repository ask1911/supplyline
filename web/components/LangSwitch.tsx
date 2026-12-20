"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Globe } from "lucide-react";
import { setLang } from "@/app/actions";
import type { Lang } from "@/lib/i18n";

/** EN/FR segmented switch. Saves the choice in a cookie (server action) and re-renders the page on the server. */
export default function LangSwitch({ lang, onDark = false }: { lang: Lang; onDark?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  const set = (l: Lang) => {
    if (l === lang) return;
    start(async () => {
      await setLang(l);
      router.refresh();
    });
  };

  const base = "min-w-11 rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors";
  const on = onDark ? "bg-white text-ink" : "bg-ink text-white shadow-[0_4px_12px_rgb(0_107_74/0.3)]";
  const off = onDark ? "text-white hover:bg-white/15" : "text-ink hover:bg-soft";

  return (
    <div
      role="group"
      aria-label="Language / Langue"
      aria-busy={pending}
      className={`inline-flex items-center gap-1 rounded-full p-1 ${onDark ? "border border-white/40" : "border border-[rgb(0_77_53/0.14)] bg-white/80"}`}
    >
      <Globe size={16} aria-hidden className={`ml-1.5 mr-0.5 ${onDark ? "text-white/90" : "text-ink"}`} />
      {(["en", "fr"] as const).map((l) => (
        <button key={l} type="button" aria-pressed={l === lang} onClick={() => set(l)} className={`${base} ${l === lang ? on : off}`}>
          <span className="sm:hidden">{l.toUpperCase()}</span>
          <span className="hidden sm:inline" lang={l}>
            {l === "en" ? "English" : "Français"}
          </span>
        </button>
      ))}
    </div>
  );
}
