# Odpowiedź na uwagi do wersji 2.4 (13.12.2026)

Zrobiłem wszystko, o co prosiłeś. Aktualna wersja to **2.5** (tag `v2.5`). Wysyłam trzy PDF-y:

- `limity-dla-medykow-pl.pdf`: wersja polska, 28 stron;
- `caps-physicians-poland-en.pdf`: wersja angielska, 26 stron;
- `caps-physicians-poland-medrxiv.pdf`: osobne wydanie IMRaD dla medRxiv, po angielsku, 29 stron.

## 1. Tytuł

„Limits for medics” zmieniłem wszędzie w wersji angielskiej: strona, karta przeglądarki, nagłówek strony, dashboard, PDF i stopka. Teraz jest „Caps on physicians' working hours and pay in Poland”, z podtytułem „What the 2026 law will do to physicians and patients: a simulation study”. W wydaniu medRxiv tytuł jest Twój: „…: a calibrated synthetic-population simulation of the 2026 law”, a podtytuł brzmi „A simulation study · preprint, not peer-reviewed”. Polska i ukraińska wersja zostały bez zmian.

## 2. Wydanie IMRaD dla medRxiv

Strona WWW została w obecnym układzie. Wydanie dla medRxiv ma części:

- **Introduction:** 00·1, 01.
- **Methods:** Study design and reporting, Method in detail, 02, 04, rejestr założeń (12).
- **Results:** 03, 05, 06, 06·1, 06·2, 07, 08, 09, 10.
- **Discussion and limitations:** 10·1.
- **Declarations:** 13.
- **References and data:** 14.
- **Supplementary material:** S1 lista STRESS-ABS, S2 podsumowanie ODD, 07·1 sieci prywatne, kalkulator.

Sekcja „In 30 seconds” w tym wydaniu odpadła, bo zastępuje ją abstrakt. Numery rozdziałów zostały, więc odsyłacze w tekście („section 06·1”) dalej działają.

- **STRESS:** w Methods jest akapit, że raport stosuje STRESS-ABS (Monks et al., Journal of Simulation 2019;13(1):55–67, doi:10.1080/17477778.2018.1442155). W suplemencie S1 jest wypełniona lista wszystkich pozycji STRESS-ABS v1.1, 1.1–6.1. Wziąłem ją z oficjalnego repozytorium autorów (stressguidelines/stress-guides). Przy każdej pozycji jest wskazane, gdzie ją opisano. Przy 2.1 piszę uczciwie, że jest opis tekstowy łańcucha, a nie formalny diagram.
- **ODD:** w suplemencie S2 jest podsumowanie modelu w 7 elementach ODD (Grimm et al., JASSS 2020;23(2):7, doi:10.18564/jasss.4259).

## 3. Wersja angielska

1. **Streszczenie.** Pod „ABSTRACT” jest teraz abstrakt strukturalny z preprint.md, z obiema poprawkami: kolejki 0.4 months (0.2–0.8) z wyjaśnieniem „górnego szacunku” i limit godzin 12,000 (9,000–15,000). Liczby skrypt czyta prosto z `results/`, więc nie rozjadą się z modelem. To samo zrobiłem w PDF polskim („Streszczenie”: Cel / Metody / Wyniki / Wnioski).
2. **Powtórzone zdanie na str. 4:** usunięte. Zostało „The estimates differ mainly in what is counted…”.
3. **Literówki:** „the the” poprawione. „Forecastfrozen” to był błąd odczytu PDF, w źródle jest spacja.
4. **Terminy:**
   - pathomorphology → pathology (także w nazwie grupy specjalności: „Pathology and laboratory”);
   - wszędzie „intention–action gap”, także w tabeli rozkładu i w rejestrze;
   - wszędzie „assumptions register”;
   - „medical self-government” → „the medical chamber (professional self-regulation)”;
   - doctors → physicians w całej wersji angielskiej i w dashboardzie. Wyjątek to tytuł cytowanej pracy „Do medical doctors respond…”.
5. **Waluta:** w wersji angielskiej wszędzie PLN, także na wykresach i w dashboardzie. „zł” zostało tylko w oryginalnych polskich tytułach źródeł.
6. **Niezręczne zdania:**
   - „Across the median of…” → „In the median of…”;
   - „Substantially, with an excess above 10%…” → „Affected substantially (pay or hours more than 10% above a cap)”.
   
   Przeszedłem też całą wersję angielską: poprawiłem m.in. zdanie o udziale stawki w stracie, opis podwykonawstwa, ścieżkę DiLO („entire diagnostic pathway”), „retirement trends” i „Art.”. Nie twierdzę, że to korekta native speakera. Jeśli chcecie, przed zgłoszeniem można zrobić jeszcze jedną rundę z korektorem.
7. **Tytuły polskich źródeł:** w wersji angielskiej dodałem tłumaczenia w nawiasach kwadratowych: Deloitte „Czas lekarza – czas pacjenta” [Physician's time – patient's time], NIL „Mapy zdrowia 2017” [Health maps 2017], „Lekarz przyszłości” [The physician of the future] oraz artykuły prasowe z szacunkami AOTMiT, NIL i NRL. Raport CAP i dane AOTMiT już miały angielskie opisy.

## 4. Licencja

- W repozytorium jest plik `LICENSE`: MIT dla kodu, CC BY 4.0 dla tekstu, wykresów i danych.
- Dane źródłowe zachowują licencje swoich wydawców (rejestry, GUS, NFZ). Dopisałem to, bo nie możemy ich przelicencjonować.
- To samo jest w rozdziale 13 (PL, EN, UK) i w README.

## 5. Zenodo

Przygotowałem plik `.zenodo.json`: tytuł, opis, licencja MIT, słowa kluczowe, powiązanie ze stroną. Autorzy są tam na razie jako „Zh., Artem” i „Anton”, bez ORCID. Uzupełnię to, gdy będą pełne nazwiska. Połączenie konta Zenodo z GitHubem i release z tagu (dopiero po włączeniu repozytorium) robimy po naszej stronie.

## Co dalej blokuje

Pełne nazwiska, e-maile i ORCID obu autorów oraz połączenie Zenodo z GitHubem.

Repozytorium: github.com/ArtemZh/lekarze-pod-limitem (tag `v2.5`).
