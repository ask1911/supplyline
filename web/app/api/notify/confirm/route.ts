import { notifyPage } from "@/lib/notify-page";
import { confirmTokenOk, readSub, saveSub, storeReady } from "@/lib/subscribers";

/* The link in the confirmation email: ?id=…&c=…&l=en|fr
   GET shows a button and changes nothing (mail scanners open links by themselves); POST confirms. */

const T = {
  en: { ask: "Get Supplyline’s monthly email about your saved medications?", yes: "Yes, confirm", done: "You’re signed up. We’ll email you only when something changes.", bad: "This link doesn’t work or has expired. You can sign up again in the app." },
  fr: { ask: "Recevoir le courriel mensuel de Supplyline sur vos médicaments enregistrés?", yes: "Oui, confirmer", done: "Vous êtes inscrit. Nous vous écrirons seulement si quelque chose change.", bad: "Ce lien ne fonctionne pas ou a expiré. Vous pouvez vous réinscrire dans l’application." },
};

async function handle(req: Request, confirm: boolean) {
  const q = new URL(req.url).searchParams;
  const lang = q.get("l") === "fr" ? "fr" : "en";
  const t = T[lang];
  const id = q.get("id") ?? "";
  const c = q.get("c") ?? "";
  const sub = storeReady() && confirmTokenOk(id, c) ? await readSub("email", id) : null;
  if (!sub) return notifyPage(t.bad, { status: 400, lang });
  if (sub.confirmed) return notifyPage(t.done, { lang });
  if (!confirm) return notifyPage(t.ask, { lang, button: { label: t.yes, action: `/api/notify/confirm?id=${id}&c=${c}&l=${lang}` } });
  await saveSub({ ...sub, confirmed: new Date().toISOString() });
  return notifyPage(t.done, { lang });
}

export const GET = (req: Request) => handle(req, false);
export const POST = (req: Request) => handle(req, true);
