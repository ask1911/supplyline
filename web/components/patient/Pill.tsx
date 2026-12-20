import type { Lang } from "@/lib/i18n";
import { STATUS, statusKey } from "@/lib/patient";

const STYLE = {
  short: "bg-high text-white",
  anticipated: "bg-high-bg text-high",
  high: "bg-high-bg text-high",
  rising: "bg-rising-bg text-[#92400E]",
  low: "bg-soft text-ink",
} as const;

const DOT = { short: "bg-white", anticipated: "bg-high", high: "bg-high", rising: "bg-rising", low: "bg-brand" } as const;

/** Patient-facing status pill: plain words, never only colour. */
export default function Pill({ status, level, lang }: { status: string; level?: string | null; lang: Lang }) {
  const k = statusKey(status, level);
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[13px] font-semibold ${STYLE[k]}`}>
      <span aria-hidden className={`size-2 rounded-full ${DOT[k]}`} />
      {STATUS[k][lang].title}
    </span>
  );
}
