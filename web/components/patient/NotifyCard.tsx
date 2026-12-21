"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { BellRing, Lock, Mail, Smartphone } from "lucide-react";
import { useMeds } from "./store";
import { postSubscribe, registerSW, setNotify, urlBase64ToUint8Array, useNotify } from "./notify-store";
import type { Lang } from "@/lib/i18n";

const L = {
  en: {
    h: "Get notified",
    sub: "We check Health Canada’s data every month and tell you if anything changes for your saved medications.",
    pushH: "Phone notifications",
    pushOff: "A banner on your phone when something changes. No account, no email needed.",
    pushOn: "On for this phone.",
    turnOn: "Turn on",
    turnOff: "Turn off",
    sample: "Show a sample",
    denied: "Notifications are blocked for this site. Turn them on in your phone’s or browser’s settings, then try again.",
    unsupported: "This browser can’t show notifications. Try Chrome, Edge, Firefox or Safari.",
    iosH: "On iPhone, add Supplyline to your Home Screen first:",
    iosSteps: ["Tap the Share button (square with an arrow).", "Tap “Add to Home Screen”.", "Open Supplyline from your Home Screen and come back here."],
    mailH: "Monthly email",
    mailOff: "One short email a month, only when something changed.",
    email: "Your email",
    consent: "I agree to get this monthly email. I can unsubscribe any time, which deletes my address.",
    signUp: "Sign me up",
    mailOn: (a: string) => `Monthly email to ${a}.`,
    mailPending: (a: string) => `Almost done: open the link we sent to ${a}. Nothing else is sent until you do.`,
    tooMany: "Too many tries. Please try again later.",
    unsub: "Unsubscribe",
    keep: "We keep your address only to send this email, with your saved medication codes (DINs). Nothing else about you.",
    pushKeep: "Your phone gives us an anonymous delivery address. We store it with your saved medication codes (DINs), nothing else.",
    busy: "One moment…",
    failed: "That didn’t work. Please try again.",
    badEmail: "Please check the email address.",
    needConsent: "Please tick the box to agree.",
    sampleTitle: "Supplyline: 1 change for your medications",
    sampleBody: "Sample: Dilantin: Shortage expected",
  },
  fr: {
    h: "Recevoir des alertes",
    sub: "Nous vérifions les données de Santé Canada chaque mois et vous avertissons si quelque chose change pour vos médicaments enregistrés.",
    pushH: "Notifications sur le téléphone",
    pushOff: "Une bannière sur votre téléphone quand quelque chose change. Aucun compte ni courriel.",
    pushOn: "Activées sur ce téléphone.",
    turnOn: "Activer",
    turnOff: "Désactiver",
    sample: "Voir un exemple",
    denied: "Les notifications sont bloquées pour ce site. Activez-les dans les réglages du téléphone ou du navigateur, puis réessayez.",
    unsupported: "Ce navigateur ne peut pas afficher de notifications. Essayez Chrome, Edge, Firefox ou Safari.",
    iosH: "Sur iPhone, ajoutez d’abord Supplyline à l’écran d’accueil :",
    iosSteps: ["Touchez le bouton Partager (carré avec une flèche).", "Touchez « Sur l’écran d’accueil ».", "Ouvrez Supplyline depuis l’écran d’accueil et revenez ici."],
    mailH: "Courriel mensuel",
    mailOff: "Un court courriel par mois, seulement si quelque chose a changé.",
    email: "Votre courriel",
    consent: "J’accepte de recevoir ce courriel mensuel. Je peux me désabonner en tout temps, ce qui supprime mon adresse.",
    signUp: "M’inscrire",
    mailOn: (a: string) => `Courriel mensuel à ${a}.`,
    mailPending: (a: string) => `Presque terminé : ouvrez le lien envoyé à ${a}. Rien d’autre n’est envoyé avant.`,
    tooMany: "Trop d’essais. Veuillez réessayer plus tard.",
    unsub: "Se désabonner",
    keep: "Nous gardons votre adresse seulement pour envoyer ce courriel, avec les codes (DIN) de vos médicaments. Rien d’autre.",
    pushKeep: "Votre téléphone nous donne une adresse de livraison anonyme. Nous la gardons avec les codes (DIN) de vos médicaments, rien d’autre.",
    busy: "Un instant…",
    failed: "Ça n’a pas fonctionné. Veuillez réessayer.",
    badEmail: "Veuillez vérifier l’adresse courriel.",
    needConsent: "Veuillez cocher la case pour accepter.",
    sampleTitle: "Supplyline : 1 changement pour vos médicaments",
    sampleBody: "Exemple : Dilantin : Pénurie prévue",
  },
} satisfies Record<Lang, unknown>;

