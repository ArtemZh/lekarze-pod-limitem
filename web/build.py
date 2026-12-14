"""Assemble the article: results JSON + registry + sources → docs/index.html (one self-contained file, UK / EN / PL, Polish by default)."""
import base64, json, sys, warnings
from pathlib import Path
import numpy as np
import pandas as pd

warnings.filterwarnings("ignore")
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT)); sys.path.insert(0, str(ROOT / "web"))
from model import params as P, simulate as S
from model.legal import Law

mc = json.load(open(ROOT / "results/mc.json"))
runs = pd.read_csv(ROOT / "results/runs.csv")
nurses = json.load(open(ROOT / "results/nurses.json"))
law = Law()

# central run for the histogram and calibration display (mid population, priors at midpoints)
th = {k: (v[0] + v[1]) / 2 for k, v in P.PRIORS.items()}
th.update(population="mid", behaviour_model="A", hours_scope_all=True)
out, pop, ev, rs = S.run(th, 7, n=40000)
sc = P.DOCTORS_WORKING / 40000
edges = list(range(40, 561, 20))
cnt, _ = np.histogram(np.clip(pop["H"], 40, 559.9), bins=edges)
hist = dict(edges=edges, counts=(cnt * sc).round().tolist())
sel = pop["is_spec"][:, None] & pop["b2b"] & pop["nfz"] & pop["mask"]
pay = pop["pay"][sel]
H = pop["H"] / P.WEEK_TO_MONTH
calib = [
    dict(name="Типовий тиждень, год", unit="h", target=55, model=float(np.median(H)), src="Deloitte 2026, n=1054"),
    dict(name="Працюють >60 год/тижд.", unit="pct", target=0.373, model=float((H > 60).mean()), src="Deloitte 2026"),
    dict(name="Медіана договору спеціаліста", unit="zl", target=25595, model=float(np.median(pay)), src="AOTMiT, лютий 2026"),
    dict(name="Договорів > 100 тис. зл", unit="pct", target=0.012, model=float((pay > 1e5).mean()), src="AOTMiT, лютий 2026"),
    dict(name="Договорів 10–15 тис. зл", unit="pct", target=0.206, model=float(runs["calib_p_10_15k"].median()), src="AOTMiT, лютий 2026 — перевірка, не ціль; модель — медіана прогонів"),
]
# v2: «1 employer» was an input, not a check — dropped from the calibration chart

grid = {}
for p, sub in runs.groupby("population"):
    md = sub.median(numeric_only=True)
    both = md.n_both; hrs = md.n_exposed_hours - both; py = md.n_exposed_pay - both
    q = md.get("n_small_only", 0.0)
    grid[p] = dict(both=both, hours=hrs, pay=py, quarter=q, none=P.DOCTORS_WORKING - both - hrs - py - q)

react = []
for key, sub in [("all", runs)] + list(runs.groupby("behaviour_model")):
    # mean shares (they add up to 1 in every run; medians of shares do not)
    r = {c: float((sub[f"react_{c}"] / sub["n_exposed"]).mean()) for c in ("absorb", "realloc", "exit_nfz", "exit_prof")}
    r.update(key=key, label="Усі прогони" if key == "all" else f"Модель {key}: {P.BEHAVIOUR_MODELS[key]['label']}")
    react.append(r)

