"""Train the shortage model and test it honestly on years it never saw.

Backtest:  train on months 2018-01 → 2022-10  (every label window ends by 2022-12-31)
           test  on months 2023-01 → 2024-10  (used while choosing features, so slightly optimistic)
           check on months 2025-01 → 2026-10  (held out: never used for any choice; the honest score)
Compared against a simple baseline anyone could do without AI: "drugs that ran short before will run
short again" (rank by the drug's own past report count, recent first).

Model: scikit-learn's HistGradientBoostingClassifier, a histogram gradient-boosted tree model of the same
family as LightGBM. It needs no system libraries, so anyone can rerun this.

Output: data/processed/metrics.json, data/processed/model.joblib (final model trained on all labelled months)
"""

from __future__ import annotations

import json

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.inspection import permutation_importance
from sklearn.metrics import average_precision_score, roc_auc_score

from pipeline.features import DATA_CUTOFF, FEATURES, HORIZON_DAYS
from pipeline.load import OUT

PARAMS = dict(
    learning_rate=0.05, max_iter=400, max_leaf_nodes=31, min_samples_leaf=200,
    l2_regularization=1.0, early_stopping=False, random_state=7,
)
HIGH, RISING = 0.20, 0.10  # risk-level cut-offs on model score
TOP_K = 100  # a pharmacist's watchlist: the 100 highest-risk drugs each month

# The held-out window starts in 2025 and grows each month as new 60-day outcomes become known.
# (Its key keeps the original name so the website and old results files still read it.)
_LAST_LABELLED = (DATA_CUTOFF - pd.Timedelta(days=HORIZON_DAYS)).to_period("M").to_timestamp()
SPLITS = {
    "train": ("2018-01-01", "2022-10-01"),
    "test_2023_2024": ("2023-01-01", "2024-10-01"),
    "recent_2025_2026": ("2025-01-01", _LAST_LABELLED.strftime("%Y-%m-%d")),
}


def _slice(panel: pd.DataFrame, name: str) -> pd.DataFrame:
    a, b = SPLITS[name]
    return panel[(panel["t"] >= a) & (panel["t"] <= b)]


def baseline_score(df: pd.DataFrame) -> np.ndarray:
    """Past shortages, with recent ones counting more. No machine learning."""
    return (df["din_n_365"] * 3 + df["din_n_past"]).to_numpy(dtype=float)


def evaluate(df: pd.DataFrame, score: np.ndarray) -> dict:
    y = df["label"].to_numpy()
    d = df.assign(score=score)
    # per month: of the top-K drugs flagged, how many really got a shortage report within 60 days?
    # ties broken by DIN so the top 100 is the same on every computer
    top = d.sort_values(["score", "din"], ascending=[False, True], kind="stable").groupby("t").head(TOP_K)
    per_month_hits = top.groupby("t")["label"].sum()
    per_month_total = d.groupby("t")["label"].sum()
    return {
        "rows": int(len(d)),
        "shortages": int(y.sum()),
        "base_rate": round(float(y.mean()), 4),
        "roc_auc": round(float(roc_auc_score(y, score)), 4),
        "pr_auc": round(float(average_precision_score(y, score)), 4),
        f"precision_top{TOP_K}": round(float(per_month_hits.sum() / (TOP_K * d["t"].nunique())), 4),
        f"recall_top{TOP_K}": round(float(per_month_hits.sum() / per_month_total.sum()), 4),
    }


def level(score: float) -> str:
    return "high" if score >= HIGH else "rising" if score >= RISING else "low"


def level_hit_rates(df: pd.DataFrame, score: np.ndarray) -> dict:
    """How often each risk level was right: share of drugs in it that got a report within 60 days."""
    d = df.assign(level=[level(x) for x in score])
    g = d.groupby("level")["label"].agg(["mean", "size"])
    base = d["label"].mean()
    return {
        lv: {"hit_rate": round(float(g.loc[lv, "mean"]), 4),
             "times_average": round(float(g.loc[lv, "mean"] / base), 1),
             "share_of_drugs": round(float(g.loc[lv, "size"] / len(d)), 4)}
        for lv in ["high", "rising", "low"]
    } | {"average_rate": round(float(base), 4), "high_cutoff": HIGH, "rising_cutoff": RISING}


