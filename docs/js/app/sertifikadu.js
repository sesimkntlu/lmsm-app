/* ═════════ LMSM – Tambahan: tab "🎓 Sertifikadu" (Admin) ═════════
   Lista kanorin manán na'in no manorin akompañante; Admin bele hadia naran (rai iha tab "Sertifikadu Naran"),
   download sertifikadu PDF (template orijinál, A4) no Word (bele hadia). Needs Sertifikadu.gs. Júri no Komisaun la haree. */
(function () {
  if (typeof S === 'undefined' || typeof api !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const adm = () => S.token && S.boot && S.boot.role === 'ADMIN';
  const PDFLIB = ['https:', '', 'cdnjs.cloudflare.com', 'ajax', 'libs', 'pdf-lib', '1.17.1', 'pdf-lib.min.js'].join('/');
  const JSZIP = ['https:', '', 'cdnjs.cloudflare.com', 'ajax', 'libs', 'jszip', '3.10.1', 'jszip.min.js'].join('/');
  const Z = { d: null, at: 0, q: '', tpl: {}, font: null };
  /* Kór grupu Field Visit iha ID kartaun (27-11-2026): sírkulu ki'ik iha kantu leten-loos.
     Mean = Lene Cece · Matak = Ili Kere-Kere · Kinur = Lene Hara. Presiza zz_FieldVisitKor.gs (getFvKor). */
  window.FVDOT = window.FVDOT || (function () {
    const COL = { 'Lene Cece': [229, 57, 53], 'Ili Kere-Kere': [46, 158, 68], 'Lene Hara': [255, 193, 7] };
    const key = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
    const D = { map: null, at: 0, miss: 0 };
    async function load(force) {
      if (!force && D.map && Date.now() - D.at < 120000) return D.map;
      const m = {};
      try { (await api('getFvKor') || []).forEach(g => (g.names || []).forEach(n => { const k = key(n); if (k && !m[k]) m[k] = g.name; })); } catch (e) { console.warn('FVDOT', e); }
      D.map = m; D.at = Date.now(); return m;
    }
    const group = name => (D.map && D.map[key(name)]) || '';
    const color = name => COL[group(name)] || null;
    // posisaun iha template 1500 × 2000 px
    const CX = 1418, CY = 104, R = 46;
    // testu ki'ik okos sírkulu: "FIELD VISIT" + naran sítiu (ema hotu komprende kór nia signifikadu)
    const lines = g => { const i = g.indexOf(' '); return i < 0 ? [g.toUpperCase()] : [g.slice(0, i).toUpperCase(), g.slice(i + 1).toUpperCase()]; };
    const LBL = { top: 192, l1: 226, l2: 255, sTop: 17, sL: 24 };
    function pdf(pg, name, ox, oy, cw, ch, font) {
      const c = color(name); if (!c) { D.miss++; return; }
      const k = cw / 1500;
      if (font) {
        const txt = (t, sz, y, rgb) => { const w = font.widthOfTextAtSize(t, sz * k); pg.drawText(t, { x: ox + CX * k - w / 2, y: oy + ch - y * k, size: sz * k, font: font, color: rgb }); };
        txt('FIELD VISIT', LBL.sTop, LBL.top, PDFLib.rgb(0.42, 0.42, 0.42));
        lines(group(name)).forEach((t, i) => txt(t, LBL.sL, i ? LBL.l2 : LBL.l1, PDFLib.rgb(0.13, 0.13, 0.13)));
      }
      pg.drawCircle({ x: ox + CX * k, y: oy + ch - CY * k, size: R * k, color: PDFLib.rgb(c[0] / 255, c[1] / 255, c[2] / 255),
        borderColor: PDFLib.rgb(1, 1, 1), borderWidth: 6 * k });
      pg.drawCircle({ x: ox + CX * k, y: oy + ch - CY * k, size: (R + 3) * k, borderColor: PDFLib.rgb(0.35, 0.35, 0.35), borderWidth: 1.2 * k });
    }
    function canvas(c, name, scale) {
      const col = color(name); if (!col) return; const s = scale || 1;
      c.save(); c.beginPath(); c.arc(CX * s, CY * s, R * s, 0, Math.PI * 2); c.fillStyle = `rgb(${col.join(',')})`; c.fill();
      c.lineWidth = 6 * s; c.strokeStyle = '#fff'; c.stroke();
      c.beginPath(); c.arc(CX * s, CY * s, (R + 3) * s, 0, Math.PI * 2); c.lineWidth = 1.2 * s; c.strokeStyle = '#595959'; c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      c.font = `bold ${LBL.sTop * s}px Helvetica, Arial, sans-serif`; c.fillStyle = '#6B6B6B'; c.fillText('FIELD VISIT', CX * s, LBL.top * s);
      c.font = `bold ${LBL.sL * s}px Helvetica, Arial, sans-serif`; c.fillStyle = '#212121';
      lines(group(name)).forEach((t, i) => c.fillText(t, CX * s, (i ? LBL.l2 : LBL.l1) * s)); c.restore();
    }
    return { load: load, group: group, pdf: pdf, canvas: canvas, D: D };
  })();
  const W = 841.89, H = 595.28, IMG_W = 2000, IMG_H = 1414, AVAIL = (1763 - 237) / IMG_W * W * 0.92, MAXP = 36, MINP = 22;
  const b64u8 = b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  const dl = (data, mime, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: mime })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 800); };
  const msg = t => { const m = document.getElementById('seMsg'); if (m) m.textContent = t; };
  async function busy(btn, fn) { const old = btn.textContent; btn.disabled = true; btn.textContent = 'Hein…'; try { await fn(); } catch (e) { msg('⚠️ ' + ((e && e.message) || e)); } btn.disabled = false; btn.textContent = old; }

  // ── PDF (pdf-lib, Times New Roman Bold, kór 0D491D, iha liña verde) ──
  async function lib() { if (typeof PDFLib === 'undefined') await loadScript(PDFLIB); }
  async function tpl(kind) { if (!Z.tpl[kind]) { msg('Karrega template sertifikadu…'); Z.tpl[kind] = await api('getSertTemplate', kind); } return Z.tpl[kind]; }
  const clean = (font, s) => { s = String(s).replace(/\s+/g, ' ').trim(); try { font.widthOfTextAtSize(s, 10); return s; } catch (e) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\x20-\x7E]/g, ''); } };
  const fit = (font, s) => { let pt = MAXP; while (pt > MINP && font.widthOfTextAtSize(s, pt) > AVAIL) pt--; return pt; };
  async function measureFont() { await lib(); if (!Z.font) { const d = await PDFLib.PDFDocument.create(); Z.font = await d.embedFont(PDFLib.StandardFonts.TimesRomanBold); } return Z.font; }
  async function makePdf(kind, people, title) {
    await lib(); const t = { lineY: kind === 'kanorin' ? 628 : 611 };
    const doc = await PDFLib.PDFDocument.create(), font = await doc.embedFont(PDFLib.StandardFonts.TimesRomanBold);
    let bg = null, img = null;   // PDF Canva (vetór) se iha; se lae PNG 300 dpi
    try { const v = await tpl('pdf'); if (v && v.b64) bg = (await doc.embedPdf(b64u8(v.b64), [kind === 'kanorin' ? 0 : 1]))[0]; } catch (e) { bg = null; }
    if (!bg) img = await doc.embedPng(b64u8((await tpl(kind)).b64));
    let sig = null; try { const a = await tpl('asina'); if (a && a.b64) sig = await doc.embedPng(b64u8(a.b64)); } catch (e) { sig = null; }   // asinatura Luis Nívio
    const SW = 130 * W / 842.25, SH = SW * 525 / 900, SX = W * 0.5006 - SW / 2, SY = H - (465.3 + 7) / 595.5 * H;
    doc.setTitle(title); doc.setAuthor('Komisaun Organizadór LMSM 2026');
    try { doc.catalog.getOrCreateViewerPreferences().setPrintScaling(PDFLib.PrintScaling.None); } catch (e) { }   // imprime tamañu loos A4 (la redús)
    const y = (IMG_H - (t.lineY - 55)) / IMG_H * H, col = PDFLib.rgb(0x0D / 255, 0x49 / 255, 0x1D / 255);
    people.forEach(p => { const pg = doc.addPage([W, H]); if (bg) pg.drawPage(bg, { x: 0, y: 0, width: W, height: H }); else pg.drawImage(img, { x: 0, y: 0, width: W, height: H });
      if (sig) pg.drawImage(sig, { x: SX, y: SY, width: SW, height: SH });
      const s = clean(font, p.name), pt = fit(font, s); pg.drawText(s, { x: (W - font.widthOfTextAtSize(s, pt)) / 2, y: y, size: pt, font: font, color: col }); });
    return await doc.save();
  }
  async function makeDocx(kind, people, title) {
    const font = await measureFont();
    const r = await api('exportSertDocx', { kind: kind, name: title, people: people.map(p => ({ name: p.name, pt: fit(font, clean(font, p.name)) })) });
    return { name: r.name, u8: b64u8(r.b64), mime: r.mime };
  }
  // ── ID KARTAUN (template 1500 x 2000 px; Naran Kompleitu + Naran Eskola iha kaixa "NARAN") ──
  const ID_CX = { kanorin: 791, manorin: 756 }, ID_AV = 1080, ID_Y0 = 1085, ID_Y1 = 1328;
  function idWrap(font, s, max, min) {
    let sz = max; while (sz > min && font.widthOfTextAtSize(s, sz) > ID_AV) sz--;
    if (font.widthOfTextAtSize(s, sz) <= ID_AV) return { lines: [s], sz: sz };
    const w = s.split(' '); let best = null;
    for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(font.widthOfTextAtSize(a, 10), font.widthOfTextAtSize(b, 10)); if (!best || m < best.m) best = { m: m, l: [a, b] }; }
    const L = best ? best.l : [s]; sz = Math.round(max * 0.85);
    while (sz > Math.round(min * 0.8) && L.some(l => font.widthOfTextAtSize(l, sz) > ID_AV)) sz--;
    return { lines: L, sz: sz };
  }
  function drawId(pg, img, fB, fR, kind, p, ox, oy, cw, ch) {
    const k = cw / 1500, toY = py => oy + ch - py * k, cx = ox + ID_CX[kind] * k;
    pg.drawImage(img, { x: ox, y: oy, width: cw, height: ch });
    window.FVDOT.pdf(pg, p.name, ox, oy, cw, ch, fB);
    const nm = idWrap(fB, clean(fB, p.name), 86, 50), sc = idWrap(fR, clean(fR, p.school || ''), 52, 34);
    const hN = nm.lines.length * nm.sz * 1.08, hS = p.school ? sc.lines.length * sc.sz * 1.15 : 0, gap = p.school ? 24 : 0;
    let y = ID_Y0 + (ID_Y1 - ID_Y0 - (hN + gap + hS)) / 2;
    nm.lines.forEach(l => { y += nm.sz * 0.98; pg.drawText(l, { x: cx - fB.widthOfTextAtSize(l, nm.sz) * k / 2, y: toY(y), size: nm.sz * k, font: fB, color: PDFLib.rgb(7 / 255, 1 / 255, 173 / 255) }); y += nm.sz * 0.1; });
    y += gap;
    if (p.school) sc.lines.forEach(l => { y += sc.sz * 1.0; pg.drawText(l, { x: cx - fR.widthOfTextAtSize(l, sc.sz) * k / 2, y: toY(y), size: sc.sz * k, font: fR, color: PDFLib.rgb(31 / 255, 33 / 255, 34 / 255) }); y += sc.sz * 0.15; });
  }
  /** ID kartaun PDF. a4 = true → A4, kartaun 4 kada pájina (98 × 130,7 mm) ho liña koa; false → kartaun ida kada pájina. */
  async function makeIdPdf(kind, people, title, a4) {
    await lib(); const t = await tpl('id' + kind);
    msg('Karrega grupu Field Visit…'); await window.FVDOT.load(); window.FVDOT.D.miss = 0;
    const doc = await PDFLib.PDFDocument.create(), img = await doc.embedPng(b64u8(t.b64));
    const fB = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold), fR = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    doc.setTitle(title); doc.setAuthor('Komisaun Organizadór LMSM 2026');
    const mm = 72 / 25.4, cw = 98 * mm, ch = cw * 4 / 3;
    if (!a4) { people.forEach(p => drawId(doc.addPage([cw, ch]), img, fB, fR, kind, p, 0, 0, cw, ch)); return await doc.save(); }
    const PW = 595.28, PH = 841.89, g = 4 * mm, mx = (PW - 2 * cw - g) / 2, my = (PH - 2 * ch - g) / 2;
    let pg = null;
    people.forEach((p, i) => {
      if (i % 4 === 0) pg = doc.addPage([PW, PH]);
      const c = i % 2, r = Math.floor((i % 4) / 2), x = mx + c * (cw + g), y = PH - my - (r + 1) * ch - r * g;
      drawId(pg, img, fB, fR, kind, p, x, y, cw, ch);
      pg.drawRectangle({ x: x, y: y, width: cw, height: ch, borderColor: PDFLib.rgb(0.7, 0.7, 0.7), borderWidth: 0.4, borderDashArray: [3, 3] });
    });
    return await doc.save();
  }
  const safe = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ()'-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  const lbl = k => k === 'kanorin' ? 'Kanorin Manán Na’in' : 'Manorin Akompañante';

  // ── tab ──
  function addTabBtn() {
    if (!adm()) return;
    document.querySelectorAll('#app .tabs').forEach(t => {
      if (!t.querySelector('[data-at]') || t.querySelector('[data-se]')) return;
      const b = document.createElement('button'); b.className = 'btn ' + (S.view === 'sert' ? '' : 'ghost'); b.setAttribute('data-se', '1'); b.textContent = '🎓 Sertifikadu & ID';
      b.onclick = () => { render(); scrollTo(0, 0); };
      const ref = t.querySelector('[data-ka]') || t.querySelector('[data-at="res"]'); ref && ref.nextSibling ? t.insertBefore(b, ref.nextSibling) : t.appendChild(b);
    });
  }
  window.lmsmSertMk = { pdf: makePdf, id: makeIdPdf, list: async () => { if (!Z.d) { Z.d = await api('getSertList'); Z.at = Date.now(); } return Z.d; } };   // 📦 Download hili
  async function render(force) {
    S.view = 'sert'; if (typeof hideBar === 'function') hideBar();
    const app = document.getElementById('app'), tabs = typeof roleTabs === 'function' ? roleTabs('sert') : '';
    if (force || !Z.d || Date.now() - Z.at > 120000) {
      app.innerHTML = tabs + '<div class="card center"><div class="spin"></div>Karrega lista sertifikadu…</div>';
      if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn();
      try { Z.d = await api('getSertList'); Z.at = Date.now(); }
      catch (e) { app.innerHTML = tabs + '<div class="card hint">' + E((e && e.message) || e) + '</div>'; if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn(); return; }
      if (S.view !== 'sert') return;
    }
    draw();
  }
  const shown = kind => { const q = Z.q.toLowerCase(); return Z.d[kind].filter(x => !q || (x.name + ' ' + x.orig + ' ' + x.school + ' ' + x.mun + ' ' + x.title).toLowerCase().indexOf(q) > -1); };
  function rows(kind) {
    const L = shown(kind);
    return `<table class="seTbl"><tr><th>No</th><th style="width:34%">Naran iha sertifikadu (bele hadi’a)</th><th>${kind === 'kanorin' ? 'Eskola / Tópiku' : 'Eskola'}</th><th>Sertifikadu</th></tr>` +
      L.map((x, i) => `<tr class="${x.edited ? 'ed' : ''}" data-k="${E(x.key)}"><td>${i + 1}</td>
        <td><input value="${E(x.name)}" data-k="${E(x.key)}" data-v="${E(x.name)}" maxlength="80" aria-label="Naran ${E(x.orig)}">
          ${x.edited ? `<div class="seOrig">✏️ Hadi’a ona · Formuláriu Rejistrasaun: ${E(x.orig)}</div>` : ''}</td>
        <td>${E(x.school)}<div class="seSub">${E(x.mun || '')}${kind === 'kanorin' ? ' · ' + E(x.title) : ''}</div></td>
        <td class="seBtns"><button class="btn sm" data-sv="${E(x.key)}" title="Rai naran">💾</button>${x.edited ? ` <button class="btn ghost sm" data-rs="${E(x.key)}" title="Fila fali ba naran Formuláriu Rejistrasaun">↺</button>` : ''}
          <button class="btn ghost sm" data-one="${kind}|pdf|${E(x.key)}">📕 PDF</button> <button class="btn ghost sm" data-one="${kind}|docx|${E(x.key)}">📝 Word</button> <button class="btn ghost sm" data-one="${kind}|id|${E(x.key)}">🪪 ID</button></td></tr>`).join('') +
      (L.length ? '' : '<tr><td colspan="4" class="muted">Laiha.</td></tr>') + '</table>';
  }
  function draw() {
    const d = Z.d, app = document.getElementById('app'), nE = d.kanorin.concat(d.manorin).filter(x => x.edited).length;
    app.innerHTML = (typeof roleTabs === 'function' ? roleTabs('sert') : '') + `
      <div class="card top seHead"><h1>🎓 Sertifikadu no ID Kartaun LMSM 2026</h1>
        <p>Kanorin manán na’in (tópiku PASA) no manorin akompañante, husi Formuláriu Rejistrasaun (sempre foun). Template sertifikadu no ID kartaun orijinál la muda. ID kartaun ho Naran Kompleitu no Naran Eskola (A4, kartaun 4 kada pájina, ho liña ko’a).</p>
        <p style="font-size:13px"><b>Hadi’a naran:</b> se kanorin ka manorin konfirma naran loos, hakerek iha kaixa naran no klik 💾 (ka Enter). Naran foun rai iha tab “Sertifikadu Naran” iha Google Sheet rezultadu – Formuláriu Rejistrasaun la muda. ↺ = fila fali ba naran orijinál.</p>
        <p style="font-size:13px;opacity:.85">Sertifikadu kanorin ${d.kanorin.length} · manorin ${d.manorin.length} · naran hadi’a ona ${nE} · dadus to’o ${E(d.asof)}</p></div>
      <div class="card"><b>⬇ Download (tuir buka / filtru)</b>
        <div class="kaBar" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
          <button class="btn sm" data-all="kanorin|pdf">📕 PDF kanorin hotu</button><button class="btn sm" data-all="manorin|pdf">📕 PDF manorin hotu</button>
          <button class="btn ghost sm" data-all="kanorin|docx">📝 Word kanorin hotu</button><button class="btn ghost sm" data-all="manorin|docx">📝 Word manorin hotu</button>
          <button class="btn sm" data-id="kanorin">🪪 ID partisipante hotu (A4)</button><button class="btn sm" data-id="manorin">🪪 ID manorin hotu (A4)</button>
          <button class="btn ghost sm" id="seZip">📦 PDF ida-idak (ZIP)</button><button class="btn ghost sm" id="seRef">↻ Atualiza</button><button class="btn sm" id="seDrive">💾 Rai hotu iha Google Drive (troka tuan)</button></div>
        <div id="seMsg" class="muted" style="margin-top:6px"></div>
        <div class="filters" style="margin-top:10px"><div><label for="seQ">🔎 Buka naran / eskola / munisípiu / tópiku</label><input id="seQ" type="text" value="${E(Z.q)}"></div></div></div>
      <div class="card"><h2 style="margin:0">👩‍🎓 Kanorin Manán Na’in (${shown('kanorin').length})</h2>${rows('kanorin')}</div>
      <div class="card"><h2 style="margin:0">👩‍🏫 Manorin Akompañante (${shown('manorin').length})</h2>${rows('manorin')}</div>`;
    if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn();
    const qi = document.getElementById('seQ'); qi.oninput = e => { Z.q = e.target.value; const p = e.target.selectionStart; draw(); const n = document.getElementById('seQ'); n.focus(); n.setSelectionRange(p, p); };
    document.getElementById('seRef').onclick = () => render(true);
    const u8b64 = u8 => { let b = ''; for (let i = 0; i < u8.length; i += 0x8000) b += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(b); };
    document.getElementById('seDrive').onclick = e => busy(e.target, async () => {
      if (!confirm('Rai sertifikadu no ID kartaun foun hotu (lista kompletu, PDF + Word) iha Google Drive ▸ Sertifikadu LMSM 2026, no haruka file tuan ba lixu? Template sira la muda.')) return;
      let url = '', lixu = 0; const up = async (pre, name, u8, mime, ext) => { const r = await api('saveSertDrive', { prefix: pre, name: name, b64: u8b64(u8), mime: mime, ext: ext }); url = r.url; lixu += r.lixu; };
      for (const kind of ['kanorin', 'manorin']) {
        const L = d[kind], t = 'Sertifikadu LMSM 2026 - ' + lbl(kind), title = t + ' (' + L.length + ')';
        msg('💾 ' + title + ' – PDF…'); await up(t, title + '.pdf', new Uint8Array(await makePdf(kind, L, title)), 'application/pdf', '.pdf');
        msg('💾 ' + title + ' – Word…'); const f = await makeDocx(kind, L, title); await up(t, f.name, f.u8, f.mime, '.docx');
        const seen = {}, P = L.filter(x => !seen[x.key] && (seen[x.key] = 1)).map(x => ({ name: x.name, school: x.school }));
        const ti = 'ID Kartaun LMSM 2026 - ' + (kind === 'kanorin' ? 'Partisipante' : 'Manorin Akompañante'), tt = ti + ' (' + P.length + ')';
        msg('💾 ' + tt + '…'); await up(ti, tt + '.pdf', new Uint8Array(await makeIdPdf(kind, P, tt, true)), 'application/pdf', '.pdf');
      }
      const m = document.getElementById('seMsg'); if (m) m.innerHTML = '✅ Sertifikadu (PDF + Word) no ID kartaun rai ona iha Google Drive · file tuan ' + lixu + ' ba lixu · <a href="' + E(url) + '" target="_blank" rel="noopener">Loke folder</a>';
    });
    const find = k => d.kanorin.concat(d.manorin).find(x => x.key === k);
    const save = async (key, val, btn) => {
      const r = await api('saveSertNaran', key, val);
      [d.kanorin, d.manorin].forEach(L => L.forEach(x => { if (x.key === r.key) { x.name = r.name; x.edited = r.edited; } }));
      draw(); msg(r.edited ? '✅ Naran rai ona: ' + r.name : '↺ Fila fali ba naran Formuláriu Rejistrasaun: ' + r.name);
    };
    app.querySelectorAll('.seTbl input').forEach(inp => {
      inp.oninput = () => inp.classList.toggle('chg', inp.value.trim() !== inp.dataset.v);
      inp.onkeydown = e => { if (e.key === 'Enter') { const b = app.querySelector(`[data-sv="${CSS.escape(inp.dataset.k)}"]`); b && b.click(); } };
    });
    app.querySelectorAll('[data-sv]').forEach(b => b.onclick = () => busy(b, async () => {
      const inp = app.querySelector(`input[data-k="${CSS.escape(b.dataset.sv)}"]`), v = inp.value.replace(/\s+/g, ' ').trim();
      if (!v) throw new Error('Naran labele mamuk (uza ↺ atu fila fali ba naran orijinál).');
      await save(b.dataset.sv, v);
    }));
    app.querySelectorAll('[data-rs]').forEach(b => b.onclick = () => busy(b, () => save(b.dataset.rs, '')));
    const current = x => { const inp = app.querySelector(`input[data-k="${CSS.escape(x.key)}"]`); return inp && inp.value.trim() ? inp.value.trim() : x.name; };
    app.querySelectorAll('[data-one]').forEach(b => b.onclick = () => busy(b, async () => {
      const [kind, fmt, key] = b.dataset.one.split('|'), x = find(key), p = [{ name: current(x) }];
      const title = 'Sertifikadu LMSM 2026 - ' + safe(p[0].name);
      if (current(x) !== x.name) msg('⚠️ Naran seidauk rai (klik 💾). Sertifikadu ne’e uza naran iha kaixa.');
      if (fmt === 'id') { const t2 = 'ID Kartaun LMSM 2026 - ' + safe(p[0].name); dl(await makeIdPdf(kind, [{ name: p[0].name, school: x.school }], t2, false), 'application/pdf', t2 + '.pdf'); msg('✅ ' + t2); return; }
      if (fmt === 'pdf') dl(await makePdf(kind, p, title), 'application/pdf', title + '.pdf');
      else { const f = await makeDocx(kind, p, title); dl(f.u8, f.mime, f.name); }
      msg('✅ ' + title);
    }));
    app.querySelectorAll('[data-id]').forEach(b => b.onclick = () => busy(b, async () => {
      const kind = b.dataset.id, seen = {}, L = shown(kind).filter(x => !seen[x.key] && (seen[x.key] = 1)).map(x => ({ name: current(x), school: x.school }));
      if (!L.length) throw new Error('Laiha naran.');
      const title = 'ID Kartaun LMSM 2026 - ' + (kind === 'kanorin' ? 'Partisipante' : 'Manorin Akompañante') + ' (' + L.length + ')';
      msg('Kria ID kartaun… (' + L.length + ')'); dl(await makeIdPdf(kind, L, title, true), 'application/pdf', title + '.pdf'); msg('✅ ' + title);
    }));
    app.querySelectorAll('[data-all]').forEach(b => b.onclick = () => busy(b, async () => {
      const [kind, fmt] = b.dataset.all.split('|'), L = shown(kind); if (!L.length) throw new Error('Laiha naran.');
      const title = 'Sertifikadu LMSM 2026 - ' + lbl(kind) + ' (' + L.length + ')';
      msg('Kria ' + (fmt === 'pdf' ? 'PDF' : 'Word') + '… (' + L.length + ' sertifikadu)');
      if (fmt === 'pdf') dl(await makePdf(kind, L, title), 'application/pdf', title + '.pdf');
      else { const f = await makeDocx(kind, L, title); dl(f.u8, f.mime, f.name); }
      msg('✅ ' + title);
    }));
    document.getElementById('seZip').onclick = e => busy(e.target, async () => {
      if (typeof JSZip === 'undefined') await loadScript(JSZIP);
      const z = new JSZip(); let n = 0;
      for (const kind of ['kanorin', 'manorin']) { const L = shown(kind);
        for (let i = 0; i < L.length; i++) { msg('Kria sertifikadu ' + lbl(kind) + ' ' + (i + 1) + ' / ' + L.length);
          z.file((kind === 'kanorin' ? '1. Kanorin' : '2. Manorin') + '/' + String(i + 1).padStart(3, '0') + ' ' + safe(L[i].name) + '.pdf', await makePdf(kind, [L[i]], 'Sertifikadu LMSM 2026 - ' + L[i].name), { binary: true }); n++; } }
      msg('Halo ZIP…');
      dl(await z.generateAsync({ type: 'blob', compression: 'STORE', platform: 'DOS', mimeType: 'application/zip' }), 'application/zip', 'LMSM2026_Sertifikadu_PDF_' + n + '.zip');
      msg('✅ ZIP download ona (' + n + ' sertifikadu).');
    });
    if (window.lmsmTrAll) setTimeout(window.lmsmTrAll, 0);
  }
  function run() { try { addTabBtn(); } catch (e) { console.warn('LMSM sertifikadu', e); } }
  const app = document.getElementById('app');
  if (app) new MutationObserver(run).observe(app, { childList: true });
  run();
})();
