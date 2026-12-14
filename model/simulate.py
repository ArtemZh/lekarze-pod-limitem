"""Calibrated synthetic population of doctors + legal engine + behaviour + employer response.

One call of `run(theta, seed)` = one Monte Carlo draw: it rebuilds the population for the drawn
unknown structure, recalibrates it to the same observed marginals, applies the law and returns
aggregates. The population is synthetic: it matches published marginals, not real people.
"""
import numpy as np
from scipy import optimize, stats
from . import params as P
from .legal import Law, hours_check, pay_check, quarter_fte_check, monthly_hours_check

SPEC_NAMES = list(P.SPECIALTIES) + [P.NO_SPEC]
VOIVS = list(P.VOIV_PRACTISING)
SHORTAGE = {"Анестезіологія та інтенсивна терапія", "Неонатологія", "Невідкладна медицина", "Педіатрія", "Внутрішні хвороби"}

AGE_BANDS = [(25, 3416), (28, 22450), (33, 19994), (38, 17032), (43, 12782), (48, 11558), (53, 12508),
             (58, 15899), (63, 15073), (68, 14738 * 0.8), (73, 24180 * 0.4)]  # SRC-CRL z.3; ASS-POP-02 weights


def _spec_cfg(i):
    name = SPEC_NAMES[i]
    return P.NO_SPEC_CFG if name == P.NO_SPEC else P.SPECIALTIES[name]


def spec_weights():
    titles = P.crl_titles()
    w = []
    for name, cfg in P.SPECIALTIES.items():
        w.append(sum(titles.get(t, 0) for t in cfg["crl"]) * cfg.get("weight", 1.0))  # ASS-SPEC-01
    w = np.array(w, float)
    return w / w.sum()


