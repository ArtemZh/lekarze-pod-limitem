"""Monte Carlo over unknowns + structural alternatives. Writes results/mc.json and results/runs.csv.

Usage: .venv/bin/python -m model.run_mc [N_RUNS] [N_AGENTS]
"""
import hashlib, json, subprocess, sys, time, warnings
from multiprocessing import Pool
from pathlib import Path
import numpy as np
import pandas as pd
from scipy import stats
from scipy.stats import qmc
from . import params as P, simulate as S

warnings.filterwarnings("ignore")
ROOT = P.ROOT
OUT = ROOT / "results"
SCALARS = ["net_loss_share_2027", "net_loss_share_2028", "net_loss_share_2029", "net_loss_share_2030",
           "gross_loss_share", "gross_loss_fte", "net_loss_fte_2028", "n_exposed", "n_exposed_hours",
           "n_exposed_pay", "n_both", "n_pct", "n_small", "n_small_only", "n_definite", "react_absorb", "react_realloc",
           "react_exit_nfz", "react_exit_prof", "persons_over_100k_nfz", "persons_over_79k_nfz",
           "share_over_336h", "doctor_nfz_income_mln", "doctor_private_income_mln", "lost_services_value_mln", "provider_cost_mln_2028",
           "n_exposed_nominal", "n_avoid_allowance", "n_noncompliant_2028", "wait_added_months_2028", "wait_added_share",
           "onco_delay_weeks", "onco_excess_deaths", "onco_extra_cost_mln", "n_changing_2028",
           "onco_delay_weeks_alt", "onco_excess_deaths_alt", "diag_bottleneck_loss",
           "doctor_private_desired_mln", "private_sold_share", "returned_fte", "loss_rate_mln", "loss_cap_mln",
           "loss_private_mln", "loss_vanished_mln", "loss_quarter_mln", "nfz_pay_total_mln", "loss_per_exposed_month_p50",
           "loss_per_exposed_month_mean", "loss_share_exposed_p25", "loss_share_exposed_p50", "loss_share_exposed_p75",
           "loss_share_absorb_p50", "share_exposed_loss_lt5", "share_exposed_loss_gt30",
           "n_exposed_under_100k", "n_exposed_under_79k", "n_hours_only", "n_pay_only", "n_over_hours_monthly",
           "person_months_over", "excess_hours_monthly_year", "excess_hours_yearly_year", "base_nfz_hours_week_per_doc",
           "base_nfz_fte", "loss_components_residual_mln", "n_u79_pay", "n_u79_hours_only", "n_u79_pay_allow"]
BY_KEYS = ["net_loss_share_2028", "n_exposed", "net_loss_fte_2028", "doctor_nfz_income_mln", "doctor_private_income_mln",
           "wait_added_months_2028", "onco_excess_deaths", "react_realloc", "react_exit_nfz", "react_exit_prof"]
TAIL_TOL = 0.10   # history matching: reject draws whose share of contracts > 100k misses AOTMiT by more than 10 %


