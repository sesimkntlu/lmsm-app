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
  function li() { try { var l = localStorage.getItem('lmsm_lang'); return l === 'en' ? 1 : l === 'pt' ? 2 : 0; } catch (e) { return 0; } }
  var TX = {
    and: ['📲 Instala aplikasaun LMSM iha ita-nia telefone', '📲 Install the LMSM app on your phone', '📲 Instale a aplicação LMSM no seu telemóvel'],
    ios: ['📲 Atu instala: klik <b>Share ⬆️</b>, depois <b>Add to Home Screen</b>.', '📲 To install: tap <b>Share ⬆️</b>, then <b>Add to Home Screen</b>.', '📲 Para instalar: toque em <b>Partilhar ⬆️</b> e depois em <b>Adicionar ao ecrã principal</b>.'],
    inapp: ['📲 Atu instala: loke pájina ne\'e iha <b>Chrome</b> (Android) ka <b>Safari</b> (iPhone). Klik <b>⋮</b> ka <b>•••</b>, depois <b>Open in browser</b>.', '📲 To install: open this page in <b>Chrome</b> (Android) or <b>Safari</b> (iPhone). Tap <b>⋮</b> or <b>•••</b>, then <b>Open in browser</b>.', '📲 Para instalar: abra esta página no <b>Chrome</b> (Android) ou no <b>Safari</b> (iPhone). Toque em <b>⋮</b> ou <b>•••</b> e depois em <b>Abrir no navegador</b>.'],
    menu: ['📲 Atu instala: klik menu <b>⋮</b> iha browser, depois <b>Install app</b> ka <b>Add to Home screen</b>.', '📲 To install: tap the browser menu <b>⋮</b>, then <b>Install app</b> or <b>Add to Home screen</b>.', '📲 Para instalar: toque no menu <b>⋮</b> do navegador e depois em <b>Instalar aplicação</b> ou <b>Adicionar ao ecrã principal</b>.'],
    yes: ['Instala', 'Install', 'Instalar'], close: ['Taka', 'Close', 'Fechar'], aria: ['Instala aplikasaun LMSM', 'Install the LMSM app', 'Instalar a aplicação LMSM']
  };
  function T(k) { return TX[k][li()] || TX[k][0]; }
  function standalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  }
  function hidden() {
    try { var t = +localStorage.getItem(KEY) || 0; return Date.now() - t < DAYS * 864e5; } catch (e) { return false; }
  }
  function hide(box) {
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) { self.lmsmErr && lmsmErr(e, 'pwa:32'); }
    if (box) box.remove();
  }
  function pill(html, onYes) {
    if (document.getElementById('lmsmPwa') || standalone() || hidden()) return;
    var d = document.createElement('div'); d.id = 'lmsmPwa'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', T('aria'));
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:max(14px,env(safe-area-inset-bottom));margin:0 auto;max-width:420px;z-index:99998;' +
      'background:#0b5d55;color:#fff;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.3);padding:10px 12px;' +
      'display:flex;gap:10px;align-items:center;font:600 14px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
    d.innerHTML = '<img src="img/icon-192.png" alt="" width="36" height="36" style="border-radius:8px;background:#fff;flex:none">' +
      '<span style="flex:1">' + html + '</span>';
    if (onYes) {
      var y = document.createElement('button'); y.type = 'button'; y.textContent = T('yes');
      y.style.cssText = 'background:#c99a2e;color:#fff;border:0;border-radius:9px;padding:8px 12px;font:700 14px system-ui;cursor:pointer;flex:none';
      y.onclick = function () { onYes(d); };
      d.appendChild(y);
    }
    var x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.title = T('close'); x.setAttribute('aria-label', T('close'));
    x.style.cssText = 'background:transparent;color:#fff;border:0;font:700 18px system-ui;cursor:pointer;padding:4px 6px;flex:none';
    x.onclick = function () { hide(d); };
    d.appendChild(x);
    document.body.appendChild(d);
    // Sai leten menu okos (Studio #stuNav ka .bar) atu la taka botaun aplikasaun
    function place() {
      var h = 0;
      ['#stuNav', '.bar'].forEach(function (sel) {   // menu Studio (telefone) ka bar okos seluk
        var b = document.querySelector(sel); if (!b || !b.offsetHeight || b.offsetHeight > 120) return;
        var r = b.getBoundingClientRect();
        if (getComputedStyle(b).position === 'fixed' && Math.abs(r.bottom - innerHeight) < 4) h = Math.max(h, b.offsetHeight);
      });
      d.style.bottom = 'max(' + (h + 14) + 'px, env(safe-area-inset-bottom))';
    }
    place();
    var iv = setInterval(function () { if (!d.isConnected) clearInterval(iv); else place(); }, 1500);
  }

  // Android / Chrome / Edge: browser fó dalan atu instala
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    pill(T('and'), function (box) {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.finally(function () { deferred = null; box.remove(); });
    });
  });
  window.addEventListener('appinstalled', function () { hide(document.getElementById('lmsmPwa')); });

  // Browser iha aplikasaun seluk (Facebook, Instagram, Messenger…): la bele instala – hatudu dalan ba Chrome / Safari
  var ua = navigator.userAgent, inApp = /FBAN|FBAV|FB_IAB|Instagram|Messenger|MicroMessenger|Line\/|Snapchat|TikTok|; wv\)/i.test(ua);
  if (inApp) { window.addEventListener('load', function () { setTimeout(function () { pill(T('inapp'), null); }, 3000); }); return; }
  // Android ho browser ne'ebé la fó botaun automátiku (Samsung Internet, Firefox…): hatudu dalan menu
  if (/android/i.test(ua)) window.addEventListener('load', function () { setTimeout(function () { if (!deferred) pill(T('menu'), null); }, 9000); });
  // iPhone / iPad (Safari): la iha botaun automátiku – hatudu dalan
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) {
    window.addEventListener('load', function () {
      setTimeout(function () { pill(T('ios'), null); }, 4000);
    });
  }
})();