def build(theta, pop_key, rng, n=P.DOCTORS_WORKING):
    pop = P.POPULATIONS[pop_key]
    eta = theta["region_density_elasticity"]
    rho = theta["rate_hours_corr"]
    S = len(P.SPECIALTIES)
    is_spec = rng.random(n) < P.SPECIALIST_SHARE
    spec = np.where(is_spec, rng.choice(S, n, p=spec_weights()), S)
    vw = np.array([P.VOIV_PRACTISING[v] for v in VOIVS], float)
    voiv = rng.choice(len(VOIVS), n, p=vw / vw.sum())
    dens = vw / np.array([P.VOIV_POP_2025[v] for v in VOIVS])
    reg = np.log(dens.mean() / dens)[voiv]              # >0 where doctors are scarce
    ages = np.array([a for a, _ in AGE_BANDS]); aw = np.array([w for _, w in AGE_BANDS], float)
    age = np.where(is_spec, rng.choice(ages[2:], n, p=aw[2:] / aw[2:].sum()),
                   rng.choice(ages[:5], n, p=aw[:5] / aw[:5].sum())) + rng.integers(-2, 3, n)

    jd = np.array(P.JOBS_DIST[:3] + [P.JOBS_DIST[3] * 0.7, P.JOBS_DIST[3] * 0.3]); jd /= jd.sum()
    J = rng.choice(np.arange(1, 6), n, p=jd)

    shift = np.array([_spec_cfg(i)["shift"] for i in range(S + 1)])[spec]
    t = stats.t.rvs(pop["df"], size=n, random_state=rng)
    t = t / np.sqrt(pop["df"] / (pop["df"] - 2))
    z_h = t
    base = pop["jobs_beta"] * np.log(J) + np.log(shift) + eta * reg
    target_mean = P.HOURS_TARGET["median_week"] * P.WEEK_TO_MONTH
    thr = 60 * P.WEEK_TO_MONTH

    def hours(mu, sg):
        return np.clip(np.exp(mu + base + sg * z_h), 40, 560)

    def mu_for(sg):  # ASS-HRS-01: Deloitte „typical week 55 h” treated as the median
        return optimize.brentq(lambda mu: np.median(hours(mu, sg)) - target_mean, 2.0, 8.0)

    def tail_gap(sg):
        return (hours(mu_for(sg), sg) > thr).mean() - P.HOURS_TARGET["p_over_60_week"]
    sg = optimize.brentq(tail_gap, 0.03, 0.9) if tail_gap(0.03) < 0 < tail_gap(0.9) else 0.3
    sol = (mu_for(sg), sg)
    H = hours(sol[0], abs(sol[1]))

    # split hours over jobs: main job dominant
    gam_u = rng.random((n, 5))
    mask = np.arange(5)[None, :] < J[:, None]

    # PRI-32: part of the secondary contracts are short (duty shifts, task contracts, 40–80 h a month); the main
    # contract keeps the rest of the person's hours. Fixed uniforms, so calibration sees the same split every time.
    ss = theta.get("short_contract_share", 0.0)
    short = (rng.random((n, 5)) < ss) & mask & (np.arange(5)[None, :] >= 1)
    short_h = 40 + 40 * rng.random((n, 5))

    def split(kappa):
        # Dirichlet(kappa) via gamma quantiles of fixed uniforms (smooth in kappa); main job sorted first
        g = stats.gamma.ppf(np.clip(gam_u, 1e-9, 1 - 1e-9), kappa) * mask
        g = -np.sort(-g, axis=1)
        h = g / g.sum(1, keepdims=True) * H[:, None]
        if ss > 0:
            h2 = np.where(short, short_h, h)
            h2[:, 0] = H - h2[:, 1:].sum(1)
            ok = h2[:, 0] >= np.max(h2[:, 1:], axis=1)          # main contract stays the largest
            h = np.where(ok[:, None], h2, h)
        return h
    hj = split(1.5)

    priv = np.array([_spec_cfg(i)["priv"] for i in range(S + 1)])[spec]
    hosp_p = np.array([_spec_cfg(i)["hosp"] for i in range(S + 1)])[spec]
    allow_p = np.array([_spec_cfg(i)["allow"] for i in range(S + 1)])[spec]
    rate_m = np.array([_spec_cfg(i)["rate"] for i in range(S + 1)])[spec]
    exempt = np.array([_spec_cfg(i)["exempt"] for i in range(S + 1)])[spec]

    u = rng.random((n, 5))
    p_nfz = np.where(np.arange(5)[None, :] == 0, 0.95, (1 - 0.7 * priv)[:, None])  # ASS-JOB-01
    nfz = (u < p_nfz) & mask
    hospital = rng.random((n, 5)) < np.where(np.arange(5)[None, :] == 0, hosp_p[:, None], (0.6 * hosp_p + 0.2)[:, None])
    b2b_main = rng.random(n) < np.where(is_spec, P.AOTMIT["b2b_share_spec"], P.AOTMIT["b2b_share_nonspec"])
    b2b = np.where(np.arange(5)[None, :] == 0, b2b_main[:, None], (rng.random((n, 5)) < 0.85))  # ASS-JOB-02
    allowance = rng.random(n) < allow_p

    # B2B hourly rate, correlated with hours by rho (unknown joint structure)
    z_r = rho * (z_h / z_h.std()) + np.sqrt(1 - rho ** 2) * rng.standard_normal(n)
    rate_base = np.log(rate_m) + eta * reg
    contract_noise = rng.normal(0, 0.10, (n, 5))
    sel = is_spec[:, None] & b2b & nfz & mask

    def contract_pay(m, s):
        r = np.exp(m + rate_base + s * z_r)[:, None] * np.exp(contract_noise)
        return r * hj
    tgt_med, tgt_tail = P.AOTMIT["contract_median"], P.AOTMIT["contract_p_over_100k"]

    def contract_pay_h(m, s, hjx):
        r = np.exp(m + rate_base + s * z_r)[:, None] * np.exp(contract_noise)
        return r * hjx

    # PRI-KAPPA: how hours are split between contracts is not observed (AOTMiT reports pay per contract,
    # not hours). It sets the typical hours per contract and therefore the implied hourly rate, so it is
    # a Monte Carlo prior, not a fitted value. Given it, rate level and spread match the AOTMiT median
    # and the share of contracts above 100k; the 10–15k bin is reported as a check only.
    kappa = float(np.exp(theta.get("log_contract_kappa", np.log(1.25))))
    hjk = split(kappa)

    def fit_m(sg):
        pay_sel = lambda m: contract_pay_h(m, sg, hjk)[sel]
        m = optimize.brentq(lambda m: np.log(np.median(pay_sel(m)) / tgt_med), 2.0, 9.0)
        return m, (pay_sel(m) > 100_000).mean() - tgt_tail

    # rate spread: root of (share of contracts > 100k − AOTMiT 1.2 %); if no root in a wide bracket the draw
    # cannot reproduce the data and is flagged infeasible (rejected in run_mc, history matching)
    lo_s, hi_s = 0.01, 1.6
    g_lo, g_hi = fit_m(lo_s)[1], fit_m(hi_s)[1]
    if g_lo < 0 < g_hi:
        sg_fit = optimize.brentq(lambda v: fit_m(v)[1], lo_s, hi_s, xtol=1e-4)
        infeasible = 0.0
    else:
        grid_s = np.linspace(lo_s, hi_s, 25)
        sg_fit = float(grid_s[np.argmin([abs(fit_m(v)[1]) for v in grid_s])])
        infeasible = 1.0
    m_fit, gap = fit_m(sg_fit)

    class res:  # keep the old interface
        x = [sg_fit]; fun = (gap / tgt_tail) ** 2
    boost, sg_r = kappa, abs(res.x[0])
    hj = split(boost)
    sr = (m_fit, sg_r)
    contract_pay = lambda m, s: contract_pay_h(m, s, hj)
    rate = np.exp(sr[0] + rate_base + abs(sr[1]) * z_r)
    pay_b2b = contract_pay(sr[0], abs(sr[1]))

    # employment contract: pay per FTE (incl. duty pay), median by group, tail calibrated to ~2 % > 50k
    med_uop = np.where(is_spec, P.AOTMIT["uop_median_fte_spec"], P.AOTMIT["uop_median_fte_nonspec"]) * rate_m ** 0.5
    w_uop = med_uop * np.exp(0.42 * rng.standard_normal(n))     # σ: ln(50k/21.1k)/2.05 (AOTMiT „lekko ponad 2 %”)
    pay = np.where(b2b, pay_b2b, 0.0)
    pay[:, 0] = np.where(b2b[:, 0], pay[:, 0], w_uop * np.minimum(1.0, hj[:, 0] / 160))
    pay = np.where(~b2b & (np.arange(5)[None, :] > 0), np.exp(np.log(rate * 0.75))[:, None] * hj, pay)
    billing = rng.choice(3, (n, 5), p=[P.AOTMIT["billing_hourly"], P.AOTMIT["billing_procedure"], 1 - P.AOTMIT["billing_hourly"] - P.AOTMIT["billing_procedure"]])
    return dict(n=n, spec=spec, voiv=voiv, age=age, J=J, H=H, hj=hj, mask=mask, nfz=nfz, hospital=hospital,
                b2b=b2b, pay=pay * mask, rate=rate, allowance=allowance, priv=priv, exempt=exempt,
                billing=billing, is_spec=is_spec, calib=dict(hours_mu=sol[0], hours_sigma=abs(sol[1]),
                rate_mu=sr[0], rate_sigma=abs(sr[1]), main_boost=boost, calib_loss=res.fun, infeasible=infeasible,
                tail_share=float((pay_b2b[sel] > 1e5).mean()),
                contract_hours_med=float(np.median(hj[sel])), rate_med=float(np.median(rate[is_spec & b2b[:, 0]])),
                p_10_15k=float(((pay_b2b[sel] > 1e4) & (pay_b2b[sel] <= 1.5e4)).mean())))