def draws(n, seed=2026):
    keys = list(P.PRIORS)
    u = qmc.LatinHypercube(d=len(keys), seed=seed).random(n)
    rng = np.random.default_rng(seed)
    out = []
    for i in range(n):
        th = {k: P.PRIORS[k][0] + u[i, j] * (P.PRIORS[k][1] - P.PRIORS[k][0]) for j, k in enumerate(keys)}
        th["population"] = ["low", "mid", "high"][i % 3]
        th["behaviour_model"] = ["A", "B", "C"][(i // 3) % 3]
        th["hours_scope_all"] = bool(rng.random() < 0.5)   # LAW-01a: legal uncertainty, 50/50
        th["seed"] = 10_000 + i
        out.append(th)
    return out


def one(args):
    th, n_agents = args
    out, pop, ev, rs = S.run(th, th["seed"], n=n_agents)
    return th, out


def prcc(X, y):
    Xr = np.column_stack([stats.rankdata(c) for c in X.T]); yr = stats.rankdata(y)
    res = []
    for j in range(X.shape[1]):
        o = np.delete(Xr, j, 1); A = np.column_stack([np.ones(len(yr)), o])
        rx = Xr[:, j] - A @ np.linalg.lstsq(A, Xr[:, j], rcond=None)[0]
        ry = yr - A @ np.linalg.lstsq(A, yr, rcond=None)[0]
        res.append(float(np.corrcoef(rx, ry)[0, 1]))
    return res


def surrogate_sobol(df, cols, y, cats):
    """First-order Sobol indices on a quadratic emulator fitted to MC runs (emulator R² reported)."""
    from SALib.sample import saltelli
    from SALib.analyze import sobol
    Xc = df[cols].to_numpy(); D = pd.get_dummies(df[cats].astype(str), drop_first=True).to_numpy(float)
    lo, hi = Xc.min(0), Xc.max(0); Z = (Xc - lo) / (hi - lo)

    def feats(Z, D):
        q = [Z, Z ** 2] + [Z[:, [i]] * Z[:, [j]] for i in range(Z.shape[1]) for j in range(i + 1, Z.shape[1])]
        return np.column_stack([np.ones(len(Z))] + q + [D] + [D * Z[:, [i]] for i in range(Z.shape[1])])
    F = feats(Z, D); beta = np.linalg.lstsq(F, df[y].to_numpy(), rcond=None)[0]
    r2 = 1 - np.var(df[y] - F @ beta) / np.var(df[y])
    # categorical factors as uniform [0,1) mapped to levels
    levels = [sorted(df[c].astype(str).unique()) for c in cats]
    prob = dict(num_vars=len(cols) + len(cats), names=cols + cats, bounds=[[0, 1]] * (len(cols) + len(cats)))
    U = saltelli.sample(prob, 1024, calc_second_order=False)
    Zs = U[:, :len(cols)]
    Ds = []
    for k, c in enumerate(cats):
        lv = np.array(levels[k])[np.minimum((U[:, len(cols) + k] * len(levels[k])).astype(int), len(levels[k]) - 1)]
        Ds.append(pd.get_dummies(pd.Categorical(lv, categories=levels[k]), drop_first=True).to_numpy(float))
    Ys = feats(Zs, np.column_stack(Ds)) @ beta
    Si = sobol.analyze(prob, Ys, calc_second_order=False)
    return dict(r2=float(r2), names=cols + cats, S1=[float(v) for v in Si["S1"]], ST=[float(v) for v in Si["ST"]])


def q(a, ps=(5, 25, 50, 75, 95)):
    return {f"p{p}": float(np.percentile(a, p)) for p in ps}


def one_flat(args):
    th, n_agents = args
    th = dict(th, region_density_elasticity=0.0)
    out, pop, ev, rs = S.run(th, th["seed"], n=n_agents)
    return out["voiv_loss_share"], out["net_loss_share_2028"]


def rejections_report(res, keep):
    """Where the rejected draws sit (poprawka8 §3, ASTRA 4 §5): parameter quantiles before and after the filter,
    rejection share by thirds of each range, and the 18 structural combinations before and after."""
    kept = {id(th) for th, _ in keep}
    T = pd.DataFrame([dict(th, kept=id(th) in kept, tail=out["calib"]["tail_share"], infeasible=out["calib"]["infeasible"])
                      for th, out in res])
    rep = dict(n_all=len(T), n_kept=int(T.kept.sum()), n_infeasible=int(T.infeasible.sum()), params={}, combos=[])
    for k in P.PRIORS:
        lo, hi = P.PRIORS[k][:2]; t = (T[k] - lo) / (hi - lo)
        thirds = [float(1 - T.kept[(t >= a) & (t < b)].mean()) for a, b in ((0, 1 / 3), (1 / 3, 2 / 3), (2 / 3, 1.01))]
        rep["params"][k] = dict(all=q(T[k], (5, 50, 95)), kept=q(T[k][T.kept], (5, 50, 95)), rejected_by_third=thirds,
                                spread=max(thirds) - min(thirds))
    for (p, b, h), g in T.groupby(["population", "behaviour_model", "hours_scope_all"]):
        rep["combos"].append(dict(population=p, behaviour=b, scope_all=bool(h), n_all=len(g), n_kept=int(g.kept.sum())))
    rep["tail_low"] = int(((T["tail"] / P.AOTMIT["contract_p_over_100k"]) < 1 - TAIL_TOL).sum())
    rep["tail_high"] = int(((T["tail"] / P.AOTMIT["contract_p_over_100k"]) > 1 + TAIL_TOL).sum())
    OUT.mkdir(exist_ok=True)
    json.dump(rep, open(OUT / "rejections.json", "w"), indent=1)


def main(n_runs=2000, n_agents=60000, n_flat=400):
    t0 = time.time()
    ths = draws(n_runs)
    with Pool(8) as pool:
        res = pool.map(one, [(th, n_agents) for th in ths], chunksize=4)
        # paired set: same draws and seeds, regional assumption switched off (PRI region_density_elasticity = 0)
        flat = pool.map(one_flat, [(th, n_agents) for th in ths[:n_flat]], chunksize=4)
    n_all = len(res)
    keep = [(th, out) for th, out in res
            if not out["calib"]["infeasible"] and abs(out["calib"]["tail_share"] / P.AOTMIT["contract_p_over_100k"] - 1) <= TAIL_TOL]
    rejected = 1 - len(keep) / n_all
    rejections_report(res, keep)
    res = keep
    rows, spec, voiv, sv, vwait = [], [], [], [], []
    for th, out in res:
        r = {k: th[k] for k in th}
        r.update({k: out[k] for k in SCALARS}); r.update({f"calib_{k}": float(v) for k, v in out["calib"].items()})
        rows.append(r); spec.append(out["spec_loss_share"]); voiv.append(out["voiv_loss_share"]); sv.append(out["sv_loss_share"]); vwait.append(out["voiv_wait_added"])
        r["_spec_exposed"] = out["spec_exposed_share"]; r["_spec_hours"] = out["spec_hours_share"]
        r["_spec_pay"] = out["spec_pay_share"]; r["_spec_pct"] = out["spec_pct_share"]; r["_spec_n"] = out["spec_n"]; r["_spec_hy"] = out["spec_nfz_hours_year"]
        r["_spec_agents"] = out["spec_agents"]
    df = pd.DataFrame(rows)
    OUT.mkdir(exist_ok=True)
    df.drop(columns=[c for c in df if c.startswith("_")]).to_csv(OUT / "runs.csv", index=False)
    spec = np.array(spec); voiv = np.array(voiv); sv = np.array(sv); vwait = np.array(vwait)
    # v1 rows for the comparison table (frozen forecast, section 09)
    cont = list(P.PRIORS)
    summary = {k: q(df[k]) for k in SCALARS}
    by = {}
    for g in ("population", "behaviour_model", "hours_scope_all"):
        by[g] = {str(lv): {k: q(sub[k], (5, 50, 95)) for k in BY_KEYS} for lv, sub in df.groupby(g)}
    # subcontracting: radiology / pathology loss with low vs high share of subcontracted contracts
    sub_lo = df["subcontract_outside"] < 0.1; sub_hi = df["subcontract_outside"] > 0.4
    subc = {}
    for nm in P.SUBCONTRACT_SPECS:
        i = S.SPEC_NAMES.index(nm)
        subc[nm] = dict(low=q(spec[sub_lo.to_numpy(), i], (5, 50, 95)), high=q(spec[sub_hi.to_numpy(), i], (5, 50, 95)))
    subc["onco_excess_deaths"] = dict(low=q(df.loc[sub_lo, "onco_excess_deaths"], (5, 50, 95)),
                                      high=q(df.loc[sub_hi, "onco_excess_deaths"], (5, 50, 95)))
    fv = np.array([f[0] for f in flat])
    voiv_flat = [dict(name=v, loss=q(fv[:, j], (5, 50, 95))) for j, v in enumerate(S.VOIVS)]
    conv = {}
    for m in (100, 250, 500, 1000, 1500, len(df)):
        if m <= len(df):
            conv[m] = q(df["net_loss_share_2028"].iloc[:m], (5, 50, 95))
    sens = {}
    for y in ("net_loss_share_2028", "n_exposed", "net_loss_fte_2028", "onco_excess_deaths"):
        sens[y] = dict(prcc=dict(zip(cont, prcc(df[cont].to_numpy(), df[y].to_numpy()))),
                       sobol=surrogate_sobol(df, cont, y, ["population", "behaviour_model", "hours_scope_all"]))
    stack = lambda key: np.array(df[key].tolist())
    spec_tbl = []
    for i, name in enumerate(S.SPEC_NAMES):
        spec_tbl.append(dict(name=name, n=float(np.median(stack("_spec_n")[:, i])), agents=float(np.median(stack("_spec_agents")[:, i])),
                             loss=q(spec[:, i], (5, 50, 95)), exposed=q(stack("_spec_exposed")[:, i], (5, 50, 95)),
                             hours=float(np.median(stack("_spec_hours")[:, i])), pay=float(np.median(stack("_spec_pay")[:, i])),
                             pct=float(np.median(stack("_spec_pct")[:, i])),
                             nfz_hours_year=q(stack("_spec_hy")[:, i], (5, 50, 95)),
                             priv=(P.NO_SPEC_CFG if name == P.NO_SPEC else P.SPECIALTIES[name])["priv"],
                             exempt=bool((P.NO_SPEC_CFG if name == P.NO_SPEC else P.SPECIALTIES[name])["exempt"]),
                             shortage=name in S.SHORTAGE))
    rank = np.argsort(-spec, axis=1)[:, :3]
    for i, row in enumerate(spec_tbl):
        row["p_top3"] = float((rank == i).any(1).mean())
    pop_per_doc = {v: P.VOIV_POP_2025[v] / P.VOIV_PRACTISING[v] for v in S.VOIVS}
    voiv_tbl = [dict(name=v, docs=P.VOIV_PRACTISING[v], pop=P.VOIV_POP_2025[v], pop_per_doc=pop_per_doc[v],
                     loss=q(voiv[:, j], (5, 50, 95)), wait=q(vwait[:, j], (5, 50, 95))) for j, v in enumerate(S.VOIVS)]
    sv_med = np.median(sv, 0).reshape(len(S.SPEC_NAMES), len(S.VOIVS)).tolist()
    # validation (prediction-type checks against data NOT used in calibration)
    val = dict(
        persons_over_100k=dict(model=q(df["persons_over_100k_nfz"], (5, 50, 95)),
                               ref="AOTMiT (голова агенції): 5–10 % = 2,8–5,6 тис. за сумою договорів; 450–500 у перерахунку на етат; НРЛ (X.2024): 200–250; НІЛ (V.2026): ≈ 600", grade="D"),
        survey_intent=dict(model={k: q(df[f"react_{k}"] / df["n_exposed"], (5, 50, 95)) for k in ("absorb", "realloc", "exit_nfz", "exit_prof")},
                           ref="NIL CAP 11.2025, n=631: скоротити години 45 %, у приватне 38 %, піти з публічного 22 %, без змін 23 %", grade="C"),
    )
    git = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip() or "no-git"
    data_hash = hashlib.sha256(b"".join(p.read_bytes() for p in sorted((ROOT / "data").glob("*.json")))).hexdigest()[:12]
    meta = dict(version="v3.0", n_runs_drawn=n_all, rejected_share=rejected, tail_tol=TAIL_TOL, n_flat=len(flat),
                n_runs=len(df), n_agents=n_agents, scale=P.DOCTORS_WORKING / n_agents, seed=2026, git=git,
                data_hash=data_hash, seconds=round(time.time() - t0), date="2026-12-14",
                calib_loss=q(df["calib_calib_loss"], (5, 50, 95)), priors={k: list(v) for k, v in P.PRIORS.items()},
                behaviour={k: v["label"] for k, v in P.BEHAVIOUR_MODELS.items()},
                populations={k: v["label"] for k, v in P.POPULATIONS.items()})
    # per-run breakdown for the standalone dashboard (cross-filtering specialties and voivodeships)
    json.dump(dict(spec_names=list(S.SPEC_NAMES), voivs=list(S.VOIVS),
                   spec_loss=np.round(spec, 5).tolist(), voiv_loss=np.round(voiv, 5).tolist(), voiv_wait=np.round(vwait, 4).tolist(),
                   spec_exposed=np.round(stack("_spec_exposed"), 4).tolist()),
              open(OUT / "runs_breakdown.json", "w"), separators=(",", ":"))
    json.dump(dict(meta=meta, summary=summary, by=by, subcontract=subc, voiv_flat=voiv_flat, convergence=conv, sensitivity=sens, spec=spec_tbl,
                   voiv=voiv_tbl, sv=sv_med, validation=val), open(OUT / "mc.json", "w"), ensure_ascii=False, indent=1)
    print("done", meta["seconds"], "s")


if __name__ == "__main__":
    a = sys.argv[1:]
    main(int(a[0]) if a else 2000, int(a[1]) if len(a) > 1 else 60000)
