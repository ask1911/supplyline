"""Score today's drugs and write the JSON files the website reads.

Every number shown in the app comes from here (the model and the public data), never from an AI writer.

Output (../web/data/):
  drugs.json    every marketed human drug: risk level, top reasons (SHAP), replacements, current status
  summary.json  data date, counts, backtest results, level hit rates
"""

from __future__ import annotations

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import shap

from pipeline.features import DATA_CUTOFF, FEATURES
from pipeline.interchange import interchangeable
from pipeline.load import OUT, base_name
from pipeline.train import level, predict

WEB_DATA = Path(__file__).resolve().parents[3] / "web" / "data"

MAX_REPLACEMENTS = 5

# Features that become a "reason" when they push risk up. The website turns each key + value into an
# English or French sentence from a fixed template, so the AI writer never invents a number.
REASON_FEATURES = [
    "co_n_90", "co_n_30", "co_open_now", "co_open_share", "comol_open_now", "comol_n_90",
    "din_n_past", "din_n_365", "din_days_since_last", "din_mean_duration",
    "mol_open_now", "mol_open_share", "mol_n_30", "mol_n_90", "mol_n_365", "mol_n_products", "mol_n_companies",
    "atc_open_now", "atc_n_90", "injectable",
]


def clean(x):
    """Replace pandas NaN/NaT (not valid JSON) with null, all the way down."""
    if isinstance(x, dict):
        return {k: clean(v) for k, v in x.items()}
    if isinstance(x, list):
        return [clean(v) for v in x]
    if isinstance(x, float) and np.isnan(x):
        return None
    if x is pd.NaT:
        return None
    return x


