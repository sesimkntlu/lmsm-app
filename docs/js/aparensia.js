/* LMSM – Aparénsia: modu kalan (dark) no tamañu testu. Rai iha telefone ida-idak (localStorage).
 * Butaun kiik "Aa" iha sorin karuk ekran → loke painel. La toka dadus ka servidór. */
(function () {
  'use strict';
  var K = 'lmsm_aparensia', root = document.documentElement;
  var st = { dark: false, z: 0 };
  try { var s = JSON.parse(localStorage.getItem(K) || 'null'); if (s) { st.dark = !!s.dark; st.z = Math.max(0, Math.min(2, +s.z || 0)); } } catch (e) { self.lmsmErr && lmsmErr(e, 'aparensia:7'); }
  function save() { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) { self.lmsmErr && lmsmErr(e, 'aparensia:8'); } }
  function apply() {
    root.classList.toggle('lmDark', st.dark);
    root.classList.remove('lmZ1', 'lmZ2'); if (st.z) root.classList.add('lmZ' + st.z);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', st.dark ? '#111816' : '#0b5d55');
    paint();
  }
  // CSS: modu kalan ho invert (kór sira tuir), imajen/vídeo/mapa fila fali ba kór loos
  var css = document.createElement('style'); css.id = 'lmsmAparensiaCss';
  css.textContent =
    'html.lmDark{filter:invert(.9) hue-rotate(180deg);background:#fff}' +
    'html.lmDark img,html.lmDark video,html.lmDark canvas,html.lmDark iframe,html.lmDark svg image,html.lmDark .lmNoInv,html.lmDark .leaflet-tile-pane{filter:invert(1) hue-rotate(180deg)}' +
    'html.lmDark .leaflet-tile-pane img,html.lmDark .lmNoInv img,html.lmDark .lmNoInv canvas{filter:none}' +
    'html.lmZ1 body{zoom:1.12}html.lmZ2 body{zoom:1.25}' +
    '#lmApTab{position:fixed;left:0;top:46%;z-index:99990;width:30px;height:44px;border:0;border-radius:0 10px 10px 0;background:rgba(11,93,85,.78);color:#fff;' +
    'font:700 14px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.25);padding:0;zoom:1}' +
    '#lmApTab:hover,#lmApTab:focus-visible{background:#0b5d55;outline:none;width:34px}' +
    '#lmApBox{position:fixed;left:36px;top:calc(46% - 70px);z-index:99991;background:#fff;color:#17201e;border:1px solid #cfe0db;border-radius:14px;' +
    'box-shadow:0 10px 30px rgba(0,0,0,.25);padding:12px;width:230px;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;zoom:1}' +
    '#lmApBox b{display:block;color:#0b5d55;margin:0 0 6px}' +
    '#lmApBox .r{display:flex;gap:6px;margin:0 0 10px}' +
    '#lmApBox button.o{flex:1;border:1.5px solid #9fc2b9;background:#fff;color:#0b5d55;border-radius:10px;padding:8px 4px;font:700 14px system-ui;cursor:pointer}' +
    '#lmApBox button.o.on{background:#0b5d55;color:#fff;border-color:#0b5d55}' +
    '#lmApBox .x{position:absolute;right:6px;top:4px;border:0;background:none;font:700 16px system-ui;color:#56645f;cursor:pointer}';
  (document.head || root).appendChild(css);
  apply();

  function lang() { try { var l = localStorage.getItem('lmsm_lang'); return l === 'en' ? 1 : l === 'pt' ? 2 : 0; } catch (e) { return 0; } }
  var T = {
    tab: ['Aparénsia', 'Display', 'Aparência'],
    mode: ['Ekrán nia Kór', 'Screen color', 'Cor do ecrã'],
    day: ['☀️ Loron', '☀️ Light', '☀️ Claro'],
    night: ['🌙 Kalan', '🌙 Dark', '🌙 Escuro'],
    size: ['Tamañu letra', 'Text size', 'Tamanho do texto'],
    close: ['Taka', 'Close', 'Fechar']
  };
  function t(k) { return T[k][lang()] || T[k][0]; }

  var tab, box;
  function paint() {
    if (!box) return;
    box.querySelectorAll('[data-d]').forEach(function (b) { b.classList.toggle('on', (b.getAttribute('data-d') === '1') === st.dark); });
    box.querySelectorAll('[data-z]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-z') === st.z); });
  }
  function close() { if (box) { box.remove(); box = null; tab && tab.setAttribute('aria-expanded', 'false'); } }
  function open() {
    if (box) { close(); return; }
    box = document.createElement('div'); box.id = 'lmApBox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', t('tab'));
    box.innerHTML = '<button class="x" type="button" aria-label="' + t('close') + '">✕</button>' +
      '<b>' + t('mode') + '</b><div class="r"><button type="button" class="o" data-d="0">' + t('day') + '</button><button type="button" class="o" data-d="1">' + t('night') + '</button></div>' +
      '<b>' + t('size') + '</b><div class="r" style="margin:0"><button aria-label="Letra ki&#39;ik" type="button" class="o" data-z="0" style="font-size:13px">A</button>' +
      '<button aria-label="Letra médiu" type="button" class="o" data-z="1" style="font-size:16px">A+</button><button aria-label="Letra boot" type="button" class="o" data-z="2" style="font-size:19px">A++</button></div>';
    box.querySelector('.x').onclick = close;
    box.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { st.dark = b.getAttribute('data-d') === '1'; save(); apply(); }; });
    box.querySelectorAll('[data-z]').forEach(function (b) { b.onclick = function () { st.z = +b.getAttribute('data-z'); save(); apply(); }; });
    document.body.appendChild(box); paint();
    tab.setAttribute('aria-expanded', 'true');
    var f = box.querySelector('.o.on') || box.querySelector('.o'); f && f.focus();
  }
  function mount() {
    if (document.getElementById('lmApTab')) return;
    tab = document.createElement('button'); tab.id = 'lmApTab'; tab.type = 'button'; tab.textContent = 'Aa';
    tab.title = t('tab'); tab.setAttribute('aria-label', t('tab')); tab.setAttribute('aria-expanded', 'false');
    tab.onclick = open;
    document.body.appendChild(tab);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    document.addEventListener('click', function (e) { if (box && !box.contains(e.target) && e.target !== tab) close(); });
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
