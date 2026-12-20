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
| export | `export.py` | Scores today's drugs, SHAP reasons, replacements, last month's status (for "what changed") → `web/data/*.json` |
