"""Load and clean the three public data sources into tidy tables.

Outputs (data/processed/):
  reports.parquet   one row per Canadian shortage report
  products.parquet  one row per currently marketed human drug (DIN) in the Drug Product Database
  us.parquet        one row per US FDA shortage listing, keyed by ingredient
"""

from __future__ import annotations

import json
import os
import re
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw"
OUT = ROOT / "data" / "processed"


def norm_ingredient(name: str) -> str:
    """'NORTRIPTYLINE (NORTRIPTYLINE HYDROCHLORIDE)' -> 'NORTRIPTYLINE'."""
    name = re.sub(r"\(.*?\)", "", str(name)).upper()
    name = re.sub(r"[^A-Z0-9 \-]", " ", name)
    return re.sub(r"\s+", " ", name).strip()


_SALT_WORDS = (
    "HYDROCHLORIDE|HCL|DIHYDROCHLORIDE|CITRATE|SODIUM|POTASSIUM|CALCIUM|SULFATE|SULPHATE|PHOSPHATE|ACETATE|"
    "MALEATE|MESYLATE|BESYLATE|TARTRATE|BITARTRATE|SUCCINATE|FUMARATE|BROMIDE|CHLORIDE|DIMEGLUMINE|"
    "MONOHYDRATE|DIHYDRATE|TRIHYDRATE|ANHYDROUS|HYDRATE|SACCHARATE|ASPARTATE|DISODIUM|TROMETHAMINE|"
    "INJECTION|TABLET|TABLETS|CAPSULE|CAPSULES|SOLUTION|SUSPENSION|ORAL|TOPICAL|GEL|EXTENDED|RELEASE|"
    "TRANSDERMAL|SYSTEM|USP|IN|DEXTROSE"
)


def base_name(name: str) -> str:
    """Strip salt and dosage-form words: 'MIDAZOLAM HYDROCHLORIDE INJECTION' -> 'MIDAZOLAM'.
    Used only to match US listings to Canadian ingredients."""
    words = [w for w in norm_ingredient(name).split() if not re.fullmatch(_SALT_WORDS, w)]
    return " ".join(words) or norm_ingredient(name)


def molecule_key(ingredients: list[str]) -> str:
    """Stable key for a set of active ingredients, e.g. 'AMOXICILLIN+CLAVULANIC ACID'."""
    return "+".join(sorted({norm_ingredient(i) for i in ingredients if str(i).strip()}))


def data_cutoff() -> pd.Timestamp:
    """The month the data describes: SUPPLYLINE_CUTOFF if set, else data/raw/cutoff.txt (written by
    `pipeline.refresh` from the export's own date), else the export used for the hackathon (Dec 1, 2026)."""
    if v := os.environ.get("SUPPLYLINE_CUTOFF"):
        return pd.Timestamp(v).to_period("M").to_timestamp()
    f = RAW / "cutoff.txt"
    if f.exists():
        return pd.Timestamp(f.read_text().strip()).to_period("M").to_timestamp()
    return pd.Timestamp("2026-12-01")