PL = {
    "elasticity": "еластичність годин до ставки", "realloc_move": "скільки годин іде в приватне",
    "exitnfz_drop": "скільки годин зникає при виході з NFZ", "replacement_2027": "заміна закладом, 2027",
    "replacement_2028": "заміна закладом, 2028", "replacement_2030": "заміна закладом, 2030",
    "waiver_share": "відступи Президента NFZ", "marginal_productivity": "продуктивність понаднормових годин",
    "small_contract_is_duty": "малі договори = чергування", "region_density_elasticity": "дефіцит лікарів → більше годин",
    "rate_hours_corr": "кореляція ставки й годин", "private_rate_premium": "ставка в приватному",
    "quarter_drop": "відмова від договорів < ¼ етату", "months_active_2027": "місяців ефекту у 2027", "allowance_uptake": "обхід: надбавки й посади", "noncompliance_2027": "обхід: не змінюють договорів, 2027", "noncompliance_2028": "обхід: не змінюють договорів, 2028", "private_switch": "пацієнти йдуть у приватне", "onco_transmit": "затримка доходить до онкології", "onco_hr4": "ризик смерті за 4 тижні затримки", "onco_curative_share": "частка на радикальному лікуванні", "onco_curative_surv": "виживаність при радикальному лікуванні", "react_sev_half": "поріг реакції на обрізання","cost_risk_elasticity": "вартість зростає з ризиком",
    "pct_of_procedure_is_percent": "оплата відсотком від NFZ", "log_contract_kappa": "години на договір (розподіл між договорами)",
    "pct_rate_ratio": "«за процедуру»: ставка відносно погодинної", "subcontract_outside": "субпідряд у радіології й патоморфології",
    "unsold_return": "непродані приватні години повертаються в NFZ", "intent_to_action": "намір → дія", "dilo_transmit": "подовження діагностики доходить до діагнозу", "short_contract_share": "короткі договори (чергування, завдання)",
}
S_ = mc["summary"]
S1 = json.load(open(ROOT / "results/v1/mc.json"))["summary"]
_dp = ROOT / "results/decompose.json"
DECOMP = json.load(open(_dp)) if _dp.exists() else None
_rp = ROOT / "results/rejections.json"
REJ = json.load(open(_rp)) if _rp.exists() else None
_ep = ROOT / "results/experiments.json"
EXP = json.load(open(_ep)) if _ep.exists() else None
forecast = [
    dict(name="Лікарів, яких зачепить хоча б одна межа", unit="n", q1=S1.get("n_exposed"), q=S_["n_exposed"], check="Дані AOTMiT про оплату й зайнятість; контроль NFZ у закладах"),
    dict(name="…з них через ліміт годин", unit="n", q1=S1.get("n_exposed_hours"), q=S_["n_exposed_hours"], check="Те саме, перевищення 2 етатів"),
    dict(name="…з них через межі оплати", unit="n", q1=S1.get("n_exposed_pay"), q=S_["n_exposed_pay"], check="Те саме, перевищення 8/12/16 МЗП"),
    dict(name="Лікарів з доходом NFZ понад 79 200 зл/міс. до закону", unit="n", q1=S1.get("persons_over_79k_nfz"), q=S_["persons_over_79k_nfz"], check="Перший звіт NFZ / AOTMiT після набрання чинності"),
    dict(name="Втрата годин NFZ у 2027 (частина року)", unit="pct", q1=S1.get("net_loss_share_2027"), q=S_["net_loss_share_2027"], check="NFZ: години лікарів у звітах закладів, 2027 vs 2026"),
    dict(name="Втрата годин NFZ у 2028", unit="pct", q1=S1.get("net_loss_share_2028"), q=S_["net_loss_share_2028"], check="Те саме, 2028 vs 2026"),
    dict(name="Втрата у 2028, повних етатів", unit="n", q1=S1.get("net_loss_fte_2028"), q=S_["net_loss_fte_2028"], check="Те саме, у FTE"),
    dict(name="Зачеплених, що переносять години в приватне", unit="n", q1=S1.get("react_realloc"), q=S_["react_realloc"], check="Опитування НІЛ / Deloitte 2028"),
    dict(name="Достроково підуть з професії", unit="n", q1=S1.get("react_exit_prof"), q=S_["react_exit_prof"], check="CRL: практикуючі 65+ на 30.11.2028 vs тренд"),
    dict(name="Зміна доходу лікарів з NFZ, млн зл/рік", unit="mln", q1=S1.get("doctor_nfz_income_mln"), q=S_["doctor_nfz_income_mln"], check="AOTMiT: дослідження зарплат 2028"),
    dict(name="Новий дохід лікарів у приватному, млн зл/рік", unit="mln", q1=S1.get("doctor_private_income_mln"), q=S_["doctor_private_income_mln"], check="CBOS / GUS: витрати домогосподарств на приватні візити 2028; звіти мереж"),
    dict(name="Приріст відставання на кінець 2028, місяців роботи (експеримент)", unit="mo", q1=S1.get("wait_added_months_2028"), q=S_["wait_added_months_2028"], check="Списки очікування NFZ для однорідних шляхів лікування: кількість очікуючих, розподіл часу очікування"),
]
registry = [dict(id=f"PRI-{i+1:02d}", key=k, text=v[3], range=f"{v[0]:g} – {v[1]:g}".replace(".", ","), grade=v[2]) for i, (k, v) in enumerate(P.PRIORS.items())]
# ASTRA 4 / poprawka8: parameters still drawn (the hypercube keeps all 32 columns, so the frozen draws do not change)
# but no longer behind the main results
UNUSED = ("onco_transmit", "onco_hr4", "onco_curative_share", "onco_curative_surv", "cost_risk_elasticity")
S5_ONLY = ("dilo_transmit",)
STATUS = dict(uk=dict(unused=" <i>Не впливає на результати v3 (лишається в розіграші заради зафіксованого прогнозу, S3).</i>",
                      s5=" <i>Лише експеримент S5.</i>"),
              en=dict(unused=" <i>Not used in v3 results (kept in the draw for the frozen forecast, S3).</i>",
                      s5=" <i>S5 experiment only.</i>"),
              pl=dict(unused=" <i>Nie wpływa na wyniki v3 (pozostaje w losowaniu ze względu na zamrożoną prognozę, S3).</i>",
                      s5=" <i>Tylko eksperyment S5.</i>"))
def reg_status(key, lang):
    return STATUS[lang]["unused"] if key in UNUSED else STATUS[lang]["s5"] if key in S5_ONLY else ""
for r in registry:
    r["text"] = r["text"] + reg_status(r["key"], "uk")
registry = [
    dict(id="LAW-01a", key=None, text="Чи рахуються в ліміт годин приватні години поза NFZ (текст неоднозначний)", range="50 / 50", grade="A/E"),
    dict(id="LAW-04a", key=None, text="Для трудового договору частка етату = розмір договору (1,0), чергування входять в оплату", range="—", grade="E"),
    dict(id="ASS-POP-01", key=None, text="Частка спеціалістів серед практикуючих лікарів (НІЛ 3XM: 66 % у вибірці)", range="0,70", grade="C/E"),
    dict(id="ASS-SPEC-01", key=None, text="Лікар належить одній спеціальності; для внутрішніх хвороб, педіатрії, хірургії вага звання знижена (друге звання)", range="0,55–0,85", grade="E"),
    dict(id="ASS-HRS-01", key=None, text="«Типовий тиждень 55 год» з Deloitte трактуємо як медіану", range="—", grade="C/E"),
    dict(id="ASS-JOB-01", key=None, text="Основний договір майже завжди з NFZ (95 %), додаткові — залежно від приватного ринку спеціальності", range="—", grade="E"),
    dict(id="ASS-SP-PRIV", key=None, text="Індекс приватного ринку за спеціальностями: розподіл — з реєстру практик RPWDL (частка з власним кабінетом), рівень — як у попередній оцінці; ставки за спеціальностями — оцінка", range="0,13–0,92", grade="B/E"),
    dict(id="ASS-BEH", key=None, text="Три поведінкові моделі (A/B/C), вибір між ними рівноймовірний", range="A / B / C", grade="E"),
    dict(id="ASS-POP-TAIL", key=None, text="Форма хвоста годин: log-t з df 60 / 8 / 4", range="3 варіанти", grade="E"),
    dict(id="ASS-NUR-01", key=None, text="Медсестри: розподіл годин проведено через дві точки NIPiP (≥50 год — 26,3 %, ≥60 год — 10,2 %), хвіст — lognormal або log-t(4)", range="2 варіанти", grade="C/E"),
    dict(id="ASS-ALLOW", key=None, text="Частка лікарів, яким заклад може дати надбавку понад межу, — за спеціальністю", range="0,12–0,35", grade="E"),
    dict(id="ASS-JOB-02", key=None, text="Додаткові місця роботи — цивільно-правові договори", range="85 %", grade="E"),
    dict(id="ASS-PRM-01", key=None, text="Приватні мережі: лікар отримує 40–60 % ціни прийому; мережі беруть свою частку ринку нових грошей × 0,6–1,4; маржа на додатковій виручці × 1–2 від середньої; на послугах NFZ, що зникають, втрачають 0–10 % маржі; нові гроші = менше з пропозиції лікарів і попиту пацієнтів; попит — частка послуг NFZ, що зникли після заміщення (без зниження оплати); частка ринку — від приватної виручки (без NFZ); лабораторії не враховано", range="—", grade="E"),
    dict(id="ASS-B2B", key=None, text="Договір B2B порівнюємо з тією самою межею, що й брутто трудового договору (ст. 132ab п. 6 «відповідно»). Різницю у вартості години (оплачена відпустка, лікарняні, внески) не враховано: для B2B межа фактично на 10–15 % жорсткіша", range="—", grade="A/E"),
    dict(id="ASS-SUB-01", key=None, text="Діагностика у власному закладі субпідрядника (телерадіологія, патоморфологія) — поза межами оплати; закон прямо цього не регулює, потрібна юридична оцінка", range="0–50 %", grade="E"),
    dict(id="ASS-HM", key=None, text="Відкидаємо прогони, що відтворюють частку договорів понад 100 тис. гірше ніж ±10 % (history matching)", range="±10 %", grade="C"),
    dict(id="ASS-UOP-01", key=None, text="Розкид оплати за трудовим договором: σ = 0,42 (AOTMiT: «трохи понад 2 %» мають понад 50 тис.)", range="0,42", grade="C"),
] + registry