def evaluate_law(pop, law: Law, rng, theta):
    n = pop["n"]
    hj, nfz, mask = pop["hj"], pop["nfz"], pop["mask"]
    H = pop["H"]
    H_nfz = (hj * nfz).sum(1)
    counted, ex_h = hours_check(law, H, H_nfz)
    # contracts → flat arrays (NFZ only); FTE fraction: B2B = hours / FT, employment = 1.0 (ASS-LAW-02)
    pct = (pop["billing"] == 1) & pop["b2b"] & nfz & (rng.random(hj.shape) < theta["pct_of_procedure_is_percent"])
    pct_any = pct.any(1)
    # PRI-01: for contracts paid per procedure the hours behind the amount are not observed; pct_rate_ratio > 1
    # means fewer real hours for the same pay, so the per-FTE cap (hours × 8 MW / FT) binds harder
    hj_cap = np.where(pct, hj / theta.get("pct_rate_ratio", 1.0), hj)
    # subcontracting (art. 26 ust. 1a): imaging / pathology done in the subcontractor's own facility; the caps
    # bind persons employed by a provider with an NFZ contract, so these contracts are treated as outside
    sub_spec = np.isin(pop["spec"], [SPEC_NAMES.index(x) for x in P.SUBCONTRACT_SPECS])
    sub = sub_spec[:, None] & nfz & (rng.random(hj.shape) < theta.get("subcontract_outside", 0.0))
    capped = nfz & ~sub
    idx = np.nonzero(capped)
    ch = np.where(pop["b2b"][idx], hj_cap[idx], law.ft_hours * 1.0)
    allowed, ex_pay, capped_pay, allowed_pre = pay_check(law, ch, pop["pay"][idx], pop["allowance"][idx[0]], idx[0], n)
    sub_pay = (pop["pay"] * sub).sum(1)
    nfz_pay = capped_pay + sub_pay
    allowed = allowed + sub_pay; allowed_pre = allowed_pre + sub_pay
    small = np.zeros_like(nfz)
    small[:, 1:] = quarter_fte_check(law, hj[:, 1:], pop["hospital"][:, 1:] & nfz[:, 1:],
                                     pop["exempt"][:, None] | (rng.random((n, 4)) < theta["small_contract_is_duty"]))
    return dict(H_nfz=H_nfz, ex_h=ex_h, allowed=allowed, allowed_pre=allowed_pre, ex_pay=ex_pay, nfz_pay=nfz_pay,
                pct_any=pct_any, small=small, sub_any=sub.any(1))


