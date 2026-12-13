"""Interactive dashboard: cross-filter over the Monte Carlo runs kept after calibration (1990 of 2000).
Writes docs/dashboard.html (one self-contained file).
Run: .venv/bin/python web/build_dash.py   (needs results/runs.csv, runs_breakdown.json, mc.json)"""
import ast, json, sys
from pathlib import Path
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "web/assets"
sys.path.insert(0, str(ROOT)); sys.path.insert(0, str(ROOT / "web"))
from model import params as P, simulate as S  # noqa: E402
import i18n_data as I  # noqa: E402

V = "20261212d2"
runs = pd.read_csv(ROOT / "results/runs.csv")
bd = json.load(open(ROOT / "results/runs_breakdown.json"))
mc = json.load(open(ROOT / "results/mc.json"))
geo = json.load(open(ROOT / "data/geo/woj-plane.json"))

# short parameter names: uk from build.py (PL dict), en/pl from i18n_data
src = (ROOT / "web/build.py").read_text()
SHORT_UK = next(ast.literal_eval(n.value) for n in ast.parse(src).body
                if isinstance(n, ast.Assign) and getattr(n.targets[0], "id", "") == "PL")

FILTERS = ["replacement_2028", "realloc_move", "react_sev_half", "log_contract_kappa", "exitnfz_drop",
           "noncompliance_2028", "allowance_uptake", "intent_to_action", "subcontract_outside", "dilo_transmit", "onco_hr4"]
OUTS = ["net_loss_share_2027", "net_loss_share_2028", "net_loss_share_2029", "net_loss_share_2030", "gross_loss_share",
        "net_loss_fte_2028", "n_exposed", "n_exposed_hours", "n_exposed_pay", "n_both", "n_pct", "n_small_only",
        "n_exposed_nominal", "n_avoid_allowance", "n_noncompliant_2028", "n_changing_2028",
        "react_absorb", "react_realloc", "react_exit_nfz", "react_exit_prof",
        "persons_over_100k_nfz", "persons_over_79k_nfz", "wait_added_months_2028", "onco_delay_weeks",
        "onco_excess_deaths", "onco_extra_cost_mln", "doctor_nfz_income_mln", "doctor_private_income_mln",
        "provider_cost_mln_2028", "doctor_private_desired_mln", "loss_rate_mln", "loss_cap_mln", "loss_private_mln",
        "loss_vanished_mln", "loss_quarter_mln"]


def sig(a, d=4):
    a = np.asarray(a, float)
    return [float(f"{v:.{d}g}") for v in a]


def lab3(k):
    uk = SHORT_UK.get(k) or P.PRIORS[k][3]
    return dict(uk=uk, en=I.PL["en"].get(k, I.PRIOR["en"].get(k, uk)), pl=I.PL["pl"].get(k, I.PRIOR["pl"].get(k, uk)))


def long3(k):
    return dict(uk=P.PRIORS[k][3], en=I.PRIOR["en"].get(k, P.PRIORS[k][3]), pl=I.PRIOR["pl"].get(k, P.PRIORS[k][3]))


spec_names = bd["spec_names"]
spec = []
for i, name in enumerate(spec_names):
    row = next(s for s in mc["spec"] if s["name"] == name)
    spec.append(dict(n=dict(uk=name, en=I.SPEC["en"].get(name, name), pl=I.SPEC["pl"].get(name, name)),
                     docs=round(row["n"]), exempt=row["exempt"], shortage=row["shortage"], priv=row["priv"]))
voiv = [dict(name=v["name"], ppd=round(v["pop_per_doc"])) for v in mc["voiv"]]
assert [v["name"] for v in voiv] == bd["voivs"]

sens = {}
for y, d in mc["sensitivity"].items():
    so = d["sobol"]
    sens[y] = dict(r2=round(so["r2"], 3), names=so["names"], S1=sig(so["S1"], 3), ST=sig(so["ST"], 3))

