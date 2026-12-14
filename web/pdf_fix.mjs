// PDF-only text fixes, citation keys and figure labels. Used by make_pdf.mjs; the web page is not changed.

// Phrases that refer to the interactive page (switches, tooltips, pickers) → static wording.
export const FIX = {
  en: [
    ["The switch changes the unknown joint structure:", "The figure shows structure 2 of three variants of the unknown joint structure (the others are in the online version):"],
    ["the tooltip shows the P5–P95", "P5–P95 ranges are in the online version"],
    ["The switch sets what the colour shows", "Colour shows the measure named under the map; other measures are in the online version"],
    ["On the map, the \"Without the regional assumption\" switch shows the same runs", "In the online version, the \"Without the regional assumption\" view of the map shows the same runs"],
    ["(see the \"Longer queue\" switch on the map above)", "(the \"Longer queue\" view of the map in the online version)"],
    ["Pick a disease and a voivodeship to see the rest.", "The other diseases and voivodeships are in the online dashboard."],
  ],
  pl: [
    ["Przełącznik zmienia nieznaną nam strukturę łączną:", "Rycina pokazuje strukturę 2 z trzech wariantów nieznanej nam struktury łącznej (pozostałe w wersji online):"],
    ["w podpowiedzi P5–P95", "zakresy P5–P95 w wersji online"],
    ["Przełącznik ustala, co pokazuje kolor", "Kolor pokazuje miarę podaną pod mapą; pozostałe miary są w wersji online"],
    ["Na mapie przełącznik „Bez założenia regionalnego” pokazuje", "W wersji online widok mapy „Bez założenia regionalnego” pokazuje"],
    ["(na mapie wyżej przełącznik „Dłuższa kolejka”)", "(widok mapy „Dłuższa kolejka” w wersji online)"],
    ["Wybierz chorobę i województwo, by zobaczyć resztę.", "Pozostałe choroby i województwa są w dashboardzie online."],
  ],
};

export const WORDS = {
  en: {fig: "Figure", tab: "Table", printed: "Printed variant", other: "other variants are in the online version"},
  pl: {fig: "Rycina", tab: "Tabela", printed: "Wariant w druku", other: "pozostałe warianty są w wersji online"},
};

// [key, regex for the mention in the text, regex that finds the item in the numbered source list]
// The number is looked up at build time, so a reordered source list cannot give a wrong number.
export const CITE = [
  ["Deloitte", "Deloitte", "Deloitte, «Czas lekarza"],
  ["Baltagi", "Baltagi", "Baltagi"],
  ["Andreassen", "Andreassen", "Andreassen"],
  ["Kalb", "Kalb", "Kalb et al"],
  ["Rizzo", "Rizzo", "Rizzo"],
  ["García-Prado", "García-Prado", "García-Prado"],
  ["Hanna", "Hanna (et al\\.|i in\\.)", "Hanna T\\.P"],
  ["KRN", "\\bKRN\\b", "Krajowy Rejestr Nowotworów: n"],
  ["WHC", "Barometr WHC|WHC Barometer|WHC barometer", "Barometr WHC"],
  ["CAP", "NIL survey(?! \\(«Mapy)|ankiet\\w* NIL(?! \\(„Mapy)|CAP 2025", "CAP 2025"],
  ["3XM", "3XM", "3XM"],
  ["Lazarski", "Lazarski|Łazarskiego", "(pilot employment study|pilotażowe badanie)"],
  ["CRL", "\\bCRL\\b", "Centralny Rejestr Lekarzy"],
  ["GUS141", "141[,  ]?193", "Zasoby kadrowe"],
  ["3157", "(print|druk\\w*) 3157", "3157"],
  ["3193", "(print|druk\\w*) 3193", "print 3193|druk 3193"],
  ["3337", "(print|druk\\w*) 3337", "3337"],
  ["AOTMiT", "AOTMiT", "AOTMiT, (pay data|dane o wynagrodzeniach)"],
  ["NFZ0422", "22\\.04\\.2026", "NFZ, 22\\.04\\.2026"],
  ["NFZ0714", "14\\.07\\.2026", "NFZ, 14\\.07\\.2026"],
  ["DiLO-reg", "§ 6a", "§ 6a ust\\. 1"],
  ["Termedia", "Menedżer Zdrowia", "Menedżer Zdrowia"],
  ["CBOS", "CBOS", "CBOS"],
  ["PMR", "\\bPMR\\b", "PIU i PMR"],
  ["Eurofound", "Eurofound", "Eurofound"],
  ["Böll", "Böll", "Böll"],
  ["MOK", "\\(MOK\\)", "hvg\\.hu"],
  ["Irish Times", "Irish Times|Ireland|Irlandi[aiąę]?(?![a-ząćęłńóśźż])", "Irish Times"],
  ["HSE", "\\bHSE\\b", "HSE: Medical Workforce"],
  ["Południowy", "Southern Hospital|Szpital\\w* Południow\\w*", "Szpitalu Południo"],
  ["Mapy potrzeb", "Mapy potrzeb|health needs maps", "Mapy potrzeb zdrowotnych"],
  ["Biuletyn", "Biuletyn Statystyczny|Statistical Bulletin", "Biuletyn Statystyczny"],
  ["RPWDL", "RPWDL", "RPWDL 2\\.0"],
  ["Mapy zdrowia", "Mapy zdrowia|Health maps 2017", "Mapy zdrowia 2017"],
  ["minwage", "4[,  ]?950", "minimalnym wynagrodzeniu na 2027"],
];
