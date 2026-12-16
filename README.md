# Lekarze pod limitem

Mikrosymulacja skutków polskiej ustawy ograniczającej godziny pracy i wynagrodzenia lekarzy w placówkach z umową z NFZ (2 etaty / 320 godz. miesięcznie, 1/20 płacy minimalnej za godzinę, 16 płac minimalnych miesięcznie, zasada ¼ etatu, wyłączenia, kontrola NFZ).

- **Artykuł:** https://artemzh.github.io/lekarze-pod-limitem/
- **Interaktywny dashboard (1860 przebiegów modelu z 2000 wylosowanych, filtry, jeden ekran):** https://artemzh.github.io/lekarze-pod-limitem/dashboard.html — klik w specjalność oznaczoną ◧ przemalowuje mapę danymi MZ (lekarze na 100 tys. mieszkańców lub pacjenci NFZ na lekarza); klik w województwo przypina kartę.
- **Artykuł w PDF:** [`exports/limity-dla-medykow-pl.pdf`](exports/limity-dla-medykow-pl.pdf)
- **Pakiet replikacyjny (kod, dane, wyniki; Zenodo, DOI 10.5281/zenodo.25214998):** https://doi.org/10.5281/zenodo.25214998

Stan danych: 30.11–12.12.2026. **Wersja raportu 3.5 z 16.12.2026** (tag [`v3.5`](https://github.com/ArtemZh/lekarze-pod-limitem/tree/v3.5)). Prognoza v3.0 bez zmian (tag [`v3.0`](https://github.com/ArtemZh/lekarze-pod-limitem/tree/v3.0)); wersje 3.1–3.4 poprawiają tekst i źródła po recenzjach ASTRA 4–6, wersja 3.5 dodaje DOI archiwum na Zenodo, kod i diagnostyka — commit 290df27, kontrola wag — `results/weighted_check.json`.

Autorzy: Artem Zh. i Anton. Niezależne badanie. Finansowanie: brak. Konflikt interesów: brak. Przy pracy użyto narzędzi AI (Claude, ChatGPT, Gemini); oświadczenie — w rozdziale 13 artykułu.

Języki stron: polski (domyślnie), ukraiński i angielski — przełącznik UK / EN / PL w nagłówku albo `?lang=uk|en|pl` w adresie. PDF jest po polsku.

## Wyniki w skrócie

Mediana oraz 5. i 95. percentyl z 1860 przebiegów Monte Carlo (po 60 000 syntetycznych lekarzy; 7% wylosowanych przebiegów odrzucono, bo nie odtwarzały udziału umów powyżej 100 tys. zł z dokładnością ±10%). Zakres P5–P95 opisuje rozrzut między scenariuszami, a nie prawdopodobieństwo:

| Wskaźnik | Mediana | P5–P95 |
|---|---|---|
| Utrata godzin lekarzy w NFZ, 2028 | 3,7% | 2,1–7,0% |
| …model A / B / C (osobno) | 3,2% / 3,6% / 4,7% | |
| Lekarze objęci co najmniej jednym limitem | 38 tys. | 30–48 tys. |
| …w tym z dochodem z NFZ poniżej 100 tys. zł miesięcznie | 35 tys. | 27–45 tys. |
| Przekraczający limit godzin w co najmniej jednym miesiącu (odczyt miesięczny, analiza wrażliwości) | 28 tys. | 22–34 tys. |
| Utracone etaty, 2028 | 7,0 tys. | 3,9–13,2 tys. |
| Zmiana dochodu lekarzy z NFZ, rocznie | −8,2 mld zł | −12,3…−5,5 mld zł |
| …w tym niższa stawka za tę samą pracę | −4,3 mld zł | −6,3…−2,9 mld zł |
| Nowy dochód prywatny lekarzy (opłacony przez pacjentów) | 1,4 mld zł | 0,6–3,0 mld zł |
| Mediana straty objętego lekarza | 18% wynagrodzenia z NFZ | 13–32% |
| Przyrost zaległości do końca 2028 (eksperyment, nie czas oczekiwania) | 0,4 mies. pracy | 0,2–0,8 mies. |

Skutków zdrowotnych (zgonów, kosztów leczenia) model nie szacuje. Prognoza zamrożona 12.12.2026 przed recenzją jest pod tagiem [`v1-2026-12-12`](https://github.com/ArtemZh/lekarze-pod-limitem/tree/v1-2026-12-12).

**Licencja.** Kod: MIT (`LICENSE`). Tekst, wykresy i dane pochodne: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); pliki źródłowe na pierwotnych warunkach.

**Najważniejsze założenia:** luka „zamiar → działanie” (PRI-29) i tempo zastępstw (PRI-06). W osobnym eksperymencie parowanym (421 przebiegów × 30 000 lekarzy, `python -m model.experiments` → `results/experiments.json`) bez luki mediana utraty godzin rośnie z 3,8% do 5,2%; bez zastępstw do 5,4%. Kroki, efekty pojedyncze, macierz PRI-29 × PRI-06 i szum symulacji — w rozdziale 09.

„Udział przebiegów” to udział kombinacji założeń, a nie prawdopodobieństwo. Większość z 32 parametrów to założenia autorów (klasa E) — ich zakresy są w `model/params.py` i w rejestrze na stronie. Indeks rynku prywatnego według specjalności liczony jest z rejestru praktyk RPWDL (`model/private_index.py`).

Rozdział 07·1 „Sieci prywatne” liczy, ile nowych pieniędzy trafi do sektora prywatnego i jak zmieni się zysk czterech sieci (LUX MED, Medicover, PZU Zdrowie, Enel-Med; Diagnostyka — tylko w tabeli, bo laboratoria nie sprzedają godzin lekarzy). Nowe pieniądze to mniejsza z dwóch wielkości: ile godzin lekarze chcą sprzedać prywatnie i ile wizyt pacjenci są gotowi opłacić (część świadczeń NFZ, które znikną po zastępstwach). We wszystkich przebiegach granicę wyznaczają pacjenci.

## Struktura

| Folder | Zawartość |
|---|---|
| `model/` | Model: `legal.py` (reguły ustawy), `params.py` (parametry, zakresy, źródła), `simulate.py` (jeden przebieg), `run_mc.py` (2000 przebiegów, wrażliwość Sobola, zbieżność), `experiments.py` (eksperyment parowany: kroki, efekty pojedyncze, macierz, szum), `private_index.py` (indeks rynku prywatnego z RPWDL), `private_market.py` (sieci prywatne: przychody i zysk) |
| `dash/` | Rozdział „Gdzie chorób dużo, a godzin mało”: pobieranie otwartych danych (NFZ, GUS BDL, KRN, MZ) i 15 par choroba → specjalność; `nfz_players.py` — umowy NFZ 2025 sieci prywatnych |
| `data/` | Zrzuty danych źródłowych (druki Sejmu i Senatu, CRL, NIL, AOTMiT, granice województw). `data/raw/dash/` i `data/raw/rpwdl/` (dane osobowe z RPWDL — zapisujemy tylko zagregowane liczby) nie są w repozytorium — adresy i sumy sha256 są w `MANIFEST.json` |
| `results/` | Wyniki modelu: `mc.json`, `runs.csv` (przebiegi × wskaźniki), `v1/` (wyniki pierwszej, wycofanej wersji), `runs_breakdown.json` (specjalności i województwa w każdym przebiegu), `dash.json`, `nurses.json` |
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
