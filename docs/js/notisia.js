/* LMSM – 📰 Notísia divizaun siénsia: pájina públiku, la presiza login no la iha rejistu (15-12-2026).
 * Servidór: zz_Notisia.js liu hrPubliku('notisia') no hrPubliku('notFoto', id, 'k'|'b'). Notísia PÚBLIKU de'it.
 * Admin publika iha aplikasaun ▸ Studio ▸ 📰 Notísia (notisia-admin.js).
 * Proteje (hanesan LMSM Haree): foto hakerek iha <canvas> ho marka-bee logo LMSM; marka-bee iha ekran; bloke klik-loos,
 * hili testu, kopia, imprime, rai pájina. Screenshot / foto telefone la bele bloke 100%. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = { d: null, f: '' };
  const FUL = ['Janeiru', 'Fevereiru', 'Marsu', 'Abríl', 'Maiu', 'Juñu', 'Jullu', 'Agostu', 'Setembru', 'Outubru', 'Novembru', 'Dezembru'];

  const api = (...a) => window.LMSM_API.call('hrPubliku', a);
  function dados() {
    try { const j = JSON.parse(sessionStorage.getItem('lmsmNt') || 'null'); if (j && Date.now() - j.t < 300000) return Promise.resolve(j.d); } catch (e) { self.lmsmErr && lmsmErr(e, 'notisia:15'); }
    return api('notisia').then(d => { try { sessionStorage.setItem('lmsmNt', JSON.stringify({ t: Date.now(), d: d })); } catch (e) { self.lmsmErr && lmsmErr(e, 'notisia:16'); } return d; });
  }
  /** '2027-03-01' → '1 Marsu 2027'; rangu → '1 – 3 Marsu 2027'. */
  function loron(a, b) {
    const p = s => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? { y: m[1], m: Number(m[2]) - 1, d: Number(m[3]) } : null; };
    const x = p(a), y = p(b); if (!x) return '';
    if (!y || b === a) return x.d + ' ' + FUL[x.m] + ' ' + x.y;
    if (x.y === y.y && x.m === y.m) return x.d + ' – ' + y.d + ' ' + FUL[x.m] + ' ' + x.y;
    if (x.y === y.y) return x.d + ' ' + FUL[x.m] + ' – ' + y.d + ' ' + FUL[y.m] + ' ' + x.y;
    return x.d + ' ' + FUL[x.m] + ' ' + x.y + ' – ' + y.d + ' ' + FUL[y.m] + ' ' + y.y;
  }

  // ───── marka-bee (hanesan haree.js) ─────
  const LOGO = new Image(); LOGO.src = 'img/lmsm.png';
  const logoOk = () => new Promise(ok => LOGO.complete && LOGO.naturalWidth ? ok() : (LOGO.onload = LOGO.onerror = () => ok()));
  async function wmLayer() {
    const w = document.createElement('div'); w.id = 'wm'; document.body.appendChild(w);
    const b = document.createElement('div'); b.id = 'wmBar'; b.textContent = '🔒 © LMSM · haree de\'it – la bele download'; document.body.appendChild(b);
    await logoOk();
    const c = document.createElement('canvas'); c.width = 360; c.height = 300; const x = c.getContext('2d');
    if (LOGO.naturalWidth) x.drawImage(LOGO, 145, 30, 70, 70 * LOGO.naturalHeight / LOGO.naturalWidth);
    x.translate(180, 175); x.rotate(-0.33); x.font = '600 14px system-ui,sans-serif'; x.fillStyle = '#0b2b27'; x.textAlign = 'center';
    x.fillText('© LMSM · KNTLU · SESIM', 0, 0);
    w.style.background = 'url("' + c.toDataURL() + '") repeat';
  }
  async function wmCanvas(src) {
    await logoOk();
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Imajen la karrega.')); i.src = src; });
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0);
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
    x.globalAlpha = 1; c.setAttribute('role', 'img');
    return c;
  }

  // ───── proteje ─────
  function proteje() {
    ['contextmenu', 'copy', 'cut', 'dragstart', 'selectstart'].forEach(t => document.addEventListener(t, e => e.preventDefault(), true));
    document.addEventListener('keydown', e => {
      const k = String(e.key || '').toLowerCase(), m = e.ctrlKey || e.metaKey;
      if ((m && 'spcxua'.indexOf(k) > -1 && k) || (m && e.shiftKey && 'ijs'.indexOf(k) > -1 && k) || k === 'f12') { e.preventDefault(); toast('🔒 La permite.'); }
      if (k === 'printscreen') { blur(); toast('🔒 Screenshot la permite.'); }
    }, true);
    addEventListener('beforeprint', () => document.documentElement.classList.add('blur'));
    addEventListener('afterprint', () => document.documentElement.classList.remove('blur'));
    addEventListener('blur', blur);
    addEventListener('focus', () => document.documentElement.classList.remove('blur'));
  }
  function blur() { document.documentElement.classList.add('blur'); setTimeout(() => { if (document.hasFocus()) document.documentElement.classList.remove('blur'); }, 1500); }
  function toast(t) {
    const d = document.createElement('div'); d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:200;background:#0b5d55;color:#fff;padding:10px 16px;border-radius:10px;font:600 14px system-ui;max-width:92vw';
    d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600);
  }

  // ───── notísia ─────
  const fim = x => x.remata || x.hahu;
  function kartaun(x, ohin) {
    const mai = fim(x) >= ohin, long = String(x.testu || '').length > 420;
    const dt = [['🗓 Bainhira', loron(x.hahu, x.remata) + (x.oras ? ' · ' + x.oras : '')], ['📍 Fatin', x.fatin], ['👥 Se mak', x.semak]].filter(r => r[1]);
    return '<article class="card' + (mai ? ' mai' : '') + '" id="n-' + E(x.id) + '" aria-labelledby="h-' + E(x.id) + '">' +
      '<span class="tag">' + E(x.atividade) + '</span> ' + (mai ? '<span class="tag mai">⏳ Mai</span>' : '') +
      '<h2 id="h-' + E(x.id) + '">' + E(x.titulu) + '</h2>' +
      '<dl class="fx">' + dt.map(r => '<dt>' + r[0] + '</dt><dd>' + E(r[1]) + '</dd>').join('') + '</dl>' +
      (x.testu ? '<p class="tx" data-full="' + (long ? '0' : '1') + '">' + E(long ? x.testu.slice(0, 400) + '…' : x.testu) + '</p>' +
        (long ? '<button type="button" class="lee" data-lee="' + E(x.id) + '" aria-expanded="false">Lee tan ▾</button>' : '') : '') +
      (x.foto.length ? '<div class="fotos" data-n="' + E(x.id) + '">' + x.foto.map((f, i) => '<button type="button" data-f="' + E(f) + '" data-i="' + i + '" aria-label="Foto ' + (i + 1) + ' husi ' + x.foto.length + ': ' + E(x.titulu) + '"></button>').join('') + '</div>' : '') +
      '<p class="muted" style="margin:10px 0 0;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap">' +
      '<span>' + (x.publika ? 'Publika: ' + E(loron(String(x.publika).slice(0, 10))) : '') + '</span>' +
      '<button type="button" class="lee" data-shr="' + E(x.id) + '">🔗 Fahe</button></p></article>';
  }
  function paint() {
    const M = $('#main'), d = S.d, ohin = d.ohin;
    const ativ = Array.from(new Set(d.rows.map(x => x.atividade).filter(Boolean)));
    const R = d.rows.filter(x => !S.f || x.atividade === S.f);
    const mai = R.filter(x => fim(x) >= ohin).sort((a, b) => a.hahu.localeCompare(b.hahu)), liu = R.filter(x => fim(x) < ohin);
    M.innerHTML = '<section class="hero"><h1>Notísia Divizaun Siénsia</h1><p>Atividade no anúnsiu husi divizaun siénsia: LMSM no atividade seluk. Bainhira, iha ne\'ebé no se mak partisipa.</p></section>' +
      (ativ.length > 1 ? '<div class="bar" role="group" aria-label="Filtru atividade"><button type="button" class="chip" data-a="" aria-pressed="' + (!S.f) + '">Hotu (' + d.rows.length + ')</button>' +
        ativ.map(a => '<button type="button" class="chip" data-a="' + E(a) + '" aria-pressed="' + (S.f === a) + '">' + E(a) + ' (' + d.rows.filter(x => x.atividade === a).length + ')</button>').join('') + '</div>' : '') +
      (!R.length ? '<div class="card"><p style="margin:0">📭 Seidauk iha notísia. Fila mai fali iha loron seluk.</p></div>' : '') +
      (mai.length ? '<h2 class="sec">⏳ Atividade mai</h2>' + mai.map(x => kartaun(x, ohin)).join('') : '') +
      (liu.length ? '<h2 class="sec">📰 Notísia</h2>' + liu.map(x => kartaun(x, ohin)).join('') : '') +
      '<p class="muted">Foto no testu iha ne\'e <b>haree de\'it</b>: la bele download, imprime ka kopia.</p>';
    M.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { S.f = b.dataset.a; paint(); });
    M.querySelectorAll('[data-lee]').forEach(b => b.onclick = () => {
      const x = S.d.rows.find(r => r.id === b.dataset.lee), p = b.previousElementSibling, open = p.dataset.full === '1';
      p.textContent = open ? x.testu.slice(0, 400) + '…' : x.testu; p.dataset.full = open ? '0' : '1';
      b.textContent = open ? 'Lee tan ▾' : 'Lee badak ▴'; b.setAttribute('aria-expanded', String(!open));
    });
    M.querySelectorAll('[data-shr]').forEach(b => b.onclick = async () => {
      const x = S.d.rows.find(r => r.id === b.dataset.shr), url = location.href.split('#')[0] + '#n-' + x.id;
      try { if (navigator.share) { await navigator.share({ title: x.titulu, url: url }); return; } await navigator.clipboard.writeText(url); toast('🔗 Link kopia ona.'); }
      catch (e) { if (e && e.name !== 'AbortError') toast('🔗 ' + url); }
    });
    fotos(M);
  }
  /** Foto ki'ik karrega bainhira besik ekran (poupa internét). */
  function fotos(M) {
    const load = b => { if (b.dataset.l) return; b.dataset.l = 1;
      api('notFoto', b.dataset.f, 'k').then(r => wmCanvas(r.src)).then(c => b.appendChild(c)).catch(() => { b.textContent = '⚠️'; }); };
    const all = M.querySelectorAll('.fotos button');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); load(e.target); } }), { rootMargin: '300px' });
      all.forEach(b => io.observe(b));
    } else all.forEach(load);
    all.forEach(b => b.onclick = () => { const box = b.parentElement, x = S.d.rows.find(r => r.id === box.dataset.n); lbx(x.foto, Number(b.dataset.i)); });
  }
  function lbx(ids, i) {
    const back = document.activeElement, d = document.createElement('div'); d.id = 'lbx';
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Foto');
    d.innerHTML = '<div class="spin" style="color:#fff">⏳</div><button type="button" class="btn x" aria-label="Taka">✕</button>' +
      (ids.length > 1 ? '<button type="button" class="btn pv" aria-label="Foto uluk">‹</button><button type="button" class="btn nx" aria-label="Foto tuir">›</button>' : '') + '<span class="cnt"></span>';
    document.body.appendChild(d);
    const close = () => { d.remove(); document.removeEventListener('keydown', key, true); if (back && back.focus) back.focus(); };
    const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(i - 1); else if (e.key === 'ArrowRight') show(i + 1); };
    document.addEventListener('keydown', key, true);
    d.querySelector('.x').onclick = close;
    d.onclick = e => { if (e.target === d) close(); };
    if (ids.length > 1) { d.querySelector('.pv').onclick = () => show(i - 1); d.querySelector('.nx').onclick = () => show(i + 1); }
    let sx = null; d.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    d.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); });
    async function show(n) {
      i = (n + ids.length) % ids.length; const me = i;
      d.querySelector('.cnt').textContent = (i + 1) + ' / ' + ids.length;
      d.replaceChild(Object.assign(document.createElement('div'), { className: 'spin', textContent: '⏳' }), d.firstChild);
      try { const r = await api('notFoto', ids[i], 'b'); const c = await wmCanvas(r.src); if (me === i && d.isConnected) d.replaceChild(c, d.firstChild); }
      catch (e) { if (d.isConnected) d.firstChild.textContent = '⚠️ ' + e.message; }
    }
    d.querySelector('.x').focus(); show(i);
  }
  function tools() {
    const hd = document.querySelector('.hd'), z0 = Number(localStorage.getItem('lmsmHrZ')) || 1;
    const setZ = z => { z = Math.min(1.4, Math.max(0.9, Math.round(z * 10) / 10)); document.documentElement.style.setProperty('--z', z); try { localStorage.setItem('lmsmHrZ', z); } catch (e) { self.lmsmErr && lmsmErr(e, 'notisia:157'); } return z; };
    let z = setZ(z0);
    const t = document.createElement('div'); t.className = 'tl';
    t.innerHTML = '<button type="button" class="tb" aria-label="Letra ki\'ik liu">A−</button><button type="button" class="tb" aria-label="Letra boot liu">A+</button>';
    hd.insertBefore(t, hd.querySelector('a.btn'));
    t.children[0].onclick = () => { z = setZ(z - 0.1); }; t.children[1].onclick = () => { z = setZ(z + 0.1); };
  }
  function init() {
    proteje(); wmLayer(); tools();
    dados().then(d => {
      S.d = d; paint();
      const h = location.hash.slice(1), el = h && document.getElementById(h);
      if (el) { el.scrollIntoView({ block: 'start' }); el.style.boxShadow = '0 0 0 3px #e2c066'; }
    }).catch(e => { $('#main').innerHTML = '<div class="card"><p class="err">⚠️ ' + E(e.message || e) + '</p><button class="btn" onclick="location.reload()">⟳ Koko fali</button></div>'; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
