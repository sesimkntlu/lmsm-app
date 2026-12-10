/* LMSM – aplikasaun telefone (PWA): rejista service worker no hatudu botaun "Instala".
 * Botaun mosu de'it bainhira browser fó dalan atu instala; ✕ taka ba loron 30. */
(function () {
  'use strict';
  if (!('serviceWorker' in navigator)) return;
  var secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (!secure) return;

  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { scope: './', updateViaCache: 'none' })
      .then(function (reg) { reg.update().catch(function () { }); })   // kada loke: haree se iha versaun foun
      .catch(function () { /* la iha problema: website la'o hanesan uluk */ });
  });

  var KEY = 'lmsm_pwaLaOs', DAYS = 30;
  function standalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  }
  function hidden() {
    try { var t = +localStorage.getItem(KEY) || 0; return Date.now() - t < DAYS * 864e5; } catch (e) { return false; }
  }
  function hide(box) {
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) { }
    if (box) box.remove();
  }
  function pill(html, onYes) {
    if (document.getElementById('lmsmPwa') || standalone() || hidden()) return;
    var d = document.createElement('div'); d.id = 'lmsmPwa'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Instala aplikasaun LMSM');
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:max(14px,env(safe-area-inset-bottom));margin:0 auto;max-width:420px;z-index:99998;' +
      'background:#0b5d55;color:#fff;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.3);padding:10px 12px;' +
      'display:flex;gap:10px;align-items:center;font:600 14px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
    d.innerHTML = '<img src="img/icon-192.png" alt="" width="36" height="36" style="border-radius:8px;background:#fff;flex:none">' +
      '<span style="flex:1">' + html + '</span>';
    if (onYes) {
      var y = document.createElement('button'); y.type = 'button'; y.textContent = 'Instala';
      y.style.cssText = 'background:#c99a2e;color:#fff;border:0;border-radius:9px;padding:8px 12px;font:700 14px system-ui;cursor:pointer;flex:none';
      y.onclick = function () { onYes(d); };
      d.appendChild(y);
    }
    var x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.title = 'Taka'; x.setAttribute('aria-label', 'Taka');
    x.style.cssText = 'background:transparent;color:#fff;border:0;font:700 18px system-ui;cursor:pointer;padding:4px 6px;flex:none';
    x.onclick = function () { hide(d); };
    d.appendChild(x);
    document.body.appendChild(d);
  }

  // Android / Chrome / Edge: browser fó dalan atu instala
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    pill('📲 Instala aplikasaun LMSM iha ita-nia telefone', function (box) {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.finally(function () { deferred = null; box.remove(); });
    });
  });
  window.addEventListener('appinstalled', function () { hide(document.getElementById('lmsmPwa')); });

  // iPhone / iPad (Safari): la iha botaun automátiku – hatudu dalan
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) {
    window.addEventListener('load', function () {
      setTimeout(function () { pill('📲 Atu instala: klik <b>Share ⬆️</b>, depois <b>Add to Home Screen</b>.', null); }, 4000);
    });
  }
})();
