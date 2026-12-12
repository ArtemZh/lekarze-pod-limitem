"""EN / PL texts for data-driven parts of article 46 (UK lives in build.py / params.py)."""
CALIB = {  # name, src — same order as build.py calib
 "en": [("Typical week, h", "Deloitte 2026, n=1054"), ("Work >60 h/week", "Deloitte 2026"), ("Median specialist contract", "AOTMiT, February 2026"),
        ("Contracts > 100k zł", "AOTMiT, February 2026"), ("Contracts 10–15k zł", "AOTMiT, February 2026 — a check, not a target"), ("Have 1 employer", "NIL + Lazarski 2022, n=248")],
 "pl": [("Typowy tydzień, godz.", "Deloitte 2026, n=1054"), ("Pracują >60 godz./tydz.", "Deloitte 2026"), ("Mediana umowy specjalisty", "AOTMiT, luty 2026"),
        ("Umowy > 100 tys. zł", "AOTMiT, luty 2026"), ("Umowy 10–15 tys. zł", "AOTMiT, luty 2026 — sprawdzenie, nie cel"), ("Ma 1 pracodawcę", "NIL + Łazarski 2022, n=248")],
}
ALL = {"en": "All runs", "pl": "Wszystkie przebiegi"}
MODEL = {"en": "Model", "pl": "Model"}
BEH = {"en": {"A": "mostly cut hours", "B": "mostly move to private", "C": "mostly leave the NFZ"},
       "pl": {"A": "głównie skracają godziny", "B": "głównie przenoszą do prywatnego", "C": "głównie wychodzą z NFZ"}}
POP = {"en": {"low": "structure 1 (thin tail)", "mid": "structure 2", "high": "structure 3 (heavy tail)"},
       "pl": {"low": "struktura 1 (cienki ogon)", "mid": "struktura 2", "high": "struktura 3 (gruby ogon)"}}
