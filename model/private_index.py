"""Private-market index by specialty from the register of medical practices (RPWDL), replacing the author's 0–1 guess.

Source: RPWDL 2.0, individual physician practices, active ledgers, export of 12.12.2026 (dane.gov.pl, dataset 728,
resource 65531). For each practising doctor we take the fields of medicine on the practice entry and the practice codes:
98/99 = own stationary office (private practice), 93/94 = practice only inside a healthcare provider (a B2B contract
with a hospital or a chain), 95/96 = only at the patient's call.

Index = share of practising holders of the title (CRL zestawienie nr 4) who run their own office. It measures the
private-office market only: doctors working for private chains on contracts (code 94) cannot be told apart from
hospital contracts, and diagnostics is sold by companies, not offices. So:
  - the distribution across specialties comes from the register (grade B);
  - the overall level is kept equal to the doctor-weighted mean of the old guess (grade E), so the model's
    total stays comparable and only the ranking between specialties changes;
  - radiology and pathology/laboratory keep the old guess (their private market is company diagnostics).

Usage: .venv/bin/python -m model.private_index   (needs data/raw/rpwdl/ipl/*.csv; writes data/private_index_2026-12-12.json)
Only counts are written; no names or licence numbers leave data/raw.
"""
import csv, json
from collections import defaultdict
from . import params as P

RAW = P.ROOT / "data" / "raw" / "rpwdl" / "ipl"
OUT = P.ROOT / "data" / "private_index_2026-12-12.json"
KEEP_PRIOR = {"Радіологія і ядерна медицина", "Патоморфологія й лабораторія"}


def _match(field, crl_names):
    for c in crl_names:
        if c.endswith("..."):
            if field.startswith(c[:-3]):
                return True
        elif field == c:
            return True
    return False


def build():
    office, inside = set(), set()
    for r in csv.DictReader(open(RAW / "adresy_swiadczen.csv", encoding="utf-8"), delimiter=";"):
        code = r["Opis praktyki"][:2]
        (office if code in ("98", "99") else inside if code in ("93", "94") else set()).add(r["Numer ksiegi"])
    off_by_field, in_by_field = defaultdict(set), defaultdict(set)
    for r in csv.DictReader(open(RAW / "wspolnicy.csv", encoding="utf-8"), delimiter=";"):
        if r["Zawód opis"] != "lekarz" or r["Data zak. dzialalnosci"] != "NULL":
            continue
        pwz, book = r["Numer prawa wykonywania zawodu"], r["Numer ksiegi"]
        for f in [x.strip() for x in r["Dziedzina medycyny"].split(",") if x.strip()]:
            if book in office:
                off_by_field[f].add(pwz)
            if book in inside:
                in_by_field[f].add(pwz)
    titles = P.crl_titles()
    rows = {}
    for name, cfg in P.SPECIALTIES.items():
        tot = sum(titles.get(f, 0) for f in cfg["crl"])
        o = len(set().union(*[v for f, v in off_by_field.items() if _match(f, cfg["crl"])] or [set()]))
        i = len(set().union(*[v for f, v in in_by_field.items() if _match(f, cfg["crl"])] or [set()]))
        rows[name] = dict(crl_total=tot, office=o, inside_only_codes=i, office_share=o / max(tot, 1),
                          prior=cfg.get("priv_prior", cfg["priv"]))
    use = [n for n in rows if n not in KEEP_PRIOR]
    w = {n: rows[n]["crl_total"] for n in use}
    k = sum(w[n] * rows[n]["prior"] for n in use) / sum(w[n] * rows[n]["office_share"] for n in use)
    for n, r in rows.items():
        r["priv"] = round(r["prior"] if n in KEEP_PRIOR else min(0.95, r["office_share"] * k), 3)
        r["source"] = "prior (E)" if n in KEEP_PRIOR else "RPWDL (B), level scaled to prior mean (E)"
    out = dict(date="2026-12-12", source="RPWDL 2.0, individual physician practices, active ledgers, export 2026-12-12; "
               "CRL zestawienie nr 4 (30.11.2026)", scale_k=round(k, 4), specialties=rows)
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1))
    return out


if __name__ == "__main__":
    o = build()
    for n, r in sorted(o["specialties"].items(), key=lambda kv: -kv[1]["priv"]):
        print(f'{r["priv"]:.3f}  was {r["prior"]:.2f}  office {r["office_share"]:.3f}  {n}')
    print("k =", o["scale_k"])