def respond(pop, ev, theta, model_key, rng):
    m = P.BEHAVIOUR_MODELS[model_key]
    H, H_nfz = pop["H"], ev["H_nfz"]
    exposed_h = ev["ex_h"] > 0
    exposed_p = ev["ex_pay"] > 1.0
    exposed = exposed_h | exposed_p
    sev = np.clip(np.divide(ev["ex_pay"], ev["nfz_pay"], out=np.zeros_like(H), where=ev["nfz_pay"] > 0) + ev["ex_h"] / H, 0, 1.5)
    priv = pop["priv"]
    old = pop["age"] >= 65
    L = np.stack([np.zeros_like(H), m["b_r"] + m["g_r"] * priv + 0.8 * sev,
                  m["b_e"] + m["g_e"] * priv + 1.5 * sev, m["b_p"] + 2.5 * old + 0.5 * sev], 1)
    pr = np.exp(L); pr /= pr.sum(1, keepdims=True)
    choice = (rng.random(len(H))[:, None] > np.cumsum(pr, 1)).sum(1)
    # ASS-REACT-01: whether a doctor changes behaviour at all depends on how hard the law bites;
    # a small cut (1-2 % of pay) is mostly absorbed. P(consider) = 1 - exp(-sev / s_half)
    consider = rng.random(len(H)) < 1 - np.exp(-sev / theta.get("react_sev_half", 1e-9))
    choice = np.where(exposed & ~consider, 0, choice)
    # intention → action gap (Hungary 2021: far fewer acted than said they would): part of those who chose
    # to move hours or leave do not follow through and absorb the change instead
    act = rng.random(len(H)) < theta.get("intent_to_action", 1.0)
    choice = np.where((choice >= 1) & ~act, 0, choice)
    if theta.get("_no_react"):          # decomposition step: only what the law forces, no behavioural response
        choice = np.zeros_like(choice)
    choice = np.where(exposed, choice, -1)

    cut_h = np.minimum(ev["ex_h"], H_nfz)                       # comply: NFZ hours above the cap go first
    rem = H_nfz - cut_h
    paycut = np.divide(ev["ex_pay"], ev["nfz_pay"], out=np.zeros_like(H), where=ev["nfz_pay"] > 0)
    elastic = np.clip(theta["elasticity"] * paycut, -0.3, 0.5) * rem * (0.0 if theta.get("_no_react") else 1.0)
    lost_cap = np.zeros_like(H); lost_other = np.zeros_like(H); to_private = np.zeros_like(H)
    a = choice == 0
    lost_cap[a] = cut_h[a]; lost_other[a] = elastic[a]
    r = choice == 1
    mv = np.minimum(1.0, theta["realloc_move"] * priv / 0.5)
    lost_cap[r] = cut_h[r]; lost_other[r] = (mv * rem)[r]; to_private[r] = (mv * rem)[r]
    e = choice == 2
    lost_cap[e] = cut_h[e]; lost_other[e] = (theta["exitnfz_drop"] * rem)[e]; to_private[e] = (theta["exitnfz_drop"] * rem * priv)[e]
    p = choice == 3
    lost_cap[p] = cut_h[p]; lost_other[p] = rem[p]
    # quarter-FTE rule for those not otherwise exposed: part of small hospital contracts dropped
    q_h = (pop["hj"] * ev["small"]).sum(1)
    q_lost = np.where(~exposed, q_h * theta["quarter_drop"], 0.0) * (0.0 if theta.get("_no_quarter") else 1.0)

    return dict(choice=choice, exposed=exposed, exposed_h=exposed_h, exposed_p=exposed_p,
                lost_cap=lost_cap, lost_other=lost_other, q_lost=q_lost, to_private=to_private)


