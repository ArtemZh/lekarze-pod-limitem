(function(){
"use strict";
const LANG = window.PMP_LANG || new URLSearchParams(location.search).get("lang") || "uk";
const tr = (u, e, p) => LANG === "en" ? (typeof e === "string" ? e.replace(/(?<![\w.,])(\d[\d,]*(?:\.\d+)?(?:\s?(?:bn|m|k|million|billion))?)\s?zł(?![a-ząćęłńóśźż])/g, "PLN $1").replace(/zł(?![a-ząćęłńóśźż])/g, "PLN") : e) : LANG === "pl" ? p : u;
const LOC = tr("uk-UA", "en-GB", "pl-PL");
const M = D.mc, S = M.summary, nf = new Intl.NumberFormat(LOC);
if (D.specNames) M.spec.forEach(s => { s.name = D.specNames[s.name] || s.name; });
const fmt = v => nf.format(Math.round(v));
const k = v => Math.abs(v) >= 1000 ? (v/1000).toLocaleString(LOC,{maximumFractionDigits: Math.abs(v)>=10000?0:1}) + tr(" тис.", "k", " tys.") : fmt(v);
const UF = {int: v => nf.format(v), h: v => fmt(v) + tr(" год", " h", " godz."), zl: v => LANG === "en" ? "PLN " + fmt(v) : fmt(v) + " " + tr("зл","zł","zł"), pct: v => pct(v), n: v => k(v), mln: v => LANG === "en" ? "PLN " + fmt(v) + "m" : fmt(v) + tr(" млн зл", "m zł", " mln zł"), mo: v => v.toLocaleString(LOC,{maximumFractionDigits:1, minimumFractionDigits:1}) + tr(" міс.", " months", " mies."), wk: v => v.toLocaleString(LOC,{maximumFractionDigits:1, minimumFractionDigits:1}) + tr(" тиж.", " weeks", " tyg.")};
const pct = (v, d=1) => (v*100).toLocaleString(LOC,{maximumFractionDigits:d, minimumFractionDigits:d}) + tr(" %", "%", "%");
const cssv = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const tip = document.getElementById("mlTip");
function showTip(e, html){ tip.innerHTML = html; tip.style.opacity = 1; const x = Math.min(e.clientX + 14, innerWidth - 270); tip.style.left = x + "px"; tip.style.top = (e.clientY + 14) + "px"; }
function hideTip(){ tip.style.opacity = 0; }
const _cv = document.createElement("canvas").getContext("2d");
const tw = (t, px=12) => { _cv.font = `${px}px Inter, sans-serif`; return _cv.measureText(t).width * 1.1; };  // 10% margin: print fonts run wider
const LM = (labels, w, px=12, cap=.5) => Math.min(Math.max(...labels.map(t => tw(t, px))) + 14, w*cap);
const locPl = v => LOC.startsWith("pl") ? v.replace(/ie$/, "im") : v;
const fit = (t, max, px=12) => { if (tw(t,px) <= max) return t; while (t.length > 3 && tw(t+"…",px) > max) t = t.slice(0,-1); return t + "…"; };
const W = el => Math.max(280, document.getElementById(el).clientWidth);
const tagE = `<span class="badge est">${tr("оцінка","estimate","szacunek")}</span>`, tagF = `<span class="badge fact">${tr("факт","fact","fakt")}</span>`, tagA = `<span class="badge disp">${tr("припущення","assumption","założenie")}</span>`;
const HM = tr(" год/міс.", " h/month", " godz./mies.");
const LAW = D.law;

document.getElementById("m-runs").textContent = fmt(M.meta.n_runs);
{ const rj = document.getElementById("rej-share"); if (rj) rj.textContent = pct(M.meta.rejected_share || 0, 1); }
  { const rn = document.getElementById("rej-note"), J = D.rej; if (rn && J) {
      const top = Object.entries(J.params).sort((a, b) => b[1].spread - a[1].spread).slice(0, 2);
      const byPop = {}; J.combos.forEach(c => { const b = byPop[c.population] || (byPop[c.population] = {a: 0, k: 0}); b.a += c.n_all; b.k += c.n_kept; });
      const rejPops = Object.entries(byPop).filter(([, b]) => b.k < b.a), allRej = rejPops.length === 1 ? rejPops[0] : null;
      const w = allRej ? allRej[1].k / J.n_kept : 0;
      const thirds = ([k, v]) => `${D.paramLabels[k] || k} (${v.rejected_by_third.map(x => pct(x, 0)).join(" / ")})`;
      const inf = J.n_infeasible === J.n_all - J.n_kept;
      rn.innerHTML = tr(
        `${inf ? `Усі ${fmt(J.n_all - J.n_kept)} відкинутих — прогони, де підгонка ставок не знайшла розв'язку.` : ""} ${allRej ? `Усі вони в структурі 1 (тонкий хвіст годин): вона зберігає ${fmt(allRej[1].k)} з ${fmt(allRej[1].a)} прогонів і важить у результатах ${pct(w, 0)} замість третини, бо кожен прийнятий прогін має однакову вагу.` : ""} Частка відкинутих найбільше зростає вздовж діапазонів параметрів: ${top.map(thirds).join(" і ")} — нижня / середня / верхня третина діапазону, тож фільтр трохи звужує ці припущення. У 18 комбінаціях структури, поведінкової моделі й прочитання закону лишається від ${fmt(Math.min(...J.combos.map(c => c.n_kept)))} до ${fmt(Math.max(...J.combos.map(c => c.n_kept)))} прогонів. Перевірка: якщо дати кожній із 18 комбінацій рівну вагу (вага рядка 1/(18 × n), без нових прогонів), медіана зачеплених — 38,4 тис. замість 38,3 тис., втрата годин 2028 — 3,71 % замість 3,72 %; це перевіряє нерівні частки груп, але не відновлює результатів відкинутих прогонів.`,
        `${inf ? `All ${fmt(J.n_all - J.n_kept)} rejected runs are runs in which the rate fit found no solution.` : ""} ${allRej ? `All of them are in structure 1 (thin hours tail): it keeps ${fmt(allRej[1].k)} of ${fmt(allRej[1].a)} runs and carries ${pct(w, 0)} of the weight instead of a third, because every accepted run has equal weight.` : ""} The rejection share rises most along the ranges of these parameters: ${top.map(thirds).join(" and ")} — lower / middle / upper third of the range — so the filter slightly narrows these assumptions. The 18 combinations of structure, behavioural model and reading of the law keep ${fmt(Math.min(...J.combos.map(c => c.n_kept)))} to ${fmt(Math.max(...J.combos.map(c => c.n_kept)))} runs each. Check: giving each of the 18 combinations equal weight (row weight 1/(18 × n), no new runs) gives a median of 38,400 affected instead of 38,300 and a 2028 hours loss of 3.71% instead of 3.72%; this tests the unequal group shares but does not recover the outcomes of the rejected runs.`,
        `${inf ? `Wszystkie ${fmt(J.n_all - J.n_kept)} odrzucone przebiegi to te, w których dopasowanie stawek nie znalazło rozwiązania.` : ""} ${allRej ? `Wszystkie należą do struktury 1 (cienki ogon godzin): zachowuje ona ${fmt(allRej[1].k)} z ${fmt(allRej[1].a)} przebiegów i waży w wynikach ${pct(w, 0)} zamiast jednej trzeciej, bo każdy przyjęty przebieg ma równą wagę.` : ""} Odsetek odrzuceń rośnie najbardziej wzdłuż zakresów parametrów: ${top.map(thirds).join(" i ")} — dolna / środkowa / górna jedna trzecia zakresu — więc filtr nieco zawęża te założenia. 18 kombinacji struktury, modelu zachowań i odczytania ustawy zachowuje od ${fmt(Math.min(...J.combos.map(c => c.n_kept)))} do ${fmt(Math.max(...J.combos.map(c => c.n_kept)))} przebiegów. Sprawdzenie: przy równej wadze każdej z 18 kombinacji (waga wiersza 1/(18 × n), bez nowych przebiegów) mediana objętych to 38,4 tys. zamiast 38,3 tys., a ubytek godzin w 2028 — 3,71% zamiast 3,72%; to sprawdza nierówne udziały grup, ale nie odtwarza wyników odrzuconych przebiegów.`); } }
const r2f = v => v.toLocaleString(LOC,{maximumFractionDigits:2, minimumFractionDigits:2});
document.getElementById("cap-h").textContent = LAW.hours_cap.toLocaleString(LOC,{maximumFractionDigits:1}) + HM;
document.getElementById("cap-q").textContent = (LAW.ft/4).toLocaleString(LOC,{maximumFractionDigits:1}) + HM;

/* ---------- live numbers in text: data-q="path" data-u="unit"; data-r = share in the all-runs reaction bar ---------- */
const RA = D.react.find(x => x.key === "all");
document.querySelectorAll("[data-r]").forEach(el => { el.textContent = pct(RA[el.dataset.r], 0); });
document.querySelectorAll("[data-q]").forEach(el => {
  const v = el.dataset.q.split(".").reduce((o, k) => o == null ? o : o[k], M);
  el.textContent = v == null ? "—" : UF[el.dataset.u](v);
});

/* ---------- 00 tiles ---------- */
const tiles = [
  [S.n_exposed, tr("лікарів зачепить хоча б одна межа (годин або грошей)", "physicians hit by at least one limit (hours or pay)", "lekarzy obejmie co najmniej jeden limit (godzin lub pieniędzy)"), k],
  [S.net_loss_share_2028, tr("годин NFZ менше у 2028 у симуляціях (медіана), після часткових замін", "of NFZ hours lost in 2028 after providers partly find replacements", "godzin NFZ ubywało w 2028 w symulacjach (mediana), po częściowych zastępstwach"), v => pct(v)],
  [S.net_loss_fte_2028, tr("повних етатів лікарів дорівнює ця втрата у 2028", "full-time physician posts equal this loss in 2028", "pełnych etatów lekarskich to równowartość tej straty w 2028"), k],
  [S.react_exit_prof, tr("медіана кількості ранніх виходів із професії (переважно 65+)", "median number of early exits from the profession (mostly 65+)", "mediana liczby wcześniejszych odejść z zawodu (głównie 65+)"), k],
];
const BYB = M.by && M.by.behaviour_model;
const scen = BYB ? ["A","B","C"].map(b => `${b} ${pct(BYB[b].net_loss_share_2028.p50)}`).join(" · ") : "";
document.getElementById("tiles").innerHTML = tiles.map(([q, lab, f], i) =>
  `<div class="ml-tile"><div class="big">${f(q.p50)}</div><div class="rng">P5–P95: ${f(q.p5)} – ${f(q.p95)}</div>${i === 1 && scen ? `<div class="rng">${tr("за моделями поведінки","by behaviour model","wg modeli zachowań")}: ${scen}</div>` : ""}<div class="lab">${lab} ${tagE}</div></div>`).join("");

/* ---------- 01 law timeline ---------- */
(function(){
  document.getElementById("law-tl").innerHTML = '<ol class="ml-steps">' + LAW.timeline.map(e =>
    `<li class="${e.est ? "est" : ""}"><span class="d">${e.date}</span><b>${e.short}</b><span class="t">${e.t}</span></li>`).join("") + "</ol>";
})();

/* ---------- 02 hours histogram ---------- */
(function(){
  const hd = D.hist, w = W("hist-h"), h = 220, m = {l:40, r:10, t:10, b:30};
  const svg = d3.select("#hist-h").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([hd.edges[0], hd.edges[hd.edges.length-1]]).range([m.l, w-m.r]);
  const y = d3.scaleLinear().domain([0, d3.max(hd.counts)]).nice().range([h-m.b, m.t]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-m.b})`).call(d3.axisBottom(x).ticks(6));
  svg.append("g").attr("class","ax").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(v => k(v)));
  hd.counts.forEach((c, i) => {
    const x0 = x(hd.edges[i]) + 1, x1 = x(hd.edges[i+1]) - 1;
    svg.append("rect").attr("x", x0).attr("width", Math.max(1, x1-x0)).attr("y", y(c)).attr("height", y(0)-y(c)).attr("rx", 2)
      .attr("fill", hd.edges[i] >= LAW.hours_cap ? cssv("--s2") : cssv("--s1"))
      .on("mousemove", e => showTip(e, `${fmt(hd.edges[i])}–${fmt(hd.edges[i+1])}${HM}<br>${fmt(c)} ${tr("лікарів (синтетично)","physicians (synthetic)","lekarzy (syntetycznie)")}`)).on("mouseleave", hideTip);
  });
  svg.append("line").attr("x1", x(LAW.hours_cap)).attr("x2", x(LAW.hours_cap)).attr("y1", m.t).attr("y2", h-m.b).attr("stroke", cssv("--ink")).attr("stroke-dasharray","3 3");
  svg.append("text").attr("x", x(LAW.hours_cap)+4).attr("y", m.t+12).attr("font-size", 11).text(`${tr("2 етати","2 FTE","2 etaty")} = ${fmt(LAW.hours_cap)} ${tr("год","h","godz.")}`);
  svg.append("text").attr("x", w-m.r).attr("y", h-4).attr("text-anchor","end").attr("font-size",10).attr("fill",cssv("--ink3")).text(tr("год/міс. · СИМУЛЬОВАНО", "h/month · SIMULATED", "godz./mies. · SYMULACJA"));
})();

/* ---------- 02 calibration: model / data ratio ---------- */
(function(){
  const c = D.calib, w = W("calib"), rowH = 34, m = {l: LM(c.map(r=>r.name), w, 12, .45), r: 70}, h = c.length*rowH + 34;
  const svg = d3.select("#calib").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([0.4, 1.6]).range([m.l, w-m.r]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-24})`).call(d3.axisBottom(x).tickValues([.5,.75,1,1.25,1.5]).tickFormat(v => "×" + v.toLocaleString(LOC)));
  svg.append("line").attr("x1", x(1)).attr("x2", x(1)).attr("y1", 4).attr("y2", h-24).attr("stroke", cssv("--ink-3")).attr("stroke-dasharray","3 3");
  c.forEach((r, i) => {
    const y = 16 + i*rowH, ratio = Math.max(.4, Math.min(1.6, r.model / r.target)), good = Math.abs(r.model/r.target - 1) < .1;
    svg.append("text").attr("x", m.l-10).attr("y", y+4).attr("text-anchor","end").attr("font-size", 12).text(fit(r.name, m.l-14));
    svg.append("line").attr("x1", x(1)).attr("x2", x(ratio)).attr("y1", y).attr("y2", y).attr("stroke", cssv("--neutral")).attr("stroke-width", 3);
    svg.append("circle").attr("cx", x(ratio)).attr("cy", y).attr("r", 6).attr("fill", good ? cssv("--c-teal") : cssv("--warn")).attr("stroke", cssv("--surface")).attr("stroke-width", 2);
    svg.append("text").attr("x", w-m.r+8).attr("y", y+4).attr("font-size", 11).attr("font-family","Roboto Mono, monospace").attr("fill", cssv("--ink-3")).text(UF[r.unit](r.model));
    svg.append("rect").attr("x",0).attr("y",y-rowH/2).attr("width",w).attr("height",rowH).attr("fill","transparent")
      .on("mousemove", e => showTip(e, `<b>${r.name}</b><br>${tr("дані","data","dane")}: ${UF[r.unit](r.target)}<br>${tr("модель","model","model")}: ${UF[r.unit](r.model)}<br>${r.src}`)).on("mouseleave", hideTip);
  });
})();