DD = dict(
    n=len(runs), date=mc["meta"]["date"], agents=mc["meta"]["n_agents"],
    cat=dict(beh="".join(runs["behaviour_model"]), pop="".join(runs["population"].str[0]),
             scope="".join("1" if v else "0" for v in runs["hours_scope_all"])),
    beh={k: dict(uk=v, en=I.BEH["en"][k], pl=I.BEH["pl"][k]) for k, v in mc["meta"]["behaviour"].items()},
    p={k: sig(runs[k]) for k in FILTERS},
    o={k: sig(runs[k]) for k in OUTS},
    calib=sig(runs["calib_calib_loss"], 3),
    bd=dict(spec=[[round(v * 1e4) for v in r] for r in bd["spec_loss"]],
            voiv=[[round(v * 1e4) for v in r] for r in bd["voiv_loss"]],
            vwait=[[round(v * 1e3) for v in r] for r in bd["voiv_wait"]]),
    spec=spec, voiv=voiv, geo=geo, sens=sens,
    conv={k: {q: round(v, 5) for q, v in d.items()} for k, d in mc["convergence"].items()},
    priors={k: dict(lo=v[0], hi=v[1], g=v[2], s=lab3(k), l=long3(k)) for k, v in P.PRIORS.items()},
    filters=FILTERS,
    val=dict(p100=mc["validation"]["persons_over_100k"]["model"]),
)
# regional facts per specialty: physicians by voivodeship (MZ bulletin / MZ needs maps x CRL), NFZ patients 2025 by ICD
dj = json.load(open(ROOT / "results/dash.json")); vnames = [v["name"] for v in voiv]
vpop = {v["id"]: (v["pop"], v["kids"]) for v in dj["voiv"]}
fact = {}
for p in dj["pairs"]:
    if p["spec"] not in spec_names or spec_names.index(p["spec"]) in fact:
        continue
    rows = {r["v"]: r for r in p["rows"]}; pat = not p["no_patients"] and not p["children"]
    fact[spec_names.index(p["spec"])] = dict(lvl=p["level"], kids=p["children"], pat=pat, weak=bool(p["weak"]),
        r=[[round(rows[v]["docs"]), round(rows[v]["patients"]) if pat else None, vpop[v][1] if p["children"] else vpop[v][0]] for v in vnames])
DD["fact"] = fact
# private chains: change in operating profit 2028 per run (model/private_market.py, same run order)
pmk = json.load(open(ROOT / "results/private_market.json"))
assert len(pmk["runs_2028_market"]) == len(runs)
DD["o"]["pm_market"] = sig(pmk["runs_2028_market"])
for pl in [x for x in pmk["players"] if x.get("in_forecast", True)]:
    DD["o"]["pm_" + pl["id"]] = sig(pl["runs_2028_profit"])
DD["pm"] = [dict(id=pl["id"], name=pl["name"]) for pl in pmk["players"] if pl.get("in_forecast", True)]
# sanity: breakdown rows follow runs.csv rows (same seed order) — national loss ≈ weighted specialty loss
assert len(DD["bd"]["spec"]) == len(runs)

data_js = "/* Limity dla medyków, dashboard data: %d model runs, frozen %s */\nwindow.DD = %s;\n" % (
    len(runs), mc["meta"]["date"], json.dumps(DD, ensure_ascii=False, separators=(",", ":")))
app = (ROOT / "web/dash-app.js").read_text()
css = (ROOT / "web/dash.css").read_text()
mlcss = (ROOT / "web/ml.css").read_text()

D3 = '<script src="https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js"></script>'
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto+Mono:wght@400;500;600&display=swap" rel="stylesheet">')
TITLE = '<title data-uk="Ліміти для медиків · дашборд" data-en="Caps on physicians&#39; hours and pay in Poland · dashboard" data-pl="Limity dla medyków · dashboard">Limity dla medyków · dashboard</title>'
PICK = ("(function(){var L=['uk','en','pl'],q=new URLSearchParams(location.search).get('lang'),s=null,pk=false;"
        "try{s=localStorage.getItem('pmp-lang');pk=sessionStorage.getItem('pmp-lang-picked')==='1'}catch(e){}"
        "var l=L.indexOf(q)>=0?q:(pk&&L.indexOf(s)>=0?s:'pl');window.PMP_LANG=l;document.documentElement.lang=l;})();")


def page(head, data_tag, lang_tag, app_tag, article_href):
    return f"""<!doctype html>
<html lang="pl" data-langs="uk en pl" data-lang-default="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{TITLE}
<meta name="claude:search" content="Interactive dashboard for a Monte Carlo microsimulation of Poland's 2026 law capping physicians' and other health professionals' hours and pay: filter 2,000 model runs by behaviour, legal reading and key assumptions; see lost NFZ hours, affected physicians, waiting times, money, specialties and voivodeships, with sensitivity analysis. In Polish, Ukrainian and English.">
{FONTS}
{head}
</head>
<body data-lang-reload>
<div id="dashRoot" data-article="{article_href}"></div>
<div class="ml-tip" id="mlTip"></div>
{D3}
{data_tag}
<script>{PICK}</script>
{lang_tag}
{app_tag}
</body>
</html>
"""


# single self-contained file
allcss = "\n".join((ASSETS / f).read_text() for f in ("tokens.css", "style.css")) + "\n" + mlcss + "\n" + css
solo = page(f"<style>\n{allcss}\nhtml,body{{background:#fff;color-scheme:light}}\n</style>", f"<script>{data_js}</script>",
            f"<script>{(ASSETS / 'lang.js').read_text()}</script>", f"<script>{app}</script>", "index.html")
(ROOT / "docs").mkdir(exist_ok=True)
(ROOT / "docs/dashboard.html").write_text(solo)
print("ok", len(data_js) // 1024, "KB data,", len(solo) // 1024, "KB standalone")
