"""Which products may be shown as a possible replacement for another.

Same active ingredient is not enough: a slow-release opioid capsule is not a stand-in for a syrup, and
haloperidol decanoate (a monthly depot injection) is not a stand-in for haloperidol (fast-acting).
These rules only remove options. A pharmacist still decides every change.
"""

from __future__ import annotations

import re

# Long-acting versions of an injected drug: the "tail" on the molecule sets how long it lasts.
DEPOT = ("DECANOATE", "ENANTHATE", "CYPIONATE", "UNDECANOATE", "PALMITATE", "PAMOATE", "BENZATHINE", "PROCAINE", "LAUROXIL")
# Release codes makers put in brand names. Used because the database form is sometimes just "LIQUID" or "TABLET".
CODES = {"CR", "XR", "ER", "SR", "XL", "LA", "MR", "CD", "PR", "CONTIN", "DEPOT", "RETARD", "TIMESPAN", "LAR"}


def _codes(brand: str | None) -> frozenset[str]:
    return frozenset(re.findall(r"[^\W\d_]+", str(brand or "").upper())) & CODES


def release(form: str | None, brand: str | None, route: str | None) -> frozenset[str]:
    """How the product lets go of the drug: 'extended', 'delayed', both, or neither (ordinary)."""
    f = str(form or "").upper()
    out = set()
    if re.search(r"EXTENDED|SUSTAINED|CONTROLLED|SLOW", f) or f.startswith("PATCH"):
        out.add("extended")
    if re.search(r"DELAYED|ENTERIC", f):
        out.add("delayed")
    if "COMBINED" in f or ("IMMEDIATE- AND" in f):
        out.add("mixed")
    if "TOPICAL" not in str(route or "").upper() and not out and _codes(brand):
        out.add("extended")
    return frozenset(out)


def depot(ingredients_raw: str | None) -> frozenset[str]:
    return frozenset(w for w in DEPOT if re.search(rf"\b{w}\b", str(ingredients_raw or "").upper()))


def interchangeable(a: dict, b: dict) -> bool:
    """May b be listed as a replacement for a? Both need: molecule, route, form, brand, strength,
    ingredients_raw, injectable."""
    if a["molecule"] != b["molecule"] or a["route"] != b["route"]:
        return False
    ra, rb = (release(x["form"], x["brand"], x["route"]) for x in (a, b))
    if ra != rb or depot(a["ingredients_raw"]) != depot(b["ingredients_raw"]):
        return False
    if "extended" in ra:
        ca, cb = _codes(a["brand"]), _codes(b["brand"])
        if ca and cb and not ca & cb:  # e.g. bupropion SR (twice a day) vs XL (once a day)
            return False
    long_acting = "extended" in ra or depot(a["ingredients_raw"])
    if long_acting and (a["injectable"] or "IMPLANT" in str(a["form"]).upper()) and a["strength"] != b["strength"]:
        return False  # a 3-month dose is not a 1-month dose
    return True
