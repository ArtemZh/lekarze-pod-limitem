"""Private chains: how the law could change their revenue and profit (2027, 2028), on top of the 2000 model runs.

Does not change the model. For every run it takes what the model says moves to the private sector and what NFZ loses,
draws the extra unknowns below (Latin hypercube, fixed seed) and spreads the money over the chains.

Per run r and chain c (zł per year):
  new private revenue in the market  M = min(supply, demand)
     supply = doctor_private_income / doc_share                    (doctors get doc_share of the price)
     demand = lost NFZ services * private_switch / doc_share         (patients who go private instead of waiting;
              lost services = lost hours after replacement at the NFZ hourly rate, not the pay cut for the same work)
  chain's part                        P_c = M * share_c * capture                     (share_c = (revenue_c - nfz_c) / market; 0 for labs)
  NFZ revenue lost                    N_c = nfz_c * net_loss_share_year (already has months and non-compliance)
  profit change                       dPi_c = P_c * margin_c * marg_mult - N_c * nfz_margin
v2: doctor_private_income already comes out of simulate.private_balance limited by patient demand (what is sold),
so supply here is what patients buy from doctors, not what doctors would like to sell.
Year factors for M: 2027 = months_active/12 * (1 - noncompliance_2027); 2028 = (1 - noncompliance_2028).

Priors (all E, the author's assumptions):
  doc_share   0.40–0.60  share of a private visit price paid to the doctor
  capture     0.60–1.40  chains get their market share of the new money times this (own offices of doctors take the rest)
  marg_mult   1.00–2.00  margin on extra revenue vs the chain's average operating margin (fixed costs already paid)
  nfz_margin  0.00–0.10  margin lost on NFZ services that disappear
  margin_c    the chain's operating margin (net margin if that is all that is public; 3–8 % if nothing is public)

Usage: .venv/bin/python -m model.private_market   -> results/private_market.json
"""
import json
import numpy as np
import pandas as pd
from scipy.stats import qmc
from . import params as P

PRIORS = {
    "doc_share": (0.40, 0.60, "частка ціни приватного прийому, яку отримує лікар"),
    "capture": (0.60, 1.40, "скільки нових грошей отримують мережі відносно своєї частки ринку (решту — власні кабінети лікарів)"),
    "marg_mult": (1.00, 2.00, "маржа на додатковій виручці відносно середньої операційної маржі мережі"),
    "nfz_margin": (0.00, 0.10, "маржа, яку мережа втрачає на послугах NFZ, що зникають"),
    "unknown_margin": (0.03, 0.08, "операційна маржа мережі, якщо вона не публічна"),
}


def q(a, ps=(5, 50, 95)):
    return {f"p{p}": float(np.percentile(a, p)) for p in ps}


