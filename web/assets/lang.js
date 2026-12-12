/* Language switcher (UK / EN / PL): ?lang=, saved choice, page default in data-lang-default. */

(function () {
  var KEY = 'pmp-lang';
  var q = new URLSearchParams(location.search).get('lang');
  var SKEY = 'pmp-lang-picked';
  var def = document.documentElement.getAttribute('data-lang-default');
  var picked = false; try { picked = sessionStorage.getItem(SKEY) === '1'; } catch (e) {}
  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  var LANGS = (document.documentElement.getAttribute('data-langs') || 'uk en').split(/\s+/);
  var lang = LANGS.indexOf(q) >= 0 ? q : (def && !picked ? def : (saved || 'uk'));
  var keep = LANGS.indexOf(lang) >= 0; if (!keep) lang = 'uk';
  window.PMP_LANG = lang;
  function apply(l) {
    var nodes = document.querySelectorAll(LANGS.filter(function (x) { return x !== 'uk'; }).map(function (x) { return '[data-' + x + ']'; }).join(',') || '[data-en]');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.tagName === 'TITLE') continue;
      if (n.dataset.uk === undefined) n.dataset.uk = n.innerHTML;
      n.innerHTML = l !== 'uk' && n.dataset[l] !== undefined ? n.dataset[l] : n.dataset.uk;
    }
    var t = document.querySelector('title');
    if (t && t.dataset[l] !== undefined || t && t.dataset.uk !== undefined) {
      if (t.dataset.uk === undefined) t.dataset.uk = t.textContent;
      t.textContent = l !== 'uk' && t.dataset[l] !== undefined ? t.dataset[l] : t.dataset.uk;
    }
    document.documentElement.lang = l;
    var btns = document.querySelectorAll('.langsw button');
    for (var j = 0; j < btns.length; j++) {
      btns[j].classList.toggle('on', btns[j].dataset.l === l);
      btns[j].setAttribute('aria-pressed', btns[j].dataset.l === l ? 'true' : 'false');
    }
    if (keep) { try { localStorage.setItem(KEY, l); } catch (e) {} }
  }
  function mount() {
    var rail = document.querySelector('.railnav');
    var bar = rail || document.querySelector('.topbar') || document.body;
    var sw = document.createElement('div');
    sw.className = 'langsw';
    sw.setAttribute('role', 'group');
    sw.setAttribute('aria-label', 'Мова / Language');
    LANGS.forEach(function (l) {
      var b = document.createElement('button');
      b.type = 'button'; b.dataset.l = l; b.textContent = l.toUpperCase();
      b.addEventListener('click', function () {
        try { sessionStorage.setItem(SKEY, '1'); } catch (e) {}
        keep = true;
        if (document.body.hasAttribute('data-lang-reload')) {
          try { localStorage.setItem(KEY, l); } catch (e) {}
          var u = new URL(location.href); u.searchParams.set('lang', l); location.href = u.toString();
          return;
        }
        apply(l);
      });
      sw.appendChild(b);
    });
    var note = bar.querySelector('.note');
    if (rail) { var sp = document.createElement('span'); sp.className = 'sep'; rail.appendChild(sp); rail.appendChild(sw); }
    else if (note) bar.insertBefore(sw, note); else bar.appendChild(sw);
  }
  mount();
  apply(lang);
})();