# ---------------------------------------------------------------- shortage reports
def load_reports() -> pd.DataFrame:
    s = pd.read_csv(RAW / "hps" / "shortage_report_export.csv", skiprows=1, dtype=str)
    s = s.rename(
        columns={
            "Report ID": "report_id",
            "Drug Identification Number": "din",
            "Brand name": "brand",
            "Company Name": "company",
            "Common or Proper name": "common_name",
            "Ingredients": "ingredients",
            "Strength(s)": "strength",
            "Route of administration": "route",
            "Shortage status": "status",
            "Dosage form(s)": "form",
            "Anatomical Therapeutical Chemical (ATC) Code": "atc",
            "Anticipated start date": "anticipated_start",
            "Actual start date": "actual_start",
            "Estimated end date": "estimated_end",
            "Actual end date": "actual_end",
            "Reason": "reason",
            "Date Created": "created",
            "Date Updated": "updated",
            "Tier 3": "tier3",
        }
    )
    for c in ["anticipated_start", "actual_start", "estimated_end", "actual_end", "created", "updated"]:
        d = pd.to_datetime(s[c], errors="coerce")
        s[c] = d.where(d.dt.year.between(2000, 2035))  # '0001-01-01' placeholders -> missing
    s["din"] = s["din"].str.strip().str.zfill(8)
    s["molecule"] = s["ingredients"].fillna("").str.split(";").map(molecule_key)
    s["company"] = s["company"].str.upper().str.strip()
    s["atc4"] = s["atc"].str[:4]
    # When did the report stop being "open"? Resolved reports with no end date close at their last update;
    # avoided shortages close when they were marked avoided (last update).
    closed = s["status"].isin(["Resolved", "Avoided shortage"])
    s["closed_at"] = s["actual_end"].where(s["actual_end"].notna() | ~closed, s["updated"])
    s.loc[s["status"] == "Avoided shortage", "closed_at"] = s["updated"]
    s["start"] = s["actual_start"].fillna(s["anticipated_start"]).fillna(s["created"])
    s["tier3"] = s["tier3"].eq("Yes")
    keep = ["report_id", "din", "brand", "company", "common_name", "molecule", "strength", "route", "form",
            "atc", "atc4", "status", "reason", "created", "updated", "start", "anticipated_start",
            "actual_start", "estimated_end", "actual_end", "closed_at", "tier3"]
    return s[keep].sort_values("created").reset_index(drop=True)


# ---------------------------------------------------------------- Drug Product Database
def _dpd(name: str, cols: list[str]) -> pd.DataFrame:
    df = pd.read_csv(RAW / "dpd" / f"{name}.txt", header=None, dtype=str, encoding="utf-8")
    return df.iloc[:, : len(cols)].set_axis(cols, axis=1)


def per_amount(r: pd.Series) -> str:
    """'/ML' or '/5ML' for liquids: 5 mg per mL is not the same strength as 5 mg per 5 mL."""
    if r["dosage_unit"] not in {"ML", "L", "HOUR"}:
        return ""
    v = "" if pd.isna(r["dosage_value"]) or str(r["dosage_value"]).strip() in {"", "1"} else str(r["dosage_value"]).strip()
    return f"/{v}{'H' if r['dosage_unit'] == 'HOUR' else r['dosage_unit']}"


