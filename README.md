# Supplyline

**See drug shortages coming before the shelf is empty.**

**[Open the live site](https://supplyline-ca.vercel.app)** · [Pharmacist dashboard](https://supplyline-ca.vercel.app/pharmacist) · [Patient app](https://supplyline-ca.vercel.app/patient) · [Does it work?](https://supplyline-ca.vercel.app/pharmacist/proof)

Supplyline predicts which drugs in Canada are likely to have a shortage reported in the next 60 days, explains why, and looks for Health Canada–approved replacements ranked by their own shortage risk. It has a pharmacist dashboard and a plain-language patient app, in English and French.

![The pharmacist watchlist: drugs rated High or Rising, each with its main reason](docs/screenshots/02-watchlist.png)

| Drug page | Patient app |
|---|---|
| ![A drug page with its risk, reasons, supply picture and possible replacements](docs/screenshots/03-drug-page.png) | ![The patient app's list of saved medications](docs/screenshots/09-patient-my-meds.png) |

Built for ForgeHacks (December 2026), AI for Social Good track. Work on this code started Dec 20, 2026 at 12:00 PM ET. The interface was planned and mocked up before the event; all code in this repository was written during it.

## How it works

```mermaid
flowchart LR
  A[Shortage reports<br/>26,762 since 2017] --> C[One row per drug<br/>per month]
  B[Drug Product Database<br/>11,515 drugs] --> C
  C --> D[Gradient-boosted trees<br/>risk in the next 60 days]
  D --> E[SHAP reasons]
  D --> F[Possible replacements<br/>ranked by their own risk]
  E --> G[Pharmacist dashboard]
  F --> G
  E --> H[Patient app<br/>and phone notifications]
```

1. **Data pipeline** (`pipeline/`, Python): reads the public Canadian shortage reports and Health Canada's Drug Product Database, and builds one row per marketed drug per month (896,327 rows). Each row uses only what was public that month.
2. **Model**: gradient-boosted trees (scikit-learn `HistGradientBoostingClassifier`) predict whether a new shortage report will be filed for a drug in the next 60 days. Drugs already in a public shortage are left out, since there is nothing left to predict.
3. **Explanations**: SHAP values show which signals raised each drug's risk. Each becomes a fixed English or French sentence.
4. **Possible replacements** (`pipeline/src/pipeline/interchange.py`, tested): same active ingredient, route and release type, not short now. Long-acting versions are never matched with regular ones, and monthly depot injections are never matched with fast-acting ones. About 1 drug in 10 has no match, and the site says so. A pharmacist decides every change.
5. **Patient notes**: the numbers come from the data and the words from a fixed English or French template. If an `ANTHROPIC_API_KEY` is set, Claude may reword the note; code then checks it (`web/lib/note-check.ts`): every number must already be in the facts, no risk percentages, and no "stockpile / buy extra" advice in either language. If any check fails, the template is used. The AI writer is off in the public demo.

### What's in the website (`web/`, Next.js)

**For pharmacists**
- **Watchlist**: High and Rising drugs with reasons, including a filter for drugs **never short before**.
- **Drug page**: risk, reasons, supply picture, US status, possible replacements, and a patient note to copy or print.
- **Changes**: what moved since last month, and whether we had flagged it.
- **My stock**: load a CSV (DIN, on hand, monthly use). It is read in the browser and saved only on that computer. It never suggests over-ordering.

**For patients**
- Search a medication, save it, and see its status in plain words: what it means, why, what to ask the pharmacist, and who to contact. Never "buy extra".
- **Notifications**: a badge in the app and an optional phone notification when something changes for a saved medication. A monthly email with a confirmation link is built, but off in the public demo because it needs a sending domain.

**Privacy**: there are no accounts. The medication list is saved on the phone, and drug codes (DINs) are sent to look up their status without being stored. If someone turns on notifications, we store their phone's delivery address with those codes, and delete both when they turn them off.

## Does it work? (backtest)

Trained on 2018–2022 only, then tested on months it never saw. 2025–26 was held out and never used for any design choice.

| Held-out 2025–26 | Supplyline | Simple rule: "it ran short before" |
|---|---|---|
| ROC-AUC | **0.789** | 0.744 |
| PR-AUC (random = 0.030) | **0.111** | 0.094 |
| Hit rate of each month's top-100 watchlist | **19.7%** | 17.9% |
| Hit rate of the riskiest 1.8% of drugs (our High level) | **18.3%** (6.0× average) | 17.1% (5.6×) |
| ROC-AUC on drugs **never short before** | **0.766** | 0.500 (can't rank them) |

- **Where the model matters most: drugs with no shortage since 2017.** The simple rule has nothing to go on. The ones Supplyline flagged were 5.5× as likely to run short as the average never-short drug.
- **For picking the very riskiest drugs, the simple rule is nearly as good.** In the 2023–24 test, its top-100 list tied ours (21.2% vs 21.1%).
- **It misses a lot.** High catches 11% of upcoming reports; High and Rising together catch 39%. For first-time shortages, flags caught 5.5% of them, and 5.6% of those flags came true.

The strongest warning sign is a manufacturer filing many reports in the last 90 days: shortages come in waves by company.

**Other limits:** most reports are filed when a shortage starts, so this predicts reports, not stock on a shelf. The Drug Product Database lists only drugs on the market today, so drugs discontinued since 2018 are missing from training. Sudden events and rule changes, such as a border closing, can't be predicted from past reports. US FDA data only covers current listings, so it is shown as context and not used by the model. No pharmacist has reviewed the replacement rules yet.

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

The website runs from the results already in `web/data/`; the pipeline needs the raw downloads listed in [`pipeline/README.md`](pipeline/README.md), which also explains the monthly refresh.

**Tests**
- `cd web && npm test`: note safety checker, search and notification rules
- `cd web && npm run test:notes`: every template note (215,460: each drug × language × reading level × replacement) must pass the safety checker
- `cd pipeline && uv run python -m unittest discover tests`: replacement rules

## Built with

Python, pandas, scikit-learn, SHAP, Next.js, Tailwind CSS, Anthropic SDK (optional note writer). Code written with help from Claude (Anthropic).

[MIT licence](LICENSE) for the code. Decision support, not medical advice.