/* ---------- 03 unit grid ---------- */
(function(){
  const cls = [["both",tr("обидві межі","both limits","oba limity"),cssv("--s8")],["hours",tr("лише години","hours only","tylko godziny"),cssv("--s2")],["pay",tr("лише гроші","pay only","tylko pieniądze"),cssv("--s1")],["quarter",tr("лише правило ¼ етату","¼-FTE rule only","tylko zasada ¼ etatu"),cssv("--s4")],["none",tr("не зачеплені","not affected","nieobjęci"),cssv("--neutral")]];
  const seg = document.getElementById("seg-pop");
  const draw = key => {
    const g = D.grid[key], unit = 500;
    const counts = cls.map(([id]) => Math.round(g[id]/unit));
    const total = counts.reduce((a,b)=>a+b,0), w = W("grid"), cols = w < 500 ? 20 : 40, sz = Math.floor((w - 2) / cols), rows = Math.ceil(total/cols);
    const el = d3.select("#grid"); el.selectAll("*").remove();
    const svg = el.append("svg").attr("width", cols*sz).attr("height", rows*sz).attr("role","img").attr("aria-label",tr("Сітка: один квадрат 500 лікарів","Grid: one square is 500 physicians","Siatka: jeden kwadrat to 500 lekarzy"));
    let i = 0;
    cls.forEach(([id, lab, col], ci) => { for (let j = 0; j < counts[ci]; j++, i++) {
      svg.append("rect").attr("x", (i%cols)*sz+1).attr("y", Math.floor(i/cols)*sz+1).attr("width", sz-2).attr("height", sz-2).attr("rx", 2).attr("fill", col)
        .on("mousemove", e => showTip(e, `${lab}: ${k(g[id])} ${tr("лікарів","physicians","lekarzy")}`)).on("mouseleave", hideTip);
    }});
    document.getElementById("grid-leg").innerHTML = cls.map(([id, lab, col]) => `<span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${col};margin-right:5px"></span>${lab}: <b>${k(g[id])}</b></span>`).join("");
    document.getElementById("grid-cap").innerHTML = tr(`Медіана прогонів, варіант «${D.popLabels[key]}». Правило ¼ етату показане лише для тих, кого не зачепили інші межі. ${tagE}`, `Median of runs, variant "${D.popLabels[key]}". The ¼-FTE rule is shown only for those not hit by other limits. ${tagE}`, `Mediana przebiegów, wariant „${D.popLabels[key]}”. Zasada ¼ etatu jest pokazana tylko dla tych, których nie objęły inne limity. ${tagE}`);
  };
  ["low","mid","high"].forEach(key => { const b = document.createElement("button"); b.textContent = D.popLabels[key]; b.setAttribute("aria-pressed", key==="mid"); b.onclick = () => { seg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x===b)); draw(key); }; seg.appendChild(b); });
  draw("mid");
  const v = M.validation.persons_over_100k;
  document.getElementById("val-100k").innerHTML = tr(`Скільки лікарів отримують з NFZ понад 100 тис. зл на місяць (сума всіх договорів)? Модель: <b>${k(v.model.p50)}</b> (P5–P95: ${k(v.model.p5)}–${k(v.model.p95)}). Оцінки, яких модель не використовувала, рахують різне: голова AOTMiT — 2,8–5,6 тис. за сумою договорів і 450–500 у перерахунку на етат (VII.2025); голова НРЛ — 200–250 (X.2024); президент НІЛ — близько 600 (V.2026). Модель відповідає першому визначенню, бо закон теж рахує суму договорів за PESEL. Оцінка AOTMiT походить з того самого масиву, що й калібрувальна частка договорів понад 100 тис., тож це не повністю незалежна перевірка. ${tagE}`, `How many physicians get more than 100,000 zł a month from the NFZ (sum of all contracts)? Model: <b>${k(v.model.p50)}</b> (P5–P95: ${k(v.model.p5)}–${k(v.model.p95)}). Estimates the model did not use count different things: head of AOTMiT — 2.8–5.6k by sum of contracts and 450–500 per full-time equivalent (VII.2025); head of the NRL — 200–250 (X.2024); NIL president — about 600 (V.2026). The model matches the first definition, because the law also counts the sum of contracts by PESEL. The AOTMiT estimate comes from the same dataset as the calibration share of contracts above 100k, so this is not a fully independent check. ${tagE}`, `Ilu lekarzy dostaje z NFZ ponad 100 tys. zł miesięcznie (suma wszystkich umów)? Model: <b>${k(v.model.p50)}</b> (P5–P95: ${k(v.model.p5)}–${k(v.model.p95)}). Szacunki, których model nie używał, liczą co innego: prezes AOTMiT — 2,8–5,6 tys. według sumy umów i 450–500 w przeliczeniu na etat (VII.2025); prezes NRL — 200–250 (X.2024); prezes NIL — około 600 (V.2026). Model odpowiada pierwszej definicji, bo ustawa też liczy sumę umów po PESEL. Szacunek AOTMiT pochodzi z tego samego zbioru co kalibracyjny udział umów powyżej 100 tys., więc to nie jest w pełni niezależne sprawdzenie. ${tagE}`);
})();

/* ---------- 04 reactions ---------- */
(function(){
  const R = D.react, labs = [["absorb",tr("прийняти, скоротити лише надлишок","accept, cut only the excess","zaakceptować, skrócić tylko nadwyżkę"),cssv("--s1")],["realloc",tr("частину годин — у приватне","move some hours to private","część godzin do prywatnego"),cssv("--s2")],["exit_nfz",tr("частково вийти з NFZ","partly leave the NFZ","częściowo wyjść z NFZ"),cssv("--s3")],["exit_prof",tr("піти з професії","leave the profession","odejść z zawodu"),cssv("--s8")]];
  const w = W("react"), rowH = 50, m = {l: 0, r: 10}, h = R.length*rowH + 44;
  const svg = d3.select("#react").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([0,1]).range([m.l, w-m.r]);
  R.forEach((r, i) => {
    let acc = 0; const y = 22 + i*rowH;
    svg.append("text").attr("x", 0).attr("y", y-6).attr("font-size", 12).attr("fill", cssv("--ink")).text(r.label);
    labs.forEach(([id, lab, col]) => { const v = r[id], x0 = x(acc), x1 = x(acc+v); acc += v;
      svg.append("rect").attr("x", x0+1).attr("width", Math.max(0, x1-x0-2)).attr("y", y).attr("height", 24).attr("rx", 3).attr("fill", col)
        .on("mousemove", e => showTip(e, `${r.label}<br>${lab}: ${pct(v,0)}`)).on("mouseleave", hideTip);
      if (x1-x0 > 34) svg.append("text").attr("x", (x0+x1)/2).attr("y", y+16).attr("text-anchor","middle").attr("font-size",11).attr("fill","#fff").attr("pointer-events","none").text(pct(v,0));
    });
  });
  const lg = svg.append("g").attr("transform", `translate(0,${h-18})`); let lx = 0;
  labs.forEach(([id, lab, col]) => { const g = lg.append("g").attr("transform", `translate(${lx},0)`); g.append("rect").attr("width",10).attr("height",10).attr("rx",2).attr("fill",col); const t = g.append("text").attr("x",14).attr("y",9).attr("font-size",11).text(lab); lx += 24 + lab.length*5.6; if (lx > w-120) { lx = 0; } });
  if (w < 700) svg.attr("height", h+30), lg.selectAll("g").each(function(d,i){ d3.select(this).attr("transform", `translate(${(i%2)*(w/2)},${Math.floor(i/2)*16})`); });
})();

/* ---------- 05 specialties ---------- */
const SP = M.spec.filter(s => s.n > 300);
(function(){
  const w = W("spec-sc"), h = Math.min(460, w*0.72), m = {l:44, r:16, t:16, b:40};
  const svg = d3.select("#spec-sc").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([0, d3.max(SP, s => s.exposed.p50)*1.12]).range([m.l, w-m.r]);
  const y = d3.scaleLinear().domain([0, 1]).range([h-m.b, m.t]);
  const r = d3.scaleSqrt().domain([0, d3.max(SP, s => s.n)]).range([3, w < 500 ? 16 : 24]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-m.b})`).call(d3.axisBottom(x).ticks(5).tickFormat(v => pct(v,0)));
  svg.append("g").attr("class","ax").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5));
  svg.append("text").attr("x", w-m.r).attr("y", h-6).attr("text-anchor","end").attr("font-size",11).text(tr("частка лікарів, яких зачепить закон →","share of physicians hit by the law →","udział lekarzy objętych ustawą →"));
  svg.append("text").attr("x", m.l+4).attr("y", m.t+4).attr("font-size",11).text(tr("↑ легкість піти в приватне","↑ ease of moving to private","↑ łatwość przejścia do prywatnego"));
  const top = new Set(SP.slice().sort((a,b)=>b.exposed.p50 - a.exposed.p50).slice(0,6).map(s=>s.name));
  SP.slice().sort((a,b)=>b.n-a.n).forEach(s => {
    svg.append("circle").attr("cx", x(s.exposed.p50)).attr("cy", y(s.priv)).attr("r", r(s.n)).attr("fill", s.shortage ? cssv("--s2") : cssv("--s1")).attr("fill-opacity", .78).attr("stroke", cssv("--surface")).attr("stroke-width", 2)
      .on("mousemove", e => showTip(e, `<b>${s.name}</b><br>${tr("лікарів","physicians","lekarzy")}: ${k(s.n)}<br>${tr("зачеплено","affected","objętych")}: ${pct(s.exposed.p50,0)} (${pct(s.exposed.p5,0)}–${pct(s.exposed.p95,0)})<br>${tr("через години","via hours","przez godziny")}: ${pct(s.hours,0)} · ${tr("через гроші","via pay","przez pieniądze")}: ${pct(s.pay,0)}<br>${tr("втрата годин 2028","hours lost 2028","utrata godzin 2028")}: ${pct(s.loss.p50)}`)).on("mouseleave", hideTip);
  });
  // labels for every bubble: greedy placement around the bubble, leader line when pushed away, never over another bubble or label
  const LB = [], CIR = SP.map(s => ({x: x(s.exposed.p50), y: y(s.priv), r: r(s.n)}));
  const hitC = (b, c) => { const nx = Math.max(b.x0, Math.min(c.x, b.x1)), ny = Math.max(b.y0, Math.min(c.y, b.y1)); return (nx - c.x) ** 2 + (ny - c.y) ** 2 < (c.r + 1) ** 2; };
  const hitB = (a, b) => a.x0 < b.x1 + 2 && b.x0 < a.x1 + 2 && a.y0 < b.y1 + 1 && b.y0 < a.y1 + 1;
  const fs = w < 500 ? 10.5 : 11;
  SP.slice().sort((a, b) => b.n - a.n).forEach(s => {
    const c = {x: x(s.exposed.p50), y: y(s.priv), r: r(s.n)}, lw = tw(s.name, fs), lh = 13;
    let best = null;
    for (const d of [4, 14, 26, 40, 56, 74]) {
      for (const a of [0, 180, -30, 30, 210, 150, -90, 90, -60, 60, 240, 120]) {
        const t = a * Math.PI / 180, ax = c.x + Math.cos(t) * (c.r + d), ay = c.y - Math.sin(t) * (c.r + d);
        const cx = Math.cos(t) > .3 ? ax + lw / 2 : Math.cos(t) < -.3 ? ax - lw / 2 : ax, cy = Math.sin(t) > .3 ? ay - lh / 2 : Math.sin(t) < -.3 ? ay + lh / 2 : ay;
        const b = {x0: cx - lw / 2, x1: cx + lw / 2, y0: cy - lh / 2, y1: cy + lh / 2};
        if (b.x0 < m.l + 2 || b.x1 > w - 2 || b.y0 < m.t + 14 || b.y1 > h - m.b - 2) continue;
        if (CIR.some(o => hitC(b, o)) || LB.some(o => hitB(b, o))) continue;
        best = {b, d, ax, ay}; break;
      }
      if (best) break;
    }
    if (!best) return;
    LB.push(best.b);
    const cx = (best.b.x0 + best.b.x1) / 2, cy = (best.b.y0 + best.b.y1) / 2;
    if (best.d > 4) { const t = Math.atan2(cy - c.y, cx - c.x); svg.append("line").attr("x1", c.x + Math.cos(t) * (c.r + 1)).attr("y1", c.y + Math.sin(t) * (c.r + 1))
      .attr("x2", Math.max(best.b.x0, Math.min(c.x, best.b.x1))).attr("y2", Math.max(best.b.y0, Math.min(c.y, best.b.y1))).attr("stroke", cssv("--ink3")).attr("stroke-width", .8).attr("pointer-events", "none"); }
    svg.append("text").attr("x", cx).attr("y", cy + 4).attr("text-anchor", "middle").attr("font-size", fs).attr("fill", cssv("--ink")).attr("pointer-events", "none")
      .attr("font-weight", top.has(s.name) ? 600 : 400).text(s.name);
  });
  const lg = svg.append("g").attr("transform", `translate(${m.l+8},${h-m.b-36})`);
  [[tr("дефіцитні спеціальності","shortage specialties","specjalności deficytowe"), cssv("--s2")], [tr("інші","other","inne"), cssv("--s1")]].forEach(([t,c],i) => { lg.append("circle").attr("cx",5).attr("cy",i*16).attr("r",5).attr("fill",c); lg.append("text").attr("x",14).attr("y",i*16+4).attr("font-size",11).text(t); });
})();
(function(){
  const rows = SP.slice().sort((a,b)=>b.loss.p50-a.loss.p50), w = W("spec-bars"), rowH = 24, m = {l: LM(rows.map(r=>r.name+" *"), W("spec-bars"), 12, .5), r: 56}, h = rows.length*rowH + 30;
  const svg = d3.select("#spec-bars").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([0, d3.max(rows, r => r.loss.p95)]).nice().range([m.l, w-m.r]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-22})`).call(d3.axisBottom(x).ticks(5).tickFormat(v => pct(v,0)));
  rows.forEach((s, i) => { const y = 6 + i*rowH;
    svg.append("text").attr("x", m.l-8).attr("y", y+12).attr("text-anchor","end").attr("font-size", 12).text(fit((s.agents && s.agents < 400 ? "⚠ " : "") + s.name + (s.exempt ? " *" : ""), m.l-10));
    svg.append("line").attr("x1", x(s.loss.p5)).attr("x2", x(s.loss.p95)).attr("y1", y+8).attr("y2", y+8).attr("stroke", cssv("--q2")).attr("stroke-width", 6).attr("stroke-linecap","round");
    svg.append("circle").attr("cx", x(s.loss.p50)).attr("cy", y+8).attr("r", 5).attr("fill", cssv("--q6")).attr("stroke", cssv("--surface")).attr("stroke-width", 2)
      .on("mousemove", e => showTip(e, `<b>${s.name}</b><br>${tr("медіана","median","mediana")} ${pct(s.loss.p50)}<br>P5–P95: ${pct(s.loss.p5)}–${pct(s.loss.p95)}${s.agents ? `<br>${tr("агентів на прогін","agents per run","agentów na przebieg")}: ${fmt(s.agents)}` : ""}`)).on("mouseleave", hideTip);
    svg.append("text").attr("x", x(s.loss.p95)+8).attr("y", y+12).attr("font-size", 11).attr("fill", cssv("--ink3")).text(pct(s.loss.p50));
  });
  d3.select("#spec-bars").append("div").attr("class","ml-cap").html(tr("* звільнені від правила ¼ етату, але не від лімітів годин і грошей. Спеціальність призначена за першим званням; у CRL лікар може мати кілька. ", "* exempt from the ¼-FTE rule but not from the hours and pay limits. Specialty is assigned by the first title; in the CRL a physician may have several. ", "* zwolnione z zasady ¼ etatu, ale nie z limitów godzin i pieniędzy. Specjalność przypisano według pierwszego tytułu; w CRL lekarz może mieć kilka. ") + tr("⚠ менше 400 синтетичних лікарів на прогін: у межах цих спеціальностей помітна частина розкиду — шум вибірки, місце в рейтингу ненадійне. ", "⚠ fewer than 400 synthetic physicians per run: a visible part of the spread in these specialties is sampling noise, the rank is unreliable. ", "⚠ mniej niż 400 syntetycznych lekarzy na przebieg: widoczna część rozrzutu w tych specjalnościach to szum próby, miejsce w rankingu jest niepewne. ") + tagA);
})();

/* ---------- 04 workarounds waterfall ---------- */
(function(){
  if (!S.n_exposed_nominal) return;
  const rows = [
    [S.n_exposed_nominal, tr("за буквою закону","by the letter of the law","według litery ustawy"), "full"],
    [S.n_avoid_allowance, tr("− надбавки й посади","− allowances and posts","− dodatki i stanowiska"), "minus", S.n_exposed.p50],
    [S.n_exposed, tr("зачеплені після надбавок","affected after allowances","objęci po dodatkach"), "full"],
    [S.n_noncompliant_2028, tr("− не змінюють договорів (2028)","− keep contracts unchanged (2028)","− nie zmieniają umów (2028)"), "minus", S.n_exposed.p50 - S.n_noncompliant_2028.p50],
    [S.n_changing_2028, tr("реально змінюють роботу","actually change their work","realnie zmieniają pracę"), "full"],
  ];
  const w = W("bypass"), nar = w < 500, rowH = nar ? 46 : 34, lm = nar ? 0 : Math.min(230, w * .42), h = rows.length * rowH + 8, by = nar ? 14 : 0;
  const x = d3.scaleLinear().domain([0, S.n_exposed_nominal.p50 * 1.05]).range([lm, w - 60]);
  const svg = d3.select("#bypass").append("svg").attr("width", w).attr("height", h);
  rows.forEach(([q, lab, kind, start], i) => {
    const y = i * rowH + 4 + by, x0 = kind === "minus" ? x(start) : x(0), x1 = kind === "minus" ? x(start + q.p50) : x(q.p50);
    if (nar) svg.append("text").attr("x", 0).attr("y", y - 4).attr("font-size", 12).text(lab);
    else svg.append("text").attr("x", lm - 8).attr("y", y + 17).attr("text-anchor","end").attr("font-size", 12).text(lab);
    svg.append("rect").attr("x", x0).attr("y", y + 4).attr("width", Math.max(2, x1 - x0)).attr("height", nar ? 18 : rowH - 12).attr("rx", 3)
      .attr("fill", kind === "minus" ? cssv("--q3") : cssv("--q6"))
      .on("mousemove", e => showTip(e, `<b>${lab}</b><br>${k(q.p50)} (P5–P95: ${k(q.p5)} – ${k(q.p95)})`)).on("mouseleave", hideTip);
    svg.append("text").attr("x", x1 + 6).attr("y", y + (nar ? 18 : 17)).attr("font-size", 12).attr("font-weight", 600).text(k(q.p50));
  });
})();

