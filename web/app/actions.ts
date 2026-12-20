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
