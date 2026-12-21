import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { del, get, list, put } from "@vercel/blob";
import type { Lang } from "./i18n";

/* Notification sign-ups, kept in a private Vercel Blob store (one small JSON file each).
   Push: the browser's push address + saved DINs + language. Email: the address + DINs + language.
   No names, no accounts. Unsubscribing deletes the file. */

export type Kind = "push" | "email";
export type PushTarget = { endpoint: string; keys: { p256dh: string; auth: string } };
export type Sub = {
  kind: Kind;
  id: string;
  lang: Lang;
  dins: string[];
  push?: PushTarget;
  email?: string;
  created: string;
  confirmed?: string; // email only: when the link in the confirmation email was used. Nothing is sent before that.
  lastSent?: string; // data date of the last notification, so a month is never sent twice
};

const secret = () => {
  const s = process.env.NOTIFY_SECRET;
  if (!s) throw new Error("NOTIFY_SECRET is not set");
  return s;
};

export const idFor = (kind: Kind, key: string) => createHash("sha256").update(`${kind}:${key.trim().toLowerCase()}`).digest("hex").slice(0, 32);
export const tokenFor = (id: string) => createHmac("sha256", secret()).update(id).digest("hex").slice(0, 32);
/** A different token for the confirmation email, so only someone who can read that inbox can confirm. */
export const confirmTokenFor = (id: string) => tokenFor(`confirm:${id}`);
export const newId = () => randomBytes(16).toString("hex");
export const confirmTokenOk = (id: string, token: string) => /^[a-f0-9]{32}$/.test(id) && same(confirmTokenFor(id), token);
export const tokenOk = (id: string, token: string) => same(tokenFor(id), token);
function same(want: string, token: string) {
  const a = Buffer.from(want);
  const b = Buffer.from(String(token));
  return a.length === b.length && timingSafeEqual(a, b);
}

const path = (kind: Kind, id: string) => `subs/${kind}/${id}.json`;
export const storeReady = () => !!process.env.BLOB_READ_WRITE_TOKEN && !!process.env.NOTIFY_SECRET;

export async function saveSub(sub: Sub) {
  await put(path(sub.kind, sub.id), JSON.stringify(sub), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
}

export async function readSub(kind: Kind, id: string): Promise<Sub | null> {
  const r = await get(path(kind, id), { access: "private", useCache: false });
  if (!r) return null;
  return JSON.parse(await new Response(r.stream).text()) as Sub;
}

export async function deleteSub(kind: Kind, id: string) {
  await del(path(kind, id));
}

export async function allSubs(): Promise<Sub[]> {
  const out: Sub[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: "subs/", cursor, limit: 1000 });
    for (const b of page.blobs) {
      const r = await get(b.pathname, { access: "private", useCache: false });
      if (r) out.push(JSON.parse(await new Response(r.stream).text()) as Sub);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

export const cleanDins = (x: unknown) =>
  Array.isArray(x) ? [...new Set(x.map((d) => String(d).replace(/\D/g, "").padStart(8, "0")))].slice(0, 200) : [];
