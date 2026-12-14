# Dane do artykułu 46 «Limity dla medyków»

Kopie wszystkich plików danych używanych w artykule, pogrupowane tematycznie. Oryginały pozostają w `data/` i `results/`; folder odtwarza skrypt `make_datasets.py`. Razem 152 pozycji, 68.0 MB. Etykiety w plikach JSON/CSV przetłumaczono na polski.

| Folder | Zawartość |
|---|---|
| 01-ustawa | Teksty ustawy, druki Sejmu i Senatu, głosowania |
| 02-lekarze | Rejestr lekarzy CRL, NIL, MZ (Biuletyn, Mapy potrzeb), personel NFZ, wynagrodzenia |
| 03-choroby | Pacjenci NFZ według ICD-10, rejestr nowotworów KRN, GUS: zgony, ludność, oddziały |
| 04-umowy-nfz | Umowy NFZ na ambulatoryjną opiekę specjalistyczną 2025 (karty JSON) |
| 05-mapa | Granice województw |
| 06-przetworzone | Tabele pośrednie zbudowane skryptami |
| 07-wyniki | Wyniki modelu i rozdziału 06·2 |
| 08-zrodla | Datowane kopie cytowanych dokumentów urzędowych i otwartych danych; dla prasy, czasopism i raportów — tylko adres, data pobrania i sha256 (`MANIFEST.json`) |

## Pliki

