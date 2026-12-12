"""Steps 5, 6, 8: doctors by specialty x voivodeship (level A fact / level B estimate), hours before/after the law,
indicators K1-K9, K11, K12 -> data/dash/doctors.csv and results/dash.json (plan sections 3-4, 6)."""
import csv, json, hashlib, sys, datetime
from collections import defaultdict
from pathlib import Path
import numpy as np, openpyxl
R = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(R))
from model import params as P
from dash.pairs import PAIRS, L3_COLS, SURGEON_SPECS, ANAEST, GAP_MIN_DEATHS
VOIVS = list(P.VOIV_PRACTISING)                       # alphabetical = NFZ branch 01..16
OW = {f"{i+1:02d}": v for i, v in enumerate(VOIVS)}
D = R / "data/dash"
def rd(name): return list(csv.DictReader(open(D / name, encoding="utf-8")))
def norm(s): return s.strip().lower()
def shares(d): t = sum(d.values()); return {v: d.get(v, 0) / t if t else 0 for v in VOIVS}

def load():
    mc = json.load(open(R / "results/mc.json"))
    pop = defaultdict(dict)
    for r in rd("pop.csv"):
        if int(r["year"]) == 2025: pop[r["key"]][norm(r["voiv"])] = float(r["value"])
    POP = {v: pop["all"][v] for v in VOIVS}
    KIDS = {v: pop["a0_4"][v] + pop["a5_9"][v] + pop["a10_14"][v] + 0.6 * pop["a15_19"][v] for v in VOIVS}  # 0-17 approx.
    pat = defaultdict(lambda: defaultdict(lambda: [0.0, 0.0]))
    for r in rd("nfz_patients.csv"):
        x = pat[r["icd3"]][OW[r["ow"]]]; x[0] += float(r["patients"]); x[1] += float(r["suppressed_rows"]) * 2.5
    deaths = defaultdict(lambda: defaultdict(dict))
    for r in rd("deaths.csv"): deaths[r["key"]][int(r["year"])][norm(r["voiv"])] = float(r["value"])
    wards = defaultdict(lambda: defaultdict(dict))
    for r in rd("wards.csv"): wards[r["key"]][int(r["year"])][norm(r["voiv"])] = float(r["value"])
    cancer = {norm(r["voiv"]): int(r["cases"]) for r in rd("cancer.csv") if r["year"] == "2023"}
    jgp = defaultdict(dict)
    if (D / "jgp.csv").exists():
        for r in rd("jgp.csv"): jgp[r["icd_chapter"].split("-")[0]][norm(r["voiv"])] = float(r["hospitalisations"])
    contracts = rd("contracts.csv") if (D / "contracts.csv").exists() else []
    wb = openpyxl.load_workbook(R / "data/raw/dash/mz_biuletyn_2026.xlsx", read_only=True, data_only=True)
    l3 = {}
    for key, (sheet, col) in L3_COLS.items():
        rows = [r for r in wb[sheet].iter_rows(values_only=True) if r and isinstance(r[0], str) and norm(r[0]) in VOIVS]
        l3[key] = {norm(r[0]): float(r[col]) for r in rows}
    crl = {r["name"]: r["spec_prac"] for r in json.load(open(R / "data/crl_specialties_2026-11-30.json"))}
    staff = {OW[r["ow"]]: float(r["doctors"]) for r in rd("nfz_staff.csv")}
    mpz = defaultdict(dict)   # MZ "Mapy potrzeb zdrowotnych", Kadry medyczne, 2025: practising doctors per 100k by field
    if (D / "mz_kadry_2025.csv").exists():
        for r in rd("mz_kadry_2025.csv"): mpz[r["field"]][norm(r["voiv"])] = float(r["per_100k"])
    return dict(mc=mc, POP=POP, KIDS=KIDS, pat=pat, deaths=deaths, wards=wards, cancer=cancer, jgp=jgp,
                contracts=contracts, l3=l3, crl=crl, staff=staff, mpz=mpz)

def latest(tbl):
    y = max(y for y in tbl if len(tbl[y]) >= 16); return y, tbl[y]
def icd_in(code, ranges): return any(a <= code <= b for a, b in ranges)

def ward_share(X, keys):
    if not keys: return None
    tot = defaultdict(float)
    for k in keys:
        _, t = latest(X["wards"][k])
        for v in VOIVS: tot[v] += t.get(v, 0)
    return shares(tot)
def aos_share(X, names):
    if not names or not X["contracts"]: return None
    tot = defaultdict(float)
    for r in X["contracts"]:
        if any(n in r["product_name"] for n in names): tot[OW[r["ow"]]] += float(r["value"])
    return shares(tot) if sum(tot.values()) > 0 else None
def mix(w, a, hosp):
    if w and a: return {v: hosp * w[v] + (1 - hosp) * a[v] for v in VOIVS}
    return w or a

