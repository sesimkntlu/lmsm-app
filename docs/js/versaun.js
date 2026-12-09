/* LMSM – hatudu versaun website no avizu bainhira versaun foun publika ona (GitHub Pages). */
(function () {
  'use strict';
  var cur = null;
  function get() { return fetch('version.txt?nc=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { return t.trim(); }).catch(function () { return ''; }); }
  function bar(v) {
    if (document.getElementById('lmsmVerBar')) return;
    var d = document.createElement('div'); d.id = 'lmsmVerBar';
    d.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:99999;background:#0b5d55;color:#fff;padding:10px 16px;border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.3);font:600 14px system-ui,sans-serif;display:flex;gap:12px;align-items:center;max-width:94vw';
    d.innerHTML = '<span>🔄 Versaun foun website prontu ona</span>';
    var b = document.createElement('button'); b.textContent = 'Atualiza agora';
    b.style.cssText = 'background:#c99a2e;color:#fff;border:0;border-radius:8px;padding:6px 12px;font:700 13px system-ui;cursor:pointer';
    b.onclick = function () { var u = new URL(location.href); u.searchParams.set('v', v); location.replace(u.toString()); };
    d.appendChild(b); document.body.appendChild(d);
  }
  function label(v) {
    var el = document.getElementById('lmsmVer'); if (!el || !v) return;
    el.textContent = 'Versaun website: ' + v;
  }
  get().then(function (v) {
    cur = v; label(v);
    setInterval(function () { get().then(function (n) { if (n && cur && n !== cur) bar(n); }); }, 60000);
  });
})();
