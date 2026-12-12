"""Step 4c: NFZ staff in contracts 2024 (dataset 4687), table 3: doctors by NFZ branch -> data/dash/nfz_staff.csv"""
import csv, re
from pathlib import Path
R = Path(__file__).resolve().parents[1]
def main():
    t = (R / "data/raw/dash/nfz_staff_2024.xml").read_text(encoding="utf-8")
    ws = re.search(r'<Worksheet ss:Name="tabela 3">(.*?)</Worksheet>', t, re.S).group(1)
    rows = [[re.sub("<[^>]+>", "", c) for c in re.findall(r"<Data[^>]*>(.*?)</Data>", r, re.S)] for r in re.findall(r"<Row[^>]*>(.*?)</Row>", ws, re.S)]
    hdr = rows[1]; i = hdr.index("lekarz")
    out = [(f"{int(r[0]):02d}", int(r[i])) for r in rows[2:] if r and r[0].isdigit()]
    with open(R / "data/dash/nfz_staff.csv", "w", newline="") as f:
        w = csv.writer(f); w.writerow(["ow", "doctors"]); w.writerows(out)
    print(len(out), sum(n for _, n in out))
if __name__ == "__main__": main()
