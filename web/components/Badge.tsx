import type { Lang } from "@/lib/i18n";
import { T, levelLabel } from "@/lib/i18n";

/** Risk / status pill. Colour is never the only signal: every pill has a word and a shape. */
export default function Badge({ level, status, lang }: { level?: string; status?: string; lang: Lang }) {
  const t = T[lang];
  let cls = "bg-soft text-ink";
  let label = levelLabel(level, lang);
  let dot = "bg-brand";
  if (status === "short") {
    cls = "bg-high text-white";
    label = t.shortNow;
    dot = "bg-white";
  } else if (status === "anticipated") {
    cls = "bg-high-bg text-high";
    label = t.anticipated;
    dot = "bg-high";
  } else if (level === "high") {
    cls = "bg-high-bg text-high";
    dot = "bg-high";
  } else if (level === "rising") {
    cls = "bg-rising-bg text-[#92400E]";
    dot = "bg-rising";
  }
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[13px] font-semibold ${cls}`}>
      <span aria-hidden className={`size-2 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