PL = {
 "en": {"elasticity": "hours elasticity to the rate", "realloc_move": "hours moved to private", "exitnfz_drop": "hours lost on leaving the NFZ",
        "replacement_2027": "provider replacement, 2027", "replacement_2028": "provider replacement, 2028", "replacement_2030": "provider replacement, 2030",
        "waiver_share": "NFZ President waivers", "marginal_productivity": "productivity of overtime hours", "small_contract_is_duty": "small contracts = on-call duty",
        "region_density_elasticity": "doctor shortage → more hours", "rate_hours_corr": "rate–hours correlation", "private_rate_premium": "private rate",
        "quarter_drop": "dropping contracts < ¼ FTE", "months_active_2027": "months of effect in 2027", "pct_of_procedure_is_percent": "pay as a % of NFZ revenue", "log_contract_kappa": "hours per contract (split between contracts)", "allowance_uptake": "workaround: allowances and posts", "noncompliance_2027": "workaround: contracts unchanged, 2027", "noncompliance_2028": "workaround: contracts unchanged, 2028", "private_switch": "patients go private", "onco_transmit": "delay reaches oncology", "onco_hr4": "death risk per 4 weeks of delay", "onco_curative_share": "share on curative treatment", "onco_curative_surv": "survival of curative cancer patients", "react_sev_half": "cut size that triggers a reaction","cost_risk_elasticity": "cost grows with risk"},
 "pl": {"elasticity": "elastyczność godzin względem stawki", "realloc_move": "ile godzin idzie do prywatnego", "exitnfz_drop": "ile godzin znika przy wyjściu z NFZ",
        "replacement_2027": "zastępstwa placówek, 2027", "replacement_2028": "zastępstwa placówek, 2028", "replacement_2030": "zastępstwa placówek, 2030",
        "waiver_share": "odstępstwa Prezesa NFZ", "marginal_productivity": "wydajność nadgodzin", "small_contract_is_duty": "małe umowy = dyżury",
        "region_density_elasticity": "niedobór lekarzy → więcej godzin", "rate_hours_corr": "korelacja stawki i godzin", "private_rate_premium": "stawka prywatna",
        "quarter_drop": "rezygnacja z umów < ¼ etatu", "months_active_2027": "miesiące efektu w 2027", "pct_of_procedure_is_percent": "płatność procentem od NFZ", "log_contract_kappa": "godziny na umowę (podział między umowy)", "allowance_uptake": "obejście: dodatki i stanowiska", "noncompliance_2027": "obejście: umowy bez zmian, 2027", "noncompliance_2028": "obejście: umowy bez zmian, 2028", "private_switch": "pacjenci idą prywatnie", "onco_transmit": "opóźnienie dociera do onkologii", "onco_hr4": "ryzyko zgonu na 4 tygodnie opóźnienia", "onco_curative_share": "udział w leczeniu radykalnym", "onco_curative_surv": "przeżywalność leczonych radykalnie", "react_sev_half": "próg reakcji na cięcie","cost_risk_elasticity": "koszt rośnie z ryzykiem"},
}
FORECAST = {  # name, check — same order as build.py forecast
 "en": [("Doctors hit by at least one limit", "AOTMiT pay and employment data; NFZ checks at facilities"),
        ("…of whom via the hours cap", "Same, exceeding 2 FTEs"), ("…of whom via the pay limits", "Same, exceeding 8/12/16 minimum wages"),
        ("Doctors with NFZ income above 79,200 zł/month before the law", "First NFZ / AOTMiT report after entry into force"),
        ("NFZ hours lost in 2027 (part of the year)", "NFZ: doctors' hours in facility reports, 2027 vs 2026"),
        ("NFZ hours lost in 2028", "Same, 2028 vs 2026"), ("Loss in 2028, full-time posts", "Same, in FTE"),
        ("Affected doctors moving hours to private practice", "NIL / Deloitte survey 2028"),
        ("Early exits from the profession", "CRL: practising doctors 65+ on 30.11.2028 vs trend"),
        ("Change in doctors' NFZ income, m zł/year", "AOTMiT: pay survey 2028"), ("Longer queue at the end of 2028, upper estimate", "Barometr WHC for 2028 vs 4.2 months (measured X–XI 2024)")],
 "pl": [("Lekarze objęci co najmniej jednym limitem", "Dane AOTMiT o wynagrodzeniach i zatrudnieniu; kontrole NFZ w placówkach"),
        ("…w tym przez limit godzin", "To samo, przekroczenie 2 etatów"), ("…w tym przez limity płac", "To samo, przekroczenie 8/12/16 płac minimalnych"),
        ("Lekarze z dochodem z NFZ powyżej 79 200 zł/mies. przed ustawą", "Pierwszy raport NFZ / AOTMiT po wejściu w życie"),
        ("Utrata godzin NFZ w 2027 (część roku)", "NFZ: godziny lekarzy w raportach placówek, 2027 vs 2026"),
        ("Utrata godzin NFZ w 2028", "To samo, 2028 vs 2026"), ("Strata w 2028, pełne etaty", "To samo, w etatach"),
        ("Objęci lekarze przenoszący godziny do prywatnego", "Ankieta NIL / Deloitte 2028"),
        ("Przedwczesne odejścia z zawodu", "CRL: praktykujący 65+ na 30.11.2028 vs trend"),
        ("Zmiana dochodu lekarzy z NFZ, mln zł/rok", "AOTMiT: badanie wynagrodzeń 2028"), ("Dłuższa kolejka na koniec 2028, górny szacunek", "Barometr WHC za 2028 wobec 4,2 mies. (pomiary X–XI 2024)")],
}
REG_FIXED = {  # same order as the fixed part of build.py registry
 "en": ["Whether private hours outside the NFZ count towards the hours cap (the text is ambiguous)",
        "For an employment contract the FTE share = contract size (1.0); on-call duty is included in pay",
        "Share of specialists among practising doctors (NIL 3XM: 66% in the sample)",
        "A doctor belongs to one specialty; for internal medicine, paediatrics and surgery the title weight is reduced (second title)",
        "Deloitte's \"typical week of 55 h\" is read as the median",
        "The main contract is almost always with the NFZ (95%); additional ones depend on the specialty's private market",
        "Private-market index by specialty: distribution from the RPWDL register of practices (share with their own office), level as in the earlier estimate; rates by specialty are estimates", "Three behavioural models (A/B/C), equally likely",
        "Shape of the hours tail: log-t with df 60 / 8 / 4", "Nurses: hours distribution fitted through two NIPiP points (≥50 h 26.3%, ≥60 h 10.2%), tail lognormal or log-t(4)", "Share of doctors whose provider may grant an allowance above the cap, by specialty", "Additional workplaces are civil-law contracts", "Private chains: a doctor gets 40–60% of the visit price; chains take their market share of the new money × 0.6–1.4; margin on extra revenue × 1–2 of the average; on NFZ services that disappear they lose a 0–10% margin; new money = the smaller of doctors' supply and patients' demand; demand is a share of the NFZ services that disappear after replacement (not the pay cut); market share from private revenue (without NFZ); laboratories left out", "Spread of employment-contract pay: σ = 0.42 (AOTMiT: 'slightly over 2%' earn above 50k)"],
 "pl": ["Czy do limitu godzin wliczają się prywatne godziny poza NFZ (tekst niejednoznaczny)",
        "Dla umowy o pracę udział etatu = wymiar umowy (1,0), dyżury wchodzą w wynagrodzenie",
        "Udział specjalistów wśród praktykujących lekarzy (NIL 3XM: 66% w próbie)",
        "Lekarz należy do jednej specjalności; dla chorób wewnętrznych, pediatrii i chirurgii waga tytułu obniżona (drugi tytuł)",
        "„Typowy tydzień 55 godz.” z Deloitte traktujemy jako medianę",
        "Główna umowa prawie zawsze z NFZ (95%), dodatkowe — zależnie od rynku prywatnego specjalności",
        "Indeks rynku prywatnego według specjalności: rozkład z rejestru praktyk RPWDL (udział z własnym gabinetem), poziom jak we wcześniejszej ocenie; stawki według specjalności to oceny", "Trzy modele zachowań (A/B/C), wybór równo prawdopodobny",
        "Kształt ogona godzin: log-t z df 60 / 8 / 4", "Pielęgniarki: rozkład godzin poprowadzony przez dwa punkty NIPiP (≥50 godz. 26,3%, ≥60 godz. 10,2%), ogon lognormalny lub log-t(4)", "Udział lekarzy, którym placówka może przyznać dodatek ponad limit, według specjalności", "Dodatkowe miejsca pracy to umowy cywilnoprawne", "Sieci prywatne: lekarz dostaje 40–60% ceny wizyty; sieci biorą swój udział w rynku nowych pieniędzy × 0,6–1,4; marża na dodatkowych przychodach × 1–2 średniej; na znikających świadczeniach NFZ tracą 0–10% marży; nowe pieniądze = mniejsza z podaży lekarzy i popytu pacjentów; popyt to część świadczeń NFZ, które znikną po zastępstwach (bez obniżki wynagrodzeń); udział w rynku z przychodów prywatnych (bez NFZ); laboratoria pominięte", "Rozrzut wynagrodzeń z umowy o pracę: σ = 0,42 (AOTMiT: „nieco ponad 2%” zarabia ponad 50 tys.)"],
}
PRIOR = {
 "en": {"pct_of_procedure_is_percent": "share of per-procedure contracts paid as a percentage of NFZ revenue", "elasticity": "elasticity of NFZ hours to the rate",
        "realloc_move": "share of NFZ hours moved to private practice on reallocation", "exitnfz_drop": "share of NFZ hours lost on a partial exit",
        "replacement_2027": "share of lost hours a provider replaces in 2027", "replacement_2028": "the same in 2028", "replacement_2030": "the same in 2030",
        "waiver_share": "share of hours excesses covered by an NFZ President waiver (2027)", "marginal_productivity": "productivity of hours above 2 FTEs relative to average",
        "small_contract_is_duty": "share of small hospital contracts that are on-call duty (exempt)", "region_density_elasticity": "how a doctor shortage in a voivodeship raises hours and rates",
        "rate_hours_corr": "rate–hours correlation (unknown joint distribution)", "private_rate_premium": "private rate relative to the NFZ",
        "quarter_drop": "share of small hospital contracts (<¼ FTE) that are dropped", "months_active_2027": "months of 2027 with full effect (publication + 1 month + 6 months of adjustment)", "log_contract_kappa": "how hours are split between contracts (ln κ of a Dirichlet): sets typical hours per contract and hence the hourly rate", "allowance_uptake": "workaround: share of pay-capped doctors to whom the provider additionally grants an allowance, a post or extra pay for highly specialised services (cap 12 instead of 8 minimum wages per FTE, total ≤ 16; managerial posts only under employment contracts)", "noncompliance_2027": "workaround: share of the affected who do not change contracts in 2027 (inaccurate declarations, control not yet working)", "noncompliance_2028": "the same in 2028 (NFZ control and criminal liability for the declaration)", "private_switch": "share of patients who go private because of a longer queue (and do not wait in the NFZ queue)", "onco_transmit": "what share of the extra waiting reaches cancer patients (the DiLO fast track partly protects them)", "onco_hr4": "relative risk of death per 4 weeks of cancer treatment delay (BMJ 2020: surgery 1.06–1.08, systemic 1.01–1.28)", "onco_curative_share": "share of cancer patients on curative or adjuvant treatment, to whom the BMJ estimates apply", "onco_curative_surv": "5-year survival of patients on curative or adjuvant treatment (higher than 1 − deaths/cases for all patients)", "react_sev_half": "size of the cut (share of pay or hours) at which half of affected doctors change anything at all; the rest just accept it","cost_risk_elasticity": "how much the cost of cancer treatment grows with the risk of death (more advanced disease costs more)"},
 "pl": {"pct_of_procedure_is_percent": "udział umów „za procedurę” płaconych procentem od przychodu z NFZ", "elasticity": "elastyczność godzin NFZ względem stawki",
        "realloc_move": "udział godzin NFZ przeniesionych do prywatnego przy realokacji", "exitnfz_drop": "udział godzin NFZ znikających przy częściowym wyjściu",
        "replacement_2027": "udział utraconych godzin, które placówka zastępuje w 2027", "replacement_2028": "to samo w 2028", "replacement_2030": "to samo w 2030",
        "waiver_share": "udział przekroczeń godzin pokrytych odstępstwem Prezesa NFZ (2027)", "marginal_productivity": "wydajność godzin ponad 2 etaty względem średniej",
        "small_contract_is_duty": "udział małych umów szpitalnych będących dyżurami (wyłączenie)", "region_density_elasticity": "jak niedobór lekarzy w województwie podnosi godziny i stawki",
        "rate_hours_corr": "korelacja stawki i godzin (nieznany rozkład łączny)", "private_rate_premium": "stawka prywatna względem NFZ",
        "quarter_drop": "udział małych umów szpitalnych (<¼ etatu), z których się rezygnuje", "months_active_2027": "ile miesięcy 2027 działa pełny efekt (publikacja + 1 mies. + 6 mies. dostosowania)", "log_contract_kappa": "jak godziny dzielą się między umowy (ln κ rozkładu Dirichleta): wyznacza typowe godziny na umowę, a więc stawkę godzinową", "allowance_uptake": "obejście: udział objętych limitem wynagrodzenia, którym placówka dodatkowo przyzna dodatek, stanowisko lub wynagrodzenie za świadczenia wysokospecjalistyczne (limit 12 zamiast 8 płac minimalnych na etat, suma ≤ 16; stanowiska kierownicze tylko na umowie o pracę)", "noncompliance_2027": "obejście: udział objętych, którzy w 2027 nie zmieniają umów (niedokładne oświadczenia, kontrola jeszcze nie działa)", "noncompliance_2028": "to samo w 2028 (kontrola NFZ i odpowiedzialność karna za oświadczenie)", "private_switch": "udział pacjentów, którzy z powodu dłuższej kolejki idą prywatnie (i nie czekają w kolejce NFZ)", "onco_transmit": "jaka część dodatkowego czekania dociera do pacjentów onkologicznych (szybka ścieżka DiLO częściowo ich chroni)", "onco_hr4": "względne ryzyko zgonu na każde 4 tygodnie opóźnienia leczenia raka (BMJ 2020: chirurgia 1,06–1,08, leczenie systemowe 1,01–1,28)", "onco_curative_share": "udział pacjentów onkologicznych w leczeniu radykalnym lub adiuwantowym, których dotyczą szacunki BMJ", "onco_curative_surv": "5-letnia przeżywalność chorych leczonych radykalnie lub adjuwantowo (wyższa niż 1 − zgony/zachorowania dla wszystkich)", "react_sev_half": "wielkość cięcia (udział wynagrodzenia lub godzin), przy której połowa objętych w ogóle coś zmienia; reszta po prostu to przyjmuje","cost_risk_elasticity": "na ile koszt leczenia raka rośnie wraz z ryzykiem zgonu (bardziej zaawansowana choroba kosztuje więcej)"},
}
SRC_GLOSS = {  # replaces Ukrainian glosses in source titles
 "en": [("— урядовий проєкт з обґрунтуванням і OSR", "— government bill with justification and OSR"), ("— звіт комісії й поправки", "— committee report and amendments"),
        ("— ухвала Сенату з 31 поправкою", "— Senate resolution with 31 amendments"), ("Сейм РП, голосування: засідання 67 (22.10.2026) і 69 (19.11.2026), API Sejmu", "Sejm, votes: sittings 67 (22.10.2026) and 69 (19.11.2026), Sejm API"),
        ("3193 і 3193-A", "3193 and 3193-A"), ("Сейм РП, друк", "Sejm, print"), ("— 4950 зл", "— 4,950 zł"), ("— зведення станом на 30.11.2026", "— summary as of 30.11.2026"),
        ("змінна 72305 — населення воєводств 2025", "variable 72305 — voivodeship population 2025"),
        ("AOTMiT, дані про оплату в закладах з договором NFZ, лютий 2026 — переказ Rynek Zdrowia", "AOTMiT, pay data in NFZ-contracted facilities, February 2026 — as reported by Rynek Zdrowia"),
        ("Puls Medycyny: скільки лікарів заробляють понад 100 тис. — дані AOTMiT", "Puls Medycyny: how many doctors earn over 100k — AOTMiT data"),
        ("Rzeczpospolita: голова AOTMiT про реальні заробітки лікарів", "Rzeczpospolita: head of AOTMiT on doctors' real earnings"),
        ("НІЛ, Raport CAP 2025 — наміри лікарів щодо лімітів (CAWI, 631 повна анкета)", "NIL, CAP 2025 report — doctors' intentions on the limits (CAWI, 631 complete responses)"),
        ("НІЛ, Raport 3XM — форми зайнятості лікарів (5599 респондентів)", "NIL, 3XM report — doctors' forms of employment (5,599 respondents)"),
        ("НІЛ і Uczelnia Łazarskiego, пілотне дослідження зайнятості, 2022, n=248 (за матеріалами НІЛ)", "NIL and Lazarski University, pilot employment study, 2022, n=248 (per NIL materials)"),
        ("Петиція фонду до Міністерства здоров'я, 15.06.2026 (674 особи з доходом > 100 тис.), gov.pl", "Foundation petition to the Ministry of Health, 15.06.2026 (674 people earning > 100k), gov.pl"),
        ("— короткострокова еластичність ≈ 0,3", "— short-run elasticity ≈ 0.3"), ("— низька агрегована еластичність", "— low aggregate elasticity"), ("— малі від'ємні еластичності", "— small negative elasticities"), ("президент Кароль Навроцький підписав закон про контроль оплати лікарів", "President Karol Nawrocki signed the law on control of doctors' pay"), (": нові випадки й смерті від раку, 2023", ": new cancer cases and deaths, 2023"), (": Barometr WHC — середня черга 4,2 міс. (заміри X–XI 2024)", ": Barometr WHC — average wait 4.2 months (measured X–XI 2024)"), (": рефінансування онкології у 2025 році — 26,8 млрд зл (МОЗ)", ": cancer treatment reimbursement in 2025 — 26.8 bn zł (Ministry of Health)"), ("— межі воєводств для карти (спрощено)", "— voivodeship boundaries for the map (simplified)")],
 "pl": [("— урядовий проєкт з обґрунтуванням і OSR", "— projekt rządowy z uzasadnieniem i OSR"), ("— звіт комісії й поправки", "— sprawozdanie komisji i poprawki"),
        ("— ухвала Сенату з 31 поправкою", "— uchwała Senatu z 31 poprawkami"), ("Сейм РП, голосування: засідання 67 (22.10.2026) і 69 (19.11.2026), API Sejmu", "Sejm RP, głosowania: posiedzenia 67 (22.10.2026) i 69 (19.11.2026), API Sejmu"),
        ("3193 і 3193-A", "3193 i 3193-A"), ("Сейм РП, друк", "Sejm RP, druk"), ("— 4950 зл", "— 4950 zł"), ("— зведення станом на 30.11.2026", "— zestawienie na 30.11.2026"),
        ("змінна 72305 — населення воєводств 2025", "zmienna 72305 — ludność województw 2025"),
        ("AOTMiT, дані про оплату в закладах з договором NFZ, лютий 2026 — переказ Rynek Zdrowia", "AOTMiT, dane o wynagrodzeniach w placówkach z umową z NFZ, luty 2026 — za Rynkiem Zdrowia"),
        ("Puls Medycyny: скільки лікарів заробляють понад 100 тис. — дані AOTMiT", "Puls Medycyny: ilu lekarzy zarabia ponad 100 tys. — dane AOTMiT"),
        ("Rzeczpospolita: голова AOTMiT про реальні заробітки лікарів", "Rzeczpospolita: prezes AOTMiT o prawdziwych zarobkach lekarzy"),
        ("НІЛ, Raport CAP 2025 — наміри лікарів щодо лімітів (CAWI, 631 повна анкета)", "NIL, Raport CAP 2025 — zamiary lekarzy wobec limitów (CAWI, 631 pełnych ankiet)"),
        ("НІЛ, Raport 3XM — форми зайнятості лікарів (5599 респондентів)", "NIL, Raport 3XM — formy zatrudnienia lekarzy (5599 respondentów)"),
        ("НІЛ і Uczelnia Łazarskiego, пілотне дослідження зайнятості, 2022, n=248 (за матеріалами НІЛ)", "NIL i Uczelnia Łazarskiego, pilotażowe badanie zatrudnienia, 2022, n=248 (wg materiałów NIL)"),
        ("Петиція фонду до Міністерства здоров'я, 15.06.2026 (674 особи з доходом > 100 тис.), gov.pl", "Petycja fundacji do Ministerstwa Zdrowia, 15.06.2026 (674 osoby z dochodem > 100 tys.), gov.pl"),
        ("— короткострокова еластичність ≈ 0,3", "— krótkookresowa elastyczność ≈ 0,3"), ("— низька агрегована еластичність", "— niska elastyczność zagregowana"), ("— малі від'ємні еластичності", "— małe ujemne elastyczności"), ("президент Кароль Навроцький підписав закон про контроль оплати лікарів", "prezydent Karol Nawrocki podpisał ustawę o kontroli wynagrodzeń lekarzy"), (": нові випадки й смерті від раку, 2023", ": nowe zachorowania i zgony z powodu raka, 2023"), (": Barometr WHC — середня черга 4,2 міс. (заміри X–XI 2024)", ": Barometr WHC — średni czas oczekiwania 4,2 mies. (pomiary X–XI 2024)"), (": рефінансування онкології у 2025 році — 26,8 млрд зл (МОЗ)", ": refundacja onkologii w 2025 — 26,8 mld zł (MZ)"), ("— межі воєводств для карти (спрощено)", "— granice województw do mapy (uproszczone)")],
}
METHOD = {
 "en": """
<p><b>What the model is.</b> A calibrated synthetic population plus a scenario model. Not a reconstruction of real doctors: we do not know who exactly works how much. We know published shares and medians and build a population that reproduces them.</p>
<p><b>Population.</b> 141,193 doctors (GUS 2024). Specialty from the CRL as of 30.11.2026, voivodeship from the CRL, age from the CRL age structure with reduced weight for 66+. Number of employers from the NIL–Lazarski pilot. Hours: a log-t distribution, with median and share above 60 h/week fitted to Deloitte 2026. Rates set so that the median specialist contract and the share of contracts above 100k match AOTMiT. Three versions of the joint structure (hours tail, link between number of contracts and hours, rate–hours correlation 0–0.6) share the same marginals.</p>
<p><b>The law.</b> A legal engine in Python and JavaScript: 2 FTEs (annual average 2 × 2008/12 h; the law counts monthly), 1/20 of the minimum wage per hour, 8 or 12 minimum wages per FTE of a contract, 16 minimum wages in total from the NFZ, ¼ FTE in a hospital. Covered by 8 tests.</p>
<p><b>Behaviour.</b> Each affected doctor picks one of four (multinomial logit): accept, reallocate to private, partly leave the NFZ, leave the profession. Whether a doctor changes anything at all depends on how hard the law bites: after a small cut (a few per cent of pay or hours) most simply accept it. The choice among the other options depends on how hard they are cut, the specialty's private index and age 65+. The remaining hours respond to the rate change with an elasticity from the literature (−0.1…0.3).</p>
<p><b>Providers.</b> Part of the lost hours is replaced: 2027 — 0–30%, 2028 — 10–50%, 2030 — 20–70%. NFZ President waivers (up to 25% of excesses) only in shortage specialties and only in 2027.</p>
<p><b>Uncertainty.</b> Latin hypercube over 26 continuous parameters, uniform within the register ranges, three populations × three behavioural models × two readings of the hours cap. Sensitivity: PRCC and Sobol indices on a quadratic emulator.</p>
<p><b>Checks.</b> Calibration ≠ prediction. Calibration targets are shown in section 02. Comparison with estimates the model did not use: the number of doctors with NFZ income above 100k (the AOTMiT estimate partly comes from the same dataset as the calibration targets) and intentions from the NIL survey (a different draft of the law, multiple answers).</p>
<p><b>What the model cannot do.</b> It does not model new graduates, migration, changes to the law or specific hospitals. Queues and cancer outcomes (section 06·1) are a rough chain «lost hours → longer wait → risk», with no rebalancing of queues between providers: an upper estimate under these assumptions. Rates by specialty are expert estimates; the private-market index comes from the RPWDL register of practices. The forecast for private chains (section 07·1) is computed on top of the runs and does not change the model.</p>
<p><b>What we took from ChatGPT's advice.</b> The name of the method, three alternative populations, a counterfactual scenario, separate budgets, an assumptions register with quality grades, a frozen forecast. Not taken: numbers it offered without sources.</p>
""",
 "pl": """
<p><b>Czym jest model.</b> Skalibrowana populacja syntetyczna plus model scenariuszowy. Nie jest to rekonstrukcja prawdziwych lekarzy: nie wiemy, kto konkretnie ile pracuje. Znamy opublikowane udziały i mediany i budujemy zbiorowość, która je odtwarza.</p>
<p><b>Populacja.</b> 141 193 lekarzy (GUS 2024). Specjalność wg CRL na 30.11.2026, województwo wg CRL, wiek wg struktury wieku w CRL z obniżoną wagą 66+. Liczba pracodawców wg pilotażu NIL i Łazarskiego. Godziny — rozkład log-t, mediana i udział powyżej 60 godz./tydz. dopasowane do Deloitte 2026. Stawki tak, by mediana umowy specjalisty i udział umów powyżej 100 tys. zgadzały się z AOTMiT. Trzy warianty struktury łącznej (ogon godzin, związek liczby umów z godzinami, korelacja stawki i godzin 0–0,6) mają te same rozkłady brzegowe.</p>
<p><b>Ustawa.</b> Silnik prawny w Pythonie i JavaScripcie: 2 etaty (średniorocznie 2 × 2008/12 godz.; ustawa liczy miesięcznie), 1/20 płacy minimalnej za godzinę, 8 lub 12 płac minimalnych na etat umowy, 16 płac minimalnych łącznie z NFZ, ¼ etatu w szpitalu. Pokryty 8 testami.</p>
<p><b>Zachowanie.</b> Każdy objęty wybiera jedną z czterech opcji (wielomianowy logit): zaakceptować, przenieść do prywatnego, częściowo wyjść z NFZ, odejść z zawodu. To, czy lekarz w ogóle coś zmienia, zależy od siły cięcia: przy małym cięciu (kilka procent wynagrodzenia lub godzin) większość po prostu je przyjmuje. Wybór między pozostałymi opcjami zależy od siły cięcia, indeksu prywatnego specjalności i wieku 65+. Pozostałe godziny reagują na zmianę stawki z elastycznością z literatury (−0,1…0,3).</p>
<p><b>Placówki.</b> Część utraconych godzin jest zastępowana: 2027 — 0–30%, 2028 — 10–50%, 2030 — 20–70%. Odstępstwa Prezesa NFZ (do 25% przekroczeń) tylko w specjalnościach deficytowych i tylko w 2027.</p>
<p><b>Niepewność.</b> Hiperkostka łacińska po 26 parametrach ciągłych, rozkłady jednostajne w zakresach rejestru, trzy populacje × trzy modele zachowań × dwa odczytania limitu godzin. Wrażliwość — PRCC i indeksy Sobola na kwadratowym emulatorze.</p>
<p><b>Sprawdzenie.</b> Kalibracja ≠ prognoza. Cele kalibracji pokazano w rozdziale 02. Porównanie z szacunkami, których model nie używał: liczba lekarzy z dochodem z NFZ powyżej 100 tys. (szacunek AOTMiT częściowo z tego samego zbioru co cele kalibracji) i zamiary z ankiety NIL (inna wersja ustawy, wiele odpowiedzi).</p>
<p><b>Czego model nie umie.</b> Nie modeluje nowych absolwentów, migracji, zmian ustawy ani konkretnych szpitali. Kolejki i skutki onkologiczne (rozdział 06·1) to zgrubny łańcuch «utracone godziny → dłuższe czekanie → ryzyko», bez przesuwania kolejek między placówkami: górny szacunek przy tych założeniach. Stawki według specjalności to oceny eksperckie; indeks rynku prywatnego pochodzi z rejestru praktyk RPWDL. Prognoza dla sieci prywatnych (rozdział 07·1) liczona jest na podstawie przebiegów i nie zmienia samego modelu.</p>
<p><b>Co wzięliśmy z porad ChatGPT.</b> Nazwę metody, trzy alternatywne populacje, scenariusz kontrfaktyczny, osobne budżety, rejestr założeń z ocenami jakości, zamrożoną prognozę. Nie wzięliśmy: liczb, które proponował bez źródeł.</p>
""",
}
TIMELINE = {  # short, t, date — same order as build.py timeline
 "en": [("Sejm: 3rd reading", "229 for, 144 against, 67 abstained. Amendments 4, 8, 9, 15, 20+25, 24, 27, 28 adopted; Razem's amendments on private hours rejected."),
        ("Senate: 31 amendments", "Among others: ¼ FTE instead of ½; termination without notice only on refusing the pay change; the chapter on NFZ bans removed."),
        ("Sejm accepts amendments", "All Senate amendments accepted except No. 15."), ("President signs", "The law is signed."),
        ("Publication", "As of 12.12.2026 the law is not yet in Dz.U. The date is our estimate."),
        ("Entry into force", "1 month after publication. Estimate."), ("End of adjustment", "6 months to change contracts. Estimate.")],
 "pl": [("Sejm: III czytanie", "229 za, 144 przeciw, 67 wstrzymało się. Przyjęto poprawki 4, 8, 9, 15, 20+25, 24, 27, 28; poprawki Razem o godzinach prywatnych odrzucono."),
        ("Senat: 31 poprawek", "M.in.: ¼ etatu zamiast ½; rozwiązanie bez wypowiedzenia tylko przy odmowie zmiany wynagrodzenia; usunięto rozdział o zakazach dla NFZ."),
        ("Sejm przyjmuje poprawki", "Przyjęto wszystkie poprawki Senatu z wyjątkiem nr 15."), ("Podpis prezydenta", "Ustawa podpisana."),
        ("Publikacja", "Na 12.12.2026 ustawy nie ma jeszcze w Dz.U. Data to nasz szacunek."),
        ("Wejście w życie", "Miesiąc po publikacji. Szacunek."), ("Koniec dostosowania", "6 miesięcy na zmianę umów. Szacunek.")],
}
SPEC = {
 "en": {"Анестезіологія та інтенсивна терапія": "Anaesthesiology and intensive care", "Внутрішні хвороби": "Internal medicine", "Кардіологія": "Cardiology",
        "Хірургія загальна й онкологічна": "General and oncological surgery", "Ортопедія і травматологія": "Orthopaedics and traumatology", "Акушерство і гінекологія": "Obstetrics and gynaecology",
        "Педіатрія": "Paediatrics", "Неонатологія": "Neonatology", "Сімейна медицина": "Family medicine", "Невідкладна медицина": "Emergency medicine",
        "Радіологія і ядерна медицина": "Radiology and nuclear medicine", "Офтальмологія": "Ophthalmology", "Психіатрія": "Psychiatry", "Неврологія": "Neurology",
        "Онкологія і гематологія": "Oncology and haematology", "Отоларингологія": "Otolaryngology", "Дерматологія": "Dermatology", "Урологія": "Urology",
        "Високоспеціалізована хірургія": "Highly specialised surgery", "Патоморфологія й лабораторія": "Pathomorphology and laboratory", "Геріатрія": "Geriatrics",
        "Інші консервативні": "Other non-surgical", "Без спеціалізації / в процесі": "No specialty / in training"},
 "pl": {"Анестезіологія та інтенсивна терапія": "Anestezjologia i intensywna terapia", "Внутрішні хвороби": "Choroby wewnętrzne", "Кардіологія": "Kardiologia",
        "Хірургія загальна й онкологічна": "Chirurgia ogólna i onkologiczna", "Ортопедія і травматологія": "Ortopedia i traumatologia", "Акушерство і гінекологія": "Położnictwo i ginekologia",
        "Педіатрія": "Pediatria", "Неонатологія": "Neonatologia", "Сімейна медицина": "Medycyna rodzinna", "Невідкладна медицина": "Medycyna ratunkowa",
        "Радіологія і ядерна медицина": "Radiologia i medycyna nuklearna", "Офтальмологія": "Okulistyka", "Психіатрія": "Psychiatria", "Неврологія": "Neurologia",
        "Онкологія і гематологія": "Onkologia i hematologia", "Отоларингологія": "Otorynolaryngologia", "Дерматологія": "Dermatologia", "Урологія": "Urologia",
        "Високоспеціалізована хірургія": "Chirurgia wysokospecjalistyczna", "Патоморфологія й лабораторія": "Patomorfologia i laboratorium", "Геріатрія": "Geriatria",
        "Інші консервативні": "Inne zachowawcze", "Без спеціалізації / в процесі": "Bez specjalizacji / w trakcie"},
}
CHROME = {
 "uk": dict(title="Ліміти для медиків", brand="Ліміти для медиків", toc=["Коротко","Чому","Закон","Сьогодні","Кого зачепить","Реакції","Спеціальності","Регіони","Пацієнти","Хвороби й години","Гроші","Приватні мережі","Невизначеність","Прогноз","Медсестри","Обговорення","Калькулятор","Припущення","Джерела"],
            hero_alt="Нічний лікарняний коридор, на стіні графік чергувань з порожніми клітинками", ins_alt="Медсестринський пост уночі: на столі два бейджі від двох різних лікарень", sections="Розділи"),
 "en": dict(title="Limits for medics", brand="Limits for medics", toc=["In brief","Why","The law","Today","Who","Reactions","Specialties","Regions","Patients","Disease vs hours","Money","Private chains","Uncertainty","Forecast","Nurses","Discussion","Calculator","Assumptions","Sources"],
            hero_alt="A hospital corridor at night, a duty roster with empty cells on the wall", ins_alt="A nurses' station at night: two badges from two different hospitals on the desk", sections="Sections"),
 "pl": dict(title="Limity dla medyków", brand="Limity dla medyków", toc=["W skrócie","Dlaczego","Ustawa","Dziś","Kogo","Reakcje","Specjalności","Regiony","Pacjenci","Choroby a godziny","Pieniądze","Sieci prywatne","Niepewność","Prognoza","Pielęgniarki","Dyskusja","Kalkulator","Założenia","Źródła"],
            hero_alt="Nocny korytarz szpitalny, na ścianie grafik dyżurów z pustymi polami", ins_alt="Dyżurka pielęgniarek nocą: na biurku dwa identyfikatory z dwóch różnych szpitali", sections="Rozdziały"),
}
