"""Refuse to publish a refresh that looks broken. Compares the new web/data files with the last published ones.

    uv run python -m pipeline.check OLD_SUMMARY.json [--allow-same-month]

Exit 0 = safe to publish. Exit 1 = something looks wrong (nothing is published). Exit 2 = no newer data.
"""

from __future__ import annotations

import json
import math
import sys

from pipeline.load import ROOT

WEB = ROOT.parent / "web" / "data"


def strict(path):
    def bad(x):
        raise ValueError(f"{path.name} contains {x}")
    return json.loads(path.read_text(), parse_constant=bad)


def main() -> None:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    same_ok = "--allow-same-month" in sys.argv
    old = json.loads(open(args[0]).read())
    new = strict(WEB / "summary.json")
    drugs = strict(WEB / "drugs.json")
    problems = []

    if new["data_date"] < old["data_date"]:
        problems.append(f"data is older than what is live ({new['data_date']} < {old['data_date']})")
    elif new["data_date"] == old["data_date"] and not same_ok:
        print(f"No newer data: still {new['data_date']}. Nothing to publish.")
        sys.exit(2)

    o, n = old["counts"], new["counts"]
    if not 0.85 * o["drugs"] <= n["drugs"] <= 1.15 * o["drugs"]:
        problems.append(f"drug count jumped from {o['drugs']} to {n['drugs']}")
    if n["reports_total"] < o["reports_total"]:
        problems.append(f"fewer shortage reports than before ({n['reports_total']} < {o['reports_total']})")
    if n["short_now"] == 0 or n["high"] == 0:
        problems.append("no drugs short now or at high risk, which never happens")
    if len(drugs) != n["drugs"]:
        problems.append(f"drugs.json has {len(drugs)} drugs but the summary says {n['drugs']}")
    for d in drugs[:: max(1, len(drugs) // 500)]:
        if not d.get("din") or d.get("status") not in {"ok", "short", "anticipated"}:
            problems.append(f"bad drug row: {d.get('din')}")
            break

    held = new["backtest"]["results"]["recent_2025_2026"]
    roc, base_roc = held["model"]["roc_auc"], held["baseline"]["roc_auc"]
    if not roc >= 0.70 or math.isnan(roc):
        problems.append(f"held-out ROC-AUC fell to {roc}")
    if roc < base_roc:
        problems.append(f"model ({roc}) no longer beats the simple rule ({base_roc})")

    if problems:
        print("NOT publishing:\n- " + "\n- ".join(problems))
        sys.exit(1)
    print(f"OK: {new['data_date']}, {n['drugs']:,} drugs, {n['short_now']} short, {n['high']} high, held-out ROC-AUC {roc}")


if __name__ == "__main__":
    main()
