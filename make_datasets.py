"""Collect every data file the article uses into datasets/ (copies, grouped by topic) with an index.
Run: .venv/bin/python make_datasets.py   (re-run after data changes; pipeline keeps reading data/)."""
import csv, hashlib, json, re, shutil
from pathlib import Path
R = Path(__file__).resolve().parent; OUT = R / "datasets"
MAN = json.load(open(R / "data/raw/dash/MANIFEST.json"))
G = [  # (folder, source glob, what, source / URL)
 ("01-ustawa", "data/raw/3157*", "Rządowy projekt ustawy, druk sejmowy 3157 (tekst, uzasadnienie)", "https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3157"),
 ("01-ustawa", "data/raw/3141*", "Druk sejmowy 3141", "https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3141"),
 ("01-ustawa", "data/raw/3193*", "Sprawozdanie komisji, druki 3193 i 3193-A", "https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3193"),
 ("01-ustawa", "data/raw/3337*", "Uchwała Senatu, druk 3337", "https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3337"),
 ("01-ustawa", "data/raw/3389*", "Druk sejmowy 3389", "https://www.sejm.gov.pl/Sejm10.nsf/druk.xsp?nr=3389"),
 ("01-ustawa", "data/raw/du-2026-1213.pdf", "Dz.U. 2026 poz. 1213 — opublikowana ustawa", "https://dziennikustaw.gov.pl/DU/2026/1213"),
 ("01-ustawa", "data/raw/votes6*.json", "Głosowania Sejmu, posiedzenia 67 i 69", "https://api.sejm.gov.pl/sejm/term10/votings/"),
 ("01-ustawa", "data/raw/prints.json", "Lista druków Sejmu (API)", "https://api.sejm.gov.pl/sejm/term10/prints"),
 ("02-lekarze", "data/crl_specialties_2026-11-30.json", "CRL: lekarze wykonujący zawód według specjalności, stan na 30.11.2026", "https://nil.org.pl (Centralny Rejestr Lekarzy, zestawienia)"),
 ("02-lekarze", "data/raw/web/crl/*", "Zestawienia CRL (PDF i tekst)", "https://nil.org.pl/rejestry/centralny-rejestr-lekarzy/informacje-statystyczne"),
 ("02-lekarze", "data/raw/web/gov-9296.pdf", "gov.pl: petycja Fundacji «Można Lepiej!» z 15.06.2026", "https://www.gov.pl"),
 ("02-lekarze", "data/raw/web/aotmit_*", "AOTMiT: zrzuty tabel wynagrodzeń", "https://www.aotm.gov.pl"),
 ("02-lekarze", "data/raw/dash/mz_biuletyn_2026.xlsx", "MZ, Biuletyn Statystyczny 2026, tabl. 2.3.3–2.3.4", MAN["mz_biuletyn_2026.xlsx"]["url"]),
 ("02-lekarze", "data/dash/mz_kadry_2025.*", "MZ, Mapy potrzeb zdrowotnych, Kadry medyczne 2025: lekarze na 100 tys. (spisane ręcznie z panelu)", "https://basiw.mz.gov.pl/mapy-informacje/mapa-2022-2026/analizy/kadry-medyczne/kadry-medyczne/"),
 ("02-lekarze", "data/raw/dash/nfz_staff_2024.xml", "NFZ: personel w umowach, 2024 (zbiór 4687)", MAN["nfz_staff_2024.xml"]["url"]),
 ("03-choroby", "data/raw/dash/nfz_icd_2025.zip", "NFZ: pacjenci według ICD-10, I–IV kw. 2025 (zbiór 4895)", MAN["nfz_icd_2025.zip"]["url"]),
 ("03-choroby", "data/raw/dash/krn_woj.csv", "KRN: zachorowania na nowotwory 2000–2023 według województw (zbiór 18216)", MAN["krn_woj.csv"]["url"]),
 ("03-choroby", "data/raw/dash/bdl/*", "GUS BDL: zgony według przyczyn, ludność, leczeni na oddziałach (JSON według zmiennej)", "https://bdl.stat.gov.pl/api/v1/data/by-variable/<id>"),
 ("03-choroby", "data/raw/bdl-72305.json", "GUS BDL: ludność (zmienna 72305)", "https://bdl.stat.gov.pl/api/v1/data/by-variable/72305"),
 ("04-umowy-nfz", "data/raw/dash/nfz_umw", "NFZ API umów: 7 063 umowy AOS 2025, karty z planami", "https://api.nfz.gov.pl/app-umw-api"),
 ("03-choroby", "data/raw/dash/MANIFEST.json", "Adresy, daty i sha256 pobranych plików", "dash/fetch.py"),
 ("05-mapa", "data/geo/*", "Granice województw", "github.com/ppatrzyk/polska-geojson"),
 ("06-przetworzone", "data/dash/*.csv", "Tabele pośrednie rozdziału 06·2 (zbudowane skryptami dash/)", "dash/*.py"),
 ("06-przetworzone", "data/dash/contracts_meta.json", "Kompletność pobrania umów NFZ", "dash/nfz_contracts.py"),
 ("06-przetworzone", "data/private_*.json", "Indeks rynku prywatnego z RPWDL i gracze prywatni (zbudowane skryptami model/private_index.py, dash/nfz_players.py); surowy RPWDL nie jest dołączony, bo zawiera dane osobowe — pobierz z dane.gov.pl/pl/dataset/728", "https://dane.gov.pl/pl/dataset/728"),
 ("07-wyniki", "results/*", "Wyniki modelu (mc.json, runs.csv, nurses.json) i rozdziału 06·2 (dash.json)", "model/run_mc.py, dash/build_json.py"),
]
def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return h.hexdigest()
if OUT.exists(): shutil.rmtree(OUT)
rows, seen = [], set()
for folder, pat, what, src in G:
    for p in sorted(R.glob(pat)):
        if p in seen or p.name == ".DS_Store": continue
        seen.add(p); dst = OUT / folder / p.name
        dst.parent.mkdir(parents=True, exist_ok=True)
        if p.is_dir():
            shutil.copytree(p, dst); size = sum(f.stat().st_size for f in dst.rglob("*") if f.is_file()); h = f"{sum(1 for f in dst.rglob('*') if f.is_file())} plików"
        else:
            shutil.copy2(p, dst); size = dst.stat().st_size; h = sha(dst)[:16]
        rows.append([folder, p.name, what, src, str(p.relative_to(R)), size, h])
