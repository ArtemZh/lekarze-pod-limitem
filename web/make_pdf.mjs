// Print the article as a document (A4, title page, contents, page numbers) — not a screenshot of the web page.
// Needs Chrome with remote debugging:  "Google Chrome" --headless=new --remote-debugging-port=9333 --user-data-dir=/tmp/chr
// Usage: node web/make_pdf.mjs <article URL> <out.pdf> [port] [standard|medrxiv]
//   ?lang=en in the URL → English; "medrxiv" → IMRaD edition with STRESS-ABS and ODD supplements (English only)
import fs from "fs";
import {abstract, MEDRXIV, frozen} from "./pdf_extra.mjs";
import {FIX, WORDS, CITE} from "./pdf_fix.mjs";
const [,, url, out, port = "9333", ED = "standard"] = process.argv;
const LG = (new URL(url).searchParams.get("lang") || "pl") === "en" ? "en" : "pl";
const S = {
  pl: {kick: "Raport badawczy · wersja 3.3 · 14 grudnia 2026", v1: "", title: "Limity czasu pracy i wynagrodzeń lekarzy w Polsce", sub: "Mikrosymulacja ekspozycji i zmian podaży godzin finansowanych przez NFZ",
       abs: "Streszczenie", mat: "Materiały", online: "Artykuł online z interaktywnymi wykresami", dash: "Dashboard z 1860 przebiegami modelu (z 2000 wylosowanych)",
       code: "Kod źródłowy modelu i wyniki", data: "Zbiór danych (ZIP, 26 MB)", toc: "Spis treści", shown: "Pokazano",
       calc: '<p>Kalkulator jest interaktywny i działa tylko w wersji online: <a href="https://artemzh.github.io/lekarze-pod-limitem/#calc">artemzh.github.io/lekarze-pod-limitem/#calc</a>. Można w nim wpisać własne umowy i sprawdzić, czy obejmą je limity.</p><p><b>Przykład.</b> Lekarz ma jedną umowę cywilnoprawną z NFZ na pełny etat (167 godz. miesięcznie) po 300 zł za godzinę, czyli 50 200 zł. Limit 8 płac minimalnych na etat to 39 600 zł (ok. 237 zł za godzinę), więc za tę samą pracę dostanie o 10 600 zł mniej (−21%). Jeśli ma drugą umowę na 80 godz. po 300 zł (24 000 zł), limit dla niej liczy się proporcjonalnie do etatu: łącznie dostanie 58 532 zł zamiast 74 200 zł. Limit godzin (2 etaty) go nie obejmuje: 247 godz. to mniej niż 335.</p>',
       hint: "najedź|kliknij|przesuń", foot: "Limity czasu pracy i wynagrodzeń lekarzy · mikrosymulacja · 14.12.2026"},
  en: {kick: "Research report · version 3.3 · 14 December 2026", v1: "", title: "Working-time and pay caps for physicians in Poland", sub: "A scenario-based microsimulation of exposure and publicly funded working hours",
       abs: "Abstract", mat: "Materials", online: "Online article with interactive charts", dash: "Dashboard with 1,860 model runs (of 2,000 drawn)",
       code: "Model source code and results", data: "Dataset (ZIP, 26 MB)", toc: "Contents", shown: "Shown",
       calc: '<p>The calculator is interactive and works only online: <a href="https://artemzh.github.io/lekarze-pod-limitem/?lang=en#calc">artemzh.github.io/lekarze-pod-limitem/#calc</a>. You can enter your own contracts and check whether the caps apply.</p><p><b>Example.</b> A physician has one civil-law contract with an NFZ facility for a full-time post (167 hours a month) at PLN 300 per hour, i.e. PLN 50,200. The cap of 8 minimum wages per full-time post is PLN 39,600 (about PLN 237 per hour), so for the same work they receive PLN 10,600 less (−21%). With a second contract for 80 hours at PLN 300 (PLN 24,000), its cap is pro rata to the post: in total they receive PLN 58,532 instead of PLN 74,200. The hours cap (2 full-time posts) does not apply: 247 hours is less than 335.</p>',
       hint: "hover|click|drag|\\bmove the\\b", foot: "Working-time and pay caps for physicians in Poland · microsimulation · 14.12.2026"}
}[LG];
S.ed = ED; S.absHTML = abstract(LG); S.fix = FIX[LG]; S.w = WORDS[LG]; S.cite = CITE;
if (ED === "medrxiv") { if (LG !== "en") throw new Error("medRxiv edition is English only: add ?lang=en");
  Object.assign(S, {kick: "Preprint · medRxiv edition · version 3.3 · 14 December 2026", foot: "Working-time and pay caps for physicians in Poland · simulation study · preprint, not peer-reviewed",
    mx: {title: MEDRXIV.title, sub: MEDRXIV.sub, parts: MEDRXIV.parts, drop: MEDRXIV.drop, fit: MEDRXIV.fit, aim: MEDRXIV.aim, design: MEDRXIV.design, stress: MEDRXIV.stress(), odd: MEDRXIV.odd(), frozen: frozen()}}); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const t = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x => x.type === "page");