type Support = "unknown" | "ok" | "ios-browser" | "unsupported";

function detect(): Support {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1 && !/android/i.test(navigator.userAgent));
  const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const has = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (ios && !standalone) return "ios-browser";
  return has ? "ok" : "unsupported";
}
const noop = () => () => {};

export default function NotifyCard({ lang, emailOn }: { lang: Lang; emailOn: boolean }) {
  const t = L[lang];
  const { meds } = useMeds();
  const state = useNotify();
  const support = useSyncExternalStore(noop, detect, () => "unknown" as Support);
  const [perm, setPerm] = useState<NotificationPermission | null>(null);
  const [busy, setBusy] = useState<"push" | "email" | null>(null);
  const [msg, setMsg] = useState<{ push?: string; email?: string }>({});
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    if (support !== "ok") return;
    registerSW().catch(() => {});
    const id = setTimeout(() => setPerm(Notification.permission), 0);
    return () => clearTimeout(id);
  }, [support]);

  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

  async function turnOnPush() {
    setBusy("push");
    setMsg({});
    try {
      const p = await Notification.requestPermission();
      setPerm(p);
      if (p !== "granted") return;
      const reg = (await registerSW()) ?? (await navigator.serviceWorker.ready);
      await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(key!) }));
      const r = await postSubscribe({ kind: "push", subscription: sub.toJSON(), dins: meds, lang });
      if (!r.ok || !r.id || !r.token) throw new Error(r.why);
      setNotify({ ...state, push: { id: r.id, token: r.token } });
    } catch {
      setMsg({ push: t.failed });
    } finally {
      setBusy(null);
    }
  }

  async function turnOffPush() {
    setBusy("push");
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      await (await reg?.pushManager.getSubscription())?.unsubscribe();
      if (state.push) await fetch("/api/notify/unsubscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "push", ...state.push }) });
      setNotify({ ...state, push: undefined });
    } finally {
      setBusy(null);
    }
  }

  async function sample() {
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification(t.sampleTitle, { body: t.sampleBody, icon: "/icon-192.png", badge: "/badge-96.png", tag: "supplyline-sample", data: { url: "/patient/changes" } });
  }

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    setMsg({});
    if (!consent) return setMsg({ email: t.needConsent });
    setBusy("email");
    try {
      const r = await postSubscribe({ kind: "email", email, consent: true, dins: meds, lang });
      if (!r.ok || !r.id || !r.token) return setMsg({ email: r.why === "bad-email" ? t.badEmail : r.why === "rate-limited" ? t.tooMany : t.failed });
      setNotify({ ...state, email: { id: r.id, token: r.token, address: email.trim(), pending: !r.confirmed } });
      setEmail("");
      setConsent(false);
    } finally {
      setBusy(null);
    }
  }

  async function unsubEmail() {
    if (!state.email) return;
    setBusy("email");
    try {
      await fetch("/api/notify/unsubscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "email", id: state.email.id, token: state.email.token }) });
      setNotify({ ...state, email: undefined });
    } finally {
      setBusy(null);
    }
  }

  const btn = "rounded-full px-4 py-2 text-[14px] font-semibold disabled:opacity-60";
  return (
    <section aria-labelledby="notify-h" className="glass flex flex-col gap-4 rounded-[26px] px-5 py-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#5bd39a,#0b6b4a)] text-white">
          <BellRing size={19} aria-hidden />
        </span>
        <div>
          <h2 id="notify-h" className="text-[19px] font-semibold tracking-[-0.01em]">
            {t.h}
          </h2>
          <p className="text-[14px] leading-snug text-muted">{t.sub}</p>
        </div>
      </div>

      {/* phone notifications */}
      <div className="flex flex-col gap-2 rounded-2xl bg-page px-4 py-3.5">
        <p className="flex items-center gap-2 text-[15px] font-semibold">
          <Smartphone size={17} aria-hidden /> {t.pushH}
        </p>
        {support === "ios-browser" ? (
          <div className="text-[14px]">
            <p>{t.iosH}</p>
            <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-muted">
              {t.iosSteps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
        ) : support === "unsupported" || (support === "ok" && !key) ? (
          <p className="text-[14px] text-muted">{t.unsupported}</p>
        ) : perm === "denied" ? (
          <p className="text-[14px] text-muted">{t.denied}</p>
        ) : state.push && perm === "granted" ? (
          <>
            <p className="text-[14px] text-ink">{t.pushOn}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={sample} className={`${btn} bg-ink text-white`}>
                {t.sample}
              </button>
              <button type="button" disabled={busy === "push"} onClick={turnOffPush} className={`${btn} border border-line bg-card text-text`}>
                {busy === "push" ? t.busy : t.turnOff}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-[14px] text-muted">{t.pushOff}</p>
            <div>
              <button type="button" disabled={busy === "push" || support !== "ok"} onClick={turnOnPush} className={`${btn} bg-ink text-white`}>
                {busy === "push" ? t.busy : t.turnOn}
              </button>
            </div>
          </>
        )}
        {msg.push && (
          <p role="alert" className="text-[13px] text-high">
            {msg.push}
          </p>
        )}
        <p className="flex items-start gap-1.5 text-[12px] text-muted">
          <Lock size={12} aria-hidden className="mt-0.5 shrink-0" /> {t.pushKeep}
        </p>
      </div>

      {/* monthly email: shown only when sending really works (lib/mailer.ts) */}
      {(emailOn || state.email) && (
        <div className="flex flex-col gap-2 rounded-2xl bg-page px-4 py-3.5">
          <p className="flex items-center gap-2 text-[15px] font-semibold">
            <Mail size={17} aria-hidden /> {t.mailH}
          </p>
          {state.email ? (
            <>
              <p className="text-[14px] text-ink">{state.email.pending ? t.mailPending(state.email.address) : t.mailOn(state.email.address)}</p>
              <div>
                <button type="button" disabled={busy === "email"} onClick={unsubEmail} className={`${btn} border border-line bg-card text-text`}>
                  {busy === "email" ? t.busy : t.unsub}
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={signUp} className="flex flex-col gap-2">
              <p className="text-[14px] text-muted">{t.mailOff}</p>
              <label className="sr-only" htmlFor="notify-email">
                {t.email}
              </label>
              <input
                id="notify-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.email}
                className="rounded-full border border-line bg-card px-4 py-2.5 text-[15px] outline-none focus:border-ink"
              />
              <label className="flex items-start gap-2 text-[13px]">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 accent-[#0b6b4a]" />
                {t.consent}
              </label>
              <div>
                <button type="submit" disabled={busy === "email"} className={`${btn} bg-ink text-white`}>
                  {busy === "email" ? t.busy : t.signUp}
                </button>
              </div>
            </form>
          )}
          {msg.email && (
            <p role="alert" className="text-[13px] text-high">
              {msg.email}
            </p>
          )}
          <p className="flex items-start gap-1.5 text-[12px] text-muted">
            <Lock size={12} aria-hidden className="mt-0.5 shrink-0" /> {t.keep}
          </p>
        </div>
      )}
    </section>
  );
}
