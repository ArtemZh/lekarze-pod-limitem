/* Limity dla medyków: dashboard with a cross-filter over the 2000 model runs. Data: window.DD (build_dash.py). */
(function(){
"use strict";
const LANG = window.PMP_LANG || "pl";
const tr = (u, e, p) => LANG === "en" ? e : LANG === "pl" ? p : u;
const L3 = o => (o && (o[LANG] || o.uk)) || "";
const LOC = "pl-PL";
const N = DD.n, root = document.getElementById("dashRoot"), tip = document.getElementById("mlTip");
const nf = new Intl.NumberFormat(LOC);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ---------- formats ---------- */
const fx = (v, d) => v.toLocaleString(LOC, {maximumFractionDigits: d, minimumFractionDigits: d});
const pct = (v, d = 1) => fx(v * 100, d) + "%";
const k = v => { const a = Math.abs(v); if (a >= 1000) return fx(v / 1000, a >= 10000 ? 0 : 1) + " tys."; return nf.format(Math.round(v)); };
const sig2 = v => { if (!v) return "0"; const p = Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - 1); return nf.format(Math.round(v / p) * p); };
const mln = v => (v > 0 ? "+" : v < 0 ? "−" : "") + (Math.abs(v) >= 1000 ? fx(Math.abs(v) / 1000, 1) + " mld zł" : nf.format(Math.round(Math.abs(v))) + " mln zł");
const mo = v => fx(v, 2) + " mies.";
const wk = v => fx(v, 1) + " tyg.";
const fte = v => k(v) + " etatów";
const UNIT = {pct, k, sig2, mln, mo, wk, fte};

/* ---------- labels ---------- */
const OL = {
  net_loss_share_2028: "Utrata godzin lekarzy w NFZ, 2028",
  n_exposed: "Lekarze objęci co najmniej jednym limitem",
  wait_added_months_2028: "Dłuższa kolejka do końca 2028",
  provider_cost_mln_2028: "Wydatki placówek na lekarzy, 2028",
  net_loss_fte_2028: "Utracone etaty, 2028",
  n_exposed_hours: "limit godzin (320 godz./mies.)",
  n_exposed_pay: "limit wynagrodzenia",
  n_both: "oba limity naraz",
  n_pct: "płatność procentem od procedury",
  n_small_only: "tylko zasada ¼ etatu",
  n_exposed_nominal: "formalnie objęci limitami",
  n_avoid_allowance: "obchodzą przez dodatki i stanowiska",
  n_noncompliant_2028: "nie stosują się w 2028",
  n_changing_2028: "realnie zmieniają pracę",
  react_absorb: "przyjmują zmianę",
  react_realloc: "przenoszą godziny do prywatnego",
  react_exit_nfz: "częściowo wychodzą z NFZ",
  react_exit_prof: "odchodzą z zawodu",
  persons_over_100k_nfz: "zarabiają > 100 tys. zł/mies. z NFZ",
  persons_over_79k_nfz: "zarabiają > 79,2 tys. zł/mies. z NFZ",
  onco_delay_weeks: "Opóźnienie leczenia nowotworów",
  onco_excess_deaths: "Dodatkowe zgony na nowotwory (5 lat)",
  onco_extra_cost_mln: "Droższe leczenie nowotworów",
  doctor_nfz_income_mln: "lekarze: przychód z NFZ",
  doctor_private_income_mln: "lekarze: przychód prywatny",
};
const OU = {net_loss_share_2027: "pct", net_loss_share_2028: "pct", net_loss_share_2029: "pct", net_loss_share_2030: "pct",
  net_loss_fte_2028: "fte", wait_added_months_2028: "mo", onco_delay_weeks: "wk", onco_excess_deaths: "sig2",
  onco_extra_cost_mln: "mln", doctor_nfz_income_mln: "mln", doctor_private_income_mln: "mln", provider_cost_mln_2028: "mln"};
const fmtOf = key => UNIT[OU[key] || "k"];
const CATL = {
  behaviour_model: "model zachowań lekarzy",
  population: "ogon nadgodzin",
  hours_scope_all: "czy godziny prywatne liczą się do limitu",
};
const POPL = {l: "cienki", m: "średni", h: "gruby"};
const SCOPEL = {"1": "tak", "0": "nie"};
const TERL = ["nisko", "średnio", "wysoko"];
const SENS_OUT = {net_loss_share_2028: "godziny", n_exposed: "objęci",
  net_loss_fte_2028: "etaty", onco_excess_deaths: "onkologia"};
const pname = key => DD.priors[key] ? L3(DD.priors[key].s) : (CATL[key] || key);

/* ---------- derived arrays ---------- */
const O = DD.o;
["absorb", "realloc", "exit_nfz", "exit_prof"].forEach(r => { O["share_" + r] = O["react_" + r].map((v, i) => v / O.n_exposed[i]); OU["share_" + r] = "pct"; OL["share_" + r] = OL["react_" + r]; });
const TER = {};
DD.filters.forEach(key => { const p = DD.priors[key]; TER[key] = Int8Array.from(DD.p[key], v => Math.max(0, Math.min(2, Math.floor((v - p.lo) / (p.hi - p.lo) * 3)))); });
const ALL = d3.range(N);

/* ---------- state ---------- */
const ST = {beh: new Set(), pop: new Set(), scope: new Set(), ter: {}, calib: false, tab: "over", sens: "net_loss_share_2028", reg: "loss"};
DD.filters.forEach(key => ST.ter[key] = new Set());
let SEL = ALL;
function select(){
  const out = [];
  for (let i = 0; i < N; i++){
    if (ST.beh.size && !ST.beh.has(DD.cat.beh[i])) continue;
    if (ST.pop.size && !ST.pop.has(DD.cat.pop[i])) continue;
    if (ST.scope.size && !ST.scope.has(DD.cat.scope[i])) continue;
    if (ST.calib && DD.calib[i] > 0.05) continue;
    let ok = true;
    for (const key of DD.filters){ const s = ST.ter[key]; if (s.size && !s.has(TER[key][i])){ ok = false; break; } }
    if (ok) out.push(i);
  }
  SEL = out;
}
const nFilters = () => ST.beh.size + ST.pop.size + ST.scope.size + (ST.calib ? 1 : 0) + DD.filters.reduce((a, key) => a + ST.ter[key].size, 0);

/* ---------- statistics ---------- */
function stat(arr){
  const n = arr.length; if (!n) return {n: 0, lvl: "bad"};
  const s = Float64Array.from(arr).sort(), q = p => d3.quantileSorted(s, p);
  const lvl = n >= 200 ? "ok" : n >= 50 ? "few" : "bad";
  return {n, lvl, mid: q(.5), lo: lvl === "ok" ? q(.05) : lvl === "few" ? q(.25) : null, hi: lvl === "ok" ? q(.95) : lvl === "few" ? q(.75) : null, q25: q(.25), q75: q(.75), q5: q(.05), q95: q(.95)};
}
const pick = (arr, idx) => idx.map(i => arr[i]);
const S = (key, idx = SEL) => stat(pick(O[key], idx));
const memo = {}; const SA = key => memo[key] || (memo[key] = stat(O[key]));
const ivTxt = (st, f) => st.lo == null ? "—" : `${f(st.lo)} … ${f(st.hi)}`;
const ivName = st => st.lvl === "ok" ? "5–95% przebiegów" : st.lvl === "few" ? "25–75% przebiegów (mało przebiegów)" : "brak przedziału: za mało przebiegów";

/* ---------- tooltip ---------- */
function showTip(e, html){ tip.innerHTML = html; tip.style.opacity = 1; tip.style.left = Math.min(e.clientX + 14, innerWidth - 280) + "px"; tip.style.top = (e.clientY + 14) + "px"; }
const hideTip = () => { tip.style.opacity = 0; };
const _cv = document.createElement("canvas").getContext("2d");
const tw = (t, px = 12) => { _cv.font = `${px}px Inter, sans-serif`; return _cv.measureText(t).width; };
const fit = (t, max, px = 12) => { if (tw(t, px) <= max) return t; while (t.length > 3 && tw(t + "…", px) > max) t = t.slice(0, -1); return t + "…"; };

/* ---------- shell ---------- */
const TABS = [["over", "Przegląd"], ["docs", "Lekarze"],
  ["pat", "Pacjenci i pieniądze"], ["reg", "Specjalności i regiony"],
  ["trust", "Zaufanie do modelu"]];
const badge = {F: `<span class="badge fact">${"fakt"}</span>`, E: `<span class="badge est">${"szacunek modelu"}</span>`, A: `<span class="badge disp">${"założenie"}</span>`};
const art = root.dataset.article;
root.innerHTML = `
<header class="dh-top">
  <a class="dh-back" href="${art}">← ${"Artykuł „Limity dla medyków”"}</a>
  <h1>${"Co pokaże model przy innych założeniach"}</h1>
  <p class="dh-lede">${`Mikrosymulacja polskiej ustawy o limitach godzin i wynagrodzeń lekarzy: ${nf.format(N)} przebiegów po ${nf.format(DD.agents)} syntetycznych lekarzy. Każdy przebieg to jedna kombinacja nieznanych założeń. Filtry po lewej wybierają przebiegi, a wykresy pokazują, co z nich wynika.`}</p>
  <p class="dh-legend">${badge.F} ${"dane z rejestrów i raportów"} · ${badge.E} ${"liczba z przedziałem"} · ${badge.A} ${"przyjęte przez autora, nie zmierzone"}</p>
</header>
<div class="dh-grid">
  <aside class="dh-side" id="dhSide" aria-label="${"Filtry"}"></aside>
  <main class="dh-main">
    <nav class="dh-tabs" role="tablist">${TABS.map(([id, t]) => `<button role="tab" id="tab-${id}" aria-controls="pane" data-tab="${id}">${t}</button>`).join("")}</nav>
    <div id="dhNote" class="dh-note" role="status"></div>
    <section id="pane" role="tabpanel"></section>
    <footer class="dh-foot">
      <p><b>${"Jak czytać."}</b> ${"„Udział przebiegów” to udział kombinacji założeń, a nie prawdopodobieństwo: zakresy ustalił autor, równomiernie. Węższy przedział po filtrowaniu oznacza, że ustaliliście część założeń, a nie że model stał się pewniejszy."}</p>
      <p>${"Przedziały: 200+ przebiegów — 5–95%; 50–199 — tylko 25–75%; poniżej 50 — bez przedziału."} ${"Dane modelu zamrożone"} ${esc(DD.date.split("-").reverse().join("."))}.</p>
    </footer>
  </main>
</div>`;
const side = document.getElementById("dhSide"), pane = document.getElementById("pane"), note = document.getElementById("dhNote");

/* ---------- sidebar ---------- */
const PRESETS = [
  {id: "all", t: "Wszystkie przebiegi", f: {}},
  {id: "slowB", t: "Wolne zastępstwa + przeniesienie do prywatnego", f: {beh: ["B"], ter: {replacement_2028: [0]}}},
  {id: "strict", t: "Ścisła kontrola", f: {ter: {noncompliance_2028: [0], allowance_uptake: [0]}}},
  {id: "exit", t: "Masowe wyjście z NFZ", f: {beh: ["C"], ter: {exitnfz_drop: [2]}}},
  {id: "opt", t: "Optymistyczny", f: {ter: {replacement_2028: [2], react_sev_half: [2]}}},
];
function applyPreset(p){
  ST.preset = p.id; ST.beh = new Set(p.f.beh || []); ST.pop = new Set(); ST.scope = new Set(); ST.calib = false;
  DD.filters.forEach(key => ST.ter[key] = new Set((p.f.ter || {})[key] || []));
  update();
}
function seg(group, items){
  return `<div class="ml-seg dh-seg" data-group="${group}">${items.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="false">${t}</button>`).join("")}</div>`;
}
function affects(key){
  return Object.keys(SENS_OUT).filter(y => { const s = DD.sens[y]; const j = s.names.indexOf(key); return j >= 0 && s.S1[j] >= 0.03; }).map(y => SENS_OUT[y]);
}
function buildSide(){
  const groups = [
    ["Główne założenia", DD.filters.slice(0, 7)],
    ["Dla onkologii", DD.filters.slice(7)],
  ];
  side.innerHTML = `
  <div class="dh-count" id="dhCount"></div>
  <div class="dh-block"><div class="dh-h">${"Gotowe scenariusze"}</div>
    <div class="dh-presets">${PRESETS.map(p => `<button type="button" class="ml-btn" data-preset="${p.id}">${p.t}</button>`).join("")}</div></div>
  <div class="dh-block"><div class="dh-h">${"Scenariusze modelu"}</div>
    <div class="dh-f" id="f-behaviour_model"><div class="dh-fl">${CATL.behaviour_model}</div>${seg("beh", ["A", "B", "C"].map(x => [x, x]))}
      <div class="dh-fs">${["A", "B", "C"].map(x => `${x}: ${esc(L3(DD.beh[x]))}`).join("<br>")}</div></div>
    <div class="dh-f" id="f-population"><div class="dh-fl">${CATL.population}</div>${seg("pop", ["l", "m", "h"].map(x => [x, POPL[x]]))}
      <div class="dh-fs">${"Ilu lekarzy pracuje bardzo dużo godzin. To nie „mało czy dużo lekarzy”."}</div></div>
    <div class="dh-f" id="f-hours_scope_all"><div class="dh-fl">${CATL.hours_scope_all}</div>${seg("scope", [["1", SCOPEL["1"]], ["0", SCOPEL["0"]]])}
      <div class="dh-fs">${"Niepewność prawna co do wykładni ustawy, 50/50."}</div></div>
  </div>
  ${groups.map(([h, keys]) => `<div class="dh-block"><div class="dh-h">${h} ${badge.A}</div>${keys.map(key => {
    const p = DD.priors[key], th = [0, 1, 2].map(t => p.lo + (p.hi - p.lo) * t / 3);
    const rng = t => `${fx(th[t], 2)}–${fx(t < 2 ? th[t + 1] : p.hi, 2)}`;
    const aff = affects(key);
    return `<div class="dh-f" id="f-${key}"><div class="dh-fl" title="${esc(L3(p.l))}">${esc(pname(key))} <span class="dh-i" data-tip="${esc(L3(p.l))}<br>${"Zakres"}: ${fx(p.lo, 2)}–${fx(p.hi, 2)} · ${"klasa"} ${p.g}">i</span></div>
      <svg class="dh-mh" data-key="${key}" height="26" aria-hidden="true"></svg>
      <div class="ml-seg dh-seg dh-ter" data-group="ter" data-key="${key}">${[0, 1, 2].map(t => `<button type="button" data-v="${t}" aria-pressed="false" title="${rng(t)}">${TERL[t]}</button>`).join("")}</div>
      <div class="dh-fs">${aff.length ? "Wyraźnie wpływa na: " + aff.join(", ") : "Prawie nie wpływa na główne wyniki"}</div></div>`;
  }).join("")}</div>`).join("")}
  <div class="dh-block"><label class="dh-chk"><input type="checkbox" id="fCalib"> ${"Tylko dobrze skalibrowane przebiegi"}</label>
    <div class="dh-fs">${"Odrzuca przebiegi, w których model gorzej odtwarza dane Deloitte, AOTMiT i NIL (błąd > 0,05). Test odporności."}</div></div>
  <button type="button" class="ml-btn dh-reset" id="fReset">${"Wyczyść filtry"}</button>`;
  side.addEventListener("click", e => {
    const pb = e.target.closest("[data-preset]"); if (pb){ applyPreset(PRESETS.find(p => p.id === pb.dataset.preset)); return; }
    if (e.target.id === "fReset"){ applyPreset(PRESETS[0]); return; }
    const b = e.target.closest(".dh-seg button"); if (!b) return;
    ST.preset = null;
    const g = b.parentElement.dataset.group, v = b.dataset.v;
    const set = g === "ter" ? ST.ter[b.parentElement.dataset.key] : ST[g];
    const val = g === "ter" ? +v : v;
    set.has(val) ? set.delete(val) : set.add(val);
    update();
  });
  document.getElementById("fCalib").addEventListener("change", e => { ST.preset = null; ST.calib = e.target.checked; update(); });
  side.addEventListener("mousemove", e => { const i = e.target.closest(".dh-i"); if (i) showTip(e, i.dataset.tip); });
  side.addEventListener("mouseout", e => { if (e.target.closest(".dh-i")) hideTip(); });
}
function syncSide(){
  side.querySelectorAll(".dh-seg").forEach(s => {
    const g = s.dataset.group, set = g === "ter" ? ST.ter[s.dataset.key] : ST[g];
    s.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", set.has(g === "ter" ? +b.dataset.v : b.dataset.v)));
  });
  document.getElementById("fCalib").checked = ST.calib;
  side.querySelectorAll("[data-preset]").forEach(b => b.setAttribute("aria-pressed", b.dataset.preset === (ST.preset || (nFilters() ? "" : "all"))));
  const n = SEL.length, lvl = n >= 200 ? "ok" : n >= 50 ? "few" : "bad";
  const msg = {ok: "wystarczy na przedział 5–95%",
    few: "mało: pokazano tylko 25–75%",
    bad: "za mało na wnioski — usuń filtr"}[lvl];
  document.getElementById("dhCount").innerHTML = `<div class="dh-cn"><b>${nf.format(n)}</b> ${"z"} ${nf.format(N)} ${"przebiegów"}</div>
    <div class="dh-cbar"><i style="width:${n / N * 100}%"></i></div><div class="dh-cs ${lvl}"><span aria-hidden="true">${{ok: "●", few: "◐", bad: "○"}[lvl]}</span> ${msg}</div>`;
  // mini histograms over each parameter: all runs grey, selected runs blue
  const selSet = new Uint8Array(N); SEL.forEach(i => selSet[i] = 1);
  side.querySelectorAll(".dh-mh").forEach(svg => {
    const key = svg.dataset.key, p = DD.priors[key], w = svg.clientWidth || 240, h = 26, nb = 24;
    const all = new Array(nb).fill(0), sel = new Array(nb).fill(0);
    DD.p[key].forEach((v, i) => { const b = Math.max(0, Math.min(nb - 1, Math.floor((v - p.lo) / (p.hi - p.lo) * nb))); all[b]++; if (selSet[i]) sel[b]++; });
    const mx = d3.max(all), bw = w / nb;
    svg.innerHTML = all.map((c, b) => `<rect x="${b * bw + 1}" y="${h - c / mx * h}" width="${bw - 2}" height="${c / mx * h}" fill="var(--neutral)"/>`).join("") +
      sel.map((c, b) => c ? `<rect x="${b * bw + 1}" y="${h - c / mx * h}" width="${bw - 2}" height="${c / mx * h}" fill="var(--s1)"/>` : "").join("") +
      [1, 2].map(t => `<line x1="${w * t / 3}" x2="${w * t / 3}" y1="0" y2="${h}" stroke="var(--rule-2)" stroke-dasharray="2 2"/>`).join("");
  });
}

/* ---------- chart primitives ---------- */
const Wd = el => Math.max(260, el.clientWidth);
function axisStyle(g){ g.attr("class", "ax"); g.select(".domain").remove(); }

/* tile: median + interval + reference to all runs + mini histogram */
function tile(key, label, kind = "E", extra = ""){
  const f = fmtOf(key), st = S(key), a = SA(key), filt = SEL.length < N;
  const d = st.n ? st.mid - a.mid : 0;
  const delta = filt && st.n ? `<div class="dh-delta">${"wszystkie"}: ${f(a.mid)} · ${"różnica"} ${d >= 0 ? "+" : "−"}${OU[key] === "pct" ? fx(Math.abs(d) * 100, 1) + " pp" : f(Math.abs(d)).replace(/^[+−]/, "")}</div>` : "";
  return `<div class="ml-tile dh-tile ${st.lvl}${kind === "A" ? " dh-assume" : ""}"><div class="lab">${label} ${badge[kind]}</div>
    <div class="big">${st.n ? (st.lvl === "bad" ? "≈ " : "") + f(st.mid) : "—"}</div>
    <div class="rng">${ivTxt(st, f)} · ${ivName(st)}</div>${delta}
    <svg class="dh-th" data-key="${key}" height="38" aria-hidden="true"></svg>${extra}</div>`;
}
function drawTileHists(){
  pane.querySelectorAll(".dh-th").forEach(svg => histInto(d3.select(svg), svg.dataset.key, svg.clientWidth || 220, 38, false));
}
/* histogram: all runs (grey) and selected runs (blue) as shares of their own totals */
function histInto(svg, key, w, h, axis, mark){
  const f = fmtOf(key), vals = O[key], ext = d3.extent(vals);
  const bins = d3.bin().domain(ext).thresholds(28);
  const ba = bins(vals), bs = bins(pick(vals, SEL));
  const ya = ba.map(b => b.length / N), ys = bs.map(b => SEL.length ? b.length / SEL.length : 0);
  const mb = axis ? 18 : 0;
  const x = d3.scaleLinear().domain(ext).range([2, w - 2]), y = d3.scaleLinear().domain([0, d3.max(ya.concat(ys)) || 1]).range([h - mb, 2]);
  svg.attr("width", w).attr("height", h).selectAll("*").remove();
  if (mark != null) svg.append("line").attr("x1", x(mark)).attr("x2", x(mark)).attr("y1", 0).attr("y2", h - mb).attr("stroke", "var(--ink-3)").attr("stroke-dasharray", "3 3");
  svg.append("g").selectAll("rect").data(ba).join("rect").attr("x", b => x(b.x0) + 1).attr("width", b => Math.max(1, x(b.x1) - x(b.x0) - 2))
    .attr("y", (b, i) => y(ya[i])).attr("height", (b, i) => y(0) - y(ya[i])).attr("fill", "var(--neutral)").attr("rx", 1);
  svg.append("g").selectAll("rect").data(bs).join("rect").attr("x", b => x(b.x0) + 2).attr("width", b => Math.max(1, x(b.x1) - x(b.x0) - 4))
    .attr("y", (b, i) => y(ys[i])).attr("height", (b, i) => y(0) - y(ys[i])).attr("fill", "var(--s1)").attr("rx", 1);
  if (SEL.length){ const m = d3.median(pick(vals, SEL)); svg.append("line").attr("x1", x(m)).attr("x2", x(m)).attr("y1", 0).attr("y2", h - mb).attr("stroke", "var(--ink)").attr("stroke-width", 2); }
  if (axis) svg.append("g").attr("transform", `translate(0,${h - mb})`).call(d3.axisBottom(x).ticks(Math.max(3, Math.floor(w / 90))).tickFormat(f).tickSizeOuter(0)).call(axisStyle);
  svg.append("g").selectAll("rect").data(ba).join("rect").attr("x", b => x(b.x0)).attr("width", b => Math.max(2, x(b.x1) - x(b.x0))).attr("y", 0).attr("height", h - mb).attr("fill", "transparent")
    .on("mousemove", (e, b) => { const i = ba.indexOf(b); showTip(e, `${f(b.x0)} … ${f(b.x1)}<br>${"wybrane przebiegi"}: ${pct(ys[i], 0)}<br>${"wszystkie przebiegi"}: ${pct(ya[i], 0)}`); }).on("mouseout", hideTip);
}
/* dot + whisker rows (one unit per chart) */
function dotRows(el, rows, f, opts = {}){
  const w = Wd(el), rh = 28, labW = Math.min(Math.max(...rows.map(r => tw(r.label))) + 16, w * (opts.cap || .45));
  const h = rows.length * rh + 26, x0 = labW, x1 = w - 12;
  const vals = rows.flatMap(r => [r.lo, r.hi, r.mid, r.all].filter(v => v != null));
  let dom = d3.extent(vals.concat(opts.zero ? [0] : [])); if (dom[0] === dom[1]) dom = [dom[0] - 1, dom[1] + 1];
  const x = (opts.log ? d3.scaleLog().domain([Math.max(dom[0], opts.log), dom[1]]).clamp(true) : d3.scaleLinear().domain(dom)).range([x0, x1]).nice();
  const svg = d3.select(el).html("").append("svg").attr("width", w).attr("height", h);
  svg.append("g").attr("class", "grid").attr("transform", `translate(0,${h - 22})`).call(d3.axisBottom(x).ticks(Math.max(3, Math.floor((x1 - x0) / 90)), opts.log ? "~s" : undefined).tickFormat(f).tickSize(-(h - 22))).call(g => { g.attr("class", "ax grid"); g.select(".domain").remove(); });
  if (opts.zero && dom[0] < 0) svg.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", 0).attr("y2", h - 22).attr("stroke", "var(--ink-3)");
  const g = svg.append("g").selectAll("g").data(rows).join("g").attr("transform", (r, i) => `translate(0,${i * rh + rh / 2})`);
  g.append("text").attr("x", x0 - 10).attr("dy", ".35em").attr("text-anchor", "end").attr("font-size", 12).text(r => fit(r.label, labW - 14));
  g.filter(r => r.lo != null).append("line").attr("x1", r => x(r.lo)).attr("x2", r => x(r.hi)).attr("stroke", "var(--s1)").attr("stroke-width", 2).attr("stroke-linecap", "round").attr("opacity", r => r.pale ? .55 : 1);
  g.filter(r => r.all != null).append("path").attr("d", d3.symbol(d3.symbolDiamond, 46)()).attr("transform", r => `translate(${x(r.all)},0)`).attr("fill", "var(--ink-3)");
  g.filter(r => r.mid != null).append("circle").attr("cx", r => x(r.mid)).attr("r", 5).attr("fill", r => r.bad ? "var(--neutral)" : "var(--s1)").attr("stroke", "var(--ground)").attr("stroke-width", 2).attr("opacity", r => r.pale ? .7 : 1);
  g.append("rect").attr("x", 0).attr("y", -rh / 2).attr("width", w).attr("height", rh).attr("fill", "transparent")
    .on("mousemove", (e, r) => showTip(e, `<b>${esc(r.tipLabel || r.label)}</b><br>${"mediana wybranych"}: ${r.mid != null ? f(r.mid) : "—"}<br>${r.lo != null ? `${ivName(r.st)}: ${f(r.lo)} … ${f(r.hi)}<br>` : ""}${r.all != null ? `◆ ${"wszystkie przebiegi"}: ${f(r.all)}` : ""}${r.extra ? "<br>" + r.extra : ""}`)).on("mouseout", hideTip);
}
const rowOf = (key, label, extra = {}) => { const st = S(key), a = SA(key); return Object.assign({label: label || OL[key], st, mid: st.n ? st.mid : null, lo: st.lo, hi: st.hi, all: a.mid, bad: st.lvl === "bad"}, extra); };
const keyLegend = () => `<div class="dh-key"><span><i class="dot"></i>${"mediana wybranych przebiegów i przedział"}</span><span><i class="dia"></i>${"mediana wszystkich 2000"}</span></div>`;
const histLegend = () => `<div class="dh-key"><span><i class="sq s"></i>${"wybrane przebiegi"}</span><span><i class="sq a"></i>${"wszystkie przebiegi"}</span><span><i class="ln"></i>${"mediana wybranych"}</span></div>`;
const fig = (id, ttl, sub, kind, body = "", pre = "") => `<div class="ml-fig"><div class="ml-ttl">${ttl} ${kind ? badge[kind] : ""}</div>${sub ? `<div class="ml-sub">${sub}</div>` : ""}${pre}<div id="${id}"></div>${body}</div>`;

/* ---------- tab: overview ---------- */
function paneOver(){
  pane.innerHTML = `<div class="ml-tiles dh-tiles">${tile("net_loss_share_2028", OL.net_loss_share_2028)}${tile("n_exposed", OL.n_exposed)}${tile("wait_added_months_2028", OL.wait_added_months_2028)}${tile("provider_cost_mln_2028", OL.provider_cost_mln_2028)}</div>
  ${histLegend()}
  ${fig("cFan", "Utrata godzin NFZ według lat", "Udział godzin lekarzy w NFZ, którego zabraknie po zastępstwach placówek. Niebieskie pasma: wybrane przebiegi; przerywana: 5–95% wszystkich.", "E")}
  <p class="ml-cap">${"Wydatki placówek spadają, bo płaci się za mniej godzin: to nie oszczędność, lecz zapłata za pracę, której nie będzie."}</p>`;
  drawTileHists(); drawFan();
}
function drawFan(){
  const el = document.getElementById("cFan"), w = Wd(el), h = 250, m = {l: 52, r: 16, t: 12, b: 26};
  const yrs = [2027, 2028, 2029, 2030], keys = yrs.map(y => "net_loss_share_" + y);
  const sel = keys.map(key => S(key)), all = keys.map(key => SA(key));
  const top = d3.max(all.map(a => a.q95).concat(sel.map(s => s.q95 || 0)));
  const x = d3.scalePoint().domain(yrs).range([m.l + 20, w - m.r - 20]), y = d3.scaleLinear().domain([0, top * 1.05]).range([h - m.b, m.t]).nice();
  const svg = d3.select(el).html("").append("svg").attr("width", w).attr("height", h);
  svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(v => pct(v, 0)).tickSize(-(w - m.l - m.r))).call(g => { g.attr("class", "ax grid"); g.select(".domain").remove(); });
  svg.append("g").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).tickSize(0)).call(axisStyle);
  const area = (lo, hi) => d3.area().x((d, i) => x(yrs[i])).y0(d => y(d[lo])).y1(d => y(d[hi])).curve(d3.curveMonotoneX);
  const line = acc => d3.line().x((d, i) => x(yrs[i])).y(acc).curve(d3.curveMonotoneX);
  ["q5", "q95"].forEach(q => svg.append("path").attr("d", line(d => y(d[q]))(all)).attr("fill", "none").attr("stroke", "var(--ink-3)").attr("stroke-dasharray", "4 4"));
  svg.append("path").attr("d", line(d => y(d.mid))(all)).attr("fill", "none").attr("stroke", "var(--ink-3)").attr("stroke-width", 1.5);
  if (sel[0].n){
    if (sel[0].lvl === "ok") svg.append("path").attr("d", area("q5", "q95")(sel)).attr("fill", "var(--q2)").attr("opacity", .7);
    if (sel[0].lvl !== "bad") svg.append("path").attr("d", area("q25", "q75")(sel)).attr("fill", "var(--q3)").attr("opacity", .8);
    svg.append("path").attr("d", line(d => y(d.mid))(sel)).attr("fill", "none").attr("stroke", sel[0].lvl === "bad" ? "var(--ink-3)" : "var(--s1)").attr("stroke-width", 2);
    svg.append("g").selectAll("circle").data(sel).join("circle").attr("cx", (d, i) => x(yrs[i])).attr("cy", d => y(d.mid)).attr("r", 4.5).attr("fill", "var(--s1)").attr("stroke", "var(--ground)").attr("stroke-width", 2);
  }
  const cross = svg.append("line").attr("y1", m.t).attr("y2", h - m.b).attr("stroke", "var(--rule-2)").attr("opacity", 0);
  svg.append("rect").attr("x", m.l).attr("y", 0).attr("width", w - m.l - m.r).attr("height", h - m.b).attr("fill", "transparent")
    .on("mousemove", e => { const px = d3.pointer(e)[0]; const i = d3.minIndex(yrs, yy => Math.abs(x(yy) - px)); cross.attr("x1", x(yrs[i])).attr("x2", x(yrs[i])).attr("opacity", 1);
      const s = sel[i], a = all[i]; showTip(e, `<b>${yrs[i]}</b><br>${"wybrane"}: ${s.n ? pct(s.mid) : "—"}${s.lo != null ? ` (${pct(s.lo)} … ${pct(s.hi)})` : ""}<br>${"wszystkie"}: ${pct(a.mid)} (${pct(a.q5)} … ${pct(a.q95)})`); })
    .on("mouseout", () => { cross.attr("opacity", 0); hideTip(); });
}

/* ---------- tab: doctors ---------- */
function paneDocs(){
  pane.innerHTML = `${keyLegend()}
  ${fig("cCaps", "Kogo obejmie i jakim limitem", "Liczba lekarzy. Jedna osoba może podlegać kilku limitom.", "E")}
  ${fig("cReal", "Od formalnego do realnego", "Ilu lekarzy formalnie podlega limitom, ilu je obejdzie, a ilu naprawdę zmieni pracę w 2028.", "A")}
  ${fig("cReact", "Jak zareagują objęci", "Udział objętych lekarzy. Zachowanie wynika z trzech modeli autora A/B/C — to założenie.", "A",
    `<p class="ml-cap">${badge.F} ${"Ankieta NIL CAP, listopad 2025, n = 631: skrócić godziny — 45%, przejść do prywatnego — 38%, odejść z sektora publicznego — 22% (można było wybrać kilka odpowiedzi, pytania inne: punkt odniesienia, nie test)."}</p>`)}
  ${fig("cRich", "Ilu lekarzy dostaje bardzo dużo z NFZ", "", "E",
    `<p class="ml-cap">${badge.F} ${"Dla porównania: prezes AOTMiT szacował 2,8–5,6 tys. osób z dochodem ponad 100 tys. zł, NIL — 200–250; petycja fundacji „Można Lepiej!” — co najmniej 674 osoby."}</p>`)}`;
  dotRows(document.getElementById("cCaps"), ["n_exposed", "n_exposed_hours", "n_exposed_pay", "n_both", "n_pct", "n_small_only"].map(key => rowOf(key)), k, {zero: true});
  dotRows(document.getElementById("cReal"), ["n_exposed_nominal", "n_avoid_allowance", "n_noncompliant_2028", "n_changing_2028"].map(key => rowOf(key, null, {pale: key !== "n_exposed_nominal"})), k, {zero: true});
  dotRows(document.getElementById("cReact"), ["absorb", "realloc", "exit_nfz", "exit_prof"].map(r => rowOf("share_" + r)), v => pct(v, 0), {zero: true});
  dotRows(document.getElementById("cRich"), ["persons_over_79k_nfz", "persons_over_100k_nfz"].map(key => rowOf(key)), k, {zero: true});
}

/* ---------- tab: patients and money ---------- */
const CHAIN = ["onco_transmit", "private_switch", "onco_hr4", "onco_curative_share", "onco_curative_surv"];
function paneMoney(){
  pane.innerHTML = `${histLegend()}
  ${fig("cWait", OL.wait_added_months_2028, "O ile miesięcy wydłuża się średnia kolejka do specjalisty NFZ do końca 2028.", "E",
    `<p class="ml-cap">${badge.F} ${"Dla porównania: średni czas oczekiwania to dziś 4,2 mies. (Barometr WHC, pomiary X–XI 2024)."}</p>`)}
  <div class="ml-fig dh-assume-fig"><div class="ml-ttl">${"Onkologia: liczba na łańcuchu założeń"} ${badge.A}</div>
    <div class="ml-sub">${"Każde ogniwo to założenie klasy E. Rozrzut między przebiegami jest bardzo duży, więc pokazujemy tylko zakres."}</div>
    <ol class="dh-chain">${CHAIN.map(key => { const p = DD.priors[key]; return `<li>${esc(L3(p.l))} <span class="dh-r">${fx(p.lo, 2)}–${fx(p.hi, 2)}</span></li>`; }).join("")}</ol>
    <div class="dh-onco">${["onco_delay_weeks", "onco_excess_deaths", "onco_extra_cost_mln"].map(key => { const st = S(key), f = fmtOf(key); return `<div><div class="lab">${OL[key]}</div><div class="v">${st.lo != null ? `${f(st.lo)} … ${f(st.hi)}` : "—"}</div><div class="rng">${ivName(st)}</div></div>`; }).join("")}</div></div>
  ${fig("cWallet", "Pieniądze: trzy portfele osobno", "Zmiana rocznie wobec sytuacji bez ustawy. Nie sumujcie tych liczb: to różne portfele, część pieniędzy przechodzi z jednego do drugiego.", "E")}`;
  const el = document.getElementById("cWait"), svg = d3.select(el).html("").append("svg");
  histInto(svg, "wait_added_months_2028", Wd(el), 150, true);
  dotRows(document.getElementById("cWallet"), ["doctor_nfz_income_mln", "doctor_private_income_mln", "provider_cost_mln_2028"].map(key => rowOf(key, key === "provider_cost_mln_2028" ? "placówki: wynagrodzenia lekarzy" : null)), mln, {zero: true});
}

/* ---------- tab: specialties and regions ---------- */
function colStats(mat, j, scale){ const s = stat(SEL.map(i => mat[i][j] / scale)); const a = stat(mat.map(r => r[j] / scale)); return {s, a}; }
function paneReg(){
  pane.innerHTML = `${keyLegend()}
  ${fig("cSpec", "Utrata godzin NFZ według specjalności, 2028", "23 zagregowane grupy. Różnice wynikają z autorskich współczynników stawek, udziału prywatnego i szpitalnego.", "E")}
  <div class="ml-fig"><div class="ml-ttl">${"Województwa"} ${badge.A}</div>
    <div class="ml-sub">${"Różnice między województwami wynikają z jednego założenia (niedobór lekarzy → więcej godzin) i szumu. Przedziały mocno się nakładają, więc nie ma rankingu „gdzie gorzej”: lista jest alfabetyczna."}</div>
    <div class="ml-controls">${seg("reg", [["loss", "utrata godzin"], ["wait", "dłuższa kolejka"]])}</div>
    <div class="ml-two"><div id="cMap"></div><div id="cVoiv"></div></div></div>`;
  const sp = DD.spec.map((s, j) => { const {s: st, a} = colStats(DD.bd.spec, j, 1e4); const fl = [s.exempt ? "wyłączenie" : "", s.shortage ? "niedobór" : ""].filter(Boolean).join(", ");
    return {label: L3(s.n) + (fl ? ` · ${fl}` : ""), tipLabel: L3(s.n), st, mid: st.n ? st.mid : null, lo: st.lo, hi: st.hi, all: a.mid, bad: st.lvl === "bad", extra: `${"lekarzy"}: ${k(s.docs * (1))}${fl ? " · " + fl : ""}`}; });
  sp.sort((a, b) => (b.mid ?? b.all) - (a.mid ?? a.all));
  dotRows(document.getElementById("cSpec"), sp, v => pct(v, 0), {zero: true, cap: .5});
  const segEl = pane.querySelector('[data-group="reg"]');
  segEl.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === ST.reg));
  segEl.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; ST.reg = b.dataset.v; paneReg(); });
  drawRegion();
}
function drawRegion(){
  const wait = ST.reg === "wait", mat = wait ? DD.bd.vwait : DD.bd.voiv, sc = wait ? 1e3 : 1e4, f = wait ? mo : v => pct(v, 1);
  const vs = DD.voiv.map((v, j) => { const {s, a} = colStats(mat, j, sc); return {name: v.name, ppd: v.ppd, s, a}; });
  const rows = vs.slice().sort((a, b) => a.name.localeCompare(b.name, "pl")).map(v => ({label: v.name, st: v.s, mid: v.s.n ? v.s.mid : null, lo: v.s.lo, hi: v.s.hi, all: v.a.mid, bad: v.s.lvl === "bad", extra: `${"mieszkańców na lekarza"}: ${nf.format(v.ppd)}`}));
  dotRows(document.getElementById("cVoiv"), rows, f, {zero: true, cap: .55});
  const el = document.getElementById("cMap"), w = Wd(el), h = Math.round(w * .92);
  const by = Object.fromEntries(vs.map(v => [v.name, v]));
  const vals = vs.map(v => v.s.n ? v.s.mid : v.a.mid);
  const col = d3.scaleQuantize().domain(d3.extent(vals)).range(["--q1", "--q2", "--q3", "--q4", "--q5", "--q6"].map(c => `var(${c})`));
  const proj = d3.geoIdentity().reflectY(true).fitExtent([[4, 4], [w - 4, h - 30]], DD.geo), path = d3.geoPath(proj);
  const svg = d3.select(el).html("").append("svg").attr("width", w).attr("height", h);
  svg.append("g").selectAll("path").data(DD.geo.features).join("path").attr("d", path)
    .attr("fill", ft => { const v = by[ft.properties.name]; return v ? col(v.s.n ? v.s.mid : v.a.mid) : "var(--paper-2)"; })
    .attr("stroke", "var(--ground)").attr("stroke-width", 1.5)
    .on("mousemove", (e, ft) => { const v = by[ft.properties.name]; if (!v) return; showTip(e, `<b>${esc(v.name)}</b><br>${"mediana wybranych"}: ${v.s.n ? f(v.s.mid) : "—"}<br>${v.s.lo != null ? `${ivName(v.s)}: ${f(v.s.lo)} … ${f(v.s.hi)}<br>` : ""}${"mieszkańców na lekarza"}: ${nf.format(v.ppd)}`); }).on("mouseout", hideTip);
  const th = col.thresholds(), dom = col.domain(), lw = Math.min(w - 8, 300), sw = lw / 6;
  const lg = svg.append("g").attr("transform", `translate(4,${h - 24})`);
  col.range().forEach((c, i) => lg.append("rect").attr("x", i * sw).attr("width", sw - 2).attr("height", 8).attr("rx", 2).attr("fill", c));
  [dom[0]].concat(th.filter((t, i) => i % 2 === 1), [dom[1]]).forEach((t, i, arr) => lg.append("text").attr("x", Math.min(lw - 2, (i === 0 ? 0 : i === arr.length - 1 ? lw : (i * 2) * sw))).attr("y", 21).attr("font-size", 10.5).attr("text-anchor", i === 0 ? "start" : i === arr.length - 1 ? "end" : "middle").text(f(t)));
}

/* ---------- tab: trust ---------- */
function paneTrust(){
  const outs = Object.keys(SENS_OUT);
  pane.innerHTML = `${fig("cSob", "Co najbardziej zmienia wynik w modelu",
    "Indeks Sobola: udział rozrzutu wyniku między przebiegami przypadający na założenie (pełny — samo, kontur — z interakcjami). Właściwość modelu, nie udowodniona przyczyna. Kliknięcie wiersza podświetla filtr po lewej.", "", "",
    `<div class="ml-controls">${seg("sens", outs.map(y => [y, SENS_OUT[y]]))}</div>`)}
  <div class="ml-two">${fig("cConv", "Czy wystarczy przebiegów", "Utrata godzin 2028 dla pierwszych N przebiegów: linie się wypłaszczają, więc 2000 wystarczy. To precyzja obliczeń, nie wiedza.", "")}
  ${fig("cCal", "Kalibracja", "", "", `<p class="ml-cap" id="calTxt"></p>`)}</div>
  ${fig("cReg", "Rejestr założeń", "Wszystkie 26 parametrów, ich zakresy i klasa wiarygodności. Posortowane według wpływu na wybrany wynik.", "A")}`;
  const sg = pane.querySelector('[data-group="sens"]');
  sg.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === ST.sens));
  sg.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; ST.sens = b.dataset.v; paneTrust(); });
  drawSobol(); drawConv();
  const bad = DD.calib.filter(v => v > .05).length, selBad = SEL.filter(i => DD.calib[i] > .05).length;
  document.getElementById("calTxt").innerHTML = `${"Każdy przebieg najpierw dopasowuje syntetycznych lekarzy do danych Deloitte, AOTMiT i NIL."} ${"Gorzej skalibrowane (błąd > 0,05)"}: <b>${pct(bad / N, 0)}</b> ${"wszystkich przebiegów"}${SEL.length < N ? `, <b>${SEL.length ? pct(selBad / SEL.length, 0) : "—"}</b> ${"wybranych"}` : ""}. ${"Można je odrzucić przełącznikiem po lewej i sprawdzić, czy wniosek się zmieni."}`;
  const s = DD.sens[ST.sens], order = Object.keys(DD.priors).map(key => ({key, s1: s.S1[s.names.indexOf(key)] || 0})).sort((a, b) => b.s1 - a.s1);
  document.getElementById("cReg").innerHTML = `<div class="ml-scroll"><table class="dh-tbl"><thead><tr><th>${"Parametr"}</th><th>${"Zakres"}</th><th>${"Klasa"}</th><th>${"Wpływ"}</th><th>${"Filtr"}</th></tr></thead><tbody>${order.map(({key, s1}) => { const p = DD.priors[key];
    return `<tr><td title="${esc(L3(p.l))}">${esc(pname(key))}<div class="dh-fs">${esc(L3(p.l))}</div></td><td class="num">${fx(p.lo, 2)}–${fx(p.hi, 2)}</td><td class="num">${p.g}</td><td class="num">${fx(s1, 2)}</td><td>${DD.filters.includes(key) ? "✓" : ""}</td></tr>`; }).join("")}</tbody></table></div>
    <p class="ml-cap">${"Klasy: D — pośredni szacunek z danych, E — założenie eksperckie autora. Wpływ: indeks Sobola pierwszego rzędu dla wyniku wybranego wyżej."}</p>`;
}
function drawSobol(){
  const s = DD.sens[ST.sens], el = document.getElementById("cSob");
  const rows = s.names.map((nm, j) => ({nm, s1: Math.max(0, s.S1[j]), st: Math.max(0, s.ST[j])})).sort((a, b) => b.st - a.st).slice(0, 10);
  const w = Wd(el), rh = 26, labW = Math.min(Math.max(...rows.map(r => tw(pname(r.nm)))) + 16, w * .45), h = rows.length * rh + 24;
  const x = d3.scaleLinear().domain([0, Math.max(.3, d3.max(rows, r => r.st))]).range([labW, w - 12]).nice();
  const svg = d3.select(el).html("").append("svg").attr("width", w).attr("height", h);
  svg.append("g").attr("transform", `translate(0,${h - 20})`).call(d3.axisBottom(x).ticks(5).tickFormat(v => fx(v, 1)).tickSize(-(h - 20))).call(g => { g.attr("class", "ax grid"); g.select(".domain").remove(); });
  const g = svg.append("g").selectAll("g").data(rows).join("g").attr("transform", (r, i) => `translate(0,${i * rh + 3})`).style("cursor", r => isFilter(r.nm) ? "pointer" : "default");
  g.append("text").attr("x", labW - 10).attr("y", rh / 2 - 2).attr("dy", ".35em").attr("text-anchor", "end").attr("font-size", 12).text(r => fit(pname(r.nm), labW - 30) + (isFilter(r.nm) ? " ↗" : ""));
  g.append("rect").attr("x", labW).attr("y", 2).attr("height", rh - 10).attr("width", r => x(r.st) - labW).attr("fill", "none").attr("stroke", "var(--s1)").attr("rx", 3);
  g.append("rect").attr("x", labW).attr("y", 2).attr("height", rh - 10).attr("width", r => Math.max(0, x(r.s1) - labW)).attr("fill", "var(--s1)").attr("rx", 3);
  g.append("rect").attr("x", 0).attr("width", w).attr("height", rh).attr("fill", "transparent")
    .on("mousemove", (e, r) => showTip(e, `<b>${esc(pname(r.nm))}</b><br>${"samo"}: ${fx(r.s1, 2)} · ${"z interakcjami"}: ${fx(r.st, 2)}${isFilter(r.nm) ? "<br>" + "klik — do filtra" : ""}`)).on("mouseout", hideTip)
    .on("click", (e, r) => flashFilter(r.nm));
  el.insertAdjacentHTML("beforeend", `<p class="ml-cap">${"Model zastępczy wyjaśnia"} R² = ${fx(s.r2, 2)} ${"rozrzutu."}</p>`);
}
const isFilter = nm => DD.filters.includes(nm) || nm in CATL;
function flashFilter(nm){
  const el = document.getElementById("f-" + nm); if (!el) return;
  el.scrollIntoView({block: "center", behavior: "smooth"}); el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
}
function drawConv(){
  const el = document.getElementById("cConv"), w = Wd(el), h = 200, m = {l: 46, r: 36, t: 10, b: 24};
  const pts = Object.entries(DD.conv).map(([n, q]) => ({n: +n, ...q})).sort((a, b) => a.n - b.n);
  const x = d3.scaleLog().domain([pts[0].n, pts[pts.length - 1].n]).range([m.l, w - m.r]);
  const y = d3.scaleLinear().domain([0, d3.max(pts, d => d.p95) * 1.1]).range([h - m.b, m.t]).nice();
  const svg = d3.select(el).html("").append("svg").attr("width", w).attr("height", h);
  svg.append("g").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(v => pct(v, 0)).tickSize(-(w - m.l - m.r))).call(g => { g.attr("class", "ax grid"); g.select(".domain").remove(); });
  svg.append("g").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).tickValues(pts.map(d => d.n)).tickFormat(d3.format("d")).tickSize(0)).call(axisStyle);
  [["p95", "var(--ink-3)", "95 %"], ["p50", "var(--s1)", "mediana"], ["p5", "var(--ink-3)", "5 %"]].forEach(([q, c, t]) => {
    svg.append("path").attr("d", d3.line().x(d => x(d.n)).y(d => y(d[q]))(pts)).attr("fill", "none").attr("stroke", c).attr("stroke-width", 2);
    svg.append("g").selectAll("circle").data(pts).join("circle").attr("cx", d => x(d.n)).attr("cy", d => y(d[q])).attr("r", 3.5).attr("fill", c).attr("stroke", "var(--ground)").attr("stroke-width", 1.5)
      .on("mousemove", (e, d) => showTip(e, `${"pierwsze"} ${nf.format(d.n)}: ${t} ${pct(d[q])}`)).on("mouseout", hideTip);
    const last = pts[pts.length - 1]; svg.append("text").attr("x", x(last.n) + 6).attr("y", y(last[q])).attr("dy", ".35em").attr("font-size", 11).text(t.length > 4 ? "p50" : t);
  });
}

/* ---------- note above panes ---------- */
function drawNote(){
  const f = nFilters(), n = SEL.length;
  note.className = "dh-note" + (n < 50 ? " bad" : n < 200 ? " few" : "");
  note.innerHTML = !f ? "Pokazano wszystkie 2000 przebiegów. Wybierzcie scenariusz lub filtr po lewej."
    : n < 50 ? `Tylko ${n} przebiegów: liczb bez przedziału nie warto cytować. Usuńcie jeden z filtrów.`
    : n < 200 ? `${n} przebiegów: pokazujemy tylko środkową połowę (25–75%).`
    : `Wybrano ${nf.format(n)} przebiegów. Szare: wszystkie 2000 dla porównania.`;
}

/* ---------- wiring ---------- */
const PANES = {over: paneOver, docs: paneDocs, pat: paneMoney, reg: paneReg, trust: paneTrust};
function render(){
  document.querySelectorAll(".dh-tabs button").forEach(b => { const on = b.dataset.tab === ST.tab; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
  PANES[ST.tab]();
}
function update(){ select(); syncSide(); drawNote(); render(); }
document.querySelector(".dh-tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; ST.tab = b.dataset.tab; try { history.replaceState(null, "", "#" + ST.tab); } catch (err) {} render(); });
document.querySelector(".dh-tabs").addEventListener("keydown", e => { if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return; const ids = TABS.map(t => t[0]); const i = (ids.indexOf(ST.tab) + (e.key === "ArrowRight" ? 1 : ids.length - 1)) % ids.length; ST.tab = ids[i]; render(); document.getElementById("tab-" + ST.tab).focus(); });
const h0 = location.hash.slice(1); if (PANES[h0]) ST.tab = h0;
buildSide(); update();
let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { syncSide(); render(); }, 150); });
window.DASH = {ST, sel: () => SEL, update, applyPreset, PRESETS};
})();
