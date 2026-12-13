# Odpowiedź na uwagi do wersji 4 (13.12.2026)

Dziękuję za sprawdzenie rozporządzenia w Dz.U. Poniżej, co zrobiłem. Aktualny PDF to **wersja 2.3**.

## 1. Termin 7 tygodni

Wróciłem do pierwotnego sensu i dopisałem przepis: „cała diagnostyka ma się zmieścić w 7 tygodniach od wpisania pacjenta na listę oczekujących (§ 6a ust. 1 pkt 3; NFZ)”. Terminy 28 i 21 dni mają teraz przypis § 6a ust. 4.

## 2. „Dashboard z 2000 przebiegami”

Poprawione w obu miejscach PDF: na stronie tytułowej (Materiały) i w rozdziale 14. Teraz jest „1990 przebiegami (z 2000 wylosowanych)”. To samo zrobiłem w wersji ukraińskiej i angielskiej strony.

## 3. Numer wersji

Każda opublikowana wersja ma teraz własny numer i tag w repozytorium:

| Wersja | Co | Tag |
|---|---|---|
| 1 | 12.12.2026, prognoza zamrożona | `v1-2026-12-12` |
| 2.0 | pierwsza runda recenzji | `v2.0` |
| 2.1 | druga runda: rozkład spadku, NFZ, DiLO od ~0 | `v2.1` |
| 2.2 | trzecia runda: źródła DiLO, 26,8 mld zł, 1990 z 2000 | `v2.2` |
| 2.3 | czwarta runda: numeracja, dashboard, cytowanie rozporządzenia | `v2.3` |

Ten sam numer jest na stronie tytułowej („Raport badawczy · wersja 2.3”), w stopce z parametrami modelu, w rozdziale 13 i w README. Tagi 2.0–2.2 wskazują na commity, z których powstały wysłane wcześniej PDF-y. Liczby modelu w wersjach 2.1–2.3 są te same. Hash w stopce oznacza commit, na którym liczono symulację Monte Carlo, a nie wersję tekstu.

## 4. Tekst jednolity rozporządzenia AOS

Sprawdziłem w ISAP i w API Sejmu:

- Jedyny tekst jednolity rozporządzenia MZ z 6.11.2013 to **Dz.U. 2016 poz. 357**. Nowszego obwieszczenia nie ma.
- § 6a dodano później, w **Dz.U. 2017 poz. 1244**, więc w tekście jednolitym z 2016 r. go nie ma.
- Przejrzałem teksty wszystkich 18 nowelizacji po 2017 r., do Dz.U. 2026 poz. 962 włącznie. Żadna nie zmienia § 6a.

Cytuję więc tak: „rozporządzenie MZ w sprawie świadczeń gwarantowanych z zakresu AOS, § 6a ust. 4, t.j. Dz.U. 2016 poz. 357 ze zm.; § 6a dodano w Dz.U. 2017 poz. 1244”. W źródłach jest link do strony aktu w ISAP z listą wszystkich zmian i osobno do nowelizacji z 2017 r.

## 5. „ratownicy, fizjoterapeuci”

Dziękuję za potwierdzenie, bez zmian.

Repozytorium: github.com/ArtemZh/lekarze-pod-limitem (tag `v2.3`).
