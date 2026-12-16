/* ═════════ LMSM – 👥 KOLEGA (haree de'it, download ho autorizasaun) ═════════
 * Kolega (papél "ADMIN HAREE") haree dadus HOTU, maibé la bele download, export, imprime ka kopia.
 *  • Butaun download / imprime → dialog "🔐 Husu download" → pedidu ba Admin (server: kolegaPedidu).
 *  • Marka-bee ho email kolega iha ekran hotu. Limite: screenshot / foto telefone la bele bloke.
 *  • Admin (la'ós haree de'it): Studio ▸ 👥 Kolega – aumenta / hasai kolega, no 📥 Pedidu – resposta.
 * Uza iha index.html no dadus.html. Server: zz_Kolega.gs no Api.js (bloke funsaun file ba kolega).
 */
(function () {
  if (window.lmsmKolega) return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tok = () => { try { if (typeof S !== 'undefined' && S && S.token) return S.token; } catch (e) { self.lmsmErr && lmsmErr(e, 'kolega:11'); } return (window.LMSM_D && LMSM_D.S && LMSM_D.S.token) || ''; };
  const call = (fn, ...a) => window.LMSM_API.call(fn, [tok()].concat(a));
  const K = { on: false, email: '', tok: '', busy: false };

  const css = `body.lmsmKol *:not(input):not(textarea):not(select){-webkit-user-select:none!important;user-select:none!important}
@media print{body.lmsmKol>*{display:none!important}body.lmsmKol:after{content:"🔐 Imprime presiza autorizasaun Admin LMSM.";display:block;font:20px sans-serif;padding:40px}}
body.lmsmKol #lmsmROBar{display:none!important}
html.lmsmVw .vwHide{display:none!important}
html.lmsmVw .vwRO{background:#f3f6f5!important;color:#3c5852!important;border-style:dashed!important}
#kolWm{position:fixed;inset:0;pointer-events:none;z-index:2147482000;opacity:.09}
#kolBar{position:fixed;left:50%;transform:translateX(-50%);bottom:var(--kolBot,8px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;z-index:2147482001;background:#0b5d55;color:#fff;border-radius:999px;padding:6px 14px;font:600 12px system-ui;box-shadow:0 4px 14px rgba(0,0,0,.2);pointer-events:none;max-width:92vw;text-align:center}
.kolBg{position:fixed;inset:0;background:rgba(10,30,27,.55);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:12px}
.kolBox{background:#fff;color:#16302b;border-radius:16px;max-width:440px;width:100%;padding:18px;font:15px/1.45 system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.3)}
.kolBox h2{margin:0 0 6px;font-size:19px;color:#0b5d55}.kolBox textarea,.kolBox input{width:100%;box-sizing:border-box;border:1.5px solid #c9dad5;border-radius:10px;padding:9px;font:15px system-ui;margin-top:6px}
.kolBox .b{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}.kolBox button{border:0;border-radius:10px;padding:10px 14px;font:700 14px system-ui;cursor:pointer;background:#e3f1ee;color:#0b5d55}.kolBox button.p{background:#0b5d55;color:#fff}
.kolT td,.kolT th{padding:6px 8px;border-bottom:1px solid #eef1f0;font-size:14px;text-align:left;vertical-align:top}.kolT{width:100%;border-collapse:collapse}
.kolChip{display:inline-block;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700}.kolChip.p{background:#fbf0d3;color:#8a6410}.kolChip.h{background:#dcefd9;color:#1F7A3D}.kolChip.r{background:#f6dcdc;color:#9b2c2c}`;
  function addCss() { if (document.getElementById('kolCss')) return; const s = document.createElement('style'); s.id = 'kolCss'; s.textContent = css; document.head.appendChild(s); }
  function toastK(m, err) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:2147483001;background:' + (err ? '#9b2c2c' : '#0b5d55') + ';color:#fff;padding:10px 16px;border-radius:10px;font:600 14px system-ui'; d.textContent = m; document.body.appendChild(d); setTimeout(() => d.remove(), err ? 6000 : 3500); }

  // ───── modu kolega ─────
  function wm(email) {
    let w = document.getElementById('kolWm'); if (!w) { w = document.createElement('div'); w.id = 'kolWm'; document.body.appendChild(w); }
    const txt = E(email + ' · ' + new Date().toISOString().slice(0, 10) + ' · LMSM');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="220"><text x="10" y="120" transform="rotate(-24 210 110)" font-family="sans-serif" font-size="16" fill="#0b2b27">${txt}</text></svg>`;
    w.style.background = 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '") repeat';
    if (window.top !== window) return;          // iframe (Sentru Dadus iha Studio): bar ida de'it, iha janela prinsipál
    let b = document.getElementById('kolBar'); if (!b) { b = document.createElement('div'); b.id = 'kolBar'; document.body.appendChild(b); }
    b.textContent = '👁 Haree de\'it · Download: husu Admin';
    b.title = email; posBar();
  }
  function liga(email) {
    if (K.on) return; K.on = true; K.email = email || ''; addCss();
    document.body.classList.add('lmsmKol'); wm(K.email); setTimeout(vscan, 0);
  }
  function hamate() {
    if (!K.on) return; K.on = false; document.body.classList.remove('lmsmKol');
    document.querySelectorAll('[data-vw]').forEach(el => { el.classList.remove('vwHide', 'vwRO'); if (el.dataset.vw === 'ro') { el.readOnly = false; el.disabled = false; } delete el.dataset.vw; });
    ['kolWm', 'kolBar'].forEach(id => { const e = document.getElementById(id); if (e) e.remove(); });
  }
  const fatin = () => { const h = document.querySelector('#app h1, #app h2, section:not([hidden]) h2, .card.top h1'); return ((h && h.textContent) || document.title || '').trim().slice(0, 80); };
  function husu(naran) {
    if (document.querySelector('.kolBg')) return;
    addCss();
    const bg = document.createElement('div'); bg.className = 'kolBg';
    bg.innerHTML = `<div class="kolBox" role="dialog" aria-modal="true"><h2>🔐 Husu download</h2>
      <p style="margin:0">Ita-nia asesu: <b>haree de'it</b>. Atu hetan file ida-ne'e, haruka pedidu ba Admin. Admin sei haruka file ba Ita.</p>
      <p style="margin:8px 0 0;font-size:14px;color:#56645f">File: <b>${E(naran || fatin())}</b></p>
      <textarea id="kolNt" rows="3" maxlength="500" placeholder="Nota (opsionál): ba saida mak Ita presiza…"></textarea>
      <div class="b"><button type="button" data-x>Kansela</button><button type="button" class="p" data-ok>📨 Haruka pedidu</button></div></div>`;
    document.body.appendChild(bg);
    const fecha = () => bg.remove();
    bg.querySelector('[data-x]').onclick = fecha; bg.onclick = e => { if (e.target === bg) fecha(); };
    bg.querySelector('[data-ok]').onclick = async ev => {
      const b = ev.target; b.disabled = true; b.textContent = '⏳…';
      try { await call('kolegaPedidu', { naran: naran || fatin(), fatin: fatin(), nota: bg.querySelector('#kolNt').value.trim() }); fecha(); toastK('Pedidu haruka ona ✅ Admin sei responde.'); }
      catch (e) { toastK(String((e && e.message) || e), true); b.disabled = false; b.textContent = '📨 Haruka pedidu'; }
    };
  }
  // bloke download: <a download>, link blob:/data:, a.click() / dispatchEvent husi biblioteka (jsPDF, docx, pptx, xlsx)
  const ehFile = a => a && a.tagName === 'A' && (a.hasAttribute('download') || /^(blob:|data:)/.test(a.getAttribute('href') || ''));
  document.addEventListener('click', e => { if (!K.on) return; const a = e.target.closest && e.target.closest('a'); if (ehFile(a)) { e.preventDefault(); e.stopImmediatePropagation(); husu(a.getAttribute('download')); } }, true);
  const oClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (K.on && ehFile(this)) return husu(this.getAttribute('download')); return oClick.apply(this, arguments); };
  const oDisp = HTMLAnchorElement.prototype.dispatchEvent;
  HTMLAnchorElement.prototype.dispatchEvent = function (ev) { if (K.on && ev && ev.type === 'click' && ehFile(this)) { husu(this.getAttribute('download')); return false; } return oDisp.apply(this, arguments); };
  const oPrint = window.print; window.print = function () { if (K.on) return husu('Imprime: ' + fatin()); return oPrint.apply(window, arguments); };
  const oOpen = window.open; window.open = function (u) { if (K.on && /^(blob:|data:)/.test(String(u || ''))) { husu(fatin()); return null; } return oOpen.apply(window, arguments); };
  ['copy', 'cut', 'contextmenu', 'dragstart'].forEach(t => document.addEventListener(t, e => {
    if (!K.on) return; const el = e.target; if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
    e.preventDefault(); if (t === 'copy' || t === 'cut') toastK('🔐 Kopia presiza autorizasaun Admin.', true);
  }, true));
  document.addEventListener('keydown', e => {
    if (!K.on || !(e.ctrlKey || e.metaKey)) return; const k = String(e.key || '').toLowerCase();
    if (k === 'p' || k === 's') { e.preventDefault(); husu((k === 'p' ? 'Imprime: ' : 'Rai: ') + fatin()); }
  }, true);
  // ───── bar: iha leten menu okos (telefone) ─────
  function posBar() {
    const b = document.getElementById('kolBar'); if (!b) return;
    const n = document.getElementById('stuNav'); let bot = 8;
    if (n) { const r = n.getBoundingClientRect(); if (r.height && r.top > innerHeight / 2) bot = Math.max(8, innerHeight - r.top + 6); }
    b.style.setProperty('--kolBot', bot + 'px');
  }
  addEventListener('resize', posBar);

  // ───── HAREE DE'IT (kolega + Komisaun Organizadora): subar butaun hadia/aumenta/hamoos, xave input ─────
  // Servidór mak bloke duni (Api.js apiHaree_ / auth_ papél); ida-ne'e atu ekran la hatudu buat ne'ebé sira la bele halo.
  const isOC = () => { try { return !!(window.lmsmIsOC && window.lmsmIsOC()); } catch (e) { return false; } };
  const viewer = () => K.on || isOC();
  const WRITE_TXT = /^\s*(\+|➕|💾|🗑|✏|✎|🧹|📤|⬆|☁|🔄 ?Sink)|\b(aumenta|hadia|edita|hamoos|rai|grava|importa|foti husi|restaura|aprova|rejeita|hasai|apaga|delete|remove|upload|troka|instala|backup|arkiva|sinkroniza|loke fali|save|add|edit)\b/i;
  const DL_TXT = /^\s*(⬇|↓|📦|🖨|📥)|\b(download|imprime|imprimir|print|transferir|zip|csv|excel|word|pdf|powerpoint|pptx|docx|xlsx)\b/i;
  const KEEP = el => el.closest('.kolBox,.kolBg,#stuNav,#stuSheet,.aiW,#kolBar,[data-vw-ok]') || el.dataset.vwOk;
  const SEARCH = el => el.type === 'search' || /bu[kc]a|search|pesquis|filtr|🔎|🔍/i.test((el.placeholder || '') + ' ' + (el.getAttribute('aria-label') || '') + ' ' + (el.id || ''));
  function vscan() {
    const on = viewer(); document.documentElement.classList.toggle('lmsmVw', on);
    if (!on) return; addCss();
    document.querySelectorAll('button,a,[role="button"],input[type="button"],input[type="submit"]').forEach(b => {
      if (b.dataset.vw || KEEP(b)) return;
      const t = ((b.textContent || b.value || '') + ' ' + (b.getAttribute('title') || '')).trim();
      if (/^\s*(✕|×|←|‹|↩)/.test(t) || /^\s*👁/.test(t)) return;           // taka janela, fila, haree
      if (DL_TXT.test(t) || ehFile(b)) { if (!K.on) return; b.dataset.vw = 'dl'; return; }   // OC: oc-haree-deit.js subar; kolega: husu
      if (WRITE_TXT.test(t)) { b.dataset.vw = 'w'; b.classList.add('vwHide'); }
    });
    document.querySelectorAll('input:not([type]),input[type="text"],input[type="email"],input[type="number"],input[type="date"],input[type="tel"],input[type="url"],input[type="file"],textarea,[contenteditable="true"]').forEach(el => {
      if (el.dataset.vw || KEEP(el) || SEARCH(el) || el.closest('#login,.login,#lForm')) return;
      el.dataset.vw = 'ro';
      if (el.type === 'file') { el.disabled = true; el.classList.add('vwHide'); return; }
      if (el.isContentEditable) el.setAttribute('contenteditable', 'false'); else el.readOnly = true;
      el.classList.add('vwRO');
    });
    if (K.on) { const w = document.getElementById('who'); if (w && !/Kolega/.test(w.textContent)) w.textContent = w.textContent.replace(/ · .*$/, '') + ' · 👁 Kolega (haree de\'it)'; }
    posBar();
  }
  // kolega klik butaun download (Word, PDF, Excel…) → husu direta (la bolu servidór)
  document.addEventListener('click', e => {
    if (!K.on) return; const b = e.target.closest && e.target.closest('[data-vw="dl"]'); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation(); husu(((b.textContent || '').replace(/^[\s⬇↓📦🖨📥]+/, '').trim() || 'File') + ' · ' + fatin());
  }, true);
  let vpend = false;
  const vmo = new MutationObserver(() => { if (vpend || !viewer()) return; vpend = true; requestAnimationFrame(() => { vpend = false; vscan(); }); });
  function vstart() { vmo.observe(document.body, { childList: true, subtree: true, characterData: true }); setInterval(vscan, 2500); vscan(); }
  if (document.body) vstart(); else document.addEventListener('DOMContentLoaded', vstart);
  window.lmsmVwScan = vscan;

  // hatene se ema tama mak kolega (hareeInfo) – kada token muda
  setInterval(() => {
    const t = tok(); if (t === K.tok || K.busy) return;
    if (!t) { K.tok = ''; hamate(); return; }
    if (!window.LMSM_API) return;
    K.busy = true;
    window.LMSM_API.call('hareeInfo', [t]).then(r => { K.tok = t; if (r && r.viewOnly) liga(r.email); else hamate(); })
      .catch(() => { K.tok = t; }).finally(() => { K.busy = false; });
  }, 1200);

  // ───── Admin: 👥 Kolega no 📥 Pedidu (Studio) ─────
  const A = { l: null, p: null, k: null };
  async function render(el, pg) {
    addCss(); if (typeof S !== 'undefined') S.view = pg === 'ped' ? 'kolPed' : 'kolega';
    const iha = () => typeof S === 'undefined' || S.view === (pg === 'ped' ? 'kolPed' : 'kolega');   // servidór neineik: la hakerek iha ekran seluk
    if (typeof hideBar === 'function') try { hideBar(); } catch (e) { self.lmsmErr && lmsmErr(e, 'kolega:149'); }
    el.innerHTML = '<div class="card"><p class="muted">Karrega…</p></div>'; scrollTo(0, 0);
    try { if (pg === 'ped') A.p = await call('kolegaPedLista'); else A.l = await call('kolegaLista'); }
    catch (e) { if (iha()) el.innerHTML = '<div class="card hint">⚠️ ' + E((e && e.message) || e) + '</div>'; return; }
    if (!iha()) return;
    pg === 'ped' ? drawPed(el) : drawKol(el);
    if (pg !== 'ped') konflitu(el);
  }
  // Kontrola lista júri: kompara agora ho backup (hatudu beibeik, la nonok bainhira erru)
  async function konflitu(el) {
    A.k = { st: 'load' }; banner(el);
    try { A.k = await call('juriKompara'); } catch (e) { A.k = { st: 'err', msg: String((e && e.message) || e) }; }
    if (el.isConnected && (typeof S === 'undefined' || S.view === 'kolega')) banner(el);
  }
  function banner(el) {
    const k = A.k; if (!k) return;
    let d = el.querySelector('#kJuri');
    if (!d) { d = document.createElement('div'); d.id = 'kJuri'; d.className = 'card'; el.insertBefore(d, el.children[1] || null); }
    const L = k.lakon || [], warn = k.st === 'err' || L.length;
    d.style.cssText = warn ? 'border:2px solid #c9a227;background:#fffaf0' : '';
    let h = '<h3 style="margin-top:0">🩺 Kontrola lista juri</h3>';
    if (k.st === 'load') h += '<p class="muted" style="margin:0">⏳ Kompara lista juri agora ho backup (bele to’o segundu 20–40)…</p>';
    else if (k.st === 'err') h += `<p style="margin:0 0 8px">⚠️ La konsege kontrola: ${E(k.msg)}</p><button type="button" class="btn" data-vw-ok="1" id="kJuriKoko">🔁 Koko fali</button>`;
    else {
      h += `<p style="margin:0 0 8px">Juri agora: <b>${k.agora}</b> · backup kontrola: ${k.lee}/${k.backups}${k.foun ? ' (foun liu: ' + E(k.foun) + ')' : ''}</p>`;
      if (!k.backups) h += '<p class="muted" style="margin:0">Backup la iha iha folder backup – la bele kompara.</p>';
      else if (!L.length) h += '<p style="margin:0">✅ Juri hotu iha backup sei iha lista agora. La iha ida lakon.</p>';
      else h += `<p style="margin:0 0 8px">Juri sira-ne'e iha backup maibé <b>la iha</b> lista agora. Klik ♻️ atu fila fali (liña juri tomak husi backup, inklui kódigu asesu; avaliasaun la muda):</p>
        <table class="kolT"><tr><th>Naran</th><th>Razaun</th><th></th></tr>${L.map(x => `<tr><td><b>${E(x.naran)}</b><br><small class="muted">${E(x.prof)} · ${E(x.email)}</small></td><td>${E(x.razaun)}<br><small class="muted">${E(x.backup)}</small></td>
        <td><button type="button" class="btn" data-vw-ok="1" data-jr="${E(x.email)}">♻️ Restaura</button></td></tr>`).join('')}</table>`;
    }
    d.innerHTML = h;
    const kk = d.querySelector('#kJuriKoko'); if (kk) kk.onclick = () => konflitu(el);
    d.querySelectorAll('[data-jr]').forEach(b => b.onclick = async () => {
      d.querySelectorAll('[data-jr]').forEach(x => x.disabled = true); b.textContent = '⏳…';
      try { A.k = await call('juriRestaura', b.dataset.jr); A.l = await call('kolegaLista'); drawKol(el); toastK('✅ Restaura ona: ' + b.dataset.jr); }
      catch (e) { toastK(String((e && e.message) || e), true); banner(el); }
    });
  }
  function drawKol(el) {
    const L = A.l || [];
    el.innerHTML = `<div class="card top"><h1>👥 Kolega (haree de'it)</h1>
      <p class="muted" style="margin:0">Kolega haree dadus hotu, maibé la bele download, imprime ka kopia. Sira husu, Ita haruka. Ekrán hatudu sira-nia email nu'udar marka-bee.</p></div>
      <div class="card"><h3 style="margin-top:0">＋ Aumenta kolega</h3>
        <div class="q"><label for="kEm">Email</label><input id="kEm" type="email" autocomplete="off" placeholder="naran@exemplu.com"></div>
        <div class="q"><label for="kNm">Naran kompletu</label><input id="kNm" type="text" maxlength="80"></div>
        <div class="q"><label for="kPz">Pozisaun (opsionál)</label><input id="kPz" type="text" maxlength="80"></div>
        <label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="kHr" checked style="width:auto"> Haruka email ho link no kódigu asesu</label>
        <button class="btn" id="kAdd">＋ Aumenta</button> <span id="kMsg" class="hint"></span></div>
      <div class="card"><h3 style="margin-top:0">Lista (${L.length})</h3>${L.length ? `<table class="kolT"><tr><th>Naran</th><th>Email</th><th>Kódigu</th><th></th></tr>${L.map(x => `<tr><td>${E(x.naran)}<br><small class="muted">${E(x.pozisaun)}</small></td><td>${E(x.email)}</td><td><code>${E(x.kodigu)}</code></td>
        <td>${x.ativu ? `<button class="btn ghost sm" data-rm="${E(x.email)}">⛔ Hasai</button>` : `<span class="kolChip r">la ativu</span> <button class="btn ghost sm" data-re="${E(x.email)}" data-nm="${E(x.naran)}" data-pz="${E(x.pozisaun)}">↺ Ativa</button>`}</td></tr>`).join('')}</table>` : '<p class="muted">Seidauk iha kolega.</p>'}</div>`;
    const go = async (fn, args, ok) => { try { const r = await call(fn, ...args); A.l = r.lista || r; drawKol(el); toastK(ok); } catch (e) { toastK(String((e && e.message) || e), true); } };
    el.querySelector('#kAdd').onclick = () => { const v = id => el.querySelector(id).value.trim();
      if (!/^\S+@\S+\.\S+$/.test(v('#kEm'))) { el.querySelector('#kMsg').textContent = 'Email la loos.'; return; }
      go('kolegaAumenta', [{ email: v('#kEm'), naran: v('#kNm'), pozisaun: v('#kPz'), haruka: el.querySelector('#kHr').checked }], 'Aumenta ona ✅'); };
    el.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { if (confirm('Hasai asesu ' + b.dataset.rm + '?')) go('kolegaHasai', [b.dataset.rm], 'Hasai ona'); });
    el.querySelectorAll('[data-re]').forEach(b => b.onclick = () => go('kolegaAumenta', [{ email: b.dataset.re, naran: b.dataset.nm, pozisaun: b.dataset.pz, haruka: false }], 'Ativa fali ✅'));
    banner(el);
  }
  function drawPed(el) {
    const L = A.p || [], pend = L.filter(x => x.status === 'pendente');
    const ST = { pendente: ['Hein', 'p'], haruka: ['Haruka ona', 'h'], rejeita: ['Rejeita', 'r'] };
    const row = x => `<tr><td>${E(String(x.data || '').replace('T', ' ').slice(0, 16))}</td><td>${E(x.husi)}</td><td>${E(x.saida)}${x.nota ? '<br><small class="muted">' + E(x.nota) + '</small>' : ''}</td>
      <td>${x.status === 'pendente' ? `<button class="btn sm" data-ok="${E(x.id)}">✅ Haruka ona</button> <button class="btn ghost sm" data-no="${E(x.id)}">❌ Rejeita</button>` : `<span class="kolChip ${(ST[x.status] || ['', 'p'])[1]}">${E((ST[x.status] || [x.status])[0])}</span>`}</td></tr>`;
    el.innerHTML = `<div class="card top"><h1>📥 Pedidu download kolega</h1>
      <p class="muted" style="margin:0">Download file ne'ebé kolega husu (iha ekrán ne'ebé nia hakerek), haruka ba nia ho email ka WhatsApp, depois klik <b>✅ Haruka ona</b>. Kolega simu email.</p></div>
      <div class="card"><h3 style="margin-top:0">Hein (${pend.length})</h3>${pend.length ? '<table class="kolT">' + pend.map(row).join('') + '</table>' : '<p class="muted">La iha pedidu foun.</p>'}</div>
      ${L.length > pend.length ? `<details class="card"><summary style="cursor:pointer;font-weight:700">Istória (${L.length - pend.length})</summary><table class="kolT">${L.filter(x => x.status !== 'pendente').map(row).join('')}</table></details>` : ''}`;
    const go = async (id, ok) => { const nota = ok ? '' : (prompt('Razaun (opsionál):') || ''); try { A.p = await call('kolegaPedResposta', id, ok, nota); drawPed(el); toastK(ok ? 'Marka ona: haruka ✅' : 'Rejeita ona'); } catch (e) { toastK(String((e && e.message) || e), true); } };
    el.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => go(b.dataset.ok, true));
    el.querySelectorAll('[data-no]').forEach(b => b.onclick = () => go(b.dataset.no, false));
  }

  window.lmsmKolega = { render, husu, isOn: () => K.on };
})();