/* ---------- 06·1 patients ---------- */
(function(){
  if (!S.wait_added_months_2028) return;
  const T = [
    [S.wait_added_months_2028, tr("приросту відставання до кінця 2028, у місяцях роботи (експеримент)", "backlog growth by the end of 2028, in months of work (experiment)", "przyrostu zaległości do końca 2028, w miesiącach pracy (eksperyment)"), UF.mo, tagE],
    [S.onco_delay_weeks, tr("розтягнення 7-тижневої діагностичної норми DiLO (арифметика, не виміряний час)", "stretch of the 7-week DiLO diagnostic limit (arithmetic, not measured time)", "wydłużenia 7-tygodniowego terminu diagnostyki DiLO (arytmetyka, nie zmierzony czas)"), UF.wk, tagE],
  ];
  document.getElementById("pat-tiles").innerHTML = T.map(([q, lab, f, tag]) =>
    `<div class="ml-tile"><div class="big">${f(q.p50)}</div><div class="rng">P5–P95: ${f(q.p5)} – ${f(q.p95)}</div><div class="lab">${lab} ${tag}</div></div>`).join("");
})();

/* ---------- 06 map ---------- */
(function(){
  if (!D.geo) return;
  const byName = Object.fromEntries(M.voiv.map(v => [v.name, v]));
  const MET = [
    ["loss", tr("Втрата годин NFZ, 2028","NFZ hours lost, 2028","Utrata godzin NFZ, 2028"), v => v.loss.p50, v => pct(v,1)],
    ["dens", tr("Мешканців на лікаря","Residents per physician","Mieszkańców na lekarza"), v => v.pop_per_doc, v => fmt(v)],
    ["wait", tr("Приріст відставання, тижнів роботи","Backlog growth, weeks of work","Przyrost zaległości, tygodnie pracy"), v => v.wait.p50 * 52 / 12, v => v.toLocaleString(LOC,{maximumFractionDigits:1, minimumFractionDigits:1})],
  ];
  const FLAT = M.voiv_flat ? Object.fromEntries(M.voiv_flat.map(v => [v.name, v.loss])) : null;
  if (FLAT) MET.splice(1, 0, ["flat", tr("Без регіонального припущення","Without the regional assumption","Bez założenia regionalnego"), v => FLAT[v.name].p50, v => pct(v,1)]);
  const CAP = {
    loss: tr("Частка лікарських годин NFZ, що зникає у 2028 після заміни, медіана прогонів. Градієнт частково закладений припущенням «дефіцит лікарів → більше годин» (див. нижче).", "Share of physicians' NFZ hours lost in 2028 after replacement, median of runs. The gradient is partly built in by the assumption \"physician shortage → more hours\" (see below).", "Udział godzin lekarskich NFZ traconych w 2028 po zastępstwach, mediana przebiegów. Gradient jest częściowo wbudowany założeniem „niedobór lekarzy → więcej godzin” (zob. niżej)."),
    flat: tr("Ті самі прогони з параметром «дефіцит лікарів → більше годин» = 0. Різниця, що лишається, — переважно шум вибірки в малих воєводствах.", "The same runs with the parameter \"physician shortage → more hours\" = 0. The remaining differences are mostly sampling noise in small voivodeships.", "Te same przebiegi z parametrem „niedobór lekarzy → więcej godzin” = 0. Różnice, które zostają, to głównie szum próby w małych województwach."),
    dens: tr("Дані, а не модель: населення GUS 2025 на одного практикуючого лікаря CRL (воєводство — за місцем прописки лікаря).", "Data, not model: GUS 2025 population per practising physician in the CRL (voivodeship = the physician's registered residence).", "Dane, nie model: ludność GUS 2025 na jednego lekarza wykonującego zawód w CRL (województwo wg miejsca zameldowania lekarza)."),
    wait: tr("На скільки тижнів роботи виросте відставання до кінця 2028, якщо початковий потік дорівнював виконанню й нічого не перебалансувати: втрата годин у воєводстві мінус пацієнти, що йдуть у приватне. Це не середній час очікування пацієнта (див. розділ 06·1).", "By how many weeks of work the backlog grows by the end of 2028 if initial inflow equalled output and nothing rebalances: hours lost in the voivodeship minus patients who go private. This is not a patient's average waiting time (see section 06·1).", "O ile tygodni pracy wzrośnie zaległość do końca 2028, jeśli początkowy napływ równał się wykonaniu i nic się nie zrównoważy: utrata godzin w województwie minus pacjenci idący prywatnie. To nie jest średni czas oczekiwania pacjenta (zob. rozdział 06·1)."),
    fte: tr("Що відчує пацієнт: втрата годин, помножена на кількість лікарів на мешканця. Там, де лікарів і так мало, ту саму частку втрати розподілено на менше лікарів, тож цей показник майже однаковий по всій країні; шкала тут від нуля, щоб не роздувати різницю в кілька відсотків. Рахуємо, ніби кожен лікар дає однакову кількість годин NFZ.", "What a patient feels: the share of hours lost times physicians per resident. Where physicians are already scarce, the same share is spread over fewer physicians, so this measure is almost the same across the country; the scale starts at zero here so as not to inflate a difference of a few percent. We assume every physician provides the same NFZ hours.", "Co odczuje pacjent: udział utraconych godzin razy liczba lekarzy na mieszkańca. Tam, gdzie lekarzy i tak jest mało, ten sam udział rozkłada się na mniej lekarzy, więc ten wskaźnik jest prawie taki sam w całym kraju; skala zaczyna się tu od zera, by nie wyolbrzymiać różnicy kilku procent. Zakładamy, że każdy lekarz daje tyle samo godzin NFZ."),
  };
  const seg = document.getElementById("seg-map"), host = d3.select("#map");
  const draw = key => {
    const [, lab, val, f] = MET.find(m => m[0] === key);
    host.selectAll("*").remove();
    const w = W("map"), h = Math.round(w * (w < 500 ? 0.95 : 0.78));
    const proj = d3.geoIdentity().reflectY(true).fitExtent([[4, 4], [w - 4, h - 4]], D.geo);
    const path = d3.geoPath(proj);
    const vals = M.voiv.map(val), col = d3.scaleQuantize().domain(d3.extent(vals)).range(["--q2","--q3","--q4","--q5","--q6","--q7"].map(cssv));
    const svg = host.append("svg").attr("width", w).attr("height", h).attr("role", "img").attr("aria-label", lab);
    D.geo.features.forEach(ft => { const v = byName[ft.properties.name]; if (!v) return;
      svg.append("path").attr("d", path(ft)).attr("fill", col(val(v))).attr("stroke", cssv("--surface") || "#fff").attr("stroke-width", 1.5)
        .on("mousemove", e => showTip(e, `<b>${v.name}</b><br>${MET[0][1]}: ${pct(v.loss.p50)} (P5–P95: ${pct(v.loss.p5)}–${pct(v.loss.p95)})<br>${MET[1][1]}: ${fmt(v.pop_per_doc)}<br>${MET[2][1]}: ${MET[2][3](MET[2][2](v))}`)).on("mouseleave", hideTip);
    });
    D.geo.features.forEach(ft => { const v = byName[ft.properties.name]; if (!v) return; const [cx, cy] = path.centroid(ft);
      const t = svg.append("text").attr("x", cx).attr("y", cy).attr("text-anchor","middle").attr("font-size", w < 500 ? 10 : 12).attr("font-weight", 600).attr("pointer-events","none");
      if (w >= 500) t.append("tspan").attr("x", cx).attr("dy", "-0.2em").attr("font-weight", 400).attr("font-size", 10.5).text(v.name);
      t.append("tspan").attr("x", cx).attr("dy", w >= 500 ? "1.2em" : "0.35em").text(f(val(v)));
      t.style("fill", col.range().indexOf(col(val(v))) >= 4 ? "#fff" : cssv("--ink"));
    });
    const [lo, hi] = d3.extent(vals), th = col.thresholds();
    document.getElementById("map-leg").innerHTML = `<span>${lab}</span>` + col.range().map((c, i) => `<span class="sw" style="background:${c}"></span>`).join("") + `<span class="rng">${f(lo)} – ${f(hi)}</span>`;
    document.getElementById("map-cap").innerHTML = CAP[key] + " " + (key === "dens" ? tagF : tagE);
  };
  MET.forEach(([key, lab]) => { const b = document.createElement("button"); b.textContent = lab; b.setAttribute("aria-pressed", key === "loss"); b.onclick = () => { seg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(key); }; seg.appendChild(b); });
  draw("loss");
})();

/* ---------- 06 regions ---------- */
const VV = M.voiv.slice().sort((a,b)=>b.loss.p50-a.loss.p50);
function dotRange(el, rows, val, lab, fmtv, col){
  const w = W(el), rowH = 22, m = {l: LM(rows.map(lab), W(el)), r: 46}, h = rows.length*rowH + 28;
  const svg = d3.select("#"+el).append("svg").attr("width", w).attr("height", h);
  const mx = d3.max(rows, r => (val(r).p95 ?? val(r)));
  const x = d3.scaleLinear().domain([0, mx]).nice().range([m.l, w-m.r]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-22})`).call(d3.axisBottom(x).ticks(4).tickFormat(fmtv));
  rows.forEach((r, i) => { const y = 6 + i*rowH, v = val(r);
    svg.append("text").attr("x", m.l-8).attr("y", y+11).attr("text-anchor","end").attr("font-size", 12).text(lab(r));
    if (v.p5 !== undefined) svg.append("line").attr("x1", x(v.p5)).attr("x2", x(v.p95)).attr("y1", y+7).attr("y2", y+7).attr("stroke", cssv("--q2")).attr("stroke-width", 6).attr("stroke-linecap","round");
    const c = v.p50 ?? v;
    if (v.p5 === undefined) svg.append("rect").attr("x", m.l).attr("y", y+1).attr("width", x(c)-m.l).attr("height", 12).attr("rx", 3).attr("fill", col);
    else svg.append("circle").attr("cx", x(c)).attr("cy", y+7).attr("r", 5).attr("fill", col).attr("stroke", cssv("--surface")).attr("stroke-width", 2);
    svg.append("text").attr("x", x(v.p95 ?? c)+6).attr("y", y+11).attr("font-size", 11).attr("fill", cssv("--ink3")).text(fmtv(c));
    svg.append("rect").attr("x",0).attr("y",y-2).attr("width",w).attr("height",rowH).attr("fill","transparent")
      .on("mousemove", e => showTip(e, `<b>${lab(r)}</b><br>${fmtv(c)}${v.p5!==undefined?`<br>P5–P95: ${fmtv(v.p5)}–${fmtv(v.p95)}`:""}`)).on("mouseleave", hideTip);
  });
}
dotRange("voiv", VV, r => r.loss, r => r.name, v => pct(v), cssv("--q6"));
dotRange("voiv-dens", VV, r => r.pop_per_doc, r => r.name, v => fmt(v), cssv("--q4"));

/* ---------- 07 money ---------- */
(function(){
  const items = [
    [tr("Лікарі: дохід з NFZ","Physicians: NFZ income","Lekarze: dochód z NFZ"), S.doctor_nfz_income_mln],
    [tr("Лікарі: новий дохід у приватному (те, що оплатять пацієнти)","Physicians: new private income (what patients pay for)","Lekarze: nowy dochód prywatny (to, co opłacą pacjenci)"), S.doctor_private_income_mln],
    ...(D.pm && D.pm.market ? [[tr("Пацієнти: власні витрати на приватні візити","Patients: out-of-pocket spending on private visits","Pacjenci: wydatki z własnej kieszeni na prywatne wizyty"), (q => ({p5: -q.p95, p50: -q.p50, p95: -q.p5}))(D.pm.market["2028"].new_private_mln)]] : []),
    [tr("Заклади або NFZ: менше виплат лікарям (із заміною)","Providers or NFZ: less paid to physicians (with replacement)","Placówki lub NFZ: mniej wypłat lekarzom (z zastępstwami)"), S.provider_cost_mln_2028],
  ];
  const w = W("money"), rowH = 54, m = {l: LM(items.map(i=>i[0]), W("money"), 12, .45), r: 20}, h = items.length*rowH + 30;
  const svg = d3.select("#money").append("svg").attr("width", w).attr("height", h);
  const ext = d3.extent(items.flatMap(([,q]) => [q.p5, q.p95, 0]));
  const x = d3.scaleLinear().domain(ext).nice().range([m.l, w-m.r]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-22})`).call(d3.axisBottom(x).ticks(5).tickFormat(v => fmt(v)));
  svg.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", 0).attr("y2", h-22).attr("stroke", cssv("--ink3"));
  items.forEach(([lab, q], i) => { const y = 10 + i*rowH;
    svg.append("text").attr("x", 0).attr("y", y+14).attr("font-size", 12).text(lab);
    svg.append("rect").attr("x", Math.min(x(0), x(q.p50))).attr("width", Math.abs(x(q.p50)-x(0))).attr("y", y).attr("height", 20).attr("rx", 3).attr("fill", q.p50 < 0 ? cssv("--s8") : cssv("--s6"));
    svg.append("line").attr("x1", x(q.p5)).attr("x2", x(q.p95)).attr("y1", y+28).attr("y2", y+28).attr("stroke", cssv("--ink3")).attr("stroke-width", 1.5);
    svg.append("text").attr("x", 0).attr("y", y+32).attr("font-size", 11).attr("fill", cssv("--ink3")).text(`${UF.mln(q.p50)} (${fmt(q.p5)}…${fmt(q.p95)})`);
    svg.append("rect").attr("x",0).attr("y",y-4).attr("width",w).attr("height",rowH-6).attr("fill","transparent").on("mousemove", e => showTip(e, `${lab}<br>${tr("медіана","median","mediana")} ${UF.mln(q.p50)}${tr("/рік","/year","/rok")}<br>P5–P95: ${fmt(q.p5)}…${fmt(q.p95)}`)).on("mouseleave", hideTip);
  });
  d3.select("#money").append("div").attr("class","ml-cap").html(tr(`Для масштабу: проєкт плану NFZ на 2027 — близько 237 млрд зл доходів. Від'ємне у закладів означає, що вони платять лікарям менше, навіть з урахуванням заміни. Але невиконані послуги не є «економією»: попит лишається і переходить у черги або в приватні кишені пацієнтів. ${tagE}`, `For scale: the draft NFZ plan for 2027 has about 237 bn zł of revenue. A negative value for providers means they pay physicians less, even with replacement. But services not delivered are not "savings": demand remains and moves into queues or patients' own pockets. ${tagE}`, `Dla skali: projekt planu NFZ na 2027 to około 237 mld zł przychodów. Wartość ujemna u placówek oznacza, że płacą lekarzom mniej, nawet z uwzględnieniem zastępstw. Ale niewykonane świadczenia to nie „oszczędność”: popyt zostaje i przechodzi w kolejki lub do prywatnych kieszeni pacjentów. ${tagE}`));
})();

