"""Step 4b: NFZ 'Informator o umowach' API, AOS (serviceType 02) agreements 2025 for all 16 branches.
Lists -> agreement cards (cached one JSON per card) -> data/dash/contracts.csv: ow, cell, product_name, value, points.
'cell' = middle part of product-code (e.g. 1100 = cardiology clinic). Resumable; pause between requests."""
import csv, json, sys, time, urllib.request
from collections import defaultdict
from pathlib import Path
R = Path(__file__).resolve().parents[1]; C = R / "data/raw/dash/nfz_umw"; C.mkdir(parents=True, exist_ok=True)
API = "https://api.nfz.gov.pl/app-umw-api"; YEAR, ST = 2025, "02"
def get(url, tries=6):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=60) as r:
                body = r.read()
            if body.strip(): return json.loads(body)
        except Exception: pass
        time.sleep(2 * (k + 1))
    raise RuntimeError(url)
def list_branch(b):
    p = C / f"list_{b}.json"
    if p.exists(): return json.loads(p.read_text())
    ids, page, count = [], 1, None
    while True:
        d = get(f"{API}/agreements?year={YEAR}&branch={b}&serviceType={ST}&page={page}&limit=25&format=json&api-version=1.2")
        count = d["meta"]["count"]; ids += [a["id"] for a in d["data"]["agreements"]]
        if not d["links"]["next"]: break
        page += 1; time.sleep(0.25)
    res = dict(count=count, ids=ids); p.write_text(json.dumps(res)); return res
def main():
    agg = defaultdict(lambda: [0.0, 0.0, ""]); counts = {}
    for i in range(1, 17):
        b = f"{i:02d}"; L = list_branch(b); counts[b] = (L["count"], len(L["ids"]))
        cd = C / b; cd.mkdir(exist_ok=True)
        for aid in L["ids"]:
            p = cd / f"{aid}.json"
            if not p.exists():
                d = get(f"{API}/agreements/{aid}?format=json&api-version=1.2")
                p.write_text(json.dumps(d["data"]["plans"] or [])); time.sleep(0.15)
            for pl in json.loads(p.read_text()):
                a = pl["attributes"]; cell = a["product-code"].split(".")[1]
                x = agg[(b, cell)]; x[0] += a["price"] or 0; x[1] += a["unit-count"] or 0
                x[2] = x[2] or a["product-name"]
        print(b, counts[b], flush=True)
    with open(R / "data/dash/contracts.csv", "w", newline="") as f:
        w = csv.writer(f); w.writerow(["ow", "cell", "product_name", "value", "points"])
        for (b, cell), (v, pts, n) in sorted(agg.items()): w.writerow([b, cell, n, round(v, 2), round(pts, 2)])
    (R / "data/dash/contracts_meta.json").write_text(json.dumps(counts))
if __name__ == "__main__": main()