# Polish labels inside copied JSON/CSV (originals keep the Ukrainian labels the article uses)
import sys; sys.path.insert(0, str(R / "web")); sys.path.insert(0, str(R)); import i18n_data as I
from model import params as P
PLMAP = dict(I.SPEC["pl"])
PLMAP.update({P.PRIORS[k][3]: I.PRIOR["pl"][k] for k in P.PRIORS if k in I.PRIOR["pl"]})
PLMAP.update({P.BEHAVIOUR_MODELS[k]["label"]: I.BEH["pl"][k] for k in I.BEH["pl"]})
PLMAP.update({P.POPULATIONS[k]["label"]: I.POP["pl"][k] for k in I.POP["pl"]})
PLMAP.update({
 "AOTMiT (оцінка голови агенції): 2,8–5,6 тис.; НІЛ: 200–250": "AOTMiT (szacunek prezesa agencji): 2,8–5,6 tys.; NIL: 200–250",
 "NIL CAP 11.2025, n=631: скоротити години 45 %, у приватне 38 %, піти з публічного 22 %": "NIL CAP 11.2025, n=631: skrócić godziny 45%, do prywatnego 38%, odejść z publicznego 22%",
 "Оцінка лише ліміту годин; ставка медсестри (~50–90 зл/год) не досягає 1/20 МЗП, а місячна стеля 79 200 зл недосяжна.": "Szacunek tylko limitu godzin; stawka pielęgniarki (~50–90 zł/godz.) nie osiąga 1/20 płacy minimalnej, a miesięczny pułap 79 200 zł jest nieosiągalny.",
 "AOTMiT (голова агенції): 5–10 % = 2,8–5,6 тис. за сумою договорів; 450–500 у перерахунку на етат; НРЛ (X.2024): 200–250; НІЛ (V.2026): ≈ 600": "AOTMiT (prezes agencji): 5–10% = 2,8–5,6 tys. według sumy umów; 450–500 w przeliczeniu na etat; NRL (X.2024): 200–250; NIL (V.2026): ≈ 600",
 ", без змін 23 %": ", bez zmian 23%",
 "виручка однієї \u0441\u043f\u00f3\u0142\u043a\u0438 (KRS), маржа — усієї групи разом з іншими країнами": "przychód jednej spółki (KRS), marża — całej grupy łącznie z innymi krajami",
 "включно зі страхуванням і абонементами — частка ринку завищена": "łącznie z ubezpieczeniami i abonamentami — udział w rynku zawyżony",
 "лабораторії: годин лікарів не продають, тому в прогнозі прибутку не враховано": "laboratoria: nie sprzedają godzin lekarzy, więc nie uwzględniono ich w prognozie zysku",
 "маржа на додатковій виручці відносно середньої операційної маржі мережі": "marża od dodatkowego przychodu względem średniej marży operacyjnej sieci",
 "маржа, яку мережа втрачає на послугах NFZ, що зникають": "marża, którą sieć traci na znikających świadczeniach NFZ",
 "операційна маржа мережі, якщо вона не публічна": "marża operacyjna sieci, jeśli nie jest publiczna",
 "скільки нових грошей отримують мережі відносно своєї частки ринку (решту — власні кабінети лікарів)": "ile nowych pieniędzy trafia do sieci względem ich udziału w rynku (reszta — do indywidualnych praktyk lekarzy)",
 "частка ціни приватного прийому, яку отримує лікар": "część ceny prywatnej wizyty, którą otrzymuje lekarz",
 "кореляція ставки й годин (невідомий спільний розподіл)": "korelacja stawki i godzin (nieznany rozkład łączny)",
 "сила обрізання (частка оплати чи годин), за якої половина зачеплених узагалі змінює поведінку; решта поглинає зміну": "siła obcięcia (część wynagrodzenia lub godzin), przy której połowa objętych w ogóle zmienia zachowanie; reszta przyjmuje zmianę",
 "яка частка додаткового очікування доходить до онкологічних пацієнтів (швидка онкологічна черга DiLO частково захищає)": "jaka część dodatkowego oczekiwania dociera do pacjentów onkologicznych (szybka ścieżka onkologiczna DiLO częściowo chroni)",
})
CYR = re.compile(r"[А-Яа-яІіЇїЄєҐґ]")
for p in sorted(OUT.rglob("*")):
    if p.is_file() and p.suffix in (".json", ".csv", ".md", ".txt") and CYR.search(t := p.read_text(errors="ignore")):
        for k in sorted(PLMAP, key=len, reverse=True):
            t = t.replace(json.dumps(k, ensure_ascii=False)[1:-1], json.dumps(PLMAP[k], ensure_ascii=False)[1:-1]).replace(k, PLMAP[k])
        p.write_text(t)
        left = sorted(set(re.findall(r"[А-Яа-яІіЇїЄєҐґ][А-Яа-яІіЇїЄєҐґ ʼ'-]*", t)))
        if left: print("UNTRANSLATED", p.relative_to(OUT), left[:10])
