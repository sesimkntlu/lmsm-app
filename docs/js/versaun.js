/* LMSM – hatudu versaun website no avizu bainhira versaun foun publika ona (GitHub Pages). */
(function () {
  'use strict';
  var cur = null;
  function li() { try { var l = localStorage.getItem('lmsm_lang'); return l === 'en' ? 1 : l === 'pt' ? 2 : 0; } catch (e) { return 0; } }
  var TX = { bar: ['🔄 Versaun foun website prontu ona', '🔄 A new version of the website is available', '🔄 Está disponível uma nova versão do website'],
    btn: ['Atualiza agora', 'Update now', 'Atualizar agora'], lbl: ['Versaun website: ', 'Website version: ', 'Versão do website: '] };
  function T(k) { return TX[k][li()] || TX[k][0]; }
  function get() { return fetch('version.txt?nc=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { return t.trim(); }).catch(function () { return ''; }); }
  function bar(v) {
    if (document.getElementById('lmsmVerBar')) return;
    var d = document.createElement('div'); d.id = 'lmsmVerBar';
    d.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:99999;background:#0b5d55;color:#fff;padding:10px 16px;border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.3);font:600 14px system-ui,sans-serif;display:flex;gap:12px;align-items:center;max-width:94vw';
    d.innerHTML = '<span>' + T('bar') + '</span>';
    var b = document.createElement('button'); b.textContent = T('btn');
    b.style.cssText = 'background:#c99a2e;color:#fff;border:0;border-radius:8px;padding:6px 12px;font:700 13px system-ui;cursor:pointer';
    b.onclick = function () { var u = new URL(location.href); u.searchParams.set('v', v); location.replace(u.toString()); };
    d.appendChild(b); document.body.appendChild(d);
  }
  function label(v) {
    var el = document.getElementById('lmsmVer'); if (!el || !v) return;
    el.textContent = T('lbl') + v;
  }
  get().then(function (v) {
    cur = v; label(v);
    setInterval(function () { label(cur); get().then(function (n) { if (n && cur && n !== cur) bar(n); }); }, 60000);
  });
})();
