"""Where did the 2028 hours loss go from v1 (5.1%) to v2? Same draws and seeds, switching v2 additions off one by one.
Run: .venv/bin/python -m model.decompose [N_RUNS] [N_AGENTS]  → results/decompose.json"""
import json, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from model import simulate as S
from model.run_mc import draws

OUT = Path(__file__).resolve().parents[1] / "results"
STEPS = [("v2", {}),
         ("intent", {"intent_to_action": 1.0}),
         ("unsold", {"unsold_return": 0.0}),
         ("subcontract", {"subcontract_outside": 0.0}),
         ("pct", {"pct_rate_ratio": 1.0})]


def one(args):
    th, n = args
    res, cum = {}, dict(th)
    for name, ov in STEPS:
        cum.update(ov)
        o = S.run(cum, th["seed"], n=n)[0]
        res[name] = (o["net_loss_share_2028"], o["calib"].get("infeasible", 0), o["calib"].get("tail_share", np.nan))
    return res


def main(n_runs=450, n_agents=30000):
    th = draws(n_runs)
    with ProcessPoolExecutor() as ex:
        rows = list(ex.map(one, [(t, n_agents) for t in th], chunksize=4))
    out = {}
    for name, _ in STEPS:
        v = np.array([r[name][0] for r in rows])
        out[name] = dict(p5=float(np.percentile(v, 5)), p50=float(np.median(v)), p95=float(np.percentile(v, 95)))
    v1 = json.load(open(OUT / "v1/mc.json"))["summary"]["net_loss_share_2028"]
    out["v1"] = v1
    out["meta"] = dict(n_runs=n_runs, n_agents=n_agents, steps=[s for s, _ in STEPS])
    json.dump(out, open(OUT / "decompose.json", "w"), indent=1)
    for k in [s for s, _ in STEPS]: print(k, round(out[k]["p50"], 4))
    print("v1", round(v1["p50"], 4))


if __name__ == "__main__":
    a = sys.argv[1:]
    main(*(int(x) for x in a)) if a else main()
