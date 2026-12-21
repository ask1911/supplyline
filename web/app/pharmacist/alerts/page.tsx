import Alerts, { type AlertRow } from "@/components/stock/Alerts";
import { getChanges, getSummary } from "@/lib/data";
import { fmtDate, nice } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { emailReady } from "@/lib/mailer";
import { drugLine, drugName } from "@/lib/view";

export const metadata = { title: "Changes · Supplyline" };

export default async function AlertsPage() {
  const lang = await getLang();
  const rows: AlertRow[] = getChanges().map(({ drug: d, kind, flagged }) => ({
    din: d.din,
    name: drugName(d, lang),
    line: `${drugLine(d, lang)} · ${nice(d.company)}`,
    kind,
    flagged,
    status: d.status,
    level: d.level ?? "low",
    prev: d.prev ?? "low",
    score: d.score ?? 0,
  }));
  const s = getSummary();
  const prevDate = new Date(s.data_date);
  prevDate.setUTCMonth(prevDate.getUTCMonth() - 1);
  return <Alerts emailOn={emailReady()} rows={rows} lang={lang} from={fmtDate(prevDate.toISOString().slice(0, 10), lang)} to={fmtDate(s.data_date, lang)} />;
}
