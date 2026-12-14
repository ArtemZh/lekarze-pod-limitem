"""Checks added with the v2 review fixes."""
import json
from pathlib import Path
import numpy as np
import pandas as pd
import pytest
from model import params as P
from model.simulate import pay_after, run

ROOT = Path(__file__).resolve().parents[1]


def _one(nfz_pay, allowed_pre, lost_cap=0.0, lost_other=0.0, to_private=0.0, H=335.0):
    a = lambda v: np.array([float(v)])
    ev = dict(H_nfz=a(H), nfz_pay=a(nfz_pay), allowed_pre=a(allowed_pre))
    rs = dict(exposed=np.array([True]), lost_cap=a(lost_cap), lost_other=a(lost_other), q_lost=a(0), to_private=a(to_private))
    return pay_after(dict(H=a(H)), ev, rs)


def test_16mw_cut_counted_once():
    # two full-time contracts at 50 400 → per-contract caps give 79 200; 10 % of hours cut
    r = _one(100_800, 79_200, lost_cap=33.5)
    assert r["d_nfz_income"][0] == pytest.approx(79_200 * 0.9 - 100_800)
    c = r["comp"]
    assert c["rate"][0] == pytest.approx(79_200 - 100_800)
    assert c["cap"][0] == pytest.approx(-7_920)


def test_cut_hours_free_while_still_above_total_cap():
    # per-contract caps not binding (120k), 10 % fewer hours still leaves pay above 79 200 → hours cost nothing extra
    r = _one(120_000, 120_000, lost_cap=33.5)
    assert r["d_nfz_income"][0] == pytest.approx(79_200 - 120_000)
    assert r["comp"]["cap"][0] == pytest.approx(0)


def _theta(beh="B"):
    th = {k: (v[0] + v[1]) / 2 for k, v in P.PRIORS.items()}
    th.update(population="mid", behaviour_model=beh, hours_scope_all=0)
    return th


@pytest.mark.parametrize("beh", ["A", "B", "C"])
def test_money_balance(beh):
    o = run(_theta(beh), 11, n=12_000)[0]
    assert 0 <= o["private_sold_share"] <= 1
    assert o["doctor_private_income_mln"] <= o["doctor_private_desired_mln"] + 1e-6
    comps = sum(o[f"loss_{c}_mln"] for c in ("rate", "cap", "private", "vanished", "quarter"))
    assert comps == pytest.approx(o["doctor_nfz_income_mln"], rel=0.02, abs=5)


def test_krn_cohort_without_c44():
    assert P.CANCER_CASES == 166_491
    f = ROOT / "data/raw/dash/krn_woj.csv"
    if not f.exists():
        pytest.skip("KRN file not in checkout")
    d = pd.read_csv(f, sep=";", encoding="cp1250")
    assert len(d) > 0


def test_mc_v2_meta():
    m = json.load(open(ROOT / "results/mc.json"))["meta"]
    assert m["version"].startswith("v3")
    assert m["rejected_share"] < 0.10
    assert m["n_agents"] >= 60_000
