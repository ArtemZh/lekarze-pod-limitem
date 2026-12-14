"""Inputs: observed data (with source ids) and priors for unknowns (with assumption ids).

Evidence grade: A administrative register / legal text, B official statistics or agency analysis,
C survey (sample stated), D indirect / literature from other countries, E author's assumption.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# ---------- observed ----------
# ---------- patients ----------
BASE_WAIT_MONTHS = 4.2      # Barometr WHC: average wait for a guaranteed service, measured X–XI 2024 (B)
CANCER_CASES_ALL = 192_922  # KRN: all new neoplasm cases C00–D09 (incl. in situ D00–D09 and skin cancer C44), 2023 (A)
CANCER_CASES = 166_491      # KRN: malignant C00–C97 without C44 (cohort for the delay estimate; C44 18 838, D00–D09 7 593), 2023 (A)
CANCER_DEATHS = 99_676      # KRN: deaths from malignant neoplasms, 2023 (A)
ONCO_SPEND = 26.8e9         # MZ via Termedia (11.03.2026): NFZ spending on oncology services in 2025, 26.8 bn zł (hospitals 22.5) — not drug reimbursement (B)
DILO_DIAG_WEEKS = 7.0       # DiLO: statutory diagnostic path, initial 28 days + in-depth 21 days (art. 32a ustawy o świadczeniach) (A)
SUBCONTRACT_SPECS = ("Радіологія і ядерна медицина", "Патоморфологія й лабораторія")

DOCTORS_WORKING = 141_193          # SRC-GUS24: doctors working directly with patients, 2024 (A)

# SRC-CRL: Centralny Rejestr Lekarzy, zestawienie nr 2 (30.11.2026), practising doctors by voivodeship
VOIV_PRACTISING = {
    "dolnośląskie": 13974, "kujawsko-pomorskie": 7543, "lubelskie": 9793, "lubuskie": 3042,
    "łódzkie": 12978, "małopolskie": 15875, "mazowieckie": 30104, "opolskie": 2957,
    "podkarpackie": 7238, "podlaskie": 6261, "pomorskie": 10831, "śląskie": 19680,
    "świętokrzyskie": 4682, "warmińsko-mazurskie": 4251, "wielkopolskie": 13146,
    "zachodniopomorskie": 6736,
}
# SRC-BDL: GUS BDL var. 72305, population 2025
VOIV_POP_2025 = {
    "dolnośląskie": 2857273, "kujawsko-pomorskie": 1971891, "lubelskie": 1980772, "lubuskie": 963601,
    "łódzkie": 2328825, "małopolskie": 3429342, "mazowieckie": 5505857, "opolskie": 923536,
    "podkarpackie": 2053760, "podlaskie": 1126679, "pomorskie": 2358409, "śląskie": 4261792,
    "świętokrzyskie": 1147293, "warmińsko-mazurskie": 1339498, "wielkopolskie": 3471302,
    "zachodniopomorskie": 1612680,
}

# Specialty groups built from CRL zestawienie nr 4 (30.11.2026), practising holders of the title
# (sum over listed CRL fields). A doctor may hold several titles; see ASS-SPEC-01.
# Columns: CRL fields, priors: rate multiplier (E), private-market index 0–1 (E),
# share of main job in hospital (E), allowance-eligible share (E), law-07 exempt (A), shift-heavy (E)
SPECIALTIES = {
    "Анестезіологія та інтенсивна терапія": dict(crl=["Anestezjologia i intensywna terapia", "Intensywna terapia"], rate=1.45, priv=0.30, hosp=0.97, allow=0.25, exempt=False, shift=1.25),
    "Внутрішні хвороби": dict(crl=["Choroby wewnętrzne", "Hipertensjologia", "Angiologia"], rate=0.90, priv=0.35, hosp=0.75, allow=0.15, exempt=False, shift=1.05, weight=0.55),
    "Кардіологія": dict(crl=["Kardiologia", "Kardiologia dziecięca"], rate=1.20, priv=0.55, hosp=0.75, allow=0.30, exempt=False, shift=1.05),
    "Хірургія загальна й онкологічна": dict(crl=["Chirurgia ogólna", "Chirurgia onkologiczna", "Chirurgia naczyniowa", "Chirurgia klatki piersiowej", "Chirurgia plastyczna", "Chirurgia dziecięca"], rate=1.15, priv=0.40, hosp=0.92, allow=0.25, exempt=False, shift=1.15, weight=0.8),
    "Ортопедія і травматологія": dict(crl=["Ortopedia i traumatologia narządu ru..."], rate=1.30, priv=0.65, hosp=0.85, allow=0.25, exempt=False, shift=1.10),
    "Акушерство і гінекологія": dict(crl=["Położnictwo i ginekologia", "Ginekologia onkologiczna", "Perinatologia", "Endokrynologia ginekologiczna i rozr..."], rate=1.05, priv=0.70, hosp=0.70, allow=0.20, exempt=False, shift=1.10),
    "Педіатрія": dict(crl=["Pediatria"], rate=0.90, priv=0.45, hosp=0.55, allow=0.12, exempt=False, shift=1.05, weight=0.75),
    "Неонатологія": dict(crl=["Neonatologia"], rate=1.10, priv=0.10, hosp=0.98, allow=0.15, exempt=False, shift=1.20),
    "Сімейна медицина": dict(crl=["Medycyna rodzinna"], rate=0.95, priv=0.35, hosp=0.05, allow=0.05, exempt=False, shift=0.95),
    "Невідкладна медицина": dict(crl=["Medycyna ratunkowa"], rate=1.15, priv=0.10, hosp=0.95, allow=0.15, exempt=False, shift=1.30),
    "Радіологія і ядерна медицина": dict(crl=["Radiologia i diagnostyka obrazowa", "Medycyna nuklearna"], rate=1.40, priv=0.60, hosp=0.80, allow=0.20, exempt=False, shift=1.10),
    "Офтальмологія": dict(crl=["Okulistyka"], rate=1.20, priv=0.85, hosp=0.45, allow=0.20, exempt=False, shift=0.90),
    "Психіатрія": dict(crl=["Psychiatria", "Psychiatria dzieci i młodzieży"], rate=1.00, priv=0.65, hosp=0.55, allow=0.12, exempt=True, shift=1.00),
    "Неврологія": dict(crl=["Neurologia", "Neurologia dziecięca"], rate=1.00, priv=0.50, hosp=0.65, allow=0.15, exempt=False, shift=1.00),
    "Онкологія і гематологія": dict(crl=["Onkologia kliniczna", "Radioterapia onkologiczna", "Hematologia", "Onkologia i hematologia dziecięca"], rate=1.15, priv=0.25, hosp=0.85, allow=0.35, exempt=False, shift=0.95),
    "Отоларингологія": dict(crl=["Otorynolaryngologia", "Otorynolaryngologia dziecięca", "Audiologia i foniatria"], rate=1.05, priv=0.70, hosp=0.60, allow=0.15, exempt=False, shift=1.00),
    "Дерматологія": dict(crl=["Dermatologia i wenerologia"], rate=1.00, priv=0.90, hosp=0.15, allow=0.10, exempt=False, shift=0.90),
    "Урологія": dict(crl=["Urologia", "Urologia dziecięca"], rate=1.20, priv=0.60, hosp=0.85, allow=0.20, exempt=False, shift=1.05),
    "Високоспеціалізована хірургія": dict(crl=["Neurochirurgia", "Kardiochirurgia", "Transplantologia kliniczna"], rate=1.35, priv=0.30, hosp=0.98, allow=0.60, exempt=False, shift=1.15),
    "Патоморфологія й лабораторія": dict(crl=["Patomorfologia", "Diagnostyka laboratoryjna", "Mikrobiologia lekarska", "Neuropatologia"], rate=1.10, priv=0.40, hosp=0.80, allow=0.15, exempt=True, shift=0.90),
    "Геріатрія": dict(crl=["Geriatria"], rate=0.95, priv=0.30, hosp=0.60, allow=0.10, exempt=True, shift=0.95),
    "Інші консервативні": dict(crl=["Endokrynologia", "Diabetologia", "Gastroenterologia", "Nefrologia", "Reumatologia", "Choroby płuc", "Alergologia", "Choroby zakaźne", "Rehabilitacja medyczna", "Medycyna pracy", "Medycyna paliatywna", "Balneologia i medycyna fizykalna", "Immunologia kliniczna", "Genetyka kliniczna", "Toksykologia kliniczna", "Transfuzjologia kliniczna", "Medycyna sportowa (cywilna)", "Seksuologia", "Endokrynologia i diabetologia dziecię...", "Gastroenterologia dziecięca", "Nefrologia dziecięca", "Choroby płuc dzieci", "Pediatria metaboliczna", "Medycyna tropikalna", "Medycyny morska i tropikalna", "Farmakologia kliniczna", "Medycyna sądowa", "Medycyna lotnicza"], rate=0.95, priv=0.55, hosp=0.45, allow=0.12, exempt=False, shift=0.95, weight=0.85),
}
# SRC-RPWDL: private-market index from the register of practices (model/private_index.py), replaces the 0–1 guess
# above for 20 of 22 groups (radiology and pathology keep the guess); the old value stays as priv_prior.
_PI = ROOT / "data" / "private_index_2026-12-12.json"
if _PI.exists():
    for _n, _r in json.loads(_PI.read_text())["specialties"].items():
        SPECIALTIES[_n]["priv_prior"] = SPECIALTIES[_n]["priv"]
        SPECIALTIES[_n]["priv"] = _r["priv"]
NO_SPEC = "Без спеціалізації / в процесі"
NO_SPEC_CFG = dict(rate=0.75, priv=0.25, hosp=0.75, allow=0.02, exempt=False, shift=1.10)

# SRC-AOTMIT-26: AOTMiT, wages in NFZ providers, February 2026 (B; 23 % of providers reported)
AOTMIT = dict(
    contract_median=25_595,       # specialists, per contract
    contract_p_over_100k=0.012,   # 625 contracts
    contract_p_10_15k=0.206,      # modal bin
    uop_median_fte_spec=21_139,   # group 1, per FTE
    uop_median_fte_nonspec=17_256,  # group 3, per FTE
    uop_p_over_100k=0.002,        # 49 doctors (validation only)
    b2b_share_spec=0.7316,        # group 1 on contracts
    b2b_share_nonspec=0.2291,     # group 3
    billing_hourly=0.51, billing_procedure=0.34,
    reporting_coverage=0.23,
)
# SRC-DELOITTE-26: "Czas lekarza – czas pacjenta", n = 1054, III–X 2026 (C)
HOURS_TARGET = dict(median_week=55.0, p_over_60_week=0.373)
WEEK_TO_MONTH = 52.0 / 12.0
# SRC-NIL-LAZ-22: NIL + Uczelnia Łazarskiego 2022 pilot, n = 248 (C): number of employers 1/2/3/4+
JOBS_DIST = [0.409, 0.279, 0.198, 0.085]
SPECIALIST_SHARE = 0.70   # ASS-POP-01 (E/C): NIL 3XM sample 66 % specialists, 23 % in training, ~4 % none

# ---------- priors for unknowns (ranges for Monte Carlo) ----------
PRIORS = {
    # id: (low, high, grade, label)
    "pct_of_procedure_is_percent": (0.20, 0.60, "E", "частка «процедурних» договорів, оплачених відсотком від доходу NFZ"),
    "elasticity": (-0.10, 0.30, "D", "еластичність годин NFZ до ставки"),
    "realloc_move": (0.20, 0.60, "E", "частка годин NFZ, перенесених у приватне при перерозподілі"),
    "exitnfz_drop": (0.40, 0.90, "E", "частка годин NFZ, що зникає при частковому виході"),
    "replacement_2027": (0.00, 0.30, "E", "частка втрачених годин, яку заклад заміщує у 2027"),
    "replacement_2028": (0.10, 0.50, "E", "те саме у 2028"),
    "replacement_2030": (0.20, 0.70, "E", "те саме у 2030"),
    "waiver_share": (0.00, 0.25, "E", "частка перевищень годин, покрита відступом Президента NFZ (2027)"),
    "marginal_productivity": (0.70, 1.00, "E", "продуктивність годин понад 2 етати відносно середньої"),
    "small_contract_is_duty": (0.40, 0.80, "E", "частка малих лікарняних договорів, що є чергуваннями (виняток)"),
    "region_density_elasticity": (0.00, 0.50, "E", "як дефіцит лікарів у воєводстві збільшує години й ставки"),
    "rate_hours_corr": (-0.30, 0.60, "E", "кореляція ставки й годин (невідомий спільний розподіл; від'ємна — дорогі короткі консультації)"),
    "private_rate_premium": (1.00, 1.40, "E", "ставка в приватному відносно NFZ"),
    "quarter_drop": (0.20, 0.80, "E", "частка малих лікарняних договорів (<¼ етату), від яких відмовляються"),
    "log_contract_kappa": (-1.2, 1.6, "E", "як години розподілені між договорами (ln κ Діріхле): визначає типові години на договір і отже погодинну ставку"),
    "allowance_uptake": (0.00, 0.25, "E", "обхід: частка зачеплених межею оплати, кому заклад додатково оформить надбавку, посаду чи доплату за високоспеціалізовані послуги (межа 12 замість 8 мін. зарплат на етат, сума ≤ 16; керівні посади — лише для трудових договорів)"),
    "noncompliance_2027": (0.00, 0.30, "E", "обхід: частка зачеплених, що у 2027 не змінює договорів (неточні декларації, контроль ще не працює)"),
    "noncompliance_2028": (0.00, 0.15, "E", "те саме у 2028 (контроль NFZ і кримінальна відповідальність за декларацію)"),
    "private_switch": (0.20, 0.50, "E", "частка пацієнтів, які через довшу чергу йдуть у приватне (і не чекають у черзі NFZ)"),
    "onco_transmit": (0.10, 0.40, "E", "структурна альтернатива онко-ланки: яка частка загальної черги до спеціаліста доходить до онкологічних пацієнтів"),
    "onco_hr4": (1.02, 1.08, "E", "відносний ризик смерті на кожні 4 тижні затримки лікування раку (BMJ 2020: хірургія 1,06–1,08, системне 1,01–1,28)"),
    "onco_curative_share": (0.40, 0.70, "E", "частка онкологічних пацієнтів, що отримують радикальне чи ад'ювантне лікування, до яких стосуються оцінки BMJ"),
    "onco_curative_surv": (0.60, 0.80, "E", "5-річна виживаність хворих на радикальному чи ад'ювантному лікуванні (вища, ніж 1 − смерті/випадки для всіх хворих)"),
    "react_sev_half": (0.03, 0.15, "E", "масштаб першого етапу реакції: за обрізання (частка оплати чи годин), що дорівнює PRI-24, до етапу вибору переходить 63,2 % зачеплених, за ln 2 × PRI-24 — 50 %; на етапі вибору зміну ще можна прийняти"),
    "cost_risk_elasticity": (0.50, 1.50, "E", "наскільки вартість лікування раку зростає разом із ризиком смерті (запущеніша стадія дорожча)"),
    "pct_rate_ratio": (0.80, 1.50, "E", "договори «за процедуру»: фактична оплата за годину відносно погодинної ставки (визначає, скільки годин стоїть за сумою договору)"),
    "subcontract_outside": (0.00, 0.50, "E", "радіологія й патоморфологія: частка договорів NFZ, виконаних через субпідрядника у власному закладі, на які межі оплати, імовірно, не діють"),
    "unsold_return": (0.00, 0.50, "E", "частка годин, які лікарі хотіли перенести в приватне, але на які немає покупця, і які повертаються в NFZ"),
    "intent_to_action": (0.30, 1.00, "D", "розрив «намір → дія»: частка тих, хто обрав реакцію (приватне, вихід), що справді її реалізує; Угорщина 2021 — набагато менше за наміри, CAP 2025 — наміри"),
    "dilo_transmit": (0.05, 1.00, "E", "яка частка подовження діагностики (радіологія, патоморфологія) доходить до часу встановлення діагнозу раку; картка DiLO має пріоритет і діагностику без лімітів (NFZ, 22.04.2026), тож втрата годин спершу б'є по пацієнтах без картки — діапазон від майже нуля"),
    "months_active_2027": (3.0, 6.0, "E", "скільки місяців 2027 діє повний ефект (публікація + 1 міс. + 6 міс. адаптації)"),
    "short_contract_share": (0.00, 0.40, "E", "частка другорядних договорів, що є короткими (чергування, завдання; 40–80 год на місяць), решта годин — на головному договорі"),
}
BEHAVIOUR_MODELS = {
    # logits (realloc, exit_nfz, exit_prof) relative to absorb=0, + slope on private index
    "A": dict(label="переважно скорочують години", b_r=-0.8, g_r=1.5, b_e=-2.0, g_e=1.5, b_p=-4.5),
    "B": dict(label="переважно перерозподіляють у приватне", b_r=0.4, g_r=2.0, b_e=-1.5, g_e=1.5, b_p=-4.5),
    "C": dict(label="переважно виходять із NFZ", b_r=-0.3, g_r=1.5, b_e=0.0, g_e=2.0, b_p=-3.8),
}
POPULATIONS = {
    # unknown joint structure: tail of hours (Student-t df on log scale) and jobs→hours link
    "low": dict(label="структура 1 (тонкий хвіст)", df=60.0, jobs_beta=0.10),
    "mid": dict(label="структура 2", df=8.0, jobs_beta=0.20),
    "high": dict(label="структура 3 (товстий хвіст)", df=4.0, jobs_beta=0.30),
}


def crl_titles():
    rows = json.loads((ROOT / "data" / "crl_specialties_2026-11-30.json").read_text())
    return {r["name"]: r["tot_prac"] for r in rows if r["kind"].startswith("Lekarska")}
