"""Step 1: download raw open data for the dashboard into data/raw/dash with a manifest (url, date, size, sha256).
Re-running skips files already present."""
import hashlib, json, time, urllib.request
from pathlib import Path
from datetime import date
R = Path(__file__).resolve().parents[1]; RAW = R / "data/raw/dash"; RAW.mkdir(parents=True, exist_ok=True)
FILES = {
 "nfz_icd_2025.zip": "https://api.dane.gov.pl/media/resources/20260428/zestawienie_1_l_pacj_po_ICD10_2025kwI_IV.zip",  # D1, dataset 4895, I-IV kw 2025
 "krn_woj.csv": "https://api.dane.gov.pl/media/resources/20251124/Zachorowania2000-2023_wojewodztwa.csv",               # D4, dataset 18216
 "mz_biuletyn_2026.xlsx": "https://ezdrowie.gov.pl/downloadFile/18791",                                                  # D6/L3/L4/L5
 "nfz_staff_2024.xml": "https://api.dane.gov.pl/media/resources/20250205/Kadra_medyczna_2024.xml",                       # L10, dataset 4687
}
UA = {"User-Agent": "Mozilla/5.0 (research script)"}
def get(url, path):
    if path.exists() and path.stat().st_size > 0: return
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=600) as r, open(path, "wb") as f:
        while (b := r.read(1 << 20)): f.write(b)
def main():
    man_p = RAW / "MANIFEST.json"; man = json.loads(man_p.read_text()) if man_p.exists() else {}
    for name, url in FILES.items():
        p = RAW / name; get(url, p)
        if name not in man:
            man[name] = dict(url=url, date=str(date.today()), size=p.stat().st_size,
                             sha256=hashlib.sha256(p.read_bytes()).hexdigest())
        print(name, man[name]["size"])
    man_p.write_text(json.dumps(man, indent=1, ensure_ascii=False))
if __name__ == "__main__": main()
