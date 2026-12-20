"""Build the monthly panel: one row per marketed drug (DIN) per month.

Every feature for month t uses only shortage reports *created on or before t*, so the model never sees
the future. The label is whether a new shortage report for that DIN is created in the 60 days after t.
Drugs that already have an open report at t are left out: that shortage is already public, so there is
nothing to predict.

Output: data/processed/panel.parquet
"""

from __future__ import annotations

import numpy as np
import pandas as pd

from pipeline.load import OUT, data_cutoff

HORIZON_DAYS = 60
FIRST_MONTH = "2018-01-01"  # reports start Mar 2017; leave ~9 months of history before the first snapshot
DATA_CUTOFF = data_cutoff()  # first day of the month of the shortage export (see load.data_cutoff)

FEATURES = [
    # this drug's own history
    "din_n_past", "din_n_365", "din_days_since_last", "din_mean_duration",
    # same active ingredient(s), any maker
    "mol_open_now", "mol_open_share", "mol_n_30", "mol_n_90", "mol_n_365", "mol_n_products", "mol_n_companies",
    # same company AND same ingredient (e.g. the 10 mg is short, so the 25 mg may be next)
    "comol_open_now", "comol_n_90", "comol_n_products",
    # same company
    "co_n_30", "co_open_now", "co_open_share", "co_n_90", "co_n_365", "co_n_products",
    # same drug class (ATC level 3)
    "atc_open_now", "atc_n_90",
    # whole system
    "all_n_30",
    # the product itself
    "injectable", "prescription", "n_ai", "years_marketed", "month",
]


def _counts(df: pd.DataFrame, key: str) -> pd.Series:
    return df.groupby(key).size()


def _open_dins(open_: pd.DataFrame, key: str | pd.Series) -> pd.Series:
    """Number of distinct products (DINs) currently short, per group. One product can have several reports."""
    return open_.groupby(key)["din"].nunique()


def snapshot(t: pd.Timestamp, reports: pd.DataFrame, products: pd.DataFrame) -> pd.DataFrame:
    """Feature rows for every drug marketed at time t (labels added separately)."""
    known = reports[reports["created"] <= t]
    open_ = known[known["closed_at"].isna() | (known["closed_at"] > t)]
    last30 = known[known["created"] > t - pd.Timedelta(days=30)]
    last90 = known[known["created"] > t - pd.Timedelta(days=90)]
    last365 = known[known["created"] > t - pd.Timedelta(days=365)]

    p = products[products["marketed_since"].isna() | (products["marketed_since"] <= t)].copy()
    p = p[~p["din"].isin(open_["din"])]  # already in a public shortage: not a prediction
    p["t"] = t

    # drug's own history
    p["din_n_past"] = p["din"].map(_counts(known, "din")).fillna(0)
    p["din_n_365"] = p["din"].map(_counts(last365, "din")).fillna(0)
    last_end = known.assign(e=known["closed_at"].fillna(known["created"])).groupby("din")["e"].max()
    p["din_days_since_last"] = (t - p["din"].map(last_end)).dt.days
    closed = known[known["closed_at"].notna() & (known["closed_at"] <= t)]
    dur = (closed["closed_at"] - closed["start"]).dt.days.clip(lower=0)
    p["din_mean_duration"] = p["din"].map(dur.groupby(closed["din"]).mean())

    # same molecule
    all_marketed = products[products["marketed_since"].isna() | (products["marketed_since"] <= t)]
    p["mol_open_now"] = p["molecule"].map(_open_dins(open_, "molecule")).fillna(0)
    p["mol_n_30"] = p["molecule"].map(_counts(last30, "molecule")).fillna(0)
    p["mol_n_90"] = p["molecule"].map(_counts(last90, "molecule")).fillna(0)
    p["mol_n_365"] = p["molecule"].map(_counts(last365, "molecule")).fillna(0)
    p["mol_n_products"] = p["molecule"].map(_counts(all_marketed, "molecule")).fillna(1)
    p["mol_n_companies"] = p["molecule"].map(all_marketed.groupby("molecule")["company"].nunique()).fillna(1)
    p["mol_open_share"] = (p["mol_open_now"] / (p["mol_n_products"] + p["mol_open_now"])).clip(upper=1)

    # same company + same molecule ("sibling" products: other strengths and pack sizes)
    def ck(df: pd.DataFrame) -> pd.Series:
        return df["company"].fillna("") + "|" + df["molecule"].fillna("")

    p_ck = ck(p)
    p["comol_open_now"] = p_ck.map(_open_dins(open_, ck(open_))).fillna(0)
    p["comol_n_90"] = p_ck.map(ck(last90).value_counts()).fillna(0)
    p["comol_n_products"] = p_ck.map(ck(all_marketed).value_counts()).fillna(1)

    # same company
    p["co_n_30"] = p["company"].map(_counts(last30, "company")).fillna(0)
    p["co_open_now"] = p["company"].map(_open_dins(open_, "company")).fillna(0)
    p["co_n_90"] = p["company"].map(_counts(last90, "company")).fillna(0)
    p["co_n_365"] = p["company"].map(_counts(last365, "company")).fillna(0)
    p["co_n_products"] = p["company"].map(_counts(all_marketed, "company")).fillna(1)
    p["co_open_share"] = (p["co_open_now"] / (p["co_n_products"] + p["co_open_now"])).clip(upper=1)

    # same drug class
    p["atc_open_now"] = p["atc4"].map(_open_dins(open_, "atc4")).fillna(0)
    p["atc_n_90"] = p["atc4"].map(_counts(last90, "atc4")).fillna(0)

    p["all_n_30"] = float(len(last30))
    p["years_marketed"] = (t - p["marketed_since"]).dt.days / 365.25
    p["month"] = t.month
    p["injectable"] = p["injectable"].astype(int)
    p["prescription"] = p["prescription"].astype(int)
    return p


def add_labels(panel: pd.DataFrame, reports: pd.DataFrame) -> pd.DataFrame:
    """label = 1 if a new report for this DIN is created in (t, t + 60 days]."""
    r = reports[["din", "created"]]
    m = panel[["din", "t"]].reset_index().merge(r, on="din", how="inner")
    hit = (m["created"] > m["t"]) & (m["created"] <= m["t"] + pd.Timedelta(days=HORIZON_DAYS))
    pos = set(m.loc[hit, "index"])
    panel["label"] = panel.index.isin(pos).astype(int)
    # rows whose 60-day window runs past the data cut-off can't be labelled
    panel.loc[panel["t"] + pd.Timedelta(days=HORIZON_DAYS) > DATA_CUTOFF, "label"] = np.nan
    return panel


def build() -> pd.DataFrame:
    reports = pd.read_parquet(OUT / "reports.parquet")
    products = pd.read_parquet(OUT / "products.parquet")
    months = pd.date_range(FIRST_MONTH, DATA_CUTOFF, freq="MS")
    panel = pd.concat([snapshot(t, reports, products) for t in months], ignore_index=True)
    panel = add_labels(panel, reports)
    keep = ["t", "din", "brand", "company", "molecule", "atc", "atc4", "label"] + FEATURES
    return panel[keep]


def main() -> None:
    panel = build()
    panel.to_parquet(OUT / "panel.parquet")
    lab = panel.dropna(subset=["label"])
    print(f"rows {len(panel):,}  months {panel['t'].nunique()}  drugs {panel['din'].nunique():,}")
    print(f"labelled rows {len(lab):,}  positive rate {lab['label'].mean():.2%}")
    print(lab.groupby(lab["t"].dt.year)["label"].agg(["size", "mean"]).round(4).to_string())


if __name__ == "__main__":
    main()
