/* ═════════ LMSM – Tambahan: tab "🏅 Sertifikadu & ID OC" (Admin) ═════════
   Sertifikadu (template Canva orijinál, A4) ba Voluntáriu · OC Kanorin · OC Manorin/Supervisor + ID KARTAUN (Komisaun Organizadór,
   Staff KNTLU). Haree (preview) molok download · hadia naran · aumenta ema · PDF ida-idak ka hotu (kópia iha Drive).
   Naran: Cinzel Bold (sertifikadu) · Helvetica Bold azul (ID, hanesan ID partisipante). Asinatura Sekretáriu Ezekutivu iha sertifikadu.
   Needs SertifikaduKO.gs, SertifikaduKO_Preview.gs, SertifikaduKO_ID.gs, FieldVisit.gs, Sertifikadu.gs. Paste right BEFORE </body>. */
(function () {
  if (typeof S === 'undefined' || typeof api !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const adm = () => S.token && S.boot && S.boot.role === 'ADMIN';
  const PDFLIB = 'vendor/pdf-lib@1.17.1/pdf-lib.min.js';
  const FONTKIT = 'vendor/fontkit@1.1.1/fontkit.umd.min.js';
  const T = { voluntariu: '🙋 Voluntáriu', kokanorin: '🎓 KO Kanorin (estudante)', komanorin: '👨‍🏫 KO Manorin / Supervisor', staff: '🏛️ Staff TLNCU' };
  const PRE = { voluntariu: 'Voluntariu', kokanorin: 'KO Kanorin', komanorin: 'KO Manorin Supervisor', staff: 'Staff TLNCU' };
  const K = { d: null, t: 'kokanorin', tpl: null, sig: null, prev: null, ids: null, img: {}, fontOk: false };
  // ── pozisaun (pt template sertifikadu 842.25 × 595.5) ──
  const SIG_IN_TPL = true;   // asinatura Sekretáriu Ezekutivu iha ona template (27-11-2026) – la hatama dala rua
  const CW = 842.25, CH = 595.5, NAME_MAXW = 520, NAME_PT = 26, NAME_MIN = 16, SIG_W = 130, SIG_H = 130 * 525 / 900, SIG_CX = (337.0 + 536.4) / 2, SIG_BOTTOM = 465.3 + 7;
  const NAME_COL = '#2B3612';
  // ── ID kartaun (px template 1500 × 2000): kaixa NARAN ──
  const ID = { staff: { y0: 975, y1: 1245 }, ko: { y0: 1068, y1: 1330 }, vol: { y0: 1085, y1: 1328 } }, ID_CXK = { vol: 790 }, ID_CX = 750, ID_AV = 1080, ID_BLUE = [7, 1, 173], ID_DARK = [31, 33, 34];
  const b64u8 = b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  const u8b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const dl = (u8, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u8], { type: 'application/pdf' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 800); };
  const fname = s => String(s).replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90);
  const msg = t => { const m = document.getElementById('skoMsg'); if (m) m.textContent = t; };
  const ld = src => typeof loadScript === 'function' ? loadScript(src) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const role = (t, p) => t === 'staff' ? (p.unit || '') : t === 'voluntariu' ? 'Voluntáriu' : p.unit ? (/supervisor/i.test(p.unit) ? 'Supervisor' : 'Komisaun ' + p.unit) : 'Komisaun Organizadora';

  // ── assets ──
  async function sigB64() { if (K.sig === null) { try { const a = await api('getSertTemplate', 'asina'); K.sig = a && a.b64 ? a.b64 : ''; } catch (e) { K.sig = ''; } } return K.sig; }
  async function prevAssets() {
    if (!K.prev) { msg('⏳ Karrega imajen sertifikadu…'); K.prev = await api('getSertKOAssets', 'cert'); }
    if (!K.fontOk && K.prev.font && typeof FontFace !== 'undefined') { try { const f = new FontFace('CinzelSKO', b64u8(K.prev.font)); await f.load(); document.fonts.add(f); K.fontOk = true; } catch (e) { self.lmsmErr && lmsmErr(e, 'sertifikadu-ko:34'); } }
    await sigB64();
    if (!K.img.sig && K.sig) K.img.sig = await loadImg('data:image/png;base64,' + K.sig);
    for (let i = 0; i < (K.prev.pages || []).length; i++) if (!K.img['c' + i] && K.prev.pages[i]) K.img['c' + i] = await loadImg('data:image/jpeg;base64,' + K.prev.pages[i]);
  }
  async function idAssets() {
    if (!K.ids) { msg('⏳ Karrega template ID kartaun…'); K.ids = await api('getSertKOAssets', 'id'); }
    for (const k of ['staff', 'ko', 'vol']) if (!K.img['id' + k] && K.ids[k]) K.img['id' + k] = await loadImg('data:image/jpeg;base64,' + K.ids[k]);
  }
  async function pdfAssets() {
    if (typeof PDFLib === 'undefined') await ld(PDFLIB);
    if (typeof fontkit === 'undefined') { try { await ld(FONTKIT); } catch (e) { self.lmsmErr && lmsmErr(e, 'sertifikadu-ko:45'); } }
  }

  // ── teksu ID (wrap 1–2 liña) – measure(s, size) ──
  function wrap(measure, s, max, min) {
    let sz = max; while (sz > min && measure(s, sz) > ID_AV) sz--;
    if (measure(s, sz) <= ID_AV) return { lines: [s], sz: sz };
    const w = s.split(' '); let best = null;
    for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(measure(a, 10), measure(b, 10)); if (!best || m < best.m) best = { m: m, l: [a, b] }; }
    const L = best ? best.l : [s]; sz = Math.round(max * 0.85);
    while (sz > Math.round(min * 0.8) && L.some(l => measure(l, sz) > ID_AV)) sz--;
    return { lines: L, sz: sz };
  }
  /** Layout ID: [{text, size, bold, y(baseline px)}] */
  function idLayout(kind, p, mB, mR) {
    const nm = wrap(mB, p.name, 86, 50), r = p.role || '', sc = wrap(mR, r, 52, 34);
    const hN = nm.lines.length * nm.sz * 1.08, hS = r ? sc.lines.length * sc.sz * 1.15 : 0, gap = r ? 24 : 0, Z = ID[kind];
    let y = Z.y0 + (Z.y1 - Z.y0 - (hN + gap + hS)) / 2; const out = [];
    nm.lines.forEach(l => { y += nm.sz * 0.98; out.push({ t: l, sz: nm.sz, b: true, y: y }); y += nm.sz * 0.1; });
    y += gap; if (r) sc.lines.forEach(l => { y += sc.sz; out.push({ t: l, sz: sc.sz, b: false, y: y }); y += sc.sz * 0.15; });
    return out;
  }
  // ── preview iha canvas ──
  function drawCert(cv, type, name) {
    const im = K.img['c' + K.d.types[type].page], s = im.width / CW, c = cv.getContext('2d');
    cv.width = im.width; cv.height = im.height; c.drawImage(im, 0, 0);
    if (K.img.sig && !SIG_IN_TPL) c.drawImage(K.img.sig, (SIG_CX - SIG_W / 2) * s, (SIG_BOTTOM - SIG_H) * s, SIG_W * s, SIG_H * s);
    const fam = K.fontOk ? 'CinzelSKO' : 'Times New Roman';
    let pt = NAME_PT; c.font = `bold ${pt * s}px "${fam}"`;
    while (pt > NAME_MIN && c.measureText(name).width > NAME_MAXW * s) { pt -= 0.5; c.font = `bold ${pt * s}px "${fam}"`; }
    c.fillStyle = NAME_COL; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillText(name, CW / 2 * s, (K.d.types[type].line - 11) * s);
  }
  function drawIdCv(cv, kind, p) {
    const im = K.img['id' + kind], c = cv.getContext('2d');
    if (!im) { cv.width = 750; cv.height = 200; c.fillStyle = '#B3261E'; c.font = '20px sans-serif'; c.fillText('⚠️ Template ID kartaun la hetan (' + kind + ').', 20, 90); c.fillText('Troka zz_SertifikaduKO4.gs + Deploy versaun foun.', 20, 125); return; }
    cv.width = im.width; cv.height = im.height; c.drawImage(im, 0, 0);
    window.FVDOT.canvas(c, p.name, im.width / 1500);
    const mB = (t, z) => { c.font = `bold ${z}px Helvetica, Arial, sans-serif`; return c.measureText(t).width; }, mR = (t, z) => { c.font = `${z}px Helvetica, Arial, sans-serif`; return c.measureText(t).width; };
    c.textAlign = 'center';
    idLayout(kind, p, mB, mR).forEach(x => { c.font = `${x.b ? 'bold ' : ''}${x.sz}px Helvetica, Arial, sans-serif`; c.fillStyle = `rgb(${(x.b ? ID_BLUE : ID_DARK).join(',')})`; c.fillText(x.t, ID_CXK[kind] || ID_CX, x.y); });
  }
  // ── PDF ──
  async function certPdf(type, names, title) {
    await pdfAssets();
    if (!K.tpl) { msg('⏳ Karrega template PDF orijinál…'); K.tpl = await api('getSertKOTemplate'); }
    const ty = K.d.types[type], doc = await PDFLib.PDFDocument.create();
    let font; try { if (typeof fontkit === 'undefined') throw 0; doc.registerFontkit(fontkit); font = await doc.embedFont(b64u8(K.tpl.font), { subset: true }); } catch (e) { font = await doc.embedFont(PDFLib.StandardFonts.TimesRomanBold); }
    const [bg] = await doc.embedPdf(b64u8(K.tpl.b64), [ty.page]), W = bg.width, H = bg.height, sg = await sigB64(), sig = sg ? await doc.embedPng(b64u8(sg)) : null;
    doc.setTitle(title); doc.setAuthor('Komisaun Organizadór LMSM 2026');
    try { doc.catalog.getOrCreateViewerPreferences().setPrintScaling(PDFLib.PrintScaling.None); } catch (e) { self.lmsmErr && lmsmErr(e, 'sertifikadu-ko:95'); }
    names.forEach(n => {
      const pg = doc.addPage([W, H]); pg.drawPage(bg, { x: 0, y: 0, width: W, height: H });
      if (sig && !SIG_IN_TPL) pg.drawImage(sig, { x: SIG_CX - SIG_W / 2, y: H - SIG_BOTTOM, width: SIG_W, height: SIG_H });
      const s = String(n || '').replace(/\s+/g, ' ').trim(); if (!s) return;
      let pt = NAME_PT; while (pt > NAME_MIN && font.widthOfTextAtSize(s, pt) > NAME_MAXW) pt -= 0.5;
      pg.drawText(s, { x: (W - font.widthOfTextAtSize(s, pt)) / 2, y: H - ty.line + 11, size: pt, font: font, color: PDFLib.rgb(0x2B / 255, 0x36 / 255, 0x12 / 255) });
    });
    return await doc.save();
  }
  /** ID PDF: a4 = 4 kartaun kada pájina (98 × 130,7 mm, liña koa) – hanesan ID partisipante; la a4 = kartaun ida kada pájina. */
  async function idPdf(kind, people, title, a4) {
    await pdfAssets(); await idAssets(); await window.FVDOT.load();
    const doc = await PDFLib.PDFDocument.create(), img = await doc.embedJpg(b64u8(K.ids[kind]));
    const fB = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold), fR = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    const cl = (f, s) => { s = String(s || '').replace(/\s+/g, ' ').trim(); try { f.widthOfTextAtSize(s, 10); return s; } catch (e) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\x20-\x7E]/g, ''); } };
    doc.setTitle(title); doc.setAuthor('Komisaun Organizadór LMSM 2026');
    const mm = 72 / 25.4, cw = 98 * mm, ch = cw * 4 / 3;
    const draw = (pg, p, ox, oy) => { const k = cw / 1500; pg.drawImage(img, { x: ox, y: oy, width: cw, height: ch }); window.FVDOT.pdf(pg, p.name, ox, oy, cw, ch, fB);
      const q = { name: cl(fB, p.name), role: cl(fR, p.role) };
      idLayout(kind, q, (t, z) => fB.widthOfTextAtSize(t, z), (t, z) => fR.widthOfTextAtSize(t, z)).forEach(x => { const f = x.b ? fB : fR, c = x.b ? ID_BLUE : ID_DARK;
        pg.drawText(x.t, { x: ox + (ID_CXK[kind] || ID_CX) * k - f.widthOfTextAtSize(x.t, x.sz) * k / 2, y: oy + ch - x.y * k, size: x.sz * k, font: f, color: PDFLib.rgb(c[0] / 255, c[1] / 255, c[2] / 255) }); }); };
    if (!a4) { people.forEach(p => draw(doc.addPage([cw, ch]), p, 0, 0)); return await doc.save(); }
    const PW = 595.28, PH = 841.89, g = 4 * mm, mx = (PW - 2 * cw - g) / 2, my = (PH - 2 * ch - g) / 2; let pg = null;
    people.forEach((p, i) => { if (i % 4 === 0) pg = doc.addPage([PW, PH]);
      const c = i % 2, r = Math.floor((i % 4) / 2), x = mx + c * (cw + g), y = PH - my - (r + 1) * ch - r * g;
      draw(pg, p, x, y); pg.drawRectangle({ x: x, y: y, width: cw, height: ch, borderColor: PDFLib.rgb(0.7, 0.7, 0.7), borderWidth: 0.4, borderDashArray: [3, 3] }); });
    return await doc.save();
  }
  async function saveDrive(u8, name, prefix) {
    try { const r = await api('saveSertDrive', { name: name, b64: u8b64(u8), mime: 'application/pdf', prefix: prefix, ext: '.pdf' }); return ' · kópia iha Google Drive ▸ Sertifikadu LMSM 2026' + (r && r.lixu ? ' (tuan ' + r.lixu + ' ba lixu)' : ''); }
    catch (e) { return ' · Drive: ' + ((e && e.message) || e); }
  }

  window.lmsmSertKO = { load: async () => { if (!K.d) K.d = await api('getSertKO'); return K.d; }, cert: certPdf, pre: PRE,   // 📦 Download hili
    id: async (type, people, title, a4) => { await idAssets(); await window.FVDOT.load(); return idPdf(K.d.idOf[type], people, title, a4); } };
  // ── preview modal (haree molok download) ──
  async function preview(mode, type, people, start) {
    try { if (mode === 'cert') await prevAssets(); else { await idAssets(); await window.FVDOT.load(); } } catch (e) { msg('⚠️ ' + ((e && e.message) || e)); return; }
    msg(''); const kind = K.d.idOf[type]; let i = start || 0;
    const ov = document.createElement('div'); ov.className = 'skoModal';
    const lbl = mode === 'cert' ? 'Sertifikadu' : 'ID Kartaun', all = people.length > 1;
    ov.innerHTML = `<div class="box"><div class="hd"><b>👁 ${lbl} – ${E(T[type])}</b>
        ${all ? '<button aria-label="Molok" class="btn sm ghost" data-p="-1">◀</button><span id="skoPg"></span><button aria-label="Tuir mai" class="btn sm ghost" data-p="1">▶</button>' : ''}
        <button class="btn sm ghost" data-x="1">✖ Taka</button></div>
      <div class="bd"><canvas id="skoCv"></canvas></div>
      <div class="ft"><span class="skoMuted" style="flex:1" id="skoNm"></span>
        ${mode === 'cert' ? `<button class="btn sm ghost" data-d="one">⬇ PDF ema ida-ne’e</button>${all ? `<button class="btn sm" data-d="all">⬇ PDF hotu (${people.length})</button>` : ''}`
          : `<button class="btn sm ghost" data-d="one">⬇ Kartaun ida-ne’e</button>${all ? `<button class="btn sm ghost" data-d="cards">⬇ Kartaun ida-idak (${people.length})</button>` : ''}<button class="btn sm" data-d="a4">⬇ A4 – kartaun 4 kada pájina${all ? ' (' + people.length + ')' : ''}</button>`}
        <span class="skoMsg" id="skoMMsg" style="width:100%"></span></div></div>`;
    document.body.appendChild(ov);
    const cv = ov.querySelector('#skoCv'), mm = t => { ov.querySelector('#skoMMsg').textContent = t; };
    const show = () => { const p = people[i]; if (mode === 'cert') drawCert(cv, type, p.name); else drawIdCv(cv, kind, p);
      ov.querySelector('#skoNm').textContent = p.name + (p.role ? ' · ' + p.role : ''); const pg = ov.querySelector('#skoPg'); if (pg) pg.textContent = (i + 1) + ' / ' + people.length; };
    show();
    const close = () => { ov.remove(); document.removeEventListener('keydown', key); };
    const key = e => { if (e.key === 'Escape') close(); if (all && e.key === 'ArrowRight') { i = (i + 1) % people.length; show(); } if (all && e.key === 'ArrowLeft') { i = (i - 1 + people.length) % people.length; show(); } };
    document.addEventListener('keydown', key);
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    ov.querySelector('[data-x]').onclick = close;
    ov.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { i = (i + Number(b.dataset.p) + people.length) % people.length; show(); });
    ov.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => {
      const o = b.textContent; b.disabled = true; b.textContent = '⏳ …';
      try {
        const d = b.dataset.d, set = d === 'one' ? [people[i]] : people;
        if (mode === 'cert') {
          const nm = d === 'one' ? 'Sertifikadu LMSM 2026 - ' + PRE[type] + ' - ' + fname(set[0].name) + '.pdf' : 'Sertifikadu LMSM 2026 - ' + PRE[type] + ' (' + set.length + ').pdf';
          mm('⏳ Prepara PDF…'); const u8 = await certPdf(type, set.map(p => p.name), nm.replace(/\.pdf$/, '')); dl(u8, nm);
          mm('✅ ' + nm + (d === 'all' ? await saveDrive(u8, nm, 'Sertifikadu LMSM 2026 - ' + PRE[type] + ' (') : ''));
        } else {
          const nm = d === 'one' ? 'ID Kartaun LMSM 2026 - ' + PRE[type] + ' - ' + fname(set[0].name) + '.pdf' : 'ID Kartaun LMSM 2026 - ' + PRE[type] + (d === 'a4' ? ' A4' : '') + ' (' + set.length + ').pdf';
          mm('⏳ Prepara ID kartaun…'); const u8 = await idPdf(kind, set, nm.replace(/\.pdf$/, ''), d === 'a4'); dl(u8, nm);
          mm('✅ ' + nm + (d !== 'one' ? await saveDrive(u8, nm, 'ID Kartaun LMSM 2026 - ' + PRE[type] + (d === 'a4' ? ' A4' : '') + ' (') : ''));
        }
      } catch (e) { mm('⚠️ ' + ((e && e.message) || e)); }
      b.disabled = false; b.textContent = o;
    });
  }

  // ── tab ──
  function addTabBtn() {
    if (!adm()) return;
    document.querySelectorAll('#app .tabs').forEach(t => {
      if (!t.querySelector('[data-at]') || t.querySelector('[data-sko]')) return;
      const b = document.createElement('button'); b.className = 'btn ' + (S.view === 'sko' ? '' : 'ghost'); b.setAttribute('data-sko', '1'); b.textContent = '🏅 Sertifikadu & ID KO';
      b.onclick = () => { render(); scrollTo(0, 0); };
      const ref = t.querySelector('[data-se]'); ref && ref.nextSibling ? t.insertBefore(b, ref.nextSibling) : t.appendChild(b);
    });
  }
  const shell = inner => { const app = document.getElementById('app'); app.innerHTML = (typeof roleTabs === 'function' ? roleTabs('sko') : '') + inner;
    if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn(); return app; };
  async function render(force) {
    S.view = 'sko'; if (typeof hideBar === 'function') hideBar();
    if (force || !K.d) {
      shell('<div class="card center"><div class="spin"></div>Karrega sertifikadu no Kartaun ID KO…</div>');
      try { K.d = await api('getSertKO'); } catch (e) { shell('<div class="card hint">' + E((e && e.message) || e) + '<br><small>Presiza SertifikaduKO.gs foun (Deploy ▸ Manage deployments ▸ ✏️ ▸ New version).</small></div>'); return; }
      if (S.view !== 'sko') return;
    }
    draw();
  }
  const people = t => (K.d.lists[t] || []).map(p => Object.assign({}, p, { role: role(t, p) }));
  function draw() {
    const d = K.d, t = K.t, L = people(t), hasCert = !!(d.types && d.types[t]), idk = d.idOf[t];
    const tabs = Object.keys(T).map(k => `<button class="btn sm ${t === k ? '' : 'ghost'}" data-skt="${k}">${T[k]} <span class="skoPill">${(d.lists[k] || []).length}</span></button>`).join('');
    const rows = L.map((p, i) => `<tr><td style="width:40px;text-align:center">${i + 1}</td>
      <td><input value="${E(p.name)}" data-old="${E(p.name)}" data-cat="${E(p.cat)}" class="skoNm" maxlength="90"></td>
      <td style="width:170px">${E(p.role)}</td>
      <td style="white-space:nowrap;width:1%"><button class="btn sm" data-sv="${i}" style="display:none">💾 Rai</button>
        ${hasCert ? `<button class="btn sm ghost" data-vc="${i}">👁 Sertifikadu</button>` : ''} ${idk ? `<button class="btn sm ghost" data-vi="${i}">👁 ID</button>` : ''}</td></tr>`).join('');
    const opt = (v, l) => `<option value="${E(v)}">${E(l)}</option>`;
    shell(`<div class="skoHero"><div class="k">LMSM 2026 · Komisaun Organizadora</div><h2>🏅 Sertifikadu & Kartaun ID – KO, Voluntáriu no Staff</h2>
        <div class="sub">Template Canva orijinál (layout no testu la muda) – aumenta de'it naran (no asinatura Sekretáriu Ezekutivu iha sertifikadu). Haree (👁) molok download.</div>
        <div class="skoT">${tabs}</div></div>
      ${hasCert && !d.tpl ? `<div class="skoWarn">⚠️ Atu download PDF sertifikadu: upload PDF sertifikadu (pájina 4) ba folder Google Drive <b>Sertifikadu LMSM 2026</b> ho naran <b>Template Sertifikadu KO (Canva).pdf</b>. Haree (👁) bele uza ona.</div>` : ''}
      <div class="card"><div class="skoBar">
          ${hasCert ? `<button class="btn sm" id="skoVcAll" ${L.length ? '' : 'disabled'}>👁 Haree sertifikadu hotu (${L.length})</button>` : '<span class="skoWarn" style="margin:0">Sertifikadu Staff TLNCU: design seidauk iha – haruka bainhira remata.</span>'}
          ${idk ? `<button class="btn sm" id="skoViAll" ${L.length ? '' : 'disabled'}>👁 Haree Kartaun ID hotu (${L.length})</button>` : '<span class="skoWarn" style="margin:0">Kartaun ID Voluntáriu: seidauk iha dezeñu – sei haruka bainhira remata.</span>'}
          <button class="btn sm ghost" id="skoRe">↻ Karrega fali</button></div>
        <div class="skoMuted" style="margin-bottom:8px">Hadi’a naran iha kaixa no klik 💾 Rai – naran foun mós uza iha grupu Field Visit no lista prezensa. ${idk ? 'ID kartaun: ' + (idk === 'ko' ? '“KOMISAUN ORGANIZADÓR”' : idk === 'vol' ? '“VOLUNTÁRIU”' : '“STAFF KNTLU”') + ', naran + ' + (t === 'staff' ? 'funsaun' : 'komisaun') + ' iha kaixa NARAN.' : ''}</div>
        <table class="skoTbl"><tr><th>No</th><th>Naran Kompletu (bele hadi’a)</th><th>${t === 'staff' ? 'Funsaun' : 'Komisaun / Kategoria'}</th><th>Haree</th></tr>
          ${rows || `<tr><td colspan="4" class="skoMuted" style="text-align:center">Seidauk iha naran – aumenta iha okos.</td></tr>`}</table>
        <div class="skoBar"><b>＋ Aumenta ${E(T[t])}:</b><input id="skoNew" placeholder="Naran kompletu">
          ${t === 'kokanorin' ? `<select id="skoUnit">${['Logistika', 'Protokolu', 'Seguransa'].map(u => opt(u, 'Komisaun ' + u)).join('')}</select>` : ''}
          <button class="btn sm" id="skoAdd">＋ Aumenta</button></div>
        ${t === 'voluntariu' && d.blankVol ? `<div class="skoMuted">Fatin voluntáriu seidauk iha naran: ${d.blankVol}</div>` : ''}${t === 'staff' && d.blankStaff ? `<div class="skoMuted">Fatin Staff TLNCU seidauk iha naran: ${d.blankStaff}</div>` : ''}
        <div class="skoBar"><b>Naran seluk (la rai iha lista):</b><input id="skoFree" placeholder="Naran kompletu">
          ${hasCert ? '<button class="btn sm ghost" id="skoFreeC">👁 Sertifikadu</button>' : ''}${idk ? '<button class="btn sm ghost" id="skoFreeI">👁 ID</button>' : ''}</div>
        <div class="skoMsg" id="skoMsg"></div></div>`);
    bind(L);
  }
  async function busy(btn, fn) { const o = btn.textContent; btn.disabled = true; btn.textContent = '⏳'; try { await fn(); } catch (e) { msg('⚠️ ' + ((e && e.message) || e)); } btn.disabled = false; btn.textContent = o; }
  function bind(L) {
    const app = document.getElementById('app'), $ = id => document.getElementById(id), t = K.t;
    app.querySelectorAll('[data-skt]').forEach(b => b.onclick = () => { K.t = b.dataset.skt; draw(); });
    $('skoRe').onclick = () => { K.tpl = null; render(true); };
    const inputs = [...app.querySelectorAll('.skoNm')], cur = i => Object.assign({}, L[i], { name: inputs[i].value.replace(/\s+/g, ' ').trim() || L[i].name });
    inputs.forEach((inp, i) => {
      inp.oninput = () => { const ch = inp.value.trim() !== inp.dataset.old; inp.classList.toggle('chg', ch); app.querySelector(`[data-sv="${i}"]`).style.display = ch ? '' : 'none'; };
      inp.onkeydown = e => { if (e.key === 'Enter' && inp.classList.contains('chg')) app.querySelector(`[data-sv="${i}"]`).click(); };
    });
    app.querySelectorAll('[data-sv]').forEach(b => b.onclick = () => busy(b, async () => { const inp = inputs[+b.dataset.sv];
      K.d = await api('sertKOSaveName', inp.dataset.cat, inp.dataset.old, inp.value); draw(); msg('✅ Naran rai ona: ' + inp.value.trim()); }));
    app.querySelectorAll('[data-vc]').forEach(b => b.onclick = () => preview('cert', t, [cur(+b.dataset.vc)], 0));
    app.querySelectorAll('[data-vi]').forEach(b => b.onclick = () => preview('id', t, [cur(+b.dataset.vi)], 0));
    const all = () => L.map((p, i) => cur(i));
    if ($('skoVcAll')) $('skoVcAll').onclick = () => preview('cert', t, all(), 0);
    if ($('skoViAll')) $('skoViAll').onclick = () => preview('id', t, all(), 0);
    $('skoAdd').onclick = () => busy($('skoAdd'), async () => { const n = $('skoNew').value.trim(); if (!n) throw new Error('Hakerek naran.');
      K.d = await api('sertKOAdd', t, n, $('skoUnit') ? $('skoUnit').value : ''); draw(); msg('✅ Aumenta ona: ' + n); });
    const free = () => { const n = $('skoFree').value.replace(/\s+/g, ' ').trim(); if (!n) { msg('⚠️ Hakerek naran.'); return null; }
      return { name: n, cat: '', unit: t === 'kokanorin' ? '' : t === 'komanorin' ? 'Supervisor' : '', role: role(t, { unit: t === 'komanorin' ? 'Supervisor' : '' }) }; };
    if ($('skoFreeC')) $('skoFreeC').onclick = () => { const p = free(); if (p) preview('cert', t, [p], 0); };
    if ($('skoFreeI')) $('skoFreeI').onclick = () => { const p = free(); if (p) preview('id', t, [p], 0); };
    if (window.lmsmTrAll) setTimeout(window.lmsmTrAll, 0);
  }
  function run() { try { addTabBtn(); } catch (e) { console.warn('LMSM sko', e); } }
  const app = document.getElementById('app');
  if (app) new MutationObserver(run).observe(app, { childList: true });
  run();
})();
