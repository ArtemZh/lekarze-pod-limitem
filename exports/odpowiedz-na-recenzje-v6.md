# Odpowiedź na uwagi do wersji 2.5 (13.12.2026)

Zrobiłem wszystkie punkty poza 15, który czeka na nazwiska. Aktualna wersja to **2.6** (tag `v2.6`). Wysyłam trzy PDF-y:

- `limity-dla-medykow-pl.pdf`: 27 stron;
- `caps-physicians-poland-en.pdf`: 25 stron;
- `caps-physicians-poland-medrxiv.pdf`: 29 stron.

Liczby modelu się nie zmieniły.

## A. Przed zgłoszeniem

1. **Etykiety.** Miałeś rację, to był błąd wersji 2.5. W PL i EN pod abstraktem jest teraz akapit „Oznaczenia” / „Evidence labels”. Objaśnia wszystkie etykiety: fakt, szacunek, założenie, hipoteza i jednorazową „naszą interpretację” ustawy. W wydaniu medRxiv ten sam akapit jest dodatkowo w Methods → Study design and reporting.
2. **Elementy interaktywne.** Zamieniłem wszystkie na tekst statyczny:
   - przełączniki, „tooltip” i „Pick a disease…”;
   - „Shown:” zastąpiła jedna linia pod ryciną, np. „Printed variant: Disease: Cancer — oncology and haematology; Need gap; Before the law (other variants are in the online version).”
   
   W tekście zostało tylko „switching the version 2 additions off one by one” w rozdziale 09. To opis metody, a nie przełącznik na stronie.
3. **Pusta strona.** Linię z parametrami modelu (Python, seed, hash) przeniosłem do Declarations, na koniec rozdziału 13. Pustej strony już nie ma. Przy okazji naprawiłem drugi taki przypadek w PDF EN: tabela rejestru założeń przeskakiwała na następną stronę.
4. **Cel badania.** Wprowadzenie kończy się teraz podrozdziałem „Aim of the study” z trzema pytaniami: kogo obejmują limity, ile godzin NFZ zniknie w latach 2027–2030 i co to znaczy dla pacjentów. Jest tam też akapit o literaturze z odwołaniami [n]:
   - elastyczność podaży pracy (Baltagi, Andreassen, Kalb);
   - podwójna praktyka (García-Prado);
   - najbliższe precedensy: Węgry 2021 i irlandzki kontrakt public-only.

## B. Warto zrobić przed zgłoszeniem

5. **Abstrakt warunkowy.** W PL i EN jest teraz „would apply”, „would lose”, „would increase”, „is likely to affect”. Po polsku: „objąłby”, „zniknęłoby”, „wydłużyłyby się”.
6. **Odwołania [n].** Przy pierwszym wymienieniu źródła w akapicie jest numer z bibliografii: 45–48 odwołań w każdym PDF. Numery skrypt bierze z listy źródeł w chwili budowania PDF, więc nie rozjadą się, gdy lista się zmieni.
7. **Numeracja rycin i tabel.** Wszystkie ryciny i tabele mają numer: „Figure n.” / „Table n.”, po polsku „Rycina n.” / „Tabela n.”. W PL i EN jest 20 rycin i 3 tabele, w medRxiv 21 rycin.
8. **STRESS 2.1.** W Methods jest schemat modelu: parametry → populacja → silnik prawny → reakcja → zastępstwa → popyt prywatny → utracone godziny → kolejki i nowotwory. Pozycja 2.1 w S1 odsyła teraz do niego.
9. **Licencja danych.** Wszędzie jedno sformułowanie: „Text, figures and derived data: CC BY 4.0; source files keep their original terms”. Tak jest w S1, w rozdziale 13 (PL, EN, UK), w README i w LICENSE.
10. **Wersje oprogramowania.** Sprawdziłem je w pip freeze: Python 3.14.8, NumPy 2.5.5, SciPy 1.18.1, pandas 3.1.2, SALib 1.6.0. W repozytorium jest `requirements.txt` z przypiętymi wersjami, a S1 (5.1) podaje te same.

## C. Do czasopisma

Zrobiłem też część z tej grupy:

11. W wydaniu medRxiv Results zaczynają się podrozdziałem „Model fit and behavioural responses”. Trafiły tam z części 02 i 04:
    - dopasowanie kalibracji;
    - wybory lekarzy;
    - porównanie z ankietą NIL;
    - efekt obejść.
    
    Strona WWW została bez zmian.
12. Rozdział 09 (wersja 1 → 2) jest w wydaniu medRxiv w suplemencie.
13. W wersji EN kwoty mają zapis „PLN 25,595”. Dotyczy to strony, wykresów, dashboardu i PDF.
14. W abstrakcie jest teraz „would be 5.0%”, bez „about”.
15. **CRediT** dopiszę razem z nazwiskami. Do tego potrzebuję od was podziału ról: kto co robił (konceptualizacja, metodologia, oprogramowanie, analiza, pisanie, redakcja).

## Co nadal blokuje

- Pełne nazwiska, e-maile i ORCID.
- Role CRediT.
- Połączenie Zenodo z GitHubem. Po nadaniu DOI zamienię link do Google Drive w Data availability na DOI.

Repozytorium: github.com/ArtemZh/lekarze-pod-limitem (tag `v2.6`).