sources = [
    dict(t="NFZ: Liczba pacjentów z danym rozpoznaniem ICD10, I–IV kw. 2025 (dane.gov.pl, zbiór 4895)", url="https://dane.gov.pl/pl/dataset/4895"),
    dict(t="NFZ: Miesięczny raport dot. hospitalizacji JGP, 2025 (dane.gov.pl, zbiór 2581)", url="https://dane.gov.pl/pl/dataset/2581"),
    dict(t="KRN: Zachorowania na nowotwory złośliwe 2000–2023 według województw (dane.gov.pl, zbiór 18216)", url="https://dane.gov.pl/pl/dataset/18216"),
    dict(t="GUS BDL: Zgony wg przyczyn (P1344) i Szpitale ogólne, oddziały, leczeni (P1808)", url="https://bdl.stat.gov.pl/bdl/dane/podgrup/temat"),
    dict(t="Ministerstwo Zdrowia: Biuletyn Statystyczny 2026, tablice 2.3.3–2.3.4 (lekarze specjaliści według województw)", url="https://ezdrowie.gov.pl/portal/home/badania-i-dane/biuletyn-statystyczny"),
    dict(t="NFZ: Informator o umowach, API (umowy AOS 2025)", url="https://api.nfz.gov.pl/app-umw-api/"),
    dict(t="NFZ: Personel medyczny wykazany do realizacji świadczeń, 2024 (dane.gov.pl, zbiór 4687)", url="https://dane.gov.pl/pl/dataset/4687"),
    dict(t="MZ: Mapy potrzeb zdrowotnych 2022–2026, Kadry medyczne — lekarze według dziedzin i województw, 2025", url="https://basiw.mz.gov.pl/mapy-informacje/mapa-2022-2026/analizy/kadry-medyczne/kadry-medyczne/"),
    dict(t="TVP Info, 17.07.2026: президент Кароль Навроцький підписав закон про збір AOTMiT даних про оплату за PESEL і PWZ (попередній закон, не закон про ліміти)", url="https://www.tvp.info/94387931/wchodzi-ustawa-o-kontroli-wynagrodzen-lekarzy-prezydent-karol-nawrocki-ja-zaakceptowal"),
    dict(t="Hanna T.P. et al., Mortality due to cancer treatment delay: systematic review and meta-analysis, BMJ 2020;371:m4087", url="https://pubmed.ncbi.nlm.nih.gov/33148535/"),
    dict(t="Krajowy Rejestr Nowotworów: нові випадки й смерті від раку, 2023", url="https://onkologia.org.pl/pliki/pl/arkusze-informacyjne/2023/Wszystkie_nowotwory_2023.pdf"),
    dict(t="300gospodarka: petycja «Można Lepiej!» — 674 (625 umów cywilnoprawnych + 49 umów o pracę), raport złożyło 23 % placówek", url="https://300gospodarka.pl/news/746297"),
    dict(t="Bankier, 31.10.2024: prezes NRL — ok. 200, może 250 lekarzy powyżej 100 tys. zł", url="https://www.bankier.pl/wiadomosc/Zarobki-lekarzy-powyzej-100-tys-zl-Naczelna-Rada-Lekarska-podala-dane-8837669.html"),
    dict(t="Gazeta Prawna: nawet 5,6 tys. lekarzy może zarabiać ponad 100 tys. zł (prezes AOTMiT, 5–10 % z ok. 56 tys.)", url="https://www.gazetaprawna.pl/biznes/zdrowie/artykuly/11264064,nawet-56-tys-lekarzy-moze-zarabiac-ponad-100-tys-zl.html"),
    dict(t="TVN24: projekt planu finansowego NFZ na 2027 — przychody 237,3 mld zł", url="https://tvn24.pl/zdrowie/plan-finansowy-nfz-na-2027-rosna-wplywy-i-luka-co-krytykuje-opozycja-st9126139"),
    dict(t="PAP: Prezydent podpisał ustawę o limitach zarobków lekarzy (11.12.2026)", url="https://samorzad.pap.pl/kategoria/aktualnosci/prezydent-podpisal-ustawe-o-limitach-zarobkow-lekarzy"),
    dict(t="NIL OSAI: Mapy zdrowia 2017 — raport ogólny (234,3 godz./mies. z dyżurami)", url="https://nil.org.pl/uploaded_files/1575629862_mapy-2017-raport-ogolny-v1.pdf"),
    dict(t="prawo.pl: Ile pracują lekarze (raport «Lekarz przyszłości», NIL i Uczelnia Łazarskiego, 2022)", url="https://www.prawo.pl/zdrowie/ile-pracuja-lekarze-gdzie-pracuja-lekarze,517891.html"),
    dict(t="Bankier: Barometr WHC — середня черга 4,2 міс. (заміри X–XI 2024)", url="https://www.bankier.pl/wiadomosc/Kolejki-do-lekarzy-w-Polsce-najdluzsze-od-2012-roku-8871627.html"),
    dict(t="Termedia / Menedżer Zdrowia, 11.03.2026: фінансування NFZ онкологічного лікування у 2025 році — 26,8 млрд зл, у лікарнях понад 22,5 млрд (МОЗ, підкомісія Сейму)", url="https://www.termedia.pl/mz/Naklady-na-leczenie-onkologiczne-ile-NFZ-wydal-w-2025-r-,66366.html"),
    dict(t="GitHub ppatrzyk/polska-geojson — межі воєводств для карти (спрощено)", url="https://github.com/ppatrzyk/polska-geojson"),
    dict(t="Сейм РП, друк 3157 — урядовий проєкт з обґрунтуванням і OSR (2026)", url="https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3157"),
    dict(t="Сейм РП, друк 3193 і 3193-A — звіт комісії й поправки (2026)", url="https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3193"),
    dict(t="Сейм РП, друк 3337 — ухвала Сенату з 31 поправкою (2026)", url="https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3337"),
    dict(t="Сейм РП, голосування: засідання 67 (22.10.2026) і 69 (19.11.2026), API Sejmu", url="https://api.sejm.gov.pl/sejm/term10/votings"),
    dict(t="Rozporządzenie RM o minimalnym wynagrodzeniu na 2027 r., Dz.U. 2026 poz. 1213 — 4950 зл", url="https://dziennikustaw.gov.pl/DU/2026/1213"),
    dict(t="Naczelna Izba Lekarska, Centralny Rejestr Lekarzy — зведення станом на 30.11.2026", url="https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne"),
    dict(t="GUS, Zasoby kadrowe w wybranych zawodach medycznych 2024", url="https://stat.gov.pl/obszary-tematyczne/zdrowie/zdrowie/zasoby-kadrowe-w-wybranych-zawodach-medycznych-na-podstawie-zrodel-administracyjnych-w-2024-r-,28,4.html"),
    dict(t="GUS, Bank Danych Lokalnych, змінна 72305 — населення воєводств 2025", url="https://bdl.stat.gov.pl/bdl/start"),
    dict(t="AOTMiT, дані про оплату в закладах з договором NFZ, лютий 2026 — переказ Rynek Zdrowia", url="https://www.rynekzdrowia.pl/Finanse-i-zarzadzanie/Polowa-lekarzy-zarabia-powyzej-25-tys-zl-Znamy-dokladne-dane-o-wynagrodzeniach,284832,1.html"),
    dict(t="Puls Medycyny: скільки лікарів заробляють понад 100 тис. — дані AOTMiT", url="https://pulsmedycyny.pl/system-ochrony-zdrowia/finanse/ilu-lekarzy-zarabia-ponad-100-tys-miesiecznie-dane-aotmit/"),
    dict(t="Rzeczpospolita: голова AOTMiT про реальні заробітки лікарів", url="https://www.rp.pl/ochrona-zdrowia/art44407511-prezes-aotmit-rzad-bedzie-znal-prawdziwe-zarobki-lekarzy"),
    dict(t="Deloitte, «Czas lekarza – czas pacjenta», 2026: CAWI, BGR Quantic, III–X 2026, n=1054, вибірка з самодобору без зважування", url="https://www.deloitte.com/pl/pl/Industries/life-sciences-health-care/research/raport-czas-lekarza-czas-pacjenta.html"),
    dict(t="НІЛ, Raport CAP 2025 — наміри лікарів щодо лімітів (CAWI, 631 повна анкета)", url="https://nil.org.pl/uploaded_files/art_1765888033_raport-cap-2025.pdf"),
    dict(t="НІЛ, Raport 3XM — форми зайнятості лікарів (5599 респондентів)", url="https://nil.org.pl/uploaded_files/art_1737462910_raport-3xm-nil.pdf"),
    dict(t="НІЛ і Uczelnia Łazarskiego, пілотне дослідження зайнятості, 2022, n=248 (за матеріалами НІЛ)", url="https://nil.org.pl/uploaded_files/art_1666279731_lekarz-przyszlosci.pdf"),
    dict(t="Петиція фонду до Міністерства здоров'я, 15.06.2026 (674 особи з доходом > 100 тис.), gov.pl", url="https://www.gov.pl/attachment/9296de4a-de35-443d-8d57-054f614cae4e"),
    dict(t="NIPiP / MedMedia Consulting, Raport o stanie pielęgniarstwa i położnictwa, 2023", url="https://nipip.pl/wp-content/uploads/2023/12/RAPORT-O-STANIE-PIELEGNIARSTWA-I-P-OLOZNICTWA-W-POLSCE-MAJ-2023.pdf"),
    dict(t="Baltagi, Bratberg, Holmås (2005). A panel data study of physicians' labor supply: Norway. Health Econ 14:1035–45 — короткострокова еластичність ≈ 0,3", url="https://doi.org/10.1002/hec.991"),
    dict(t="Andreassen, Di Tommaso, Strøm (2013). Do medical doctors respond to economic incentives? J Health Econ 32:392–409 — низька агрегована еластичність", url="https://doi.org/10.1016/j.jhealeco.2012.12.002"),
    dict(t="Kalb et al. (2018). What factors affect physicians' labour supply. Health Econ 27:e101–e119 — малі від'ємні еластичності", url="https://doi.org/10.1002/hec.3572"),
    dict(t="Rizzo, Blumenthal (1994). Physician labor supply: do income effects matter? J Health Econ 13:433–53", url="https://doi.org/10.1016/0167-6296(94)90012-4"),
    dict(t="García-Prado, González (2011). Whom do physicians work for? An analysis of dual practice. J Health Polit Policy Law 36:265–94", url="https://doi.org/10.1215/03616878-1222721"),
    dict(t="RPWDL 2.0 (Rejestr Podmiotów Wykonujących Działalność Leczniczą): indywidualne praktyki lekarskie, aktywne księgi, eksport 12.12.2026 (dane.gov.pl, zbiór 728)", url="https://dane.gov.pl/pl/dataset/728"),
    dict(t="NFZ: Informator o umowach, API — umowy 2025 sieci LUX MED, Medicover, PZU Zdrowie, Enel-Med, Diagnostyka (providerName)", url="https://api.nfz.gov.pl/app-umw-api/"),
    dict(t="CBOS, Komunikat z badań 69/2025: Korzystanie ze świadczeń i ubezpieczeń zdrowotnych (n=971, VI 2025)", url="https://cbos.pl/PL/publikacje/raporty/open_file.php?id=7056"),
    dict(t="Debaty Zdrowie, 03.11.2025: rynek prywatnych usług medycznych > 32 mld zł, +9,5% (PIU i PMR)", url="https://www.debaty-zdrowie.pl/polski-rynek-private-healthcare-wzrost-o-95-r-r-rekordowe-przychody-sieci-lux-med-i-enel-med/"),
    dict(t="Akademia ESG: Grupa LUX MED, sprawozdanie zrównoważonego rozwoju 2025 (przychody 5,9 mld zł)", url="https://akademiaesg.pl/esg-lux-med/"),
    dict(t="Medicover AB, Annual Report 2025", url="https://storage.mfn.se/b05e68fa-9240-44a1-b79b-ef6943ec3a9c/medicover-annual-report-2025.pdf"),
    dict(t="Grupa PZU, Raport roczny 2025 (filar zdrowie)", url="https://raportroczny2025.pzu.pl/en/"),
    dict(t="Bankier: Centrum Medyczne Enel-Med S.A., wyniki finansowe RR 2025", url="https://www.bankier.pl/wiadomosc/CENTRUM-MEDYCZNE-ENEL-MED-S-A-Wyniki-finansowe-RR-2025-9121378.html"),
    dict(t="Parkiet: Diagnostyka, wyniki 2025", url="https://www.parkiet.com/medycyna-i-zdrowie/art44196821-slaby-czwarty-kwartal-diagnostyki-kurs-w-dol"),
    dict(t="Eurofound PolicyWatch HU-2021-1: Hungary, new public health-care service contracts (95% of 110,000 signed)", url="https://static.eurofound.europa.eu/covid19db/cases/HU-2021-1_1243.html"),
    dict(t="Heinrich Böll Stiftung, 29.03.2021: Hungary's healthcare law (more than 4,000 of about 110,000 health workers did not sign)", url="https://cz.boell.org/en/2021/03/29/hungarys-feudalistic-healthcare-law-triggers-4-000-healthcare-workers-leaving-one-day"),
    dict(t="hvg.hu, 28.10.2020: MOK survey of 7,739 physicians — 77% would not sign the new contract, 37.4% of them would move to private care", url="https://hvg.hu/itthon/20201028_magyar_orvosi_kamara_felmeres_egeszsegugy_szolgalati_jogviszony"),
    dict(t="RMF24 / PAP, 19.05.2026: prezes NIL — około 600 lekarzy zarabiających powyżej 100 tys. zł brutto", url="https://www.rmf24.pl/ekonomia/news-zarobki-lekarzy-w-polsce-ilu-inkasuje-ponad-100-tys-zl,nId,8082637"),
    dict(t="Forsal, 15.07.2025: prezes AOTMiT — 450–500 lekarzy powyżej 100 tys. zł w przeliczeniu na etat", url="https://forsal.pl/praca/wynagrodzenia/artykuly/9841128,ile-zarabiaja-lekarze-niektorzy-nawet-ponad-100-tys-zl-miesiecznie.html"),
    dict(t="Money.pl / PAP, 11.12.2026: ustawa przygotowana po ujawnieniu nieprawidłowości w Warszawskim Szpitalu Południowym", url="https://www.money.pl/gospodarka/ustawa-o-zarobkach-lekarzy-podpisana-ministra-zdrowia-to-wazny-krok-7360527436843488a.html"),
    dict(t="Rozporządzenie MZ z 6.11.2013 w sprawie świadczeń gwarantowanych z zakresu AOS (t.j. Dz.U. 2016 poz. 357 ze zm.), § 6a ust. 1 pkt 3 i ust. 4: 28 + 21 dni, łącznie do 7 tygodni od wpisania na listę oczekujących — strona aktu w ISAP z listą zmian", url="https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20130001413"),
    dict(t="Rozporządzenie MZ zmieniające (Dz.U. 2017 poz. 1244): dodanie § 6a; późniejsze nowelizacje § 6a nie zmieniały", url="https://api.sejm.gov.pl/eli/acts/DU/2017/1244/text.html"),
    dict(t="NFZ, 14.07.2026: szybka ścieżka onkologiczna i karta DiLO — diagnostyka do 7 tygodni, badania nielimitowane", url="https://www.nfz.gov.pl/aktualnosci/aktualnosci-centrali/masz-podejrzenie-nowotworu-sprawdz-czym-jest-szybka-sciezka-onkologiczna-i-karta-dilo,8976.html"),
    dict(t="NFZ, 22.04.2026: Karta DiLO — priorytetowa realizacja badań, diagnostyka nielimitowana i finansowana w 100%", url="https://www.nfz.gov.pl/aktualnosci/aktualnosci-centrali/karta-dilo-wazne-informacje-dla-pacjentow,8928.html"),
    dict(t="Narodowy Portal Onkologiczny: karta DiLO — do diagnozy nie więcej niż 7 tygodni (10.05.2025)", url="https://onkologia.pacjent.gov.pl/pl/pacjent/podejrzenie/dostalem-am-karte-dilo-i-co-dalej"),
    dict(t="Irish Times, 31.12.2024: more than 60% of consultants on the public-only contract (end of November 2024)", url="https://www.irishtimes.com/health/2024/12/31/public-hospitals-made-almost-390m-from-private-patients-last-year"),
    dict(t="HSE: Medical Workforce Analysis Report 2024–2025 (POCC23 ~55% of consultants, XII 2024)", url="https://www.hse.ie/eng/staff/leadership-education-development/met/plan/medical-workforce-analysis-report-2024-2025.pdf"),
]
method = """
<p><b>Що це за модель.</b> Калібрована синтетична популяція плюс сценарна модель. Не реконструкція реальних лікарів: ми не знаємо, хто конкретно скільки працює. Ми знаємо опубліковані частки й медіани і будуємо сукупність, яка їх відтворює.</p>
<p><b>Популяція.</b> 141 193 лікарі (GUS 2024); у кожному прогоні 60 000 агентів, масштаб 141 193 / 60 000 = 2,35322. Спеціальність — за CRL на 30.11.2026, воєводство — за CRL, вік — за віковою структурою CRL з пониженою вагою 66+. Кількість роботодавців — за пілотом НІЛ і Лазарського. Години — log-t розподіл, медіана й частка понад 60 год/тижд. підібрані під Deloitte 2026. Ставки — так, щоб медіана договору спеціаліста й частка договорів понад 100 тис. збігалися з AOTMiT. Три варіанти спільної структури (хвіст годин, зв'язок кількості договорів і годин) мають однакові маргінали; кореляція ставки й годин змінюється від −0,3 до 0,6 (від'ємна — дорогі короткі консультації). Частина другорядних договорів (0–40 %, PRI-32) — короткі: чергування чи завдання на 40–80 годин на місяць, решта годин — на головному договорі. Знаменник усіх часток годин — години NFZ до закону: у середньому 51,3 години на тиждень на лікаря, близько 187 500 еквівалентів етату.</p>
<p><b>Закон.</b> Юридичний рушій у Python і JavaScript: 2 етати (основний результат — середньорічно 2 × 2008/12 год; помісячне прочитання з нормами 2027 року від 144 до 176 год — перевірка чутливості), 1/20 МЗП за годину, 8 або 12 МЗП на етат договору, 16 МЗП разом з NFZ, ¼ етату в лікарні. Рушій закону покривають 8 тестів; усього в репозиторії 42 автоматичні тести.</p>
<p><b>Поведінка.</b> Для кожного зачепленого лікаря сила обрізання sev = (надлишок оплати / оплата NFZ) + (надлишок годин / години), обмежена 1,5. Спершу лікар вирішує, чи щось змінювати: P = 1 − exp(−sev / PRI-24), тобто за sev = PRI-24 до етапу вибору переходить 63,2 % зачеплених, а 50 % — за sev = ln 2 × PRI-24 ≈ 0,69 × PRI-24; хто не переходить, приймає зміну, і на етапі вибору її теж можна прийняти. У кожного зачепленого sev &gt; 0; PRI-24 → 0 означає, що всі зачеплені цим механізмом переходять до етапу вибору. Межа ¼ етату для тих, кого інші межі не зачепили, — окреме правило (PRI-14), без цього етапу. Решта обирає з мультиноміального логіта з логітами відносно «прийняти» = 0: перерозподіл у приватне L<sub>r</sub> = b<sub>r</sub> + g<sub>r</sub>·priv + 0,8·sev; частковий вихід з NFZ L<sub>e</sub> = b<sub>e</sub> + g<sub>e</sub>·priv + 1,5·sev; вихід з професії L<sub>p</sub> = b<sub>p</sub> + 2,5·[вік ≥ 65] + 0,5·sev, де priv — індекс приватного ринку спеціальності, а b і g задає одна з трьох поведінкових моделей: A — b<sub>r</sub> = −0,8, g<sub>r</sub> = 1,5, b<sub>e</sub> = −2,0, g<sub>e</sub> = 1,5, b<sub>p</sub> = −4,5; B — 0,4; 2,0; −1,5; 1,5; −4,5; C — −0,3; 1,5; 0,0; 2,0; −3,8. «Прийняти» входить у знаменник логіта як четвертий варіант, тож імовірність дії нижча за ймовірність пройти перший етап. Тих, хто обрав приватне чи вихід, лише частка PRI-29 (30–100 %) справді діє, решта приймає. Години, які лишаються в NFZ, реагують на зміну ставки з еластичністю PRI-02 (−0,1…0,3). Години, які лікар хотів продати приватно, але пацієнти не купили, частково повертаються в NFZ (PRI-28).</p>
<p><b>Заклади.</b> Частина втрачених годин заміщується: 2027 — 0–30 %, 2028 — 10–50 %, 2030 — 20–70 %. Відступи Президента NFZ (до 25 % перевищень) лише в дефіцитних спеціальностях і лише у 2027.</p>
<p><b>Невизначеність.</b> Латинський гіперкуб по 32 неперервних параметрах, рівномірні розподіли в межах реєстру, три популяції × три поведінкові моделі × два прочитання ліміту годин; 2000 розіграшів, прогони, що відходять від частки договорів понад 100 тис. більш ніж на 10 %, відкидаються. Діапазон P5–P95 описує розкид між сценаріями, де кожен прийнятий прогін має однакову вагу (18 комбінацій мають від 80 до 123 прогонів), а не ймовірність. Шум симуляції за фіксованих параметрів (40 зерен) окремо. Чутливість — PRCC і індекси Соболя на квадратичному емуляторі. Внесок механізмів — окремий парний експеримент на тих самих розіграшах (розділ 09).</p>
<p><b>Перевірка.</b> Калібрування ≠ передбачення. Калібрувальні цілі показані в розділі 02. Порівняння з оцінками, яких модель не використовувала: кошик договорів 10–15 тис. зл, кількість лікарів з доходом NFZ понад 100 тис. (оцінка AOTMiT частково з того самого масиву, що й калібрувальні цілі) і наміри з опитування НІЛ (інша редакція закону, кілька відповідей).</p>
<p><b>Що модель не вміє.</b> Не моделює нових випускників, міграцію, зміни закону, конкретні лікарні, помісячні коливання годин окремого лікаря. Розділ 06·1 — арифметичний експеримент із відставанням, а не прогноз часу очікування чи наслідків для здоров'я. Ставки за спеціальностями — експертні оцінки; індекс приватного ринку — з реєстру практик RPWDL. Прогноз для приватних мереж (розділ 07·1) рахується поверх прогонів і саму модель не змінює.</p>
"""
timeline = [
    dict(d="2026-10-22", date="22.10.2026", short="Сейм: III читання", t="229 за, 144 проти, 67 утрималися. Прийнято поправки 4, 8, 9, 15, 20+25, 24, 27, 28; поправки «Разом» про приватні години відхилено."),
    dict(d="2026-11-06", date="XI.2026", short="Сенат: 31 поправка", t="Серед іншого: ¼ етату замість ½; розірвання без попередження лише при відмові від зміни оплати; вилучено розділ про заборони NFZ."),
    dict(d="2026-11-19", date="19.11.2026", short="Сейм приймає поправки", t="Прийнято всі поправки Сенату, крім № 15."),
    dict(d="2026-12-11", date="11.12.2026", short="Підпис президента", t="Закон підписано."),
    dict(d="2027-01-01", date="~I.2027", short="Публікація", t="На 12.12.2026 закону ще немає в Dz.U. Дата — наша оцінка.", est=True),
    dict(d="2027-02-01", date="~II.2027", short="Набирає чинності", t="Через 1 місяць після публікації. Оцінка.", est=True),
    dict(d="2027-08-01", date="~VIII.2027", short="Кінець адаптації", t="6 місяців на зміну договорів. Оцінка.", est=True),
]
import i18n_data as I