def private_balance(pop, ev, rs, theta):
    """Doctors can only earn in private what patients buy. Demand = patients who leave the longer NFZ queue
    (private_switch of the NFZ services that disappear, at the NFZ hourly value); supply = hours doctors want
    to move × their private rate. Hours without a buyer: unsold_return of them go back to NFZ, the rest are idle.
    One fixed-point step (the returned hours shorten the queue a little; not iterated further)."""
    R28 = theta["replacement_2028"]
    gross = rs["lost_cap"] * theta["marginal_productivity"] + rs["lost_other"] + rs["q_lost"]
    demand = (gross * (1 - R28) * pop["rate"]).sum() * theta.get("private_switch", 0.35)
    desired = rs["to_private"] * pop["rate"] * theta["private_rate_premium"]
    sold = float(min(1.0, demand / max(desired.sum(), 1e-9)))
    back = rs["to_private"] * (1 - sold) * theta.get("unsold_return", 0.0)
    rs = dict(rs, lost_other=rs["lost_other"] - back, to_private_desired=rs["to_private"],
              to_private=rs["to_private"] - back, sold_share=sold, returned_h=back,
              priv_desired=desired)
    rs["priv_income"] = desired * sold                     # what doctors actually earn in private
    return rs


def pay_after(pop, ev, rs):
    H, H_nfz = pop["H"], ev["H_nfz"]
    exposed, lost_cap, lost_other, q_lost, to_private = rs["exposed"], rs["lost_cap"], rs["lost_other"], rs["q_lost"], rs["to_private"]
    # pay after the law: the per-contract caps cut the rate for the same hours (allowed_pre), lost hours take their
    # share of that pay, and the 16-MW total cap is applied last, once (v1 subtracted the cut hours after the total
    # cap had already been applied, which counted the cut twice for doctors at the 16-MW ceiling)
    tot_cap = 16 * 4950
    H_safe = np.maximum(H_nfz, 1e-9)
    base_pay = np.where(exposed, ev["allowed_pre"], ev["nfz_pay"])
    lost_all = lost_cap + lost_other + q_lost
    keep = np.clip(1 - lost_all / H_safe, 0, 1.5)
    new_pay = np.minimum(base_pay * keep, tot_cap)
    pay_rate_only = np.minimum(base_pay, tot_cap)          # same hours, new rates and total cap
    d_rate = pay_rate_only - ev["nfz_pay"]                  # ≤ 0: pay cut for the same work
    d_hours = new_pay - pay_rate_only                       # ≤ 0: hours that left NFZ
    w = np.divide(1.0, lost_all, out=np.zeros_like(H), where=lost_all > 0)
    vanished = np.maximum(lost_other - to_private, 0)
    comp = dict(rate=d_rate, cap=d_hours * lost_cap * w, private=d_hours * to_private * w,
                vanished=d_hours * vanished * w, quarter=d_hours * q_lost * w)
    return dict(rs, d_nfz_income=new_pay - ev["nfz_pay"], comp=comp, keep=keep)


