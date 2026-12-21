// Every template note (all drugs × EN/FR × simple/standard × with/without a switch) must pass the safety check.
// Run: npm run test:notes
import { readFileSync } from "node:fs";
const root = new URL("../lib/", import.meta.url).pathname;
const { noteFacts, templateNote, factStrings } = await import(root + "note.ts");
const { checkNote } = await import(root + "note-check.ts");
const drugs = JSON.parse(readFileSync(root + "../data/drugs.json", "utf8"));
let n = 0, bad = 0;
for (const d of drugs) for (const lang of ["en", "fr"]) for (const reading of ["simple", "standard"]) for (const r of [null, ...d.replacements.map((x: { din: string }) => x.din)]) {
  const f = noteFacts(d, lang, reading, r); const text = templateNote(f); const c = checkNote(text, factStrings(f)); n++;
  if (!c.ok) { bad++; if (bad < 6) console.log(d.din, lang, reading, c.problems, "\n", text); }
}
console.log({ notes: n, failed: bad });
if (bad) process.exit(1);