/* ---------- 07 loss components ---------- */
(function(){
  if (!S.loss_rate_mln || !document.getElementById("money-comp")) return;
  const items = [
    [tr("Нижча ставка за ту саму роботу","Lower rate for the same work","Niższa stawka za tę samą pracę"), S.loss_rate_mln],
    [tr("Години понад 2 етати","Hours above 2 FTE","Godziny ponad 2 etaty"), S.loss_cap_mln],
    [tr("Години, перенесені в приватне","Hours moved to private","Godziny przeniesione do prywatnego"), S.loss_private_mln],
    [tr("Години, що зникли (вихід із NFZ, з професії)","Hours that vanished (leaving NFZ, the profession)","Godziny, które zniknęły (wyjście z NFZ, z zawodu)"), S.loss_vanished_mln],
    [tr("Правило ¼ етату","¼-FTE rule","Zasada ¼ etatu"), S.loss_quarter_mln],
  ];
  const w = W("money-comp"), nar = w < 500, rowH = nar ? 40 : 30, lm = nar ? 0 : Math.min(LM(items.map(i=>i[0]), w, 12, .5), w*.5), h = items.length*rowH + 26;
  const x = d3.scaleLinear().domain([d3.min(items, i => i[1].p5), 0]).nice().range([lm, w-60]);
  const svg = d3.select("#money-comp").append("svg").attr("width", w).attr("height", h);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-20})`).call(d3.axisBottom(x).ticks(4).tickFormat(v => fmt(v)));
  items.forEach(([lab, q], i) => { let y = 4 + i*rowH;
    if (nar) svg.append("text").attr("x", 0).attr("y", y+10).attr("font-size", 11.5).text(fit(lab, w-4));
    else svg.append("text").attr("x", lm-8).attr("y", y+14).attr("text-anchor","end").attr("font-size", 12).text(fit(lab, lm-10));
    if (nar) y += 13;
    svg.append("rect").attr("x", x(q.p50)).attr("width", Math.max(1, x(0)-x(q.p50))).attr("y", y+3).attr("height", 16).attr("rx", 3).attr("fill", i === 0 ? cssv("--s1") : cssv("--s8"));
    svg.append("text").attr("x", x(0)+6).attr("y", y+15).attr("font-size", 11).attr("fill", cssv("--ink3")).text(fmt(q.p50));
    svg.append("rect").attr("x",0).attr("y",y).attr("width",w).attr("height",rowH).attr("fill","transparent").on("mousemove", e => showTip(e, `${lab}<br>${tr("медіана","median","mediana")} ${UF.mln(q.p50)}<br>P5–P95: ${fmt(q.p5)}…${fmt(q.p95)}`)).on("mouseleave", hideTip);
  });
})();

/* ---------- 07·1 private chains ---------- */
(function(){
  const PM = D.pm; if (!PM || !document.getElementById("pm-chart")) return;
  const bn = v => { const x = (v/1000).toLocaleString(LOC,{maximumFractionDigits:1, minimumFractionDigits:1}); return LANG === "en" ? "PLN " + x + " bn" : x + tr(" млрд зл"," bn zł"," mld zł"); };
  const mk = PM.market["2028"];
  document.getElementById("pm-m").textContent = bn(mk.new_private_mln.p50);
  document.getElementById("pm-mr").textContent = `${bn(mk.new_private_mln.p5)} – ${bn(mk.new_private_mln.p95)}`;
  document.getElementById("pm-ms").textContent = pct(mk.share_of_market.p50, 0);
  document.getElementById("pm-bind").textContent = pct(PM.demand_binds_share, 0);
  const PT = PM.players, P = PT.filter(r => r.in_forecast !== false), mln = v => LANG === "en" ? "PLN " + fmt(v) + "m" : fmt(v) + tr(" млн зл"," m zł"," mln zł");
  const NOTE = {pzu: tr("включно зі страхуванням і абонементами — частка ринку завищена", "includes insurance and subscriptions, so the market share is overstated", "łącznie z ubezpieczeniami i abonamentami — udział w rynku zawyżony"),
    medicover: tr("виручка однієї компанії (KRS), маржа — усієї групи разом з іншими країнами", "revenue of one company (KRS); margin of the whole group including other countries", "przychody jednej spółki (KRS); marża całej grupy, z innymi krajami"),
    diagnostyka: tr("лабораторії: годин лікарів не продають, тому в прогнозі прибутку їх немає", "laboratories: they do not sell physicians' hours, so they are not in the profit forecast", "laboratoria: nie sprzedają godzin lekarzy, więc nie ma ich w prognozie zysku")};
  const SUP = {}; let ns = 0; PT.forEach(r => { if (NOTE[r.id]) SUP[r.id] = ++ns; });
  const mg = r => r.op_margin != null ? pct(r.op_margin) : r.net_margin != null ? pct(r.net_margin) + tr(" (чиста)"," (net)"," (netto)") : "—";
  document.getElementById("pm-tbl").innerHTML = `<thead><tr><th>${tr("Мережа","Chain","Sieć")}</th><th class="n">${tr("Виручка 2025","Revenue 2025","Przychody 2025")}</th><th class="n">${tr("Зростання","Growth","Wzrost")}</th><th class="n">${tr("Договори NFZ 2025","NFZ contracts 2025","Umowy NFZ 2025")}</th><th class="n">${tr("Частка NFZ","NFZ share","Udział NFZ")}</th><th class="n">${tr("Маржа","Margin","Marża")}</th><th>${tr("Джерело","Source","Źródło")}</th></tr></thead><tbody>${PT.map(r=>`<tr><td>${r.name}${SUP[r.id] ? `<sup title="${NOTE[r.id]}">${SUP[r.id]}</sup>` : ""}</td><td class="n">${mln(r.revenue_mln)}</td><td class="n">${r.growth!=null?"+"+pct(r.growth,0):"—"}</td><td class="n">≥ ${mln(r.nfz_mln)}</td><td class="n">${pct(r.nfz_share)}</td><td class="n">${mg(r)}</td><td><a href="${r.url}" target="_blank" rel="noopener">${tr("звіт","report","raport")}</a></td></tr>`).join("")}</tbody>`;
  document.getElementById("pm-tbl").insertAdjacentHTML("afterend", `<div class="ml-cap">${PT.filter(r => SUP[r.id]).map(r => `<sup>${SUP[r.id]}</sup> ${r.name}: ${NOTE[r.id]}.`).join(" ")}</div>`);
  let met = "d_profit", beh = "all";
  const METS = [["d_profit", tr("Прибуток","Profit","Zysk")], ["net_rev", tr("Виручка","Revenue","Przychody")], ["profit_pct", tr("% до прибутку 2025","% of 2025 profit","% zysku 2025")]];
  const BEHS = [["all", tr("Усі прогони","All runs","Wszystkie przebiegi")], ["A","A"], ["B","B"], ["C","C"]];
  function seg(id, items, get, set){ const h = document.getElementById(id); h.innerHTML = "";
    items.forEach(([k, lab]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = lab; b.setAttribute("aria-pressed", k === get());
      if (k !== "all" && D.behLabels[k]) b.title = D.behLabels[k];
      b.onclick = () => { set(k); h.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); }; h.appendChild(b); }); }
  seg("pm-met", METS, () => met, v => { met = v; }); seg("pm-beh", BEHS, () => beh, v => { beh = v; });
  const base = r => r.revenue_mln * (r.margin_used || 0.055);
  function q(r){ const y = r.years["2028"];
    if (met === "profit_pct") { const s = beh === "all" ? y.d_profit : y.by_model[beh].d_profit, b = base(r); return {p5: s.p5/b, p50: s.p50/b, p95: s.p95/b}; }
    return beh === "all" ? y[met] : y.by_model[beh][met]; }
  const fv = v => met === "profit_pct" ? pct(v, 0) : fmt(v);
  function draw(){
    const host = d3.select("#pm-chart"); host.selectAll("svg").remove();
    const w = W("pm-chart"), rowH = 48, m = {l: LM(P.map(r=>r.name), w, 12, .3), r: 20}, h = P.length*rowH + 30;
    const svg = host.insert("svg", ":first-child").attr("width", w).attr("height", h);
    const Q = P.map(q), x = d3.scaleLinear().domain(d3.extent(Q.flatMap(v => [v.p5, v.p95, 0]))).nice().range([m.l, w-m.r]);
    svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-22})`).call(d3.axisBottom(x).ticks(5).tickFormat(v => met === "profit_pct" ? pct(v,0) : fmt(v)));
    svg.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", 0).attr("y2", h-22).attr("stroke", cssv("--ink3"));
    P.forEach((r, i) => { const v = Q[i], y = 8 + i*rowH;
      svg.append("text").attr("x", 0).attr("y", y+14).attr("font-size", 12).text(r.name);
      svg.append("rect").attr("x", Math.min(x(0), x(v.p50))).attr("width", Math.max(1, Math.abs(x(v.p50)-x(0)))).attr("y", y).attr("height", 18).attr("rx", 3).attr("fill", v.p50 < 0 ? cssv("--s8") : cssv("--s6"));
      svg.append("line").attr("x1", x(v.p5)).attr("x2", x(v.p95)).attr("y1", y+26).attr("y2", y+26).attr("stroke", cssv("--ink3")).attr("stroke-width", 1.5);
      svg.append("text").attr("x", 0).attr("y", y+31).attr("font-size", 11).attr("fill", cssv("--ink3")).text(`${fv(v.p50)} (${fv(v.p5)}…${fv(v.p95)})`);
      const y2 = r.years["2028"];
      svg.append("rect").attr("x",0).attr("y",y-4).attr("width",w).attr("height",rowH-4).attr("fill","transparent")
        .on("mousemove", e => showTip(e, `<b>${r.name}</b><br>${tr("Нова приватна виручка","New private revenue","Nowe przychody prywatne")}: +${mln(y2.priv_rev.p50)}<br>${tr("Втрачено на NFZ","Lost on NFZ","Utracone w NFZ")}: ${mln(y2.nfz_rev.p50)}<br>${tr("Зміна прибутку","Profit change","Zmiana zysku")}: ${mln(y2.d_profit.p50)} (${pct(y2.profit_pct.p50,0)})<br>${tr("Медіана, 2028","Median, 2028","Mediana, 2028")}`)).on("mouseleave", hideTip);
    });
  }
  draw();
  d3.select("#pm-chart").append("div").attr("class","ml-cap").html(tr(`Наведіть на рядок, щоб побачити, скільки мережа отримує на приватному боці й скільки втрачає на NFZ. У 2027 ефект менший: закон діє лише частину року. ${tagE}`, `Hover over a row to see how much a chain gains on the private side and loses on the NFZ. In 2027 the effect is smaller: the law applies for only part of the year. ${tagE}`, `Najedź na wiersz, aby zobaczyć, ile sieć zyskuje po stronie prywatnej i ile traci w NFZ. W 2027 efekt jest mniejszy: ustawa działa tylko przez część roku. ${tagE}`));
  addEventListener("resize", () => { clearTimeout(window._pmT); window._pmT = setTimeout(draw, 200); });
})();

/* ---------- 08 sensitivity ---------- */
const PL = D.paramLabels;
(function(){
  const pr = Object.entries(M.sensitivity.net_loss_share_2028.prcc).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,9);
  const w = W("tornado"), rowH = 26, m = {l: LM(pr.map(([k])=>PL[k]||k), W("tornado"), 11.5, .55), r: 20}, h = pr.length*rowH + 30;
  const svg = d3.select("#tornado").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([-1,1]).range([m.l, w-m.r]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-22})`).call(d3.axisBottom(x).ticks(5).tickFormat(v => v.toLocaleString(LOC)));
  svg.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", 0).attr("y2", h-22).attr("stroke", cssv("--rule"));
  pr.forEach(([key, v], i) => { const y = 6 + i*rowH;
    svg.append("text").attr("x", m.l-8).attr("y", y+12).attr("text-anchor","end").attr("font-size", 11.5).text(fit(PL[key] || key, m.l-10, 11.5));
    svg.append("rect").attr("x", Math.min(x(0), x(v))).attr("width", Math.abs(x(v)-x(0))).attr("y", y+2).attr("height", 14).attr("rx", 3).attr("fill", v < 0 ? cssv("--s1") : cssv("--s2"))
      .on("mousemove", e => showTip(e, `${PL[key]||key}: ${r2f(v)}<br>${v<0?tr("більше значення → менше втрат","higher value → smaller loss","wyższa wartość → mniejsza strata"):tr("більше значення → більше втрат","higher value → bigger loss","wyższa wartość → większa strata")}`)).on("mouseleave", hideTip);
  });
})();
(function(){
  const so = M.sensitivity.net_loss_share_2028.sobol, rows = so.names.map((n,i)=>[n, so.S1[i], so.ST[i]]).sort((a,b)=>b[2]-a[2]).slice(0,8);
  const lab = Object.assign({}, PL, {population:tr("структура годин і договорів","hours–contracts structure","struktura godzin i umów"), behaviour_model:tr("поведінкова модель","behavioural model","model zachowań"), hours_scope_all:tr("чи рахувати приватні години","whether private hours count","czy liczyć godziny prywatne")});
  const w = W("sobol"), rowH = 26, m = {l: LM(rows.map(([n])=>lab[n]||n), W("sobol"), 11.5, .55), r: 30}, h = rows.length*rowH + 30;
  const svg = d3.select("#sobol").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([0, Math.max(.5, d3.max(rows, r => r[2]))]).range([m.l, w-m.r]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-22})`).call(d3.axisBottom(x).ticks(4).tickFormat(v => pct(v,0)));
  rows.forEach(([n, s1, st], i) => { const y = 6 + i*rowH;
    svg.append("text").attr("x", m.l-8).attr("y", y+12).attr("text-anchor","end").attr("font-size", 11.5).text(fit(lab[n] || n, m.l-10, 11.5));
    svg.append("rect").attr("x", m.l).attr("width", Math.max(0, x(st)-m.l)).attr("y", y+2).attr("height", 14).attr("rx", 3).attr("fill", cssv("--q2"));
    svg.append("rect").attr("x", m.l).attr("width", Math.max(0, x(Math.max(0,s1))-m.l)).attr("y", y+2).attr("height", 14).attr("rx", 3).attr("fill", cssv("--q6"))
      .on("mousemove", e => showTip(e, `${lab[n]||n}<br>${tr("перший порядок","first order","pierwszy rząd")}: ${pct(Math.max(0,s1),0)}<br>${tr("разом із взаємодіями","with interactions","z interakcjami")}: ${pct(st,0)}`)).on("mouseleave", hideTip);
  });
  document.getElementById("sobol-cap").innerHTML = tr(`Темне — внесок параметра самого по собі, світле — разом із взаємодіями. Обраховано на квадратичному емуляторі прогонів (R² = ${r2f(so.r2)}), а не на самій моделі: повний Соболь вимагав би ~20 тис. прогонів. ${tagE}`, `Dark is the parameter's own contribution, light includes interactions. Computed on a quadratic emulator of the runs (R² = ${r2f(so.r2)}), not on the model itself: a full Sobol analysis would need ~20k runs. ${tagE}`, `Ciemne — wkład samego parametru, jasne — razem z interakcjami. Policzone na kwadratowym emulatorze przebiegów (R² = ${r2f(so.r2)}), a nie na samym modelu: pełny Sobol wymagałby ~20 tys. przebiegów. ${tagE}`);
})();
(function(){
  const groups = [["population",tr("Структура","Structure","Struktura"),D.popLabels],["behaviour_model",tr("Поведінка","Behaviour","Zachowanie"),D.behLabels],["hours_scope_all",tr("Приватні години в ліміті","Private hours in cap","Godziny prywatne w limicie"),{"True":tr("рахуються","counted","liczone"),"False":tr("не рахуються","not counted","nieliczone")}]];
  const rows = groups.flatMap(([g, gl, labs]) => Object.entries(M.by[g]).map(([lv, q]) => ({g: gl, lab: labs[lv] || lv, q: q.net_loss_share_2028})));
  const w = W("struct"), rowH = 24, m = {l: LM(rows.map(r=>`${r.g}: ${r.lab}`), W("struct"), 11.5, .6), r: 46}, h = rows.length*rowH + 30;
  const svg = d3.select("#struct").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLinear().domain([0, d3.max(rows, r => r.q.p95)]).nice().range([m.l, w-m.r]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-22})`).call(d3.axisBottom(x).ticks(4).tickFormat(v => pct(v,0)));
  rows.forEach((r, i) => { const y = 6 + i*rowH;
    svg.append("text").attr("x", m.l-8).attr("y", y+12).attr("text-anchor","end").attr("font-size", 11.5).text(fit(`${r.g}: ${r.lab}`, m.l-10, 11.5));
    svg.append("line").attr("x1", x(r.q.p5)).attr("x2", x(r.q.p95)).attr("y1", y+8).attr("y2", y+8).attr("stroke", cssv("--q2")).attr("stroke-width", 6).attr("stroke-linecap","round");
    svg.append("circle").attr("cx", x(r.q.p50)).attr("cy", y+8).attr("r", 5).attr("fill", cssv("--q6")).attr("stroke", cssv("--surface")).attr("stroke-width", 2);
    svg.append("text").attr("x", x(r.q.p95)+6).attr("y", y+12).attr("font-size", 11).attr("fill", cssv("--ink3")).text(pct(r.q.p50));
  });
})();
(function(){
  const c = Object.entries(M.convergence).map(([n,q]) => ({n:+n, ...q})), w = W("conv"), h = 200, m = {l:46, r:12, t:10, b:30};
  const svg = d3.select("#conv").append("svg").attr("width", w).attr("height", h);
  const x = d3.scaleLog().domain([c[0].n, c[c.length-1].n]).range([m.l, w-m.r]);
  const y = d3.scaleLinear().domain([0, d3.max(c, d => d.p95)*1.1]).range([h-m.b, m.t]);
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-m.b})`).call(d3.axisBottom(x).tickValues(c.map(d=>d.n)).tickFormat(d3.format("d")));
  svg.append("g").attr("class","ax").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(v => pct(v,0)));
  svg.append("path").datum(c).attr("d", d3.area().x(d=>x(d.n)).y0(d=>y(d.p5)).y1(d=>y(d.p95))).attr("fill", cssv("--q1"));
  svg.append("path").datum(c).attr("d", d3.line().x(d=>x(d.n)).y(d=>y(d.p50))).attr("fill","none").attr("stroke", cssv("--q6")).attr("stroke-width", 2);
  c.forEach(d => svg.append("circle").attr("cx", x(d.n)).attr("cy", y(d.p50)).attr("r", 4).attr("fill", cssv("--q6")).on("mousemove", e => showTip(e, `${d.n} ${tr("прогонів","runs","przebiegów")}<br>${tr("медіана","median","mediana")} ${pct(d.p50)}<br>P5–P95: ${pct(d.p5)}–${pct(d.p95)}`)).on("mouseleave", hideTip));
  svg.append("text").attr("x", w-m.r).attr("y", h-4).attr("text-anchor","end").attr("font-size",10).attr("fill",cssv("--ink3")).text(tr("прогонів, логарифмічна шкала","runs, log scale","przebiegi, skala logarytmiczna"));
})();