def aggregate(pop, ev, rs, theta, scale=1.0):
    spec, voiv = pop["spec"], pop["voiv"]
    S, V = len(SPEC_NAMES), len(VOIVS)
    base = ev["H_nfz"]
    gross = rs["lost_cap"] * theta["marginal_productivity"] + rs["lost_other"] + rs["q_lost"]
    shortage = np.isin(np.array(SPEC_NAMES)[spec], list(SHORTAGE))
    waiver = 0.0 if theta.get("_no_nc") else theta["waiver_share"]
    gross_2027 = gross - np.where(shortage, rs["lost_cap"] * theta["marginal_productivity"] * waiver, 0)
    tot_base = base.sum()
    out = {}
    months_2027 = theta["months_active_2027"]
    R = {2027: theta["replacement_2027"], 2028: theta["replacement_2028"],
         2029: (theta["replacement_2028"] + theta["replacement_2030"]) / 2, 2030: theta["replacement_2030"]}
    if theta.get("_no_repl"):
        R = {y: 0.0 for y in R}
    # workaround 2: part of the affected keep their contracts unchanged for a while (no loss from them)
    nc28 = theta.get("noncompliance_2028", 0.0)
    NC = {2027: theta.get("noncompliance_2027", 0.0), 2028: nc28, 2029: nc28, 2030: nc28 / 2}
    if theta.get("_no_nc"):
        NC = {y: 0.0 for y in NC}
    ex_loss = rs["lost_cap"] * theta["marginal_productivity"] + rs["lost_other"]
    for y in (2027, 2028, 2029, 2030):
        g = gross_2027 if y == 2027 else gross
        frac = months_2027 / 12 if y == 2027 else 1.0
        out[f"net_loss_share_{y}"] = float((g.sum() - NC[y] * ex_loss.sum()) * (1 - R[y]) * frac / tot_base)
    out["gross_loss_share"] = float(gross.sum() / tot_base)
    out["net_loss_fte_2028"] = float(out["net_loss_share_2028"] * tot_base * scale / (2008 / 12))
    out["gross_loss_fte"] = float(gross.sum() * scale / (2008 / 12))

    ex = rs["exposed"]
    out["n_exposed"] = float(ex.sum() * scale)
    out["n_exposed_hours"] = float(rs["exposed_h"].sum() * scale)
    out["n_exposed_pay"] = float(rs["exposed_p"].sum() * scale)
    out["n_both"] = float((rs["exposed_h"] & rs["exposed_p"]).sum() * scale)
    out["n_pct"] = float(ev["pct_any"].sum() * scale)
    out["n_small"] = float(ev["small"].any(1).sum() * scale)
    out["n_small_only"] = float((ev["small"].any(1) & ~ex).sum() * scale)
    out["n_definite"] = float(((ev["ex_h"] > 0.1 * 2008 / 12) | (ev["ex_pay"] > 0.1 * np.maximum(ev["nfz_pay"], 1))).sum() * scale)
    out["share_exposed"] = float(ex.mean())
    for k, lab in enumerate(["absorb", "realloc", "exit_nfz", "exit_prof"]):
        out[f"react_{lab}"] = float((rs["choice"] == k).sum() * scale)
    out["persons_over_100k_nfz"] = float((ev["nfz_pay"] > 100_000).sum() * scale)
    # exposure among people with moderate NFZ earnings (the public debate spoke of contracts above 100k)
    out["n_exposed_under_100k"] = float((ex & (ev["nfz_pay"] <= 100_000)).sum() * scale)
    out["n_exposed_under_79k"] = float((ex & (ev["nfz_pay"] <= 79_200)).sum() * scale)
    out["n_hours_only"] = float((rs["exposed_h"] & ~rs["exposed_p"]).sum() * scale)
    out["n_pay_only"] = float((rs["exposed_p"] & ~rs["exposed_h"]).sum() * scale)
    # ASTRA 4 §2: among those under 79 200 zł from the NFZ, who really exceeds a pay cap. Below 16 MW the total cap
    # cannot bind, so any pay excess here is the per-contract cap (8 MW per FTE, 12 MW with an allowance)
    u79 = ex & (ev["nfz_pay"] <= 79_200)
    out["n_u79_pay"] = float((u79 & rs["exposed_p"]).sum() * scale)
    out["n_u79_hours_only"] = float((u79 & rs["exposed_h"] & ~rs["exposed_p"]).sum() * scale)
    out["n_u79_pay_allow"] = float((u79 & rs["exposed_p"] & pop["allowance"]).sum() * scale)
    # LAW-01 read month by month (sensitivity, does not change the main result)
    hm = pop["H"] if theta["hours_scope_all"] else ev["H_nfz"]
    mo, mx = monthly_hours_check(Law(), hm)
    out["n_over_hours_monthly"] = float((mo > 0).sum() * scale)
    out["person_months_over"] = float(mo.sum() * scale)
    out["excess_hours_monthly_year"] = float(mx.sum() * scale)
    out["excess_hours_yearly_year"] = float(ev["ex_h"].sum() * 12 * scale)
    # denominators: NFZ hours before the law
    out["base_nfz_hours_week_per_doc"] = float(base.mean() / P.WEEK_TO_MONTH)
    out["base_nfz_fte"] = float(tot_base * scale / (2008 / 12))
    out["persons_over_79k_nfz"] = float((ev["nfz_pay"] > 79_200).sum() * scale)
    out["share_over_336h"] = float((pop["H"] > 2 * 2008 / 12).mean())
    # money, per year, mln zł (steady state, before replacement)
    out["doctor_nfz_income_mln"] = float(rs["d_nfz_income"].sum() * scale * 12 / 1e6)
    out["doctor_private_income_mln"] = float(rs["priv_income"].sum() * scale * 12 / 1e6)          # sold (patients pay)
    out["doctor_private_desired_mln"] = float(rs["priv_desired"].sum() * scale * 12 / 1e6)        # what doctors would like to sell
    out["private_sold_share"] = float(rs["sold_share"])
    out["returned_fte"] = float(rs["returned_h"].sum() * scale / (2008 / 12))
    for k, v in rs["comp"].items():
        out[f"loss_{k}_mln"] = float(v.sum() * scale * 12 / 1e6)
    out["nfz_pay_total_mln"] = float(ev["nfz_pay"].sum() * scale * 12 / 1e6)
    out["loss_components_residual_mln"] = float(out["doctor_nfz_income_mln"] - sum(out[f"loss_{k}_mln"] for k in rs["comp"]))
    lossm = -rs["d_nfz_income"][ex]
    sharem = lossm / np.maximum(ev["nfz_pay"][ex], 1)
    out["loss_per_exposed_month_p50"] = float(np.median(lossm)) if ex.any() else 0.0
    out["loss_per_exposed_month_mean"] = float(lossm.mean()) if ex.any() else 0.0
    for qq in (25, 50, 75):
        out[f"loss_share_exposed_p{qq}"] = float(np.percentile(sharem, qq)) if ex.any() else 0.0
    ab = ex & (rs["choice"] == 0)
    out["loss_share_absorb_p50"] = float(np.median(-rs["d_nfz_income"][ab] / np.maximum(ev["nfz_pay"][ab], 1))) if ab.any() else 0.0
    out["share_exposed_loss_lt5"] = float((sharem < 0.05).mean()) if ex.any() else 0.0
    out["share_exposed_loss_gt30"] = float((sharem > 0.30).mean()) if ex.any() else 0.0
    # value of NFZ services that disappear (lost hours after providers' replacement, valued at the doctor's NFZ hourly
    # rate; steady state, before non-compliance); the pay cut for the same work is not a lost service
    out["lost_services_value_mln"] = float((gross * (1 - R[2028]) * pop["rate"]).sum() * scale * 12 / 1e6)
    repl_cost = gross.sum() * (1 - 0) * theta["replacement_2028"] * (8 * 4950 / (2008 / 12))
    out["provider_cost_mln_2028"] = float((rs["d_nfz_income"].sum() + repl_cost) * scale * 12 / 1e6)
    # by specialty and region (2028 net)
    loss28 = (gross - NC[2028] * ex_loss) * (1 - R[2028])
    out["spec_loss_share"] = (np.bincount(spec, loss28, S) / np.maximum(np.bincount(spec, base, S), 1)).tolist()
    out["spec_exposed_share"] = (np.bincount(spec, ex, S) / np.maximum(np.bincount(spec, minlength=S), 1)).tolist()
    out["spec_hours_share"] = (np.bincount(spec, rs["exposed_h"], S) / np.maximum(np.bincount(spec, minlength=S), 1)).tolist()
    out["spec_pay_share"] = (np.bincount(spec, rs["exposed_p"], S) / np.maximum(np.bincount(spec, minlength=S), 1)).tolist()
    out["spec_pct_share"] = (np.bincount(spec, ev["pct_any"], S) / np.maximum(np.bincount(spec, minlength=S), 1)).tolist()
    out["spec_n"] = (np.bincount(spec, minlength=S) * scale).tolist()
    out["spec_agents"] = np.bincount(spec, minlength=S).tolist()
    # NFZ hours per doctor per year by specialty, before the law (dashboard 06·2)
    out["spec_nfz_hours_year"] = (12 * np.bincount(spec, base, S) / np.maximum(np.bincount(spec, minlength=S), 1)).tolist()
    out["voiv_loss_share"] = (np.bincount(voiv, loss28, V) / np.maximum(np.bincount(voiv, base, V), 1)).tolist()
    # ---- patients: lost capacity -> longer queues -> oncology risk -> cost (upper bound, no queue rebalancing)
    pi = theta.get("private_switch", 0.35)
    def wait_add(s27, s28):  # months of extra waiting accumulated by the end of 2028
        return (1 - pi) * 12 * (s27 / (1 - s27) + s28 / (1 - s28))
    s27, s28 = out["net_loss_share_2027"], out["net_loss_share_2028"]
    wm = wait_add(s27, s28)
    out["wait_added_months_2028"] = float(wm)
    out["wait_added_share"] = float(wm / P.BASE_WAIT_MONTHS)
    vs = np.array(out["voiv_loss_share"])
    out["voiv_wait_added"] = [float(wait_add(s27 * v / max(s28, 1e-9), v)) for v in vs]
    # oncology. Main path (v2): the delay comes from diagnostics (DiLO: imaging + histopathology). The bottleneck
    # is the larger 2028 loss of radiology or pathology hours; the statutory 7-week diagnostic path stretches as
    # 1 / (1 − loss). Structural alternative (v1): a share of the general specialist queue reaches cancer patients.
    sl = np.array(out["spec_loss_share"])
    s_b = float(max(sl[SPEC_NAMES.index(x)] for x in P.SUBCONTRACT_SPECS))
    out["diag_bottleneck_loss"] = s_b
    dw = P.DILO_DIAG_WEEKS * s_b / (1 - s_b) * theta.get("dilo_transmit", 0.75)
    dw_alt = wm * 52 / 12 * theta.get("onco_transmit", 0.25)
    s0 = theta.get("onco_curative_surv", 0.70)
    cs = theta.get("onco_curative_share", 0.55)
    def deaths(d):  # proportional hazards, only patients on curative/adjuvant treatment (BMJ scope)
        hr = theta.get("onco_hr4", 1.05) ** (d / 4)
        return float(P.CANCER_CASES * cs * (s0 - s0 ** hr))
    risk = theta.get("onco_hr4", 1.05) ** (dw / 4) - 1
    out["onco_delay_weeks"] = float(dw)
    out["onco_delay_weeks_alt"] = float(dw_alt)
    out["onco_excess_deaths"] = deaths(dw)
    out["onco_excess_deaths_alt"] = deaths(dw_alt)
    out["onco_extra_cost_mln"] = float(P.ONCO_SPEND * cs * risk * theta.get("cost_risk_elasticity", 1.0) / 1e6)
    sv = spec * V + voiv
    out["sv_loss_share"] = (np.bincount(sv, loss28, S * V) / np.maximum(np.bincount(sv, base, S * V), 1)).tolist()
    return out


