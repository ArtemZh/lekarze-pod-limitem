# Odpowiedź na propozycję preprintu (13.12.2026)

Plan jest dobry, kolejność też. Poniżej: co sprawdziłem, co już zrobiłem (wersja 2.4) i czego potrzeba od autorów.

## 1. Abstrakt: zgodność z wynikami

Sprawdziłem każdą liczbę w `results/mc.json`. Wszystkie się zgadzają:

- 36 tys. lekarzy objętych limitem (27,3–45,7 tys.);
- 12,3 tys. objętych przez limit godzin;
- 3,6% godzin (2,1–6,9%), czyli 6,8 tys. etatów;
- 5,0% bez luki zamiar → działanie;
- anestezjologia, ortopedia i radiologia tracą 7,8%, 7,8% i 7,5%.

Proponuję trzy drobne zmiany:

1. **Kolejki.** 0,4 miesiąca to mediana (przedział 90%: 0,2–0,8). W tekście nazywamy ją „górnym szacunkiem” dlatego, że model kolejek nie ma równoważenia. Lepiej napisać: „Kolejki wydłużą się o 0,4 miesiąca (0,2–0,8); to szacunek górny, bo model pomija równoważenie popytu”. EN: „Waiting times increase by 0.4 months (0.2–0.8), an upper-bound estimate because the queue model omits demand adjustment.”
2. **Limit godzin.** Warto dodać przedział: 12 tys. (9–15 tys.).
3. **Tytuł.** Strona i PDF EN mają roboczy tytuł „Limits for medics”. Na medRxiv lepszy będzie twój: „Caps on physicians' working hours and pay in Poland…”. Zmienię tytuł w PDF dla medRxiv, kiedy zdecydujemy o układzie (pkt 4).

## 2. Zrobione w wersji 2.4 (tag `v2.4`)

- **Oświadczenia w rozdziale 13** (PL, EN, UK):
  - komisja etyczna: Twoje sformułowanie, dopisałem „no personal data”;
  - dostępność danych: repozytorium, datasets.zip, każdy plik ze źródłem w rozdziale 14;
  - status: „praca bez recenzji, liczby to wyniki modelu przy założeniach”.
  - Finansowanie, konflikt interesów i AI już tam były.
- **Data prognozy zamrożonej** (rozdział 09): dopisałem jedno zdanie. Datę 12.12 potwierdza commit `1b6c555` z 12.12.2026, 22:47, na który wskazuje tag. Archiwum utworzone później, np. w Zenodo, dostanie datę utworzenia.
- **PDF po angielsku**: `limits-for-medics-en.pdf` (26 stron), wygenerowany z angielskiej wersji strony tym samym skryptem. Strona tytułowa, spis treści i opis kalkulatora są po angielsku. Kwoty są w nim podane jako „zł”. Przed medRxiv zamienię je na „PLN”.
- Numer wersji 2.4 jest na stronie tytułowej, w stopce, w rozdziale 13, w README i w tagu.

## 3. Czego potrzeba od autorów (nie mogę tego zrobić sam)

1. **Pełne nazwiska, e-maile i ORCID** obu autorów. Afiliacja: „Independent researcher”.
2. **Licencja.** W repozytorium nie ma jeszcze pliku LICENSE, a bez niego nie da się wypełnić ani `.zenodo.json`, ani formularza medRxiv. Propozycja: MIT dla kodu, CC BY 4.0 dla tekstu i danych.
3. **Zenodo.** Logowanie i połączenie z GitHubem robi właściciel konta. Ważne: release z tagu tworzymy dopiero **po** włączeniu repozytorium w Zenodo. Release utworzony wcześniej nie dostanie DOI. Po DOI przeniosę datasets.zip do Zenodo i wpiszę DOI do README, PDF i na stronę. Plik `.zenodo.json` przygotuję, jak tylko będą nazwiska, ORCID i licencja.
4. **Układ IMRaD i „sieci prywatne” w materiałach dodatkowych.** Zgadzam się, że to zmniejsza ryzyko odrzucenia na medRxiv. Proponuję zrobić osobne wydanie PDF tylko dla medRxiv: Introduction, Methods (z rejestru założeń i metody), Results, Discussion, Limitations, Supplementary (sieci prywatne, rejestr założeń). Strona WWW zostałaby w obecnym układzie. Daj znać, czy tak.

## 4. Drobne uwagi do planu

- medRxiv: działy Health Policy i Health Economics istnieją. Myślę, że lepiej pasuje **Health Policy**, bo pracę oceniamy przez skutki ustawy, a nie przez koszty.
- Przy zgłoszeniu warto zaznaczyć typ pracy „modelling study”, żeby weryfikator nie potraktował tekstu jako komentarza.
- Na mapie i w źródłach w wersji EN są polskie nazwy województw i tytuły źródeł. Tak powinno zostać.

Repozytorium: github.com/ArtemZh/lekarze-pod-limitem (tag `v2.4`).
