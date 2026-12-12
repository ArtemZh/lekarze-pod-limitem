"""Private chains module: money balances and sanity of the data-based private index."""
import json
import numpy as np
from model import private_market as PM, params as P


def test_chains_never_take_more_than_the_market():
    o = PM.compute()
    m = np.array(o["runs_2028_market"])
    chains = sum(np.maximum(np.array(r["runs_2028_rev"]), 0) for r in o["players"])
    # chains get at most 1.4 x their joint market share of the new money, plus NFZ losses only lower it
    share = sum(r["market_share"] for r in o["players"])
    assert np.all(chains <= m * share * 1.4 + 1e-6)
    assert 0 < share < 1


def test_deterministic():
    a, b = PM.compute(), PM.compute()
    assert a["players"][0]["years"]["2028"]["d_profit"] == b["players"][0]["years"]["2028"]["d_profit"]


def test_private_index_from_register():
    d = json.loads((P.ROOT / "data/private_index_2026-12-12.json").read_text())["specialties"]
    assert set(d) == set(P.SPECIALTIES)
    for n, r in d.items():
        assert 0 < r["priv"] <= 0.95
        assert r["office"] <= r["crl_total"]
        assert P.SPECIALTIES[n]["priv"] == r["priv"]
    w = {n: r["crl_total"] for n, r in d.items()}
    use = [n for n in d if "RPWDL" in d[n]["source"]]
    old = sum(w[n] * d[n]["prior"] for n in use) / sum(w[n] for n in use)
    new = sum(w[n] * d[n]["priv"] for n in use) / sum(w[n] for n in use)
    assert abs(old - new) < 0.01  # only the cap at 0.95 may move the mean