/* ---------- 09 fan + forecast ---------- */
(function(){
  const yrs = [2027, 2028, 2029, 2030].map(y => ({y, ...S["net_loss_share_"+y]}));
  const w = W("fan"), h = 230, m = {l:46, r:60, t:14, b:30};
  const svg = d3.select("#fan").append("svg").attr("width", w).attr("height", h);
  const x = d3.scalePoint().domain(yrs.map(d=>d.y)).range([m.l+20, w-m.r]);
  const y = d3.scaleLinear().domain([0, d3.max(yrs, d=>d.p95)*1.1]).nice().range([h-m.b, m.t]);
  svg.append("g").attr("class","grid").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickSize(-(w-m.l-m.r)).tickFormat("")).select(".domain").remove();
  svg.append("g").attr("class","ax").attr("transform",`translate(0,${h-m.b})`).call(d3.axisBottom(x));
  svg.append("g").attr("class","ax").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(v => pct(v,0)));
  svg.append("path").datum(yrs).attr("d", d3.area().x(d=>x(d.y)).y0(d=>y(d.p5)).y1(d=>y(d.p95))).attr("fill", cssv("--q1"));
  svg.append("path").datum(yrs).attr("d", d3.area().x(d=>x(d.y)).y0(d=>y(d.p25)).y1(d=>y(d.p75))).attr("fill", cssv("--q2"));
  svg.append("path").datum(yrs).attr("d", d3.line().x(d=>x(d.y)).y(d=>y(d.p50))).attr("fill","none").attr("stroke", cssv("--q6")).attr("stroke-width", 2);
  yrs.forEach(d => { svg.append("circle").attr("cx", x(d.y)).attr("cy", y(d.p50)).attr("r", 5).attr("fill", cssv("--q6")).attr("stroke", cssv("--surface")).attr("stroke-width",2);
    svg.append("rect").attr("x", x(d.y)-25).attr("y", m.t).attr("width", 50).attr("height", h-m.t-m.b).attr("fill","transparent").on("mousemove", e => showTip(e, `<b>${d.y}</b><br>${tr("медіана","median","mediana")} ${pct(d.p50)}<br>50%: ${pct(d.p25)}–${pct(d.p75)}<br>P5–P95: ${pct(d.p5)}–${pct(d.p95)}`)).on("mouseleave", hideTip); });
  const last = yrs[yrs.length-1]; svg.append("text").attr("x", x(last.y)+8).attr("y", y(last.p50)+4).attr("font-size", 11).text(pct(last.p50));
  d3.select("#fan").append("div").attr("class","ml-cap").html(tr("2027 — лише частина року (закон набирає чинності через місяць після публікації, а на зміну договорів є ще до 6 місяців). 2029–2030 — стрес-тест: ми не моделюємо нових випускників, міграцію і можливі зміни закону. ", "2027 is only part of the year (the law enters into force a month after publication, and contracts have up to 6 more months to change). 2029–2030 is a stress test: we do not model new graduates, migration or possible changes to the law. ", "2027 to tylko część roku (ustawa wchodzi w życie miesiąc po publikacji, a na zmianę umów jest jeszcze do 6 miesięcy). 2029–2030 to test warunków skrajnych: nie modelujemy nowych absolwentów, migracji ani możliwych zmian ustawy. ") + tagE);
  const F = D.forecast;
  document.getElementById("fc").innerHTML = `<thead><tr><th>#</th><th>${tr("Показник","Indicator","Wskaźnik")}</th><th class="n">${tr("Прогноз (поточна версія)","Forecast (current version)","Prognoza (wersja bieżąca)")}</th><th>${tr("Як перевірити","How to check","Jak sprawdzić")}</th></tr></thead><tbody>${F.map((r,i)=>`<tr><td>${i+1}</td><td>${r.name}</td><td class="n"><b>${UF[r.unit](r.q.p50)}</b><br><small>${UF[r.unit](r.q.p5)} – ${UF[r.unit](r.q.p95)}</small></td><td>${r.check}</td></tr>`).join("")}</tbody>`;
})();

/* ---------- 10 nurses ---------- */
(function(){
  const N = D.nurses;
  const cw = N.cap_week.toLocaleString(LOC,{maximumFractionDigits:1});
  document.getElementById("nurses").innerHTML = tr(`
  <p>Закон стосується всіх медичних професій. Але межі оплати для медсестер, акушерок і рятувальників практично недосяжні: їхні погодинні ставки в NFZ, наскільки нам відомо, у кілька разів нижчі за стелю близько 237 зл на годину. ${tagA} Тому для них важить лише ліміт годин: ${cw} години на тиждень разом у всіх закладах. ${tagF}</p>
  <p><b>Медсестри й акушерки.</b> У 2024 році з пацієнтами працювали 219 881 медсестра і 28 828 акушерок (GUS). За опитуванням NIPiP (січень 2023), 50 годин на тиждень і більше працюють 26,3 % медсестер, 60 і більше — 10,2 %. ${tagF} Скільки працює понад 77 годин, не публікує ніхто. Якщо провести розподіл через ці дві точки й продовжити його далі, виходить від ${pct(N.share_lo)} до ${pct(N.share_hi)}: приблизно від ${k(N.nurses[0])} до ${k(N.nurses[1])} медсестер. Для акушерок такого опитування немає, тож оцінки для них не даємо. Ширина діапазону — це наше незнання хвоста, а не точність. ${tagE}</p>
  <p>Ризик тут інший, ніж у лікарів: медсестри, які працюють «на дві лікарні», часто закривають нічні зміни. Навіть кілька тисяч людей можуть означати діри в графіках окремих відділень. ${tagA}</p>
  <p><b>Рятувальники медичні.</b> Публічних даних про їхні години ми не знайшли. Відомо лише, що в системі державного рятування поширена робота на кількох договорах. Тому оцінки немає — лише прапорець: цю групу треба виміряти першою, бо швидка допомога не має кому передати години. ${tagA}</p>
  <p><b>Фізіотерапевти.</b> Теж медична професія (62 087 працюють з пацієнтами, GUS 2024). Більшість послуг — амбулаторна реабілітація з низькими ставками; ліміт грошей недосяжний, ліміт годин зачепить одиниць. Окремо не моделюємо. ${tagA}</p>`, `
  <p>The law covers all medical professions. But the pay limits are practically out of reach for nurses, midwives and paramedics: as far as we know, their hourly NFZ rates are several times below the ceiling of about PLN 237 an hour. ${tagA} So for them only the hours cap matters: ${cw} hours a week across all facilities. ${tagF}</p>
  <p><b>Nurses and midwives.</b> In 2024, 219,881 nurses and 28,828 midwives worked with patients (GUS). According to the NIPiP survey (January 2023), 26.3% of nurses work 50 hours a week or more, and 10.2% work 60 or more. ${tagF} Nobody publishes how many work over 77 hours. Fitting a distribution through these two points and extending it gives ${pct(N.share_lo)} to ${pct(N.share_hi)}: roughly ${k(N.nurses[0])} to ${k(N.nurses[1])} nurses. There is no such survey for midwives, so we give no estimate for them. The width of the range reflects our ignorance of the tail, not precision. ${tagE}</p>
  <p>The risk here differs from physicians: nurses who work "for two hospitals" often cover night shifts. Even a few thousand people can mean gaps in the rotas of individual wards. ${tagA}</p>
  <p><b>Paramedics.</b> We found no public data on their hours. All that is known is that work on several contracts is common in the state emergency medical system. So there is no estimate, only a flag: this group should be measured first, because ambulance services have no one to hand hours to. ${tagA}</p>
  <p><b>Physiotherapists.</b> Also a medical profession (62,087 work with patients, GUS 2024). Most services are outpatient rehabilitation at low rates; the pay limit is out of reach and the hours cap will hit only a few. Not modelled separately. ${tagA}</p>`, `
  <p>Ustawa dotyczy wszystkich zawodów medycznych. Ale limity płac są dla pielęgniarek, położnych i ratowników praktycznie nieosiągalne: ich stawki godzinowe w NFZ są, o ile wiemy, kilkukrotnie niższe od pułapu około 237 zł za godzinę. ${tagA} Dlatego dla nich liczy się tylko limit godzin: ${cw} godziny tygodniowo łącznie we wszystkich placówkach. ${tagF}</p>
  <p><b>Pielęgniarki i położne.</b> W 2024 roku z pacjentami pracowało 219 881 pielęgniarek i 28 828 położnych (GUS). Według ankiety NIPiP (styczeń 2023) 50 godzin tygodniowo i więcej pracuje 26,3% pielęgniarek, 60 i więcej 10,2%. ${tagF} Ile osób pracuje ponad 77 godzin, nikt nie publikuje. Rozkład poprowadzony przez te dwa punkty i przedłużony dalej daje od ${pct(N.share_lo)} do ${pct(N.share_hi)}: mniej więcej od ${k(N.nurses[0])} do ${k(N.nurses[1])} pielęgniarek. Dla położnych takiej ankiety nie ma, więc nie podajemy dla nich szacunku. Szerokość przedziału to nasza niewiedza o ogonie, a nie precyzja. ${tagE}</p>
  <p>Ryzyko jest tu inne niż u lekarzy: pielęgniarki pracujące „na dwa szpitale” często obsadzają nocne zmiany. Nawet kilka tysięcy osób może oznaczać dziury w grafikach poszczególnych oddziałów. ${tagA}</p>
  <p><b>Ratownicy medyczni.</b> Nie znaleźliśmy publicznych danych o ich godzinach. Wiadomo tylko, że w systemie Państwowego Ratownictwa Medycznego praca na kilku umowach jest powszechna. Dlatego nie ma szacunku, jest tylko flaga: tę grupę trzeba zmierzyć w pierwszej kolejności, bo pogotowie nie ma komu przekazać godzin. ${tagA}</p>
  <p><b>Fizjoterapeuci.</b> To też zawód medyczny (62 087 pracuje z pacjentami, GUS 2024). Większość świadczeń to ambulatoryjna rehabilitacja o niskich stawkach; limit pieniędzy jest nieosiągalny, a limit godzin obejmie pojedyncze osoby. Nie modelujemy ich osobno. ${tagA}</p>`);
})();

/* ---------- 11 calculator ---------- */
(function(){
  const MW = LAW.mw, FT = LAW.ft, list = document.getElementById("contracts");
  let C = [{nfz:true, kind:"b2b", hosp:true, h:168, rate:180}, {nfz:true, kind:"b2b", hosp:true, h:120, rate:300}];
  function render(){
    list.innerHTML = C.map((c,i)=>`<div class="ml-contract"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:13px">${tr("Договір","Contract","Umowa")} ${i+1}</b>${C.length>1?`<button class="ml-btn" data-del="${i}" aria-label="${tr("Видалити договір","Remove contract","Usuń umowę")} ${i+1}">${tr("прибрати","remove","usuń")}</button>`:""}</div>
      <div class="ml-row"><label>${tr("Години/міс.","Hours/month","Godziny/mies.")}<input type="number" min="0" max="400" value="${c.h}" data-i="${i}" data-k="h"></label>
      <label>${c.kind==="b2b"?tr("Ставка, зл/год","Rate, zł/h","Stawka, zł/godz."):tr("Оплата, зл/міс.","Pay, zł/month","Wynagrodzenie, zł/mies.")}<input type="number" min="0" max="${c.kind==="b2b"?2000:200000}" value="${c.rate}" data-i="${i}" data-k="rate"></label></div>
      <div class="ml-row" style="font-size:.84rem;color:var(--ink2)"><label><input type="checkbox" ${c.nfz?"checked":""} data-i="${i}" data-k="nfz"> NFZ</label><label><input type="checkbox" ${c.hosp?"checked":""} data-i="${i}" data-k="hosp"> ${tr("лікарня","hospital","szpital")}</label>
      <label>${tr("тип","type","typ")} <select data-i="${i}" data-k="kind"><option value="b2b" ${c.kind==="b2b"?"selected":""}>${tr("B2B / цивільний","B2B / civil-law","B2B / cywilnoprawna")}</option><option value="uop" ${c.kind==="uop"?"selected":""}>${tr("трудовий","employment","o pracę")}</option></select></label></div></div>`).join("");
  }
  function compute(){
    const allow = document.getElementById("c-allow").checked, scope = document.getElementById("c-scope").checked, priv = +document.getElementById("c-priv").value || 0;
    const H_nfz = C.filter(c=>c.nfz).reduce((a,c)=>a+ +c.h,0), H_all = C.reduce((a,c)=>a+ +c.h,0) + priv;
    const counted = scope ? H_all : H_nfz, exH = Math.max(0, counted - LAW.hours_cap);
    let pay = 0, allowed = 0, notes = [];
    C.filter(c=>c.nfz).forEach((c,i) => {
      const p = c.kind==="b2b" ? c.h*c.rate : +c.rate, frac = c.kind==="b2b" ? c.h/FT : 1;
      const cap = frac * (allow ? 12 : 8) * MW, a = Math.min(p, cap);
      pay += p; allowed += a;
      const effR = allow ? 12*MW/FT : Math.min(LAW.hourly, 8*MW/FT);
      if (c.kind==="b2b" && c.rate > effR) notes.push(`${tr("договір","contract","umowa")} ${C.indexOf(c)+1}: ${tr("ставка вища за дозволену ефективну","rate above the allowed effective","stawka wyższa niż dozwolona efektywna")} ${fmt(effR)} ${tr("зл/год","zł/h","zł/godz.")}`);
      if (c.hosp && c.h < FT/4 && C.filter(x=>x.hosp).length > 1) notes.push(`${tr("договір","contract","umowa")} ${C.indexOf(c)+1}: ${tr("менше ¼ етату в лікарні — якщо це не єдине місце в лікарні й немає винятку, такий договір заборонено","under ¼ FTE in a hospital — unless it is the only hospital job or exempt, such a contract is not allowed","poniżej ¼ etatu w szpitalu — jeśli to nie jedyne miejsce w szpitalu i brak wyłączenia, taka umowa jest zakazana")}`);
    });
    allowed = Math.min(allowed, 16*MW);
    const exP = pay - allowed, hit = exH > 0 || exP > 1;
    const lostH = Math.min(exH, H_nfz);
    const out = document.getElementById("c-out");
    out.innerHTML = `<div class="ml-ttl">${tr("Чистий закон","Bare law","Czysta ustawa")} ${tagF}</div>
      <div class="ml-res"><span>${tr("Годин, що враховуються","Hours counted","Godziny liczone")}</span><span>${fmt(counted)} / ${fmt(LAW.hours_cap)}</span></div>
      <div class="ml-res"><span>${tr("Надлишок годин","Excess hours","Nadwyżka godzin")}</span><span>${fmt(exH)}${HM}</span></div>
      <div class="ml-res"><span>${tr("Дохід з NFZ зараз","NFZ income now","Dochód z NFZ teraz")}</span><span>${UF.zl(pay)}</span></div>
      <div class="ml-res"><span>${tr("Дозволено законом","Allowed by law","Dozwolone ustawą")}</span><span>${UF.zl(allowed)}</span></div>
      <div class="ml-res"><span>${tr("Втрата через межі оплати","Loss from pay limits","Strata przez limity płac")}</span><span>${UF.zl(exP)}${tr("/міс.","/month","/mies.")}</span></div>
      ${exH>0?`<div class="ml-res"><span>${tr("Плюс знятих годин NFZ","Plus NFZ hours removed","Plus zdjęte godziny NFZ")}</span><span>${fmt(lostH)}${HM}</span></div>`:""}
      ${notes.length?`<p class="ml-fine" style="margin-top:8px">${notes.join("<br>")}</p>`:""}
      <div class="ml-verdict">${hit ? tr("Закон вас зачіпає.","The law affects you.","Ustawa cię obejmuje.") : tr("Закон вас не зачіпає.","The law does not affect you.","Ustawa cię nie obejmuje.")}</div>
      <div class="ml-ttl" style="margin-top:14px">${tr("Що, ймовірно, далі","What likely happens next","Co prawdopodobnie dalej")} ${tagE}</div>
      <p style="font-size:.9rem">${hit ? scenarioText(exH, exP, pay) : tr("Ваш графік і оплата в межах лімітів. Опосередковано вас може зачепити те, що колеги скоротять години: у змодельованих сценаріях заклади перекладають частину навантаження на тих, хто лишився.", "Your schedule and pay are within the limits. You may be affected indirectly when colleagues cut hours: in the modelled scenarios providers shift part of the workload onto those who stay.", "Twój grafik i wynagrodzenie mieszczą się w limitach. Pośrednio może cię dotknąć to, że koledzy skrócą godziny: w modelowanych scenariuszach placówki przerzucają część pracy na tych, którzy zostają.")}</p>`;
  }
  function scenarioText(exH, exP, pay){
    const sev = (exP/Math.max(pay,1)) + exH/Math.max(1,LAW.hours_cap);
    const r = D.react.find(x=>x.key==="all");
    const L = pct(Math.min(1,exP/Math.max(pay,1)),0), a = pct(r.absorb,0), b = pct(r.realloc,0), c = pct(r.exit_nfz,0);
    return tr(`Ви втрачаєте приблизно ${L} доходу з NFZ${exH>0?` і мусите зняти ${fmt(exH)} год/міс.`:""}. Серед схожих синтетичних лікарів у моделі ${a} приймають скорочення, ${b} переносять частину годин у приватне, ${c} частково виходять з NFZ. ${sev > .4 ? "При такому обрізанні частка виходу з NFZ у моделі вища за середню." : ""} Якщо ваша спеціальність має сильний приватний ринок (офтальмологія, дерматологія, гінекологія), перенесення годин імовірніше.`,
      `You lose about ${L} of your NFZ income${exH>0?` and must drop ${fmt(exH)} h/month`:""}. Among similar synthetic physicians in the model, ${a} accept the cut, ${b} move some hours to private practice, ${c} partly leave the NFZ. ${sev > .4 ? "With a cut this deep, the model's share leaving the NFZ is above average." : ""} If your specialty has a strong private market (ophthalmology, dermatology, gynaecology), moving hours is more likely.`,
      `Tracisz około ${L} dochodu z NFZ${exH>0?` i musisz zdjąć ${fmt(exH)} godz./mies.`:""}. Wśród podobnych syntetycznych lekarzy w modelu ${a} akceptuje cięcie, ${b} przenosi część godzin do prywatnego, ${c} częściowo wychodzi z NFZ. ${sev > .4 ? "Przy tak głębokim cięciu udział wyjść z NFZ w modelu jest wyższy od średniej." : ""} Jeśli twoja specjalność ma silny rynek prywatny (okulistyka, dermatologia, ginekologia), przeniesienie godzin jest bardziej prawdopodobne.`);
  }
  list.addEventListener("input", e => { const t = e.target, i = +t.dataset.i, key = t.dataset.k; if (key===undefined) return;
    if (t.type==="checkbox") C[i][key] = t.checked; else if (key==="kind") { C[i].kind = t.value; C[i].rate = t.value==="b2b" ? 180 : 25000; render(); } else C[i][key] = +t.value; compute(); });
  list.addEventListener("click", e => { const d = e.target.dataset.del; if (d!==undefined){ C.splice(+d,1); render(); compute(); } });
  document.getElementById("add-c").onclick = () => { if (C.length < 6) { C.push({nfz:true, kind:"b2b", hosp:false, h:40, rate:200}); render(); compute(); } };
  ["c-allow","c-scope","c-priv"].forEach(id => document.getElementById(id).addEventListener("input", compute));
  render(); compute();
})();

