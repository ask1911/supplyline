import { confirmEmail } from "@/lib/alert-email";
import { emailReady, sendMail } from "@/lib/mailer";
import { pushEndpointOk } from "@/lib/notify-rules";
import { cleanDins, confirmTokenFor, deleteSub, idFor, newId, readSub, saveSub, storeReady, tokenFor, tokenOk, type PushTarget } from "@/lib/subscribers";

/* POST /api/notify/subscribe
   {kind:"push", subscription:{endpoint, keys:{p256dh, auth}}, dins, lang}
   {kind:"email", email, consent:true, dins, lang}      new sign-up: sends a confirmation link, nothing else until it is used
   {kind:"email", id, token, dins, lang}                update the medications of a sign-up made on this phone
   Every email sign-up has its own random id, so nobody can change or cancel someone else's by typing their address. */

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
const recent = new Map<string, number[]>(); // best-effort limits, per server instance
const HOUR = 3_600_000;

function limited(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const times = (recent.get(key) ?? []).filter((x) => now - x < windowMs);
  if (times.length >= max) return true;
  recent.set(key, [...times, now]);
  return false;
}
const no = (why: string, status = 400) => Response.json({ ok: false, why }, { status });

export async function POST(req: Request) {
  if (!storeReady()) return no("not-configured", 503);
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return no("bad-json");
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "?";
  if (limited(`ip:${ip}`, 30, HOUR)) return no("rate-limited", 429);

  const lang = b.lang === "fr" ? "fr" : "en";
  const dins = cleanDins(b.dins);
  const created = new Date().toISOString();

  if (b.kind === "push") {
    const s = b.subscription as Partial<PushTarget> | undefined;
    const endpoint = String(s?.endpoint ?? "");
    if (!pushEndpointOk(endpoint) || !s?.keys?.p256dh || !s?.keys?.auth) return no("bad-subscription");
    const id = idFor("push", endpoint);
    const old = await readSub("push", id);
    await saveSub({
      kind: "push", id, lang, dins,
      created: old?.created ?? created,
      ...(old?.lastSent ? { lastSent: old.lastSent } : {}),
      push: { endpoint, keys: { p256dh: String(s.keys.p256dh), auth: String(s.keys.auth) } },
    });
    return Response.json({ ok: true, id, token: tokenFor(id), kind: "push" });
  }

  if (b.kind !== "email") return no("bad-kind");

  if (b.id !== undefined) {
    const id = String(b.id);
    if (!/^[a-f0-9]{32}$/.test(id) || !tokenOk(id, String(b.token))) return no("bad-token", 403);
    const old = await readSub("email", id);
    if (!old) return no("gone", 404);
    await saveSub({ ...old, dins, lang });
    return Response.json({ ok: true, id, token: tokenFor(id), kind: "email", confirmed: !!old.confirmed });
  }

  if (!emailReady()) return no("email-off", 503);
  const email = String(b.email ?? "").trim();
  if (!EMAIL.test(email)) return no("bad-email");
  if (b.consent !== true) return no("no-consent");
  if (limited(`mail-ip:${ip}`, 5, HOUR) || limited(`mail:${idFor("email", email)}`, 3, 24 * HOUR)) return no("rate-limited", 429);

  const id = newId();
  await saveSub({ kind: "email", id, lang, dins, created, email });
  const site = new URL(req.url).origin;
  const sent = await sendMail({ to: email, ...confirmEmail(lang, `${site}/api/notify/confirm?id=${id}&c=${confirmTokenFor(id)}&l=${lang}`) });
  if (!sent.ok) {
    await deleteSub("email", id);
    return no("send-failed", 502);
  }
  return Response.json({ ok: true, id, token: tokenFor(id), kind: "email", confirmed: false });
}
