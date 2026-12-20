import { buildAlertEmail, type Audience } from "@/lib/alert-email";

/* POST /api/alert-email {email, consent, lang, audience, dins, send}
   Always returns the exact email as a preview. Sends it only if RESEND_API_KEY is set (free plan),
   the person ticked consent, and the address looks valid. The address is never stored. */

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
const recent = new Map<string, number[]>(); // ip → send times (best-effort limit per server instance)

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const lang = b.lang === "fr" ? "fr" : "en";
  const audience: Audience = b.audience === "pharmacist" ? "pharmacist" : "patient";
  const dins = Array.isArray(b.dins) ? b.dins.map((x) => String(x).replace(/\D/g, "").padStart(8, "0")).slice(0, 200) : [];
  const site = new URL(req.url).origin;
  const mail = buildAlertEmail({ dins, lang, audience, site });

  if (b.send !== true) return Response.json({ ...mail, sent: false, why: "preview" });

  const email = String(b.email ?? "").trim();
  if (!EMAIL.test(email)) return Response.json({ ...mail, sent: false, why: "bad-email" }, { status: 400 });
  if (b.consent !== true) return Response.json({ ...mail, sent: false, why: "no-consent" }, { status: 400 });
  const key = process.env.RESEND_API_KEY;
  if (!key) return Response.json({ ...mail, sent: false, why: "sending-off" });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "?";
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((x) => now - x < 3_600_000);
  if (times.length >= 5) return Response.json({ ...mail, sent: false, why: "rate-limited" }, { status: 429 });
  recent.set(ip, [...times, now]);

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.ALERT_FROM ?? "Supplyline <onboarding@resend.dev>",
      to: [email],
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    }),
  });
  return Response.json({ ...mail, sent: res.ok, why: res.ok ? "sent" : `send-failed-${res.status}` }, { status: res.ok ? 200 : 502 });
}
