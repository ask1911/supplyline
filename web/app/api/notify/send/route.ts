import * as webpush from "web-push";
import { buildAlertEmail, pushMessage } from "@/lib/alert-email";
import { getSummary } from "@/lib/data";
import { allSubs, deleteSub, saveSub, storeReady, tokenFor, type Sub } from "@/lib/subscribers";

/* POST /api/notify/send   (Authorization: Bearer NOTIFY_SECRET)
   Run by GitHub Actions after each monthly data refresh. Sends each sign-up its changes for this month,
   once per data month. Body {test:true} sends to everyone even if nothing changed (a demo/test message).
   Email goes out only if RESEND_API_KEY is set. */

export const maxDuration = 60;

export async function POST(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  if (!process.env.NOTIFY_SECRET || auth !== `Bearer ${process.env.NOTIFY_SECRET}`) return Response.json({ error: "unauthorized" }, { status: 401 });
  if (!storeReady()) return Response.json({ error: "not-configured" }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  const test = body.test === true;

  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (pub && priv) webpush.setVapidDetails("https://supplyline-ca.vercel.app", pub, priv);
  const resend = process.env.RESEND_API_KEY;
  const site = new URL(req.url).origin;
  const month = getSummary().data_date;

  const n = { push: 0, email: 0, skipped: 0, removed: 0, failed: 0, emailOff: 0 };
  for (const sub of await allSubs()) {
    if (!test && sub.lastSent === month) {
      n.skipped++;
      continue;
    }
    const msg = pushMessage(sub.dins, sub.lang);
    if (!msg && !test) {
      n.skipped++;
      continue;
    }
    const ok = sub.kind === "push" ? await sendPush(sub, msg, n, pub && priv ? true : false) : await sendEmail(sub, site, resend, n);
    if (ok && !test) await saveSub({ ...sub, lastSent: month });
  }
  return Response.json({ ok: true, month, test, ...n });
}

async function sendPush(sub: Sub, msg: ReturnType<typeof pushMessage>, n: Record<string, number>, ready: boolean) {
  if (!ready || !sub.push) return false;
  const fr = sub.lang === "fr";
  const payload = msg ?? {
    title: "Supplyline",
    body: fr ? "Test : les notifications fonctionnent. Rien n’a changé pour vos médicaments." : "Test: notifications work. Nothing changed for your medications.",
  };
  try {
    await webpush.sendNotification(sub.push, JSON.stringify({ ...payload, url: "/patient/changes" }), { TTL: 7 * 24 * 3600 });
    n.push++;
    return true;
  } catch (e) {
    const code = (e as { statusCode?: number }).statusCode;
    if (code === 404 || code === 410) {
      await deleteSub("push", sub.id); // the phone unsubscribed or the app was removed
      n.removed++;
    } else n.failed++;
    return false;
  }
}

async function sendEmail(sub: Sub, site: string, key: string | undefined, n: Record<string, number>) {
  if (!sub.email) return false;
  if (!key) {
    n.emailOff++;
    return false;
  }
  const unsubscribe = `${site}/api/notify/unsubscribe?k=email&id=${sub.id}&t=${tokenFor(sub.id)}&l=${sub.lang}`;
  const mail = buildAlertEmail({ dins: sub.dins, lang: sub.lang, audience: "patient", site, unsubscribe });
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.ALERT_FROM ?? "Supplyline <onboarding@resend.dev>",
      to: [sub.email],
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      headers: { "List-Unsubscribe": `<${unsubscribe}>` },
    }),
  });
  if (res.ok) n.email++;
  else n.failed++;
  return res.ok;
}