def texts(lang):
    """Per-language text part of the data bundle."""
    if lang == "uk":
        return dict(calib=calib, react=react, paramLabels=PL, forecast=forecast, registry=registry, sources=sources, method=method,
                    popLabels={k: v["label"] for k, v in P.POPULATIONS.items()},
                    behLabels={k: f"{k}: {v['label']}" for k, v in P.BEHAVIOUR_MODELS.items()},
                    timeline=timeline, specNames={})
    cb = [dict(r, name=n, src=sr) for r, (n, sr) in zip(calib, I.CALIB[lang])]
    rc = [dict(r, label=I.ALL[lang] if r["key"] == "all" else f"{I.MODEL[lang]} {r['key']}: {I.BEH[lang][r['key']]}") for r in react]
    fc = [dict(r, name=n, check=c) for r, (n, c) in zip(forecast, I.FORECAST[lang])]
    nfix = len(I.REG_FIXED[lang])
    rg = [dict(r, text=I.REG_FIXED[lang][i]) if i < nfix else dict(r, text=I.PRIOR[lang][r["key"]] + reg_status(r["key"], lang)) for i, r in enumerate(registry)]
    VAR = {"en": "variants", "pl": "warianty"}[lang]
    rg = [dict(r, range=r["range"].replace("варіанти", VAR)) for r in rg]
    rg = [dict(r, range=r["range"].replace(",", ".")) if lang == "en" else dict(r, range=r["range"].replace(".", ",")) for r in rg]
    assert not any("\u0400" <= ch <= "\u04ff" for r in rg for ch in r["range"] + r["text"]), lang
    src = []
    for x in sources:
        t = x["t"]
        for u, v in I.SRC_GLOSS[lang]:
            t = t.replace(u, v)
        src.append(dict(x, t=t))
    tl = [dict(e, short=sh, t=tt) for e, (sh, tt) in zip(timeline, I.TIMELINE[lang])]
    return dict(calib=cb, react=rc, paramLabels=I.PL[lang], forecast=fc, registry=rg, sources=src, method=I.METHOD[lang],
                popLabels=I.POP[lang], behLabels={k: f"{k}: {v}" for k, v in I.BEH[lang].items()}, timeline=tl, specNames=I.SPEC[lang])