def main() -> None:
    reports = pd.read_parquet(OUT / "reports.parquet")
    products = pd.read_parquet(OUT / "products.parquet")
    us = pd.read_parquet(OUT / "us.parquet")
    model = joblib.load(OUT / "model.joblib")
    # only today's rows: the full panel is large and memory is tight on small laptops
    today = pd.read_parquet(OUT / "panel.parquet", filters=[("t", "==", DATA_CUTOFF)])
    # last month's snapshot, for "what changed" alerts
    prev_t = DATA_CUTOFF - pd.DateOffset(months=1)
    prev_rows = pd.read_parquet(OUT / "panel.parquet", filters=[("t", "==", prev_t)])
    prev_level = dict(zip(prev_rows["din"], [level(x) for x in predict(model, prev_rows)]))

    # ---- today's scores (the last snapshot, which has no label yet)
    today["score"] = predict(model, today)
    explainer = shap.TreeExplainer(model)
    sv = explainer.shap_values(today[FEATURES])
    if isinstance(sv, list):  # older shap returns one array per class
        sv = sv[1]
    sv = pd.DataFrame(sv, columns=FEATURES, index=today.index)

    def makes_sense(k: str, v: float) -> bool:
        """A reason must read as a real warning sign, not just a value the model happened to use."""
        if k == "din_days_since_last":
            return v <= 365  # "ran short within the last year"
        if k == "mol_n_products":
            return v <= 2  # "only one or two products on the market"
        if k == "mol_n_companies":
            return v <= 2
        return v > 0  # counts, shares and the injectable flag

    def reasons(i: int) -> list[dict]:
        row = sv.loc[i, REASON_FEATURES]
        row = row[[makes_sense(k, today.at[i, k]) for k in row.index]]
        top = row[row > 0].sort_values(ascending=False).head(3)
        return [{"key": k, "value": round(float(today.at[i, k]), 2)} for k in top.index]

    today["reasons"] = [reasons(i) for i in today.index]
    score = today.set_index("din")["score"]

    # ---- drugs in a public shortage right now
    t = DATA_CUTOFF
    open_ = reports[(reports["created"] <= t) & (reports["closed_at"].isna() | (reports["closed_at"] > t))]
    open_ = open_.sort_values("created").drop_duplicates("din", keep="last").set_index("din")

    # ---- US listings that are current, by base ingredient name
    us_now = us[us["status"] != "Resolved"]
    us_bases = {b for bases in us_now["bases"] for b in bases}

    # ---- replacements: same active ingredient(s), same route and release type, not short now, ranked by own risk
    p = products.copy()
    p["status"] = np.where(p["din"].isin(open_.index), "short", "ok")
    p["score"] = p["din"].map(score)
    by_mol = {m: g for m, g in p.groupby("molecule")}

    def replacements(row: pd.Series) -> list[dict]:
        g = by_mol.get(row["molecule"])
        if g is None:
            return []
        g = g[(g["din"] != row["din"]) & (g["status"] == "ok")].copy()
        if g.empty:
            return []
        me = row.to_dict()
        g = g[[interchangeable(me, o) for o in g.to_dict("records")]].copy()
        if g.empty:
            return []
        g["same_strength"] = g["strength"] == row["strength"]
        g["same_form"] = g["form"] == row["form"]
        if g["same_form"].any():  # prefer the same form when there is one
            g = g[g["same_form"]]
        g = g.sort_values(["same_strength", "score"], ascending=[False, True])
        return [
            {"din": r.din, "same_strength": bool(r.same_strength), "same_form": bool(r.same_form)}
            for r in g.head(MAX_REPLACEMENTS).itertuples()
        ]

    prev_open = set(reports[(reports["created"] <= prev_t) & (reports["closed_at"].isna() | (reports["closed_at"] > prev_t))]["din"])

    def prev_state(din: str, since) -> str | None:
        """Status one month ago: 'short' if a report was open, else last month's risk level."""
        if din in prev_open:
            return "short"
        if din in prev_level:
            return prev_level[din]
        return None  # not on the market a month ago

    t_idx = today.set_index("din")
    drugs = []
    for row in p.itertuples(index=False):
        r = row._asdict()
        d = {
            "din": r["din"], "brand": r["brand"], "brand_fr": r["brand_fr"] or None, "company": r["company"],
            "molecule": r["molecule"], "ingredients_fr": r["ingredients_fr"], "strength": r["strength"],
            "form": r["form"], "form_fr": r["form_fr"], "route": r["route"], "route_fr": r["route_fr"], "atc": r["atc"], "atc_name": r["atc_name"],
            "us_short": any(base_name(i) in us_bases for i in str(r["molecule"]).split("+")),
            "prev": prev_state(r["din"], r["marketed_since"]),
            "replacements": replacements(pd.Series(r)),
        }
        if r["din"] in open_.index:
            o = open_.loc[r["din"]]
            d |= {
                "status": "short" if o["status"] == "Actual shortage" else "anticipated",
                "report": {
                    "id": o["report_id"], "reason": o["reason"], "tier3": bool(o["tier3"]),
                    "start": None if pd.isna(o["start"]) else o["start"].strftime("%Y-%m-%d"),
                    "estimated_end": None if pd.isna(o["estimated_end"]) else o["estimated_end"].strftime("%Y-%m-%d"),
                },
            }
        elif r["din"] in t_idx.index:
            s = float(t_idx.at[r["din"], "score"])
            d |= {"status": "ok", "level": level(s), "score": round(s, 4), "reasons": t_idx.at[r["din"], "reasons"],
                  "first": bool(t_idx.at[r["din"], "din_n_past"] == 0)}  # no shortage report since 2017
        else:
            d |= {"status": "ok", "level": "low", "score": None, "reasons": []}
        drugs.append(d)

    metrics = json.loads((OUT / "metrics.json").read_text())
    summary = {
        "data_date": DATA_CUTOFF.strftime("%Y-%m-%d"),
        "counts": {
            "drugs": len(drugs),
            "short_now": sum(d["status"] == "short" for d in drugs),
            "anticipated": sum(d["status"] == "anticipated" for d in drugs),
            "high": sum(d.get("level") == "high" for d in drugs),
            "rising": sum(d.get("level") == "rising" for d in drugs),
            "first_time": sum(d.get("first", False) and d.get("level") in ("high", "rising") for d in drugs),
            "reports_total": int(len(reports)),
        },
        "levels": metrics["levels"],
        "backtest": metrics,
    }

    WEB_DATA.mkdir(parents=True, exist_ok=True)
    # allow_nan=False: fail loudly rather than write invalid JSON
    (WEB_DATA / "drugs.json").write_text(json.dumps(clean(drugs), ensure_ascii=False, separators=(",", ":"), allow_nan=False))
    (WEB_DATA / "summary.json").write_text(json.dumps(clean(summary), ensure_ascii=False, indent=2, allow_nan=False))
    print(json.dumps(summary["counts"], indent=2))
    print(json.dumps(summary["levels"], indent=2))
    moved = sum(1 for d in drugs if d["prev"] and d["prev"] != (d["status"] if d["status"] != "ok" else d.get("level")) and not (d["prev"] == "short" and d["status"] == "anticipated"))
    print(f"changed since {prev_t:%Y-%m-%d}: {moved}")
    print(f"drugs.json {(WEB_DATA / 'drugs.json').stat().st_size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
