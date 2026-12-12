"""Private chains module: money balances and sanity of the data-based private index."""
import json
import numpy as np
import pandas as pd
from model import private_market as PM, params as P
from model.private_index import norm, _match

ROOT = P.ROOT


def _facts():
    return json.loads((ROOT / "data/private_players_2025.json").read_text())


def _nfz():
    return json.loads((ROOT / "data/private_players_nfz_2025.json").read_text())["players"]


def test_saved_result_matches_compute():
    saved = json.loads((ROOT / "results/private_market.json").read_text())
    o = json.loads(json.dumps(PM.compute(), separators=(",", ":")))
    assert saved == o
    assert len(saved["runs_2028_market"]) == len(pd.read_csv(ROOT / "results/runs.csv"))


def test_chains_never_take_more_than_the_new_money():
    o = PM.compute()
    share = sum(r["market_share"] for r in o["players"])
    assert 0 < share * PM.PRIORS["capture"][1] < 1  # even at the top of capture the chains stay below the whole M
    m = np.array(o["runs_2028_market"])
    priv = sum(np.array(r["runs_2028_rev"]) for r in o["players"])
    assert np.all(priv <= m * share * PM.PRIORS["capture"][1] + 1e-3)


def test_market_is_min_of_supply_and_demand():
    df = pd.DataFrame(dict(doctor_private_income_mln=[100.0, 100.0, 0.0], lost_services_value_mln=[1000.0, 0.0, 1000.0],
                           private_switch=[0.5] * 3, months_active_2027=[12] * 3, noncompliance_2027=[0] * 3,
                           noncompliance_2028=[0] * 3, net_loss_share_2027=[0.0] * 3, net_loss_share_2028=[0.0] * 3,
                           behaviour_model=["A", "B", "C"]))
    o = PM.compute(df=df)
    m = o["runs_2028_market"]
    lo, hi = PM.PRIORS["doc_share"][:2]
    assert 100 / hi - 0.1 <= m[0] <= 100 / lo + 0.1  # supply binds: 100 < 1000 * 0.5
    assert m[1] == 0 and m[2] == 0                    # no demand / no supply -> no money moves
    assert abs(o["demand_binds_share"] - 1 / 3) < 1e-9


def test_lost_nfz_not_double_scaled():
    df = pd.DataFrame(dict(doctor_private_income_mln=[0.0] * 3, lost_services_value_mln=[0.0] * 3, private_switch=[0.5] * 3,
                           months_active_2027=[6] * 3, noncompliance_2027=[0.5] * 3, noncompliance_2028=[0.5] * 3,
                           net_loss_share_2027=[0.02] * 3, net_loss_share_2028=[0.05] * 3, behaviour_model=["A", "B", "C"]))
    o = PM.compute(df=df)
    for r in o["players"]:
        assert abs(-r["years"]["2028"]["nfz_rev"]["p50"] - r["nfz_mln"] * 0.05) < 0.1
        assert abs(-r["years"]["2027"]["nfz_rev"]["p50"] - r["nfz_mln"] * 0.02) < 0.1


def test_labs_left_out_of_forecast():
    o = PM.compute()
    for r in o["players"]:
        if r["id"] == "diagnostyka":
            assert r["in_forecast"] is False and r["market_share"] == 0


def test_player_facts_add_up():
    nfz = _nfz()
    for pid, v in nfz.items():
        assert abs(sum(v["by_service"].values()) - v["amount_2025"]) < 1
        assert abs(sum(v["providers"].values()) - v["amount_2025"]) < 1
        assert not any(x in k.upper() for k in v["providers"] for x in ("HALLUX", "MEDICA"))
    for p in _facts()["players"]:
        assert nfz[p["id"]]["amount_2025"] / 1e6 < p["revenue_mln"]


def test_deterministic():
    a, b = PM.compute(), PM.compute()
    assert json.dumps(a) == json.dumps(b)


def test_name_normalisation():
    assert norm("Otolaryngologia (II st.)") == norm("Otorynolaryngologia")
    assert norm("Chorób Wewnętrznych") == norm("Choroby wewnętrzne")
    assert norm("Ginekologia i Położnictwo") == norm("Położnictwo i ginekologia")
    assert norm("Medycyny Rodzinnej") == norm("Medycyna rodzinna")
    assert _match("Ortopedia i traumatologia", ["Ortopedia i traumatologia narządu ru..."])
    assert not _match("Stomatologia ogólna", ["Kardiologia"])


def test_private_index_from_register():
    full = json.loads((ROOT / "data/private_index_2026-12-12.json").read_text())
    assert full["office_fields_unmatched_share"] < 0.06
    d = full["specialties"]
    assert set(d) == set(P.SPECIALTIES)
    for n, r in d.items():
        assert 0 < r["priv"] <= 0.95
        assert r["office"] <= r["crl_total"]
        assert P.SPECIALTIES[n]["priv"] == r["priv"]
        assert "priv_prior" in P.SPECIALTIES[n]
        if "RPWDL" not in r["source"]:
            assert r["priv"] == r["prior"]
    w = {n: r["crl_total"] for n, r in d.items()}
    use = [n for n in d if "RPWDL" in d[n]["source"]]
    old = sum(w[n] * d[n]["prior"] for n in use) / sum(w[n] for n in use)
    new = sum(w[n] * d[n]["priv"] for n in use) / sum(w[n] for n in use)
    assert abs(old - new) < 0.01  # only the cap at 0.95 may move the mean
