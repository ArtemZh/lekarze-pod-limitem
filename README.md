# Lekarze pod limitem

Mikrosymulacja skutków polskiej ustawy ograniczającej godziny pracy i wynagrodzenia lekarzy w placówkach z umową z NFZ (2 etaty / 320 godz. miesięcznie, 1/20 płacy minimalnej za godzinę, 16 płac minimalnych miesięcznie, zasada ¼ etatu, wyłączenia, kontrola NFZ).

- **Artykuł:** https://artemzh.github.io/lekarze-pod-limitem/
- **Interaktywny dashboard (2000 przebiegów modelu, filtry, jeden ekran):** https://artemzh.github.io/lekarze-pod-limitem/dashboard.html — klik w specjalność oznaczoną ◧ przemalowuje mapę danymi MZ (lekarze na 100 tys. mieszkańców lub pacjenci NFZ na lekarza); klik w województwo przypina kartę.
- **Artykuł w PDF:** [`exports/limity-dla-medykow-pl.pdf`](exports/limity-dla-medykow-pl.pdf)
- **Zbiór danych (ZIP, 26 MB):** https://drive.google.com/file/d/1PcDMWhAN25vMBVeKR84qcAMGkXE7uysG/view?usp=sharing

Stan danych: 30.11–12.12.2026. Wersja robocza.

Języki stron: polski (domyślnie), ukraiński i angielski — przełącznik UK / EN / PL w nagłówku albo `?lang=uk|en|pl` w adresie. PDF jest po polsku.

## Wyniki w skrócie

Mediana i przedział 5–95% z 2000 przebiegów Monte Carlo (po 15 000 syntetycznych lekarzy):

| Wskaźnik | Mediana | 5–95% |
|---|---|---|
| Utrata godzin lekarzy w NFZ, 2028 | 5,1% | 2,9–8,9% |
| Lekarze objęci co najmniej jednym limitem | 34 tys. | 25–41 tys. |
| Utracone etaty, 2028 | 9,5 tys. | 5,5–16,5 tys. |
| Dłuższa kolejka do specjalisty do końca 2028 | 0,6 mies. | 0,3–1,1 mies. |
| Dodatkowe zgony na nowotwory (5 lat) | ok. 180 | 55–520 |
| Nowe pieniądze w sektorze prywatnym, 2028 | 3,3 mld zł | 1,5–6,8 mld zł |
| Zmiana zysku operacyjnego LUX MED, 2028 | +45 mln zł | +17–108 mln zł |

„Udział przebiegów” to udział kombinacji założeń, a nie prawdopodobieństwo. 25 z 26 parametrów to założenia autora (klasa E) — ich zakresy są w `model/params.py` i w rejestrze na stronie. Indeks rynku prywatnego według specjalności liczony jest z rejestru praktyk RPWDL (`model/private_index.py`).

Rozdział 07·1 „Sieci prywatne” liczy, ile nowych pieniędzy trafi do sektora prywatnego i jak zmieni się zysk czterech sieci (LUX MED, Medicover, PZU Zdrowie, Enel-Med; Diagnostyka — tylko w tabeli, bo laboratoria nie sprzedają godzin lekarzy). Nowe pieniądze to mniejsza z dwóch wielkości: ile godzin lekarze chcą sprzedać prywatnie i ile wizyt pacjenci są gotowi opłacić (część świadczeń NFZ, które znikną po zastępstwach). We wszystkich przebiegach granicę wyznaczają pacjenci.

## Struktura

| Folder | Zawartość |
|---|---|
| `model/` | Model: `legal.py` (reguły ustawy), `params.py` (parametry, zakresy, źródła), `simulate.py` (jeden przebieg), `run_mc.py` (2000 przebiegów, wrażliwość Sobola, zbieżność), `private_index.py` (indeks rynku prywatnego z RPWDL), `private_market.py` (sieci prywatne: przychody i zysk) |
| `dash/` | Rozdział „Gdzie chorób dużo, a godzin mało”: pobieranie otwartych danych (NFZ, GUS BDL, KRN, MZ) i 15 par choroba → specjalność; `nfz_players.py` — umowy NFZ 2025 sieci prywatnych |
| `data/` | Zrzuty danych źródłowych (druki Sejmu i Senatu, CRL, NIL, AOTMiT, granice województw). `data/raw/dash/` i `data/raw/rpwdl/` (dane osobowe z RPWDL — zapisujemy tylko zagregowane liczby) nie są w repozytorium — adresy i sumy sha256 są w `MANIFEST.json` |
| `results/` | Wyniki modelu: `mc.json`, `runs.csv` (2000 × 73), `runs_breakdown.json` (specjalności i województwa w każdym przebiegu), `dash.json`, `nurses.json` |
| `web/` | Tekst artykułu (`body.pl.html`), wykresy (`app.js`, `dash-app.js`), style, skrypty budowania |
| `docs/` | Gotowe strony (GitHub Pages): `index.html` — artykuł, `dashboard.html` — dashboard |
| `datasets/` | Spis wszystkich plików danych (`INDEX.csv`, `README.md`); same pliki — w archiwum na Google Drive |
| `tests/` | Testy reguł ustawy i danych |

## Jak uruchomić

Python 3.12+ oraz `numpy`, `pandas`, `scipy`, `SALib`, `pytest`.

```bash
python -m venv .venv && .venv/bin/pip install numpy pandas scipy SALib pytest
.venv/bin/python -m model.private_index   # wymaga eksportu RPWDL w data/raw/rpwdl/ipl/
.venv/bin/python -m model.run_mc          # 2000 przebiegów, ok. 1 min na 8 rdzeniach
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
```

Losowanie jest deterministyczne (Latin Hypercube, ziarno 2026): ponowne uruchomienie daje te same wyniki.

## Źródła

Pełna lista z linkami jest na końcu artykułu i w `datasets/README.md`. Najważniejsze: druki Sejmu 3157, 3193, 3337, 3389; Centralny Rejestr Lekarzy (NIL); AOTMiT (wynagrodzenia, luty 2026); Deloitte 2026; raporty NIL (CAP 2025, 3XM, „Lekarz przyszłości”); NFZ i GUS przez dane.gov.pl i BDL; KRN; Barometr WHC; RPWDL (praktyki lekarskie); CBOS 69/2025; sprawozdania LUX MED, Medicover, PZU, Enel-Med, Diagnostyka; Eurofound (Węgry 2021) i HSE (Irlandia, kontrakt POCC23).

Dane źródłowe należą do ich wydawców. Teksty prasowe nie są tu kopiowane — tylko linkowane.

Uwaga: w kodzie Pythona zostały ukraińskie etykiety — to klucze warstwy tłumaczeń (wersje polskie i angielskie są w `web/i18n_data.py`, teksty artykułu w `web/body.pl.html`, `web/body.html`, `web/body.en.html`). Dane w `datasets/` są po polsku.
