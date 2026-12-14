"""Save a dated copy of every source cited on the page (web/build.py, dict(t=..., url=...)) into data/raw/sources/.
Writes data/raw/sources/MANIFEST.json: url, final url, HTTP status, type, bytes, sha256, fetch time, licence class.
Licence class decides what goes into the public archive (make_datasets.py):
  public     — official documents and open data (art. 4 Polish copyright act; CC BY / open-data licences): copy is shipped
  restricted — press, journals, company and association reports: only URL, date and sha256 are shipped; the copy stays local
Run: .venv/bin/python make_sources.py   (re-run before every archive release)."""
import hashlib, json, re, subprocess, time
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

R = Path(__file__).resolve().parent
OUT = R / "data/raw/sources"
PUBLIC = ("sejm.gov.pl", "isap.sejm.gov.pl", "dziennikustaw.gov.pl", "gov.pl", "nfz.gov.pl", "pacjent.gov.pl",
          "dane.gov.pl", "stat.gov.pl", "ezdrowie.gov.pl", "mz.gov.pl", "eurofound.europa.eu", "hse.ie")
# where the cited page is a JS shell, bot wall or paywall, also save a machine-readable official record of it
ALT = {
 "dane.gov.pl/pl/dataset/": lambda u: ["https://api.dane.gov.pl/1.4/datasets/" + u.rstrip("/").split("/")[-1]],
 "doi.org/": lambda u: ["https://api.crossref.org/works/" + u.split("doi.org/")[1]],
 "pubmed.ncbi.nlm.nih.gov/": lambda u: ["https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id=" + u.rstrip("/").split("/")[-1]],
 "Sejm10.nsf/druk.xsp?nr=": lambda u: ["https://api.sejm.gov.pl/sejm/term10/prints/" + u.split("nr=")[1]],
 "dziennikustaw.gov.pl/DU/2026/1213": lambda u: ["https://dziennikustaw.gov.pl/D2026000121301.pdf"],
 "isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20130001413": lambda u: ["https://api.sejm.gov.pl/eli/acts/DU/2013/1413/text.pdf"],
}
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

def licence(url):
    h = urlparse(url).hostname or ""
    return "public" if any(h == d or h.endswith("." + d) for d in PUBLIC) else "restricted"

def slug(i, url):
    h = urlparse(url)
    s = re.sub(r"[^A-Za-z0-9]+", "-", (h.hostname or "") + h.path + ("-" + h.query if h.query else "")).strip("-")
    return f"{i:02d}-{s[:80]}"

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    cited = re.findall(r'dict\(t="([^"]+)", url="([^"]+)"', (R / "web/build.py").read_text())
    seen, rows = set(), []
    for i, (title, url) in enumerate(cited, 1):
        if url in seen: continue
        seen.add(url)
        base = OUT / slug(i, url)
        tmp, hdr = base.with_suffix(".part"), base.with_suffix(".hdr")
        r = fetch(url, tmp, hdr)
        code, ctype, final = (r.stdout.split("\t") + ["", "", ""])[:3]
        hdr.unlink(missing_ok=True)
        ok = code.startswith("2") and tmp.exists() and tmp.stat().st_size > 1000
        ext = ".pdf" if "pdf" in ctype else ".json" if "json" in ctype else ".xml" if "xml" in ctype else \
              ".jpg" if "jpeg" in ctype else ".png" if "png" in ctype else ".html"
        row = dict(n=i, title=title, url=url, final_url=final, http=code, type=ctype.split(";")[0], licence=licence(url),
                   fetched=datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"))
        if ok:
            dst = base.with_suffix(ext); tmp.replace(dst)
            row.update(file=dst.name, bytes=dst.stat().st_size, sha256=hashlib.sha256(dst.read_bytes()).hexdigest())
        else:
            tmp.unlink(missing_ok=True); row.update(file=None, error=(r.stderr.strip() or "empty or bot-wall page")[:200])
        row["extra"] = []
        for k, f in ALT.items():
            if k in url:
                for j, au in enumerate(f(url), 1):
                    ar = fetch(au, tmp, hdr); acode, actype, _ = (ar.stdout.split("\t") + ["", "", ""])[:3]; hdr.unlink(missing_ok=True)
                    if acode.startswith("2") and tmp.exists() and tmp.stat().st_size > 200:
                        aext = ".pdf" if "pdf" in actype else ".json" if "json" in actype else ".html"
                        dst = OUT / f"{base.name}-alt{j}{aext}"; tmp.replace(dst)
                        row["extra"].append(dict(url=au, file=dst.name, bytes=dst.stat().st_size, sha256=hashlib.sha256(dst.read_bytes()).hexdigest()))
                    else: tmp.unlink(missing_ok=True)
        rows.append(row)
        print(f"{i:2d} {code or '---'} {row['licence'][:3]} {row.get('bytes', 0):>9} +{len(row['extra'])} {url[:80]}")
        time.sleep(0.5)
    (OUT / "MANIFEST.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1))
    bad = [r for r in rows if not r["file"] and not r["extra"]]
    print(len(rows), "sources,", len(rows) - len(bad), "saved,", len(bad), "without any copy:", [r["n"] for r in bad])

def fetch(url, tmp, hdr):
    jar = OUT / ".cookies"
    return subprocess.run(["curl", "-sSL", "--max-time", "90", "--retry", "2", "-A", UA, "-o", str(tmp), "-D", str(hdr),
                            "-c", str(jar), "-b", str(jar), "-w", "%{http_code}\t%{content_type}\t%{url_effective}", url], capture_output=True, text=True)

if __name__ == "__main__":
    main()
