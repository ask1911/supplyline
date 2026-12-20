"use client";

import { useState } from "react";

export default function CopyQuestions({ text, label, done }: { text: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true))}
      className="mt-3 rounded-full bg-soft px-4 py-2 text-[14px] font-semibold text-ink"
    >
      {copied ? done : label}
    </button>
  );
}