def candidates(X, p, hosp):
    w, a, f = ward_share(X, p["wards"]), aos_share(X, p["aos"]), shares(X["staff"])
    c = {"wards": w, "contracts": a, "weighted": mix(w, a, hosp), "nfz_staff": f}
    if c["weighted"]: c["weighted+staff"] = {v: (c["weighted"][v] + f[v]) / 2 for v in VOIVS}
    return {k: v for k, v in c.items() if v}

def validate_level_b(X):
    """Error of level-B methods on pairs with factual (level A) structure: mean abs deviation of a voivodeship's share, p.p.,
    and mean relative error, %. The method with the lowest p.p. error is used for level B (plan 3.2)."""
    err = defaultdict(list); rel = defaultdict(list)
    for p in PAIRS:
        if p.get("children"): continue
        if p.get("l3"): fact = shares({v: sum(X["l3"][c][v] for c in p["l3"]) for v in VOIVS})
        elif p.get("mpz") and all(len(X["mpz"].get(f, {})) == 16 for f in p["mpz"]):
            fact = shares({v: sum(X["mpz"][f][v] for f in p["mpz"]) * X["POP"][v] / 1e5 for v in VOIVS})
        else: continue
        for name, est in candidates(X, p, P.SPECIALTIES[p["spec"]]["hosp"]).items():
            err[name].append(100 * np.mean([abs(est[v] - fact[v]) for v in VOIVS]))
            rel[name].append(100 * np.mean([abs(est[v] / fact[v] - 1) for v in VOIVS]))
    return {k: dict(mean_pp=round(float(np.mean(e)), 2), mean_rel_pct=round(float(np.mean(rel[k])), 1), n_pairs=len(e)) for k, e in err.items()}

