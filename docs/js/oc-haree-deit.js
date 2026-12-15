/* LMSM – Komisaun Organizadora (OC): HAREE DE'IT (10-12-2026).
   OC bele haree dokumentu hotu iha ekran, maibé LA bele download, imprime ka rai file.
   Uza iha aplikasaun (index.html) no Sentru Dadus (dadus.html). Admin la muda buat ida.
   Kapta:
     • link download (a[download], blob:, data:) – klik husi ema ka husi kódigu (click / dispatchEvent)
     • window.open ba file (blob: / data: / Drive download), window.print, navigator.share ho file
     • butaun ⬇ / 📦 / 🖨 / Download / Imprime / ZIP / CSV / Excel → subar
     • vídeu: la iha butaun download; klik-loos iha imajen / vídeu bloke */
(function () {
  'use strict';
  if (window.__lmsmOcHaree) return; window.__lmsmOcHaree = true;

  function isOC() {
    try { if (typeof S !== 'undefined' && S && S.boot) return !!S.token && S.boot.role === 'OC'; } catch (e) { self.lmsmErr && lmsmErr(e, 'oc-haree-deit:14'); }
    try { const D = window.LMSM_D; if (D && D.S && D.S.token) return D.S.role === 'OC'; } catch (e) { self.lmsmErr && lmsmErr(e, 'oc-haree-deit:15'); }
    return false;
  }
  window.lmsmIsOC = isOC;

  const LANG = () => { try { return (localStorage.getItem('lmsm_lang') || document.documentElement.lang || 'tet').slice(0, 2); } catch (e) { return 'tet'; } };
  const MSG = () => ({ en: '🔒 View only – downloading and printing are not allowed for the Organizing Committee.',
    pt: '🔒 Só visualização – transferir e imprimir não é permitido para a Comissão Organizadora.' }[LANG()] ||
    '🔒 Haree de\'it – download no imprime la permite ba Komisaun Organizadora.');
  let lastMsg = 0;
  function say() {
    if (Date.now() - lastMsg < 1500) return; lastMsg = Date.now();
    try { if (typeof toast === 'function') { toast(MSG()); return; } } catch (e) { self.lmsmErr && lmsmErr(e, 'oc-haree-deit:27'); }
    try { if (window.LMSM_D && window.LMSM_D.toast) { window.LMSM_D.toast(MSG()); return; } } catch (e) { self.lmsmErr && lmsmErr(e, 'oc-haree-deit:28'); }
    let n = document.getElementById('ocDlMsg');
    if (!n) {
      n = document.createElement('div'); n.id = 'ocDlMsg'; n.setAttribute('role', 'status');
      n.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:100000;background:#7a1f1f;color:#fff;padding:10px 16px;border-radius:10px;font:600 14px system-ui,sans-serif;max-width:92vw;box-shadow:0 4px 14px rgba(0,0,0,.3)';
      document.body.appendChild(n);
    }
    n.textContent = MSG(); n.style.display = 'block'; clearTimeout(n._t); n._t = setTimeout(() => { n.style.display = 'none'; }, 3500);
  }
  function log(kind) {
    try { if (typeof call === 'function' && typeof S !== 'undefined') call('logKaptura', S.token, kind, S.view || '').catch(e => { self.lmsmErr && lmsmErr(e, 'oc-haree-deit:38'); }); } catch (e) { self.lmsmErr && lmsmErr(e, 'oc-haree-deit:40'); }
  }
  function block(kind) { say(); log(kind || 'Download'); return false; }

  const fileUrl = u => /^(blob:|data:)/i.test(String(u || '')) || /[?&]export=download|\/uc\?|\/export\?format=|googleusercontent\.com\/download/i.test(String(u || ''));
  const isDl = a => !!(a && a.tagName === 'A' && (a.hasAttribute('download') || fileUrl(a.getAttribute('href'))));
  // Aplikasaun: janela haree (lmsmPreview) kapta blob/data download → hatudu iha ekran (haree de'it). Ida-ne'e permite.
  const toPreview = a => !!(window.lmsmPreview && a.hasAttribute('download') && !(a.dataset && a.dataset.pvOk) && /^(blob:|data:)/i.test(a.href || ''));

  // 1. link.click() husi kódigu
  const prevClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (isOC() && isDl(this) && !toPreview(this)) return block('Download');
    return prevClick.apply(this, arguments);
  };
  // 2. dispatchEvent(new MouseEvent('click')) (FileSaver, jsPDF…)
  const prevDispatch = EventTarget.prototype.dispatchEvent;
  EventTarget.prototype.dispatchEvent = function (ev) {
    try { if (ev && ev.type === 'click' && this instanceof HTMLAnchorElement && isOC() && isDl(this) && !toPreview(this)) return block('Download'); } catch (e) { self.lmsmErr && lmsmErr(e, 'oc-haree-deit:57'); }
    return prevDispatch.apply(this, arguments);
  };
  // 3. klik husi ema iha link download
  window.addEventListener('click', e => {
    if (!isOC()) return;
    const a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a || !isDl(a) || toPreview(a)) return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    block('Download');
  }, true);
  // 4. window.open ba file
  const prevOpen = window.open;
  window.open = function (u) {
    if (isOC() && fileUrl(u)) { block('Download'); return null; }
    return prevOpen.apply(window, arguments);
  };
  // 5. imprime
  const prevPrint = window.print;
  window.print = function () { if (isOC()) return block('Imprime'); return prevPrint.apply(window, arguments); };
  window.addEventListener('beforeprint', () => { if (isOC()) { document.documentElement.classList.add('ocNoPrint'); log('Imprime'); } });
  window.addEventListener('afterprint', () => document.documentElement.classList.remove('ocNoPrint'));
  // 6. fahe file (telemóvel)
  try {
    if (navigator.share) {
      const prevShare = navigator.share.bind(navigator);
      navigator.share = function (d) { if (isOC() && d && d.files && d.files.length) { block('Fahe file'); return Promise.reject(new Error('OC')); } return prevShare(d); };
    }
  } catch (e) { self.lmsmErr && lmsmErr(e, 'oc-haree-deit:86'); }

  // 7. subar butaun download / imprime ba OC
  const st = document.createElement('style');
  st.textContent = 'html.ocView .ocHide{display:none!important}' +
    '@media print{html.ocView body>*{display:none!important}html.ocView body::after{content:"🔒 Imprime la permite ba Komisaun Organizadora – LMSM";display:block;padding:60px 20px;font:700 22px sans-serif;text-align:center}}';
  (document.head || document.documentElement).appendChild(st);
  const DL_TXT = /^\s*(⬇|📦|🖨|📥)|\b(download|imprime|imprimir|print|transferir|zip|csv|excel)\b/i;
  const PV_BTN = ['pvDl', 'pvAll', 'pvPr'];
  function scan(root) {
    const on = isOC();
    document.documentElement.classList.toggle('ocView', on);
    if (!on) return;
    (root || document).querySelectorAll('button,a,[role="button"]').forEach(b => {
      if (b.dataset.ocOk || b.classList.contains('ocHide')) return;
      const t = (b.textContent || '') + ' ' + (b.getAttribute('title') || '') + ' ' + (b.getAttribute('aria-label') || '');
      if (PV_BTN.indexOf(b.id) > -1 || isDl(b) || (DL_TXT.test(t) && !/^\s*👁/.test(b.textContent || ''))) b.classList.add('ocHide');
    });
    (root || document).querySelectorAll('video').forEach(v => {
      if (v.dataset.ocV) return; v.dataset.ocV = '1';
      try { v.setAttribute('controlslist', 'nodownload noplaybackrate'); v.disablePictureInPicture = true; } catch (e) { self.lmsmErr && lmsmErr(e, 'oc-haree-deit:108'); }
    });
  }
  let pend = false;
  const mo = new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; scan(); }); });
  function start() { scan(); mo.observe(document.body, { childList: true, subtree: true }); setInterval(scan, 3000); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  // 8. klik-loos / dada iha imajen, vídeu, canvas
  ['contextmenu', 'dragstart'].forEach(ev => document.addEventListener(ev, e => {
    if (!isOC()) return;
    const tg = e.target && e.target.tagName;
    if (tg === 'IMG' || tg === 'VIDEO' || tg === 'CANVAS' || tg === 'svg' || ev === 'contextmenu') e.preventDefault();
  }, true));
})();
