import "server-only";
import type { Drug } from "./data";
import { getDrug } from "./data";
import { fmtDate, nice, type Lang } from "./i18n";
import { drugLine, drugName } from "./view";

/* Patient note: facts come from the data, words from a fixed template (always works, free).
   An optional AI writer (lib/note-ai.ts) may reword the same facts; it is checked by note-check.ts. */

export type Reading = "simple" | "standard";

export type NoteFacts = {
  lang: Lang;
  reading: Reading;
  kind: "short" | "anticipated" | "watch" | "ok";
  name: string;
  line: string;
  since: string | null;
  expectedBack: string | null;
  replacement: string | null;
  /** The replacement has another strength or form, so the directions may change. */
  differs: boolean;
};

export function noteFacts(d: Drug, lang: Lang, reading: Reading, replDin?: string | null): NoteFacts {
  const match = replDin ? d.replacements.find((x) => x.din === replDin) : undefined;
  const r = match ? getDrug(match.din) : undefined;
  const kind = d.status === "short" ? "short" : d.status === "anticipated" ? "anticipated" : d.level === "high" || d.level === "rising" ? "watch" : "ok";
  return {
    lang,
    reading,
    kind,
    name: drugName(d, lang),
    line: drugLine(d, lang),
    since: d.status !== "ok" && d.report?.start ? fmtDate(d.report.start, lang) : null,
    expectedBack: d.status !== "ok" && d.report?.estimated_end ? fmtDate(d.report.estimated_end, lang) : null,
    replacement: r ? `${drugName(r, lang)} (${drugLine(r, lang)}, ${nice(r.company)})` : null,
    differs: !!match && !(match.same_strength && match.same_form),
  };
}

/** Every string the AI is given: the number check allows only numbers that appear here. */
export function factStrings(f: NoteFacts): string[] {
  return [f.name, f.line, f.since, f.expectedBack, f.replacement].filter((x): x is string => !!x);
}

export function templateNote(f: NoteFacts): string {
  const simple = f.reading === "simple";
  if (f.lang === "fr") {
    const head = `Votre médicament : ${f.name} (${f.line})`;
    const status = {
      short: simple
        ? `Ce médicament manque en ce moment${f.since ? ` depuis le ${f.since}` : ""}.`
        : `Santé Canada indique que ce médicament est en pénurie${f.since ? ` depuis le ${f.since}` : ""}${f.expectedBack ? `. Le fabricant prévoit un retour vers le ${f.expectedBack}, mais cette date peut changer` : ""}.`,
      anticipated: simple
        ? `Ce médicament pourrait manquer bientôt${f.since ? `, à partir du ${f.since}` : ""}.`
        : `Le fabricant a informé Santé Canada qu’une pénurie pourrait commencer${f.since ? ` vers le ${f.since}` : " bientôt"}. Rien ne change pour vous aujourd’hui.`,
      watch: simple
        ? "Ce médicament n’est pas en pénurie. Nous le surveillons."
        : "Ce médicament n’est pas en pénurie en ce moment, mais nous surveillons son approvisionnement de près.",
      ok: "Il n’y a aucun problème d’approvisionnement pour ce médicament en ce moment.",
    }[f.kind];
    const plan =
      f.kind === "ok"
        ? null
        : f.replacement
          ? simple
            ? `Au besoin, nous pourrions vous donner ${f.replacement}. C’est le même ingrédient. Nous vérifierons d’abord que c’est bon pour vous.${f.differs ? " La teneur ou la forme est différente : le mode d’emploi peut changer. Nous vous l’expliquerons." : ""}`
            : `Au besoin, nous pouvons vous passer à ${f.replacement}, une version approuvée avec le même ingrédient. Nous vérifierons d’abord que c’est sûr pour vous.${f.differs ? " La teneur ou la forme est différente : le mode d’emploi peut changer et nous le reverrons avec vous." : ""}`
          : simple
            ? "Au besoin, nous trouverons une autre option avec vous et votre médecin."
            : "Au besoin, nous trouverons une solution sûre avec vous et votre médecin.";
    const todo = simple
      ? "Renouvelez à la date habituelle. Inutile d’en acheter plus. N’arrêtez pas votre médicament sans nous en parler."
      : "Renouvelez à la date habituelle et appelez-nous quelques jours avant d’en manquer. Inutile d’en acheter plus : cela aggrave les pénuries pour tout le monde. N’arrêtez jamais un médicament sans en parler à un professionnel de la santé.";
    const help = "Des questions? Parlez à votre pharmacien. Conseils santé en tout temps : 811. Urgence : 911.";
    return [head, status, plan, todo, help].filter(Boolean).join("\n\n");
  }

  const head = `About your medication: ${f.name} (${f.line})`;
  const status = {
    short: simple
      ? `This medication is short right now${f.since ? `, since ${f.since}` : ""}.`
      : `Health Canada lists this medication as short${f.since ? ` since ${f.since}` : ""}${f.expectedBack ? `. The company expects supply to return around ${f.expectedBack}, but that date can change` : ""}.`,
    anticipated: simple
      ? `This medication may run short soon${f.since ? `, from about ${f.since}` : ""}.`
      : `The company told Health Canada a shortage may start${f.since ? ` around ${f.since}` : " soon"}. Nothing changes for you today.`,
    watch: simple
      ? "This medication is not short. We are keeping an eye on it."
      : "This medication is not short right now, but we are watching its supply closely.",
    ok: "There are no supply problems with this medication right now.",
  }[f.kind];
  const plan =
    f.kind === "ok"
      ? null
      : f.replacement
        ? simple
          ? `If needed, we may be able to give you ${f.replacement}. It has the same ingredient. We will check that it is right for you first.${f.differs ? " The strength or form is different, so your directions may change. We will explain them." : ""}`
          : `If needed, we can switch you to ${f.replacement}, an approved version with the same ingredient. We will check that it is safe for you first.${f.differs ? " The strength or form is different, so your directions may change and we will go over them with you." : ""}`
        : simple
          ? "If needed, we will find another option with you and your doctor."
          : "If needed, we will work with you and your doctor to find a safe option.";
  const todo = simple
    ? "Refill at your usual time. There is no need to buy extra. Don’t stop your medication without talking to us."
    : "Refill at your usual time and call us a few days before you run out. There is no need to buy extra: it makes shortages worse for everyone. Never stop a medication without talking to a health professional.";
  const help = "Questions? Talk to your pharmacist. Health advice any time: 811. Emergency: 911.";
  return [head, status, plan, todo, help].filter(Boolean).join("\n\n");
}
