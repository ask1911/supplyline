# Supplyline pipeline

Turns public shortage data into the files the website reads (`../web/data/`).

```bash
uv sync
uv run pipeline          # load → features → train → export, about 6 minutes
```

Raw data goes in `data/raw/` (not in git):

| Folder | File | Source |
|---|---|---|
| `hps/` | `monthly_report_export.zip` (unzipped) | healthproductshortages.ca, "Monthly Report extract" link on /search |
| `dpd/` | `allfiles.zip` (unzipped) | Health Canada Drug Product Database extract |
| `openfda/` | `drug-shortages-0001-of-0001.json` | download.open.fda.gov/drug/shortages/ |

| Step | File | What it does |
|---|---|---|
| load | `load.py` | Cleans the three sources into `data/processed/*.parquet` |
| features | `features.py` | One row per marketed drug per month, 2018 → today, using only what was known that month |
| train | `train.py` | Gradient-boosted trees; backtest vs a simple baseline → `metrics.json` |
| replacement rules | `interchange.py` | Which products may be listed as a possible replacement (used by export, tested in `tests/`) |
| export | `export.py` | Scores today's drugs, SHAP reasons, replacements, last month's status (for "what changed") → `web/data/*.json` |

## Monthly refresh

The site updates itself once a month, with one manual step:

1. On the 2nd of each month, the **Monthly data reminder** action opens a GitHub issue.
2. Someone downloads `monthly_report_export.zip` from healthproductshortages.ca in a browser (the site blocks scripts with a bot check) and uploads it to `pipeline/data/drops/`.
3. That push starts the **Refresh data** action: `pipeline.refresh` unpacks the export, downloads the Drug Product Database and openFDA, and dates the run from the export itself. Then `uv run pipeline` runs, and `pipeline.check` compares the result with what is live: newer month, drug count within ±15%, no fewer reports, no NaN, and the model still beats the simple rule. Only then is the new data committed and the site redeployed (needs a `VERCEL_TOKEN` repository secret). The issue closes itself.

The held-out test window grows each month: training stays 2018–2022 and tuning 2023–2024, and every month from 2025 whose 60-day outcome is known is held out.

Locally: put the zip in `data/drops/`, then `uv run python -m pipeline.refresh && uv run pipeline`.
