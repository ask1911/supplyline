import "server-only";
import { getAllDrugs, getDrug, getSummary, type Drug } from "./data";
import { T, fmtDate, levelLabel, nice, type Lang } from "./i18n";
import { P, STATUS, statusKey } from "./patient";
import { drugLine, drugName } from "./view";

/* "What changed" alert email, in English or French, for a patient's saved medications or a pharmacy's stock.
   Built only from Health Canada data and fixed text (never tells anyone to buy extra). Addresses are never stored. */

export type Audience = "patient" | "pharmacist";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const nowKey = (d: Drug) => (d.status === "short" ? "short" : d.status === "anticipated" ? "anticipated" : (d.level ?? "low"));
const changed = (d: Drug) => !!d.prev && d.prev !== nowKey(d) && !(d.prev === "short" && d.status === "anticipated");

function label(key: string, lang: Lang, audience: Audience, past = false): string {
  if (audience === "patient" && past) return P[lang].wasLabel[key] ?? key;
  if (audience === "patient") {
    const isStatus = key === "short" || key === "anticipated";
    return STATUS[statusKey(isStatus ? key : "ok", isStatus ? null : key)][lang].title;
  }
  return key === "short" ? T[lang].shortNow : key === "anticipated" ? T[lang].anticipated : levelLabel(key, lang);
}

const L = {
  en: {
    subject: (n: number, month: string) => (n ? `Supplyline: ${n} change${n > 1 ? "s" : ""} for your medications (${month})` : `Supplyline: no changes for your medications (${month})`),
    subjectPh: (n: number, month: string) => (n ? `Supplyline: ${n} change${n > 1 ? "s" : ""} in your stock (${month})` : `Supplyline: no changes in your stock (${month})`),
    hello: (d: string) => `Here is what changed since last month, from Health Canada data of ${d}.`,
    changedH: "Changed",
    sameH: "No change",
    none: "Nothing changed for these medications since last month.",
    was: "was",
    open: "Open in Supplyline",
    phTotal: (n: number) => `Across Canada, ${n} products became short or expected short this month.`,
    footerMonthly:
      "You signed up for this monthly email on Supplyline. We keep your address only to send it. There is no need to buy extra; talk to your pharmacist. Information only, not medical advice. Emergency: 911.",
    unsub: "Unsubscribe (deletes your address)",
    footer:
      "You asked for this email on Supplyline. We don’t keep your address: nothing more will be sent unless you ask again. There is no need to buy extra; talk to your pharmacist. Information only, not medical advice. Emergency: 911.",
  },
  fr: {
    subject: (n: number, month: string) =>
      n ? `Supplyline : ${n} changement${n > 1 ? "s" : ""} pour vos médicaments (${month})` : `Supplyline : aucun changement pour vos médicaments (${month})`,
    subjectPh: (n: number, month: string) =>
      n ? `Supplyline : ${n} changement${n > 1 ? "s" : ""} dans votre stock (${month})` : `Supplyline : aucun changement dans votre stock (${month})`,
    hello: (d: string) => `Voici ce qui a changé depuis le mois dernier, selon les données de Santé Canada du ${d}.`,
    changedH: "Changé",
    sameH: "Aucun changement",
    none: "Rien n’a changé pour ces médicaments depuis le mois dernier.",
    was: "avant",
    open: "Ouvrir dans Supplyline",
    phTotal: (n: number) => `Partout au Canada, ${n} produits sont devenus en pénurie ou en pénurie prévue ce mois-ci.`,
    footerMonthly:
      "Vous êtes inscrit à ce courriel mensuel de Supplyline. Nous gardons votre adresse seulement pour l’envoyer. Inutile d’en acheter plus; parlez à votre pharmacien. Information seulement, pas un avis médical. Urgence : 911.",
    unsub: "Se désabonner (supprime votre adresse)",
    footer:
      "Vous avez demandé ce courriel sur Supplyline. Nous ne gardons pas votre adresse : rien d’autre ne sera envoyé à moins que vous le demandiez. Inutile d’en acheter plus; parlez à votre pharmacien. Information seulement, pas un avis médical. Urgence : 911.",
  },
};