def load_products() -> pd.DataFrame:
    drug = _dpd("drug", ["drug_code", "categorization", "klass", "din", "brand", "descriptor", "pediatric",
                         "accession", "n_ai", "last_update", "ai_group", "klass_fr", "brand_fr"])
    drug = drug[drug["klass"] == "Human"]
    comp = _dpd("comp", ["drug_code", "mfr_code", "company_code", "company"]).drop_duplicates("drug_code")
    ing = _dpd("ingred", ["drug_code", "ai_code", "ingredient", "supplied", "strength", "strength_unit",
                          "strength_type", "dosage_value", "base", "dosage_unit", "notes", "ingredient_fr"])
    ther = _dpd("ther", ["drug_code", "atc", "atc_name"]).drop_duplicates("drug_code")
    form = _dpd("form", ["drug_code", "form_code", "form", "form_fr"]).groupby("drug_code")[["form", "form_fr"]].first()
    route = _dpd("route", ["drug_code", "route_code", "route", "route_fr"]).groupby("drug_code")[["route", "route_fr"]].first()
    sched = _dpd("schedule", ["drug_code", "schedule", "schedule_fr"])
    status = _dpd("status", ["drug_code", "current", "status", "history_date"])

    ing["ing_norm"] = ing["ingredient"].map(norm_ingredient)
    ing["strength_txt"] = ing["strength"].fillna("") + ing["strength_unit"].fillna("") + ing.apply(per_amount, axis=1)
    mol = ing.groupby("drug_code").agg(
        molecule=("ingredient", lambda x: molecule_key(list(x))),
        strength=("strength_txt", lambda x: "; ".join(x)),
        ingredients_raw=("ingredient", lambda x: "; ".join(sorted(map(str, x)))),
        ingredients_fr=("ingredient_fr", lambda x: "; ".join(map(str, x))),
    )
    st = status[status["status"] == "MARKETED"].copy()
    st["marketed_since"] = pd.to_datetime(st["history_date"], format="%d-%b-%Y", errors="coerce")
    marketed = st.groupby("drug_code")["marketed_since"].min()
    rx = sched.groupby("drug_code")["schedule"].apply(lambda x: "PRESCRIPTION" in set(x))

    p = (
        drug.set_index("drug_code")[["din", "brand", "brand_fr", "ai_group", "n_ai", "pediatric"]]
        .join(comp.set_index("drug_code")["company"])
        .join(mol)
        .join(ther.set_index("drug_code")[["atc", "atc_name"]])
        .join(form)
        .join(route)
        .join(rx.rename("prescription"))
        .join(marketed)
        .reset_index()
    )
    p["din"] = p["din"].str.strip().str.zfill(8)
    p["company"] = p["company"].str.upper().str.strip()
    p["atc4"] = p["atc"].str[:4]
    p["n_ai"] = pd.to_numeric(p["n_ai"], errors="coerce").fillna(1).astype(int)
    p["prescription"] = p["prescription"].fillna(False).astype(bool)
    p["injectable"] = p["route"].fillna("").str.contains("INTRAVENOUS|INTRAMUSCULAR|SUBCUTANEOUS|INJECT", regex=True)
    return p.drop_duplicates("din").reset_index(drop=True)


# ---------------------------------------------------------------- US FDA shortages
def load_us() -> pd.DataFrame:
    rows = json.loads((RAW / "openfda" / "drug-shortages-0001-of-0001.json").read_text())["results"]
    out = []
    for r in rows:
        subs = r.get("openfda", {}).get("substance_name") or [r.get("generic_name", "")]
        out.append({
            "generic_name": r.get("generic_name", ""),
            "molecule": molecule_key(subs),
            "bases": sorted({base_name(x) for x in subs}),
            "status": r.get("status"),
            "posted": r.get("initial_posting_date"),
            "updated": r.get("update_date"),
        })
    us = pd.DataFrame(out)
    for c in ["posted", "updated"]:
        us[c] = pd.to_datetime(us[c], format="%m/%d/%Y", errors="coerce")
    # Listings that are no longer 'Current' are treated as ending at their last update.
    us["ended"] = us["updated"].where(us["status"] != "Current")
    return us.dropna(subset=["posted"]).drop_duplicates(["molecule", "posted"]).reset_index(drop=True)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    r, p, u = load_reports(), load_products(), load_us()
    r.to_parquet(OUT / "reports.parquet")
    p.to_parquet(OUT / "products.parquet")
    u.to_parquet(OUT / "us.parquet")
    print(f"reports  {len(r):>6}  {r['created'].min():%Y-%m-%d} → {r['created'].max():%Y-%m-%d}")
    print(f"products {len(p):>6}  human, currently marketed")
    print(f"us       {len(u):>6}  {u['posted'].min():%Y-%m-%d} → {u['posted'].max():%Y-%m-%d}")
    print(f"report DINs found in products: {r['din'].isin(p['din']).mean():.0%}")
    print(f"report molecules found in products: {r['molecule'].isin(p['molecule']).mean():.0%}")
    p_bases = {base_name(i) for m in p["molecule"] for i in m.split("+")}
    print(f"US listings matching a Canadian ingredient: {u['bases'].map(lambda b: all(x in p_bases for x in b)).mean():.0%}")


if __name__ == "__main__":
    main()
