"""Get this month's raw data, ready for `uv run pipeline`.

Health Product Shortages Canada protects its site with a bot check, so its monthly export is downloaded
by a person in a browser and committed to data/drops/ (see .github/workflows/refresh-data.yml).
The Drug Product Database and openFDA allow scripted downloads, so those are fetched here.

    uv run python -m pipeline.refresh            # unzip the newest drop, download the rest
"""

from __future__ import annotations

import io
import sys
import zipfile
from datetime import date
from pathlib import Path

import requests

from pipeline.load import RAW, ROOT

DROPS = ROOT / "data" / "drops"
NEEDED = {"shortage_report_export.csv", "discontinuation_report_export.csv"}
DOWNLOADS = {
    "dpd": "https://www.canada.ca/content/dam/hc-sc/documents/services/drug-product-database/allfiles.zip",
    "openfda": "https://download.open.fda.gov/drug/shortages/drug-shortages-0001-of-0001.json.zip",
}
UA = {"User-Agent": "SupplylineDataRefresh/1.0 (+https://github.com/ask1911/supplyline)"}


def export_date(z: zipfile.ZipFile) -> date:
    info = z.getinfo("shortage_report_export.csv")
    return date(*info.date_time[:3])


def newest_drop() -> zipfile.ZipFile:
    zips = []
    for p in sorted(DROPS.glob("*.zip")):
        z = zipfile.ZipFile(p)
        if NEEDED <= set(z.namelist()):
            zips.append((export_date(z), p.name, z))
        else:
            print(f"skipping {p.name}: it doesn't hold {sorted(NEEDED)}")
    if not zips:
        sys.exit(f"No shortage export in {DROPS}. Download monthly_report_export.zip from healthproductshortages.ca and add it there.")
    d, name, z = max(zips)
    print(f"shortage export: {name} (dated {d})")
    return z


def fetch(folder: str, url: str) -> None:
    r = requests.get(url, headers=UA, timeout=300)
    r.raise_for_status()
    z = zipfile.ZipFile(io.BytesIO(r.content))  # fails loudly if a block page came back instead of a zip
    z.extractall(RAW / folder)
    print(f"{folder}: {len(r.content) / 1e6:.1f} MB, {len(z.namelist())} files")


def main() -> None:
    z = newest_drop()
    (RAW / "hps").mkdir(parents=True, exist_ok=True)
    z.extractall(RAW / "hps", members=sorted(NEEDED))
    d = export_date(z)
    cutoff = d.replace(day=1)
    (RAW / "cutoff.txt").write_text(cutoff.isoformat())
    print(f"data month: {cutoff}")
    for folder, url in DOWNLOADS.items():
        fetch(folder, url)


if __name__ == "__main__":
    main()
