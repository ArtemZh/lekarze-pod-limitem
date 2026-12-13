# Lekarze pod limitem

Mikrosymulacja skutków polskiej ustawy ograniczającej godziny pracy i wynagrodzenia lekarzy w placówkach z umową z NFZ (2 etaty / 320 godz. miesięcznie, 1/20 płacy minimalnej za godzinę, 16 płac minimalnych miesięcznie, zasada ¼ etatu, wyłączenia, kontrola NFZ).

- **Artykuł:** https://artemzh.github.io/lekarze-pod-limitem/
- **Interaktywny dashboard (1990 przebiegów modelu z 2000 wylosowanych, filtry, jeden ekran):** https://artemzh.github.io/lekarze-pod-limitem/dashboard.html — klik w specjalność oznaczoną ◧ przemalowuje mapę danymi MZ (lekarze na 100 tys. mieszkańców lub pacjenci NFZ na lekarza); klik w województwo przypina kartę.
- **Artykuł w PDF:** [`exports/limity-dla-medykow-pl.pdf`](exports/limity-dla-medykow-pl.pdf)
- **Zbiór danych (ZIP, 26 MB):** https://drive.google.com/file/d/1PcDMWhAN25vMBVeKR84qcAMGkXE7uysG/view?usp=sharing

Stan danych: 30.11–12.12.2026. **Wersja 2.7 z 13.12.2026, po recenzji.** Wersja 1 z 12.12.2026 jest zamrożona: tag [`v1-2026-12-12`](https://github.com/ArtemZh/lekarze-pod-limitem/tree/v1-2026-12-12), wyniki w `results/v1/`.

Autorzy: Artem Zh. i Anton. Niezależne badanie, bez finansowania i bez konfliktu interesów. Przy pracy użyto narzędzi AI (Claude, ChatGPT, Gemini); oświadczenie — w rozdziale 13 artykułu.

Języki stron: polski (domyślnie), ukraiński i angielski — przełącznik UK / EN / PL w nagłówku albo `?lang=uk|en|pl` w adresie. PDF jest po polsku.

## Wyniki w skrócie

Mediana i przedział 5–95% z 1990 przebiegów Monte Carlo (po 60 000 syntetycznych lekarzy; 0,5% wylosowanych przebiegów odrzucono, bo nie odtwarzały udziału umów powyżej 100 tys. zł z dokładnością ±10%):

| Wskaźnik | Wersja 2 (13.12) | 5–95% | Wersja 1 (12.12) |
|---|---|---|---|
| Utrata godzin lekarzy w NFZ, 2028 | 3,6% | 2,1–6,9% | 5,1% |
| …model A / B / C (osobno) | 3,2% / 3,4% / 4,5% | | — |
| Lekarze objęci co najmniej jednym limitem | 36 tys. | 27–46 tys. | 34 tys. |
| Utracone etaty, 2028 | 6,8 tys. | 4,0–12,8 tys. | 9,5 tys. |
| Zmiana dochodu lekarzy z NFZ, rocznie | −7,7 mld zł | −11,7…−5,1 mld zł | −10,2 mld zł |
| …w tym niższa stawka za tę samą pracę | −4,0 mld zł | −6,1…−2,7 mld zł | — |
| Nowy dochód prywatny lekarzy (opłacony przez pacjentów) | 1,3 mld zł | 0,6–2,8 mld zł | 4,8 mld zł* |
| Mediana straty objętego lekarza | 17% wynagrodzenia z NFZ | 12–31% | — |
| Dłuższa kolejka do specjalisty do końca 2028 (górny szacunek) | 0,4 mies. | 0,2–0,8 mies. | 0,6 mies. |
| Dodatkowe opóźnienie diagnostyki raka | 0,3 tyg. | 0,05–0,8 tyg. | 0,6 tyg. |
| Dodatkowe zgony na nowotwory, roczna kohorta | hipoteza, bez jednej liczby | kilkanaście – ok. 250 | ok. 180 |
| Nowe pieniądze w sektorze prywatnym, 2028 | 2,3 mld zł | 1,1–5,2 mld zł | 3,3 mld zł |
| Zmiana zysku operacyjnego LUX MED, 2028 | +32 mln zł | +12–83 mln zł | +45 mln zł |

\* W wersji 1 była to wartość godzin, które lekarze chcieliby sprzedać, a nie to, co zapłacą pacjenci.

**Wersje i tagi.** Każda opublikowana wersja ma własny numer i tag: `v1-2026-12-12` (prognoza zamrożona), [`v2.0`](https://github.com/ArtemZh/lekarze-pod-limitem/tree/v2.0) (pierwsza runda recenzji), [`v2.1`](https://github.com/ArtemZh/lekarze-pod-limitem/tree/v2.1) (druga: rozkład spadku, NFZ, DiLO od ~0), [`v2.2`](https://github.com/ArtemZh/lekarze-pod-limitem/tree/v2.2) (trzecia: źródła DiLO, 26,8 mld zł jako refundacja, 1990 z 2000 przebiegów), [`v2.3`](https://github.com/ArtemZh/lekarze-pod-limitem/tree/v2.3) (czwarta: numeracja wersji, dashboard 1990 przebiegów w PDF, rozporządzenie AOS cytowane jako t.j. Dz.U. 2016 poz. 357 ze zm.), [`v2.4`](https://github.com/ArtemZh/lekarze-pod-limitem/tree/v2.4) (przygotowanie preprintu: oświadczenia o komisji etycznej i dostępności danych, PDF po angielsku `exports/caps-physicians-poland-en.pdf`), [`v2.5`](https://github.com/ArtemZh/lekarze-pod-limitem/tree/v2.5) (piąta: abstrakt strukturalny w PDF, korekta wersji angielskiej i nowy tytuł EN, licencja, wydanie IMRaD dla medRxiv z listą STRESS-ABS i podsumowaniem ODD `exports/caps-physicians-poland-medrxiv.pdf`), [`v2.6`](https://github.com/ArtemZh/lekarze-pod-limitem/tree/v2.6) (szósta: objaśnienie etykiet, statyczne podpisy w PDF, numeracja rycin, tabel i odwołań [n], cel badania i schemat modelu w wydaniu medRxiv, wyniki z Metod przeniesione do Results, `requirements.txt`), [`v2.7`](https://github.com/ArtemZh/lekarze-pod-limitem/tree/v2.7) (redakcja językowa PL, EN i UK skillem Humanizer, bez zmian treści i liczb). Liczby modelu w 2.1–2.7 są te same.

**Licencja.** Kod: MIT (`LICENSE`). Tekst, wykresy i dane pochodne: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); pliki źródłowe na pierwotnych warunkach.

**Skąd spadek z 5,1% do 3,6%:** prawie w całości z nowego założenia „zamiar → działanie” (bez niego 5,0%); rozkład w `results/decompose.json` i w rozdziale 09.

**Co zmieniła recenzja (wersja 2):** poprawione podwójne liczenie straty u lekarzy objętych łącznym pułapem 16 płac minimalnych; dochód prywatny ograniczony popytem pacjentów (część niesprzedanych godzin wraca do NFZ); kalibracja przez szukanie pierwiastka i odrzucanie przebiegów (history matching); luka zamiar → działanie; umowy „za procedurę”; podwykonawstwo w radiologii i patomorfologii jako niepewność prawna; onkologia przez diagnostykę (ścieżka DiLO, z pierwszeństwem pacjentów z kartą) i kohorta bez C44 (166 491); mapa z przełącznikiem bez założenia regionalnego; tabela prognozy z kolumnami v1 i v2; oświadczenie o autorach i użyciu AI; ilustracje AI tylko na stronie, z podpisem.

„Udział przebiegów” to udział kombinacji założeń, a nie prawdopodobieństwo. Większość z 31 parametrów to założenia autorów (klasa E) — ich zakresy są w `model/params.py` i w rejestrze na stronie. Indeks rynku prywatnego według specjalności liczony jest z rejestru praktyk RPWDL (`model/private_index.py`).

Rozdział 07·1 „Sieci prywatne” liczy, ile nowych pieniędzy trafi do sektora prywatnego i jak zmieni się zysk czterech sieci (LUX MED, Medicover, PZU Zdrowie, Enel-Med; Diagnostyka — tylko w tabeli, bo laboratoria nie sprzedają godzin lekarzy). Nowe pieniądze to mniejsza z dwóch wielkości: ile godzin lekarze chcą sprzedać prywatnie i ile wizyt pacjenci są gotowi opłacić (część świadczeń NFZ, które znikną po zastępstwach). We wszystkich przebiegach granicę wyznaczają pacjenci.

## Struktura

| Folder | Zawartość |
|---|---|
| `model/` | Model: `legal.py` (reguły ustawy), `params.py` (parametry, zakresy, źródła), `simulate.py` (jeden przebieg), `run_mc.py` (2000 przebiegów, wrażliwość Sobola, zbieżność), `private_index.py` (indeks rynku prywatnego z RPWDL), `private_market.py` (sieci prywatne: przychody i zysk) |
| `dash/` | Rozdział „Gdzie chorób dużo, a godzin mało”: pobieranie otwartych danych (NFZ, GUS BDL, KRN, MZ) i 15 par choroba → specjalność; `nfz_players.py` — umowy NFZ 2025 sieci prywatnych |
| `data/` | Zrzuty danych źródłowych (druki Sejmu i Senatu, CRL, NIL, AOTMiT, granice województw). `data/raw/dash/` i `data/raw/rpwdl/` (dane osobowe z RPWDL — zapisujemy tylko zagregowane liczby) nie są w repozytorium — adresy i sumy sha256 są w `MANIFEST.json` |
| `results/` | Wyniki modelu: `mc.json`, `runs.csv` (przebiegi × wskaźniki), `v1/` (zamrożone wyniki wersji 1), `runs_breakdown.json` (specjalności i województwa w każdym przebiegu), `dash.json`, `nurses.json` |
| `web/` | Tekst artykułu (`body.pl.html`), wykresy (`app.js`, `dash-app.js`), style, skrypty budowania |
| `docs/` | Gotowe strony (GitHub Pages): `index.html` — artykuł, `dashboard.html` — dashboard |
| `datasets/` | Spis wszystkich plików danych (`INDEX.csv`, `README.md`); same pliki — w archiwum na Google Drive |
| `tests/` | Testy reguł ustawy i danych |

## Jak uruchomić

Python 3.12+ oraz `numpy`, `pandas`, `scipy`, `SALib`, `pytest`.

```bash
python -m venv .venv && .venv/bin/pip install -r requirements.txt   # wersje przypięte (Python 3.14.8)
.venv/bin/python -m model.private_index   # wymaga eksportu RPWDL w data/raw/rpwdl/ipl/
.venv/bin/python -m model.run_mc          # 2000 przebiegów × 60 000 agentów, ok. 5 min na 8 rdzeniach
.venv/bin/python -m model.private_market  # sieci prywatne → results/private_market.json
.venv/bin/python -m dash.build_json       # wymaga pobranych danych (dash/fetch.py)
.venv/bin/python web/build.py             # → docs/index.html
.venv/bin/python web/build_dash.py        # → docs/dashboard.html
.venv/bin/python -m pytest -q tests
```

PDF (dokument A4 ze stroną tytułową, spisem treści i numeracją stron) powstaje z opublikowanej strony przez Chrome w trybie headless:

```bash
"Google Chrome" --headless=new --remote-debugging-port=9333 --user-data-dir=/tmp/chr &
node web/make_pdf.mjs https://artemzh.github.io/lekarze-pod-limitem/ exports/limity-dla-medykow-pl.pdf
node web/make_pdf.mjs "https://artemzh.github.io/lekarze-pod-limitem/?lang=en" exports/caps-physicians-poland-en.pdf   # wersja angielska
node web/make_pdf.mjs "https://artemzh.github.io/lekarze-pod-limitem/?lang=en" exports/caps-physicians-poland-medrxiv.pdf 9333 medrxiv   # wydanie IMRaD dla medRxiv
```

Losowanie jest deterministyczne (Latin Hypercube, ziarno 2026): ponowne uruchomienie daje te same wyniki.

## Źródła

Pełna lista z linkami jest na końcu artykułu i w `datasets/README.md`. Najważniejsze: druki Sejmu 3157, 3193, 3337, 3389; Centralny Rejestr Lekarzy (NIL); AOTMiT (wynagrodzenia, luty 2026); Deloitte 2026; raporty NIL (CAP 2025, 3XM, „Lekarz przyszłości”); NFZ i GUS przez dane.gov.pl i BDL; KRN; Barometr WHC; RPWDL (praktyki lekarskie); CBOS 69/2025; sprawozdania LUX MED, Medicover, PZU, Enel-Med, Diagnostyka; Eurofound (Węgry 2021) i HSE (Irlandia, kontrakt POCC23).

Dane źródłowe należą do ich wydawców. Teksty prasowe nie są tu kopiowane — tylko linkowane.

Uwaga: w kodzie Pythona zostały ukraińskie etykiety — to klucze warstwy tłumaczeń (wersje polskie i angielskie są w `web/i18n_data.py`, teksty artykułu w `web/body.pl.html`, `web/body.html`, `web/body.en.html`). Dane w `datasets/` są po polsku.