LANGS = ("uk", "en", "pl")
geo = json.load(open(ROOT / "data/geo/woj-plane.json"))
dash = json.load(open(ROOT / "results/dash.json")) if (ROOT / "results/dash.json").exists() else None
pm = json.load(open(ROOT / "results/private_market.json"))
pm = dict(pm, players=[{k: v for k, v in r.items() if not k.startswith("runs_") and k != "note"} for r in pm["players"]])  # notes: app.js, per language
pm.pop("runs_2028_market", None)
pm["meta"] = {k: v for k, v in pm["meta"].items() if k != "priors"}
shared = dict(mc=mc, nurses=nurses, hist=hist, grid=grid, geo=geo, dash=dash, pm=pm, decomp=DECOMP, exp=EXP, rej=REJ,
              law=dict(mw=law.min_wage, ft=law.ft_hours, hours_cap=law.hours_cap, hourly=law.hourly_base_cap))
DL = dict(shared=shared, **{l: texts(l) for l in LANGS})
for l in LANGS:
    leftover = [x["t"] for x in DL[l]["sources"] if l != "uk" and any("Ѐ" <= ch <= "ӿ" for ch in x["t"])]
    assert not leftover, (l, leftover)

ASSETS = Path(__file__).resolve().parent / "assets"
AUTHORS = {"uk": "Артем Ж. і Антон", "en": "Artem Zh. and Anton", "pl": "Artem Zh. i Anton"}  # TODO: full names from the owner
bodies = {"uk": (ROOT / "web/body.html").read_text(), "en": (ROOT / "web/body.en.html").read_text(), "pl": (ROOT / "web/body.pl.html").read_text()}
app = (ROOT / "web/app.js").read_text()
css = (ROOT / "web/ml.css").read_text()
# labels inside the shared model data are Ukrainian; en/pl get them swapped at load time (one copy of the data)
def tmap(l):
    m = dict(I.SPEC[l])
    m.update({P.PRIORS[k][3]: I.PRIOR[l][k] for k in P.PRIORS if k in I.PRIOR[l]})
    m.update({P.BEHAVIOUR_MODELS[k]["label"]: I.BEH[l][k] for k in I.BEH[l]})
    m.update({P.POPULATIONS[k]["label"]: I.POP[l][k] for k in I.POP[l]})
    m.update({mc["validation"]["persons_over_100k"]["ref"]: dict(
                  pl="AOTMiT (szacunek prezesa agencji): 2,8–5,6 tys.; NIL: 200–250", en="AOTMiT (agency head's estimate): 2.8–5.6k; NIL: 200–250")[l],
              mc["validation"]["survey_intent"]["ref"]: dict(
                  pl="NIL CAP 11.2025, n=631: skrócić godziny 45%, do prywatnego 38%, odejść z publicznego 22%",
                  en="NIL CAP 11.2025, n=631: cut hours 45%, move to private 38%, leave the public sector 22%")[l],
              nurses["note"]: dict(
                  pl="Szacunek tylko limitu godzin; stawka pielęgniarki (~50–90 zł/godz.) nie osiąga 1/20 płacy minimalnej, a miesięczny pułap 79 200 zł jest nieosiągalny.",
                  en="Estimate of the hours cap only; a nurse's rate (~PLN 50–90/h) does not reach 1/20 of the minimum wage, and the PLN 79,200 monthly cap is out of reach.")[l]})
    return dict(sorted(m.items(), key=lambda kv: -len(kv[0])))