def run(theta, seed, n=None):
    rng = np.random.default_rng(seed)
    n = n or P.DOCTORS_WORKING
    pop = build(theta, theta["population"], rng, n)
    law = Law(hours_scope_all=theta["hours_scope_all"])
    ev_seed = seed * 7 + 1
    ev0 = evaluate_law(pop, law, np.random.default_rng(ev_seed), theta)          # as written, before workarounds
    exp0 = (ev0["ex_h"] > 0) | (ev0["ex_pay"] > 1.0)
    # workaround 1: provider grants an allowance / managerial pay to part of the pay-capped (art. 132ab ust. 4, 8)
    extra = (ev0["ex_pay"] > 1.0) & ~pop["allowance"] & (rng.random(n) < theta.get("allowance_uptake", 0.0))
    pop = dict(pop, allowance=pop["allowance"] | extra)
    ev = evaluate_law(pop, law, np.random.default_rng(ev_seed), theta)
    rs = respond(pop, ev, theta, theta["behaviour_model"], rng)
    rs = private_balance(pop, ev, rs, theta)
    rs = pay_after(pop, ev, rs)
    out = aggregate(pop, ev, rs, theta, scale=P.DOCTORS_WORKING / n)
    sc = P.DOCTORS_WORKING / n
    out["n_exposed_nominal"] = float(exp0.sum() * sc)
    out["n_avoid_allowance"] = out["n_exposed_nominal"] - out["n_exposed"]
    out["n_noncompliant_2028"] = out["n_exposed"] * theta.get("noncompliance_2028", 0.0)
    out["n_changing_2028"] = out["n_exposed"] - out["n_noncompliant_2028"]
    out["calib"] = pop["calib"]
    return out, pop, ev, rs
