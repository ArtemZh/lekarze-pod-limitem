// Extra content for the PDF editions: structured abstract (numbers read from results/), and for the medRxiv edition
// the IMRaD order, a STRESS-ABS checklist and an ODD summary. Used by make_pdf.mjs.
import fs from "fs";
const R = p => JSON.parse(fs.readFileSync(new URL("../results/" + p, import.meta.url), "utf8"));
const mc = R("mc.json"), X = R("experiments.json"), S = mc.summary, M = mc.meta;
const V1 = R("v1/mc.json").summary;
// calibration check bin (contracts PLN 10–15k), median over kept runs, from runs.csv
const p1015 = (() => { const L = fs.readFileSync(new URL("../results/runs.csv", import.meta.url), "utf8").trim().split("\n");
  const i = L[0].split(",").indexOf("calib_p_10_15k"); const v = L.slice(1).map(r => +r.split(",")[i]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; })();

const k = (v, lg) => lg === "en" ? Math.round(v / 1000).toLocaleString("en") : String(Math.round(v / 1000));
const p1 = (v, lg) => (v * 100).toFixed(1).replace(".", lg === "en" ? "." : ",");
const d1 = (v, lg) => v.toFixed(1).replace(".", lg === "en" ? "." : ",");
const n = (v, lg) => Math.round(v).toLocaleString(lg === "en" ? "en" : "pl").replace(/ /g, " ");

// evidence labels used throughout the text (the web page explains them in its lead paragraph, which the PDF drops)
const LABELS = {
  en: '<b>Evidence labels.</b> Statements in the text are marked <span class="badge fact">fact</span> (from a register, the law or official statistics), <span class="badge est">estimate</span> (a model result: median and 5th–95th percentiles across the simulated scenarios, not a probability interval), <span class="badge disp">assumption</span> (our choice where data are missing; once <span class="badge disp">our reading</span> of the law) or <span class="badge disp">hypothesis</span> (a chain of assumptions without a reliable source, not a forecast).',
  pl: '<b>Oznaczenia.</b> Stwierdzenia w tekście mają etykiety: <span class="badge fact">fakt</span> (z rejestru, ustawy lub oficjalnej statystyki), <span class="badge est">szacunek</span> (wynik modelu: mediana oraz 5. i 95. percentyl wyników w symulowanych scenariuszach, a nie przedział prawdopodobieństwa), <span class="badge disp">założenie</span> (nasz wybór tam, gdzie brakuje danych; raz <span class="badge disp">nasza interpretacja</span> ustawy) albo <span class="badge disp">hipoteza</span> (łańcuch założeń bez wiarygodnego źródła, a nie prognoza).',
};
export function abstract(lg) {
  const ex = S.n_exposed, ls = S.net_loss_share_2028, sc = mc.by.hours_scope_all, q4 = S.n_small_only;
  const base = X.full.p50, noGap = X.oat.intent.level.p50;
  if (lg === "en") return `
<p class="doc-absp"><b>Objective.</b> To estimate how many physicians in Poland could exceed working-time or pay thresholds under the 2026 reform and how publicly funded physician hours might change under alternative behavioural and replacement assumptions.</p>
<p class="doc-absp"><b>Methods.</b> We constructed a synthetic population representing 141,193 physicians providing direct patient care. We calibrated working hours and contract payments to published survey and remuneration summaries. We retained ${n(M.n_runs, lg)} of ${n(M.n_runs_drawn, lg)} Latin hypercube draws, each with ${n(M.n_agents, lg)} simulated physicians. We varied the joint distribution of contracts, hours and rates, behavioural responses, and the treatment of private hours. We report medians and 5th–95th percentiles across retained simulations.</p>
<p class="doc-absp"><b>Results.</b> With an annual-average working-time threshold and modelled pay supplements, approximately ${k(ex.p50, lg)},000 physicians (P5–P95: ${k(ex.p5, lg)},000–${k(ex.p95, lg)},000) exceeded a working-time or pay threshold. A separate group of about ${n(Math.round(q4.p50 / 100) * 100, lg)} was affected only by the minimum quarter-time requirement. Of the ${k(ex.p50, lg)},000, approximately ${k(S.n_exposed_hours.p50, lg)},000 exceeded the working-time threshold, including those who also exceeded a pay threshold. In a sensitivity analysis assuming constant monthly workloads throughout the 2027 reference calendar, approximately ${k(S.n_over_hours_monthly.p50, lg)},000 physicians exceeded a monthly working-time threshold at least once. In the main analysis, pay thresholds affected approximately ${k(S.n_exposed_pay.p50, lg)},000 physicians (P5–P95: ${k(S.n_exposed_pay.p5, lg)},000–${k(S.n_exposed_pay.p95, lg)},000), compared with ${k(S.n_exposed_hours.p50, lg)},000 affected by the working-time threshold. In 2028, the simulated reduction in publicly funded physician hours after replacement was ${p1(ls.p50, lg)}% (${p1(ls.p5, lg)}–${p1(ls.p95, lg)}%). Median reductions were ${p1(sc["False"].net_loss_share_2028.p50, lg)}% when private hours were excluded from the working-time cap and ${p1(sc["True"].net_loss_share_2028.p50, lg)}% when included. In a paired sensitivity analysis, the median reduction rose from ${p1(base, lg)}% to ${p1(noGap, lg)}% when all intended behavioural changes were implemented (median paired difference ${p1(X.oat.intent.diff.p50 * 100 / 100, lg)} percentage points; details in S4). The model underestimated the proportion of contracts paying PLN 10,000–15,000 per month (${p1(p1015, lg)}% versus 20.6%).</p>
<p class="doc-absp"><b>Conclusions.</b> Pay thresholds proportional to contracted hours may extend exposure to physicians with moderate monthly earnings. The magnitude of the simulated reduction depends on unobserved hours per contract, physicians' responses and providers' ability to replace hours. Linked measurements of contracted hours, payments and replacement would help assess these scenarios.</p>
<p class="doc-absp"><b>Keywords:</b> health workforce, physician pay regulation, working hours, dual practice, microsimulation, Monte Carlo, Poland</p>
<p class="doc-absp doc-labels">${LABELS.en}</p>`;
  return `
<p class="doc-absp"><b>Cel.</b> Oszacowanie, ilu lekarzy w Polsce może przekroczyć progi czasu pracy lub wynagrodzenia po reformie z 2026 r. i jak może się zmienić liczba godzin lekarskich finansowanych przez NFZ przy różnych założeniach o reakcjach lekarzy i zastępstwach.</p>
<p class="doc-absp"><b>Metody.</b> Zbudowaliśmy syntetyczną populację odpowiadającą 141 193 lekarzom pracującym bezpośrednio z pacjentem. Godziny pracy i kwoty umów skalibrowaliśmy do opublikowanych wyników ankiet i zestawień wynagrodzeń. Zachowaliśmy ${n(M.n_runs, lg)} z ${n(M.n_runs_drawn, lg)} losowań hiperkostki łacińskiej, każde z ${n(M.n_agents, lg)} symulowanymi lekarzami. Zmienialiśmy łączny rozkład umów, godzin i stawek, reakcje lekarzy oraz sposób liczenia godzin prywatnych. Podajemy medianę oraz 5. i 95. percentyl wyników zachowanych symulacji.</p>
<p class="doc-absp"><b>Wyniki.</b> Po uwzględnieniu modelowanych dodatków co najmniej jeden próg czasu pracy lub wynagrodzenia przekraczało około ${k(ex.p50, lg)} tys. lekarzy (${k(ex.p5, lg)}–${k(ex.p95, lg)} tys.); kolejnych ${n(Math.round(q4.p50 / 100) * 100, lg)} obejmowała tylko zasada co najmniej ¼ etatu w szpitalu. Przy uśrednieniu rocznym próg czasu pracy przekraczało ok. ${k(S.n_exposed_hours.p50, lg)} tys. spośród ${k(ex.p50, lg)} tys. lekarzy. W osobnej analizie zakładającej stałą liczbę godzin w każdym miesiącu pełnego roku referencyjnego 2027 ok. ${k(S.n_over_hours_monthly.p50, lg)} tys. lekarzy przekroczyłoby próg miesięczny co najmniej raz. W wariancie głównym progi wynagrodzenia przekraczało ok. ${k(S.n_exposed_pay.p50, lg)} tys. lekarzy (P5–P95: ${k(S.n_exposed_pay.p5, lg)}–${k(S.n_exposed_pay.p95, lg)} tys.), a próg czasu pracy ok. ${k(S.n_exposed_hours.p50, lg)} tys. W 2028 r. symulowany ubytek godzin lekarskich finansowanych przez NFZ po zastępstwach wyniósł ${p1(ls.p50, lg)}% (${p1(ls.p5, lg)}–${p1(ls.p95, lg)}%). Mediana wynosiła ${p1(sc["False"].net_loss_share_2028.p50, lg)}%, gdy godzin prywatnych nie wliczano do limitu czasu pracy, i ${p1(sc["True"].net_loss_share_2028.p50, lg)}%, gdy je wliczano. W osobnej, parowanej analizie wrażliwości (${n(X.meta.n_kept, lg)} przebiegów) mediana rosła z ${p1(base, lg)}% do ${p1(noGap, lg)}%, gdy wszystkie deklarowane zmiany zachowań zostały zrealizowane. Model zaniżał udział umów o wartości 10–15 tys. zł miesięcznie (${p1(p1015, lg)}% wobec 20,6%).</p>
<p class="doc-absp"><b>Wnioski.</b> Progi wynagrodzenia proporcjonalne do wymiaru umowy mogą obejmować lekarzy o umiarkowanych zarobkach miesięcznych. Wielkość symulowanego ubytku zależy od nieobserwowanych godzin na umowę, reakcji lekarzy i możliwości zastępstw w placówkach. Powiązane pomiary godzin z umów, wypłat i zastępstw pozwoliłyby ocenić te scenariusze.</p>
<p class="doc-absp"><b>Słowa kluczowe:</b> zasoby kadrowe w ochronie zdrowia, regulacja wynagrodzeń, czas pracy lekarzy, wielozatrudnienie, mikrosymulacja, Monte Carlo</p>
<p class="doc-absp doc-labels">${LABELS.pl}</p>`;
}

// S3: forecast frozen on 12.12.2026 (tag v1-2026-12-12), before review, next to the current one
const FROZEN = [
  ["n_exposed", "Physicians hit by at least one cap", "n"], ["n_exposed_hours", "…of whom via the hours cap", "n"], ["n_exposed_pay", "…of whom via the pay caps", "n"],
  ["persons_over_79k_nfz", "Physicians with NFZ income above PLN 79,200/month before the law", "n"], ["net_loss_share_2027", "NFZ hours lost in 2027 (part of the year)", "pct"],
  ["net_loss_share_2028", "NFZ hours lost in 2028", "pct"], ["net_loss_fte_2028", "Loss in 2028, full-time posts", "n"], ["react_realloc", "Affected physicians moving hours to private practice", "n"],
  ["react_exit_prof", "Early exits from the profession", "n"], ["doctor_nfz_income_mln", "Change in physicians' NFZ income, m PLN/year", "mln"],
  ["doctor_private_income_mln", "New private income of physicians, m PLN/year", "mln"], ["wait_added_months_2028", "Backlog growth by the end of 2028, months of work", "mo"],
];
const fq = (q, u) => !q ? "—" : u === "pct" ? `${p1(q.p50, "en")}% <small>(${p1(q.p5, "en")}–${p1(q.p95, "en")})</small>` : u === "mo" ? `${d1(q.p50, "en")} <small>(${d1(q.p5, "en")}–${d1(q.p95, "en")})</small>` : `${n(q.p50, "en")} <small>(${n(q.p5, "en")} to ${n(q.p95, "en")})</small>`;
export const frozen = () => `<h3>S3. Forecast frozen on 12 December 2026</h3>
<p>The first version of the model was fixed on 12 December 2026 at 22:47 CET, before external review (git tag <code>v1-2026-12-12</code>, commit 1b6c555). Its forecast is kept unchanged as a time-stamped (archived) forecast, so that the model can be judged honestly against 2027–2028 data; no evaluation protocol was registered publicly. The current forecast (version ${M.version.replace(/^v/, "")}) is fixed under its own tag and will not be revised either. The main changes between them: correction of a double-counted pay cut at the 16-minimum-wage ceiling, the intention–action gap (PRI-29), return of unsold private hours (PRI-28), subcontracting in diagnostics (PRI-27), the per-procedure rate (PRI-26) and, from version 3.0, short contracts (PRI-32) and a negative rate–hours correlation; the paired analysis in S4 examines selected mechanisms; the correction of the double count and the extension of the correlation to negative values have no separate row there.</p>
<table class="doc-tbl"><thead><tr><th>Indicator</th><th>12.12.2026 (frozen)</th><th>Current version</th></tr></thead><tbody>${FROZEN.map(([key, lab, u]) => `<tr><td>${lab}</td><td>${fq(V1[key], u)}</td><td>${fq(S[key], u)}</td></tr>`).join("")}</tbody></table>
<p class="doc-ref">Median, with the 5th–95th percentiles across simulated scenarios in brackets. In the frozen version the last row was labelled as an upper estimate of the longer queue; here it is read as backlog growth.</p>`;

// Figure 1 of the medRxiv edition: model overview (STRESS-ABS 2.1)
const FLOW = (() => {
  const box = (x, y, w, t1, t2) => `<g><rect x="${x}" y="${y}" width="${w}" height="46" rx="4" fill="#fff" stroke="#1b1e24" stroke-width="1"/><text x="${x + w / 2}" y="${y + 19}" text-anchor="middle" font-size="11" font-weight="600">${t1}</text><text x="${x + w / 2}" y="${y + 35}" text-anchor="middle" font-size="9" fill="#4b5563">${t2}</text></g>`;
  const arr = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1b1e24" stroke-width="1"/><polygon points="${x2},${y2} ${x2 - 6},${y2 - 3.5} ${x2 - 6},${y2 + 3.5}" fill="#1b1e24" transform="rotate(${Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI} ${x2} ${x2 === x1 ? y2 : y2})"/>`;
  const W = 150, G = 30, y1 = 30, y2 = 120;
  const row1 = [["Parameters", "LHS draw, 32 inputs"], ["Population", "141k physicians, calibrated"], ["Legal engine", "4 caps, exemptions"], ["Reaction", "accept · private · partial exit · leave"]];
  const row2 = [["Backlog (suppl.)", "experiment, not waiting time"], ["NFZ hours lost", "by specialty, voivodeship, year"], ["Private demand", "only paid hours are sold"], ["Replacement", "providers refill part of hours"]];
  let g = "";
  row1.forEach((b, i) => { g += box(10 + i * (W + G), y1, W, b[0], b[1]); if (i) g += arr(10 + i * (W + G) - G, y1 + 23, 10 + i * (W + G) - 2, y1 + 23); });
  row2.forEach((b, i) => { g += box(10 + i * (W + G), y2, W, b[0], b[1]); if (i) g += arr(10 + i * (W + G) - 2, y2 + 23, 10 + i * (W + G) - G, y2 + 23).replace(/rotate\([^)]*\)/, `rotate(180 ${10 + i * (W + G) - G} ${y2 + 23})`); });
  const xr = 10 + 3 * (W + G) + W / 2; g += arr(xr, y1 + 46, xr, y2 - 2).replace(/rotate\([^)]*\)/, `rotate(90 ${xr} ${y2 - 2})`);
  return `<svg viewBox="0 0 ${4 * W + 3 * G + 20} 180" width="100%" font-family="Inter, Helvetica, Arial, sans-serif" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
})();

// medRxiv edition (English only)
export const MEDRXIV = {
  title: "Caps on physicians' working hours and pay in Poland: a calibrated synthetic-population simulation of the 2026 law",
  sub: "A simulation study · preprint, not peer-reviewed",
  // IMRaD parts: [heading, section ids in order]; ids not listed go to the supplement, "s0" (In 30 seconds) is dropped
  parts: [
    ["Introduction", ["why", "s1", "@aim"]],
    ["Methods", ["@design", "@method", "s2", "s4", "reg"]],
    ["Results", ["@fit", "s3", "s5", "s6", "dash", "s7", "s8"]],
    ["Discussion and limitations", ["disc"]],
    ["Declarations", ["about"]],
    ["References and data", ["src"]],
    ["Supplementary material", ["@stress", "@odd", "@frozen", "s9", "pat", "priv", "s10", "calc"]],
  ],
  drop: ["s0"],
  // results that sit in the Methods sections of the web page; moved into Results under one heading
  fit: {title: "Model fit and behavioural responses", note: "Figures from sections 02 and 04: calibration fit, the reactions chosen by affected physicians and the effect of legal workarounds.",
        move: ["#calib", "#react", "@NIL", "#bypass"]},
  aim: `<h3>Aim of the study</h3>
<p>We aimed to estimate (1) how many physicians the four caps affect and through which cap, (2) how many NFZ physician hours and full-time posts would be lost in 2027–2030, with 2028 as the main year (the first full year under the caps), by specialty and voivodeship, and (3) which unobserved inputs (hours per contract, physicians' responses, replacement by providers) move these two results, so that the first months after the law takes effect can show which scenario is unfolding. Effects on patients are outside the main analysis; a backlog experiment is in the supplement.</p>
<p>Evidence on how physicians respond to pay changes suggests weak hours responses: the short-run wage elasticity of hours is about 0.3 in Norway {Baltagi} and lower or negative in other settings {Andreassen}{Kalb}. Reviews of dual practice find that restricting public work in high-income countries tends to move physicians into private practice rather than out of the profession {García-Prado}. Hungary's 2021 separation of public and private practice {Eurofound}{Böll} and Ireland's public-only consultant contract {Irish Times}{HSE} are the closest policy precedents, but they measure other events (signing a new contract, often with a pay rise), so they do not calibrate the responses in our model.</p>`,
  design: `<div class="ml-fig"><div class="ml-ttl">Model overview (STRESS-ABS item 2.1)</div><div class="doc-flow">${FLOW}</div><div class="ml-cap">Each of the ${M.n_runs.toLocaleString("en")} Monte Carlo runs passes through these steps; hours and outcomes are computed for each year 2027–2030. Agents do not interact directly: private income is limited by what patients pay in aggregate. The patient-side boxes are reported only as a supplementary backlog experiment.</div></div>
<p><b>Study design.</b> This is a simulation study: a static microsimulation of a calibrated synthetic population of physicians, run through a rule-based legal engine that reproduces the four caps of the law, with behavioural responses and provider replacement drawn from wide prior ranges in a Monte Carlo design (${M.n_runs.toLocaleString("en")} runs kept of ${M.n_runs_drawn.toLocaleString("en")} drawn, ${M.n_agents.toLocaleString("en")} agents per run, scale 141,193 / ${M.n_agents.toLocaleString("en")} = ${M.scale.toFixed(5)}). No real individuals are modelled; the population reproduces published shares and medians.</p>
<p><b>Reporting.</b> The report follows the STRESS-ABS guidelines for agent-based simulation studies (Monks et al., 2019); the completed checklist is in Supplementary S1. A summary of the model in the ODD format (Grimm et al., 2020) is in Supplementary S2. The full code, the results of every run and the input data are public (Declarations, Data availability).</p>
<p><b>Evidence labels.</b> Statements are marked <span class="badge fact">fact</span> (from a register, the law or official statistics), <span class="badge est">estimate</span> (a model result: median and 5th–95th percentiles across simulated scenarios; every accepted run has equal weight and the 18 scenario combinations keep 80 to 123 runs each, so this range is not a probability interval), <span class="badge disp">assumption</span> (our choice where data are missing; once <span class="badge disp">our reading</span> of the law) or <span class="badge disp">hypothesis</span> (a chain of assumptions without a reliable source, reported as a range and not as a forecast).</p>
<p class="doc-ref">Monks T, Currie CSM, Onggo BS, Robinson S, Kunc M, Taylor SJE. Strengthening the reporting of empirical simulation studies: introducing the STRESS guidelines. <i>Journal of Simulation</i> 2019;13(1):55–67. doi:10.1080/17477778.2018.1442155<br>
Grimm V, Railsback SF, Vincenot CE, et al. The ODD protocol for describing agent-based and other simulation models: a second update to improve clarity, replication, and structural realism. <i>JASSS</i> 2020;23(2):7. doi:10.18564/jasss.4259</p>`,
  stress: () => {
    const rows = [
      ["1.1", "Purpose of the model", "Introduction (00·1, 01): effects of the 2026 caps on physicians' NFZ hours, pay and patient access."],
      ["1.2", "Model outputs", "Main: physicians exceeding each threshold (with overlaps) and NFZ physician hours lost, gross and net, in 2028. Secondary: full-time posts, money flows. Supplementary: backlog growth and the DiLO diagnostic limit (experiment), private market."],
      ["1.3", "Experimentation aims", "How results depend on behaviour (models A/B/C), on the reading of the hours cap (private hours counted or not) and on the unknown joint structure of hours, contracts and rates (structures 1–3). Section 08."],
      ["2.1", "Base model overview diagram", "Model overview figure (Methods, Study design and reporting): population → legal engine → reaction → provider replacement → private demand → hours lost → queues."],
      ["2.2", "Base model logic", "Methods, Method in detail: population, law, behaviour, providers, uncertainty."],
      ["2.3", "Scenario logic", "Behavioural models A (mostly cut hours), B (mostly move to private), C (mostly leave the NFZ); two readings of the hours cap; three population structures (03, 04, 08)."],
      ["2.4", "Algorithms", "Legal engine (01; tested in Python and JavaScript); multinomial logit for reactions (04); calibration of rates by root finding and rejection of runs missing the share of contracts above PLN 100k by more than ±10% (history matching, 08); demand-limited private income (07, 07·1)."],
      ["2.5.1", "Environment", "NFZ-contracted providers (aggregate), private market by specialty (RPWDL index, 05), 16 voivodeships (06), years 2027–2030."],
      ["2.5.2", "Agents", "Synthetic physicians: specialty, voivodeship, age, 1–5 contracts with hours and rates, contract type (02)."],
      ["2.5.3", "Interaction topology", "Agents do not interact directly; they share an aggregate constraint: private income is limited by what patients pay (07, 07·1)."],
      ["2.5.4", "Entry / exit", "No entry (graduates, migration not modelled; Limitation 4). Exit from the profession or partial exit from the NFZ is one of the four reactions (04)."],
      ["3.1", "Data sources", "GUS, CRL, RPWDL, AOTMiT pay data, Deloitte 2026 and NIL surveys, NFZ, KRN, Ministry of Health; full list in References and data (14)."],
      ["3.2", "Pre-processing", "Mapping of register spellings to CRL specialties, aggregation by voivodeship (05, 06·2); scripts in the repository (make_datasets.py)."],
      ["3.3", "Input parameters", "Assumptions register (12): 32 parameters with ranges, sources and evidence grade."],
      ["3.4", "Assumptions", "Assumptions register (12) and Limitations (10·1)."],
      ["4.1", "Initialisation", "Not applicable: static model without warm-up; each run builds and calibrates a new population."],
      ["4.2", "Run length", "Annual steps 2027–2030; 2029–2030 treated as a stress test, not a forecast."],
      ["4.3", "Estimation approach", `Stochastic. ${M.n_runs_drawn.toLocaleString("en")} Latin-hypercube draws, ${M.n_runs.toLocaleString("en")} kept after rejection; medians and 5th–95th percentiles across scenarios; convergence after about 1,000 runs; simulation noise from 40 seeds at fixed parameters (SD ${(X.noise.True.net_loss_share_2028.sd * 100).toFixed(2)} percentage points of NFZ hours lost).`],
      ["5.1", "Software", "Python 3.14.8, NumPy 2.5.5, SciPy 1.18.1, pandas 3.1.2, SALib 1.6.0 (Sobol indices); versions pinned in requirements.txt; legal engine duplicated in JavaScript for the online calculator; macOS 27.0.1."],
      ["5.2", "Random sampling", `scipy.stats.qmc.LatinHypercube and numpy.random.default_rng, seed ${M.seed}; per-run seeds 10,000 + i.`],
      ["5.3", "Model execution", "Annual time steps, no discrete-event scheduling; runs executed in parallel (8 worker processes)."],
      ["5.4", "System specification", `Apple M1 Pro; ${M.seconds} s for ${M.n_runs_drawn.toLocaleString("en")} runs × ${M.n_agents.toLocaleString("en")} agents.`],
      ["6.1", "Computer model sharing", `Code, results and parameters: github.com/ArtemZh/lekarze-pod-limitem (tag v3.5, forecast tag v3.0, code and diagnostics commit 290df27, MIT licence; results file stamped with commit ${M.git} and data hash ${M.data_hash}); derived data CC BY 4.0, source files under their original terms; archived on Zenodo, DOI 10.5281/zenodo.25214998.`],
    ];
    return `<h3>S1. STRESS-ABS checklist</h3><p>Items of STRESS-ABS v1.1 (Monks et al., 2019) and where each is reported.</p><table class="doc-tbl"><thead><tr><th>Item</th><th>Section / subsection</th><th>Where reported</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table>`;
  },
  odd: () => {
    const rows = [
      ["Purpose and patterns", "Estimate how the 2026 caps change physicians' NFZ hours and pay and what follows for patients. Patterns reproduced: typical week and share above 60 h (Deloitte), median specialist contract and share of contracts above PLN 100k (AOTMiT)."],
      ["Entities, state variables and scales", "Physician agents (specialty, voivodeship, age, contracts with hours and rate, contract type); providers and private market as aggregates by specialty and voivodeship. Time step one year, 2027–2030; Poland, 16 voivodeships."],
      ["Process overview and scheduling", "Per run: draw parameters → build and calibrate population → apply legal engine → affected physicians choose a reaction → providers replace part of lost hours → private demand limits private hours → aggregate outputs per year. This is the order of operations in the code (demand is computed from hours lost after replacement). The cumulative table in S4 switches mechanisms on in another order, with replacement last; its steps are not the order of operations."],
      ["Design concepts", "Bounded response: small cuts are mostly absorbed; reaction probabilities depend on cut severity, private-market index and age 65+; intention–action gap; stochasticity through parameter draws and agent sampling; no learning or interaction."],
      ["Initialisation", "141,193 physicians (GUS 2024) represented by 60,000 agents; marginals from CRL, NIL–Lazarski pilot, Deloitte and AOTMiT; three joint structures."],
      ["Input data", "Law text (prints 3193, amendments), minimum wage 2027, registers and surveys listed in section 14; no time-series input."],
      ["Submodels", "Legal engine (4 caps, yearly average; monthly reading as a sensitivity check), reaction model (multinomial logit, equations in Method in detail), replacement, private demand; supplementary: backlog accumulation s/(1−s) and the DiLO diagnostic limit."],
    ];
    return `<h3>S2. ODD summary</h3><p>Model summary following the ODD protocol (Grimm et al., 2020).</p><table class="doc-tbl"><tbody>${rows.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join("")}</tbody></table>`;
  },
};
