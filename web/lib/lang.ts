import "server-only";
import { cookies } from "next/headers";
import type { Lang } from "./i18n";

/** The reader's language, from the cookie set by the EN/FR switch. English by default. */
export async function getLang(): Promise<Lang> {
  return (await cookies()).get("lang")?.value === "fr" ? "fr" : "en";
}
