/* LMSM – 👁 Haree (utilizadór rejistu ho email). Servidór: zz_Haree.gs (hrRejistu, hrLogin, hrLogout, hrDadus).
 * Hatudu buat 8 de'it: Galeria · Lista tópiku · Dashboard · Planu LMSM 2027 · Formuláriu Rejistrasaun · Formatu LMSM ·
 * Poster Anúnsiu rezultadu 2026 · Tópiku 10 Klasifikasaun Di'ak.
 * Proteje: foto no poster hakerek iha <canvas> ho logo LMSM (marka-bee tama iha imajen rasik); marka-bee logo + email iha ekran;
 * bloke klik-loos, hili testu, kopia, imprime, rai pájina. Screenshot / foto telefone la bele bloke 100% – marka-bee hatudu se mak hasai. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => (Number(n) || 0).toLocaleString('pt-PT');
  const KEY = 'lmsmHr';
  const S = { tok: '', email: '', naran: '', view: 'home', cache: {} };

  // ───── servidór ─────
  async function api(fn, ...args) { return window.LMSM_API.call(fn, args); }
  async function dadus(k, a, b) {
    try { return await api('hrDadus', S.tok, k, a, b); }
    catch (e) { if (/SESAUN_REMATA/.test(e.message)) { sai(true); throw new Error('Sesaun remata. Tama fali.'); } throw e; }
  }

  // ───── login / rejistu ─────
  function tab(rej) {
    $('#tbTama').setAttribute('aria-selected', String(!rej)); $('#tbRej').setAttribute('aria-selected', String(rej));
    $('#fTama').hidden = rej; $('#fRej').hidden = !rej;
    (rej ? $('#rEmail') : $('#lEmail')).focus();
  }
  async function tama(ev) {
    ev.preventDefault();
    const b = ev.submitter || $('#fTama .btn'), m = $('#lMsg'); m.textContent = ''; b.disabled = true;
    try {
      const r = await api('hrLogin', $('#lEmail').value, $('#lCode').value);
      S.tok = r.token; S.email = r.email; S.naran = r.naran;
      try { sessionStorage.setItem(KEY, JSON.stringify({ t: S.tok, e: S.email, n: S.naran })); } catch (e) { }
      $('#lCode').value = ''; abre();
    } catch (e) { m.textContent = e.message; }
    b.disabled = false;
  }
  async function rejistu(ev) {
    ev.preventDefault();
    const b = ev.submitter || $('#fRej .btn'), m = $('#rMsg'); m.textContent = ''; m.className = 'err'; b.disabled = true;
    try {
      const r = await api('hrRejistu', { email: $('#rEmail').value, naran: $('#rNaran').value, inst: $('#rInst').value, website: $('#rWeb').value });
      m.className = 'ok';
      m.textContent = r.estadu === 'haruka' ? '✅ Kódigu asesu haruka ona ba ' + $('#rEmail').value.trim() + '. Haree Ita-nia email (inklui pasta Spam), depois klik "Tama".'
        : '✅ Rejistu simu ona. Admin sei aprova, depois Ita simu kódigu iha email.';
      $('#lEmail').value = $('#rEmail').value.trim();
    } catch (e) { m.textContent = e.message; }
    b.disabled = false;
  }
  function sai(silent) {
    if (S.tok && !silent) api('hrLogout', S.tok).catch(() => { });
    S.tok = ''; S.cache = {}; try { sessionStorage.removeItem(KEY); } catch (e) { }
    $('#vApp').hidden = true; $('#vLogin').hidden = false; ['wm', 'wmBar', 'lbx'].forEach(id => { const x = document.getElementById(id); if (x) x.remove(); });
  }

  // ───── marka-bee ─────
  const LOGO = new Image(); LOGO.src = 'img/lmsm.png';
  const logoOk = () => new Promise(ok => LOGO.complete && LOGO.naturalWidth ? ok() : (LOGO.onload = LOGO.onerror = () => ok()));
  async function wmLayer() {
    let w = document.getElementById('wm'); if (!w) { w = document.createElement('div'); w.id = 'wm'; document.body.appendChild(w); }
    let b = document.getElementById('wmBar'); if (!b) { b = document.createElement('div'); b.id = 'wmBar'; document.body.appendChild(b); }
    b.textContent = '🔒 LMSM · haree de\'it · ' + S.email;
    await logoOk();
    const c = document.createElement('canvas'); c.width = 360; c.height = 300; const x = c.getContext('2d');
    if (LOGO.naturalWidth) x.drawImage(LOGO, 145, 30, 70, 70 * LOGO.naturalHeight / LOGO.naturalWidth);
    x.translate(180, 175); x.rotate(-0.33); x.font = '600 14px system-ui,sans-serif'; x.fillStyle = '#0b2b27'; x.textAlign = 'center';
    x.fillText(S.email + ' · ' + new Date().toISOString().slice(0, 10), 0, 0);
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
    const t = '© LMSM · ' + S.email; x.strokeText(t, 10, c.height - 10); x.fillText(t, 10, c.height - 10);
    x.globalAlpha = 1;
    c.setAttribute('role', 'img');
    return c;
  }

  // ───── proteje ─────
  function proteje() {
    const no = e => { if (!$('#vApp').hidden) { e.preventDefault(); return false; } };
    ['contextmenu', 'copy', 'cut', 'dragstart', 'selectstart'].forEach(t => document.addEventListener(t, e => {
      if ($('#vApp').hidden || (e.target && /^(INPUT|SELECT)$/.test(e.target.tagName) && t !== 'contextmenu')) return; no(e);
    }, true));
    document.addEventListener('keydown', e => {
      if ($('#vApp').hidden) return;
      const k = String(e.key || '').toLowerCase(), m = e.ctrlKey || e.metaKey;
      if ((m && ['s', 'p', 'c', 'x', 'u', 'a'].indexOf(k) > -1 && !(k === 'a' && /^(INPUT)$/.test(e.target.tagName))) || (m && e.shiftKey && ['i', 'j', 's'].indexOf(k) > -1) || k === 'f12') { e.preventDefault(); toast('🔒 La permite.'); }
      if (k === 'printscreen') { blur(); try { navigator.clipboard.writeText('LMSM – la permite'); } catch (x) { } toast('🔒 Screenshot la permite. Marka-bee hatudu Ita-nia email.'); }
    }, true);
    window.addEventListener('beforeprint', () => { document.documentElement.classList.add('blur'); });
    window.addEventListener('afterprint', () => { document.documentElement.classList.remove('blur'); });
    window.addEventListener('blur', () => { if (!$('#vApp').hidden) blur(); });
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
    ['top', '📋', 'Lista tópiku', 'Tópiku rejistu tinan hotu no avaliasaun júri'],
    ['dash', '📊', 'Dashboard', 'LMSM iha númeru (tinan hotu)'],
    ['plan', '🗓️', 'Planu LMSM 2027', 'Sei prepara hela'],
    ['rej', '📝', 'Formuláriu Rejistrasaun', ''],
    ['fmt', '📐', 'Formatu LMSM', 'Guia Atividade Prátika & Mellor Prátika'],
    ['anu', '📢', 'Poster Anúnsiu rezultadu 2026', 'Rezultadu ofisiál'],
    ['t10', '🏅', 'Tópiku 10 Klasifikasaun Di\'ak', 'Poster tópiku 10 di\'ak liu LMSM 2026']];
  function nav() {
    $('#nav').innerHTML = '<button type="button" data-v="home"' + (S.view === 'home' ? ' aria-current="page"' : '') + '>🏠 Inísiu</button>' +
      MENU.map(m => '<button type="button" data-v="' + m[0] + '"' + (S.view === m[0] ? ' aria-current="page"' : '') + '>' + m[1] + ' ' + E(m[2]) + (m[0] === 'rej' ? rejTag() : '') + '</button>').join('');
    $('#nav').querySelectorAll('[data-v]').forEach(b => b.onclick = () => go(b.dataset.v));
  }
  const rejTag = () => S.cache.rej ? (S.cache.rej.loke ? ' 🟢' : ' 🔴') : '';
  function go(v) {
    S.view = v; nav(); scrollTo(0, 0);
    const M = $('#main');
    ({ home, gal, top, dash, plan, rej, fmt: formatu, anu, t10 }[v] || home)(M);
    try { history.replaceState(null, '', '#' + v); } catch (e) { }
  }
  const spin = t => '<div class="card spin">⏳ ' + E(t || 'Karrega…') + '</div>';
  const fail = (M, e) => { M.innerHTML = '<div class="card"><p class="err">⚠️ ' + E(e.message || e) + '</p></div>'; };

  function home(M) {
    M.innerHTML = '<div class="card"><h2>Bemvindu, ' + E(S.naran || '') + '</h2><p class="muted" style="margin:0">Hili ida husi menu. Foto, lista no poster iha ne\'e <b>haree de\'it</b> – la bele download, imprime ka fahe.</p></div>' +
      '<div class="home">' + MENU.map(m => '<button type="button" data-v="' + m[0] + '"><i aria-hidden="true">' + m[1] + '</i><b>' + E(m[2]) + '</b><span>' +
        (m[0] === 'rej' ? (S.cache.rej ? (S.cache.rej.loke ? '<span class="tag g">🟢 Loke</span>' : '<span class="tag r">🔴 Taka</span>') : 'Estadu rejistu') : E(m[3])) + '</span></button>').join('') + '</div>';
    M.querySelectorAll('[data-v]').forEach(b => b.onclick = () => go(b.dataset.v));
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
        if (a.cover) wmCanvas(a.cover).then(c => b.replaceChild(c, b.firstChild)).catch(() => { });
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
        if (f.thumb) wmCanvas(f.thumb).then(c => b.appendChild(c)).catch(() => { });
      });
    } catch (e) { fail(M, e); }
  }
  async function lbx(items, i) {
    let d = document.getElementById('lbx'); if (d) d.remove();
    d = document.createElement('div'); d.id = 'lbx'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Foto');
    d.innerHTML = '<div class="spin" style="color:#fff">⏳</div><button class="btn x" type="button" aria-label="Taka">✕</button>' +
      (i > 0 ? '<button class="btn pv" type="button" aria-label="Foto anterior">‹</button>' : '') + (i + 1 < items.length ? '<button class="btn nx" type="button" aria-label="Foto tuir mai">›</button>' : '');
    document.body.appendChild(d);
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
  const AV = { 'TOP 10': 't10', 'PASA': 'pa', 'La pasa': 'lp', 'La avalia': 'la' };
  async function top(M) {
    M.innerHTML = spin('Karrega lista tópiku…');
    try {
      const r = S.cache.top || (S.cache.top = await dadus('topiku'));
      if (S.view !== 'top') return;
      const R = r.rows, uniq = k => Array.from(new Set(R.map(x => String(x[k] || '')).filter(String))).sort((a, b) => k === 'tinan' ? b - a : a.localeCompare(b));
      const sel = (id, l, k) => '<label for="' + id + '">' + l + '<select id="' + id + '"><option value="">Hotu</option>' + uniq(k).map(v => '<option>' + E(v) + '</option>').join('') + '</select></label>';
      M.innerHTML = '<div class="card"><h2>📋 Lista tópiku rejistu</h2><p class="muted" style="margin:0">Tópiku hotu ne\'ebé rejistu iha LMSM, tinan hotu. Dadus husi Sentru Dadus LMSM (atualiza ' + E(r.atualiza) + ').</p>' +
        '<div class="flt">' + sel('fT', 'Tinan aplika', 'tinan') + sel('fM', 'Munisípiu', 'munisipiu') + sel('fN', 'Nivel eskola', 'nivel') + sel('fA', 'Avaliasaun júri', 'aval') +
        '<label for="fQ">Buka<input id="fQ" type="search" placeholder="Eskola ka tópiku…"></label></div><p class="muted" id="fInfo" aria-live="polite" style="margin:0"></p></div>' +
        '<div class="tblw"><table><thead><tr><th scope="col">Munisípiu</th><th scope="col">Nivel eskola</th><th scope="col">Naran eskola</th><th scope="col">Tópiku atividade</th><th scope="col">Tinan aplika</th><th scope="col">Avaliasaun júri</th></tr></thead><tbody id="tb"></tbody></table></div>' +
        '<div style="text-align:center;margin-top:10px"><button class="btn ghost" type="button" id="fMais" hidden>Hatudu tan</button></div>';
      let lim = 200;
      const nk = v => String(v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      const draw = () => {
        const f = { tinan: $('#fT').value, munisipiu: $('#fM').value, nivel: $('#fN').value, aval: $('#fA').value }, q = nk($('#fQ').value.trim());
        const L = R.filter(x => Object.keys(f).every(k => !f[k] || String(x[k]) === f[k]) && (!q || nk(x.eskola + ' ' + x.topiku).indexOf(q) > -1));
        $('#tb').innerHTML = L.slice(0, lim).map(x => '<tr><td>' + E(x.munisipiu || '–') + '</td><td>' + E(x.nivel || '–') + '</td><td>' + E(x.eskola) + '</td><td>' + E(x.topiku) + '</td><td>' + E(x.tinan) +
          '</td><td class="av ' + (AV[x.aval] || '') + '">' + E(x.aval) + '</td></tr>').join('') || '<tr><td colspan="6" class="muted">Laiha tópiku tuir filtru.</td></tr>';
        $('#fInfo').textContent = fmt(L.length) + ' tópiku' + (L.length > lim ? ' · hatudu ' + fmt(lim) : '');
        $('#fMais').hidden = L.length <= lim;
      };
      ['fT', 'fM', 'fN', 'fA'].forEach(id => $('#' + id).onchange = () => { lim = 200; draw(); });
      $('#fQ').oninput = () => { lim = 200; draw(); };
      $('#fMais').onclick = () => { lim += 200; draw(); };
      draw();
    } catch (e) { fail(M, e); }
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
        ['⚖️', 'Projetu avalia husi júri (tinan hotu)', fmt(d.avalia) + ' / ' + fmt(d.projetu), 'Projetu ne\'ebé júri avalia (PASA, TOP 10 ka La pasa) kompara ho projetu rejistu hotu.'],
        ['🏅', 'Projetu pasa (PASA + TOP 10) (tinan hotu)', fmt(d.pasa), 'Projetu pasa hotu: PASA (Manán Na\'in) no TOP 10.'],
        ['🏫', 'Eskola no universidade (tinan hotu)', fmt(d.eskola), 'Instituisaun ne\'ebé haruka projetu. Kada instituisaun konta dala ida.'],
        ['📍', 'Munisípiu (tinan hotu)', fmt(d.munisipiu), 'Munisípiu ne\'ebé projetu mai husi.'],
        ['🌏', 'Susesu internasionál (tinan hotu)', fmt(d.suksesu), 'Partisipasaun LMSM iha kompetisaun ka konferénsia internasionál.']];
      M.innerHTML = '<div class="card"><h2>📊 Dashboard LMSM</h2><p class="muted" style="margin:0">LMSM iha númeru, tinan hotu. Dadus husi Sentru Dadus LMSM (atualiza ' + E(d.atualiza) + ').</p></div>' +
        '<div class="kpis">' + K.map(k => '<div class="kpi"><i aria-hidden="true">' + k[0] + '</i><b>' + E(k[2]) + '</b><span>' + E(k[1]) + '</span><small>' + E(k[3]) + '</small></div>').join('') + '</div>';
    } catch (e) { fail(M, e); }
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
        (r.loke ? '<p>Formuláriu rejistrasaun LMSM ' + E(r.tinan || '') + ' loke ona' + (r.taka ? ' to\'o ' + E(r.taka) : '') + '.</p><a class="btn" href="rejistu.html" target="_blank" rel="noopener">📝 Loke formuláriu</a>'
          : '<p>Formuláriu rejistrasaun taka hela. Ita sei bele rejistu bainhira LMSM foun loke.</p>') + '</div>';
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
      const h = String(r.html || '');
      $('#fmtF').srcdoc = /<\/head>/i.test(h) ? h.replace(/<\/head>/i, guard + '</head>') : guard + h;
    } catch (e) { fail(M, e); }
  }

  // 7. Poster anúnsiu rezultadu 2026 (imajen públiku)
  async function anu(M) {
    M.innerHTML = '<div class="card"><h2>📢 Poster Anúnsiu rezultadu 2026</h2><p class="muted" style="margin:0">Anúnsiu ofisiál rezultadu LMSM 2026 (23 Novembru 2026).</p></div><div class="pimgs" id="pim"></div>';
    for (let i = 1; i <= 5; i++) {
      try { const c = await wmCanvas('img/rezultadu-2026/anunsiu-rezultadu-2026-' + i + '.jpg', 1400); c.setAttribute('aria-label', 'Poster anúnsiu rezultadu 2026 – pájina ' + i); if (S.view !== 'anu') return; $('#pim').appendChild(c); } catch (e) { }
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
  function abre() {
    $('#vLogin').hidden = true; $('#vApp').hidden = false;
    $('#who').textContent = (S.naran ? S.naran + ' · ' : '') + S.email;
    wmLayer();
    dadus('rejistu').then(r => { S.cache.rej = r; nav(); if (S.view === 'home') home($('#main')); }).catch(() => { });
    const v = location.hash.replace('#', '');
    go(MENU.some(m => m[0] === v) ? v : 'home');
  }
  function init() {
    $('#tbTama').onclick = () => tab(false); $('#tbRej').onclick = () => tab(true);
    $('#fTama').onsubmit = tama; $('#fRej').onsubmit = rejistu; $('#bSai').onclick = () => sai(false);
    proteje();
    try { const s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (s && s.t) { S.tok = s.t; S.email = s.e; S.naran = s.n; abre(); return; } } catch (e) { }
    if (/[?&]rejistu\b/.test(location.search)) tab(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