/* ---------- 12 register, sources ---------- */
(function(){
  const imp = M.sensitivity.net_loss_share_2028.prcc;
  document.getElementById("reg-t").innerHTML = `<thead><tr><th>ID</th><th>${tr("Що припускаємо","What we assume","Co zakładamy")}</th><th class="n">${tr("Діапазон","Range","Zakres")}</th><th>${tr("Якість","Quality","Jakość")}</th><th class="n">${tr("Вага","Weight","Waga")}</th></tr></thead><tbody>` +
    D.registry.map(r => `<tr><td style="font-family:var(--mono);font-size:.78rem">${r.id}</td><td>${r.text}</td><td class="n">${r.range}</td><td>${r.grade}</td><td class="n">${r.key && imp[r.key]!==undefined && !/not used|не впливає|nie wpływa|S5 only|Лише експеримент S5|Tylko eksperyment S5/i.test(r.text) ? (Math.abs(imp[r.key])>.4?tr("висока","high","wysoka"):Math.abs(imp[r.key])>.15?tr("середня","medium","średnia"):tr("низька","low","niska")) : "—"}</td></tr>`).join("") + "</tbody>";
  document.getElementById("reg-t").insertAdjacentHTML("afterend", `<p class="ml-fine" style="margin-top:8px">${tr("Якість: A — реєстр або текст закону, B — офіційна статистика чи аналіз агенції, C — опитування, D — непрямі дані або література з інших країн, E — наше експертне припущення.", "Quality: A — register or text of the law, B — official statistics or agency analysis, C — survey, D — indirect data or literature from other countries, E — our expert assumption.", "Jakość: A — rejestr lub tekst ustawy, B — oficjalna statystyka lub analiza agencji, C — ankieta, D — dane pośrednie lub literatura z innych krajów, E — nasze założenie eksperckie.")}</p>`);
  document.getElementById("src-l").innerHTML = D.sources.map(s => `<li>${s.url ? `<a href="${s.url}" target="_blank" rel="noopener">${s.t}</a>` : s.t}</li>`).join("");
  document.getElementById("method").innerHTML = D.method;
  document.getElementById("foot").textContent = tr(`Модель: Python, ${fmt(M.meta.n_runs)} прогонів × ${fmt(M.meta.n_agents)} синтетичних лікарів (масштаб ×${M.meta.scale.toLocaleString(LOC,{maximumFractionDigits:5, minimumFractionDigits:5})}), seed ${M.meta.seed}, код ${M.meta.git}, дані ${M.meta.data_hash}. Версія 3.2, 14.12.2026 (тексти; прогноз v3.0 без змін).`, `Model: Python, ${fmt(M.meta.n_runs)} runs × ${fmt(M.meta.n_agents)} synthetic physicians (scale ×${M.meta.scale.toLocaleString(LOC,{maximumFractionDigits:5, minimumFractionDigits:5})}), seed ${M.meta.seed}, code ${M.meta.git}, data ${M.meta.data_hash}. Version 3.2, 14.12.2026 (texts; the v3.0 forecast is unchanged).`, `Model: Python, ${fmt(M.meta.n_runs)} przebiegów × ${fmt(M.meta.n_agents)} syntetycznych lekarzy (skala ×${M.meta.scale.toLocaleString(LOC,{maximumFractionDigits:5, minimumFractionDigits:5})}), seed ${M.meta.seed}, kod ${M.meta.git}, dane ${M.meta.data_hash}. Wersja 3.2, 14.12.2026 (teksty; prognoza v3.0 bez zmian).`);
})();