export function buildAlertEmail(opts: { dins: string[]; lang: Lang; audience: Audience; site: string; unsubscribe?: string }) {
  const { lang, audience, site } = opts;
  const t = L[lang];
  const s = getSummary();
  const month = new Date(s.data_date).toLocaleDateString(lang === "fr" ? "fr-CA" : "en-CA", { month: "long", year: "numeric", timeZone: "UTC" });
  const drugs = [...new Set(opts.dins)].slice(0, 200).map((x) => getDrug(x)).filter((d): d is Drug => !!d);
  const moved = drugs.filter(changed);
  const same = drugs.filter((d) => !changed(d));
  const base = audience === "patient" ? `${site}/patient/drug/` : `${site}/pharmacist/drug/`;

  const row = (d: Drug, withPrev: boolean) => {
    const now = label(nowKey(d), lang, audience);
    const prev = withPrev && d.prev ? ` <span style="color:#5f6b66">(${t.was}: ${esc(label(d.prev, lang, audience, true))})</span>` : "";
    const advice = audience === "patient" ? `<div style="margin-top:4px">${esc(STATUS[statusKey(d.status, d.level)][lang].short)}</div>` : "";
    return `<tr><td style="padding:12px 0;border-top:1px solid #e3ece8">
<a href="${base}${d.din}" style="color:#006b4a;font-weight:700;text-decoration:none">${esc(drugName(d, lang))}</a>
<div style="color:#5f6b66;font-size:13px">${esc(drugLine(d, lang))} · ${esc(nice(d.company))}</div>
<div style="margin-top:4px"><strong>${esc(now)}</strong>${prev}</div>${advice}</td></tr>`;
  };

  const newShortTotal = audience === "pharmacist" ? countNewShort() : 0;
  const html = `<!doctype html><html lang="${lang}"><body style="margin:0;background:#f3f8f6;font-family:Inter,Arial,sans-serif;color:#1f2937">
<div style="max-width:560px;margin:0 auto;padding:24px">
<div style="background:#006b4a;color:#fff;border-radius:16px 16px 0 0;padding:16px 24px;font-size:20px;font-weight:700">Supplyline</div>
<div style="background:#fff;border-radius:0 0 16px 16px;padding:20px 24px">
<p style="margin:0 0 12px">${esc(t.hello(fmtDate(s.data_date, lang)))}</p>
${audience === "pharmacist" ? `<p style="margin:0 0 12px;color:#5f6b66">${esc(t.phTotal(newShortTotal))}</p>` : ""}
<h2 style="font-size:16px;margin:16px 0 0">${esc(t.changedH)} (${moved.length})</h2>
<table style="width:100%;border-collapse:collapse">${moved.length ? moved.map((d) => row(d, true)).join("") : `<tr><td style="padding:12px 0;color:#5f6b66">${esc(t.none)}</td></tr>`}</table>
${same.length ? `<h2 style="font-size:16px;margin:16px 0 0">${esc(t.sameH)} (${same.length})</h2><table style="width:100%;border-collapse:collapse">${same.map((d) => row(d, false)).join("")}</table>` : ""}
<p style="margin:20px 0 0"><a href="${site}/${audience === "patient" ? "patient/changes" : "pharmacist/alerts"}" style="display:inline-block;background:#006b4a;color:#fff;border-radius:999px;padding:10px 18px;text-decoration:none;font-weight:600">${esc(t.open)}</a></p>
</div>
<p style="font-size:12px;color:#5f6b66;line-height:1.5;margin:16px 4px 0">${opts.unsubscribe ? `${esc(t.footerMonthly)} <a href="${esc(opts.unsubscribe)}" style="color:#006b4a">${esc(t.unsub)}</a>` : esc(t.footer)}</p>
</div></body></html>`;

  const text = [
    t.hello(fmtDate(s.data_date, lang)),
    `${t.changedH} (${moved.length})`,
    ...(moved.length ? moved.map((d) => `- ${drugName(d, lang)}: ${label(nowKey(d), lang, audience)} (${t.was}: ${label(d.prev!, lang, audience, true)}) ${base}${d.din}`) : [t.none]),
    ...(same.length ? [`${t.sameH} (${same.length})`, ...same.map((d) => `- ${drugName(d, lang)}: ${label(nowKey(d), lang, audience)}`)] : []),
    "",
    opts.unsubscribe ? `${t.footerMonthly} ${t.unsub}: ${opts.unsubscribe}` : t.footer,
  ].join("\n");

  const subject = (audience === "patient" ? t.subject : t.subjectPh)(moved.length, month);
  return { subject, html, text, changed: moved.length, total: drugs.length };
}

function countNewShort() {
  let n = 0;
  for (const d of getAllDrugs()) if (d.status !== "ok" && d.prev && d.prev !== "short") n++;
  return n;
}

/** Sent once when someone signs up for the monthly email. Lists no medications, in case the address was mistyped. */
export function confirmEmail(lang: Lang, link: string) {
  const t =
    lang === "fr"
      ? { subject: "Confirmez votre courriel mensuel Supplyline", body: "Quelqu’un, sans doute vous, a demandé le courriel mensuel de Supplyline à cette adresse. Confirmez pour le recevoir.", btn: "Confirmer", no: "Ce n’était pas vous? Ignorez ce message : rien d’autre ne sera envoyé et l’adresse sera supprimée." }
      : { subject: "Confirm your monthly Supplyline email", body: "Someone, probably you, asked for Supplyline’s monthly email at this address. Confirm to start getting it.", btn: "Confirm", no: "Wasn’t you? Ignore this message: nothing else will be sent and the address will be deleted." };
  return {
    subject: t.subject,
    html: `<!doctype html><html lang="${lang}"><body style="margin:0;background:#f3f8f6;font-family:Inter,Arial,sans-serif;color:#1f2937"><div style="max-width:560px;margin:0 auto;padding:24px"><div style="background:#fff;border-radius:16px;padding:24px"><p style="margin:0 0 16px">${esc(t.body)}</p><p style="margin:0 0 16px"><a href="${esc(link)}" style="display:inline-block;background:#006b4a;color:#fff;border-radius:999px;padding:10px 18px;text-decoration:none;font-weight:600">${esc(t.btn)}</a></p><p style="margin:0;color:#5f6b66;font-size:13px">${esc(t.no)}</p></div></div></body></html>`,
    text: `${t.body}\n\n${link}\n\n${t.no}`,
  };
}

/** Short text for a phone notification about the saved medications that changed this month (null = nothing changed). */
export function pushMessage(dins: string[], lang: Lang): { title: string; body: string } | null {
  const moved = [...new Set(dins)]
    .slice(0, 200)
    .map((x) => getDrug(x))
    .filter((d): d is Drug => !!d && changed(d));
  if (!moved.length) return null;
  const title =
    lang === "fr"
      ? `Supplyline : ${moved.length} changement${moved.length > 1 ? "s" : ""} pour vos médicaments`
      : `Supplyline: ${moved.length} change${moved.length > 1 ? "s" : ""} for your medications`;
  const lines = moved.slice(0, 3).map((d) => `${drugName(d, lang)}: ${label(nowKey(d), lang, "patient")}`);
  if (moved.length > 3) lines.push(lang === "fr" ? `et ${moved.length - 3} autre(s)` : `and ${moved.length - 3} more`);
  return { title, body: lines.join("\n") };
}