def fair_comparison(df: pd.DataFrame, score: np.ndarray) -> dict:
    """The numbers a skeptic would ask for: the simple rule on a group of the same size, how many
    upcoming reports we catch, and drugs with no shortage on record, where the rule has nothing to go on."""
    d = df[["din", "label", "din_n_past"]].assign(score=score, rule=baseline_score(df))
    base, total = d["label"].mean(), d["label"].sum()
    high, flagged = d["score"] >= HIGH, d["score"] >= RISING
    rule = d.sort_values(["rule", "din"], ascending=[False, True], kind="stable").head(int(high.sum()))

    first = d[d["din_n_past"] == 0]
    f_flag = first[first["score"] >= RISING]
    f_base = first["label"].mean()
    return {
        "rule_same_size": {"hit_rate": round(float(rule["label"].mean()), 4),
                           "times_average": round(float(rule["label"].mean() / base), 1)},
        "caught_high": round(float(d.loc[high, "label"].sum() / total), 4),
        "caught_high_or_rising": round(float(d.loc[flagged, "label"].sum() / total), 4),
        "first_time": {  # drugs with no shortage report since 2017
            "share_of_reports": round(float(first["label"].sum() / total), 4),
            "average_rate": round(float(f_base), 4),
            "roc_auc": round(float(roc_auc_score(first["label"], first["score"])), 4),
            "rule_roc_auc": round(float(roc_auc_score(first["label"], first["rule"])), 4),
            "flagged_hit_rate": round(float(f_flag["label"].mean()), 4),
            "flagged_times_average": round(float(f_flag["label"].mean() / f_base), 1),
            "caught": round(float(f_flag["label"].sum() / first["label"].sum()), 4),
        },
    }


def fit(df: pd.DataFrame) -> HistGradientBoostingClassifier:
    return HistGradientBoostingClassifier(**PARAMS).fit(df[FEATURES], df["label"].astype(int))


def predict(model: HistGradientBoostingClassifier, df: pd.DataFrame) -> np.ndarray:
    return model.predict_proba(df[FEATURES])[:, 1]


def main() -> None:
    panel = pd.read_parquet(OUT / "panel.parquet").dropna(subset=["label"])
    train = _slice(panel, "train")
    model = fit(train)

    metrics: dict = {"horizon_days": 60, "top_k": TOP_K, "splits": SPLITS, "results": {}}
    for name in ["test_2023_2024", "recent_2025_2026"]:
        df = _slice(panel, name)
        score = predict(model, df)
        metrics["results"][name] = {
            "model": evaluate(df, score),
            "baseline": evaluate(df, baseline_score(df)),
        }
        if name == "recent_2025_2026":  # the held-out period decides what each level means
            metrics["levels"] = level_hit_rates(df, score)
            metrics["fair"] = fair_comparison(df, score)

    # which signals matter: how much test PR-AUC drops when each one is shuffled
    test = _slice(panel, "test_2023_2024").sample(150_000, random_state=7)
    pi = permutation_importance(model, test[FEATURES], test["label"].astype(int),
                                scoring="average_precision", n_repeats=3, random_state=7)
    imp = pd.Series(pi.importances_mean, index=FEATURES).sort_values(ascending=False)
    metrics["permutation_importance_pr_auc_drop"] = imp.round(4).to_dict()

    final = fit(panel)  # every labelled month, for scoring today's drugs
    joblib.dump(final, OUT / "model.joblib")
    (OUT / "metrics.json").write_text(json.dumps(metrics, indent=2))

    for name, r in metrics["results"].items():
        print(f"\n{name}")
        print(pd.DataFrame(r).T.to_string())
    print("\nTop signals (drop in PR-AUC when shuffled):")
    print(imp.head(10).round(4).to_string())


if __name__ == "__main__":
    main()
