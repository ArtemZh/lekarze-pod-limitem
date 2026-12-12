"""Step 4: GUS BDL by voivodeship -> data/raw/dash/bdl/<var>.json (cache) and data/dash/deaths.csv, wards.csv
Voivodeship units: unit-level=2. Pause between requests (anonymous API limit)."""
import csv, json, time, urllib.request
from pathlib import Path
R = Path(__file__).resolve().parents[1]; C = R / "data/raw/dash/bdl"; C.mkdir(parents=True, exist_ok=True)
DEATHS = {"all": 6581, "cancer": 75948, "circ": 6588, "ihd": 75943, "cerebro": 75942, "diabetes": 75947,
          "mental": 75946, "nervous": 75945, "resp": 6589, "digest": 6590, "musc": 6591, "genit": 6592,
          "perinatal": 6593, "skin": 75940}
# treated patients on hospital wards (leczeni), P1808
WARDS = {"cardio": 8380, "onco": 8384, "haemato": 195084, "uro": 195099, "ortho": 195108,
         "neonat": 195078, "icu": 8385, "surg": 8381, "surg_gen": 195112, "neuro": 8389, "psych": 8390,
         "paed": 60496, "gyn": 8383, "eye": 195072, "ent": 195069, "derm": 8388, "internal": 8379, "all": 8378}
POP = {"all": 72305, "a0_4": 72306, "a5_9": 72307, "a10_14": 72308, "a15_19": 72309, "a65_69": 72239, "a70p": 72240}
def fetch(var):
    p = C / f"{var}.json"
    if p.exists(): return json.loads(p.read_text())
    url = f"https://bdl.stat.gov.pl/api/v1/data/by-variable/{var}?unit-level=2&format=json&page-size=100&lang=pl"
    for k in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=60) as r:
                d = json.load(r); break
        except Exception as e:
            time.sleep(5 * (k + 1))
    else: raise SystemExit(f"BDL {var} failed")
    p.write_text(json.dumps(d, ensure_ascii=False)); time.sleep(1.2); return d
def table(vars_, out, years):
    rows = []
    for key, var in vars_.items():
        for u in fetch(var)["results"]:
            name = u["name"].lower()
            for v in u["values"]:
                y = int(v["year"])
                if y in years: rows.append([key, y, name, v["val"]])
    with open(out, "w", newline="") as f:
        w = csv.writer(f); w.writerow(["key", "year", "voiv", "value"]); w.writerows(rows)
    return rows
def main():
    d = table(DEATHS, R / "data/dash/deaths.csv", range(2019, 2026))
    w = table(WARDS, R / "data/dash/wards.csv", range(2019, 2026))
    table(POP, R / "data/dash/pop.csv", range(2023, 2026))
    print("deaths rows", len(d), "years", sorted({r[1] for r in d})[-3:], "voivs", len({r[2] for r in d}))
    print("wards rows", len(w), "years", sorted({r[1] for r in w})[-3:])
    can = [r for r in d if r[0] == "cancer" and r[1] == 2023]; print("cancer deaths 2023:", sum(r[3] for r in can))
if __name__ == "__main__": main()