# 08-zrodla: dated copies of the cited sources (make_sources.py). Official documents and open data are shipped;
# press, journals and company or association reports are listed with URL, date and sha256 only (copyright).
SM = json.load(open(R / "data/raw/sources/MANIFEST.json"))
SD = OUT / "08-zrodla"; SD.mkdir(parents=True, exist_ok=True)
for r in SM:
    for f in [r["file"]] + [e["file"] for e in r["extra"]]:
        if f and r["licence"] == "public":
            shutil.copy2(R / "data/raw/sources" / f, SD / f)
            rows.append(["08-zrodla", f, r["title"], r["url"], f"data/raw/sources/{f}", (SD / f).stat().st_size, sha(SD / f)[:16]])
(SD / "MANIFEST.json").write_text(json.dumps([dict(r, shipped=r["licence"] == "public") for r in SM], ensure_ascii=False, indent=1))
with open(OUT / "INDEX.csv", "w", newline="") as f:
    w = csv.writer(f); w.writerow(["folder", "plik", "opis", "zrodlo", "sciezka_oryginalna", "bajty", "sha256_16_lub_liczba_plikow"]); w.writerows(rows)
# sources cited on the page (incl. ones not stored as files)
bp = (R / "web/build.py").read_text()
cited = re.findall(r'dict\(t="([^"]+)", url="([^"]+)"', bp)
md = ["# Dane do artykułu 46 «Limity dla medyków»", "",
      f"Kopie wszystkich plików danych używanych w artykule, pogrupowane tematycznie. Oryginały pozostają w `data/` i `results/`; folder odtwarza skrypt `make_datasets.py`. Razem {len(rows)} pozycji, {sum(r[5] for r in rows)/1e6:.1f} MB. Etykiety w plikach JSON/CSV przetłumaczono na polski.", "",
      "| Folder | Zawartość |", "|---|---|",
      "| 01-ustawa | Teksty ustawy, druki Sejmu i Senatu, głosowania |",
      "| 02-lekarze | Rejestr lekarzy CRL, NIL, MZ (Biuletyn, Mapy potrzeb), personel NFZ, wynagrodzenia |",
      "| 03-choroby | Pacjenci NFZ według ICD-10, rejestr nowotworów KRN, GUS: zgony, ludność, oddziały |",
      "| 04-umowy-nfz | Umowy NFZ na ambulatoryjną opiekę specjalistyczną 2025 (karty JSON) |",
      "| 05-mapa | Granice województw |",
      "| 06-przetworzone | Tabele pośrednie zbudowane skryptami |",
      "| 07-wyniki | Wyniki modelu i rozdziału 06·2 |",
      "| 08-zrodla | Datowane kopie cytowanych dokumentów urzędowych i otwartych danych; dla prasy, czasopism i raportów — tylko adres, data pobrania i sha256 (`MANIFEST.json`) |", "",
      "## Pliki", "", "| Folder | Plik | Opis | Źródło | Rozmiar |", "|---|---|---|---|---|"]
for r in rows: md.append(f"| {r[0]} | {r[1]} | {r[2]} | {r[3]} | {r[5]/1e6:.2f} MB |" if r[5] > 1e5 else f"| {r[0]} | {r[1]} | {r[2]} | {r[3]} | {r[5]/1e3:.0f} KB |")
md += ["", "## Wszystkie źródła cytowane na stronie", "", "Część z nich to artykuły i raporty, które cytujemy, a nie pobrane tabele.", ""]
def pl(t):
    for x, y in sorted(I.SRC_GLOSS["pl"], key=lambda z: -len(z[0])): t = t.replace(x, y)
    return t
md += [f"- {pl(t)} — {u}" for t, u in cited]
md += ["", "Pełna lista z sumami kontrolnymi — `INDEX.csv`."]
(OUT / "README.md").write_text("\n".join(md) + "\n")
print(len(rows), "items,", round(sum(r[5] for r in rows) / 1e6, 1), "MB,", len(cited), "cited sources")
