// Extra content for the PDF editions: structured abstract (numbers read from results/), and for the medRxiv edition
// the IMRaD order, a STRESS-ABS checklist and an ODD summary. Used by make_pdf.mjs.
import fs from "fs";
const R = p => JSON.parse(fs.readFileSync(new URL("../results/" + p, import.meta.url), "utf8"));
const mc = R("mc.json"), dc = R("decompose.json"), S = mc.summary, M = mc.meta;

const k = (v, lg) => lg === "en" ? Math.round(v / 1000).toLocaleString("en") : String(Math.round(v / 1000));
const p1 = (v, lg) => (v * 100).toFixed(1).replace(".", lg === "en" ? "." : ",");
const d1 = (v, lg) => v.toFixed(1).replace(".", lg === "en" ? "." : ",");
const n = (v, lg) => Math.round(v).toLocaleString(lg === "en" ? "en" : "pl").replace(/ /g, " ");

// specialties with the largest median loss — names checked, so a change in results cannot slip through silently
const top = [...mc.spec].sort((a, b) => b.loss.p50 - a.loss.p50).slice(0, 3).map(s => s.name);
const TOP = ["Анестезіологія та інтенсивна терапія", "Ортопедія і травматологія", "Радіологія і ядерна медицина"];
if (top.join("|") !== TOP.join("|")) throw new Error("top specialties changed: " + top.join(", ") + " — update the abstract text in pdf_extra.mjs");

export function abstract(lg) {
  const ex = S.n_exposed, hr = S.n_exposed_hours, ls = S.net_loss_share_2028, fte = S.net_loss_fte_2028, w = S.wait_added_months_2028;
  if (lg === "en") return `
<p class="doc-absp"><b>Objective.</b> To estimate the effects of Poland's 2026 law capping the working hours and pay of health professionals in facilities contracted by the National Health Fund (NFZ).</p>
<p class="doc-absp"><b>Methods.</b> We built a synthetic population of 141,000 physicians calibrated to data from the Agency for Health Technology Assessment and Tariff System (AOTMiT), surveys by the Polish Chamber of Physicians (NIL) and Deloitte, and the national physician (CRL) and provider (RPWDL) registers. A legal engine implements the law's four caps. We ran ${n(M.n_runs, lg)} Monte Carlo simulations (Latin hypercube over 31 parameters, three behavioural models).</p>
<p class="doc-absp"><b>Results.</b> At least one cap will apply to ${k(ex.p50, lg)},000 physicians (90% interval: ${k(ex.p5, lg)},000–${k(ex.p95, lg)},000). This is mainly because of the cap of 8 minimum wages per full-time post (about PLN 237 per hour), not the hours cap (${k(hr.p50, lg)},000; ${k(hr.p5, lg)},000–${k(hr.p95, lg)},000). In 2028, the NFZ will lose ${p1(ls.p50, lg)}% of physician hours (${p1(ls.p5, lg)}–${p1(ls.p95, lg)}%), equivalent to ${n(Math.round(fte.p50 / 100) * 100, lg)} full-time posts. Without the assumed intention–action gap, the loss would be about ${p1(dc.intent.p50, lg)}%. Anaesthesiology, orthopaedics and radiology lose the most. Waiting times increase by ${d1(w.p50, lg)} months (${d1(w.p5, lg)}–${d1(w.p95, lg)}), an upper-bound estimate because the queue model omits demand adjustment.</p>
<p class="doc-absp"><b>Conclusions.</b> The law affects tens of thousands of physicians, not a few hundred. The outcome depends mainly on how physicians respond and how quickly facilities replace lost hours, both measurable in the first months after the law takes effect.</p>
<p class="doc-absp"><b>Keywords:</b> health workforce, physician pay regulation, working hours, dual practice, microsimulation, Monte Carlo, Poland</p>`;
  return `
<p class="doc-absp"><b>Cel.</b> Oszacowanie skutków ustawy z 2026 r., która ogranicza godziny pracy i wynagrodzenia medyków w placówkach z umową z NFZ.</p>
<p class="doc-absp"><b>Metody.</b> Zbudowaliśmy syntetyczną populację 141 tys. lekarzy, skalibrowaną do danych AOTMiT, ankiet NIL i Deloitte oraz rejestrów CRL i RPWDL. Silnik prawny odtwarza cztery limity ustawy. Wykonaliśmy ${n(M.n_runs, lg)} przebiegów Monte Carlo (hiperkostka łacińska po 31 parametrach, trzy modele zachowań).</p>
<p class="doc-absp"><b>Wyniki.</b> Co najmniej jeden limit obejmie ${k(ex.p50, lg)} tys. lekarzy (przedział 90%: ${k(ex.p5, lg)}–${k(ex.p95, lg)} tys.), głównie przez pułap 8 płac minimalnych na etat (ok. 237 zł/h), a nie przez limit godzin (${k(hr.p50, lg)} tys.; ${k(hr.p5, lg)}–${k(hr.p95, lg)} tys.). W 2028 r. z NFZ zniknie ${p1(ls.p50, lg)}% godzin lekarskich (${p1(ls.p5, lg)}–${p1(ls.p95, lg)}%), czyli ${d1(fte.p50 / 1000, lg)} tys. etatów. Bez założenia o luce między zamiarem a działaniem byłoby to ok. ${p1(dc.intent.p50, lg)}%. Najwięcej tracą anestezjologia, ortopedia i radiologia. Kolejki wydłużą się o ${d1(w.p50, lg)} miesiąca (${d1(w.p5, lg)}–${d1(w.p95, lg)}); to szacunek górny, bo model pomija równoważenie popytu.</p>
<p class="doc-absp"><b>Wnioski.</b> Ustawa obejmuje dziesiątki tysięcy lekarzy, a nie kilkuset. Wynik zależy głównie od reakcji lekarzy i tempa zastępstw, a te można zmierzyć w pierwszych miesiącach po wejściu ustawy w życie.</p>
<p class="doc-absp"><b>Słowa kluczowe:</b> zasoby kadrowe w ochronie zdrowia, regulacja wynagrodzeń, czas pracy lekarzy, NFZ, mikrosymulacja, Monte Carlo</p>`;
}

