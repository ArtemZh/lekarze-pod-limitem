// Print the article as a document (A4, title page, contents, page numbers) — not a screenshot of the web page.
// Needs Chrome with remote debugging:  "Google Chrome" --headless=new --remote-debugging-port=9333 --user-data-dir=/tmp/chr
// Usage: node web/make_pdf.mjs <article URL> <out.pdf> [port]
import fs from "fs";
const [,, url, out, port = "9333"] = process.argv;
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
const info = await ev(`(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hero = $(".ml-hero"), links = $(".ml-links"), lede = $(".lede"), meta = $(".ml-meta");
  const secs = $$("section.sec");
  // title page
  const tp = document.createElement("div"); tp.className = "doc-title";
  const au = $("#about p");
  tp.innerHTML = '<div class="doc-kick">Raport badawczy · wersja 2.3 · 13 grudnia 2026</div>'
    + '<h1>' + $("h1", hero).textContent + '</h1><p class="doc-sub">' + $(".hero3__sub", hero).textContent + '</p>'
    + (au ? '<div class="doc-abs">' + au.outerHTML + '<p class="doc-meta">Wersja 1 z 12.12.2026 pozostaje dostępna w repozytorium (tag v1-2026-12-12); lista zmian — rozdział 09, historia wersji — rozdział 13.</p></div>' : '')
    + '<div class="doc-abs"><div class="doc-h">Streszczenie</div>' + lede.outerHTML + '</div>'
    + '<div class="doc-meta">' + meta.textContent + '</div>'
    + '<div class="doc-links"><div class="doc-h">Materiały</div><ul>'
    + '<li>Artykuł online z interaktywnymi wykresami: <a href="https://artemzh.github.io/lekarze-pod-limitem/">artemzh.github.io/lekarze-pod-limitem</a></li>'
    + '<li>Dashboard z 1990 przebiegami modelu (z 2000 wylosowanych): <a href="https://artemzh.github.io/lekarze-pod-limitem/dashboard.html">artemzh.github.io/lekarze-pod-limitem/dashboard.html</a></li>'
    + '<li>Kod źródłowy modelu i wyniki: <a href="https://github.com/ArtemZh/lekarze-pod-limitem">github.com/ArtemZh/lekarze-pod-limitem</a></li>'
    + '<li>Zbiór danych (ZIP, 26 MB): <a href="https://drive.google.com/file/d/1PcDMWhAN25vMBVeKR84qcAMGkXE7uysG/view?usp=sharing">Google Drive, datasets.zip</a></li></ul></div>';
  const toc = document.createElement("nav"); toc.className = "doc-toc";
  toc.innerHTML = '<div class="doc-h">Spis treści</div><ol>' + secs.map(s => { const h = $("h2", s); const n = $(".num", h)?.textContent || ""; return '<li><a href="#' + s.id + '"><span>' + n + '</span>' + h.textContent.replace(n, "") + '</a></li>'; }).join("") + '</ol>';
  const main = $("main") || document.body;
  main.prepend(toc); main.prepend(tp);
  const calc = $("#calc");
  if (calc) { const h = $("h2", calc); calc.innerHTML = (h ? h.outerHTML : "") + '<p>Kalkulator jest interaktywny i działa tylko w wersji online: <a href="https://artemzh.github.io/lekarze-pod-limitem/#calc">artemzh.github.io/lekarze-pod-limitem/#calc</a>. Można w nim wpisać własne umowy i sprawdzić, czy obejmą je limity.</p><p><b>Przykład.</b> Lekarz ma jedną umowę cywilnoprawną z NFZ na pełny etat (167 godz. miesięcznie) po 300 zł za godzinę, czyli 50 200 zł. Limit 8 płac minimalnych na etat to 39 600 zł (ok. 237 zł za godzinę), więc za tę samą pracę dostanie o 10 600 zł mniej (−21%). Jeśli ma drugą umowę na 80 godz. po 300 zł (24 000 zł), limit dla niej liczy się proporcjonalnie do etatu: łącznie dostanie 58 532 zł zamiast 74 200 zł. Limit godzin (2 etaty) go nie obejmuje: 247 godz. to mniej niż 335.</p>'; }
  [hero, links, lede, meta, $(".topbar"), $("#mlTip")].forEach(e => e && e.remove());
  $$(".ml-img, .ml-aifig, .ml-aitag, .hero3__img").forEach(e => e.remove());
  // interactive controls → plain text of what is shown
  $$("select").forEach(s => { const sp = document.createElement("span"); sp.className = "doc-shown"; sp.textContent = (s.closest("label")?.querySelector("span")?.textContent || "Pokazano") + ": " + s.options[s.selectedIndex]?.text; s.closest("label")?.replaceWith(sp); });
  $$(".ml-seg").forEach(g => { const on = g.querySelector('[aria-pressed="true"]'); const sp = document.createElement("span"); sp.className = "doc-shown"; sp.textContent = on ? "Pokazano: " + on.textContent : ""; g.replaceWith(sp); });
  $$("button, input, .ml-dash-csv").forEach(e => e.remove());
  $$("details").forEach(d => { const box = document.createElement("div"); const s = d.querySelector("summary"); if (s) { const h = document.createElement("h3"); h.textContent = s.textContent; box.appendChild(h); s.remove(); } while (d.firstChild) box.appendChild(d.firstChild); d.replaceWith(box); });
  // drop hover/click hints, they mean nothing on paper
  $$(".ml-sub, .ml-cap, .ml-fine, p").forEach(e => { if (/najedź|kliknij|Kliknij|Najedź|przesuń|Przesuń/.test(e.textContent) && e.children.length < 4) {
    e.innerHTML = e.innerHTML.split(/(?<=[.;])\\s+/).filter(x => !/najedź|kliknij|przesuń/i.test(x)).join(" ").replace(/;\\s*$/, "."); } });
  $$(".ml-scroll").forEach(e => e.style.overflow = "visible");
  document.body.classList.add("doc");
  return {sections: secs.length, svgs: $$("svg").length};
})()`);
const css = fs.readFileSync(new URL("./pdf.css", import.meta.url), "utf8");
await ev(`(() => { const s = document.createElement("style"); s.textContent = ${JSON.stringify(css)}; document.head.appendChild(s); })()`);
await sleep(1500);
const foot = `<div style="font:7.5pt 'Helvetica Neue',Arial,sans-serif;color:#7a808c;width:100%;padding:0 18mm;display:flex;justify-content:space-between"><span>Lekarze pod limitem · symulacja skutków ustawy · 13.12.2026</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`;
const r = await send("Page.printToPDF", {printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: "<div></div>", footerTemplate: foot, generateDocumentOutline: true, generateTaggedPDF: true});
if (!r.result) throw new Error(JSON.stringify(r));
fs.writeFileSync(out, Buffer.from(r.result.data, "base64")); console.log("ok", out, JSON.stringify(info)); ws.close();
