"""Step 3: KRN cancer incidence by voivodeship (dataset 18216, cp1250) -> data/dash/cancer.csv: year, voiv, cases"""
import csv
from collections import defaultdict
from pathlib import Path
R = Path(__file__).resolve().parents[1]
def main():
    agg = defaultdict(int)
    with open(R / "data/raw/dash/krn_woj.csv", encoding="cp1250") as f:
        rd = csv.DictReader(f, delimiter=";")
        for r in rd: agg[(int(r["Rok"]), r["Wojewodztwo"].strip().lower())] += int(r["Liczba"])
    with open(R / "data/dash/cancer.csv", "w", newline="") as f:
        w = csv.writer(f); w.writerow(["year", "voiv", "cases"])
        for (y, v), n in sorted(agg.items()): w.writerow([y, v, n])
    print("2023 total:", sum(n for (y, v), n in agg.items() if y == 2023), "voivs:", len({v for (y, v) in agg}))
if __name__ == "__main__": main()