const ws = new WebSocket(t.webSocketDebuggerUrl); let id = 0; const pend = {};
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
await new Promise(r => ws.onopen = r);
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({id: i, method, params})); });
const ev = async expr => { const r = await send("Runtime.evaluate", {expression: expr, awaitPromise: true, returnByValue: true}); if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails)); return r.result?.result?.value; };

// 680 CSS px ≈ the A4 text column (174 mm), so charts are drawn at their printed width
await send("Emulation.setDeviceMetricsOverride", {width: 680, height: 1100, deviceScaleFactor: 1, mobile: false});
await send("Emulation.setEmulatedMedia", {media: "print"});
await send("Page.enable");
await send("Page.navigate", {url}); await sleep(7000);
await send("Emulation.setEmulatedMedia", {media: "screen"});   // charts measure in screen mode
await ev(`(async () => {
  const H = document.body.scrollHeight; for (let y = 0; y < H; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 80)); } scrollTo(0, 0);
  dispatchEvent(new Event("resize")); await new Promise(r => setTimeout(r, 800));
})()`);
const info = await ev(`(() => { const S = ${JSON.stringify(S)};
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hero = $(".ml-hero"), links = $(".ml-links"), lede = $(".lede"), meta = $(".ml-meta");
  const secs = $$("section.sec");
  // title page
  const tp = document.createElement("div"); tp.className = "doc-title";
  const au = $("#about p");
  tp.innerHTML = '<div class="doc-kick">' + S.kick + '</div>'
    + '<h1>' + (S.mx ? S.mx.title : S.title) + '</h1><p class="doc-sub">' + (S.mx ? S.mx.sub : S.sub) + '</p>'
    + (au ? '<div class="doc-abs">' + au.outerHTML + (S.v1 ? '<p class="doc-meta">' + S.v1 + '</p>' : '') + '</div>' : '')
    + '<div class="doc-abs"><div class="doc-h">' + S.abs + '</div>' + S.absHTML + '</div>'
    + '<div class="doc-meta">' + meta.textContent + '</div>'
    + '<div class="doc-links"><div class="doc-h">' + S.mat + '</div><ul>'
    + '<li>' + S.online + ': <a href="https://artemzh.github.io/lekarze-pod-limitem/">artemzh.github.io/lekarze-pod-limitem</a></li>'
    + '<li>' + S.dash + ': <a href="https://artemzh.github.io/lekarze-pod-limitem/dashboard.html">artemzh.github.io/lekarze-pod-limitem/dashboard.html</a></li>'
    + '<li>' + S.code + ': <a href="https://github.com/ArtemZh/lekarze-pod-limitem">github.com/ArtemZh/lekarze-pod-limitem</a></li>'
    + '<li>' + S.data + ': <a href="https://drive.google.com/file/d/1PcDMWhAN25vMBVeKR84qcAMGkXE7uysG/view?usp=sharing">Google Drive, datasets.zip</a></li></ul></div>';
  const main = $("main") || document.body;
  const item = s => { const h = $("h2", s); const n = $(".num", h)?.textContent || ""; return '<li><a href="#' + s.id + '"><span>' + n + '</span>' + h.textContent.replace(n, "") + '</a></li>'; };
  const toc = document.createElement("nav"); toc.className = "doc-toc";
  if (S.mx) {
    // IMRaD: wrap the existing sections into parts; original numbers stay, so cross-references in the text still work
    const anchor = secs[0]; const host = anchor.parentNode;
    const gen = {design: S.mx.design, stress: S.mx.stress, odd: S.mx.odd, aim: S.mx.aim, frozen: S.mx.frozen};
    let tocH = "";
    const renum = {}; let sn = 3;   // S1–S3 are generated (STRESS, ODD, frozen forecast)
    S.mx.parts.forEach(([title, ids], pi) => { let pn = 0;
      const part = document.createElement("div"); part.className = "doc-part"; part.id = "part" + pi;
      part.innerHTML = '<h2 class="doc-parth">' + title + '</h2>'; host.insertBefore(part, anchor);
      let sub = "";
      ids.forEach(id => {
        const lab = {design: "Study design and reporting", method: "Method in detail", stress: "S1 STRESS-ABS checklist", odd: "S2 ODD summary", frozen: "S3 Forecast frozen on 12.12.2026", aim: "Aim of the study", fit: S.mx.fit.title}[id.slice(1)];
        if (id === "@fit") {
          // results that sit in Methods sections 02 and 04 on the web page
          const g = document.createElement("div"); g.className = "doc-gen doc-fit"; g.id = "gen-fit";
          g.innerHTML = '<h3>' + lab + '</h3><div class="ml-prose"><p>' + S.mx.fit.note + '</p></div>'; part.appendChild(g);
          S.mx.fit.move.forEach(sel => {
            if (sel === "@NIL") { const h = $$("h3").find(x => /Comparison with the NIL survey/.test(x.textContent)); if (h) { const nx = h.nextElementSibling; const box = document.createElement("div"); box.className = "ml-prose"; box.appendChild(h); if (nx && nx.tagName === "P") box.appendChild(nx); g.appendChild(box); } }
            else { const e = document.querySelector(sel)?.closest(".ml-fig"); if (e) g.appendChild(e); }
          });
          sub += '<li><a href="#gen-fit"><span></span>' + lab + '</a></li>'; return;
        }
        if (id === "@method") { const m = document.getElementById("method"); const d = m && m.closest("details"); if (d) { d.id = "gen-method"; part.appendChild(d); sub += '<li><a href="#gen-method"><span></span>' + lab + '</a></li>'; } return; }
        if (id[0] === "@") { const g = document.createElement("div"); g.className = "ml-prose doc-gen"; g.id = "gen-" + id.slice(1); g.innerHTML = (id === "@design" ? "<h3>" + lab + "</h3>" : "") + gen[id.slice(1)]; part.appendChild(g); sub += '<li><a href="#gen-' + id.slice(1) + '"><span></span>' + lab + '</a></li>'; return; }
        const s = document.getElementById(id); if (!s) return; part.appendChild(s);
        // the web page's section numbers (02 → 04 → 12 …) mean nothing in IMRaD order: renumber by part
        const num = $(".num", $("h2", s)); const sup = pi === S.mx.parts.length - 1;
        const nlab = sup ? "S" + (++sn) : (pi + 1) + "." + (++pn);
        if (num) { renum[num.textContent.trim()] = nlab; num.textContent = nlab; }
        sub += item(s);
      });
      tocH += '<li class="doc-tocpart"><a href="#part' + pi + '">' + title + '</a></li>' + sub;
    });
    S.mx.drop.forEach(id => { const e = document.getElementById(id); if (e) e.hidden = true; });
    // cross-references: "section 06·1" → new label; in the generated STRESS/ODD tables every bare section number
    const RN = /\\b(sections?|Sections?)( and| to|,)? (\\d\\d(?:·\\d)?)/g;
    const mapTxt = (root, bare) => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let nd; const L = [];
      while ((nd = w.nextNode())) L.push(nd);
      L.forEach(nd => { let s = nd.data.replace(/\\b(sections?|Sections?) (\\d\\d(?:·\\d)?)(–| and |, )(\\d\\d(?:·\\d)?)/g, (m, a, x, sep, y) => a + " " + (renum[x] || x) + sep + (renum[y] || y));
        s = s.replace(RN, (m, a, b, c) => renum[c] ? a + (b || "") + " " + renum[c] : m);
        if (bare) s = s.replace(/\\((\\d\\d(?:·\\d)?)((?:[,;] \\d\\d(?:·\\d)?)*)([;)])/g, (m, a, b, c) => "(" + [a, ...b.split(/[,;] /).filter(Boolean)].map(x => renum[x] || x).join(", ") + c);
        nd.data = s; }); };
    $$("section.sec, .doc-gen, #gen-method").forEach(e => mapTxt(e, !!e.closest("#gen-stress, #gen-odd, #gen-fit") && !!e.closest("#gen-stress, #gen-odd")));
    toc.innerHTML = '<div class="doc-h">' + S.toc + '</div><ol>' + tocH + '</ol>';
  } else {
    toc.innerHTML = '<div class="doc-h">' + S.toc + '</div><ol>' + secs.map(item).join("") + '</ol>';
  }
  main.prepend(toc); main.prepend(tp);
  const calc = $("#calc");
  if (calc) { const h = $("h2", calc); calc.innerHTML = (h ? h.outerHTML : "") + S.calc; }
  [hero, links, lede, meta, $(".topbar"), $("#mlTip")].forEach(e => e && e.remove());
  $$(".ml-img, .ml-aifig, .ml-aitag, .hero3__img").forEach(e => e.remove());
  // interactive controls → plain text of what is shown
  $$("select").forEach(s => { const lb = s.closest("label")?.querySelector("span")?.textContent; const sp = document.createElement("span"); sp.className = "doc-shown"; sp.textContent = (lb ? lb + ": " : "") + s.options[s.selectedIndex]?.text; (s.closest("label") || s).replaceWith(sp); });
  $$(".ml-seg").forEach(g => { const on = g.querySelector('[aria-pressed="true"]'); const sp = document.createElement("span"); sp.className = "doc-shown"; sp.textContent = on ? on.textContent : ""; g.replaceWith(sp); });
  // one static line per figure: which variant is printed, the rest is online
  const groups = new Map(); $$(".doc-shown").forEach(sp => { const k = sp.closest(".ml-fig") || sp.parentElement; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(sp); });
  groups.forEach((sps, k) => { const txt = sps.map(x => x.textContent.trim()).filter(Boolean).join("; "); const line = document.createElement("div"); line.className = "doc-shown";
    line.textContent = txt ? S.w.printed + ": " + txt + " (" + S.w.other + ")." : ""; sps[0].replaceWith(line); sps.slice(1).forEach(x => x.remove());
    $$(".ml-controls", k).forEach(c => { const t = c.textContent.trim(); if (!t || /^[^:]*:$/.test(t)) c.remove(); }); });
  $$("button, input, .ml-dash-csv").forEach(e => e.remove());
  $$("details").forEach(d => { const box = document.createElement("div"); const s = d.querySelector("summary"); if (s) { const h = document.createElement("h3"); h.textContent = s.textContent; box.appendChild(h); s.remove(); } while (d.firstChild) box.appendChild(d.firstChild); d.replaceWith(box); });
  // interactive wording → static wording (PDF only)
  $$("p, .ml-sub, .ml-cap, .trap, li").forEach(e => S.fix.forEach(([a, b]) => { if (e.innerHTML.includes(a)) e.innerHTML = e.innerHTML.split(a).join(b); }));
  const foot = $("#foot"), ab = $("#about"); if (foot && ab) ab.appendChild(foot);
  // drop hover/click hints, they mean nothing on paper
  $$(".ml-sub, .ml-cap, .ml-fine, p").forEach(e => { const HR = new RegExp(S.hint, "i"); if (HR.test(e.textContent) && e.children.length < 4) {
    e.innerHTML = e.innerHTML.split(/(?<=[.;])\\s+/).filter(x => !HR.test(x)).join(" ").replace(/;\\s*$/, "."); } });
  $$(".ml-scroll").forEach(e => e.style.overflow = "visible");
  // numbered figures and tables, in final document order
  let nf = 0, nt = 0;
  $$(".ml-fig").filter(f => !f.closest("[hidden]") && $(".ml-ttl", f)).forEach(f => { const isT = $("table", f) && !$("svg, canvas", f); const t = $(".ml-ttl", f);
    t.innerHTML = '<span class="doc-fn">' + (isT ? S.w.tab + " " + (++nt) : S.w.fig + " " + (++nf)) + '.</span> ' + t.innerHTML; });
  // numbered citations: [n] after the first mention of a source in each paragraph; numbers looked up in the source list
  const lis = $$("#src ol li"); const num = {}, miss = [];
  S.cite.forEach(([k, , li]) => { const re = new RegExp(li); const i = lis.findIndex(x => re.test(x.textContent)); if (i < 0) miss.push(k); else num[k] = i + 1; });
  $$(".doc-gen").forEach(g => { g.innerHTML = g.innerHTML.replace(/\\{([^}]+)\\}/g, (m, k) => num[k] ? " [" + num[k] + "]" : m).replace(/\\] \\[/g, ", "); });
  let nc = 0;
  $$("section.sec p, section.sec .ml-cap, section.sec li, section.sec .trap").filter(e => !e.closest("#src") && !e.closest(".doc-gen:not(.doc-fit)") && !e.closest("[hidden]")).forEach(e => {
    S.cite.forEach(([k, txt]) => { if (!num[k]) return; const re = new RegExp(txt); if (!re.test(e.textContent)) return;
      const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { if (n.parentElement.closest("a, .badge, .doc-cite")) continue; const m = re.exec(n.data); if (!m) continue;
        const after = n.splitText(m.index + m[0].length); const c = document.createElement("span"); c.className = "doc-cite"; c.textContent = " [" + num[k] + "]"; after.parentNode.insertBefore(c, after); nc++; break; } });
  });
  document.body.classList.add("doc");
  return {sections: $$("section.sec").length, parts: $$(".doc-part").length, figs: nf, tabs: nt, cites: nc, missing: miss};
})()`);
const css = fs.readFileSync(new URL("./pdf.css", import.meta.url), "utf8");
await ev(`(() => { const s = document.createElement("style"); s.textContent = ${JSON.stringify(css)}; document.head.appendChild(s); })()`);
await sleep(1500);
const foot = `<div style="font:7.5pt 'Helvetica Neue',Arial,sans-serif;color:#7a808c;width:100%;padding:0 18mm;display:flex;justify-content:space-between"><span>${S.foot}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`;
const r = await send("Page.printToPDF", {printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: "<div></div>", footerTemplate: foot, generateDocumentOutline: true, generateTaggedPDF: true});
if (!r.result) throw new Error(JSON.stringify(r));
fs.writeFileSync(out, Buffer.from(r.result.data, "base64")); console.log("ok", out, JSON.stringify(info)); ws.close();
