"""Step 4a: NFZ monthly JGP reports 2025 (dataset 2581), Tabela 1, current-month columns only ->
data/dash/jgp.csv: ow_name, icd_chapter, hospitalisations, value, suppressed. '<5' -> 2.5.
Files are downloaded one by one to data/raw/dash/jgp/ and deleted after parsing (plan: keep only the summary)."""
import csv, re, urllib.request
from collections import defaultdict
from pathlib import Path
R = Path(__file__).resolve().parents[1]; D = R / "data/raw/dash/jgp"; D.mkdir(parents=True, exist_ok=True)
URL = "https://api.dane.gov.pl/media/resources/20260323/raport_SZP_i_kardiologia_2025_{m}.xml"
CELL = re.compile(r'<Cell([^>]*)>(?:<Data[^>]*>(.*?)</Data>)?', re.S)
def rows_of_t1(path):
    inside = False; buf = []
    with open(path, encoding="utf-8") as f:
        for line in f:
            if '<Worksheet ss:Name="Tabela 1">' in line: inside = True; continue
            if inside and "</Worksheet>" in line: break
            if not inside: continue
            buf.append(line)
            if "</Row>" in line:
                row = {}; col = 0
                for attrs, val in CELL.findall("".join(buf)):
                    m = re.search(r'ss:Index="(\d+)"', attrs); col = int(m.group(1)) if m else col + 1
                    row[col] = (val or "").replace("&lt;", "<")
                buf = []; yield row
def main():
    agg = defaultdict(lambda: [0.0, 0.0, 0])
    for m in range(1, 13):
        p = D / f"2025_{m}.xml"
        if not p.exists():
            urllib.request.urlretrieve(URL.format(m=m), p)
        n = 0
        for row in rows_of_t1(p):
            if not row: continue
            c0 = min(row)  # first used column (1 in 2026 files, 2 in 2025 files)
            ch, woj, h, v = row.get(c0, ""), row.get(c0 + 1, ""), row.get(c0 + 4, ""), row.get(c0 + 5, "")
            if not re.match(r"[A-Z]\d\d-", ch) or not woj: continue
            a = agg[(woj.strip().lower(), ch.split(" ")[0])]
            if h.startswith("<"): a[0] += 2.5; a[2] += 1
            elif h: a[0] += float(h)
            if v: a[1] += float(v)
            n += 1
        print(m, n, flush=True); p.unlink()
    with open(R / "data/dash/jgp.csv", "w", newline="") as f:
        w = csv.writer(f); w.writerow(["voiv", "icd_chapter", "hospitalisations", "value", "suppressed"])
        for (v, ch), (h, val, s) in sorted(agg.items()): w.writerow([v, ch, round(h, 1), round(val, 2), s])
if __name__ == "__main__": main()