def main():
    X = load(); mc = X["mc"]
    spec_mc = {s["name"]: s for s in mc["spec"]}
    voiv_mc = {s["name"]: s for s in mc["voiv"]}
    L_pl = mc["summary"]["net_loss_share_2028"]["p50"]
    val = validate_level_b(X)
    best = min(val, key=lambda k: val[k]["mean_pp"]) if val else "weighted"
    doctors_rows, pairs_out = [], []
    for p in PAIRS:
        sm = spec_mc[p["spec"]]; h = sm["nfz_hours_year"]; hosp = P.SPECIALTIES[p["spec"]]["hosp"]
        n_total = sum(X["crl"][c] for c in p["crl"])
        if p.get("l3"):
            sh = shares({v: sum(X["l3"][c][v] for c in p["l3"]) for v in VOIVS}); level, method = "A", "MZ bulletin 2.3.3-2.3.4 (structure) x CRL (scale)"
        elif p.get("mpz") and all(len(X["mpz"].get(f, {})) == 16 for f in p["mpz"]):
            sh = shares({v: sum(X["mpz"][f][v] for f in p["mpz"]) * X["POP"][v] / 1e5 for v in VOIVS})
            level, method = "M", "MZ Mapy potrzeb, Kadry medyczne 2025 (per 100k x population, structure only) x CRL (scale)"
        else:
            cand = candidates(X, p, hosp)
            m = best if best in cand else ("weighted+staff" if "weighted+staff" in cand else "nfz_staff")
            sh = cand[m]; level, method = "B", f"estimate: {m}"
        N = {v: n_total * sh[v] for v in VOIVS}
        for v in VOIVS: doctors_rows.append([p["id"], p["spec"], v, round(N[v], 1), level, method])
        base_pop = X["KIDS"] if p.get("children") else X["POP"]
        # numerator
        if p.get("children"):
            _, t = latest(X["wards"]["paed"]); patients = {v: t[v] for v in VOIVS}; supp = {v: 0 for v in VOIVS}
        else:
            patients, supp = defaultdict(float), defaultdict(float)
            for icd, byv in X["pat"].items():
                if icd_in(icd, p["icd"]):
                    for v, (n, s) in byv.items(): patients[v] += n; supp[v] += s
        dyear, deaths = None, None
        if p["deaths"]:
            dyear = max(y for y in X["deaths"][p["deaths"][0]] if len(X["deaths"][p["deaths"][0]][y]) >= 16)
            deaths = {v: sum(X["deaths"][k][dyear][v] for k in p["deaths"]) - sum(X["deaths"][k][dyear][v] for k in p.get("deaths_minus", [])) for v in VOIVS}
        hosp_j = {v: X["jgp"].get(p["jgp"], {}).get(v) for v in VOIVS} if p.get("jgp") else {}
        # losses by voivodeship: specialty loss x relative voivodeship loss, clipped to specialty p5..p95
        lq = sm["loss"]
        def loss(v, k="p50", spec_q=lq):
            r = voiv_mc[v]["loss"]["p50"] / L_pl
            return float(np.clip(spec_q[k] * r, spec_q["p5"], spec_q["p95"]))
        rows = []
        gap = bool(deaths) and p.get("gap", True) and sum(deaths.values()) >= GAP_MIN_DEATHS
        PL = dict(pop=sum(base_pop.values()), hours=sum(N[v] * h["p50"] for v in VOIVS),
                  patients=sum(patients.values()), deaths=sum(deaths.values()) if deaths else None)
        for v in VOIVS:
            H = N[v] * h["p50"]
            H28 = {k: H * (1 - loss(v, kk)) for k, kk in (("p5", "p95"), ("p50", "p50"), ("p95", "p5"))}
            pr = base_pop[v]
            row = dict(v=v, pop=round(pr), patients=round(patients[v]), suppressed=round(supp[v] / patients[v], 4) if patients[v] else 0,
                       docs=round(N[v]), hours=round(H), hours28={k: round(x) for k, x in H28.items()}, loss=round(loss(v), 4),
                       k1=round(1000 * patients[v] / pr, 2), k4=round(1000 * H / pr, 1),
                       k5=round(1000 * patients[v] / H, 2), k6={k: round(1000 * patients[v] / H28[kk], 2) for k, kk in (("p5", "p95"), ("p50", "p50"), ("p95", "p5"))},
                       wait_weeks=round(voiv_mc[v]["wait"]["p50"] * 52 / 12, 2))
            row["k7"] = round(row["k6"]["p50"] / row["k5"] - 1, 4)
            if deaths:
                row["deaths"] = round(deaths[v]); row["k2"] = round(1e5 * deaths[v] / pr, 1)
            if gap:
                need = (deaths[v] / pr) / (PL["deaths"] / PL["pop"]); sup = (H / pr) / (PL["hours"] / PL["pop"])
                row["k8"] = round(need / sup, 3)
                row["k9"] = {k: round(need / ((H28[k2] / pr) / (PL["hours"] / PL["pop"])), 3) for k, k2 in (("p5", "p95"), ("p50", "p50"), ("p95", "p5"))}
            if p.get("cancer"): row["cases"] = X["cancer"][v]; row["k3"] = round(1e5 * X["cancer"][v] / pr, 1)
            if hosp_j.get(v) is not None: row["hosp"] = round(hosp_j[v]); row["hosp_per_1000"] = round(1000 * hosp_j[v] / X["POP"][v], 2)
            if p.get("surg"):
                ls = loss(v, spec_q=spec_mc[SURGEON_SPECS[p["id"]]]["loss"]); la = loss(v, spec_q=spec_mc[ANAEST]["loss"])
                row["k12"] = dict(value=round(max(ls, la), 4), bottleneck="anaest" if la >= ls else "surgeon")
            row["flags"] = dict(patients="F", deaths="F", docs="E", hours="E", loss="M")
            rows.append(row)
        pl = dict(k5=round(1000 * PL["patients"] / PL["hours"], 2), k1=round(1000 * PL["patients"] / PL["pop"], 2),
                  k4=round(1000 * PL["hours"] / PL["pop"], 1))
        if deaths: pl["k2"] = round(1e5 * PL["deaths"] / PL["pop"], 1)
        pairs_out.append(dict(id=p["id"], spec=p["spec"], level=level, method=method, main=bool(p.get("main")),
                              weak=p.get("weak") or None, private=bool(p.get("private")), surg=bool(p.get("surg")),
                              children=bool(p.get("children")), icd=p["icd"], deaths_year=dyear, has_deaths=bool(deaths), has_gap=gap,
                              no_patients=bool(p.get("no_patients")), note=p.get("note"), max_suppressed=max(r["suppressed"] for r in rows),
                              hours_per_doc=h, spec_loss=lq, poland=pl, rows=rows))
    with open(D / "doctors.csv", "w", newline="") as f:
        w = csv.writer(f); w.writerow(["pair", "spec", "voiv", "n", "level", "method"]); w.writerows(doctors_rows)
    man = json.load(open(R / "data/raw/dash/MANIFEST.json"))
    out = dict(meta=dict(built=str(datetime.date.today()), mc_git=mc["meta"].get("git"), level_b_validation=val, level_b_method=best,
                         sources={k: dict(url=m["url"], date=m["date"], sha256=m["sha256"][:12]) for k, m in man.items()},
                         contracts=json.load(open(D / "contracts_meta.json")) if (D / "contracts_meta.json").exists() else None,
                         poland_loss_2028=L_pl),
               voiv=[dict(id=v, pop=round(X["POP"][v]), kids=round(X["KIDS"][v])) for v in VOIVS], pairs=pairs_out)
    (R / "results/dash.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    print("dash.json", round((R / "results/dash.json").stat().st_size / 1024), "KB; level B validation:", val, "best:", best)
if __name__ == "__main__": main()