/* ---------- 06·2 disease vs hours dashboard ---------- */
(function(){
  const DS = D.dash; if (!DS || !D.geo) return;
  const NAMES = {
    onco:   [tr("Рак","Cancer","Nowotwory"), tr("онкологія і гематологія","oncology and haematology","onkologia i hematologia")],
    cardio: [tr("Серце й судини","Heart and vessels","Serce i naczynia"), tr("кардіологія","cardiology","kardiologia")],
    ortho:  [tr("Кістки, суглоби, травми","Bones, joints, injuries","Kości, stawy, urazy"), tr("ортопедія","orthopaedics","ortopedia")],
    psych:  [tr("Психічні розлади","Mental disorders","Zaburzenia psychiczne"), tr("психіатрія","psychiatry","psychiatria")],
    paed:   [tr("Діти","Children","Dzieci"), tr("педіатрія","paediatrics","pediatria")],
    neuro:  [tr("Нервова система й інсульт","Nervous system and stroke","Układ nerwowy i udar"), tr("неврологія","neurology","neurologia")],
    diab:   [tr("Діабет і ендокринні хвороби","Diabetes and endocrine","Cukrzyca i choroby endokrynne"), tr("діабетологія, ендокринологія","diabetology, endocrinology","diabetologia, endokrynologia")],
    resp:   [tr("Хронічні хвороби легень","Chronic lung disease","Przewlekłe choroby płuc"), tr("хвороби легень, внутрішні","pulmonology, internal medicine","choroby płuc, interna")],
    digest: [tr("Травлення","Digestive system","Układ pokarmowy"), tr("хірургія, гастроентерологія","surgery, gastroenterology","chirurgia, gastroenterologia")],
    uro:    [tr("Нирки й сечові шляхи","Kidneys and urinary tract","Nerki i drogi moczowe"), tr("урологія","urology","urologia")],
    obgyn:  [tr("Вагітність і гінекологія","Pregnancy and gynaecology","Ciąża i ginekologia"), tr("акушерство й гінекологія","obstetrics and gynaecology","położnictwo i ginekologia")],
    eye:    [tr("Очі","Eyes","Oczy"), tr("офтальмологія","ophthalmology","okulistyka")],
    ent:    [tr("Вухо, горло, ніс","Ear, nose and throat","Ucho, gardło, nos"), tr("отоларингологія","otolaryngology","otorynolaryngologia")],
    derm:   [tr("Шкіра","Skin","Skóra"), tr("дерматологія","dermatology","dermatologia")],
    neonat: [tr("Новонароджені","Newborns","Noworodki"), tr("неонатологія","neonatology","neonatologia")],
  };
  const MODES = [["before", tr("До закону","Before the law","Przed ustawą")], ["after", "2028"], ["diff", tr("Зміна","Change","Zmiana")]];
  const n1 = v => v.toLocaleString(LOC,{maximumFractionDigits:1, minimumFractionDigits:1});
  const n2 = v => v.toLocaleString(LOC,{maximumFractionDigits:2, minimumFractionDigits:2});
  const sp = v => (v > 0 ? "+" : "") + pct(v, 1);
  const st = {pair: DS.pairs[0].id, met: null, mode: "before", v: null, sort: null};
  const P = () => DS.pairs.find(p => p.id === st.pair);
  const pop1000 = (r, x) => 1000 * x / r.pop;
  // metrics: id, label, unit text, has modes, getter(row, mode) -> {v, lo, hi}, formatter, diverging centre
  function metrics(p){
    const m = [];
    if (p.has_gap) m.push({id:"gap", lab:tr("Розрив потреби","Need gap","Luka potrzeb"), modes:true, centre:1,
      f:n2, unit:tr("індекс, Польща = 1","index, Poland = 1","indeks, Polska = 1"),
      get:(r, md) => md === "before" ? {v:r.k8} : md === "after" ? {v:r.k9.p50, lo:r.k9.p5, hi:r.k9.p95} : {v:r.k9.p50 / r.k8 - 1},
      df:sp});
    if (!p.no_patients) m.push({id:"load", lab:tr("Навантаження","Workload","Obciążenie"), modes:true, f:n1,
      unit: p.children ? tr("проліковані діти на 1000 год педіатрів","treated children per 1,000 paediatrician hours","leczone dzieci na 1000 godz. pediatrów") : tr("пацієнтів NFZ на 1000 год лікарів","NFZ patients per 1,000 physician hours","pacjentów NFZ na 1000 godz. lekarzy"),
      get:(r, md) => md === "before" ? {v:r.k5} : md === "after" ? {v:r.k6.p50, lo:r.k6.p5, hi:r.k6.p95} : {v:r.k7}, df:sp});
    m.push({id:"dis", lab:tr("Хвороби","Disease","Choroby"), modes:false, f:n1,
      unit: p.has_deaths ? tr("смертей на 100 тис. мешканців","deaths per 100,000 residents","zgonów na 100 tys. mieszkańców") + (p.deaths_year ? `, ${p.deaths_year}` : "")
           : p.children ? tr("проліковані на педіатричних відділеннях на 1000 дітей","treated on paediatric wards per 1,000 children","leczeni na oddziałach pediatrycznych na 1000 dzieci")
           : tr("пацієнтів NFZ на 1000 мешканців, 2025","NFZ patients per 1,000 residents, 2025","pacjentów NFZ na 1000 mieszkańców, 2025"),
      get:r => ({v: p.has_deaths ? r.k2 : r.k1})});
    m.push({id:"hours", lab:tr("Години","Hours","Godziny"), modes:true, f:v => fmt(v),
      unit:(p.children ? tr("год лікарів NFZ на 1000 дітей на рік","NFZ physician hours per 1,000 children a year","godz. lekarzy NFZ na 1000 dzieci rocznie") : tr("год лікарів NFZ на 1000 мешканців на рік","NFZ physician hours per 1,000 residents a year","godz. lekarzy NFZ na 1000 mieszkańców rocznie")),
      get:(r, md) => md === "before" ? {v:r.k4} : md === "after" ? {v:pop1000(r, r.hours28.p50), lo:pop1000(r, r.hours28.p5), hi:pop1000(r, r.hours28.p95)} : {v:-r.loss}, df:sp});
    if (p.surg) m.push({id:"ops", lab:tr("Операції","Operations","Operacje"), modes:false, f:v => "−" + pct(v,1),
      unit:tr("спад операційної спроможності у 2028","drop in operating capacity in 2028","spadek zdolności operacyjnej w 2028"), get:r => ({v:r.k12.value})});
    return m;
  }
  const sel = document.getElementById("dash-pair"), segM = document.getElementById("dash-met"), segD = document.getElementById("dash-mode");
  const groups = [[tr("Головні","Main","Główne"), DS.pairs.filter(p => p.main)], [tr("Інші","Other","Inne"), DS.pairs.filter(p => !p.main)]];
  sel.innerHTML = groups.map(([g, ps]) => `<optgroup label="${g}">` + ps.map(p => `<option value="${p.id}">${NAMES[p.id][0]} — ${NAMES[p.id][1]}</option>`).join("") + "</optgroup>").join("");
  sel.onchange = () => { st.pair = sel.value; st.met = null; st.v = null; draw(); };
  const hl = v => document.querySelectorAll("#dash-fig [data-v]").forEach(el => el.classList.toggle("is-hl", el.dataset.v === v));
  const pick = v => { st.v = v; draw(); };
  function segButtons(host, items, cur, on){
    host.innerHTML = ""; items.forEach(([id, lab, dis]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = lab; b.disabled = !!dis;
      b.setAttribute("aria-pressed", id === cur); b.onclick = () => on(id); host.appendChild(b); });
  }
  const errEl = document.querySelectorAll('[data-dash="err"]');
  const VB = DS.meta.level_b_validation, mb = DS.meta.level_b_method;
  if (VB && VB[mb]) errEl.forEach(el => el.textContent = tr(`середнє відхилення ${n1(VB[mb].mean_rel_pct)} % від кількості у воєводстві (${VB[mb].n_pairs} пар)`, `a mean deviation of ${n1(VB[mb].mean_rel_pct)}% from the number in a voivodeship (${VB[mb].n_pairs} pairs)`, `średnie odchylenie ${n1(VB[mb].mean_rel_pct)}% od liczby w województwie (${VB[mb].n_pairs} par)`));

  function draw(){
    const p = P(), MS = metrics(p);
    if (!st.met || !MS.find(m => m.id === st.met)) st.met = MS[0].id;
    const m = MS.find(x => x.id === st.met), md = m.modes ? st.mode : "before";
    segButtons(segM, MS.map(x => [x.id, x.lab]), st.met, id => { st.met = id; draw(); });
    segButtons(segD, MODES.map(([id, lab]) => [id, lab]), md, id => { st.mode = id; draw(); }); segD.hidden = !m.modes;
    const rows = p.rows, val = r => m.get(r, md), F = md === "diff" ? m.df : m.f;
    const vals = rows.map(r => val(r).v);
    // choose default selected voivodeship: the one with the highest value
    if (!st.v) st.v = rows.slice().sort((a, b) => val(b).v - val(a).v)[0].v;
    // notes
    const warn = [];
    if (p.level === "B") warn.push(tr("Розподіл лікарів цієї спеціальності за воєводствами оцінений, а не взятий із реєстру.", "The split of these physicians by voivodeship is estimated, not taken from a register.", "Podział lekarzy tej specjalności na województwa jest szacowany, a nie wzięty z rejestru.") + " " + tagE);
    if (p.private) warn.push(tr("Більшість таких прийомів — приватні; NFZ бачить лише частину хворих.", "Most such visits are private; the NFZ sees only some of the patients.", "Większość takich wizyt jest prywatna; NFZ widzi tylko część chorych."));
    if (p.level === "M") warn.push(tr("Розподіл лікарів за воєводствами взято з панелі МЗ «Mapy potrzeb» (лікарі на 100 тис.): лікар із кількома спеціальностями чи місцями роботи може рахуватися двічі, а значення округлені. Тому беремо лише структуру, а загальну кількість — із CRL.", "The split of physicians by voivodeship comes from the MZ «Mapy potrzeb» panel (physicians per 100,000): a physician with several specialties or workplaces may be counted twice, and values are rounded. So we take only the structure, and the total from the CRL.", "Podział lekarzy na województwa pochodzi z panelu MZ „Mapy potrzeb” (lekarze na 100 tys.): lekarz z kilkoma specjalnościami lub miejscami pracy może być liczony podwójnie, a wartości są zaokrąglone. Dlatego bierzemy tylko strukturę, a liczbę ogółem — z CRL.") + " " + tagE);
    const WEAK = {digest: tr("Слабка зв'язка: ці хвороби ділять хірург, гастроентеролог і терапевт.", "Weak link: these diseases are shared by surgeons, gastroenterologists and internists.", "Słabe powiązanie: te choroby dzielą chirurg, gastroenterolog i internista."),
      resp: tr("Слабка зв'язка: хронічних хворих на легені веде переважно сімейний лікар і терапевт, а не пульмонолог.", "Weak link: chronic lung patients are mostly followed by GPs and internists, not pulmonologists.", "Słabe powiązanie: przewlekle chorych na płuca prowadzi głównie lekarz rodzinny i internista, a nie pulmonolog."),
      psych: tr("Слабка зв'язка: NFZ приховує малі числа пацієнтів, у психіатрії це до 39 % у воєводстві, тож пацієнтів і навантаження не показуємо. Смерті з психічних розладів — переважно деменція, тому розрив потреби теж не рахуємо.", "Weak link: the NFZ hides small patient counts, in psychiatry up to 39% in a voivodeship, so we show neither patients nor workload. Deaths from mental disorders are mostly dementia, so we do not compute the need gap either.", "Słabe powiązanie: NFZ ukrywa małe liczby pacjentów, w psychiatrii do 39% w województwie, więc nie pokazujemy pacjentów ani obciążenia. Zgony z zaburzeń psychicznych to głównie demencja, więc luki potrzeb też nie liczymy.")};
    if (p.weak) warn.push(WEAK[p.weak]);
    if (p.note === "diab") warn.push(tr("Більшість хворих на діабет веде сімейний лікар (POZ), а не діабетолог; до цієї групи також входять щитоподібна залоза й ожиріння.", "Most diabetes patients are followed by a GP (POZ), not a diabetologist; this group also includes thyroid disease and obesity.", "Większość chorych na cukrzycę prowadzi lekarz rodzinny (POZ), a nie diabetolog; ta grupa obejmuje też tarczycę i otyłość."));
    if (p.has_deaths && !p.has_gap && !p.weak) warn.push(tr("Смертей від цих хвороб мало або вони не є результатом роботи цієї спеціальності, тож розрив потреби не рахуємо; головний показник — навантаження.", "Deaths from these diseases are few or are not an outcome of this specialty, so we do not compute the need gap; the main measure is workload.", "Zgonów z powodu tych chorób jest mało lub nie są wynikiem pracy tej specjalności, więc nie liczymy luki potrzeb; główny wskaźnik to obciążenie."));
    if (!p.has_deaths) warn.push(tr("Смертей від цих хвороб мало, тож розрив потреби не рахуємо; головний показник — навантаження.", "Deaths from these diseases are few, so we do not compute the need gap; the main measure is workload.", "Zgonów z powodu tych chorób jest mało, więc nie liczymy luki potrzeb; główny wskaźnik to obciążenie."));
    if (!p.no_patients && p.max_suppressed > 0.05) warn.push(tr(`NFZ приховує малі числа пацієнтів; у деяких воєводствах ми оцінили до ${pct(p.max_suppressed,0)} пацієнтів.`, `The NFZ hides small patient counts; in some voivodeships we estimated up to ${pct(p.max_suppressed,0)} of patients.`, `NFZ ukrywa małe liczby pacjentów; w niektórych województwach oszacowaliśmy do ${pct(p.max_suppressed,0)} pacjentów.`) + " " + tagE);
    if (st.met === "ops") warn.push(tr("Операції: беремо більшу з двох утрат — хірургів або анестезіологів, бо без будь-кого з них операції немає.", "Operations: we take the larger of two losses (surgeons or anaesthetists), since without either there is no operation.", "Operacje: bierzemy większą z dwóch strat (chirurgów lub anestezjologów), bo bez któregokolwiek nie ma operacji.") + " " + tagA);
    document.getElementById("dash-note").innerHTML = warn.join(" ");
    document.getElementById("dash-map-ttl").textContent = `${m.lab}${m.modes ? " · " + MODES.find(x => x[0] === md)[1] : ""}`;
    // colour scale
    let col;
    const seq = ["--q1","--q2","--q3","--q4","--q5","--q6","--q7"].map(cssv);
    if (m.centre && md !== "diff"){
      const lo = Math.min(...vals), hi = Math.max(...vals), r = Math.max(Math.abs(Math.log(lo)), Math.abs(Math.log(hi)));
      const blue = ["--q6","--q4","--q2"].map(cssv), warm = ["#f6d2b4","#eaa06a","#c9642a"];
      col = d3.scaleQuantize().domain([-r, r]).range([...blue, cssv("--neutral") || "#d5d8de", ...warm]);
      const c0 = col; col = v => c0(Math.log(v)); col.range = () => c0.range(); col.dom = [Math.exp(-r), Math.exp(r)];
    } else {
      const ext = d3.extent(vals); const q = d3.scaleQuantize().domain(ext[0] === ext[1] ? [ext[0] - 1, ext[1] + 1] : ext).range(md === "diff" && ext[1] <= 0 ? seq.slice().reverse() : seq);
      col = v => q(v); col.range = () => q.range(); col.dom = ext;
    }
    const dark = c => { const i = col.range().indexOf(c); return m.centre && md !== "diff" ? (i === 0 || i === 6) : i >= 4; };
    // map
    const host = d3.select("#dash-map"); host.selectAll("*").remove();
    const w = W("dash-map"), h = Math.round(w * (w < 500 ? 0.95 : 0.85));
    const proj = d3.geoIdentity().reflectY(true).fitExtent([[4, 4], [w - 4, h - 4]], D.geo), path = d3.geoPath(proj);
    const svg = host.append("svg").attr("width", w).attr("height", h).attr("role", "img").attr("aria-label", m.lab);
    const byV = Object.fromEntries(rows.map(r => [r.v, r]));
    D.geo.features.forEach(ft => { const r = byV[ft.properties.name]; if (!r) return;
      svg.append("path").attr("d", path(ft)).attr("fill", col(val(r).v)).attr("data-v", r.v).attr("class", "dm-reg" + (r.v === st.v ? " is-sel" : ""))
        .on("mousemove", e => { hl(r.v); showTip(e, tipHtml(r)); }).on("mouseleave", () => { hl(null); hideTip(); }).on("click", () => pick(r.v));
    });
    D.geo.features.forEach(ft => { const r = byV[ft.properties.name]; if (!r) return; const [cx, cy] = path.centroid(ft);
      const c = col(val(r).v), t = svg.append("text").attr("x", cx).attr("y", cy).attr("text-anchor","middle").attr("font-size", w < 500 ? 10 : 11.5).attr("font-weight", 600).attr("pointer-events","none");
      if (w >= 500) t.append("tspan").attr("x", cx).attr("dy", "-0.2em").attr("font-weight", 400).attr("font-size", 10).text(r.v);
      t.append("tspan").attr("x", cx).attr("dy", w >= 500 ? "1.2em" : "0.35em").text(F(val(r).v));
      t.style("fill", dark(c) ? "#fff" : cssv("--ink"));
    });
    document.getElementById("dash-leg").innerHTML = `<span>${m.unit}</span>` + col.range().map(c => `<span class="sw" style="background:${c}"></span>`).join("") + `<span class="rng">${F(col.dom[0])} – ${F(col.dom[1])}</span>`;
    function tipHtml(r){
      const lines = MS.map(x => { const xm = x.modes ? md : "before", g = x.get(r, xm), f = xm === "diff" ? x.df : x.f;
        return `${x.lab}: <b>${f(g.v)}</b>${g.lo != null ? ` <span class="dm-q">(${tr("діапазон моделі","model range","zakres modelu")}: ${f(g.lo)}–${f(g.hi)})</span>` : ""}`; });
      return `<b>${r.v}</b><br>` + lines.join("<br>");
    }
    // ranking: dumbbell before -> after (if metric has modes and mode != diff), else bars
    const rk = d3.select("#dash-rank"); rk.selectAll("*").remove();
    const sorted = rows.slice().sort((a, b) => val(b).v - val(a).v);
    const rw = W("dash-rank"), rowH = 22, lm = LM(sorted.map(r => r.v), rw, 12, .38), rh = sorted.length * rowH + 30;
    const rs = rk.append("svg").attr("width", rw).attr("height", rh);
    const dumb = m.modes && md === "after";
    const allv = dumb ? sorted.flatMap(r => [m.get(r, "before").v, val(r).lo ?? val(r).v, val(r).hi ?? val(r).v]) : vals;
    const ref = md === "diff" ? 0 : (m.centre ? 1 : (st.met === "load" ? p.poland.k5 : st.met === "hours" ? p.poland.k4 : st.met === "dis" ? (p.has_deaths ? p.poland.k2 : p.poland.k1) : null));
    let x0 = Math.min(...allv, ref ?? Infinity), x1 = Math.max(...allv, ref ?? -Infinity);
    if (md !== "diff" && !m.centre) x0 = Math.min(0, x0);
    const x = d3.scaleLinear().domain([x0, x1]).nice().range([lm, rw - 46]);
    rs.append("g").attr("class","ax").attr("transform", `translate(0,${rh - 22})`).call(d3.axisBottom(x).ticks(rw < 420 ? 3 : 5).tickFormat(F));
    if (ref != null){ rs.append("line").attr("x1", x(ref)).attr("x2", x(ref)).attr("y1", 2).attr("y2", rh - 22).attr("stroke", cssv("--ink-3")).attr("stroke-dasharray", "3 3");
      rs.append("text").attr("x", x(ref) + 3).attr("y", 10).attr("font-size", 10).attr("fill", cssv("--ink-3")).text(md === "diff" ? "0" : tr("Польща до закону","Poland before the law","Polska przed ustawą")); }
    sorted.forEach((r, i) => { const y = 6 + i * rowH, g = rs.append("g").attr("data-v", r.v).attr("class", "dm-row" + (r.v === st.v ? " is-sel" : "")).style("cursor","pointer")
        .on("mousemove", e => { hl(r.v); showTip(e, tipHtml(r)); }).on("mouseleave", () => { hl(null); hideTip(); }).on("click", () => pick(r.v));
      g.append("rect").attr("class","bg").attr("x", 0).attr("y", y - 3).attr("width", rw).attr("height", rowH).attr("fill", "transparent");
      g.append("text").attr("x", lm - 8).attr("y", y + 11).attr("text-anchor","end").attr("font-size", 12).text(fit(r.v, lm - 18));
      const v = val(r);
      if (dumb){ const b = m.get(r, "before").v;
        if (v.lo != null) g.append("line").attr("x1", x(v.lo)).attr("x2", x(v.hi)).attr("y1", y + 7).attr("y2", y + 7).attr("stroke", cssv("--q3")).attr("stroke-width", 6).attr("stroke-linecap","round");
        g.append("line").attr("x1", x(b)).attr("x2", x(v.v)).attr("y1", y + 7).attr("y2", y + 7).attr("stroke", cssv("--ink-3")).attr("stroke-width", 1.5);
        g.append("circle").attr("cx", x(b)).attr("cy", y + 7).attr("r", 4.5).attr("fill", cssv("--ground")).attr("stroke", cssv("--q6")).attr("stroke-width", 2);
        g.append("circle").attr("cx", x(v.v)).attr("cy", y + 7).attr("r", 5).attr("fill", cssv("--q6"));
      } else {
        const a = x(Math.max(x0, md === "diff" || m.centre ? Math.min(ref ?? 0, v.v) : 0)), bb = x(md === "diff" || m.centre ? Math.max(ref ?? 0, v.v) : v.v);
        g.append("rect").attr("x", Math.min(a, bb)).attr("y", y + 1).attr("width", Math.max(2, Math.abs(bb - a))).attr("height", 12).attr("rx", 3).attr("fill", col(v.v));
      }
      g.append("text").attr("x", rw - 2).attr("y", y + 11).attr("text-anchor","end").attr("font-size", 11.5).attr("font-variant-numeric","tabular-nums").text(F(v.v));
    });
    document.getElementById("dash-rank-sub").innerHTML = dumb ? tr("○ до закону → ● 2028, смуга — діапазон моделі", "○ before the law → ● 2028, band = model range", "○ przed ustawą → ● 2028, pas = zakres modelu") : m.unit;
    // scatter: hours per 1000 (x) vs disease (y)
    const sc = d3.select("#dash-sc"); sc.selectAll("*").remove();
    const sw = W("dash-sc"), sh = Math.round(Math.min(360, sw * 0.8)), mg = {l: 46, r: 10, t: 10, b: 34};
    const yv = r => p.has_deaths ? r.k2 : r.k1, xb = r => r.k4, xa = r => pop1000(r, r.hours28.p50);
    const after = m.modes && md !== "before";
    const xs = d3.scaleLinear().domain([0, d3.max(rows, xb) * 1.08]).nice().range([mg.l, sw - mg.r]);
    const ys = d3.scaleLinear().domain([0, d3.max(rows, yv) * 1.1]).nice().range([sh - mg.b, mg.t]);
    const rr = d3.scaleSqrt().domain([0, d3.max(rows, r => r.pop)]).range([0, 13]);
    const ss = sc.append("svg").attr("width", sw).attr("height", sh);
    ss.append("g").attr("class","ax").attr("transform", `translate(0,${sh - mg.b})`).call(d3.axisBottom(xs).ticks(sw < 420 ? 3 : 5).tickFormat(v => fmt(v)));
    ss.append("g").attr("class","ax").attr("transform", `translate(${mg.l},0)`).call(d3.axisLeft(ys).ticks(5).tickFormat(v => fmt(v)));
    const plY = p.has_deaths ? p.poland.k2 : p.poland.k1, slope = plY / p.poland.k4, xm = xs.domain()[1];
    ss.append("line").attr("x1", xs(0)).attr("y1", ys(0)).attr("x2", xs(Math.min(xm, ys.domain()[1] / slope))).attr("y2", ys(Math.min(xm * slope, ys.domain()[1]))).attr("stroke", cssv("--ink-3")).attr("stroke-dasharray", "4 3");
    ss.append("text").attr("x", mg.l + 6).attr("y", mg.t + 10).attr("font-size", 10.5).attr("fill", cssv("--ink-3")).text(tr("↖ хвороб більше, ніж годин","↖ more disease than hours","↖ więcej chorób niż godzin"));
    ss.append("text").attr("x", sw - mg.r).attr("y", sh - 4).attr("text-anchor","end").attr("font-size", 10.5).attr("fill", cssv("--ink-3")).text(metrics(p).find(z => z.id === "hours").unit);
    rows.forEach(r => { const g = ss.append("g").attr("data-v", r.v).attr("class", "dm-pt" + (r.v === st.v ? " is-sel" : "")).style("cursor","pointer")
        .on("mousemove", e => { hl(r.v); showTip(e, tipHtml(r)); }).on("mouseleave", () => { hl(null); hideTip(); }).on("click", () => pick(r.v));
      if (after) g.append("line").attr("x1", xs(xb(r))).attr("x2", xs(xa(r))).attr("y1", ys(yv(r))).attr("y2", ys(yv(r))).attr("stroke", cssv("--ink-3")).attr("stroke-width", 1.2);
      g.append("circle").attr("cx", xs(after ? xa(r) : xb(r))).attr("cy", ys(yv(r))).attr("r", Math.max(4, rr(r.pop))).attr("fill", cssv("--q5")).attr("fill-opacity", .55).attr("stroke", cssv("--ground")).attr("stroke-width", 2);
    });
    document.getElementById("dash-sc-sub").textContent = (p.has_deaths ? tr("Смертей на 100 тис.","Deaths per 100,000","Zgonów na 100 tys.") : p.children ? tr("Проліковані діти на 1000","Treated children per 1,000","Leczone dzieci na 1000") : tr("Пацієнтів NFZ на 1000","NFZ patients per 1,000","Pacjentów NFZ na 1000")) + " · " + tr("розмір — населення; лінія — співвідношення по Польщі","size = population; line = Polish ratio","rozmiar — ludność; linia — proporcja dla Polski") + (after ? tr("; лінія від точки — утрата годин до 2028",", line from the dot = hours lost by 2028","; kreska od punktu — utrata godzin do 2028") : "");
    // card
    const r = byV[st.v], fl = r.flags;
    document.getElementById("dash-card-ttl").textContent = r.v;
    const cell = (lab, v, tag) => `<div><dt>${lab}</dt><dd>${v} ${tag || ""}</dd></div>`;
    let html = "<dl>";
    html += cell(p.children ? tr("Діти 0–17 (оцінка з вікових груп)","Children 0–17 (estimated from age bands)","Dzieci 0–17 (szacunek z grup wieku)") : tr("Населення","Population","Ludność"), fmt(r.pop), p.children ? tagE : tagF);
    if (!p.no_patients) html += cell(p.children ? tr("Проліковані на педіатричних відділеннях","Treated on paediatric wards","Leczeni na oddziałach pediatrycznych") : tr("Пацієнти NFZ, 2025 (по закладах)","NFZ patients, 2025 (by provider)","Pacjenci NFZ, 2025 (po placówkach)"), fmt(r.patients), tagF);
    if (r.deaths != null) html += cell(tr("Смерті","Deaths","Zgony") + ` ${p.deaths_year}`, `${fmt(r.deaths)} · ${n1(r.k2)} ${tr("на 100 тис.","per 100k","na 100 tys.")}`, tagF);
    if (r.cases != null) html += cell(tr("Нові випадки раку, 2023","New cancer cases, 2023","Nowe zachorowania, 2023"), `${fmt(r.cases)} · ${n1(r.k3)} ${tr("на 100 тис.","per 100k","na 100 tys.")}`, tagF);
    if (r.hosp != null) html += cell(tr("Госпіталізації за розділом МКХ, 2025","Hospitalisations, ICD chapter, 2025","Hospitalizacje, rozdział ICD, 2025"), `${fmt(r.hosp)} · ${n1(r.hosp_per_1000)} ${tr("на 1000","per 1,000","na 1000")}`, tagF);
    html += cell(tr("Лікарі спеціальності","Physicians of the specialty","Lekarze specjalności"), fmt(r.docs), tagE);
    html += cell(tr("Години NFZ на 1000 мешканців на рік","NFZ hours per 1,000 residents a year","Godz. NFZ na 1000 mieszkańców rocznie"), `${fmt(r.k4)} → ${fmt(pop1000(r, r.hours28.p50))}`, tagE);
    if (!p.no_patients) html += cell(tr("Навантаження, до → 2028","Workload, before → 2028","Obciążenie, przed → 2028"), `${n1(r.k5)} → ${n1(r.k6.p50)} (${sp(r.k7)})`, tagE);
    if (r.k8 != null) html += cell(tr("Розрив потреби, до → 2028","Need gap, before → 2028","Luka potrzeb, przed → 2028"), `${n2(r.k8)} → ${n2(r.k9.p50)} <span class="dm-q">(${tr("діапазон моделі","model range","zakres modelu")}: ${n2(r.k9.p5)}–${n2(r.k9.p95)})</span>`, tagE);
    if (r.k12) html += cell(tr("Операції у 2028","Operations in 2028","Operacje w 2028"), `−${pct(r.k12.value,1)} · ${r.k12.bottleneck === "anaest" ? tr("бракує анестезіологів","anaesthetists are the bottleneck","brakuje anestezjologów") : tr("бракує хірургів","surgeons are the bottleneck","brakuje chirurgów")}`, tagA);
    html += cell(tr("Довша черга до кінця 2028","Longer queue by end of 2028","Dłuższa kolejka do końca 2028"), UF.wk(r.wait_weeks), tagE);
    document.getElementById("dash-card").innerHTML = html + "</dl>";
    // table
    const cols = [["v", tr("Воєводство","Voivodeship","Województwo"), r => r.v, x => x],
      ["pop", p.children ? tr("Діти","Children","Dzieci") : tr("Населення","Population","Ludność"), r => r.pop, fmt],
      ...(p.no_patients ? [] : [["patients", p.children ? tr("Проліковані","Treated","Leczeni") : tr("Пацієнти NFZ","NFZ patients","Pacjenci NFZ"), r => r.patients, fmt]]),
      ...(p.has_deaths ? [["deaths", tr("Смерті","Deaths","Zgony"), r => r.deaths, fmt]] : []),
      ["docs", tr("Лікарі","Physicians","Lekarze") + (p.level === "B" ? "*" : ""), r => r.docs, fmt],
      ["k4", tr("Год/1000","Hours/1000","Godz./1000"), r => r.k4, fmt],
      ...(p.no_patients ? [] : [["k5", tr("Навант.","Workload","Obciąż."), r => r.k5, n1], ["k6", tr("Навант. 2028","Workload 2028","Obciąż. 2028"), r => r.k6.p50, n1]]),
      ...(p.has_gap ? [["k8", tr("Розрив","Gap","Luka"), r => r.k8, n2], ["k9", tr("Розрив 2028","Gap 2028","Luka 2028"), r => r.k9.p50, n2]] : []),
      ...(p.surg ? [["k12", tr("Операції","Operations","Operacje"), r => -r.k12.value, v => pct(v,1)]] : [])];
    const sc0 = st.sort && cols.find(c => c[0] === st.sort.k) ? st.sort : {k: p.has_gap ? "k8" : p.no_patients ? "k4" : "k5", d: -1};
    const tr2 = rows.slice().sort((a, b) => { const c = cols.find(c => c[0] === sc0.k)[2]; const A = c(a), B = c(b); return (typeof A === "string" ? A.localeCompare(B, LOC) : A > B ? 1 : A < B ? -1 : 0) * sc0.d; });
    const tbl = document.getElementById("dash-tbl");
    tbl.innerHTML = "<thead><tr>" + cols.map(c => `<th class="${c[0] === "v" ? "" : "n"}" data-k="${c[0]}" style="cursor:pointer">${c[1]}${c[0] === sc0.k ? (sc0.d > 0 ? " ▲" : " ▼") : ""}</th>`).join("") + "</tr></thead><tbody>"
      + tr2.map(r => `<tr data-v="${r.v}" class="${r.v === st.v ? "is-sel" : ""}">` + cols.map(c => `<td class="${c[0] === "v" ? "" : "n"}">${c[3](c[2](r))}</td>`).join("") + "</tr>").join("") + "</tbody>";
    tbl.querySelectorAll("th").forEach(th => th.onclick = () => { const k2 = th.dataset.k; st.sort = {k: k2, d: sc0.k === k2 ? -sc0.d : -1}; draw(); });
    tbl.querySelectorAll("tbody tr").forEach(trr => { trr.onclick = () => pick(trr.dataset.v); trr.style.cursor = "pointer"; });
    document.getElementById("dash-csv").onclick = () => {
      const csv = [cols.map(c => c[1]).join(";")].concat(tr2.map(r => cols.map(c => c[2](r)).join(";"))).join("\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + csv], {type: "text/csv"})); a.download = `dash-${p.id}.csv`; a.click(); };
    // lead sentence (live): biggest gap in 2028 among the main pairs with deaths
    const lead = document.getElementById("dash-lead");
    if (lead && !lead.dataset.done){
      const cands = DS.pairs.filter(q => q.main && q.has_gap).map(q => { const top = q.rows.slice().sort((a, b) => b.k9.p50 - a.k9.p50)[0]; return [q, top]; }).sort((a, b) => b[1].k9.p50 - a[1].k9.p50)[0];
      if (cands){ const [q, t] = cands; lead.innerHTML = tr(`Найбільший розрив у 2028 році серед головних пар — <b>${NAMES[q.id][0].toLowerCase()}</b> у воєводстві <b>${t.v}</b>: ${n2(t.k9.p50)} (до закону ${n2(t.k8)}). Оберіть хворобу й воєводство, щоб побачити решту.`, `The largest gap in 2028 among the main pairs is <b>${NAMES[q.id][0].toLowerCase()}</b> in <b>${t.v}</b>: ${n2(t.k9.p50)} (before the law ${n2(t.k8)}). Pick a disease and a voivodeship to see the rest.`, `Największa luka w 2028 roku wśród głównych par to <b>${NAMES[q.id][0].toLowerCase()}</b> w województwie <b>${locPl(t.v)}</b>: ${n2(t.k9.p50)} (przed ustawą ${n2(t.k8)}). Wybierz chorobę i województwo, by zobaczyć resztę.`) + " " + tagE; lead.dataset.done = 1; }
    }
  }
  draw();
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 200); });
})();

