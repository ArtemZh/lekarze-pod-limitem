"""Checks for results/dash.json (plan section 6). Run after dash/build_json.py."""
import csv, json
from pathlib import Path
import pytest
R = Path(__file__).resolve().parents[1]
DJ = R / "results/dash.json"
pytestmark = pytest.mark.skipif(not DJ.exists(), reason="dash.json not built")
D = json.loads(DJ.read_text()) if DJ.exists() else {}
def test_16_voivodeships_each_pair():
    for p in D["pairs"]:
        vs = [r["v"] for r in p["rows"]]; assert len(vs) == 16 and len(set(vs)) == 16, p["id"]
def test_15_pairs_no_icd_overlap():
    assert len(D["pairs"]) == 15
    rs = [(a, b, p["id"]) for p in D["pairs"] if p["icd"] for a, b in p["icd"]]
    for i, (a, b, x) in enumerate(rs):
        for c, d, y in rs[i + 1:]: assert b < c or d < a, (x, y)
def test_population_matches_bdl():
    pop = {r["voiv"].strip().lower(): float(r["value"]) for r in csv.DictReader(open(R / "data/dash/pop.csv", encoding="utf-8"))
           if r["year"] == "2025" and r["key"] == "all"}
    for v in D["voiv"]: assert abs(v["pop"] - pop[v["id"]]) <= 1, v["id"]
    assert abs(sum(pop.values()) / 37.5e6 - 1) < 0.03
def test_cancer_cases_krn():
    onco = next(p for p in D["pairs"] if p["id"] == "onco")
    assert sum(r["cases"] for r in onco["rows"]) == 192_922
def test_cancer_deaths_close_to_krn():
    onco = next(p for p in D["pairs"] if p["id"] == "onco")
    assert abs(sum(r["deaths"] for r in onco["rows"]) / 99_676 - 1) < 0.02
def test_doctors_sum_to_crl():
    crl = {r["name"]: r["spec_prac"] for r in json.load(open(R / "data/crl_specialties_2026-11-30.json"))}
    import sys; sys.path.insert(0, str(R)); from dash.pairs import PAIRS
    for p, q in zip(PAIRS, D["pairs"]):
        assert abs(sum(r["docs"] for r in q["rows"]) - sum(crl[c] for c in p["crl"])) <= 16, p["id"]
def test_suppressed_share_reported():
    for p in D["pairs"]:
        for r in p["rows"]: assert 0 <= r["suppressed"] < 0.5, (p["id"], r["v"], r["suppressed"])
def test_poland_average_consistent():
    for p in D["pairs"]:
        pat = sum(r["patients"] for r in p["rows"]); hrs = sum(r["hours"] for r in p["rows"])
        assert abs(1000 * pat / hrs / p["poland"]["k5"] - 1) < 0.01, p["id"]
        if p["has_gap"]:
            w = sum(r["k8"] * r["hours"] for r in p["rows"]) / hrs   # hours-weighted gap = 1 by construction
            assert abs(w - 1) < 0.02, p["id"]
def test_hours_after_not_above_before_and_ordered():
    for p in D["pairs"]:
        for r in p["rows"]:
            h = r["hours28"]; assert h["p5"] <= h["p50"] <= h["p95"] <= r["hours"] + 1, (p["id"], r["v"])
def test_level_b_validation_recorded():
    v = D["meta"]["level_b_validation"]; assert v and D["meta"]["level_b_method"] in v
def test_jgp_hospitalisations_present():
    for p in D["pairs"]:
        if p["id"] in ("onco", "cardio", "neuro"): assert all("hosp" in r for r in p["rows"]), p["id"]
def test_contracts_complete():
    m = D["meta"].get("contracts")
    if not m: pytest.skip("contracts not downloaded yet")
    assert len(m) == 16 and all(c == n for c, n in m.values())
def test_jgp_structure_matches_nfz_patients():
    import numpy as np
    for p in D["pairs"]:
        rows = [r for r in p["rows"] if "hosp" in r]
        if len(rows) < 16 or p["children"]: continue
        c = np.corrcoef([r["hosp"] for r in rows], [r["patients"] for r in rows])[0, 1]
        assert c > (0.85 if p["id"] == "diab" else 0.9), (p["id"], round(c, 3))  # diab: JGP chapter E00-E90 is wider than the pair
def test_gap_only_with_enough_deaths():
    import sys; sys.path.insert(0, str(R)); from dash.pairs import GAP_MIN_DEATHS
    for p in D["pairs"]:
        if p["has_gap"]: assert sum(r["deaths"] for r in p["rows"]) >= GAP_MIN_DEATHS, p["id"]
        else: assert all("k8" not in r for r in p["rows"]), p["id"]
    gaps = {p["id"] for p in D["pairs"] if p["has_gap"]}
    assert not gaps & {"ortho", "neonat", "uro", "psych"} and {"onco", "cardio"} <= gaps
def test_mz_kadry_file():
    rows = list(csv.DictReader(open(R / "data/dash/mz_kadry_2025.csv", encoding="utf-8")))
    fields = {r["field"] for r in rows}
    assert len(rows) == 16 * len(fields) == 16 * 7
    for f in fields:
        rr = [r for r in rows if r["field"] == f]
        assert len({r["voiv"] for r in rr}) == 16 and len({r["poland_per_100k"] for r in rr}) == 1, f
        assert all(0 < float(r["per_100k"]) < 60 for r in rr), f
def test_mz_pairs_marked_estimate():
    for p in D["pairs"]:
        assert p["level"] in ("A", "M", "B"), p["id"]
        assert all(r["flags"]["docs"] == "E" for r in p["rows"]), p["id"]
def test_suppressed_threshold_flagged():
    for p in D["pairs"]:
        assert abs(p["max_suppressed"] - max(r["suppressed"] for r in p["rows"])) < 1e-9
    assert next(p for p in D["pairs"] if p["id"] == "psych")["no_patients"]
def test_embedded_dash_matches_results():
    html = (R / "docs/index.html").read_text()
    i = html.index('"dash": {"meta"')
    blob = json.JSONDecoder().raw_decode(html[i + len('"dash": '):])[0]

    def nums(o):  # labels on the page are translated to Polish; numbers must match exactly
        if isinstance(o, dict):
            return {k: nums(v) for k, v in o.items()}
        if isinstance(o, list):
            return [nums(v) for v in o]
        return None if isinstance(o, str) else o
    assert nums(blob) == nums(D)
