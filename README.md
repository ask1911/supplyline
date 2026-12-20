# Supplyline

**See drug shortages coming before the shelf is empty.**

Supplyline predicts which drugs in Canada are likely to run short in the next 30–60 days, explains why, and finds Health Canada–approved replacements ranked by their own shortage risk. It has a pharmacist dashboard and a plain-language patient app, in English and French.

Built for ForgeHacks (December 2026), AI for Social Good track. Work on this code started Dec 20, 2026 at 12:00 PM ET. The interface was planned and mocked up before the event; all code in this repository was written during it.

## How it works (planned)

1. **Data pipeline** (`pipeline/`, Python): reads public shortage reports, Health Canada's Drug Product Database and US FDA shortage data, and builds one row per drug per week.
2. **Model**: LightGBM predicts whether a shortage starts within the next 30–60 days. Tested on past years it never saw (train 2017–2022, test 2023–2024).
3. **Explanations**: SHAP values show which signals raised each drug's risk.
4. **AI writing layer**: a language model writes plain-language notes. **It never supplies numbers**: code checks every number in AI text against the model's output and rejects anything that doesn't match.
5. **Website** (`web/`, Next.js): reads the precomputed results.

## Data sources

- Health Product Shortages Canada (healthproductshortages.ca), public shortage reports
- Health Canada Drug Product Database
- openFDA drug shortages

## Run it

```bash
cd web && npm install && npm run dev
```

```bash
cd pipeline && uv sync
```

## Built with

Python, pandas, LightGBM, SHAP, Next.js, Tailwind CSS. Code written with help from Claude (Anthropic).

Decision support, not medical advice.
