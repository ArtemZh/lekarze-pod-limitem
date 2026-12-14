"""Paired experiments for the ASTRA 3 review (v3.0). Same draws and seeds as run_mc; only runs accepted by the
calibration check (as in run_mc) are kept, and that check is taken from the full model of each draw.

1. steps   — from no reform to the full model, one mechanism added at a time (gross and net hours lost, 2028)
2. oat     — each mechanism switched off alone, relative to the full model (paired differences)
3. matrix  — intention–action gap (PRI-29) × replacement 2028 (PRI-06), separately for the two readings of the hours cap
4. noise   — fixed parameters, different seeds: how much of the spread is simulation noise
5. structure — old contract structure (no short contracts, PRI-32 = 0) vs new, on the same draws

Run: .venv/bin/python -m model.experiments [N_DRAWS] [N_AGENTS]  → results/experiments.json
"""
import json, sys, time
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from . import params as P, simulate as S
from .run_mc import draws, TAIL_TOL

OUT = P.ROOT / "results"
KEYS = ("net_loss_share_2028", "gross_loss_share", "n_exposed", "n_exposed_hours", "n_exposed_pay", "n_exposed_under_100k")

STEPS = [  # cumulative, from forced cuts only to the full model
    ("forced", dict(_no_react=True, _no_quarter=True, _no_nc=True, _no_repl=True, unsold_return=0.0)),
    ("quarter", dict(_no_react=True, _no_nc=True, _no_repl=True, unsold_return=0.0)),
    ("react", dict(_no_nc=True, _no_repl=True, unsold_return=0.0)),
    ("demand", dict(_no_nc=True, _no_repl=True)),
    ("noncompl", dict(_no_repl=True)),
    ("full", dict()),
]
OAT = [  # one mechanism off, everything else as drawn
    ("intent", dict(intent_to_action=1.0)),
    ("sev", dict(react_sev_half=1e-9)),
    ("unsold", dict(unsold_return=0.0)),
    ("repl", dict(_no_repl=True)),
    ("nc", dict(_no_nc=True)),
    ("allow", dict(allowance_uptake=0.0)),
    ("subcontract", dict(subcontract_outside=0.0)),
    ("pct", dict(pct_rate_ratio=1.0)),
    ("short", dict(short_contract_share=0.0)),
]
GRID_I = [0.3, 0.55, 0.8, 1.0]
GRID_R = [0.1, 0.25, 0.4, 0.5]


def _run(th, n, ov):
    o = S.run(dict(th, **ov), th["seed"], n=n)[0]
    c = o["calib"]
    return {k: o[k] for k in KEYS} | dict(ok=bool(not c["infeasible"] and abs(c["tail_share"] / P.AOTMIT["contract_p_over_100k"] - 1) <= TAIL_TOL),
                                          p_10_15k=c["p_10_15k"])


def one(args):
    th, n = args
    r = {name: _run(th, n, ov) for name, ov in STEPS + OAT}
    return r


def one_grid(args):
    th, n = args
    return [[_run(th, n, dict(intent_to_action=i, replacement_2028=rp))["net_loss_share_2028"] for rp in GRID_R] for i in GRID_I]


def one_seed(args):
    th, n, seed = args
    o = S.run(th, seed, n=n)[0]
    return {k: o[k] for k in KEYS}


def q(a):
    a = np.asarray(a, float)
    return dict(p5=float(np.percentile(a, 5)), p50=float(np.median(a)), p95=float(np.percentile(a, 95)))


def main(n_draws=450, n_agents=30000, n_grid=150, n_seeds=40):
    t0 = time.time()
    th = draws(n_draws)
    with ProcessPoolExecutor() as ex:
        rows = list(ex.map(one, [(t, n_agents) for t in th], chunksize=4))
        keep = [i for i, r in enumerate(rows) if r["full"]["ok"]]
        grid = list(ex.map(one_grid, [(th[i], n_agents) for i in keep[:n_grid]], chunksize=2))
        # noise: parameters at the middle of every range, structure 2, model B, both readings
        mid = {k: (v[0] + v[1]) / 2 for k, v in P.PRIORS.items()}
        mids = [dict(mid, population="mid", behaviour_model="B", hours_scope_all=h, seed=0) for h in (True, False)]
        noise = {str(h["hours_scope_all"]): list(ex.map(one_seed, [(h, 60000, 50_000 + s) for s in range(n_seeds)])) for h in mids}
    R = [rows[i] for i in keep]
    out = dict(meta=dict(n_draws=n_draws, n_kept=len(R), n_agents=n_agents, n_grid=len(grid), n_seeds=n_seeds,
                         seconds=round(time.time() - t0), steps=[s for s, _ in STEPS], oat=[s for s, _ in OAT],
                         grid_intent=GRID_I, grid_repl=GRID_R))
    out["steps"] = {s: {k: q([r[s][k] for r in R]) for k in ("gross_loss_share", "net_loss_share_2028")} for s, _ in STEPS}
    full = np.array([r["full"]["net_loss_share_2028"] for r in R])
    out["oat"] = {}
    for s, _ in OAT:
        v = np.array([r[s]["net_loss_share_2028"] for r in R])
        out["oat"][s] = dict(level=q(v), diff=q(v - full))
    out["full"] = q(full)
    # structure: old (no short contracts) vs new, same draws
    old = R; out["structure"] = {k: dict(old=q([r["short"][k] for r in old]), new=q([r["full"][k] for r in old]),
                                         diff=q([r["full"][k] - r["short"][k] for r in old])) for k in KEYS}
    out["structure"]["p_10_15k"] = dict(old=q([r["short"]["p_10_15k"] for r in old]), new=q([r["full"]["p_10_15k"] for r in old]))
    sc = np.array([th[i]["short_contract_share"] for i in keep]); pk = np.array([r["full"]["p_10_15k"] for r in R])
    out["structure"]["p_10_15k_by_short"] = [dict(lo=float(a), hi=float(b), p50=float(np.median(pk[(sc >= a) & (sc < b)])) if ((sc >= a) & (sc < b)).any() else None)
                                             for a, b in ((0, .1), (.1, .2), (.2, .3), (.3, .41))]
    G = np.array(grid); hs = np.array([th[i]["hours_scope_all"] for i in keep[:n_grid]])
    out["matrix"] = {str(h): np.median(G[hs == h], 0).tolist() for h in (True, False)}
    out["matrix_n"] = {str(h): int((hs == h).sum()) for h in (True, False)}
    out["noise"] = {h: {k: dict(mean=float(np.mean([x[k] for x in v])), sd=float(np.std([x[k] for x in v], ddof=1))) for k in KEYS} for h, v in noise.items()}
    json.dump(out, open(OUT / "experiments.json", "w"), indent=1)
    print("done", out["meta"]["seconds"], "s; kept", len(R))
    for s, _ in STEPS: print(s, round(out["steps"][s]["net_loss_share_2028"]["p50"], 4), round(out["steps"][s]["gross_loss_share"]["p50"], 4))
    for s, _ in OAT: print("off", s, round(out["oat"][s]["level"]["p50"], 4), round(out["oat"][s]["diff"]["p50"], 4))


if __name__ == "__main__":
    a = [int(x) for x in sys.argv[1:]]
    main(*a)