TMAP = {l: tmap(l) for l in ("en", "pl")}
import re as _re
_sh = json.dumps(shared, ensure_ascii=False, default=float)
for l, m in TMAP.items():
    t = _sh
    for a_, b_ in m.items(): t = t.replace(json.dumps(a_, ensure_ascii=False)[1:-1], json.dumps(b_, ensure_ascii=False)[1:-1])
    left = sorted(set(_re.findall(r"[А-Яа-яІіЇїЄєҐґ][^\"]{0,40}", t)))
    assert not left, (l, left[:8])
PICK = ("(function(){var L=['uk','en','pl'],q=new URLSearchParams(location.search).get('lang'),s=null,pk=false;"
        "try{s=localStorage.getItem('pmp-lang');pk=sessionStorage.getItem('pmp-lang-picked')==='1'}catch(e){}"
        "var l=L.indexOf(q)>=0?q:(pk&&L.indexOf(s)>=0?s:'pl');window.PMP_LANG=l;"
        "var M=DL.tmap[l];if(M){var K=Object.keys(M);var f=function(v){if(typeof v==='string'){for(var i=0;i<K.length;i++)if(v.indexOf(K[i])>=0)v=v.split(K[i]).join(M[K[i]]);return v}"
        "if(Array.isArray(v)){for(var j=0;j<v.length;j++)v[j]=f(v[j]);return v}if(v&&typeof v==='object'){for(var k in v)v[k]=f(v[k]);return v}return v};f(DL.shared);}"
        "window.D=Object.assign({},DL.shared,DL[l]);D.law=Object.assign({},DL.shared.law,{timeline:DL[l].timeline});"
        "if(l!=='pl'){var t=document.getElementById('ml-'+l);if(t)document.getElementById('mlPage').innerHTML=t.innerHTML;}"
        "document.documentElement.lang=l;})();")
