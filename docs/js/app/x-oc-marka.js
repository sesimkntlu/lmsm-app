/* Moved out of index.html (inline <script>) so it can load with defer, in the same order. */
(function () {
  if (typeof S === 'undefined') return;
  const isOC = () => S.token && S.boot && S.boot.role === 'OC';
  let wm = null, sh = null, wmKey = '', shT = null;
  const pad = n => String(n).padStart(2, '0');
  function wmUrl() {
    const d = new Date(), j = (S.boot && S.boot.juror) || {};
    const txt = ('KONFIDENSIÁL · ' + (j.name || '') + ' · ' + (S.boot.email || '') + ' · ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()))
      .replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="220"><text x="230" y="120" text-anchor="middle" transform="rotate(-24 230 110)" font-family="Arial,sans-serif" font-size="15" font-weight="700" fill="#0b3d38">${txt}</text></svg>`;
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }
  function log(kind) { try { if (isOC()) call('logKaptura', S.token, kind, S.view || '').catch(e => { self.lmsmErr && lmsmErr(e, 'x-oc-marka:14'); }); } catch (e) { self.lmsmErr && lmsmErr(e, 'x-oc-marka:15'); } }
  function shield(on, ms, txt) {
    if (!sh) return;
    sh.textContent = txt || '🔒 Konteúdu subar. Komisaun bele haree de\'it – la bele kaptura, imprime ka download.';
    sh.classList.toggle('on', on);
    clearTimeout(shT); if (on && ms) shT = setTimeout(() => sh.classList.remove('on'), ms);
  }
  function apply() {
    const on = isOC();
    document.body.classList.toggle('ocLock', !!on);
    if (!on) { if (wm) { wm.remove(); wm = null; } if (sh) { sh.remove(); sh = null; } return; }
    if (!wm) { wm = document.createElement('div'); wm.id = 'ocWm'; document.body.appendChild(wm); }
    if (!sh) { sh = document.createElement('div'); sh.id = 'ocShield'; document.body.appendChild(sh); }
    const k = (S.boot.email || '') + new Date().getMinutes();
    if (k !== wmKey) { wmKey = k; wm.style.backgroundImage = wmUrl(); }
    const who = document.getElementById('who');
    if (who && !who.querySelector('.ocBadge')) { const b = document.createElement('span'); b.className = 'ocBadge'; b.textContent = '👁 HAREE DE\'IT'; who.appendChild(b); }
  }
  setInterval(apply, 30000);

  // teklado: imprime, rai, kopia, kaptura, ferramenta dezenvolvedór
  document.addEventListener('keydown', e => {
    if (!isOC()) return;
    const k = String(e.key || '').toLowerCase(), mod = e.ctrlKey || e.metaKey;
    let kind = '';
    if (k === 'printscreen') kind = 'PrintScreen';
    else if (mod && ['p', 's', 'c', 'x', 'a', 'u'].indexOf(k) > -1) kind = 'Ctrl+' + k.toUpperCase();
    else if (k === 'f12' || (mod && e.shiftKey && ['i', 'j', 'c'].indexOf(k) > -1)) kind = 'DevTools';
    else if (e.metaKey && e.shiftKey && ['3', '4', '5', 's'].indexOf(k) > -1) kind = 'Screenshot (Mac/Windows)';
    if (!kind) return;
    const tg = e.target && e.target.tagName;
    if ((tg === 'INPUT' || tg === 'TEXTAREA') && /Ctrl\+[ACX]$/.test(kind)) return;   // buka / filtru
    e.preventDefault(); e.stopPropagation();
    shield(true, 2500); log(kind);
    if (typeof toast === 'function') toast('🔒 Komisaun: haree de\'it. Asaun ne\'e la permite no rejistu ona.');
  }, true);
  document.addEventListener('keyup', e => {
    if (!isOC() || String(e.key).toLowerCase() !== 'printscreen') return;
    shield(true, 2500); log('PrintScreen');
    try { navigator.clipboard && navigator.clipboard.writeText('LMSM – konteúdu konfidensiál'); } catch (x) { self.lmsmErr && lmsmErr(x, 'x-oc-marka:55'); }
  }, true);
  ['contextmenu', 'copy', 'cut', 'dragstart', 'selectstart'].forEach(ev => document.addEventListener(ev, e => {
    if (!isOC()) return;
    const tg = e.target && e.target.tagName;
    if (ev === 'selectstart' && (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT')) return;   // buka / filtru sei bele hakerek
    e.preventDefault(); if (ev === 'copy' || ev === 'cut') log('Kopia');
  }, true));
  // imprime husi menu browser
  window.addEventListener('beforeprint', () => { if (isOC()) { shield(true, 3000); log('Imprime'); } });
  const basePrint = window.print;
  window.print = function () { if (isOC()) { log('Imprime'); if (typeof toast === 'function') toast('🔒 Imprime la permite ba Komisaun.'); return; } return basePrint.apply(window, arguments); };
  // sai husi janela (Snipping Tool, troka aplikasaun, gravasaun ekran) → subar konteúdu
  window.addEventListener('blur', () => { if (isOC()) shield(true, 0, '🔒 Konteúdu subar bainhira Ita sai husi janela aplikasaun. Klik iha ne\'e atu kontinua.'); });
  window.addEventListener('focus', () => { if (isOC()) shield(false); });
  document.addEventListener('visibilitychange', () => { if (isOC()) shield(document.hidden, 0); });
  document.addEventListener('click', () => { if (sh && sh.classList.contains('on') && document.hasFocus()) shield(false); }, true);

  const app = document.getElementById('app');
  if (app) new MutationObserver(apply).observe(app, { childList: true });
  apply();
})();
