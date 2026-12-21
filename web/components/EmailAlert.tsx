"use client";

import { useState } from "react";
import { Lock, Mail } from "lucide-react";
import type { Lang } from "@/lib/i18n";

const L = {
  en: {
    open: "Email me these changes",
    openPreview: "Preview the email version",
    previewTitle: "Email preview",
    previewSub: "This is what the email looks like. Sending isn’t switched on in this version, so we don’t ask for an address.",
    title: "One-time email",
    sub: "Get this summary by email, just once. We don’t keep this address.",
    monthly: "Want it every month instead? Use Get notified above.",
    email: "Your email",
    consent: "I agree to receive this email from Supplyline.",
    preview: "Preview the email",
    send: "Send it to me",
    sending: "Sending…",
    previewH: "This is the exact email you would get",
    noDins: (a: "patient" | "pharmacist") => (a === "patient" ? "Save some medications first: the email lists them." : "Load your stock first: the email lists your products."),
    why: {
      sent: "Sent. Check your inbox (and spam folder).",
      "sending-off": "Preview only: sending isn’t switched on in this demo, so nothing was sent and your address wasn’t kept.",
      "bad-email": "That email address doesn’t look right.",
      "no-consent": "Please tick the consent box first.",
      "rate-limited": "Too many emails in the last hour. Try again later.",
      error: "Something went wrong. Nothing was sent.",
    } as Record<string, string>,
  },
  fr: {
    open: "M’envoyer ces changements par courriel",
    openPreview: "Aperçu de la version courriel",
    previewTitle: "Aperçu du courriel",
    previewSub: "Voici à quoi ressemble le courriel. L’envoi n’est pas activé dans cette version, donc nous ne demandons pas d’adresse.",
    title: "Courriel unique",
    sub: "Recevez ce résumé par courriel, une seule fois. Nous ne gardons pas cette adresse.",
    monthly: "Vous le voulez chaque mois? Utilisez « Recevoir des alertes » plus haut.",
    email: "Votre courriel",
    consent: "J’accepte de recevoir ce courriel de Supplyline.",
    preview: "Aperçu du courriel",
    send: "Me l’envoyer",
    sending: "Envoi…",
    previewH: "Voici le courriel exact que vous recevriez",
    noDins: (a: "patient" | "pharmacist") =>
      a === "patient" ? "Enregistrez d’abord des médicaments : le courriel les énumère." : "Chargez d’abord votre stock : le courriel énumère vos produits.",
    why: {
      sent: "Envoyé. Vérifiez votre boîte de réception (et les indésirables).",
      "sending-off": "Aperçu seulement : l’envoi n’est pas activé dans cette démo, donc rien n’a été envoyé et votre adresse n’a pas été gardée.",
      "bad-email": "Cette adresse courriel ne semble pas valide.",
      "no-consent": "Veuillez d’abord cocher la case de consentement.",
      "rate-limited": "Trop de courriels dans la dernière heure. Réessayez plus tard.",
      error: "Un problème est survenu. Rien n’a été envoyé.",
    } as Record<string, string>,
  },
};

export default function EmailAlert({ lang, audience, dins, emailOn }: { lang: Lang; emailOn: boolean; audience: "patient" | "pharmacist"; dins: string[] }) {
  const t = L[lang];
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [mail, setMail] = useState<{ subject: string; html: string } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const call = async (send: boolean) => {
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/alert-email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, consent, lang, audience, dins, send }),
      });
      const j = await r.json();
      setMail({ subject: j.subject, html: j.html });
      if (send) setMsg(t.why[j.why] ?? t.why.error);
    } catch {
      setMsg(t.why.error);
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          if (dins.length) call(false);
        }}
        className="glass flex items-center justify-center gap-2 px-5 py-3.5 text-[15px] font-semibold text-ink"
      >
        <Mail size={18} aria-hidden /> {emailOn ? t.open : t.openPreview}
      </button>
    );
  }

  return (
    <section className="glass px-5 py-5" aria-labelledby="mail-h">
      <h2 id="mail-h" className="flex items-center gap-2 text-[18px] font-bold">
        <Mail size={18} aria-hidden /> {emailOn ? t.title : t.previewTitle}
      </h2>
      <p className="mt-1 text-[14px] text-muted">{emailOn ? t.sub : t.previewSub}{emailOn && audience === "patient" && <> {t.monthly}</>}</p>
      {dins.length === 0 ? (
        <p className="mt-3 rounded-2xl bg-soft px-4 py-3 text-[14px]">{t.noDins(audience)}</p>
      ) : !emailOn ? (
        msg && <p role="status" className="mt-3 rounded-2xl bg-soft px-4 py-3 text-[14px]">{msg}</p>
      ) : (
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            call(true);
          }}
        >
          <label className="flex flex-col gap-1 text-[13px] font-semibold text-muted">
            {t.email}
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="max-w-sm rounded-full border border-line bg-white px-4 py-2.5 text-[16px] font-normal text-text"
            />
          </label>
          <label className="flex items-start gap-2 text-[14px]">
            <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 accent-[#006b4a]" />
            {t.consent}
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={busy} className="rounded-full bg-ink px-5 py-2.5 text-[14px] font-semibold text-white disabled:opacity-60">
              {busy ? t.sending : t.send}
            </button>
            {!mail && (
              <button type="button" onClick={() => call(false)} className="rounded-full bg-soft px-4 py-2.5 text-[14px] font-semibold text-ink">
                {t.preview}
              </button>
            )}
          </div>
          {msg && (
            <p role="status" className="rounded-2xl bg-soft px-4 py-2.5 text-[14px] font-semibold text-ink">
              {msg}
            </p>
          )}
          <p className="flex items-center gap-2 text-[12px] text-muted">
            <Lock size={13} aria-hidden /> {lang === "fr" ? "Cette adresse sert une seule fois et n’est pas enregistrée." : "This address is used once and not saved."}
          </p>
        </form>
      )}
      {mail && dins.length > 0 && (
        <div className="mt-4">
          <p className="mb-1 text-[13px] font-semibold text-muted">{t.previewH}</p>
          <p className="mb-2 text-[14px] font-semibold">{mail.subject}</p>
          <iframe title={t.previewH} srcDoc={mail.html} sandbox="" className="h-[420px] w-full rounded-2xl border border-line bg-white" />
        </div>
      )}
    </section>
  );
}
