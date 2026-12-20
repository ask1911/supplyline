# Supplyline

**See drug shortages coming before the shelf is empty.**

Supplyline predicts which drugs in Canada are likely to run short in the next 30–60 days, explains why, and finds Health Canada–approved replacements ranked by their own shortage risk. It has a pharmacist dashboard and a plain-language patient app, in English and French.

Built for ForgeHacks (December 2026), AI for Social Good track. Work on this code started Dec 20, 2026 at 12:00 PM ET. The interface was planned and mocked up before the event; all code in this repository was written during it.

## How it works

1. **Data pipeline** (`pipeline/`, Python): reads 26,762 public Canadian shortage reports (2017–2026) and Health Canada's Drug Product Database, and builds one row per marketed drug per month (896,327 rows). Each row uses only what was public that month.
2. **Model**: gradient-boosted trees (scikit-learn `HistGradientBoostingClassifier`) predict whether a new shortage report will be filed for a drug in the next 60 days. Drugs already in a public shortage are left out, since there is nothing left to predict.
3. **Explanations**: SHAP values show which signals raised each drug's risk. Each becomes a fixed English or French sentence.
4. **Patient notes: the model gives the numbers, the words come from a template.** Every note is first written from a fixed English or French template filled only with Health Canada facts (free, always available). If an `ANTHROPIC_API_KEY` is set, Claude may reword it; the result is then checked in code (`web/lib/note-check.ts`): every number must already be in the facts, no risk percentages, and no "stockpile / buy extra / faire des réserves"-type advice in either language. If any check fails, the template is used. The AI writer is off in the public demo.
5. **Website** (`web/`, Next.js): reads the precomputed results. In English and French.
   - **Pharmacist dashboard** (`/pharmacist`): watchlist of High and Rising drugs with reasons, every drug in shortage now, search by name, ingredient or DIN, and a drug page with the supply picture, US status and ranked replacements.
   - **Changes** (`/pharmacist/alerts`): what moved since last month's snapshot: new shortages (and whether we had flagged them), risk up, back in supply. Can be filtered to your own stock.
   - **My stock** (`/pharmacist/stock`): load a CSV (DIN, on hand, monthly use). It is read in the browser and saved only on that computer; days of supply left plus what to do ("act now", "reorder your normal quantity", "watch"). It never suggests over-ordering.
   - **Patient note** (on every drug page): English or French, simple or standard reading level, with an optional replacement. Copy or print.
   - **Does it work?** (`/pharmacist/proof`): the backtest, what each risk level means, and the model's limits.
   - **Patient app** (`/patient`, mobile first): search a medication, save it to "My medications" (kept only on the phone, no account), see its status in plain words, why it is happening, what to do (never "buy extra"), questions to ask the pharmacist, who to contact if you can't get it, and what changed since last month.

## Does it work? (backtest)

Trained on 2018–2022 only, then tested on months it never saw. 2025–26 was held out and never used for any design choice.

| Held-out 2025–26 | Supplyline | Simple rule: "it ran short before" |
|---|---|---|
| ROC-AUC | **0.789** | 0.744 |
| PR-AUC (random = 0.030) | **0.111** | 0.094 |
| Hit rate of each month's top-100 watchlist | **19.7%** | 18.2% |

Drugs Supplyline rates **High** (about 2% of drugs) got a shortage report within 60 days **18% of the time: 6× the average drug**. "Rising" drugs: 10%, 3.3×. "Low": 2%.

The strongest warning sign is a manufacturer filing many reports in the last 90 days: shortages come in waves by company.

**Limits, stated plainly:** most reports are filed when a shortage starts, so this predicts reports, not stock on a shelf. The Drug Product Database lists only drugs on the market today, so drugs discontinued since 2018 are missing from training. US FDA data only covers current listings, so it is shown as context and not used by the model.

## Data sources

- Health Product Shortages Canada (healthproductshortages.ca), public shortage reports
- Health Canada Drug Product Database
- openFDA drug shortages (shown as context only)

## Run it

```bash
cd web && npm install && npm run dev
```

```bash
cd pipeline && uv sync && uv run pipeline
```

Monthly refresh: see `pipeline/README.md` (a GitHub Action reruns the model when a new export is uploaded).

Tests: `cd web && npm test` (note safety checker) and `npm run test:notes` (all 92,120 template notes, every drug × EN/FR × reading level × with/without a switch, must pass the checker).

## Built with

Python, pandas, scikit-learn, SHAP, Next.js, Tailwind CSS, Anthropic SDK (optional note writer). Code written with help from Claude (Anthropic).

Decision support, not medical advice.
