"""Nurses and midwives: exposure to the hours cap only (pay caps are out of reach at their rates).

Data: GUS 2024 (A): nurses 219 881, midwives 28 828 working with patients.
NIPiP / MedMedia Consulting, survey I.2023 (C): ≥ 50 h/week — 26.3 %, ≥ 60 h/week — 10.2 % of nurses (chart 13).
Tail above 77 h/week is unobserved → two tail shapes (lognormal, log-t df=4), ASS-NUR-01 (E).
"""
import json
import numpy as np
from scipy import stats, optimize

N = dict(nurses=219_881, midwives=28_828)
CAP_WEEK = 2 * 2008 / 12 / (52 / 12)   # 77.2 h/week


def tail_share(df):
    """Fit location and scale on the log scale to both survey points (>=50 h: 26.3 %, >=60 h: 10.2 %),
    then read the share above the two-FTE cap. df=None -> lognormal, else log-t with df degrees of freedom."""
    dist = (lambda m, s: stats.norm(m, s)) if df is None else (lambda m, s: stats.t(df, m, s))
    pts = [(50.0, 0.263), (60.0, 0.102)]
    f = lambda x: [dist(x[0], abs(x[1])).sf(np.log(h)) - p for h, p in pts]
    m, sg = optimize.fsolve(f, [np.log(44.0), 0.2])
    return float(dist(m, abs(sg)).sf(np.log(CAP_WEEK)))


def run():
    lo, hi = tail_share(None), tail_share(4)
    out = dict(cap_week=CAP_WEEK, share_lo=lo, share_hi=hi,
               nurses=[N["nurses"] * lo, N["nurses"] * hi], midwives=[N["midwives"] * lo, N["midwives"] * hi],
               note="Оцінка лише ліміту годин; ставка медсестри (~50–90 зл/год) не досягає 1/20 МЗП, а місячна стеля 79 200 зл недосяжна.")
    return out


if __name__ == "__main__":
    r = run(); print(json.dumps(r, ensure_ascii=False, indent=1))
    json.dump(r, open("results/nurses.json", "w"), ensure_ascii=False, indent=1)