DL["tmap"] = TMAP
data_js = "window.DL = " + json.dumps(DL, ensure_ascii=False, default=float) + ";\n"
IDS = ["s0","why","s1","s2","s3","s4","s5","s6","pat","dash","s7","priv","s8","s9","s10","disc","calc","reg","about","src"]
def top(l):
    c = I.CHROME[l]
    toc = "".join(f'<a href="#{a}">{t}</a>' for a, t in zip(IDS, c["toc"]))
    return f'<header class="topbar"><a class="brand" href="#top">{c["brand"]}</a><nav class="toc" id="toc" aria-label="{c["sections"]}">{toc}</nav></header>'
def body(l, hero, ins):
    c = I.CHROME[l]
    AIC = {"uk": "ілюстрація ШІ", "en": "AI illustration", "pl": "ilustracja AI"}[l]
    return top(l) + "\n" + bodies[l].replace("<!--AUTHORS-->", AUTHORS[l]).replace("<!--HERO-->", f'<img class="hero3__img" src="{hero}" alt="{c["hero_alt"]}" width="1600" height="687"><span class="ml-aitag">{AIC}</span>') \
        .replace("<!--IMG2-->", f'<figure class="ml-aifig"><img class="ml-img" src="{ins}" alt="{c["ins_alt"]}" loading="lazy"><figcaption class="ml-aitag">{AIC}</figcaption></figure>')
