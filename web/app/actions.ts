"use server";

import { cookies } from "next/headers";

/** Save the reader's language choice (EN/FR) for a year. */
export async function setLang(lang: "en" | "fr") {
  (await cookies()).set("lang", lang === "fr" ? "fr" : "en", {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
}

/** Write a patient note for a drug. Template by default; AI rewording only if a key is set and it passes the checks. */
export async function makeNote(input: { din: string; lang: "en" | "fr"; reading: "simple" | "standard"; replDin: string | null }) {
  const { getDrug } = await import("@/lib/data");
  const { noteFacts } = await import("@/lib/note");
  const { aiNote } = await import("@/lib/note-ai");
  const d = getDrug(String(input.din));
  if (!d) return { text: "", source: "template" as const, why: "not-found" };
  const f = noteFacts(d, input.lang === "fr" ? "fr" : "en", input.reading === "simple" ? "simple" : "standard", input.replDin);
  return aiNote(f);
}
