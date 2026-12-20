"use client";

import { useMeds } from "./store";

export default function SaveButton({ din, save, saved }: { din: string; save: string; saved: string }) {
  const { has, toggle } = useMeds();
  const on = has(din);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => toggle(din)}
      className={`rounded-full px-5 py-3.5 text-[16px] font-semibold ${on ? "bg-soft text-ink" : "bg-ink text-white shadow-[0_10px_24px_rgb(0_107_74/0.3)]"}`}
    >
      {on ? saved : save}
    </button>
  );
}