def compute(df=None, facts=None, nfz=None, seed=2027):
    df = df if df is not None else pd.read_csv(P.ROOT / "results/runs.csv")
    facts = facts or json.loads((P.ROOT / "data/private_players_2025.json").read_text())
    nfz = nfz or json.loads((P.ROOT / "data/private_players_nfz_2025.json").read_text())["players"]
    n = len(df)
    u = qmc.LatinHypercube(d=len(PRIORS), seed=seed).random(n)
    th = {k: lo + u[:, j] * (hi - lo) for j, (k, (lo, hi, _)) in enumerate(PRIORS.items())}
    market = facts["market"]["value_bn"] * 1e3  # mln zł
    yf = {2027: df["months_active_2027"] / 12 * (1 - df["noncompliance_2027"]), 2028: 1 - df["noncompliance_2028"]}
    loss = {2027: df["net_loss_share_2027"], 2028: df["net_loss_share_2028"]}
    # supply: what doctors earn on hours moved to private, grossed up to the price patients pay
    supply = df["doctor_private_income_mln"] / th["doc_share"]
    # demand: patients who leave the longer NFZ queue for a private visit: private_switch of the NFZ services that
    # disappear (lost hours after replacement, at the NFZ hourly rate; the pay cut for the same work is not a lost
    # service), grossed up the same way; money moves only if both sides are there
    demand = df["lost_services_value_mln"] * df["private_switch"] / th["doc_share"]
    M = np.minimum(supply, demand)  # mln zł per year, steady state
    out_bind = float((demand < supply).mean())
    out = dict(meta=dict(n_runs=n, seed=seed, priors={k: list(v) for k, v in PRIORS.items()}, market_mln=market),
               market={}, players=[], demand_binds_share=None)
    for y in (2027, 2028):
        m = M * yf[y]
        out["market"][str(y)] = dict(new_private_mln=q(m), share_of_market=q(m / market))
    out["demand_binds_share"] = out_bind
    by_model = df["behaviour_model"].to_numpy()
    for p in facts["players"]:
        nfz_mln = nfz[p["id"]]["amount_2025"] / 1e6
        visits = p.get("sells_visits", True)  # laboratories do not sell doctors' hours
        share = (p["revenue_mln"] - nfz_mln) / market if visits else 0.0  # private revenue only: the 32 bn market is private
        base_m = p.get("op_margin") or p.get("net_margin")
        margin = np.full(n, base_m) if base_m else th["unknown_margin"]
        row = dict(id=p["id"], name=p["name"], revenue_mln=p["revenue_mln"], growth=p.get("growth"),
                   op_margin=p.get("op_margin"), net_margin=p.get("net_margin"), margin_used=base_m,
                   nfz_mln=round(nfz_mln, 1), nfz_share=nfz_mln / p["revenue_mln"], market_share=share,
                   sites=p.get("sites"), src=p["src"], url=p["url"], note=p.get("note"), in_forecast=visits, years={})
        base_profit = p["revenue_mln"] * (base_m or 0.055)
        for y in (2027, 2028):
            priv = M * yf[y] * share * th["capture"]
            lost = nfz_mln * loss[y]  # net_loss_share already includes the months in force and non-compliance
            dprof = priv * margin * th["marg_mult"] - lost * th["nfz_margin"]
            net_rev = priv - lost
            d = dict(priv_rev=q(priv), nfz_rev=q(-lost), net_rev=q(net_rev), d_profit=q(dprof),
                     rev_pct=q(net_rev / p["revenue_mln"]), profit_pct=q(dprof / base_profit),
                     by_model={k: dict(net_rev=q(net_rev[by_model == k]), d_profit=q(dprof[by_model == k]))
                               for k in ("A", "B", "C")})
            row["years"][str(y)] = d
        out["players"].append(row)
        # per-run 2028 values for the dashboard cross-filter (rounded, mln zł)
        row["runs_2028_profit"] = np.round(M * yf[2028] * share * th["capture"] * margin * th["marg_mult"]
                                           - nfz_mln * loss[2028] * th["nfz_margin"], 2).tolist()
        row["runs_2028_rev"] = np.round(M * yf[2028] * share * th["capture"] - nfz_mln * loss[2028], 1).tolist()
    out["runs_2028_market"] = np.round(M * yf[2028], 1).tolist()
    return out


def main():
    out = compute()
    (P.ROOT / "results/private_market.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    print("market 2028 new private, mln zł:", {k: round(v) for k, v in out["market"]["2028"]["new_private_mln"].items()})
    for r in out["players"]:
        y = r["years"]["2028"]
        print(f'{r["name"]:16s} rev {y["net_rev"]["p50"]:7.1f} ({y["net_rev"]["p5"]:.0f}..{y["net_rev"]["p95"]:.0f})  '
              f'profit {y["d_profit"]["p50"]:6.1f} ({y["d_profit"]["p5"]:.1f}..{y["d_profit"]["p95"]:.1f})  '
              f'= {100*y["profit_pct"]["p50"]:.1f} %   nfz {100*r["nfz_share"]:.1f} %   B: {y["by_model"]["B"]["d_profit"]["p50"]:.1f}  A: {y["by_model"]["A"]["d_profit"]["p50"]:.1f}')


if __name__ == "__main__":
    main()
