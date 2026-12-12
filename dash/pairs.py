"""Disease -> specialty pairs for dashboard 06·2 (plan section 2). One place for the pipeline and the methodology table.
icd: list of (from, to) ICD-10 3-char ranges for NFZ patients (D1).
spec: model specialty group (loss, hours per doctor). crl: CRL fields used to scale doctor counts.
deaths: BDL keys (minus: subtracted). l3: MZ bulletin columns (level A). wards/aos: level B sources.
jgp: ICD chapter prefix in NFZ monthly JGP report. surg: surgical pair (K12).
gap=False: no need-gap index K8/K9 (deaths are not this specialty's outcome); K8 is also skipped below GAP_MIN_DEATHS.
no_patients: NFZ patient counts unusable (suppressed small cells). weak/note: key of a warning shown in the dashboard."""
PAIRS = [
 dict(id="onco", mpz=["Onkologia kliniczna","Radioterapia onkologiczna","Hematologia"], icd=[("C00","D09"),("D37","D48"),("D50","D89")], spec="Онкологія і гематологія",
      crl=["Onkologia kliniczna","Radioterapia onkologiczna","Hematologia","Onkologia i hematologia dziecięca"],
      deaths=["cancer"], cancer=True, wards=["onco","haemato"], aos=["ONKOLOG","HEMATOLOG"], jgp="C00", surg=True, main=True),
 dict(id="cardio", mpz=["Kardiologia"], icd=[("I00","I52"),("I70","I99")], spec="Кардіологія", crl=["Kardiologia","Kardiologia dziecięca"],
      deaths=["circ"], deaths_minus=["cerebro"], wards=["cardio"], aos=["KARDIOLOG"], jgp="I00", main=True),
 dict(id="ortho", mpz=["Ortopedia i traumatologia narządu ruchu"], icd=[("M00","M99"),("S00","T14")], spec="Ортопедія і травматологія", crl=["Ortopedia i traumatologia narządu ru..."],
      deaths=["musc"], wards=["ortho"], aos=["ORTOPED"], jgp="M00", surg=True, main=True),
 dict(id="psych", icd=[("F00","F99")], spec="Психіатрія", crl=["Psychiatria","Psychiatria dzieci i młodzieży"],
      deaths=["mental"], l3=["psych"], wards=["psych"], aos=["PSYCHIATR"], jgp=None, main=True, gap=False, no_patients=True, weak="psych"),
 dict(id="paed", icd=None, spec="Педіатрія", crl=["Pediatria"], deaths=[], l3=["paed"], wards=["paed"], aos=[], jgp=None, main=True, children=True),
 dict(id="neuro", icd=[("G00","G99"),("I60","I69")], spec="Неврологія", crl=["Neurologia","Neurologia dziecięca"],
      deaths=["nervous","cerebro"], l3=["neuro"], wards=["neuro"], aos=["NEUROLOG"], jgp="G00"),
 dict(id="diab", icd=[("E00","E07"),("E10","E14"),("E65","E68")], spec="Інші консервативні", crl=["Diabetologia","Endokrynologia"],
      deaths=["diabetes"], l3=["diab"], wards=[], aos=["DIABETOLOG","ENDOKRYNOLOG"], jgp="E00", note="diab"),
 dict(id="resp", icd=[("J40","J99")], spec="Внутрішні хвороби", crl=["Choroby płuc","Choroby wewnętrzne"],
      deaths=["resp"], l3=["lungs","internal"], wards=["internal"], aos=["GRUŹLIC","CHORÓB PŁUC"], jgp="J00", weak="resp"),
 dict(id="digest", icd=[("K20","K93")], spec="Хірургія загальна й онкологічна", crl=["Chirurgia ogólna","Gastroenterologia"],
      deaths=["digest"], l3=["surg"], wards=["surg_gen"], aos=["CHIRURGII OGÓLNEJ","GASTROENTEROLOG"], jgp="K00", surg=True, weak="digest"),
 dict(id="uro", mpz=["Urologia"], icd=[("N00","N51")], spec="Урологія", crl=["Urologia","Urologia dziecięca"],
      deaths=["genit"], wards=["uro"], aos=["UROLOG"], jgp="N00", surg=True, gap=False),
 dict(id="obgyn", icd=[("N70","N98"),("O00","O99")], spec="Акушерство і гінекологія",
      crl=["Położnictwo i ginekologia","Ginekologia onkologiczna","Perinatologia"], deaths=[], l3=["obgyn"], wards=["gyn"],
      aos=["GINEKOLOG"], jgp="O00", surg=True, private=True),
 dict(id="eye", icd=[("H00","H59")], spec="Офтальмологія", crl=["Okulistyka"], deaths=[], l3=["eye"], wards=["eye"], aos=["OKULIST"], jgp="H00", private=True),
 dict(id="ent", icd=[("H60","H95"),("J30","J39")], spec="Отоларингологія", crl=["Otorynolaryngologia","Otorynolaryngologia dziecięca","Audiologia i foniatria"],
      deaths=[], l3=["ent"], wards=["ent"], aos=["OTOLARYNGOLOG"], jgp="H60"),
 dict(id="derm", icd=[("L00","L99")], spec="Дерматологія", crl=["Dermatologia i wenerologia"], deaths=[], l3=["derm"], wards=["derm"], aos=["DERMATOLOG"], jgp="L00", private=True),
 dict(id="neonat", mpz=["Neonatologia"], icd=[("P00","P96")], spec="Неонатологія", crl=["Neonatologia"], deaths=["perinatal"], wards=["neonat"], aos=[], jgp="P00"),
]
# MZ bulletin 2.3.3/2.3.4 columns (level A, specialists by voivodeship of main workplace, 31.12.2025)
L3_COLS = {"radiol": ("Tablica 2.3.3", 3), "internal": ("Tablica 2.3.3", 4), "diab": ("Tablica 2.3.3", 5), "paed": ("Tablica 2.3.3", 6),
           "lungs": ("Tablica 2.3.3", 7), "psych": ("Tablica 2.3.4", 1), "derm": ("Tablica 2.3.4", 2), "neuro": ("Tablica 2.3.4", 3),
           "surg": ("Tablica 2.3.4", 4), "obgyn": ("Tablica 2.3.4", 5), "ent": ("Tablica 2.3.4", 6), "eye": ("Tablica 2.3.4", 7)}
SURGEON_SPECS = {"onco": "Хірургія загальна й онкологічна", "ortho": "Ортопедія і травматологія", "digest": "Хірургія загальна й онкологічна",
                 "uro": "Урологія", "obgyn": "Акушерство і гінекологія"}
GAP_MIN_DEATHS = 5000   # national deaths a year below which a regional death rate is too noisy for K8
ANAEST = "Анестезіологія та інтенсивна терапія"
