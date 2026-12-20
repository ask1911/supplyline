import { cleanDins, idFor, saveSub, storeReady, tokenFor, type PushTarget, type Sub } from "@/lib/subscribers";

/* POST /api/notify/subscribe
   {kind:"push", subscription:{endpoint, keys:{p256dh, auth}}, dins, lang}
   {kind:"email", email, consent:true, dins, lang}
   Saves (or updates) the sign-up and returns {id, token} so this phone can unsubscribe later. */

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
const recent = new Map<string, number[]>();

export async function POST(req: Request) {
  if (!storeReady()) return Response.json({ ok: false, why: "not-configured" }, { status: 503 });
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return Response.json({ ok: false, why: "bad-json" }, { status: 400 });
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "?";
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((x) => now - x < 3_600_000);
  if (times.length >= 30) return Response.json({ ok: false, why: "rate-limited" }, { status: 429 });
  recent.set(ip, [...times, now]);

  const lang = b.lang === "fr" ? "fr" : "en";
  const dins = cleanDins(b.dins);
  const created = new Date().toISOString();
  let sub: Sub;

  if (b.kind === "push") {
    const s = b.subscription as Partial<PushTarget> | undefined;
    const endpoint = String(s?.endpoint ?? "");
    if (!/^https:\/\//.test(endpoint) || endpoint.length > 1000 || !s?.keys?.p256dh || !s?.keys?.auth)
      return Response.json({ ok: false, why: "bad-subscription" }, { status: 400 });
    const id = idFor("push", endpoint);
    sub = { kind: "push", id, lang, dins, created, push: { endpoint, keys: { p256dh: String(s.keys.p256dh), auth: String(s.keys.auth) } } };
  } else if (b.kind === "email") {
    const email = String(b.email ?? "").trim();
    if (!EMAIL.test(email)) return Response.json({ ok: false, why: "bad-email" }, { status: 400 });
    if (b.consent !== true) return Response.json({ ok: false, why: "no-consent" }, { status: 400 });
    const id = idFor("email", email);
    sub = { kind: "email", id, lang, dins, created, email };
  } else {
    return Response.json({ ok: false, why: "bad-kind" }, { status: 400 });
  }

  await saveSub(sub);
  return Response.json({ ok: true, id: sub.id, token: tokenFor(sub.id), kind: sub.kind });
}