| Folder | Plik | Opis | Źródło | Rozmiar |
|---|---|---|---|---|
| 01-ustawa | 3157-full.txt | Rządowy projekt ustawy, druk sejmowy 3157 (tekst, uzasadnienie) | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3157 | 1.26 MB |
| 01-ustawa | 3157-ustawa.docx | Rządowy projekt ustawy, druk sejmowy 3157 (tekst, uzasadnienie) | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3157 | 65 KB |
| 01-ustawa | 3157-ustawa.txt | Rządowy projekt ustawy, druk sejmowy 3157 (tekst, uzasadnienie) | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3157 | 53 KB |
| 01-ustawa | 3157-uzasadnienie.docx | Rządowy projekt ustawy, druk sejmowy 3157 (tekst, uzasadnienie) | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3157 | 86 KB |
| 01-ustawa | 3157-uzasadnienie.txt | Rządowy projekt ustawy, druk sejmowy 3157 (tekst, uzasadnienie) | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3157 | 76 KB |
| 01-ustawa | 3157.pdf | Rządowy projekt ustawy, druk sejmowy 3157 (tekst, uzasadnienie) | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3157 | 3.38 MB |
| 01-ustawa | 3141-ustawa.docx | Druk sejmowy 3141 | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3141 | 88 KB |
| 01-ustawa | 3193-A.pdf | Sprawozdanie komisji, druki 3193 i 3193-A | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3193 | 0.34 MB |
| 01-ustawa | 3193-A.txt | Sprawozdanie komisji, druki 3193 i 3193-A | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3193 | 18 KB |
| 01-ustawa | 3193-text.docx | Sprawozdanie komisji, druki 3193 i 3193-A | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3193 | 71 KB |
| 01-ustawa | 3193-text.txt | Sprawozdanie komisji, druki 3193 i 3193-A | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3193 | 53 KB |
| 01-ustawa | 3193.pdf | Sprawozdanie komisji, druki 3193 i 3193-A | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3193 | 0.51 MB |
| 01-ustawa | 3193.txt | Sprawozdanie komisji, druki 3193 i 3193-A | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3193 | 86 KB |
| 01-ustawa | 3337-uchwala.docx | Uchwała Senatu, druk 3337 | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3337 | 55 KB |
| 01-ustawa | 3337-uchwala.txt | Uchwała Senatu, druk 3337 | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3337 | 27 KB |
| 01-ustawa | 3337.pdf | Uchwała Senatu, druk 3337 | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3337 | 0.94 MB |
| 01-ustawa | 3337.txt | Uchwała Senatu, druk 3337 | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3337 | 3 KB |
| 01-ustawa | 3389.pdf | Druk sejmowy 3389 | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3389 | 0.14 MB |
| 01-ustawa | 3389.txt | Druk sejmowy 3389 | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3389 | 2 KB |
| 01-ustawa | du-2026-1213.pdf | Dz.U. 2026 poz. 1213 — opublikowana ustawa | https://dziennikustaw.gov.pl/DU/2026/1213 | 0.14 MB |
| 01-ustawa | votes67.json | Głosowania Sejmu, posiedzenia 67 i 69 | https://api.sejm.gov.pl/sejm/term10/votings/ | 0.15 MB |
| 01-ustawa | votes69.json | Głosowania Sejmu, posiedzenia 67 i 69 | https://api.sejm.gov.pl/sejm/term10/votings/ | 90 KB |
| 01-ustawa | prints.json | Lista druków Sejmu (API) | https://api.sejm.gov.pl/sejm/term10/prints | 2.00 MB |
| 02-lekarze | crl_specialties_2026-11-30.json | CRL: lekarze wykonujący zawód według specjalności, stan na 30.11.2026 | https://nil.org.pl (Centralny Rejestr Lekarzy, zestawienia) | 14 KB |
| 02-lekarze | z1.pdf | Zestawienia CRL (PDF i tekst) | https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne | 8 KB |
| 02-lekarze | z1.txt | Zestawienia CRL (PDF i tekst) | https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne | 2 KB |
| 02-lekarze | z2.pdf | Zestawienia CRL (PDF i tekst) | https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne | 7 KB |
| 02-lekarze | z2.txt | Zestawienia CRL (PDF i tekst) | https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne | 2 KB |
| 02-lekarze | z2_lay.txt | Zestawienia CRL (PDF i tekst) | https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne | 4 KB |
| 02-lekarze | z3.pdf | Zestawienia CRL (PDF i tekst) | https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne | 7 KB |
| 02-lekarze | z3.txt | Zestawienia CRL (PDF i tekst) | https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne | 2 KB |
| 02-lekarze | z4.pdf | Zestawienia CRL (PDF i tekst) | https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne | 20 KB |
| 02-lekarze | z4.txt | Zestawienia CRL (PDF i tekst) | https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne | 9 KB |
| 02-lekarze | z4_lay.txt | Zestawienia CRL (PDF i tekst) | https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne | 20 KB |
| 02-lekarze | z5.pdf | Zestawienia CRL (PDF i tekst) | https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne | 9 KB |
| 02-lekarze | z5.txt | Zestawienia CRL (PDF i tekst) | https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne | 2 KB |
| 02-lekarze | z7.pdf | Zestawienia CRL (PDF i tekst) | https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne | 5 KB |
| 02-lekarze | z7.txt | Zestawienia CRL (PDF i tekst) | https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne | 2 KB |
| 02-lekarze | gov-9296.pdf | gov.pl: petycja Fundacji «Można Lepiej!» z 15.06.2026 | https://www.gov.pl | 0.31 MB |
| 02-lekarze | aotmit_242952.jpg | AOTMiT: zrzuty tabel wynagrodzeń | https://www.aotm.gov.pl | 0.12 MB |
| 02-lekarze | aotmit_242954.jpg | AOTMiT: zrzuty tabel wynagrodzeń | https://www.aotm.gov.pl | 0.14 MB |
| 02-lekarze | aotmit_242957.jpg | AOTMiT: zrzuty tabel wynagrodzeń | https://www.aotm.gov.pl | 99 KB |
| 02-lekarze | aotmit_242959.jpg | AOTMiT: zrzuty tabel wynagrodzeń | https://www.aotm.gov.pl | 0.11 MB |
| 02-lekarze | mz_biuletyn_2026.xlsx | MZ, Biuletyn Statystyczny 2026, tabl. 2.3.3–2.3.4 | https://ezdrowie.gov.pl/downloadFile/18791 | 0.30 MB |
| 02-lekarze | mz_kadry_2025.SOURCE.md | MZ, Mapy potrzeb zdrowotnych, Kadry medyczne 2025: lekarze na 100 tys. (spisane ręcznie z panelu) | https://basiw.mz.gov.pl/mapy-informacje/mapa-2022-2026/analizy/kadry-medyczne/kadry-medyczne/ | 0 KB |
| 02-lekarze | mz_kadry_2025.csv | MZ, Mapy potrzeb zdrowotnych, Kadry medyczne 2025: lekarze na 100 tys. (spisane ręcznie z panelu) | https://basiw.mz.gov.pl/mapy-informacje/mapa-2022-2026/analizy/kadry-medyczne/kadry-medyczne/ | 5 KB |
| 02-lekarze | nfz_staff_2024.xml | NFZ: personel w umowach, 2024 (zbiór 4687) | https://api.dane.gov.pl/media/resources/20250205/Kadra_medyczna_2024.xml | 67 KB |
| 03-choroby | nfz_icd_2025.zip | NFZ: pacjenci według ICD-10, I–IV kw. 2025 (zbiór 4895) | https://api.dane.gov.pl/media/resources/20260428/zestawienie_1_l_pacj_po_ICD10_2025kwI_IV.zip | 6.78 MB |
| 03-choroby | krn_woj.csv | KRN: zachorowania na nowotwory 2000–2023 według województw (zbiór 18216) | https://api.dane.gov.pl/media/resources/20251124/Zachorowania2000-2023_wojewodztwa.csv | 18.50 MB |
| 03-choroby | 195069.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 12 KB |
| 03-choroby | 195072.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 12 KB |
| 03-choroby | 195078.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 13 KB |
| 03-choroby | 195084.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 12 KB |
| 03-choroby | 195099.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 13 KB |
| 03-choroby | 195108.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 13 KB |
| 03-choroby | 195112.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 13 KB |
| 03-choroby | 60496.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 17 KB |
| 03-choroby | 6581.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 20 KB |
| 03-choroby | 6588.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 20 KB |
| 03-choroby | 6589.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 20 KB |
| 03-choroby | 6590.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 20 KB |
| 03-choroby | 6591.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 19 KB |
| 03-choroby | 6592.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 20 KB |
| 03-choroby | 6593.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 19 KB |
| 03-choroby | 72239.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 24 KB |
| 03-choroby | 72240.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 24 KB |
| 03-choroby | 72305.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 24 KB |
| 03-choroby | 72306.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 24 KB |
| 03-choroby | 72307.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 24 KB |
| 03-choroby | 72308.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 24 KB |
| 03-choroby | 72309.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 24 KB |
| 03-choroby | 75940.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 19 KB |
| 03-choroby | 75942.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 20 KB |
| 03-choroby | 75943.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 20 KB |
| 03-choroby | 75945.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 20 KB |
| 03-choroby | 75946.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 19 KB |
| 03-choroby | 75947.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 20 KB |
| 03-choroby | 75948.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 20 KB |
| 03-choroby | 8378.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 20 KB |
| 03-choroby | 8379.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 19 KB |
| 03-choroby | 8380.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 19 KB |
| 03-choroby | 8381.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 19 KB |
| 03-choroby | 8382.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 3 KB |
| 03-choroby | 8383.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 19 KB |
| 03-choroby | 8384.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 19 KB |
| 03-choroby | 8385.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 19 KB |
| 03-choroby | 8386.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 3 KB |
| 03-choroby | 8388.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 19 KB |
| 03-choroby | 8389.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 19 KB |
| 03-choroby | 8390.json | GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej) | https://bdl.stat.gov.pl/api/v1/data/by-variable/<id> | 19 KB |
| 03-choroby | bdl-72305.json | GUS BDL: ludność (zmienna 72305) | https://bdl.stat.gov.pl/api/v1/data/by-variable/72305 | 2 KB |
| 04-umowy-nfz | nfz_umw | NFZ API umów: 7 063 umowy AOS 2025, karty z planami | https://api.nfz.gov.pl/app-umw-api | 16.25 MB |
| 03-choroby | MANIFEST.json | Adresy, daty i sha256 pobranych plików | dash/fetch.py | 1 KB |
| 05-mapa | SOURCE.txt | Granice województw | github.com/ppatrzyk/polska-geojson | 0 KB |
| 05-mapa | woj-plane.json | Granice województw | github.com/ppatrzyk/polska-geojson | 66 KB |
| 05-mapa | woj-small.json | Granice województw | github.com/ppatrzyk/polska-geojson | 66 KB |
| 05-mapa | woj.geojson | Granice województw | github.com/ppatrzyk/polska-geojson | 0.15 MB |
| 06-przetworzone | cancer.csv | Tabele pośrednie rozdziału 06·2 (zbudowane skryptami dash/) | dash/*.py | 9 KB |
| 06-przetworzone | contracts.csv | Tabele pośrednie rozdziału 06·2 (zbudowane skryptami dash/) | dash/*.py | 61 KB |
| 06-przetworzone | deaths.csv | Tabele pośrednie rozdziału 06·2 (zbudowane skryptami dash/) | dash/*.py | 47 KB |
| 06-przetworzone | doctors.csv | Tabele pośrednie rozdziału 06·2 (zbudowane skryptami dash/) | dash/*.py | 30 KB |
| 06-przetworzone | jgp.csv | Tabele pośrednie rozdziału 06·2 (zbudowane skryptami dash/) | dash/*.py | 16 KB |
| 06-przetworzone | nfz_patients.csv | Tabele pośrednie rozdziału 06·2 (zbudowane skryptami dash/) | dash/*.py | 0.51 MB |
| 06-przetworzone | nfz_staff.csv | Tabele pośrednie rozdziału 06·2 (zbudowane skryptami dash/) | dash/*.py | 0 KB |
| 06-przetworzone | pop.csv | Tabele pośrednie rozdziału 06·2 (zbudowane skryptami dash/) | dash/*.py | 11 KB |
| 06-przetworzone | wards.csv | Tabele pośrednie rozdziału 06·2 (zbudowane skryptami dash/) | dash/*.py | 62 KB |
| 06-przetworzone | contracts_meta.json | Kompletność pobrania umów NFZ | dash/nfz_contracts.py | 0 KB |
| 06-przetworzone | private_index_2026-12-12.json | Indeks rynku prywatnego z RPWDL i gracze prywatni (zbudowane skryptami model/private_index.py, dash/nfz_players.py); surowy RPWDL nie jest dołączony, bo zawiera dane osobowe — pobierz z dane.gov.pl/pl/dataset/728 | https://dane.gov.pl/pl/dataset/728 | 6 KB |
| 06-przetworzone | private_players_2025.json | Indeks rynku prywatnego z RPWDL i gracze prywatni (zbudowane skryptami model/private_index.py, dash/nfz_players.py); surowy RPWDL nie jest dołączony, bo zawiera dane osobowe — pobierz z dane.gov.pl/pl/dataset/728 | https://dane.gov.pl/pl/dataset/728 | 4 KB |
| 06-przetworzone | private_players_nfz_2025.json | Indeks rynku prywatnego z RPWDL i gracze prywatni (zbudowane skryptami model/private_index.py, dash/nfz_players.py); surowy RPWDL nie jest dołączony, bo zawiera dane osobowe — pobierz z dane.gov.pl/pl/dataset/728 | https://dane.gov.pl/pl/dataset/728 | 4 KB |
| 07-wyniki | dash.json | Wyniki modelu (mc.json, runs.csv, nurses.json) i rozdziału 06·2 (dash.json) | model/run_mc.py, dash/build_json.py | 0.11 MB |
| 07-wyniki | decompose.json | Wyniki modelu (mc.json, runs.csv, nurses.json) i rozdziału 06·2 (dash.json) | model/run_mc.py, dash/build_json.py | 1 KB |
| 07-wyniki | experiments.json | Wyniki modelu (mc.json, runs.csv, nurses.json) i rozdziału 06·2 (dash.json) | model/run_mc.py, dash/build_json.py | 9 KB |
| 07-wyniki | mc.json | Wyniki modelu (mc.json, runs.csv, nurses.json) i rozdziału 06·2 (dash.json) | model/run_mc.py, dash/build_json.py | 83 KB |
| 07-wyniki | nurses.json | Wyniki modelu (mc.json, runs.csv, nurses.json) i rozdziału 06·2 (dash.json) | model/run_mc.py, dash/build_json.py | 0 KB |
| 07-wyniki | private_market.json | Wyniki modelu (mc.json, runs.csv, nurses.json) i rozdziału 06·2 (dash.json) | model/run_mc.py, dash/build_json.py | 0.13 MB |
| 07-wyniki | rejections.json | Wyniki modelu (mc.json, runs.csv, nurses.json) i rozdziału 06·2 (dash.json) | model/run_mc.py, dash/build_json.py | 15 KB |
| 07-wyniki | runs.csv | Wyniki modelu (mc.json, runs.csv, nurses.json) i rozdziału 06·2 (dash.json) | model/run_mc.py, dash/build_json.py | 3.90 MB |
| 07-wyniki | runs_breakdown.json | Wyniki modelu (mc.json, runs.csv, nurses.json) i rozdziału 06·2 (dash.json) | model/run_mc.py, dash/build_json.py | 1.09 MB |
| 07-wyniki | v1 | Wyniki modelu (mc.json, runs.csv, nurses.json) i rozdziału 06·2 (dash.json) | model/run_mc.py, dash/build_json.py | 4.14 MB |
| 07-wyniki | weighted_check.json | Wyniki modelu (mc.json, runs.csv, nurses.json) i rozdziału 06·2 (dash.json) | model/run_mc.py, dash/build_json.py | 0 KB |
| 08-zrodla | 01-dane-gov-pl-pl-dataset-4895.html | NFZ: Liczba pacjentów z danym rozpoznaniem ICD10, I–IV kw. 2025 (dane.gov.pl, zbiór 4895) | https://dane.gov.pl/pl/dataset/4895 | 60 KB |
| 08-zrodla | 01-dane-gov-pl-pl-dataset-4895-alt1.json | NFZ: Liczba pacjentów z danym rozpoznaniem ICD10, I–IV kw. 2025 (dane.gov.pl, zbiór 4895) | https://dane.gov.pl/pl/dataset/4895 | 4 KB |
| 08-zrodla | 02-dane-gov-pl-pl-dataset-2581.html | NFZ: Miesięczny raport dot. hospitalizacji JGP, 2025 (dane.gov.pl, zbiór 2581) | https://dane.gov.pl/pl/dataset/2581 | 60 KB |
| 08-zrodla | 02-dane-gov-pl-pl-dataset-2581-alt1.json | NFZ: Miesięczny raport dot. hospitalizacji JGP, 2025 (dane.gov.pl, zbiór 2581) | https://dane.gov.pl/pl/dataset/2581 | 6 KB |
| 08-zrodla | 03-dane-gov-pl-pl-dataset-18216.html | KRN: Zachorowania na nowotwory złośliwe 2000–2023 według województw (dane.gov.pl, zbiór 18216) | https://dane.gov.pl/pl/dataset/18216 | 60 KB |
| 08-zrodla | 03-dane-gov-pl-pl-dataset-18216-alt1.json | KRN: Zachorowania na nowotwory złośliwe 2000–2023 według województw (dane.gov.pl, zbiór 18216) | https://dane.gov.pl/pl/dataset/18216 | 3 KB |
| 08-zrodla | 04-bdl-stat-gov-pl-bdl-dane-podgrup-temat.html | GUS BDL: Zgony wg przyczyn (P1344) i Szpitale ogólne, oddziały, leczeni (P1808) | https://bdl.stat.gov.pl/bdl/dane/podgrup/temat | 63 KB |
| 08-zrodla | 05-ezdrowie-gov-pl-portal-home-badania-i-dane-biuletyn-statystyczny.html | Ministerstwo Zdrowia: Biuletyn Statystyczny 2026, tablice 2.3.3–2.3.4 (lekarze specjaliści według województw) | https://ezdrowie.gov.pl/portal/home/badania-i-dane/biuletyn-statystyczny | 0.18 MB |
| 08-zrodla | 06-api-nfz-gov-pl-app-umw-api.html | NFZ: Informator o umowach, API (umowy AOS 2025) | https://api.nfz.gov.pl/app-umw-api/ | 23 KB |
| 08-zrodla | 07-dane-gov-pl-pl-dataset-4687.html | NFZ: Personel medyczny wykazany do realizacji świadczeń, 2024 (dane.gov.pl, zbiór 4687) | https://dane.gov.pl/pl/dataset/4687 | 60 KB |
| 08-zrodla | 07-dane-gov-pl-pl-dataset-4687-alt1.json | NFZ: Personel medyczny wykazany do realizacji świadczeń, 2024 (dane.gov.pl, zbiór 4687) | https://dane.gov.pl/pl/dataset/4687 | 3 KB |
| 08-zrodla | 08-basiw-mz-gov-pl-mapy-informacje-mapa-2022-2026-analizy-kadry-medyczne-kadry-medy.html | MZ: Mapy potrzeb zdrowotnych 2022–2026, Kadry medyczne — lekarze według dziedzin i województw, 2025 | https://basiw.mz.gov.pl/mapy-informacje/mapa-2022-2026/analizy/kadry-medyczne/kadry-medyczne/ | 58 KB |
| 08-zrodla | 22-www-sejm-gov-pl-Sejm10-nsf-druk-xsp-nr-3157-alt1.json | Сейм РП, друк 3157 — урядовий проєкт з обґрунтуванням і OSR (2026) | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3157 | 1 KB |
| 08-zrodla | 23-www-sejm-gov-pl-Sejm10-nsf-druk-xsp-nr-3193-alt1.json | Сейм РП, друк 3193 і 3193-A — звіт комісії й поправки (2026) | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3193 | 0 KB |
| 08-zrodla | 24-www-sejm-gov-pl-Sejm10-nsf-druk-xsp-nr-3337-alt1.json | Сейм РП, друк 3337 — ухвала Сенату з 31 поправкою (2026) | https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3337 | 0 KB |
| 08-zrodla | 25-api-sejm-gov-pl-sejm-term10-votings.json | Сейм РП, голосування: засідання 67 (22.10.2026) і 69 (19.11.2026), API Sejmu | https://api.sejm.gov.pl/sejm/term10/votings | 9 KB |
| 08-zrodla | 26-dziennikustaw-gov-pl-DU-2026-1213.html | Rozporządzenie RM o minimalnym wynagrodzeniu na 2027 r., Dz.U. 2026 poz. 1213 — 4950 зл | https://dziennikustaw.gov.pl/DU/2026/1213 | 9 KB |
| 08-zrodla | 26-dziennikustaw-gov-pl-DU-2026-1213-alt1.pdf | Rozporządzenie RM o minimalnym wynagrodzeniu na 2027 r., Dz.U. 2026 poz. 1213 — 4950 зл | https://dziennikustaw.gov.pl/DU/2026/1213 | 0.14 MB |
| 08-zrodla | 28-stat-gov-pl-obszary-tematyczne-zdrowie-zdrowie-zasoby-kadrowe-w-wybranych-zawoda.html | GUS, Zasoby kadrowe w wybranych zawodach medycznych 2024 | https://stat.gov.pl/obszary-tematyczne/zdrowie/zdrowie/zasoby-kadrowe-w-wybranych-zawodach-medycznych-na-podstawie-zrodel-administracyjnych-w-2024-r-,28,4.html | 58 KB |
| 08-zrodla | 29-bdl-stat-gov-pl-bdl-start.html | GUS, Bank Danych Lokalnych, змінна 72305 — населення воєводств 2025 | https://bdl.stat.gov.pl/bdl/start | 77 KB |
| 08-zrodla | 37-www-gov-pl-attachment-9296de4a-de35-443d-8d57-054f614cae4e.pdf | Петиція фонду до Міністерства здоров'я, 15.06.2026 (674 особи з доходом > 100 тис.), gov.pl | https://www.gov.pl/attachment/9296de4a-de35-443d-8d57-054f614cae4e | 0.31 MB |
| 08-zrodla | 44-dane-gov-pl-pl-dataset-728.html | RPWDL 2.0 (Rejestr Podmiotów Wykonujących Działalność Leczniczą): indywidualne praktyki lekarskie, aktywne księgi, eksport 12.12.2026 (dane.gov.pl, zbiór 728) | https://dane.gov.pl/pl/dataset/728 | 60 KB |
| 08-zrodla | 44-dane-gov-pl-pl-dataset-728-alt1.json | RPWDL 2.0 (Rejestr Podmiotów Wykonujących Działalność Leczniczą): indywidualne praktyki lekarskie, aktywne księgi, eksport 12.12.2026 (dane.gov.pl, zbiór 728) | https://dane.gov.pl/pl/dataset/728 | 3 KB |
| 08-zrodla | 53-static-eurofound-europa-eu-covid19db-cases-HU-2021-1-1243-html.html | Eurofound PolicyWatch HU-2021-1: Hungary, new public health-care service contracts (95% of 110,000 signed) | https://static.eurofound.europa.eu/covid19db/cases/HU-2021-1_1243.html | 81 KB |
| 08-zrodla | 58-pacjent-gov-pl-print-pdf-node-121.pdf | pacjent.gov.pl: karta DiLO — 28 dni na diagnostykę wstępną, 21 dni na pogłębioną | https://pacjent.gov.pl/print/pdf/node/121 | 24 KB |
| 08-zrodla | 59-isap-sejm-gov-pl-isap-nsf-DocDetails-xsp-id-WDU20130001413-alt1.pdf | Rozporządzenie MZ z 6.11.2013 w sprawie świadczeń gwarantowanych z zakresu AOS (t.j. Dz.U. 2016 poz. 357 ze zm.), § 6a ust. 1 pkt 3 i ust. 4: 28 + 21 dni, łącznie do 7 tygodni od wpisania na listę oczekujących — strona aktu w ISAP z listą zmian | https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20130001413 | 2.77 MB |
| 08-zrodla | 60-api-sejm-gov-pl-eli-acts-DU-2017-1244-text-html.html | Rozporządzenie MZ zmieniające (Dz.U. 2017 poz. 1244): dodanie § 6a; późniejsze nowelizacje § 6a nie zmieniały | https://api.sejm.gov.pl/eli/acts/DU/2017/1244/text.html | 20 KB |
| 08-zrodla | 61-www-nfz-gov-pl-aktualnosci-aktualnosci-centrali-masz-podejrzenie-nowotworu-spraw.html | NFZ, 14.07.2026: szybka ścieżka onkologiczna i karta DiLO — diagnostyka do 7 tygodni, badania nielimitowane | https://www.nfz.gov.pl/aktualnosci/aktualnosci-centrali/masz-podejrzenie-nowotworu-sprawdz-czym-jest-szybka-sciezka-onkologiczna-i-karta-dilo,8976.html | 50 KB |
| 08-zrodla | 62-www-nfz-gov-pl-aktualnosci-aktualnosci-centrali-karta-dilo-wazne-informacje-dla-.html | NFZ, 22.04.2026: Karta DiLO — priorytetowa realizacja badań, diagnostyka nielimitowana i finansowana w 100% | https://www.nfz.gov.pl/aktualnosci/aktualnosci-centrali/karta-dilo-wazne-informacje-dla-pacjentow,8928.html | 26 KB |
| 08-zrodla | 63-onkologia-pacjent-gov-pl-pl-pacjent-podejrzenie-dostalem-am-karte-dilo-i-co-dale.html | Narodowy Portal Onkologiczny: karta DiLO — do diagnozy nie więcej niż 7 tygodni (10.05.2025) | https://onkologia.pacjent.gov.pl/pl/pacjent/podejrzenie/dostalem-am-karte-dilo-i-co-dalej | 58 KB |
| 08-zrodla | 65-www-hse-ie-eng-staff-leadership-education-development-met-plan-medical-workforce.html | HSE: Medical Workforce Analysis Report 2024–2025 (POCC23 ~55% of consultants, XII 2024) | https://www.hse.ie/eng/staff/leadership-education-development/met/plan/medical-workforce-analysis-report-2024-2025.pdf | 33 KB |

## Wszystkie źródła cytowane na stronie

Część z nich to artykuły i raporty, które cytujemy, a nie pobrane tabele.

- NFZ: Liczba pacjentów z danym rozpoznaniem ICD10, I–IV kw. 2025 (dane.gov.pl, zbiór 4895) — https://dane.gov.pl/pl/dataset/4895
- NFZ: Miesięczny raport dot. hospitalizacji JGP, 2025 (dane.gov.pl, zbiór 2581) — https://dane.gov.pl/pl/dataset/2581
- KRN: Zachorowania na nowotwory złośliwe 2000–2023 według województw (dane.gov.pl, zbiór 18216) — https://dane.gov.pl/pl/dataset/18216
- GUS BDL: Zgony wg przyczyn (P1344) i Szpitale ogólne, oddziały, leczeni (P1808) — https://bdl.stat.gov.pl/bdl/dane/podgrup/temat
- Ministerstwo Zdrowia: Biuletyn Statystyczny 2026, tablice 2.3.3–2.3.4 (lekarze specjaliści według województw) — https://ezdrowie.gov.pl/portal/home/badania-i-dane/biuletyn-statystyczny
- NFZ: Informator o umowach, API (umowy AOS 2025) — https://api.nfz.gov.pl/app-umw-api/
- NFZ: Personel medyczny wykazany do realizacji świadczeń, 2024 (dane.gov.pl, zbiór 4687) — https://dane.gov.pl/pl/dataset/4687
- MZ: Mapy potrzeb zdrowotnych 2022–2026, Kadry medyczne — lekarze według dziedzin i województw, 2025 — https://basiw.mz.gov.pl/mapy-informacje/mapa-2022-2026/analizy/kadry-medyczne/kadry-medyczne/
- TVP Info: prezydent Karol Nawrocki podpisał ustawę o kontroli wynagrodzeń lekarzy, 12.2026 — https://www.tvp.info/94387931/wchodzi-ustawa-o-kontroli-wynagrodzen-lekarzy-prezydent-karol-nawrocki-ja-zaakceptowal
- Hanna T.P. et al., Mortality due to cancer treatment delay: systematic review and meta-analysis, BMJ 2020;371:m4087 — https://pubmed.ncbi.nlm.nih.gov/33148535/
- Krajowy Rejestr Nowotworów: nowe zachorowania i zgony z powodu raka, 2023 — https://onkologia.org.pl/pliki/pl/arkusze-informacyjne/2023/Wszystkie_nowotwory_2023.pdf
- 300gospodarka: petycja «Można Lepiej!» — 674 (625 umów cywilnoprawnych + 49 umów o pracę), raport złożyło 23 % placówek — https://300gospodarka.pl/news/746297
- Bankier, 31.10.2024: prezes NRL — ok. 200, może 250 lekarzy powyżej 100 tys. zł — https://www.bankier.pl/wiadomosc/Zarobki-lekarzy-powyzej-100-tys-zl-Naczelna-Rada-Lekarska-podala-dane-8837669.html
- Gazeta Prawna: nawet 5,6 tys. lekarzy może zarabiać ponad 100 tys. zł (prezes AOTMiT, 5–10 % z ok. 56 tys.) — https://www.gazetaprawna.pl/biznes/zdrowie/artykuly/11264064,nawet-56-tys-lekarzy-moze-zarabiac-ponad-100-tys-zl.html
- TVN24: projekt planu finansowego NFZ na 2027 — przychody 237,3 mld zł — https://tvn24.pl/zdrowie/plan-finansowy-nfz-na-2027-rosna-wplywy-i-luka-co-krytykuje-opozycja-st9126139
- PAP: Prezydent podpisał ustawę o limitach zarobków lekarzy (11.12.2026) — https://samorzad.pap.pl/kategoria/aktualnosci/prezydent-podpisal-ustawe-o-limitach-zarobkow-lekarzy
- NIL OSAI: Mapy zdrowia 2017 — raport ogólny (234,3 godz./mies. z dyżurami) — https://nil.org.pl/uploaded_files/1575629862_mapy-2017-raport-ogolny-v1.pdf
- prawo.pl: Ile pracują lekarze (raport «Lekarz przyszłości», NIL i Uczelnia Łazarskiego, 2022) — https://www.prawo.pl/zdrowie/ile-pracuja-lekarze-gdzie-pracuja-lekarze,517891.html
- Bankier: Barometr WHC — średni czas oczekiwania 4,2 mies. (pomiary X–XI 2024) — https://www.bankier.pl/wiadomosc/Kolejki-do-lekarzy-w-Polsce-najdluzsze-od-2012-roku-8871627.html
- Termedia / Menedżer Zdrowia, 11.03.2026: refundacja leczenia onkologicznego w 2025 r. — 26,8 mld zł, w szpitalach ponad 22,5 mld (MZ, podkomisja sejmowa) — https://www.termedia.pl/mz/Naklady-na-leczenie-onkologiczne-ile-NFZ-wydal-w-2025-r-,66366.html
- GitHub ppatrzyk/polska-geojson — granice województw do mapy (uproszczone) — https://github.com/ppatrzyk/polska-geojson
- Sejm RP, druk 3157 — projekt rządowy z uzasadnieniem i OSR (2026) — https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3157
- Sejm RP, druk 3193 i 3193-A — sprawozdanie komisji i poprawki (2026) — https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3193
- Sejm RP, druk 3337 — uchwała Senatu z 31 poprawkami (2026) — https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3337
- Sejm RP, głosowania: posiedzenia 67 (22.10.2026) i 69 (19.11.2026), API Sejmu — https://api.sejm.gov.pl/sejm/term10/votings
- Rozporządzenie RM o minimalnym wynagrodzeniu na 2027 r., Dz.U. 2026 poz. 1213 — 4950 zł — https://dziennikustaw.gov.pl/DU/2026/1213
- Naczelna Izba Lekarska, Centralny Rejestr Lekarzy — zestawienie na 30.11.2026 — https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne
- GUS, Zasoby kadrowe w wybranych zawodach medycznych 2024 — https://stat.gov.pl/obszary-tematyczne/zdrowie/zdrowie/zasoby-kadrowe-w-wybranych-zawodach-medycznych-na-podstawie-zrodel-administracyjnych-w-2024-r-,28,4.html
- GUS, Bank Danych Lokalnych, zmienna 72305 — ludność województw 2025 — https://bdl.stat.gov.pl/bdl/start
- AOTMiT, dane o wynagrodzeniach w placówkach z umową z NFZ, luty 2026 — za Rynkiem Zdrowia — https://www.rynekzdrowia.pl/Finanse-i-zarzadzanie/Polowa-lekarzy-zarabia-powyzej-25-tys-zl-Znamy-dokladne-dane-o-wynagrodzeniach,284832,1.html
- Puls Medycyny: ilu lekarzy zarabia ponad 100 tys. — dane AOTMiT — https://pulsmedycyny.pl/system-ochrony-zdrowia/finanse/ilu-lekarzy-zarabia-ponad-100-tys-miesiecznie-dane-aotmit/
- Rzeczpospolita: prezes AOTMiT o prawdziwych zarobkach lekarzy — https://www.rp.pl/ochrona-zdrowia/art44407511-prezes-aotmit-rzad-bedzie-znal-prawdziwe-zarobki-lekarzy
- Deloitte, «Czas lekarza – czas pacjenta», 2026: CAWI, BGR Quantic, III–X 2026, n=1054, próba z samodoboru, bez ważenia — https://www.deloitte.com/pl/pl/Industries/life-sciences-health-care/research/raport-czas-lekarza-czas-pacjenta.html
- NIL, Raport CAP 2025 — zamiary lekarzy wobec limitów (CAWI, 631 pełnych ankiet) — https://nil.org.pl/uploaded_files/art_1765888033_raport-cap-2025.pdf
- NIL, Raport 3XM — formy zatrudnienia lekarzy (5599 respondentów) — https://nil.org.pl/uploaded_files/art_1737462910_raport-3xm-nil.pdf
- NIL i Uczelnia Łazarskiego, pilotażowe badanie zatrudnienia, 2022, n=248 (wg materiałów NIL) — https://nil.org.pl/uploaded_files/art_1666279731_lekarz-przyszlosci.pdf
- Petycja fundacji do Ministerstwa Zdrowia, 15.06.2026 (674 osoby z dochodem > 100 tys.), gov.pl — https://www.gov.pl/attachment/9296de4a-de35-443d-8d57-054f614cae4e
- NIPiP / MedMedia Consulting, Raport o stanie pielęgniarstwa i położnictwa, 2023 — https://nipip.pl/wp-content/uploads/2023/12/RAPORT-O-STANIE-PIELEGNIARSTWA-I-P-OLOZNICTWA-W-POLSCE-MAJ-2023.pdf
- Baltagi, Bratberg, Holmås (2005). A panel data study of physicians' labor supply: Norway. Health Econ 14:1035–45 — krótkookresowa elastyczność ≈ 0,3 — https://doi.org/10.1002/hec.991
- Andreassen, Di Tommaso, Strøm (2013). Do medical doctors respond to economic incentives? J Health Econ 32:392–409 — niska elastyczność zagregowana — https://doi.org/10.1016/j.jhealeco.2012.12.002
- Kalb et al. (2018). What factors affect physicians' labour supply. Health Econ 27:e101–e119 — małe ujemne elastyczności — https://doi.org/10.1002/hec.3572
- Rizzo, Blumenthal (1994). Physician labor supply: do income effects matter? J Health Econ 13:433–53 — https://doi.org/10.1016/0167-6296(94)90012-4
- García-Prado, González (2011). Whom do physicians work for? An analysis of dual practice. J Health Polit Policy Law 36:265–94 — https://doi.org/10.1215/03616878-1222721
- RPWDL 2.0 (Rejestr Podmiotów Wykonujących Działalność Leczniczą): indywidualne praktyki lekarskie, aktywne księgi, eksport 12.12.2026 (dane.gov.pl, zbiór 728) — https://dane.gov.pl/pl/dataset/728
- NFZ: Informator o umowach, API — umowy 2025 sieci LUX MED, Medicover, PZU Zdrowie, Enel-Med, Diagnostyka (providerName) — https://api.nfz.gov.pl/app-umw-api/
- CBOS, Komunikat z badań 69/2025: Korzystanie ze świadczeń i ubezpieczeń zdrowotnych (n=971, VI 2025) — https://cbos.pl/PL/publikacje/raporty/open_file.php?id=7056
- Debaty Zdrowie, 03.11.2025: rynek prywatnych usług medycznych > 32 mld zł, +9,5% (PIU i PMR) — https://www.debaty-zdrowie.pl/polski-rynek-private-healthcare-wzrost-o-95-r-r-rekordowe-przychody-sieci-lux-med-i-enel-med/
- Akademia ESG: Grupa LUX MED, sprawozdanie zrównoważonego rozwoju 2025 (przychody 5,9 mld zł) — https://akademiaesg.pl/esg-lux-med/
- Medicover AB, Annual Report 2025 — https://storage.mfn.se/b05e68fa-9240-44a1-b79b-ef6943ec3a9c/medicover-annual-report-2025.pdf
- Grupa PZU, Raport roczny 2025 (filar zdrowie) — https://raportroczny2025.pzu.pl/en/
- Bankier: Centrum Medyczne Enel-Med S.A., wyniki finansowe RR 2025 — https://www.bankier.pl/wiadomosc/CENTRUM-MEDYCZNE-ENEL-MED-S-A-Wyniki-finansowe-RR-2025-9121378.html
- Parkiet: Diagnostyka, wyniki 2025 — https://www.parkiet.com/medycyna-i-zdrowie/art44196821-slaby-czwarty-kwartal-diagnostyki-kurs-w-dol
- Eurofound PolicyWatch HU-2021-1: Hungary, new public health-care service contracts (95% of 110,000 signed) — https://static.eurofound.europa.eu/covid19db/cases/HU-2021-1_1243.html
- Heinrich Böll Stiftung, 29.03.2021: Hungary's healthcare law (survey of 7,700 physicians) — https://cz.boell.org/en/2021/03/29/hungarys-feudalistic-healthcare-law-triggers-4-000-healthcare-workers-leaving-one-day
- RMF24 / PAP, 19.05.2026: prezes NIL — około 600 lekarzy zarabiających powyżej 100 tys. zł brutto — https://www.rmf24.pl/ekonomia/news-zarobki-lekarzy-w-polsce-ilu-inkasuje-ponad-100-tys-zl,nId,8082637
- Forsal, 15.07.2025: prezes AOTMiT — 450–500 lekarzy powyżej 100 tys. zł w przeliczeniu na etat — https://forsal.pl/praca/wynagrodzenia/artykuly/9841128,ile-zarabiaja-lekarze-niektorzy-nawet-ponad-100-tys-zl-miesiecznie.html
- Money.pl / PAP, 11.12.2026: ustawa przygotowana po ujawnieniu nieprawidłowości w Warszawskim Szpitalu Południowym — https://www.money.pl/gospodarka/ustawa-o-zarobkach-lekarzy-podpisana-ministra-zdrowia-to-wazny-krok-7360527436843488a.html
- pacjent.gov.pl: karta DiLO — 28 dni na diagnostykę wstępną, 21 dni na pogłębioną — https://pacjent.gov.pl/print/pdf/node/121
- Rozporządzenie MZ z 6.11.2013 w sprawie świadczeń gwarantowanych z zakresu AOS (t.j. Dz.U. 2016 poz. 357 ze zm.), § 6a ust. 1 pkt 3 i ust. 4: 28 + 21 dni, łącznie do 7 tygodni od wpisania na listę oczekujących — strona aktu w ISAP z listą zmian — https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20130001413
- Rozporządzenie MZ zmieniające (Dz.U. 2017 poz. 1244): dodanie § 6a; późniejsze nowelizacje § 6a nie zmieniały — https://api.sejm.gov.pl/eli/acts/DU/2017/1244/text.html
- NFZ, 14.07.2026: szybka ścieżka onkologiczna i karta DiLO — diagnostyka do 7 tygodni, badania nielimitowane — https://www.nfz.gov.pl/aktualnosci/aktualnosci-centrali/masz-podejrzenie-nowotworu-sprawdz-czym-jest-szybka-sciezka-onkologiczna-i-karta-dilo,8976.html
- NFZ, 22.04.2026: Karta DiLO — priorytetowa realizacja badań, diagnostyka nielimitowana i finansowana w 100% — https://www.nfz.gov.pl/aktualnosci/aktualnosci-centrali/karta-dilo-wazne-informacje-dla-pacjentow,8928.html
- Narodowy Portal Onkologiczny: karta DiLO — do diagnozy nie więcej niż 7 tygodni (10.05.2025) — https://onkologia.pacjent.gov.pl/pl/pacjent/podejrzenie/dostalem-am-karte-dilo-i-co-dalej
- Irish Times, 31.12.2024: more than 60% of consultants on the public-only contract (end of November 2024) — https://www.irishtimes.com/health/2024/12/31/public-hospitals-made-almost-390m-from-private-patients-last-year
- HSE: Medical Workforce Analysis Report 2024–2025 (POCC23 ~55% of consultants, XII 2024) — https://www.hse.ie/eng/staff/leadership-education-development/met/plan/medical-workforce-analysis-report-2024-2025.pdf

Pełna lista z sumami kontrolnymi — `INDEX.csv`.
