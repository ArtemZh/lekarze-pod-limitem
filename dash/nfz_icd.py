"""Step 2: NFZ patients by ICD-10 (dataset 4895, I-IV kw 2025) -> data/dash/nfz_patients.csv
Columns: ow, icd3, patients, suppressed_rows, rows. '<5' counted as 2.5 (plan, section 4).
Note: sums over providers are patient-provider pairs, not unique patients."""
import csv, io, zipfile
from collections import defaultdict
from pathlib import Path
R = Path(__file__).resolve().parents[1]
def main():
    agg = defaultdict(lambda: [0.0, 0, 0])
    with zipfile.ZipFile(R / "data/raw/dash/nfz_icd_2025.zip") as z:
        name = z.namelist()[0]
        with z.open(name) as f:
            rd = csv.reader(io.TextIOWrapper(f, encoding="utf-8-sig"), delimiter=";")
            next(rd)
            for ow, _k, _n, _a, icd, n in rd:
                a = agg[(ow, icd.strip()[:3])]
                if n.strip() == "<5": a[0] += 2.5; a[1] += 1
                else: a[0] += float(n)
                a[2] += 1
    out = R / "data/dash/nfz_patients.csv"
    with open(out, "w", newline="") as f:
        w = csv.writer(f); w.writerow(["ow", "icd3", "patients", "suppressed_rows", "rows"])
        for (ow, icd), (p, s, r) in sorted(agg.items()): w.writerow([ow, icd, round(p, 1), s, r])
    print(len(agg), "rows;", "OW:", sorted({k[0] for k in agg}))
if __name__ == "__main__": main()
