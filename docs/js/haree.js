/* LMSM – 👁 Haree: pájina públiku, la presiza login (desizaun Gab 14-12-2026). Servidór: zz_Haree.gs (hrPubliku).
 * Hatudu buat 8 de'it: Galeria · Lista tópiku · Dashboard · Planu LMSM 2027 · Formuláriu Rejistrasaun · Formatu LMSM ·
 * Poster Anúnsiu rezultadu 2026 · Tópiku 10 Klasifikasaun Di'ak.
 * Galeria: album ne'ebé Admin hili de'it. Poster Top 10: de'it se Admin loke (servidór kontrola).
 * Proteje: foto no poster hakerek iha <canvas> ho logo LMSM (marka-bee tama iha imajen rasik); marka-bee logo LMSM iha ekran;
 * bloke klik-loos, hili testu, kopia, imprime, rai pájina. Screenshot / foto telefone la bele bloke 100%.
 * Interativu (15-12-2026): gráfiku tinan / munisípiu / nivel / avaliasaun (klik → lista ho filtru), perfil eskola,
 * lista bele ordena, butaun "fila" telefone funsiona (history), tamañu letra A−/A+, fahe link, swipe iha foto.
 * Gráfiku hotu kalkula husi lista tópiku (dadus Gab nian de'it) – la aumenta informasaun foun. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => (Number(n) || 0).toLocaleString('pt-PT');
  const S = { view: 'home', cache: {}, menu: { gal: true, t10: false }, preset: null };
  const nk = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const AVS = [['TOP 10', 't10', '🏅 TOP 10'], ['PASA', 'pa', '✅ PASA'], ['La pasa', 'lp', '✖ La pasa']];
  /** Pájina públiku hatudu de'it tópiku ne'ebé júri avalia ona (TOP 10, PASA, La pasa).
      Tópiku "La avalia" / "Seidauk avalia" la tama iha lista, gráfiku ka númeru (desizaun Gab 15-12-2026). */
  const AV_OK = new Set(AVS.map(a => a[0]));
  const soAvalia = d => (d && Array.isArray(d.rows) ? Object.assign({}, d, { rows: d.rows.filter(x => AV_OK.has(String(x.aval || '').trim())) }) : d);

  // ───── servidór ─────
  async function api(fn, ...args) { return window.LMSM_API.call(fn, args); }
  async function dadus(k, a, b) { return api('hrPubliku', k, a, b); }
  /** Lista tópiku: rai iha sessionStorage minutu 10 (loke dala rua la presiza hein servidór). */
  function topDados() {
    if (S.cache.top) return Promise.resolve(S.cache.top);
    if (S.topP) return S.topP;
    try { const j = JSON.parse(sessionStorage.getItem('lmsmHrTop') || 'null'); if (j && Date.now() - j.t < 600000) { S.cache.top = soAvalia(j.d); return Promise.resolve(S.cache.top); } } catch (e) { self.lmsmErr && lmsmErr(e, 'haree:30'); }
    S.topP = dadus('topiku').then(d => { d = soAvalia(d); S.cache.top = d; S.topP = null; try { sessionStorage.setItem('lmsmHrTop', JSON.stringify({ t: Date.now(), d: d })); } catch (e) { self.lmsmErr && lmsmErr(e, 'haree:31'); } return d; },
      e => { S.topP = null; throw e; });
    return S.topP;
  }
  /** Konta tuir kampu k → [{k, n}] (boot liu uluk). */
  function konta(rows, k) {
    const m = new Map(); rows.forEach(x => { const v = String(x[k] || '').trim() || '–'; m.set(v, (m.get(v) || 0) + 1); });
    return Array.from(m, ([kk, n]) => ({ k: kk, n: n })).sort((a, b) => b.n - a.n || a.k.localeCompare(b.k));
  }
  /** Gráfiku barra horizontál: kada barra butaun (klik → lista ho filtru). */
  function hbars(list, fk, cls) {
    const mx = Math.max(1, ...list.map(x => x.n));
    return '<div class="hb">' + list.map(x => {
      const inr = '<span class="hbl">' + E(x.k === '–' ? 'La hatene' : x.k) + '</span><span class="hbt"><span class="hbf" style="width:' + (x.n / mx * 100).toFixed(1) + '%"></span></span><b>' + fmt(x.n) + '</b>';
      return x.k === '–' ? '<div class="hbr nf ' + (cls ? cls(x.k) : '') + '">' + inr + '</div>'
        : '<button type="button" class="hbr ' + (cls ? cls(x.k) : '') + '" data-fk="' + fk + '" data-fv="' + E(x.k) + '" aria-label="' + E(x.k) + ': ' + fmt(x.n) + ' tópiku. Klik atu haree lista.">' + inr + '</button>';
    }).join('') + '</div>';
  }
  /** Gráfiku kolúna tinan (pilha tuir avaliasaun). */
  function ybars(rows, cur) {
    const ys = konta(rows, 'tinan').filter(x => x.k !== '–').sort((a, b) => a.k - b.k), mx = Math.max(1, ...ys.map(x => x.n));
    return '<div class="yb" role="group" aria-label="Tópiku tuir tinan">' + ys.map(y => {
      const R = rows.filter(x => String(x.tinan) === y.k);
      const seg = AVS.map(a => { const n = R.filter(x => x.aval === a[0]).length; return n ? '<i class="s-' + a[1] + '" style="height:' + (n / y.n * 100).toFixed(2) + '%"></i>' : ''; }).join('');
      return '<button type="button" class="ybc' + (cur === y.k ? ' on' : '') + '" data-fk="tinan" data-fv="' + E(y.k) + '" aria-label="' + E(y.k) + ': ' + fmt(y.n) + ' tópiku">' +
        '<b>' + fmt(y.n) + '</b><span class="ybt"><span class="ybs" style="height:' + (y.n / mx * 100).toFixed(1) + '%">' + seg + '</span></span><span class="ybl">' + E(y.k) + '</span></button>';
    }).join('') + '</div>';
  }
  const legenda = () => '<div class="lgd" aria-hidden="true">' + AVS.map(a => '<span><i class="s-' + a[1] + '"></i>' + E(a[0]) + '</span>').join('') + '</div>';
  /** Butaun gráfiku hotu iha M: klik → Lista tópiku ho filtru ida-ne'e. */
  function ligaFiltru(M, base) {
    M.querySelectorAll('[data-fk]').forEach(b => b.onclick = () => { S.preset = Object.assign({}, base || {}, { [b.dataset.fk]: b.dataset.fv }); go('top'); });
  }

  // ───── marka-bee ─────
  const LOGO = new Image(); LOGO.src = 'img/lmsm.png';
  const logoOk = () => new Promise(ok => LOGO.complete && LOGO.naturalWidth ? ok() : (LOGO.onload = LOGO.onerror = () => ok()));
  async function wmLayer() {
    let w = document.getElementById('wm'); if (!w) { w = document.createElement('div'); w.id = 'wm'; document.body.appendChild(w); }
    let b = document.getElementById('wmBar'); if (!b) { b = document.createElement('div'); b.id = 'wmBar'; document.body.appendChild(b); }
    b.textContent = '🔒 © LMSM · haree de\'it – la bele download';
    await logoOk();
    const c = document.createElement('canvas'); c.width = 360; c.height = 300; const x = c.getContext('2d');
    if (LOGO.naturalWidth) x.drawImage(LOGO, 145, 30, 70, 70 * LOGO.naturalHeight / LOGO.naturalWidth);
    x.translate(180, 175); x.rotate(-0.33); x.font = '600 14px system-ui,sans-serif'; x.fillStyle = '#0b2b27'; x.textAlign = 'center';
    x.fillText('© LMSM · KNTLU · SESIM', 0, 0);
    w.style.background = 'url("' + c.toDataURL() + '") repeat';
  }
  /** Imajen → canvas ho logo LMSM no email (marka-bee iha imajen rasik). */
  async function wmCanvas(src, maxW) {
    await logoOk();
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Imajen la karrega.')); i.src = src; });
    const sc = maxW && im.naturalWidth > maxW ? maxW / im.naturalWidth : 1;
    const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * sc); c.height = Math.round(im.naturalHeight * sc);
    const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height);
    if (LOGO.naturalWidth) {
      const h = Math.max(36, Math.round(c.height / 6)), w = h * LOGO.naturalWidth / LOGO.naturalHeight, sx = w * 3.2, sy = h * 2.2;
      x.globalAlpha = 0.13;
      for (let yy = -h / 2, r = 0; yy < c.height; yy += sy, r++) for (let xx = (r % 2 ? sx / 2 : 0) - w / 2; xx < c.width; xx += sx) x.drawImage(LOGO, xx, yy, w, h);
      x.globalAlpha = 0.55; const lh = Math.max(28, Math.round(c.height / 9)), lw = lh * LOGO.naturalWidth / LOGO.naturalHeight;
      x.drawImage(LOGO, c.width - lw - 10, c.height - lh - 10, lw, lh);
    }
    x.globalAlpha = 0.6; const fs = Math.max(10, Math.round(c.width / 70));
    x.font = '600 ' + fs + 'px system-ui,sans-serif'; x.fillStyle = '#fff'; x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = Math.max(2, fs / 5);
    const t = '© LMSM · KNTLU · SESIM'; x.strokeText(t, 10, c.height - 10); x.fillText(t, 10, c.height - 10);
    x.globalAlpha = 1;
    c.setAttribute('role', 'img');
    return c;
  }

  // ───── proteje ─────
  function proteje() {
    const no = e => { e.preventDefault(); return false; };
    ['contextmenu', 'copy', 'cut', 'dragstart', 'selectstart'].forEach(t => document.addEventListener(t, e => {
      if ((e.target && /^(INPUT|SELECT)$/.test(e.target.tagName) && t !== 'contextmenu')) return; no(e);
    }, true));
    document.addEventListener('keydown', e => {
      const k = String(e.key || '').toLowerCase(), m = e.ctrlKey || e.metaKey;
      if ((m && ['s', 'p', 'c', 'x', 'u', 'a'].indexOf(k) > -1 && !(k === 'a' && /^(INPUT)$/.test(e.target.tagName))) || (m && e.shiftKey && ['i', 'j', 's'].indexOf(k) > -1) || k === 'f12') { e.preventDefault(); toast('🔒 La permite.'); }
      if (k === 'printscreen') { blur(); try { navigator.clipboard.writeText('LMSM – la permite'); } catch (x) { self.lmsmErr && lmsmErr(x, 'haree:110'); } toast('🔒 Screenshot la permite.'); }
    }, true);
    window.addEventListener('beforeprint', () => { document.documentElement.classList.add('blur'); });
    window.addEventListener('afterprint', () => { document.documentElement.classList.remove('blur'); });
    window.addEventListener('blur', blur);
    window.addEventListener('focus', () => document.documentElement.classList.remove('blur'));
  }
  function blur() { document.documentElement.classList.add('blur'); setTimeout(() => { if (document.hasFocus()) document.documentElement.classList.remove('blur'); }, 1500); }
  function toast(t) {
    const d = document.createElement('div'); d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:200;background:#0b5d55;color:#fff;padding:10px 16px;border-radius:10px;font:600 14px system-ui;max-width:92vw';
    d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600);
  }

  // ───── menu ─────
  const MENU = [
    ['gal', '🖼️', 'Galeria', 'Foto atividade LMSM'],
    ['top', '📋', 'Lista tópiku', 'Tópiku ne\'ebé júri avalia ona, tinan hotu'],
    ['dash', '📊', 'Dashboard', 'LMSM iha númeru (tinan hotu)'],
    ['plan', '🗓️', 'Planu LMSM 2027', 'Sei prepara hela'],
    ['rej', '📝', 'Formuláriu Rejistrasaun', ''],
    ['fmt', '📐', 'Formatu LMSM', 'Guia Atividade Prátika & Mellor Prátika'],
    ['anu', '📢', 'Poster Anúnsiu rezultadu 2026', 'Rezultadu ofisiál'],
    ['t10', '🏅', 'Tópiku 10 Klasifikasaun Di\'ak', 'Poster tópiku 10 di\'ak liu LMSM 2026'],
    ['not', '📰', 'Notísia divizaun siénsia', 'Atividade no anúnsiu: bainhira, iha ne\'ebé, se mak']];   // 'not' = pájina seluk (notisia.html)
  const vis = () => MENU.filter(m => (m[0] !== 'gal' || S.menu.gal) && (m[0] !== 't10' || S.menu.t10));
  function nav() {
    $('#nav').innerHTML = '<button type="button" data-v="home"' + (S.view === 'home' ? ' aria-current="page"' : '') + '>🏠 Inísiu</button>' +
      vis().map(m => '<button type="button" data-v="' + m[0] + '"' + (S.view === m[0] ? ' aria-current="page"' : '') + '>' + m[1] + ' ' + E(m[2]) + (m[0] === 'rej' ? rejTag() : '') + '</button>').join('');
    $('#nav').querySelectorAll('[data-v]').forEach(b => b.onclick = () => go(b.dataset.v));
  }
  const rejTag = () => S.cache.rej ? (S.cache.rej.loke ? ' 🟢' : ' 🔴') : '';
  function go(v, noPush) {
    if (v === 'not') { location.href = 'notisia.html'; return; }
    const muda = S.view !== v; S.view = v; nav(); scrollTo(0, 0);
    const M = $('#main');
    ({ home, gal, top, dash, plan, rej, fmt: formatu, anu, t10 }[v] || home)(M);
    try { if (!noPush && muda && location.hash !== '#' + v) history.pushState({ v: v }, '', '#' + v); else history.replaceState({ v: v }, '', '#' + v); } catch (e) { self.lmsmErr && lmsmErr(e, 'haree:147'); }
    const c = $('#nav [aria-current=page]'); if (c && c.scrollIntoView) try { c.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { self.lmsmErr && lmsmErr(e, 'haree:148'); }
  }
  const spin = t => '<div class="card spin">⏳ ' + E(t || 'Karrega…') + '</div>';
  const fail = (M, e) => { M.innerHTML = '<div class="card"><p class="err">⚠️ ' + E(e.message || e) + '</p></div>'; };

  function home(M) {
    const r = S.cache.rej;
    const st = r ? (r.loke ? '<span class="tag g">🟢 Rejistrasaun LMSM ' + E(r.tinan || '') + ' loke' + (diaTaka(r) ? ' · ' + diaTaka(r) : '') + '</span>' : '<span class="tag r">🔴 Rejistrasaun taka hela</span>') : '';
    M.innerHTML = '<section class="hero"><div class="hx"><h1>Loron Mundiál Siénsia no Matemátika</h1>' +
      '<p>Projetu siénsia no matemátika husi eskola no universidade iha Timor-Leste, tinan ba tinan. Klik tinan ida atu haree tópiku sira.</p>' + st + '</div>' +
      '<div class="hc" id="hc"><div class="spin" style="color:#d7ece7">⏳ Karrega tinan…</div></div></section>' +
      '<div class="hnum" id="hnum"></div>' +
      '<h2 class="hh">Buat ne\'ebé Ita bele haree</h2>' +
      '<div class="home">' + vis().map(m => '<button type="button" data-v="' + m[0] + '"><i aria-hidden="true">' + m[1] + '</i><b>' + E(m[2]) + '</b><span>' +
        (m[0] === 'rej' ? (r ? (r.loke ? '<span class="tag g">🟢 Loke</span>' : '<span class="tag r">🔴 Taka</span>') : 'Estadu rejistu') : E(m[3])) + '</span></button>').join('') + '</div>' +
      '<p class="muted pnota">Foto, lista no poster iha ne\'e <b>haree de\'it</b>: la bele download, imprime ka kopia.</p>';
    M.querySelectorAll('[data-v]').forEach(b => b.onclick = () => go(b.dataset.v));
    topDados().then(d => {
      if (S.view !== 'home' || !$('#hc')) return;
      const R = d.rows, ys = new Set(R.map(x => x.tinan).filter(Boolean)), es = new Set(R.map(x => nk(x.eskola)).filter(Boolean)), ms = new Set(R.map(x => x.munisipiu).filter(Boolean));
      $('#hc').innerHTML = ybars(R) + legenda();
      $('#hnum').innerHTML = [['🔬', R.length, 'tópiku avalia ona'], ['🏫', es.size, 'eskola no universidade'], ['📍', ms.size, 'munisípiu'], ['🗓️', ys.size, 'edisaun']]
        .map(k => '<div><i aria-hidden="true">' + k[0] + '</i><b data-n="' + k[1] + '">' + fmt(k[1]) + '</b><span>' + k[2] + '</span></div>').join('');
      konta1($('#hnum'));
      ligaFiltru($('#hc'));
    }).catch(e => { if ($('#hc')) $('#hc').innerHTML = '<p class="err" style="color:#ffd4cf">⚠️ ' + E(e.message) + '</p>'; });
  }
  /** Númeru sobe husi 0 (dala ida, la iha se ema hili "redús movimentu"). */
  function konta1(box) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    box.querySelectorAll('b[data-n]').forEach(b => {
      const n = Number(b.dataset.n) || 0, t0 = performance.now(), T = 900;
      const f = t => { const p = Math.min(1, (t - t0) / T), e = 1 - Math.pow(1 - p, 3); b.textContent = fmt(Math.round(n * e)); if (p < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    });
  }
  /** "fila 12 loron" to'o rejistrasaun taka (se iha data taka). */
  function diaTaka(r) {
    if (!r || !r.taka) return '';
    const d = Math.ceil((new Date(r.taka + 'T23:59:59') - new Date()) / 864e5);
    return isNaN(d) || d < 0 ? '' : d === 0 ? 'taka ohin' : 'fila ' + d + ' loron';
  }

  // 1. Galeria
  async function gal(M) {
    M.innerHTML = spin('Karrega album…');
    try {
      const r = S.cache.gal || (S.cache.gal = await dadus('gal'));
      if (S.view !== 'gal') return;
      if (!r.albums.length) { M.innerHTML = '<div class="card"><h2>🖼️ Galeria</h2><p class="muted">Seidauk iha album. Admin sei publika foto atividade iha ne\'e.</p></div>'; return; }
      M.innerHTML = '<div class="card"><h2>🖼️ Galeria</h2><p class="muted" style="margin:0">Foto atividade LMSM. Klik album atu haree foto.</p></div><div class="albs" id="albs"></div>';
      const box = $('#albs');
      for (const a of r.albums) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'alb';
        b.innerHTML = '<span class="ph"></span><div><b>' + E(a.name) + '</b><span class="muted">' + fmt(a.n) + ' foto</span></div>';
        b.onclick = () => album(M, a, 0); box.appendChild(b);
        if (a.cover) wmCanvas(a.cover).then(c => b.replaceChild(c, b.firstChild)).catch(e => { self.lmsmErr && lmsmErr(e, 'haree:204'); });
      }
    } catch (e) { fail(M, e); }
  }
  async function album(M, a, pg) {
    M.innerHTML = spin('Karrega foto…');
    try {
      const k = 'gf:' + a.id + ':' + pg, r = S.cache[k] || (S.cache[k] = await dadus('galFotos', a.id, pg));
      if (S.view !== 'gal') return;
      M.innerHTML = '<div class="card" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn ghost" type="button" id="gBack">← Album</button><h2 style="flex:1;margin:0">' + E(a.name) + '</h2>' +
        '<span class="muted">' + fmt(r.total) + ' foto · pájina ' + (r.page + 1) + ' / ' + Math.max(1, r.pages) + '</span></div><div class="fotos" id="fotos"></div>' +
        '<div style="display:flex;gap:8px;justify-content:center;margin-top:14px">' + (r.page > 0 ? '<button class="btn ghost" type="button" id="gPv">← Anterior</button>' : '') + (r.page + 1 < r.pages ? '<button class="btn" type="button" id="gNx">Tuir mai →</button>' : '') + '</div>';
      $('#gBack').onclick = () => gal(M);
      if ($('#gPv')) $('#gPv').onclick = () => album(M, a, r.page - 1);
      if ($('#gNx')) $('#gNx').onclick = () => album(M, a, r.page + 1);
      const box = $('#fotos');
      r.items.forEach((f, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Foto ' + (r.page * 24 + i + 1)); box.appendChild(b);
        b.onclick = () => lbx(r.items, i);
        if (f.thumb) wmCanvas(f.thumb).then(c => b.appendChild(c)).catch(e => { self.lmsmErr && lmsmErr(e, 'haree:223'); });
      });
    } catch (e) { fail(M, e); }
  }
  async function lbx(items, i) {
    let d = document.getElementById('lbx'); if (d) d.remove();
    d = document.createElement('div'); d.id = 'lbx'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Foto');
    d.innerHTML = '<div class="spin" style="color:#fff">⏳</div><button class="btn x" type="button" aria-label="Taka">✕</button>' +
      (i > 0 ? '<button class="btn pv" type="button" aria-label="Foto anterior">‹</button>' : '') + (i + 1 < items.length ? '<button class="btn nx" type="button" aria-label="Foto tuir mai">›</button>' : '');
    d.insertAdjacentHTML('beforeend', '<span class="cnt" aria-live="polite">' + (i + 1) + ' / ' + items.length + '</span>');
    document.body.appendChild(d);
    let x0 = null;
    d.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    d.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (dx > 50 && i > 0) { close(); lbx(items, i - 1); } else if (dx < -50 && i + 1 < items.length) { close(); lbx(items, i + 1); } }, { passive: true });
    const close = () => { d.remove(); document.removeEventListener('keydown', key); };
    const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft' && i > 0) { close(); lbx(items, i - 1); } else if (e.key === 'ArrowRight' && i + 1 < items.length) { close(); lbx(items, i + 1); } };
    document.addEventListener('keydown', key);
    d.querySelector('.x').onclick = close; d.onclick = e => { if (e.target === d) close(); };
    if (d.querySelector('.pv')) d.querySelector('.pv').onclick = () => { close(); lbx(items, i - 1); };
    if (d.querySelector('.nx')) d.querySelector('.nx').onclick = () => { close(); lbx(items, i + 1); };
    d.querySelector('.x').focus();
    try {
      const k = 'gp:' + items[i].id, r = S.cache[k] || (S.cache[k] = await dadus('galFoto', items[i].id));
      if (!document.body.contains(d)) return;
      const c = await wmCanvas(r.src); d.replaceChild(c, d.firstChild);
    } catch (e) { d.firstChild.textContent = '⚠️ ' + e.message; }
  }

  // 2. Lista tópiku
  const AV = { 'TOP 10': 't10', 'PASA': 'pa', 'La pasa': 'lp' };
  const KOL = [['munisipiu', 'Munisípiu'], ['nivel', 'Nivel eskola'], ['eskola', 'Naran eskola'], ['topiku', 'Tópiku atividade'], ['tinan', 'Tinan aplika'], ['aval', 'Avaliasaun júri']];
  const FL = [['fT', 'tinan', 'Tinan aplika'], ['fM', 'munisipiu', 'Munisípiu'], ['fN', 'nivel', 'Nivel eskola'], ['fA', 'aval', 'Avaliasaun júri']];
  async function top(M) {
    M.innerHTML = spin('Karrega lista tópiku…');
    try {
      const r = await topDados();
      if (S.view !== 'top') return;
      const R = r.rows, uniq = k => Array.from(new Set(R.map(x => String(x[k] || '')).filter(String))).sort((a, b) => k === 'tinan' ? b - a : a.localeCompare(b));
      const sel = (id, l, k) => '<label for="' + id + '">' + l + '<select id="' + id + '"><option value="">Hotu</option>' + uniq(k).map(v => '<option>' + E(v) + '</option>').join('') + '</select></label>';
      M.innerHTML = '<div class="card"><h2>📋 Lista tópiku avalia ona</h2><p class="muted" style="margin:0">Tópiku hotu ne\'ebé júri avalia ona iha LMSM, tinan hotu. Klik naran eskola atu haree eskola ne\'e nia istória. Dadus husi Sentru Dadus LMSM (atualiza ' + E(r.atualiza) + ').</p>' +
        '<div class="flt">' + FL.map(f => sel(f[0], f[2], f[1])).join('') +
        '<label for="fQ">Buka<input id="fQ" type="search" placeholder="Eskola ka tópiku…"></label></div>' +
        '<div class="chips" id="fChips"></div><p class="muted" id="fInfo" aria-live="polite" style="margin:0"></p></div>' +
        '<div class="tblw"><table class="lt"><thead><tr>' + KOL.map(k => '<th scope="col" aria-sort="none"><button type="button" class="srt" data-k="' + k[0] + '">' + k[1] + ' <span aria-hidden="true"></span></button></th>').join('') + '</tr></thead><tbody id="tb"></tbody></table></div>' +
        '<div style="text-align:center;margin-top:10px"><button class="btn ghost" type="button" id="fMais" hidden>Hatudu tan</button></div>';
      let lim = 200, ord = null;
      const pr = S.preset; S.preset = null;
      if (pr) FL.forEach(f => { if (pr[f[1]] != null) $('#' + f[0]).value = pr[f[1]]; });
      const draw = () => {
        const f = {}; FL.forEach(x => f[x[1]] = $('#' + x[0]).value);
        const q = nk($('#fQ').value);
        let L = R.filter(x => Object.keys(f).every(k => !f[k] || String(x[k]) === f[k]) && (!q || nk(x.eskola + ' ' + x.topiku).indexOf(q) > -1));
        if (ord) { const k = ord.k, d = ord.d; L = L.slice().sort((a, b) => (k === 'tinan' ? (a.tinan || 0) - (b.tinan || 0) : String(a[k] || '').localeCompare(String(b[k] || ''))) * d); }
        $('#tb').innerHTML = L.slice(0, lim).map(x => '<tr><td data-l="Munisípiu">' + E(x.munisipiu || '–') + '</td><td data-l="Nivel">' + E(x.nivel || '–') + '</td><td data-l="Eskola"><button type="button" class="esk" data-e="' + E(x.eskola) + '">' + E(x.eskola) + '</button></td><td data-l="Tópiku" class="tpk">' + E(x.topiku) + '</td><td data-l="Tinan">' + E(x.tinan) +
          '</td><td data-l="Avaliasaun" class="av ' + (AV[x.aval] || '') + '">' + E(x.aval) + '</td></tr>').join('') || '<tr><td colspan="6" class="muted">Laiha tópiku tuir filtru. Koko hasai filtru ida.</td></tr>';
        $('#fInfo').textContent = fmt(L.length) + ' tópiku' + (L.length > lim ? ' · hatudu ' + fmt(lim) : '');
        $('#fMais').hidden = L.length <= lim;
        const ch = FL.filter(x => f[x[1]]).map(x => '<button type="button" class="chip" data-c="' + x[0] + '" aria-label="Hasai filtru ' + E(x[2]) + '">' + E(x[2]) + ': <b>' + E(f[x[1]]) + '</b> ✕</button>');
        if ($('#fQ').value.trim()) ch.push('<button type="button" class="chip" data-c="fQ" aria-label="Hasai buka">Buka: <b>' + E($('#fQ').value.trim()) + '</b> ✕</button>');
        $('#fChips').innerHTML = ch.length ? ch.join('') + (ch.length > 1 ? '<button type="button" class="chip clr" data-c="*">Hamoos hotu</button>' : '') : '';
        $('#fChips').querySelectorAll('[data-c]').forEach(c => c.onclick = () => { (c.dataset.c === '*' ? FL.map(x => x[0]).concat('fQ') : [c.dataset.c]).forEach(id => $('#' + id).value = ''); lim = 200; draw(); });
        $('#tb').querySelectorAll('.esk').forEach(b => b.onclick = () => eskola(R, b.dataset.e));
      };
      FL.forEach(x => $('#' + x[0]).onchange = () => { lim = 200; draw(); });
      let qt; $('#fQ').oninput = () => { clearTimeout(qt); qt = setTimeout(() => { lim = 200; draw(); }, 150); };
      $('#fMais').onclick = () => { lim += 200; draw(); };
      M.querySelectorAll('.srt').forEach(b => b.onclick = () => {
        const k = b.dataset.k; ord = !ord || ord.k !== k ? { k: k, d: 1 } : ord.d === 1 ? { k: k, d: -1 } : null;
        M.querySelectorAll('.lt th').forEach(th => { const kb = th.querySelector('.srt'), on = ord && kb.dataset.k === ord.k; th.setAttribute('aria-sort', on ? (ord.d === 1 ? 'ascending' : 'descending') : 'none'); kb.lastElementChild.textContent = on ? (ord.d === 1 ? '▲' : '▼') : ''; });
        draw();
      });
      draw();
    } catch (e) { fail(M, e); }
  }

  /** Perfil eskola: tópiku hotu husi eskola ida, tinan ba tinan (husi lista tópiku de'it). */
  function eskola(R, nm) {
    const L = R.filter(x => nk(x.eskola) === nk(nm)).sort((a, b) => (b.tinan || 0) - (a.tinan || 0));
    const ys = Array.from(new Set(L.map(x => x.tinan).filter(Boolean))), pasa = L.filter(x => x.aval === 'PASA' || x.aval === 'TOP 10').length, t10n = L.filter(x => x.aval === 'TOP 10').length;
    const mun = Array.from(new Set(L.map(x => x.munisipiu).filter(Boolean))).join(', '), niv = Array.from(new Set(L.map(x => x.nivel).filter(Boolean))).join(', ');
    let d = document.getElementById('esk'); if (d) d.remove();
    const back = document.activeElement;
    d = document.createElement('div'); d.id = 'esk'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'eskT');
    d.innerHTML = '<div class="ebox"><div class="ehd"><div><h2 id="eskT">🏫 ' + E(nm) + '</h2><p class="muted" style="margin:0">' + E([mun, niv].filter(Boolean).join(' · ')) + '</p></div><button class="btn ghost x" type="button" aria-label="Taka">✕</button></div>' +
      '<div class="enum"><div><b>' + fmt(L.length) + '</b><span>tópiku</span></div><div><b>' + fmt(ys.length) + '</b><span>tinan partisipa</span></div><div><b>' + fmt(pasa) + '</b><span>pasa (PASA + TOP 10)</span></div>' + (t10n ? '<div><b>' + fmt(t10n) + '</b><span>TOP 10</span></div>' : '') + '</div>' +
      ys.map(y => '<h3>' + E(y) + '</h3><ul class="elst">' + L.filter(x => x.tinan === y).map(x => '<li><span>' + E(x.topiku) + '</span><b class="av ' + (AV[x.aval] || '') + '">' + E(x.aval) + '</b></li>').join('') + '</ul>').join('') + '</div>';
    document.body.appendChild(d);
    const close = () => { d.remove(); document.removeEventListener('keydown', key, true); if (back && back.focus) back.focus(); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', key, true);
    d.onclick = e => { if (e.target === d) close(); };
    d.querySelector('.x').onclick = close; d.querySelector('.x').focus();
  }

  // 3. Dashboard
  async function dash(M) {
    M.innerHTML = spin('Karrega dashboard…');
    try {
      const d = S.cache.dash || (S.cache.dash = await dadus('dash'));
      if (S.view !== 'dash') return;
      const yr = d.tinan.length ? ' (' + d.tinan[0] + ' – ' + d.tinan[d.tinan.length - 1] + ')' : '';
      const K = [
        ['🗓️', 'Edisaun ho dadus', fmt(d.edisaun), 'Tinan LMSM ne\'ebé iha dadus projetu ka partisipante' + yr + '.'],
        ['🔬', 'Projetu (tinan hotu)', fmt(d.projetu), 'Projetu hotu ne\'ebé rejistu.'],
        ['⚖️', 'Projetu avalia husi juri (tinan hotu)', fmt(d.avalia) + ' / ' + fmt(d.projetu), 'Projetu ne\'ebé juri avalia (PASA, TOP 10 ka La pasa) kompara ho projetu rejistu hotu.'],
        ['🏅', 'Projetu pasa (PASA + TOP 10) (tinan hotu)', fmt(d.pasa), 'Projetu pasa hotu: PASA (Manán Na\'in) no TOP 10.'],
        ['🏫', 'Eskola no universidade (tinan hotu)', fmt(d.eskola), 'Instituisaun ne\'ebé haruka projetu. Kada instituisaun konta dala ida.'],
        ['📍', 'Munisípiu (tinan hotu)', fmt(d.munisipiu), 'Munisípiu ne\'ebé projetu mai husi.'],
        ['🌏', 'Susesu internasionál (tinan hotu)', fmt(d.suksesu), 'Partisipasaun LMSM iha kompetisaun ka konferénsia internasionál.']];
      M.innerHTML = '<div class="card"><h2>📊 Dashboard LMSM</h2><p class="muted" style="margin:0">LMSM iha númeru, tinan hotu. Dadus husi Sentru Dadus LMSM (atualiza ' + E(d.atualiza) + ').</p></div>' +
        '<div class="kpis">' + K.map(k => '<div class="kpi"><i aria-hidden="true">' + k[0] + '</i><b>' + E(k[2]) + '</b><span>' + E(k[1]) + '</span><small>' + E(k[3]) + '</small></div>').join('') + '</div>' +
        '<div id="graf">' + spin('Karrega gráfiku…') + '</div>';
      grafiku(M, '');
    } catch (e) { fail(M, e); }
  }
  /** Gráfiku interativu: hili tinan → gráfiku hotu muda; klik barra → Lista tópiku ho filtru. */
  async function grafiku(M, yr) {
    try {
      const r = await topDados();
      if (S.view !== 'dash' || !$('#graf')) return;
      const all = r.rows, R = yr ? all.filter(x => String(x.tinan) === yr) : all;
      const ys = Array.from(new Set(all.map(x => String(x.tinan)).filter(v => v && v !== '0'))).sort((a, b) => b - a);
      const av = AVS.map(a => ({ k: a[0], n: R.filter(x => x.aval === a[0]).length })).filter(x => x.n);
      const evl = R.filter(x => x.aval !== 'La avalia').length, ps = R.filter(x => x.aval === 'PASA' || x.aval === 'TOP 10').length;
      const base = yr ? { tinan: yr } : {};
      $('#graf').innerHTML = '<div class="card"><h2>📈 Haree tuir tinan</h2><p class="muted" style="margin:0 0 10px">Hili tinan ida. Klik barra ida atu haree tópiku sira iha lista.</p>' +
        '<div class="ych" role="group" aria-label="Hili tinan">' + ['', ...ys].map(y => '<button type="button" class="chip' + (y === yr ? ' on' : '') + '" aria-pressed="' + (y === yr) + '" data-y="' + E(y) + '">' + (y || 'Tinan hotu') + '</button>').join('') + '</div></div>' +
        '<div class="gg">' +
        (yr ? '' : '<div class="card gw"><h3>🗓️ Tópiku tuir tinan</h3>' + ybars(all) + legenda() + '</div>') +
        '<div class="card"><h3>⚖️ Avaliasaun júri' + (yr ? ' ' + E(yr) : '') + '</h3>' +
        (evl ? '<p class="big"><b>' + Math.round(ps / evl * 100) + '%</b> husi tópiku ne\'ebé juri avalia mak pasa (' + fmt(ps) + ' / ' + fmt(evl) + ').</p>' : '') +
        '<div class="stk" aria-hidden="true">' + av.map(a => '<i class="s-' + AV[a.k] + '" style="flex:' + a.n + '"></i>').join('') + '</div>' +
        hbars(av, 'aval', k => 'c-' + AV[k]) + '</div>' +
        '<div class="card"><h3>🎓 Nivel eskola' + (yr ? ' ' + E(yr) : '') + '</h3>' + hbars(konta(R, 'nivel'), 'nivel') + '</div>' +
        '<div class="card gw"><h3>📍 Munisípiu' + (yr ? ' ' + E(yr) : '') + '</h3>' + hbars(konta(R, 'munisipiu'), 'munisipiu') + '</div>' +
        '</div>';
      $('#graf').querySelectorAll('[data-y]').forEach(b => b.onclick = () => grafiku(M, b.dataset.y));
      ligaFiltru($('#graf'), base);
    } catch (e) { if ($('#graf')) $('#graf').innerHTML = '<div class="card"><p class="err">⚠️ ' + E(e.message) + '</p></div>'; }
  }

  // 4. Planu 2027
  async function plan(M) {
    M.innerHTML = spin();
    try {
      const r = S.cache.plan || (S.cache.plan = await dadus('planu'));
      if (S.view !== 'plan') return;
      M.innerHTML = '<div class="card"><h2>🗓️ Planu LMSM 2027</h2><p><span class="tag r">⏳ Sei prepara hela</span></p>' +
        (r.rows.length ? '<div class="tblw"><table><thead><tr><th scope="col">Bainhira</th><th scope="col">Atividade</th><th scope="col">Fatin</th><th scope="col">Nota</th></tr></thead><tbody>' +
          r.rows.map(x => '<tr><td>' + E(x.bainhira) + '</td><td>' + E(x.atividade) + '</td><td>' + E(x.fatin) + '</td><td>' + E(x.nota) + '</td></tr>').join('') + '</tbody></table></div>'
          : '<p class="muted">Planu LMSM 2027 sei prepara hela. Informasaun sei mosu iha ne\'e.</p>') + '</div>';
    } catch (e) { fail(M, e); }
  }

  // 5. Formuláriu rejistrasaun
  async function rej(M) {
    M.innerHTML = spin();
    try {
      const r = S.cache.rej || (S.cache.rej = await dadus('rejistu')); nav();
      if (S.view !== 'rej') return;
      M.innerHTML = '<div class="card"><h2>📝 Formuláriu Rejistrasaun ' + (r.loke ? '<span class="tag g">🟢 Loke</span>' : '<span class="tag r">🔴 Taka</span>') + '</h2>' +
        (r.loke ? '<p>Rejistrasaun LMSM ' + E(r.tinan || '') + ' loke ona' + (r.taka ? ' to\'o ' + E(r.taka) + (diaTaka(r) ? ' (<b>' + diaTaka(r) + '</b>)' : '') : '') + '. Prienxe formuláriu atu rejistu Ita-nia tópiku.</p><a class="btn" href="rejistu.html" target="_blank" rel="noopener">📝 Rejistu ba LMSM ' + E(r.tinan || '') + '</a>'
          : '<p>Formuláriu rejistrasaun taka hela. Bainhira LMSM 2027 loke, formuláriu sei mosu iha ne\'e no Ita bele rejistu.</p>') + '</div>';
    } catch (e) { fail(M, e); }
  }

  // 6. Formatu LMSM (iframe sandbox: la iha imprime / download)
  async function formatu(M) {
    M.innerHTML = spin('Karrega Formatu LMSM…');
    try {
      const r = S.cache.fmt || (S.cache.fmt = await dadus('formatu'));
      if (S.view !== 'fmt') return;
      M.innerHTML = '<div class="card"><h2>📐 Formatu LMSM</h2><p class="muted" style="margin:0">Guia Estrutura Atividade Prátika &amp; Mellor Prátika.</p></div><iframe class="frm" id="fmtF" title="Formatu LMSM" sandbox="allow-scripts"></iframe>';
      const guard = '<style>*{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}@media print{body{display:none!important}}' +
        '</style>' +
        '<script>["contextmenu","copy","cut","dragstart","selectstart"].forEach(function(t){document.addEventListener(t,function(e){e.preventDefault()},true)});' +
        'document.addEventListener("keydown",function(e){var k=(e.key||"").toLowerCase();if((e.ctrlKey||e.metaKey)&&"spcxua".indexOf(k)>-1)e.preventDefault()},true);window.print=function(){};<\/script>';
      const h = window.lmsmFormatu ? await window.lmsmFormatu(r.html) : String(r.html || '');
      if (S.view !== 'fmt') return;
      $('#fmtF').srcdoc = /<\/head>/i.test(h) ? h.replace(/<\/head>/i, guard + '</head>') : guard + h;
    } catch (e) { fail(M, e); }
  }

  // 7. Poster anúnsiu rezultadu 2026 (imajen públiku)
  async function anu(M) {
    M.innerHTML = '<div class="card"><h2>📢 Poster Anúnsiu rezultadu 2026</h2><p class="muted" style="margin:0">Anúnsiu ofisiál rezultadu LMSM 2026 (23 Novembru 2026).</p></div><div class="pimgs" id="pim"></div>';
    for (let i = 1; i <= 5; i++) {
      try { const c = await wmCanvas('img/rezultadu-2026/anunsiu-rezultadu-2026-' + i + '.jpg', 1400); c.setAttribute('aria-label', 'Poster anúnsiu rezultadu 2026 – pájina ' + i); if (S.view !== 'anu') return; $('#pim').appendChild(c); } catch (e) { self.lmsmErr && lmsmErr(e, 'haree:414'); }
    }
  }

  // 8. Tópiku 10 Klasifikasaun Di'ak (uluk: Poster ofisiál LMSM 2026)
  async function t10(M, lang) {
    lang = lang || 'tet';
    M.innerHTML = '<div class="card" style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap"><div style="flex:1;min-width:220px"><h2>🏅 Tópiku 10 Klasifikasaun Di\'ak</h2><p class="muted" style="margin:0">Poster tópiku 10 di\'ak liu LMSM 2026.</p></div>' +
      '<label style="margin:0;min-width:150px" for="pLang">Lian<select id="pLang"><option value="tet">Tetun</option><option value="en">English</option><option value="pt">Português</option></select></label></div><div class="pimgs" id="pim">' + spin('Karrega poster…') + '</div>';
    $('#pLang').value = lang; $('#pLang').onchange = () => t10(M, $('#pLang').value);
    try {
      const k = 't10:' + lang, r = S.cache[k] || (S.cache[k] = await dadus('poster', lang));
      if (S.view !== 't10') return;
      const c = await wmCanvas(r.img, 1600); c.setAttribute('aria-label', 'Poster Tópiku 10 Klasifikasaun Di\'ak');
      $('#pim').innerHTML = ''; $('#pim').appendChild(c);
    } catch (e) { $('#pim').innerHTML = '<div class="card"><p class="err">⚠️ ' + E(e.message) + '</p></div>'; }
  }

  // ───── hahú ─────
  // ───── ferramenta: tamañu letra, fahe link, fila ba leten ─────
  function tools() {
    const hd = document.querySelector('.hd'), z0 = Number(localStorage.getItem('lmsmHrZ')) || 1;
    const setZ = z => { z = Math.min(1.4, Math.max(0.9, Math.round(z * 10) / 10)); document.documentElement.style.setProperty('--z', z); try { localStorage.setItem('lmsmHrZ', z); } catch (e) { self.lmsmErr && lmsmErr(e, 'haree:434'); } return z; };
    let z = setZ(z0);
    const t = document.createElement('div'); t.className = 'tl';
    t.innerHTML = '<button type="button" class="tb" id="zM" aria-label="Letra ki\'ik liu">A−</button><button type="button" class="tb" id="zP" aria-label="Letra boot liu">A+</button>' +
      '<button type="button" class="tb" id="shr" aria-label="Fahe link pájina ne\'e">🔗</button>';
    hd.insertBefore(t, hd.querySelector('a.btn'));
    $('#zM').onclick = () => { z = setZ(z - 0.1); };
    $('#zP').onclick = () => { z = setZ(z + 0.1); };
    $('#shr').onclick = async () => {
      const url = location.href.split('#')[0] + '#' + S.view, title = 'LMSM – ' + ((MENU.find(m => m[0] === S.view) || [0, 0, 'Haree'])[2]);
      try { if (navigator.share) { await navigator.share({ title: title, url: url }); return; } await navigator.clipboard.writeText(url); toast('🔗 Link kopia ona. Fahe ba Ita-nia kolega.'); }
      catch (e) { if (e && e.name !== 'AbortError') toast('🔗 ' + url); }
    };
    const up = document.createElement('button'); up.type = 'button'; up.id = 'up'; up.className = 'btn'; up.setAttribute('aria-label', 'Fila ba leten'); up.textContent = '↑'; up.hidden = true;
    up.onclick = () => { scrollTo({ top: 0, behavior: 'smooth' }); $('#main').focus({ preventScroll: true }); };
    document.body.appendChild(up);
    addEventListener('scroll', () => { up.hidden = scrollY < 600; }, { passive: true });
    addEventListener('popstate', () => { const v = location.hash.replace('#', ''); go(v === 'home' || MENU.some(m => m[0] === v) ? v : 'home', true); });
  }

  function init() {
    proteje(); wmLayer(); tools();
    const v = location.hash.replace('#', '');
    go(MENU.some(m => m[0] === v) ? v : 'home', true);
    dadus('menu').then(m => { S.menu = m; if (!vis().some(x => x[0] === S.view) && S.view !== 'home') go('home'); else { nav(); if (S.view === 'home') home($('#main')); } }).catch(e => { self.lmsmErr && lmsmErr(e, 'haree:456'); });
    dadus('rejistu').then(r => { S.cache.rej = r; nav(); if (S.view === 'home') home($('#main')); }).catch(e => { self.lmsmErr && lmsmErr(e, 'haree:457'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