/* ---------- v2.1: rate share, v1→v2 decomposition, typography ---------- */
(function(){
  if (S.loss_rate_mln && S.doctor_nfz_income_mln) { const sh = S.loss_rate_mln.p50 / S.doctor_nfz_income_mln.p50;
    document.querySelectorAll(".js-rate-share").forEach(el => el.textContent = tr("близько ", "about ", "około ") + pct(sh, 0)); }
  const X = D.exp, host = document.getElementById("decomp");
  if (X && host) {
    const pp = q => `${pct(q.p50)}<br><small style="color:var(--ink-3)">${pct(q.p5)} – ${pct(q.p95)}</small>`;
    // paired differences in percentage points; a value that rounds to 0.0 is shown without a sign
    const ppn = v => { const r = Math.round(v * 1000) / 10; const t = Math.abs(r).toLocaleString(LOC, {minimumFractionDigits: 1, maximumFractionDigits: 1});
      return (r > 0 ? "+" : r < 0 ? "−" : "") + t + tr(" п.п.", " pp", " pkt proc."); };
    const pd = q => `${ppn(q.p50)}<br><small style="color:var(--ink-3)">${ppn(q.p5)} … ${ppn(q.p95)}</small>`;
    const ST = [
      ["forced", tr("Лише те, що вимагає закон: години понад 2 етати, оплата за новими ставками", "Only what the law forces: hours above 2 FTEs, pay at the new rates", "Tylko to, co wymusza ustawa: godziny ponad 2 etaty, płaca według nowych stawek")],
      ["quarter", tr("+ договори менше ¼ етату в лікарнях", "+ hospital contracts below ¼ FTE", "+ umowy szpitalne poniżej ¼ etatu")],
      ["react", tr("+ реакції лікарів (приватне, вихід з NFZ, еластичність)", "+ physicians' reactions (private, exit from the NFZ, elasticity)", "+ reakcje lekarzy (prywatne, wyjście z NFZ, elastyczność)")],
      ["demand", tr("+ попит пацієнтів: непродані години частково повертаються", "+ patient demand: unsold hours partly return", "+ popyt pacjentów: niesprzedane godziny częściowo wracają")],
      ["noncompl", tr("+ обхід і відступи (не змінюють договорів, відступ Президента NFZ)", "+ workarounds and waivers (contracts unchanged, NFZ President waiver)", "+ obejścia i odstępstwa (umowy bez zmian, zgoda Prezesa NFZ)")],
      ["full", tr("+ заміни закладами = повна модель", "+ replacement by providers = full model", "+ zastępstwa w placówkach = pełny model")],
    ];
    const OA = [
      ["intent", tr("без розриву «намір → дія» (PRI-29 = 1)", "no intention–action gap (PRI-29 = 1)", "bez luki „zamiar → działanie” (PRI-29 = 1)")],
      ["repl", tr("без замін закладами", "no replacement by providers", "bez zastępstw w placówkach")],
      ["sev", tr("усі зачеплені переходять до етапу вибору (PRI-24 → 0)", "All eligible physicians reach the choice stage (PRI-24 → 0)", "Wszyscy objęci tym mechanizmem przechodzą do etapu wyboru (PRI-24 → 0)")],
      ["unsold", tr("непродані години не повертаються (PRI-28 = 0)", "unsold hours do not return (PRI-28 = 0)", "niesprzedane godziny nie wracają (PRI-28 = 0)")],
      ["nc", tr("без обходу й відступів", "no workarounds or waivers", "bez obejść i odstępstw")],
      ["allow", tr("без додаткових надбавок (PRI-16 = 0)", "no extra allowances (PRI-16 = 0)", "bez dodatkowych dodatków (PRI-16 = 0)")],
      ["short", tr("без коротких договорів (PRI-32 = 0)", "no short contracts (PRI-32 = 0)", "bez krótkich umów (PRI-32 = 0)")],
      ["subcontract", tr("без субпідряду в діагностиці (PRI-27 = 0)", "no subcontracting in diagnostics (PRI-27 = 0)", "bez podwykonawstwa w diagnostyce (PRI-27 = 0)")],
      ["pct", tr("без окремої ставки «за процедуру» (PRI-26 = 1)", "no separate per-procedure rate (PRI-26 = 1)", "bez osobnej stawki „za procedurę” (PRI-26 = 1)")],
    ];
    const th = (a, b, c) => `<thead><tr><th>${a}</th><th class="n">${b}</th><th class="n">${c}</th></tr></thead>`;
    const t1 = `<table class="ml-tbl">${th(tr("Крок (кумулятивно)", "Step (cumulative)", "Krok (narastająco)"), tr("Брутто", "Gross", "Brutto"), tr("Нетто, 2028", "Net, 2028", "Netto, 2028"))}<tbody>${ST.map(([k, l]) => `<tr${k === "full" ? ' style="font-weight:600"' : ""}><td>${l}</td><td class="n">${pp(X.steps[k].gross_loss_share)}</td><td class="n">${pp(X.steps[k].net_loss_share_2028)}</td></tr>`).join("")}</tbody></table>`;
    const t2 = `<table class="ml-tbl" style="margin-top:14px">${th(tr("Вимкнено лише один механізм", "One mechanism switched off", "Wyłączony jeden mechanizm"), tr("Нетто, 2028", "Net, 2028", "Netto, 2028"), tr("Медіана парних різниць, п.п. (P5–P95)", "Median paired difference, pp (P5–P95)", "Mediana różnic parowanych, pkt proc. (P5–P95)"))}<tbody><tr style="font-weight:600"><td>${tr("Повна модель", "Full model", "Pełny model")}</td><td class="n">${pp(X.full)}</td><td class="n">—</td></tr>${OA.map(([k, l]) => `<tr><td>${l}</td><td class="n">${pp(X.oat[k].level)}</td><td class="n">${pd(X.oat[k].diff)}</td></tr>`).join("")}</tbody></table>`;
    const mx = h => `<table class="ml-tbl" style="margin-top:8px"><thead><tr><th>${tr("намір → дія ↓ · заміни 2028 →", "intention → action ↓ · replacement 2028 →", "zamiar → działanie ↓ · zastępstwa 2028 →")}</th>${X.meta.grid_repl.map(r => `<th class="n">${pct(r, 0)}</th>`).join("")}</tr></thead><tbody>${X.meta.grid_intent.map((i, a) => `<tr><td>${pct(i, 0)}</td>${X.matrix[h][a].map(v => `<td class="n">${pct(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    const t3 = `<div class="ml-two" style="margin-top:14px"><div><div class="ml-sub">${tr("Приватні години враховуються в ліміті годин", "Private hours count towards the hours cap", "Godziny prywatne wliczają się do limitu godzin")} (${X.matrix_n["True"]} ${tr("прогонів","runs","przebiegów")})</div>${mx("True")}</div><div><div class="ml-sub">${tr("Лише години NFZ", "NFZ hours only", "Tylko godziny NFZ")} (${X.matrix_n["False"]} ${tr("прогонів","runs","przebiegów")})</div>${mx("False")}</div></div>`;
    host.innerHTML = t1 + t2 + `<div class="ml-ttl" style="margin-top:16px">${tr("Два головні припущення разом: втрата годин NFZ у 2028, медіана", "The two main assumptions together: NFZ hours lost in 2028, median", "Dwa główne założenia razem: utrata godzin NFZ w 2028, mediana")}</div>` + t3 +
      `<div class="ml-cap">${tr(`Окремий парний експеримент: ${fmt(X.meta.n_kept)} прийнятих розіграшів із ${fmt(X.meta.n_draws)} × ${fmt(X.meta.n_agents)} лікарів, ті самі параметри й зерна в кожному рядку; матриця — ${fmt(X.meta.n_grid)} з них. Медіана, під нею P5–P95 за сценаріями. Різниці рахуються в кожному розіграші окремо (у процентних пунктах), а в таблиці — їхня медіана; тому вона не мусить дорівнювати різниці медіан двох стовпців. 0,0 п.п. — округлення, а не відсутність впливу; вимкнення PRI-32 стосується годин нетто, а не кількості зачеплених. Матриця — перші ${fmt(X.meta.n_grid)} прийнятих розіграшів із ${fmt(X.meta.n_kept)}, ті самі в межах кожної панелі (${X.matrix_n["True"]} і ${X.matrix_n["False"]}); різниця між панелями — не парне порівняння. Перша таблиця кумулятивна, тож внесок кроку залежить від порядку; друга вимикає кожен механізм поодинці.`, `A separate paired experiment: ${fmt(X.meta.n_kept)} accepted draws of ${fmt(X.meta.n_draws)} × ${fmt(X.meta.n_agents)} physicians, the same parameters and seeds in every row; the matrix uses ${fmt(X.meta.n_grid)} of them. Median, with P5–P95 across scenarios below. Differences are computed within each draw (in percentage points) and the table shows their median, so it need not equal the difference between the medians of the two columns. 0.0 pp is a rounded value, not evidence of no effect; switching off PRI-32 concerns net hours, not the number of physicians affected. The matrix uses the first ${fmt(X.meta.n_grid)} accepted draws of ${fmt(X.meta.n_kept)}, the same draws within each panel (${X.matrix_n["True"]} and ${X.matrix_n["False"]}); differences between the panels are not a paired contrast. The first table is cumulative, so a step's contribution depends on the order; the second switches each mechanism off alone.`, `Osobny eksperyment parowany: ${fmt(X.meta.n_kept)} przyjętych losowań z ${fmt(X.meta.n_draws)} × ${fmt(X.meta.n_agents)} lekarzy, te same parametry i ziarna w każdym wierszu; macierz — ${fmt(X.meta.n_grid)} z nich. Mediana, pod nią P5–P95 według scenariuszy. Różnice liczone są w każdym losowaniu osobno (w punktach procentowych), a tabela podaje ich medianę, więc nie musi ona równać się różnicy median obu kolumn. 0,0 pkt proc. to wartość zaokrąglona, a nie dowód braku wpływu; wyłączenie PRI-32 dotyczy godzin netto, a nie liczby objętych. Macierz to pierwsze ${fmt(X.meta.n_grid)} przyjętych losowań z ${fmt(X.meta.n_kept)}, te same w obrębie każdego panelu (${X.matrix_n["True"]} i ${X.matrix_n["False"]}); różnice między panelami nie są kontrastem parowanym. Pierwsza tabela jest narastająca, więc wkład kroku zależy od kolejności; druga wyłącza każdy mechanizm osobno.`)} ${tagE}</div>`;
  }
  // "13 tys.." → "13 tys." where a number ending in an abbreviation meets the sentence's full stop
  const fix = () => { const wk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = wk.nextNode())) { if (/(tys|mln|mld|тис|млн|млрд|mies|tyg|міс|тиж)\.$/.test(n.textContent)) { const nx = n.nextSibling || n.parentNode.nextSibling;
        const t = nx && nx.nodeType === 3 ? nx : (nx && nx.firstChild && nx.firstChild.nodeType === 3 ? null : null); if (t && t.textContent.startsWith(".")) t.textContent = t.textContent.slice(1); }
      n.textContent = n.textContent.replace(/(tys|mln|mld|тис|млн|млрд)\.\./g, "$1."); } };
  fix(); setTimeout(fix, 1500);
})();

})();