// medRxiv edition (English only)
export const MEDRXIV = {
  title: "Caps on physicians' working hours and pay in Poland: a calibrated synthetic-population simulation of the 2026 law",
  sub: "A simulation study · preprint, not peer-reviewed",
  // IMRaD parts: [heading, section ids in order]; ids not listed go to the supplement, "s0" (In 30 seconds) is dropped
  parts: [
    ["Introduction", ["why", "s1"]],
    ["Methods", ["@design", "@method", "s2", "s4", "reg"]],
    ["Results", ["s3", "s5", "s6", "pat", "dash", "s7", "s8", "s9", "s10"]],
    ["Discussion and limitations", ["disc"]],
    ["Declarations", ["about"]],
    ["References and data", ["src"]],
    ["Supplementary material", ["@stress", "@odd", "priv", "calc"]],
  ],
  drop: ["s0"],
  design: `<p><b>Study design.</b> This is a simulation study: a static microsimulation of a calibrated synthetic population of physicians, run through a rule-based legal engine that reproduces the four caps of the law, with behavioural responses and provider replacement drawn from wide prior ranges in a Monte Carlo design (${M.n_runs.toLocaleString("en")} runs kept of ${M.n_runs_drawn.toLocaleString("en")} drawn, ${M.n_agents.toLocaleString("en")} agents per run, scale ×${M.scale.toFixed(2)}). No real individuals are modelled; the population reproduces published shares and medians.</p>
<p><b>Reporting.</b> The report follows the STRESS-ABS guidelines for agent-based simulation studies (Monks et al., 2019); the completed checklist is in Supplementary S1. A summary of the model in the ODD format (Grimm et al., 2020) is in Supplementary S2. The full code, the results of every run and the input data are public (Declarations, Data availability).</p>
<p class="doc-ref">Monks T, Currie CSM, Onggo BS, Robinson S, Kunc M, Taylor SJE. Strengthening the reporting of empirical simulation studies: introducing the STRESS guidelines. <i>Journal of Simulation</i> 2019;13(1):55–67. doi:10.1080/17477778.2018.1442155<br>
Grimm V, Railsback SF, Vincenot CE, et al. The ODD protocol for describing agent-based and other simulation models: a second update to improve clarity, replication, and structural realism. <i>JASSS</i> 2020;23(2):7. doi:10.18564/jasss.4259</p>`,
  stress: () => {
    const rows = [
      ["1.1", "Purpose of the model", "Introduction (00·1, 01): effects of the 2026 caps on physicians' NFZ hours, pay and patient access."],
      ["1.2", "Model outputs", "Physicians affected by each cap; NFZ hours and full-time posts lost per year 2027–2030; money flows (physicians, providers, patients, private chains); added waiting time; diagnostic delay for cancer (hypothesis). Sections 03–07·1."],
      ["1.3", "Experimentation aims", "How results depend on behaviour (models A/B/C), on the reading of the hours cap (private hours counted or not) and on the unknown joint structure of hours, contracts and rates (structures 1–3). Section 08."],
      ["2.1", "Base model overview diagram", "Text description of the chain population → legal engine → reaction → provider replacement → hours lost → queues (Methods, Method in detail; 06·1). No formal state chart."],
      ["2.2", "Base model logic", "Methods, Method in detail: population, law, behaviour, providers, uncertainty."],
      ["2.3", "Scenario logic", "Behavioural models A (mostly cut hours), B (mostly move to private), C (mostly leave the NFZ); two readings of the hours cap; three population structures (03, 04, 08)."],
      ["2.4", "Algorithms", "Legal engine (01; tested in Python and JavaScript); multinomial logit for reactions (04); calibration of rates by root finding and rejection of runs missing the share of contracts above PLN 100k by more than ±10% (history matching, 08); demand-limited private income (07, 07·1)."],
      ["2.5.1", "Environment", "NFZ-contracted providers (aggregate), private market by specialty (RPWDL index, 05), 16 voivodeships (06), years 2027–2030."],
      ["2.5.2", "Agents", "Synthetic physicians: specialty, voivodeship, age, 1–5 contracts with hours and rates, contract type (02)."],
      ["2.5.3", "Interaction topology", "Agents do not interact directly; they share an aggregate constraint: private income is limited by what patients pay (07, 07·1)."],
      ["2.5.4", "Entry / exit", "No entry (graduates, migration not modelled; Limitation 4). Exit from the profession or partial exit from the NFZ is one of the four reactions (04)."],
      ["3.1", "Data sources", "GUS, CRL, RPWDL, AOTMiT pay data, Deloitte 2026 and NIL surveys, NFZ, KRN, Ministry of Health; full list in References and data (14)."],
      ["3.2", "Pre-processing", "Mapping of register spellings to CRL specialties, aggregation by voivodeship (05, 06·2); scripts in the repository (make_datasets.py)."],
      ["3.3", "Input parameters", "Assumptions register (12): 31 parameters with ranges, sources and evidence grade."],
      ["3.4", "Assumptions", "Assumptions register (12) and Limitations (10·1)."],
      ["4.1", "Initialisation", "Not applicable: static model without warm-up; each run builds and calibrates a new population."],
      ["4.2", "Run length", "Annual steps 2027–2030; 2029–2030 treated as a stress test, not a forecast."],
      ["4.3", "Estimation approach", `Stochastic. ${M.n_runs_drawn.toLocaleString("en")} Latin-hypercube draws, ${M.n_runs.toLocaleString("en")} kept after rejection; medians and 90% intervals; convergence after about 1,000 runs (08).`],
      ["5.1", "Software", "Python 3.14 (NumPy 2.5, SciPy 1.18); legal engine duplicated in JavaScript for the online calculator; macOS 27."],
      ["5.2", "Random sampling", `scipy.stats.qmc.LatinHypercube and numpy.random.default_rng, seed ${M.seed}; per-run seeds 10,000 + i.`],
      ["5.3", "Model execution", "Annual time steps, no discrete-event scheduling; runs executed in parallel (8 worker processes)."],
      ["5.4", "System specification", `Apple M1 Pro; ${M.seconds} s for ${M.n_runs_drawn.toLocaleString("en")} runs × ${M.n_agents.toLocaleString("en")} agents.`],
      ["6.1", "Computer model sharing", "Code, results and parameters: github.com/ArtemZh/lekarze-pod-limitem (tag v2.5, MIT licence); input data: datasets.zip (CC BY 4.0); a Zenodo DOI will be added."],
    ];
    return `<h3>S1. STRESS-ABS checklist</h3><p>Items of STRESS-ABS v1.1 (Monks et al., 2019) and where each is reported.</p><table class="doc-tbl"><thead><tr><th>Item</th><th>Section / subsection</th><th>Where reported</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table>`;
  },
  odd: () => {
    const rows = [
      ["Purpose and patterns", "Estimate how the 2026 caps change physicians' NFZ hours and pay and what follows for patients. Patterns reproduced: typical week and share above 60 h (Deloitte), median specialist contract and share of contracts above PLN 100k (AOTMiT)."],
      ["Entities, state variables and scales", "Physician agents (specialty, voivodeship, age, contracts with hours and rate, contract type); providers and private market as aggregates by specialty and voivodeship. Time step one year, 2027–2030; Poland, 16 voivodeships."],
      ["Process overview and scheduling", "Per run: draw parameters → build and calibrate population → apply legal engine → affected physicians choose a reaction → providers replace part of lost hours → private demand limits private hours → aggregate outputs per year."],
      ["Design concepts", "Bounded response: small cuts are mostly absorbed; reaction probabilities depend on cut severity, private-market index and age 65+; intention–action gap; stochasticity through parameter draws and agent sampling; no learning or interaction."],
      ["Initialisation", "141,193 physicians (GUS 2024) represented by 60,000 agents; marginals from CRL, NIL–Lazarski pilot, Deloitte and AOTMiT; three joint structures."],
      ["Input data", "Law text (prints 3193, amendments), minimum wage 2027, registers and surveys listed in section 14; no time-series input."],
      ["Submodels", "Legal engine (4 caps), reaction model (multinomial logit), replacement, private demand, queues (s/(1−s) accumulation), diagnostic delay (DiLO), cost of neglected disease; described in sections 01, 04, 06·1, 07, 07·1."],
    ];
    return `<h3>S2. ODD summary</h3><p>Model summary following the ODD protocol (Grimm et al., 2020).</p><table class="doc-tbl"><tbody>${rows.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join("")}</tbody></table>`;
  },
};