D3 = '<script src="https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js"></script>'
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto+Mono:wght@400;500;600&display=swap" rel="stylesheet">'
TITLE = '<title data-uk="Ліміти для медиків · чернетка" data-en="Caps on physicians&#39; hours and pay in Poland · draft" data-pl="Limity dla medyków · wersja robocza">Limity dla medyków · wersja robocza</title>'

def page_html(hero, ins, head_extra, data_tag, lang_tag, app_tag):
    tpl = "".join(f'<template id="ml-{l}">{body(l, hero, ins)}</template>\n' for l in ("uk", "en"))
    return f"""<!doctype html>
<html lang="pl" data-langs="uk en pl" data-lang-default="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{TITLE}
<meta name="claude:search" content="Interactive research article on Poland's 2026 law capping physicians' and other health professionals' working hours and pay. A Monte Carlo microsimulation of 141,000 synthetic physicians shows who is affected, how many NFZ hours may be lost by specialty and region, with charts, a forecast table and a personal calculator. Switchable Ukrainian, English and Polish text.">
{FONTS}
{head_extra}
</head>
<body data-lang-reload>
<div class="page" id="mlPage">
{body("pl", hero, ins)}
</div>
{tpl}<div class="ml-tip" id="mlTip"></div>
{D3}
{data_tag}
<script>{PICK}</script>
{lang_tag}
{app_tag}
</body>
</html>
"""

# 2) standalone single file (repo / artifact)
def emb(name):
    return "data:image/jpeg;base64," + base64.b64encode((ROOT / "web/img" / name).read_bytes()).decode()
allcss = "\n".join((ASSETS / f).read_text() for f in ("tokens.css", "style.css", "threebody.css")) + "\n" + css
langjs = (ASSETS / "lang.js").read_text()
IMGS = "<script>(function(){var I={'ML-HERO':'%s','ML-INS':'%s'};document.querySelectorAll('img').forEach(function(m){var k=m.getAttribute('src');if(I[k])m.src=I[k];});})();</script>" % (emb("hero.jpg"), emb("insert.jpg"))
solo = page_html("ML-HERO", "ML-INS",
                 f"<style>\n{allcss}\nhtml,body{{background:#fff;color-scheme:light}}\n.page{{margin-left:0}}\n#dash-csv{{display:none}}\n</style>",
                 f"<script>{data_js}</script>", f"<script>{langjs}</script>", IMGS + f"\n<script>{app}</script>")
(ROOT / "docs").mkdir(exist_ok=True)
(ROOT / "docs/index.html").write_text(solo)
print("ok", len(solo) // 1024, "KB docs/index.html")
