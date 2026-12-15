/* LMSM – Sentru Dadus: 🖼 Galeria (foto / vídeo iha Google Drive) no ⚡ Jera Automátiku
   (relatóriu, dashboard, infografiku, aprezentasaun PowerPoint, vídeu, lista tópiku, dadus CSV).
   Uza funsaun backend ne'ebé iha ona: galAlbums, galFotos, galFoto, galAlbumAdd, galUpload, galHamoos, vidList, vidLinkAdd, vidUpStart, vidUpChunk, vidHamoos. */
(function () {
  'use strict';
  const D = window.LMSM_D; if (!D) return;
  const { S, api, busy, toast, esc, fmt } = D;
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const yearOf = s => (String(s || '').match(/20\d\d/) || [''])[0];
  const ATIVIDADE = ['Ekspozisaun', 'Avaliasaun Júri', 'Estudu Kampu', 'Seremónia Abertura', 'Entrega Prémiu', 'Preparasaun', 'Enkerramentu', 'Seluk'];
  const G = { albums: null, album: null, page: 0, data: null, sel: new Map(), tab: 'foto', vids: null };

  // ═════════════ LOGO (ba aprezentasaun / vídeo) ═════════════
  const LOGO = {};
  async function asData(url) {
    try { const r = await fetch(url, { cache: 'force-cache' }); if (!r.ok) return '';
      const b = await r.blob(); if (!/^image\//.test(b.type)) return '';
      return await new Promise(res => { const f = new FileReader(); f.onload = () => res(f.result); f.onerror = () => res(''); f.readAsDataURL(b); });
    } catch (e) { return ''; }
  }
  async function logos() {
    if (LOGO.ok) return LOGO;
    const [moe, tlncu, lmsm, santos, bayu] = await Promise.all(['img/moe.png', 'img/tlncu.png', 'img/lmsm.png', 'img/santos.png', 'img/bayu-undan.png'].map(asData));
    Object.assign(LOGO, { moe, tlncu, lmsm, santos, bayu, ok: true });
    return LOGO;
  }
  const loadImg = src => new Promise(res => { if (!src) return res(null); const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  const imgSize = src => loadImg(src).then(i => i ? { w: i.naturalWidth, h: i.naturalHeight } : { w: 1, h: 1 });

  // ═════════════ 🖼 GALERIA ═════════════
  async function galLoad(force) {
    if (!G.albums || force) { $('#gAlb').innerHTML = '<p class="muted">Karrega album… (dala uluk bele naruk uitoan)</p>'; G.albums = (await api('galAlbums')).albums || []; }
    const ys = Array.from(new Set(G.albums.map(a => yearOf(a.name)).filter(Boolean))).sort();
    const cur = $('#gTinan').value; $('#gTinan').innerHTML = '<option value="">Hotu</option>' + ys.slice().reverse().map(y => '<option>' + y + '</option>').join('');
    if (cur && ys.indexOf(cur) > -1) $('#gTinan').value = cur;
    galAlbums();
  }
  function galAlbums() {
    G.album = null; $('#gFot').hidden = true; $('#gAlb').hidden = false; $('#gUp').hidden = true;
    const y = $('#gTinan').value, A = G.albums.filter(a => !y || yearOf(a.name) === y);
    $('#gAlb').innerHTML = A.length ? A.map(a => '<button class="alb" data-id="' + esc(a.id) + '">' +
      (a.cover ? '<img src="' + esc(a.cover) + '" alt="">' : '<span class="noimg">🖼</span>') +
      '<b>' + esc(a.name) + '</b><small>' + fmt(a.n) + ' foto' + (a.up ? '' : ' · arkivu (haree de\'it)') + '</small></button>').join('') :
      '<p class="muted">Seidauk iha album ba tinan ne\'e. Klik "＋ Album foun".</p>';
    $$('#gAlb .alb').forEach(b => b.onclick = () => busy(null, () => galOpen(b.dataset.id, 0)));
  }
  async function galOpen(id, page) {
    G.album = G.albums.find(a => a.id === id); G.page = page || 0;
    $('#gAlb').hidden = true; $('#gFot').hidden = false; $('#gUp').hidden = !(G.album && G.album.up);
    $('#gFotHd').innerHTML = '<button id="gBack">← Album sira</button> <b>' + esc(G.album ? G.album.name : '') + '</b> <span class="muted" id="gFotInfo">Karrega…</span>';
    $('#gBack').onclick = galAlbums; $('#gGrid').innerHTML = '';
    G.data = await api('galFotos', id, G.page);
    $('#gFotInfo').textContent = fmt(G.data.total) + ' foto · pájina ' + (G.data.page + 1) + ' / ' + Math.max(1, G.data.pages);
    $('#gGrid').innerHTML = G.data.items.map(f => '<figure class="ph' + (G.sel.has(f.id) ? ' on' : '') + '" data-id="' + esc(f.id) + '">' +
      (f.thumb ? '<img src="' + esc(f.thumb) + '" alt="' + esc(f.name) + '" loading="lazy">' : '<span class="noimg">🖼</span>') +
      '<label class="pk"><input type="checkbox"' + (G.sel.has(f.id) ? ' checked' : '') + '> Hili</label>' +
      (D.isAdmin() && G.album && G.album.up ? '<button class="del" title="Hasai foto" aria-label="Hasai foto">✖</button>' : '') + '</figure>').join('') || '<p class="muted">Album mamuk. Klik "⬆ Upload".</p>';
    $('#gPg').innerHTML = G.data.pages > 1 ? Array.from({ length: G.data.pages }, (_, i) => '<button data-p="' + i + '"' + (i === G.data.page ? ' class="on"' : '') + '>' + (i + 1) + '</button>').join('') : '';
    $$('#gPg button').forEach(b => b.onclick = () => busy(null, () => galOpen(G.album.id, +b.dataset.p)));
    $$('#gGrid .ph').forEach(fg => {
      const it = G.data.items.find(x => x.id === fg.dataset.id);
      fg.querySelector('input').onchange = e => { if (e.target.checked) G.sel.set(it.id, { id: it.id, name: it.name, thumb: it.thumb, album: G.album.name }); else G.sel.delete(it.id); fg.classList.toggle('on', e.target.checked); selInfo(); };
      const del = fg.querySelector('.del'); if (del) del.onclick = ev => { ev.stopPropagation(); if (confirm('Hasai foto "' + it.name + '"? (Ba Lixu Google Drive, loron 30)')) busy(null, async () => { await api('galHamoos', it.id); G.sel.delete(it.id); toast('Foto hasai ona.'); await galOpen(G.album.id, G.page); }); };
      const im = fg.querySelector('img'); if (im) im.onclick = () => lightbox(it);
    });
  }
  function selInfo() { const n = G.sel.size; $('#gSelBar').hidden = !n; $('#gSelBarN').textContent = '✔ ' + n + ' foto hili'; $('#gSel').textContent = n ? '✔ ' + n + ' foto hili ba Jera Automátiku' : ''; $('#jSelN').textContent = n ? n + ' foto hili husi Galeria' : 'Seidauk hili foto (sistema foti foto husi album tinan ne\'e automátiku)'; }
  async function lightbox(it) {
    $('#lbImg').src = it.thumb || ''; $('#lbCap').textContent = it.name; $('#dlgLb').showModal();
    try { const r = await api('galFoto', it.id, 1600); if (r && r.src && $('#dlgLb').open) $('#lbImg').src = r.src; } catch (e) { self.lmsmErr && lmsmErr(e, 'dadus-media:71'); }
  }
  function albumDlg() {
    const y = $('#gTinan').value || String(new Date().getFullYear());
    $('#aTinan').value = y; $('#aAtiv').innerHTML = ATIVIDADE.map(a => '<option>' + a + '</option>').join(''); $('#aSeluk').value = ''; $('#dlgAlb').showModal();
  }
  async function albumCria(ev) {
    ev.preventDefault();
    const y = $('#aTinan').value.trim(), at = $('#aSeluk').value.trim() || $('#aAtiv').value;
    if (!/^20\d\d$/.test(y)) return toast('Tinan la loos.', true);
    await busy($('#aOk'), async () => {
      const r = await api('galAlbumAdd', 'LMSM ' + y + ' – ' + at); $('#dlgAlb').close(); toast('Album kria ona: ' + r.name);
      await galLoad(true); $('#gTinan').value = y; G.albums = G.albums || []; await galOpen(r.id, 0);
    });
  }
  // Upload: foto → JPEG 1600 px; vídeo → pedasuk 8 MB (resumable Drive)
  function shrink(file, max) {
    return new Promise((res, rej) => { const u = URL.createObjectURL(file), i = new Image();
      i.onload = () => { const k = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k);
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', 0.86)); };
      i.onerror = () => { URL.revokeObjectURL(u); rej(new Error('Foto la bele loke: ' + file.name)); }; i.src = u; });
  }
  const b64Of = blob => new Promise(res => { const f = new FileReader(); f.onload = () => res(String(f.result).split(',')[1]); f.readAsDataURL(blob); });
  async function upBig(blob, name, dest, onp) {
    const s = await api('vidUpStart', name, blob.type || 'video/mp4', blob.size, dest), CH = 8 * 1024 * 1024;
    let at = 0, r = null;
    while (at < blob.size) { r = await api('vidUpChunk', s.uri, await b64Of(blob.slice(at, at + CH)), at, blob.size); if (onp) onp(Math.min(1, (at + CH) / blob.size)); if (r.done) break; at = r.next; }
    return r;
  }
  async function upload(files) {
    if (!G.album || !G.album.up) return toast('Loke album ida (ne\'ebé la\'ós arkivu) uluk.', true);
    const L = Array.from(files || []); if (!L.length) return;
    let ok = 0;
    for (let i = 0; i < L.length; i++) {
      const f = L[i]; $('#gFotInfo').textContent = 'Upload ' + (i + 1) + ' / ' + L.length + ': ' + f.name + '…';
      try {
        if (/^image\//.test(f.type)) await api('galUpload', G.album.id, f.name.replace(/\.[^.]+$/, '') + '.jpg', await shrink(f, 1600), 'image/jpeg');
        else if (/^video\//.test(f.type)) await upBig(f, f.name, G.album.id, p => { $('#gFotInfo').textContent = 'Upload vídeo ' + f.name + ': ' + Math.round(p * 100) + '%'; });
        else continue;
        ok++;
      } catch (e) { toast(f.name + ': ' + (e.message || e), true); }
    }
    toast(ok + ' file upload ona ba "' + G.album.name + '" (privadu – Admin + KO).'); G.albums = null; await galLoad(true); await galOpen(G.album.id, 0);
  }
  // Vídeo
  async function vidLoad(force) {
    if (!G.vids || force) { $('#gVidL').innerHTML = '<p class="muted">Karrega vídeo…</p>'; G.vids = await api('vidList'); }
    const V = G.vids.items || [];
    $('#gVidAdm').hidden = !D.isAdmin();
    $('#gVidL').innerHTML = V.length ? V.map(v => '<div class="vid" data-id="' + esc(v.id) + '">' +
      (v.thumb ? '<img src="' + esc(v.thumb) + '" alt="">' : '<span class="noimg">🎬</span>') + '<b>' + esc(v.name) + '</b><small>' + (v.kind === 'yt' ? 'YouTube' : (v.mb || 0) + ' MB · Drive (privadu)') + '</small>' +
      '<div><button class="vplay">▶ Haree</button>' + (D.isAdmin() ? ' <button class="vdel danger" title="Hasai vídeo" aria-label="Hasai vídeo">✖</button>' : '') + '</div></div>').join('') : '<p class="muted">Seidauk iha vídeo.</p>';
    $$('#gVidL .vid').forEach(el => { const v = V.find(x => x.id === el.dataset.id);
      el.querySelector('.vplay').onclick = () => { $('#vfFrame').src = v.src; $('#vfCap').textContent = v.name; $('#dlgVid').showModal(); };
      const d = el.querySelector('.vdel'); if (d) d.onclick = () => { if (confirm('Hasai vídeo "' + v.name + '"?')) busy(null, async () => { G.vids = await api('vidHamoos', v.id); vidLoad(); }); };
    });
  }
  function galTab(t) { G.tab = t; $$('#gTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); $('#gFotoBox').hidden = t !== 'foto'; $('#gVidBox').hidden = t !== 'vid'; if (t === 'vid') busy(null, () => vidLoad()); }

  // ═════════════ ⚡ JERA AUTOMÁTIKU ═════════════
  const jT = () => $('#jTinan').value, jL = () => ($('#jLang') && $('#jLang').value) || 'tet', LL = (tet, en) => jL() === 'en' ? en : tet;
  async function dashFor(t) { if (!S.dash || String(S.dash.tinan) !== String(t)) await D.loadDash(t); return S.dash; }
  function istFor(d) { return d.istoria.find(r => String(r.tinan) === String(d.tinan)) || {}; }
  async function projetuFor(t) { try { return (await api('dadusLista', 'Projetu', { tinan: t })).rows || []; } catch (e) { return []; } }
  async function fotoFor(t, n, size) {   // foto hili iha Galeria; se laiha → album ho tinan ne'e
    let L = Array.from(G.sel.values());
    if (!L.length) {
      if (!G.albums) { try { G.albums = (await api('galAlbums')).albums || []; } catch (e) { G.albums = []; } }
      for (const a of G.albums.filter(a => yearOf(a.name) === String(t) && a.n)) {
        if (L.length >= n) break;
        try { const r = await api('galFotos', a.id, 0); const step = Math.max(1, Math.floor(r.items.length / n));
          r.items.filter((_, i) => i % step === 0).forEach(it => { if (L.length < n) L.push(Object.assign({ album: a.name }, it)); }); } catch (e) { self.lmsmErr && lmsmErr(e, 'dadus-media:142'); }
      }
    }
    L = L.slice(0, n);
    const out = [];
    for (const it of L) { let src = it.thumb; try { const r = await api('galFoto', it.id, size || 1280); if (r && r.src) src = r.src; } catch (e) { self.lmsmErr && lmsmErr(e, 'dadus-media:147'); } if (src) out.push({ src, name: it.name, album: it.album || '' }); }
    return out;
  }
  function jStatus(m) { $('#jStatus').textContent = m || ''; }

  // 1–3: relatóriu / dashboard / infografiku (uza ferramenta iha ona)
  async function jRel(print) { $('#rTinan').value = jT(); $('#rLang').value = jL(); D.show('rel'); await D.geraRel(); if (print) { await sleep(300); window.print(); } }
  async function jDashPng() {
    const t = jT(); D.show('dash'); $('#dTinan').value = t; await D.loadDash(t); await sleep(900);
    await window.lmsmLib('h2c'); const c = await html2canvas($('#v-dash'), { scale: 2, backgroundColor: '#eef3f1' });
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'Dashboard_LMSM_' + t + '.png'; a.click();
  }
  async function jInfo() { $('#iTinan').value = jT(); D.show('info'); await D.geraInfo(); await sleep(300); await D.infoPng(); }

  // 4: aprezentasaun PowerPoint (gráfiku natív – bele hadia iha PowerPoint)
  async function jPptx() {
    await window.lmsmLib('pptx');
    const t = jT(); jStatus('Prepara dadus…');
    const d = await dashFor(t), ist = istFor(d), dt = d.detallu, L = await logos(), P = await projetuFor(t);
    jStatus('Foti foto husi Galeria…'); const F = await fotoFor(t, 6, 1280);
    jStatus('Kria slide…');
    const AN = window.LMSM_A, TW = v => AN.tr(v, jL()); let AP = []; try { AP = (await api('dadusLista', 'Partisipante', { tinan: t })).rows || []; } catch (e) { self.lmsmErr && lmsmErr(e, 'dadus-media:168'); }
    const RA = AN.analyze({ P, A: AP, E: d.istoria, t: String(t), lang: jL() });
    const tw = o => { const n = {}; Object.keys(o || {}).forEach(k => { const w = TW(k); n[w] = (n[w] || 0) + o[k]; }); return n; };
    const note = (s, txt, y) => { if (txt) s.addText(txt, { x: 0.5, y: y || 6.45, w: 12.3, h: 0.55, fontSize: 12, italic: true, color: '2B3A36', fill: { color: 'F3FAF8' }, margin: 6 }); };
    const pp = new PptxGenJS(); pp.layout = 'LAYOUT_WIDE'; pp.author = 'KNTLU – Divizaun Siénsia (SESIM)'; pp.title = 'LMSM ' + t;
    const C = { br: '0B5D55', ol: '808000', go: 'C99A2E', ink: '1D2B28', mu: '5A6B67', bg: 'EEF3F1' }, PAL = D.PALETTE.map(x => x.slice(1));
    const W = 13.333;
    async function logoAt(s, src, x, y, h) { if (!src) return; const z = await imgSize(src); s.addImage({ data: src, x, y, h, w: h * z.w / z.h }); }
    async function hdr(s, title) {
      s.background = { color: 'FFFFFF' };
      s.addShape(pp.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.95, fill: { color: C.br } });
      s.addShape(pp.ShapeType.rect, { x: 0.25, y: 0.1, w: 1.75, h: 0.75, fill: { color: 'FFFFFF' }, rectRadius: 0.08 });   // ME – KNTLU (karuk)
      await logoAt(s, L.moe, 0.33, 0.15, 0.65); await logoAt(s, L.tlncu, 0.98, 0.17, 0.6);
      s.addText(title, { x: 2.2, y: 0.12, w: 9.2, h: 0.7, fontSize: 24, bold: true, color: 'FFFFFF', fontFace: 'Calibri' });
      s.addShape(pp.ShapeType.rect, { x: W - 1.0, y: 0.08, w: 0.8, h: 0.8, fill: { color: 'FFFFFF' }, rectRadius: 0.08 });   // LMSM (kantu loos)
      await logoAt(s, L.lmsm, W - 0.86, 0.11, 0.74);
      s.addText('LMSM ' + t + LL(' · KNTLU – Divizaun Siénsia (SESIM)', ' · TLNCU – Science Division (SESIM)'), { x: 0.5, y: 7.05, w: 8, h: 0.3, fontSize: 10, color: C.mu });
    }
    const chartData = (o, n) => { const e = D.sorted(o).slice(0, n || 10); return [{ name: 'Totál', labels: e.map(x => x[0]), values: e.map(x => x[1]) }]; };
    const lbl = { showValue: true, dataLabelColor: C.ink, dataLabelFontSize: 11, catAxisLabelFontSize: 11, valAxisLabelFontSize: 10, showLegend: false };

    // 1 – títulu
    let s = pp.addSlide(); s.background = { color: 'FFFFFF' };
    s.addShape(pp.ShapeType.rect, { x: 0, y: 5.6, w: W, h: 1.9, fill: { color: C.br } });
    await logoAt(s, L.moe, 0.6, 0.45, 1.25); await logoAt(s, L.tlncu, 2.0, 0.5, 1.15);
    if (L.lmsm) { const z = await imgSize(L.lmsm); s.addImage({ data: L.lmsm, x: W - 0.6 - 1.45 * z.w / z.h, y: 0.35, h: 1.45, w: 1.45 * z.w / z.h }); }
    s.addText('LMSM ' + t, { x: 0.6, y: 2.0, w: 12, h: 1.1, fontSize: 54, bold: true, color: C.br });
    s.addText(LL('Selebrasaun Loron Mundiál Siénsia no Matemátika', 'Celebration of World Science and Mathematics Day'), { x: 0.6, y: 3.05, w: 12, h: 0.6, fontSize: 24, color: C.ink });
    if (ist.tema) s.addText(LL('Tema UNESCO: “', 'UNESCO theme: “') + ist.tema + '”', { x: 0.6, y: 3.7, w: 12, h: 0.9, fontSize: 18, italic: true, color: C.ol });
    s.addText([ist.fatin, ist.munisipiu].filter(Boolean).join(' · ') || ' ', { x: 0.6, y: 4.6, w: 12, h: 0.5, fontSize: 16, color: C.mu });
    s.addText(LL('Komisaun Nasionál Timor-Leste ba UNESCO (KNTLU) – Divizaun Siénsia (SESIM)\nho Ministériu Edukasaun', 'Timor-Leste National Commission for UNESCO (TLNCU) – Science Division (SESIM)\nwith the Ministry of Education'), { x: 0.6, y: 5.85, w: 9, h: 1.2, fontSize: 15, color: 'FFFFFF' });
    const dn = [L.santos, L.bayu].filter(Boolean);
    if (dn.length) { s.addShape(pp.ShapeType.rect, { x: W - 4.1, y: 5.85, w: 3.6, h: 1.25, fill: { color: 'FFFFFF' }, rectRadius: 0.1 }); s.addText(LL('Ho apoiu husi', 'Supported by'), { x: W - 4.0, y: 5.88, w: 3.4, h: 0.3, fontSize: 10, color: C.mu });
      let x = W - 3.95; for (const src of dn) { const z = await imgSize(src), h = 0.75, w = Math.min(1.6, h * z.w / z.h); s.addImage({ data: src, x, y: 6.2, w, h: w * z.h / z.w > h ? h : w * z.h / z.w }); x += w + 0.15; } }
    else s.addText('Ho apoiu husi SANTOS · Bayu-Undan', { x: W - 4.6, y: 6.3, w: 4.1, h: 0.4, fontSize: 13, color: 'FFFFFF', align: 'right' });

    // 2 – rezumu
    s = pp.addSlide(); await hdr(s, LL('Rezumu LMSM ', 'LMSM summary ') + t);
    const K = [[LL('Projetu', 'Projects'), RA.kpi.projetu], [LL('Avalia husi juri', 'Evaluated'), RA.kpi.avalia], [LL('Projetu pasa', 'Passed'), RA.kpi.pasa], [LL('Partisipante', 'Participants'), RA.kpi.partisipante], [LL('Eskola', 'Schools'), RA.kpi.eskola]];
    K.forEach((k, i) => { const x = 0.5 + i * 2.5;
      s.addShape(pp.ShapeType.rect, { x, y: 1.5, w: 2.3, h: 1.7, fill: { color: C.bg }, line: { color: C.br, width: 1 }, rectRadius: 0.1 });
      s.addText(fmt(k[1] || 0), { x, y: 1.65, w: 2.3, h: 0.9, fontSize: 40, bold: true, color: C.br, align: 'center' });
      s.addText(k[0], { x, y: 2.55, w: 2.3, h: 0.5, fontSize: 15, color: C.mu, align: 'center' }); });
    s.addText([{ text: LL('Fatin: ', 'Venue: '), options: { bold: true } }, { text: [ist.fatin, ist.munisipiu].filter(Boolean).join(', ') || '–' }, { text: LL('\nTema UNESCO: ', '\nUNESCO theme: '), options: { bold: true } }, { text: ist.tema || '–' }],
      { x: 0.5, y: 3.5, w: 12.3, h: 1.0, fontSize: 16, color: C.ink, valign: 'top' });
    s.addText(RA.conclusion, { x: 0.5, y: 4.7, w: 12.3, h: 1.4, fontSize: 15, color: C.br, bold: true, fill: { color: 'FFF8E3' }, margin: 10 });

    // 3 – rezultadu no dixiplina
    s = pp.addSlide(); await hdr(s, LL('Projetu: rezultadu no dixiplina', 'Projects: results and disciplines'));
    s.addText(LL('Projetu tuir rezultadu', 'Projects by result'), { x: 0.5, y: 1.15, w: 6, h: 0.4, fontSize: 16, bold: true, color: C.br });
    s.addChart(pp.ChartType.doughnut, chartData(tw(dt.rezultadu)), { x: 0.4, y: 1.6, w: 6, h: 4.7, chartColors: PAL, showPercent: true, showValue: true, showLegend: true, legendPos: 'b', dataLabelColor: 'FFFFFF', dataLabelFontSize: 12, holeSize: 50 });
    s.addText(LL('Projetu tuir dixiplina', 'Projects by discipline'), { x: 6.9, y: 1.15, w: 6, h: 0.4, fontSize: 16, bold: true, color: C.br });
    s.addChart(pp.ChartType.bar, chartData(tw(dt.dixiplina)), Object.assign({ x: 6.8, y: 1.6, w: 6.1, h: 4.7, barDir: 'bar', chartColors: [C.br] }, lbl));
    note(s, RA.notes.rez);

    // 4 – partisipante
    s = pp.addSlide(); await hdr(s, LL('Partisipante', 'Participants'));
    s.addText(LL('Tuir kategoria', 'By category'), { x: 0.5, y: 1.15, w: 6, h: 0.4, fontSize: 16, bold: true, color: C.br });
    s.addChart(pp.ChartType.bar, chartData(tw(dt.kategoria)), Object.assign({ x: 0.4, y: 1.6, w: 6.2, h: 4.7, barDir: 'col', chartColors: [C.ol] }, lbl));
    s.addText(LL('Kanorin tuir seksu', 'Students by sex'), { x: 6.9, y: 1.15, w: 6, h: 0.4, fontSize: 16, bold: true, color: C.br });
    s.addChart(pp.ChartType.pie, chartData(tw(dt.seksu)), { x: 6.8, y: 1.6, w: 6, h: 4.7, chartColors: [C.br, C.go, C.ol], showPercent: true, showValue: true, showLegend: true, legendPos: 'b', dataLabelColor: 'FFFFFF', dataLabelFontSize: 12 });

    note(s, RA.notes.sex);
    // 5 – munisípiu no istória
    s = pp.addSlide(); await hdr(s, LL('Munisípiu no istória LMSM', 'Municipalities and LMSM history'));
    s.addText(LL('Projetu tuir munisípiu (', 'Projects by municipality (') + t + ')', { x: 0.5, y: 1.15, w: 6, h: 0.4, fontSize: 16, bold: true, color: C.br });
    s.addChart(pp.ChartType.bar, chartData(dt.munisipiu, 13), Object.assign({ x: 0.4, y: 1.6, w: 6.2, h: 4.75, barDir: 'bar', chartColors: [C.go] }, lbl));
    s.addText(LL('LMSM kada tinan', 'LMSM per year'), { x: 6.9, y: 1.15, w: 6, h: 0.4, fontSize: 16, bold: true, color: C.br });
    const H = d.istoria.filter(r => r.projetu || r.partisipante);
    if (H.length) s.addChart(pp.ChartType.bar, [{ name: LL('Projetu', 'Projects'), labels: H.map(r => String(r.tinan)), values: H.map(r => r.projetu) }, { name: LL('Partisipante', 'Participants'), labels: H.map(r => String(r.tinan)), values: H.map(r => r.partisipante) }],
      Object.assign({}, lbl, { x: 6.8, y: 1.6, w: 6.1, h: 4.75, barDir: 'col', barGrouping: 'clustered', chartColors: [C.br, C.ol], showLegend: true, legendPos: 'b', dataLabelFontSize: 9 }));

    note(s, RA.notes.mun);
    // 6 – projetu manán (TOP 10 / MANÁN-NA'IN / PASA)
    const ord = { 'MANÁN-NA\'IN': 0, 'TOP 10': 1, 'PASA': 2 };
    const W1 = P.filter(p => p.rezultadu in ord).sort((a, b) => ord[a.rezultadu] - ord[b.rezultadu] || (Number(b.pontu) || 0) - (Number(a.pontu) || 0));
    for (let i = 0; i < Math.min(W1.length, 48); i += 12) {
      s = pp.addSlide(); await hdr(s, LL('Projetu pasa', 'Projects that passed') + (W1.length > 12 ? ' (' + (i / 12 + 1) + ')' : ''));
      const hc = x => ({ text: x, options: { bold: true, color: 'FFFFFF', fill: { color: C.br } } });
      const rows = [[hc(LL('Nú.', 'No.')), hc(LL('Títulu projetu', 'Project title')), hc(LL('Eskola', 'School')), hc(LL('Rezultadu', 'Result'))]]
        .concat(W1.slice(i, i + 12).map((p, k) => [String(i + k + 1), p.titulu || '', p.eskola || '', TW(p.rezultadu)]));
      s.addTable(rows, { x: 0.4, y: 1.2, w: 12.5, colW: [0.6, 6.4, 4.0, 1.5], fontSize: 11, color: C.ink, border: { type: 'solid', color: 'D9E1DE', pt: 0.5 }, valign: 'middle', rowH: 0.4 });
    }
    // 7 – foto
    for (let i = 0; i < F.length; i += 6) {
      s = pp.addSlide(); await hdr(s, LL('Dokumentasaun LMSM ', 'LMSM documentation ') + t);
      const part = F.slice(i, i + 6);
      for (let k = 0; k < part.length; k++) {
        const cx = 0.45 + (k % 3) * 4.2, cy = 1.2 + Math.floor(k / 3) * 2.9, z = await imgSize(part[k].src), bw = 4.0, bh = 2.7;
        s.addImage({ data: part[k].src, x: cx, y: cy, w: bw, h: bh, sizing: { type: 'cover', w: bw, h: bh, x: 0, y: 0 } });
        void z;
      }
    }
    // 7b – análize no rekomendasaun
    s = pp.addSlide(); await hdr(s, LL('Análize no rekomendasaun', 'Analysis and recommendations'));
    s.addText(RA.findings.slice(0, 5).map(x => ({ text: x, options: { bullet: true, breakLine: true } })), { x: 0.5, y: 1.15, w: 7.4, h: 5.7, fontSize: 12.5, color: C.ink, valign: 'top', paraSpaceAfter: 6 });
    s.addShape(pp.ShapeType.rect, { x: 8.2, y: 1.15, w: 4.65, h: 5.7, fill: { color: 'FFF8E3' }, rectRadius: 0.1 });
    s.addText([{ text: LL('Rekomendasaun', 'Recommendations'), options: { bold: true, color: C.br, fontSize: 16, breakLine: true } }].concat(RA.recs.map(x => ({ text: x, options: { bullet: true, breakLine: true } }))),
      { x: 8.35, y: 1.25, w: 4.4, h: 5.5, fontSize: 12.5, color: C.ink, valign: 'top', paraSpaceAfter: 6 });
    // 8 – agradesimentu
    s = pp.addSlide(); s.background = { color: C.br };
    s.addText(LL('Obrigadu barak!', 'Thank you!'), { x: 0.5, y: 1.2, w: 12.3, h: 1.2, fontSize: 48, bold: true, color: 'FFFFFF', align: 'center' });
    s.addText(LL('Ba eskola, manorin, kanorin, juri, Komisaun Organizadora no parseiru sira hotu.', 'To all schools, teachers, students, jury, the Organizing Committee and partners.'), { x: 0.5, y: 2.4, w: 12.3, h: 0.6, fontSize: 18, color: 'FFFFFF', align: 'center' });
    s.addShape(pp.ShapeType.rect, { x: 1.5, y: 3.5, w: 10.3, h: 2.6, fill: { color: 'FFFFFF' }, rectRadius: 0.15 });
    s.addText(LL('Parseiru no apoiu', 'Partners and support'), { x: 1.5, y: 3.55, w: 10.3, h: 0.4, fontSize: 13, color: C.mu, align: 'center' });
    if (L.lmsm) await logoAt(s, L.lmsm, W - 1.3, 0.25, 1.0);
    const PL = [L.moe, L.tlncu, L.santos, L.bayu].filter(Boolean); let px = 1.9;
    const ZS = await Promise.all(PL.map(imgSize)), dims = ZS.map(z => { let w = 1.4 * z.w / z.h, h = 1.4; if (w > 2.4) { w = 2.4; h = w * z.h / z.w; } return { w, h }; });
    const tot = dims.reduce((a, d) => a + d.w + 0.35, -0.35); px = 1.5 + Math.max(0.2, (10.3 - tot) / 2);
    PL.forEach((src, i) => { const d = dims[i]; s.addImage({ data: src, x: px, y: 4.15 + (1.4 - d.h) / 2, w: d.w, h: d.h }); px += d.w + 0.35; });
    if (!L.santos && !L.bayu) s.addText('SANTOS · Bayu-Undan', { x: 1.5, y: 5.65, w: 10.3, h: 0.4, fontSize: 14, bold: true, color: C.br, align: 'center' });
    await pp.writeFile({ fileName: LL('Aprezentasaun_LMSM_', 'Presentation_LMSM_') + t + '.pptx', compression: true });
    jStatus(''); toast('Aprezentasaun PowerPoint download ona.');
  }

  // 5: vídeo husi foto / vídeo (rekorda canvas iha browser)
  const V = { files: [], music: null, blob: null };
  function vidOpen() { $('#jVid').hidden = false; $('#jVid').scrollIntoView({ behavior: 'smooth' }); selInfo(); if (!V.board || V.boardK !== jT() + '|' + G.sel.size) boardLoad().catch(e => toast(e.message, true)); }
  // "impresaun digitál" foto (dHash 8×8) – foto hanesan ka besik (tamañu / kompresaun diferente) sei hetan valór hanesan
  function fpHash(im) { try { const c = document.createElement('canvas'); c.width = 9; c.height = 8; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 9, 8); const d = x.getImageData(0, 0, 9, 8).data; let h = '';
    for (let y = 0; y < 8; y++) for (let k = 0; k < 8; k++) { const i = (y * 9 + k) * 4, j = i + 4; h += (d[i] + d[i + 1] + d[i + 2]) > (d[j] + d[j + 1] + d[j + 2]) ? '1' : '0'; } return h; } catch (e) { return ''; } }
  const hamm = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; };
  async function boardLoad() {
    const t = jT(); jStatus('Foti foto ba vídeo…'); $('#vBoardN').textContent = '⏳';
    const fotos = await fotoFor(t, Number($('#vMax').value) || 12, 1600), items = [];
    for (const f of fotos) { const i = await loadImg(f.src); if (i) items.push({ k: 'img', el: i, src: f.src, name: f.name || '' }); }
    for (const f of V.files) {
      if (/^image\//.test(f.type)) { const u = URL.createObjectURL(f), i = await loadImg(u); if (i) items.push({ k: 'img', el: i, src: u, name: f.name }); }
      else if (/^video\//.test(f.type)) { const v = document.createElement('video'); v.src = URL.createObjectURL(f); v.muted = true; v.playsInline = true; v.preload = 'auto';
        await new Promise(r => { v.onloadeddata = r; v.onerror = r; });
        if (v.videoWidth) { let th = ''; try { const c = document.createElement('canvas'); c.width = 240; c.height = Math.round(240 * v.videoHeight / v.videoWidth); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); th = c.toDataURL('image/jpeg', 0.7); } catch (e) { self.lmsmErr && lmsmErr(e, 'dadus-media:298'); }
          items.push({ k: 'vid', el: v, dur: Math.min(15, v.duration || 5), src: th, name: f.name }); } }
    }
    const out = [], hs = []; let dup = 0;
    items.forEach(it => { if (it.k !== 'img') return out.push(it); const h = fpHash(it.el); if (h && hs.some(x => hamm(x, h) <= 5)) { dup++; return; } hs.push(h); out.push(it); });
    V.board = out; V.dup = dup; V.boardK = t + '|' + G.sel.size; jStatus(''); boardRender();
  }
  function boardRender() {
    const B = V.board || [], el = $('#vBoard');
    $('#vBoardN').textContent = B.length + ' foto / vídeo' + (V.dup ? ' · ' + V.dup + ' duplikadu hasai ona' : '');
    el.innerHTML = B.map((x, i) => '<div class="vt" draggable="true" data-i="' + i + '"><span class="n">' + (i + 1) + '</span>' + (x.k === 'vid' ? '<span class="k">🎬 vídeo</span>' : '') +
      '<img alt="" src="' + esc(x.src || '') + '"><div class="b"><button type="button" data-m="-1" title="Uluk">◀</button><button type="button" data-m="1" title="Tuirmai">▶</button><button type="button" data-x title="Hasai">✕</button></div></div>').join('');
    const mv = (a, b) => { if (b < 0 || b >= B.length || a === b) return; const [it] = B.splice(a, 1); B.splice(b, 0, it); boardRender(); };
    el.querySelectorAll('.vt').forEach(tile => { const i = +tile.dataset.i;
      tile.querySelector('[data-m="-1"]').onclick = () => mv(i, i - 1); tile.querySelector('[data-m="1"]').onclick = () => mv(i, i + 1);
      tile.querySelector('[data-x]').onclick = () => { B.splice(i, 1); boardRender(); };
      tile.ondragstart = e => { e.dataTransfer.setData('text/plain', String(i)); tile.classList.add('drag'); };
      tile.ondragend = () => tile.classList.remove('drag');
      tile.ondragover = e => { e.preventDefault(); tile.classList.add('over'); }; tile.ondragleave = () => tile.classList.remove('over');
      tile.ondrop = e => { e.preventDefault(); tile.classList.remove('over'); mv(+e.dataTransfer.getData('text/plain'), i); };
    });
  }
  async function jVideo() {
    const t = jT(), secs = Math.max(2, Number($('#vSec').value) || 3), fmtV = $('#vFmt').value;
    const Wd = fmtV === 'v' ? 720 : 1280, Ht = fmtV === 'v' ? 1280 : 720;
    jStatus('Prepara dadus no foto…');
    const d = await dashFor(t), ist = istFor(d), dt = d.detallu, L = await logos();
    if (!V.board || V.boardK !== t + '|' + G.sel.size) await boardLoad();
    const imgs = V.board.filter(x => x.k === 'img').map(x => x.el), loc = [];
    const LG = { moe: await loadImg(L.moe), tlncu: await loadImg(L.tlncu), lmsm: await loadImg(L.lmsm), santos: await loadImg(L.santos), bayu: await loadImg(L.bayu) };
    const cv = $('#vCanvas'); cv.width = Wd; cv.height = Ht; const g = cv.getContext('2d');
    // sena sira
    const scenes = [{ k: 'title', d: 4 }, { k: 'kpi', d: 4 }];
    V.board.forEach(x => scenes.push(x.k === 'img' ? { k: 'img', el: x.el, d: secs } : { k: 'vid', el: x.el, d: x.dur }));   // tuir orden storyboard
    scenes.push({ k: 'res', d: 4 }, { k: 'end', d: 4 });
    if (scenes.length <= 4) toast('Laiha foto: vídeo sei hatudu dadus de\'it. Hili foto iha Galeria ka aumenta file husi komputadór.');
    const total = scenes.reduce((a, s) => a + s.d, 0);
    const fit = (im, x, y, w, h, cover, z) => { const iw = im.videoWidth || im.naturalWidth, ih = im.videoHeight || im.naturalHeight, k = (cover ? Math.max : Math.min)(w / iw, h / ih) * (z || 1);
      g.drawImage(im, x + (w - iw * k) / 2, y + (h - ih * k) / 2, iw * k, ih * k); };
    const txt = (s, x, y, size, col, al, wt, maxW) => { g.font = (wt || 700) + ' ' + size + 'px system-ui, Segoe UI, sans-serif'; g.fillStyle = col; g.textAlign = al || 'center'; g.textBaseline = 'middle';
      if (!maxW) return g.fillText(s, x, y); const ws = String(s).split(' '); let line = '', yy = y; const lines = [];
      ws.forEach(w => { const tt = line ? line + ' ' + w : w; if (g.measureText(tt).width > maxW && line) { lines.push(line); line = w; } else line = tt; }); lines.push(line);
      yy = y - (lines.length - 1) * size * 0.6; lines.forEach(l => { g.fillText(l, x, yy); yy += size * 1.2; }); };
    const corner = () => { if (!LG.lmsm) return; const h = 92 * S2, w = h * LG.lmsm.naturalWidth / LG.lmsm.naturalHeight; g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.roundRect(Wd - w - 34 * S2, 18 * S2, w + 16 * S2, h + 16 * S2, 12); g.fill(); g.drawImage(LG.lmsm, Wd - w - 26 * S2, 26 * S2, w, h); };
    const logoBar = (y, h) => { const L2 = [LG.moe, LG.tlncu].filter(Boolean); let tw = L2.reduce((a, i) => a + h * i.naturalWidth / i.naturalHeight + 24, -24), x = (Wd - tw) / 2;
      g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.roundRect((Wd - tw) / 2 - 20, y - 12, tw + 40, h + 24, 16); g.fill();
      L2.forEach(i => { const w = h * i.naturalWidth / i.naturalHeight; g.drawImage(i, x, y, w, h); x += w + 24; }); };
    // logo iha foto no vídeo: ME + TLNCU (karuk leten) · LMSM (loos leten)
    const badges = () => { const L2 = [LG.moe, LG.tlncu].filter(Boolean), h = 52 * S2, pad = 8 * S2;
      if (L2.length) { const tw = L2.reduce((a, i) => a + h * i.naturalWidth / i.naturalHeight, 0) + pad * (L2.length - 1); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.roundRect(18 * S2, 18 * S2, tw + 2 * pad, h + 2 * pad, 10 * S2); g.fill();
        let x = 18 * S2 + pad; L2.forEach(i => { const w = h * i.naturalWidth / i.naturalHeight; g.drawImage(i, x, 18 * S2 + pad, w, h); x += w + pad; }); }
      if (LG.lmsm) { const lh = 68 * S2, lw = lh * LG.lmsm.naturalWidth / LG.lmsm.naturalHeight; g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.roundRect(Wd - lw - 18 * S2 - 2 * pad, 18 * S2, lw + 2 * pad, lh + 2 * pad, 10 * S2); g.fill(); g.drawImage(LG.lmsm, Wd - lw - 18 * S2 - pad, 18 * S2 + pad, lw, lh); } };
    const ease = p => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const S2 = Math.min(Wd, Ht) / 720;
    function draw(sc, p) {
      g.globalAlpha = 1; g.fillStyle = '#0b5d55'; g.fillRect(0, 0, Wd, Ht);
      const grd = g.createLinearGradient(0, 0, Wd, Ht); grd.addColorStop(0, '#0b5d55'); grd.addColorStop(1, '#07443e'); g.fillStyle = grd; g.fillRect(0, 0, Wd, Ht);
      if (sc.k === 'title') {
        logoBar(Ht * 0.1, 100 * S2); corner();
        txt('LMSM ' + t, Wd / 2, Ht * 0.42, 96 * S2, '#fff');
        txt('Selebrasaun Loron Mundiál Siénsia no Matemátika', Wd / 2, Ht * 0.53, 30 * S2, '#d9efe9', 'center', 500, Wd * 0.85);
        if (ist.tema) txt('“' + ist.tema + '”', Wd / 2, Ht * 0.65, 28 * S2, '#f3d68a', 'center', 600, Wd * 0.85);
        txt([ist.fatin, ist.munisipiu].filter(Boolean).join(' · '), Wd / 2, Ht * 0.8, 24 * S2, '#fff', 'center', 500, Wd * 0.9);
      } else if (sc.k === 'kpi') {
        txt('LMSM ' + t + ' iha númeru', Wd / 2, Ht * 0.14, 46 * S2, '#fff');
        const K = [['Projetu', ist.projetu], ['PASA', ist.pasa], ['Partisipante', ist.partisipante], ['Eskola', ist.eskola]], n = K.length;
        const cols = Wd > Ht ? 4 : 2, bw = Wd / cols * 0.84, bh = 180 * S2;
        K.forEach((k, i) => { const cx = (i % cols + 0.5) * Wd / cols, cy = Ht * (Wd > Ht ? 0.52 : 0.38 + Math.floor(i / cols) * 0.28);
          g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 18); g.fill();
          txt(fmt(Math.round((k[1] || 0) * ease(Math.min(1, p * 1.6)))), cx, cy - 18 * S2, 70 * S2, '#f3d68a'); txt(k[0], cx, cy + 50 * S2, 26 * S2, '#fff', 'center', 500); });
        void n;
      } else if (sc.k === 'img') {
        g.fillStyle = '#000'; g.fillRect(0, 0, Wd, Ht);
        { const im = sc.el, iw = im.naturalWidth, ih = im.naturalHeight, ra = (iw / ih) / (Wd / Ht);
          if (ra < 0.82 || ra > 1.25) {   // forma diferente: fundu desfokadu + foto tomak (la koto ulun)
            g.save(); g.filter = 'blur(' + Math.round(24 * S2) + 'px) brightness(.55)'; fit(im, -40, -40, Wd + 80, Ht + 80, true); g.restore();
            const k = Math.min(Wd / iw, Ht / ih) * (0.96 + 0.04 * p), w = iw * k, h = ih * k; g.drawImage(im, (Wd - w) / 2, (Ht - h) / 2, w, h);
          } else {                        // forma besik: enxe ekran, foku iha leten (ulun la koto)
            const k = Math.max(Wd / iw, Ht / ih) * (1 + 0.06 * p), w = iw * k, h = ih * k; g.drawImage(im, (Wd - w) / 2, (Ht - h) * 0.25, w, h);
          } }
        const gb = g.createLinearGradient(0, Ht * 0.75, 0, Ht); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,.65)'); g.fillStyle = gb; g.fillRect(0, Ht * 0.7, Wd, Ht * 0.3);
        txt('LMSM ' + t + ' · ' + ([ist.fatin, ist.munisipiu].filter(Boolean).join(', ')), 30 * S2, Ht - 40 * S2, 24 * S2, '#fff', 'left', 600);
        badges();
      } else if (sc.k === 'vid') {
        g.fillStyle = '#000'; g.fillRect(0, 0, Wd, Ht); fit(sc.el, 0, 0, Wd, Ht, false); badges();
      } else if (sc.k === 'res') {
        txt('Projetu tuir dixiplina', Wd / 2, Ht * 0.13, 42 * S2, '#fff');
        const e = D.sorted(dt.dixiplina).slice(0, 6), mx = Math.max(1, ...e.map(x => x[1])), top = Ht * 0.24, rh = (Ht * 0.66) / Math.max(1, e.length);
        e.forEach((x, i) => { const y = top + i * rh, bwm = Wd * 0.5, w = bwm * x[1] / mx * ease(Math.min(1, p * 1.5));
          txt(x[0], Wd * 0.3, y + rh / 2, 24 * S2, '#fff', 'right', 600); g.fillStyle = D.PALETTE[i % D.PALETTE.length] === '#0b5d55' ? '#9fe3c9' : D.PALETTE[i % D.PALETTE.length];
          g.fillRect(Wd * 0.32, y + rh * 0.2, w, rh * 0.6); txt(String(x[1]), Wd * 0.32 + w + 12, y + rh / 2, 24 * S2, '#fff', 'left'); });
      } else if (sc.k === 'end') {
        txt('Obrigadu barak!', Wd / 2, Ht * 0.25, 70 * S2, '#fff');
        txt('KNTLU – Divizaun Siénsia (SESIM) · Ministériu Edukasaun', Wd / 2, Ht * 0.38, 24 * S2, '#d9efe9', 'center', 500, Wd * 0.9);
        logoBar(Ht * 0.48, 100 * S2); corner();
        const dn = [LG.santos, LG.bayu].filter(Boolean);
        txt('Ho apoiu husi', Wd / 2, Ht * 0.74, 22 * S2, '#fff', 'center', 500);
        if (dn.length) { let tw = dn.reduce((a, i) => a + 70 * S2 * i.naturalWidth / i.naturalHeight + 30, -30), x = (Wd - tw) / 2; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - 20, Ht * 0.79, tw + 40, 70 * S2 + 20, 14); g.fill();
          dn.forEach(i => { const w = 70 * S2 * i.naturalWidth / i.naturalHeight; g.drawImage(i, x, Ht * 0.79 + 10, w, 70 * S2); x += w + 30; }); }
        else txt('SANTOS · Bayu-Undan', Wd / 2, Ht * 0.84, 34 * S2, '#f3d68a');
      }
      // fade
      const f = Math.min(p * sc.d, (1 - p) * sc.d) / 0.5; if (f < 1) { g.globalAlpha = 1 - Math.max(0, f); g.fillStyle = '#000'; g.fillRect(0, 0, Wd, Ht); g.globalAlpha = 1; }
    }
    // rekorda
    const stream = cv.captureStream(30); let ac = null;
    const mood = ($('#vMood') || {}).value || (V.music ? 'file' : 'auto');
    if (mood !== 'off') { try { ac = new AudioContext(); let buf = null;
      if (mood === 'file') { if (V.music) buf = await ac.decodeAudioData(await V.music.arrayBuffer()); }
      else if (window.LMSM_ST) {   // soundtrack foun tuir foto no sena
        jStatus('Kria soundtrack tuir foto…'); const cuts = []; let acc = 0; scenes.forEach(s => { cuts.push(acc); acc += s.d; });
        const r = await window.LMSM_ST.render({ style: mood, images: imgs.concat(loc.filter(x => x.k === 'img').map(x => x.el)), cuts, total, seed: t, outro: scenes[scenes.length - 1].d });
        buf = r.buffer; V.track = r; trackInfo(r.info);
      }
      if (!buf) throw new Error('laiha múzika');
      const src = ac.createBufferSource(); src.buffer = buf; src.loop = mood === 'file';
      const gn = ac.createGain(); gn.gain.value = 0.8; const dst = ac.createMediaStreamDestination(); src.connect(gn).connect(dst); dst.stream.getAudioTracks().forEach(tr => stream.addTrack(tr)); src.start();
      gn.gain.setValueAtTime(0.8, ac.currentTime + total - 2); gn.gain.linearRampToValueAtTime(0, ac.currentTime + total); } catch (e) { toast('Múzika la bele uza: ' + e.message, true); } }
    const mime = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
    if (!mime) throw new Error('Browser ne\'e la suporta kria vídeo. Uza Google Chrome ka Microsoft Edge.');
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6e6 }), chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise(r => { rec.onstop = r; });
    $('#vOut').hidden = true; cv.hidden = false; rec.start(500);
    let si = 0, t0 = performance.now(), base = 0;
    await new Promise(resolve => {
      function frame(now) {
        const el = (now - t0) / 1000; while (si < scenes.length && el - base >= scenes[si].d) { if (scenes[si].k === 'vid') scenes[si].el.pause(); base += scenes[si].d; si++; }
        if (si >= scenes.length) return resolve();
        const sc = scenes[si]; if (sc.k === 'vid' && sc.el.paused) { sc.el.currentTime = 0; sc.el.play().catch(e => { self.lmsmErr && lmsmErr(e, 'dadus-media:427'); }); }
        draw(sc, Math.min(1, (el - base) / sc.d)); jStatus('Kria vídeo… ' + Math.round(100 * el / total) + '% (keta taka tab ne\'e)');
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    rec.stop(); await done; if (ac) ac.close();
    V.blob = new Blob(chunks, { type: mime.split(';')[0] }); V.ext = /mp4/.test(mime) ? 'mp4' : 'webm';
    $('#vPlayer').src = URL.createObjectURL(V.blob); $('#vOut').hidden = false; cv.hidden = true;
    jStatus(''); toast('Vídeo prontu (' + Math.round(V.blob.size / 1048576 * 10) / 10 + ' MB, ' + Math.round(total) + ' s).');
  }
  // soundtrack: informasaun, ezemplu no download
  function trackInfo(i) { const el = $('#vTrack'); if (!el || !i) return; const S = window.LMSM_ST.STYLES[i.style] || {};
    el.textContent = '🎵 ' + (i.auto ? 'Automátiku → ' : '') + ((S.lbl || [i.style])[0]) + ' · ' + i.bpm + ' BPM · ' + i.key +
      (i.auto && i.mood && i.mood.n ? ' (foto ' + (i.mood.L > 0.55 ? 'naroman' : 'kalan-kalan') + ', kór ' + (i.mood.warm > 0.04 ? 'manas' : 'malirin') + (i.mood.green > 0.05 ? ', natureza' : '') + ')' : '');
    const w = $('#vWav'); if (w) w.hidden = false; }
  let prevAc = null;
  async function trackPrev() {
    if (prevAc) { prevAc.close(); prevAc = null; $('#vPrev').textContent = '▶ Rona ezemplu (15 s)'; return; }
    const mood = $('#vMood').value; if (mood === 'off' || mood === 'file' || !window.LMSM_ST) return toast('Hili estilu soundtrack uluk.', true);
    $('#vPrev').textContent = '⏳ …';
    const im = []; for (const f of V.files) if (/^image\//.test(f.type)) { const i = await loadImg(URL.createObjectURL(f)); if (i) im.push(i); }
    const r = await window.LMSM_ST.render({ style: mood, images: im, cuts: [0, 4, 8, 11], total: 15, seed: jT(), outro: 3 }); V.track = r; trackInfo(r.info);
    prevAc = new AudioContext(); const s = prevAc.createBufferSource(); s.buffer = r.buffer; s.connect(prevAc.destination); s.start(); $('#vPrev').textContent = '⏹ Para';
    s.onended = () => { if (prevAc) { prevAc.close(); prevAc = null; } $('#vPrev').textContent = '▶ Rona ezemplu (15 s)'; };
  }
  function trackWav() { if (!V.track || !window.LMSM_ST) return; const a = document.createElement('a'); a.href = URL.createObjectURL(window.LMSM_ST.wav(V.track.buffer)); a.download = 'Soundtrack_LMSM_' + jT() + '_' + V.track.info.style + '.wav'; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 3000); }
  function vidDown() { if (!V.blob) return; const a = document.createElement('a'); a.href = URL.createObjectURL(V.blob); a.download = 'Video_LMSM_' + jT() + '.' + V.ext; a.click(); }
  async function vidDrive() {
    if (!V.blob) return;
    await busy($('#vDrive'), async () => { await upBig(V.blob, 'Video LMSM ' + jT() + ' (automátiku).' + V.ext, 'video', p => jStatus('Rai iha Drive… ' + Math.round(p * 100) + '%')); jStatus(''); G.vids = null;
      toast('Vídeo rai ona iha Drive ▸ "Video LMSM" (privadu – Admin + KO).'); });
  }

  // 6: lista tópiku / booklet (PDF)
  async function jLista() {
    const t = jT(), d = await dashFor(t), ist = istFor(d), P = await projetuFor(t), L = await logos();
    if (!P.length) throw new Error('Laiha projetu ba tinan ' + t + '.');
    const grp = ['MANÁN-NA\'IN', 'TOP 10', 'PASA', 'LA PASA', ''];
    const sec = grp.map(gk => { const R = P.filter(p => (p.rezultadu || '') === gk).sort((a, b) => (Number(b.pontu) || 0) - (Number(a.pontu) || 0) || String(a.titulu).localeCompare(String(b.titulu)));
      if (!R.length) return ''; return '<h2>' + esc(gk || 'Seidauk iha rezultadu') + ' (' + R.length + ')</h2><table><tr><th>Nú.</th><th>Títulu projetu</th><th>Eskola</th><th>Munisípiu</th><th>Dixiplina</th>' + (R.some(p => p.pontu) ? '<th>Pontu</th>' : '') + '</tr>' +
        R.map((p, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(p.titulu) + '</td><td>' + esc(p.eskola) + '</td><td>' + esc(p.munisipiu) + '</td><td>' + esc(p.dixiplina) + '</td>' + (R.some(x => x.pontu) ? '<td>' + esc(p.pontu) + '</td>' : '') + '</tr>').join('') + '</table>'; }).join('');
    const w = window.open('', '_blank'); if (!w) throw new Error('Browser blokeia janela foun. Permite "pop-up" ba site ne\'e.');
    w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Lista Tópiku LMSM ' + t + '</title><style>body{font:11pt/1.45 "Segoe UI",Arial,sans-serif;color:#17201e;margin:18mm}' +
      '.hd{display:flex;align-items:center;gap:14px;border-bottom:3px solid #0b5d55;padding-bottom:10px}.hd img{height:62px}.hd div{flex:1;text-align:center}h1{margin:0;color:#0b5d55;font-size:19pt}.sub{color:#56645f}' +
      'h2{color:#0b5d55;font-size:13pt;margin:18px 0 6px}table{width:100%;border-collapse:collapse;font-size:10pt}th,td{border:1px solid #c9d3d0;padding:4px 6px;text-align:left;vertical-align:top}th{background:#e3f1ee}tr{page-break-inside:avoid}' +
      '.ft{margin-top:22px;font-size:9pt;color:#56645f;text-align:center}@page{size:A4;margin:14mm}</style></head><body>' +
      '<div class="hd">' + (L.moe ? '<img alt="Ministériu Edukasaun" src="' + L.moe + '">' : '') + (L.tlncu ? '<img alt="KNTLU" src="' + L.tlncu + '">' : '') + '<div><h1>LISTA TÓPIKU LMSM ' + esc(t) + '</h1><div class="sub">' + esc([ist.fatin, ist.munisipiu].filter(Boolean).join(', ')) + '<br><i>' + esc(ist.tema || '') + '</i></div></div>' + (L.lmsm ? '<img alt="LMSM" src="' + L.lmsm + '">' : '') + '</div>' +
      '<p>Totál projetu: <b>' + P.length + '</b> · PASA (inklui TOP 10 / Manán-na\'in): <b>' + P.filter(p => /^(PASA|TOP 10|MANÁN)/.test(p.rezultadu || '')).length + '</b></p>' + sec +
      '<div class="ft">Komisaun Nasionál Timor-Leste ba UNESCO – Divizaun Siénsia (SESIM) · Jera automátiku husi Sentru Dadus LMSM · ' + new Date().toLocaleDateString('pt-PT') + '</div>' +
      '<script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script></body></html>');
    w.document.close();
  }
  // 6b: lista tópiku ba Word / PDF
  async function listaModel() {
    const t = jT(), d = await dashFor(t), ist = istFor(d), P = await projetuFor(t);
    if (!P.length) throw new Error('Laiha projetu ba tinan ' + t + '.');
    const B = [{ p: 'Fatin: ' + ([ist.fatin, ist.munisipiu].filter(Boolean).join(', ') || '–') + ' · Tema: ' + (ist.tema || '–') },
      { p: 'Totál projetu: ' + P.length + ' · PASA (inklui TOP 10 / Manán-na\'in): ' + P.filter(p => /^(PASA|TOP 10|MANÁN)/.test(p.rezultadu || '')).length }];
    ['MANÁN-NA\'IN', 'TOP 10', 'PASA', 'LA PASA', ''].forEach(gk => { const R = P.filter(p => (p.rezultadu || '') === gk).sort((a, b) => (Number(b.pontu) || 0) - (Number(a.pontu) || 0) || String(a.titulu).localeCompare(String(b.titulu)));
      if (!R.length) return; B.push({ h2: (gk || 'Seidauk iha rezultadu') + ' (' + R.length + ')' },
        { table: { head: ['Nú.', 'Títulu projetu', 'Eskola', 'Munisípiu', 'Dixiplina'], rows: R.map((p, i) => [i + 1, p.titulu || '', p.eskola || '', p.munisipiu || '', p.dixiplina || '']), widths: [6, 44, 28, 11, 11] } }); });
    return { title: 'LISTA TÓPIKU LMSM ' + t, sub: ['Selebrasaun Loron Mundiál Siénsia no Matemátika', 'Komisaun Nasionál Timor-Leste ba UNESCO – Divizaun Siénsia (SESIM)'], blocks: B,
      foot: 'Gera automátiku husi Sentru Dadus LMSM · ' + new Date().toLocaleDateString('pt-PT') };
  }
  // 7b: dadus Excel (sheet ida kada kolesaun + análize)
  async function jXlsx() {
    await window.lmsmLib('xlsx');
    const t = jT(), wb = XLSX.utils.book_new(), got = {};
    for (const c of ['Edisaun', 'Projetu', 'Partisipante', 'Suksesu', 'Dokumentu']) {
      const r = await api('dadusLista', c, { tinan: t }); got[c] = r.rows || []; if (!got[c].length) continue;
      const F = S.skema[c].fields.filter(f => f.t !== 'check'), ws = XLSX.utils.aoa_to_sheet([F.map(f => f.l)].concat(got[c].map(o => F.map(f => o[f.k] == null ? '' : o[f.k]))));
      ws['!cols'] = F.map(f => ({ wch: f.t === 'textarea' || /titulu|naran|eskola|projetu|tema|fatin/.test(f.k) ? 40 : 14 })); ws['!autofilter'] = { ref: ws['!ref'] };
      XLSX.utils.book_append_sheet(wb, ws, c);
    }
    const d = await dashFor(t), r = window.LMSM_A.analyze({ P: got.Projetu || [], A: got.Partisipante || [], E: d.istoria, t, lang: jL() });
    const aws = XLSX.utils.aoa_to_sheet([[LL('Análize dadus LMSM ', 'LMSM data analysis ') + t], []].concat(r.findings.map(x => [x])).concat([[], [LL('Konkluzaun', 'Conclusion')], [r.conclusion], [], [LL('Rekomendasaun', 'Recommendations')]]).concat(r.recs.map(x => [x])));
    aws['!cols'] = [{ wch: 140 }]; XLSX.utils.book_append_sheet(wb, aws, LL('Análize', 'Analysis'));
    XLSX.writeFile(wb, 'Dadus_LMSM_' + t + '.xlsx'); toast('Excel download ona.');
  }
  // 7: dadus CSV tinan ne'e
  async function jCsv() {
    const t = jT(), cols = ['Edisaun', 'Projetu', 'Partisipante', 'Suksesu', 'Dokumentu'];
    for (const c of cols) {
      const r = await api('dadusLista', c, { tinan: t }); if (!r.rows.length) continue;
      const ks = S.skema[c].fields.map(f => f.k), q = v => { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
      D.download('LMSM_' + t + '_' + c + '.csv', '﻿' + [ks.join(',')].concat(r.rows.map(o => ks.map(k => q(o[k])).join(','))).join('\n'), 'text/csv'); await sleep(400);
    }
    toast('CSV download ona.');
  }

  // ═════════════ ligasaun ═════════════
  D.onShow = v => { if (v === 'gal') busy(null, () => galLoad(false)); if (v === 'jera') { if (!S.dash) busy(null, () => D.loadDash()); selInfo(); } };
  $('#gTinan').onchange = galAlbums; $('#gRef').onclick = e => busy(e.target, () => (G.tab === 'vid' ? vidLoad(true) : galLoad(true)));
  $('#gNovu').onclick = albumDlg; $('#aForm').onsubmit = albumCria; $('#aCancel').onclick = () => $('#dlgAlb').close();
  $('#gUp').onclick = () => $('#gFile').click(); $('#gFile').onchange = e => { const f = e.target.files; busy($('#gUp'), () => upload(f)).then(() => { e.target.value = ''; }); };
  $('#gSelClr').onclick = $('#gSbClr').onclick = () => { G.sel.clear(); $$('#gGrid .ph').forEach(f => { f.classList.remove('on'); f.querySelector('input').checked = false; }); selInfo(); };
  // bar iha okos: foto hili → vídeo ka PowerPoint (Jera Automátiku)
  $('#gSbVid').onclick = () => { D.show('jera'); vidOpen(); };
  $('#gSbPpt').onclick = e => { D.show('jera'); $('#v-jera [data-j="pptx"]').scrollIntoView({ behavior: 'smooth', block: 'center' }); busy($('#v-jera [data-j="pptx"]'), jPptx).finally(() => jStatus('')); };
  $$('#gTabs button').forEach(b => b.onclick = () => galTab(b.dataset.t));
  $('#lbClose').onclick = () => $('#dlgLb').close(); $('#vfClose').onclick = () => { $('#vfFrame').src = 'about:blank'; $('#dlgVid').close(); };
  $('#gYt').onclick = () => { const u = prompt('Link YouTube:'); if (!u) return; const tt = prompt('Títulu vídeo:', 'LMSM ' + ($('#gTinan').value || new Date().getFullYear())); busy(null, async () => { G.vids = await api('vidLinkAdd', tt, u); vidLoad(); }); };
  $('#gVUp').onclick = () => $('#gVFile').click(); $('#gVFile').onchange = e => { const f = e.target.files[0]; if (!f) return;
    busy($('#gVUp'), async () => { await upBig(f, f.name, 'video', p => { $('#gVidL').firstChild && ($('#gVInfo').textContent = 'Upload ' + Math.round(p * 100) + '%'); }); $('#gVInfo').textContent = ''; toast('Vídeo upload ona.'); await vidLoad(true); }).then(() => { e.target.value = ''; }); };
  const J = { rel: () => jRel(false), relpdf: () => jRel(true), relword: async () => { $('#rTinan').value = jT(); $('#rLang').value = jL(); await D.relWord(); }, relpdf2: async () => { $('#rTinan').value = jT(); $('#rLang').value = jL(); await D.relPdf(); }, xlsx: jXlsx,
    listaword: async () => { await window.LMSM_X.docx(await listaModel(), 'Lista_Topiku_LMSM_' + jT()); toast('Word download ona.'); }, listapdf: async () => { await window.LMSM_X.pdf(await listaModel(), 'Lista_Topiku_LMSM_' + jT()); toast('PDF download ona.'); }, dash: () => { D.show('dash'); $('#dTinan').value = jT(); return D.loadDash(jT()); }, dashpng: jDashPng,
    info: jInfo, pptx: jPptx, show: () => window.LMSM_AP.open(jT(), jL()), vid: async () => vidOpen(), lista: jLista, csv: jCsv };
  $$('#v-jera [data-j]').forEach(b => b.onclick = e => busy(e.target, J[b.dataset.j]).finally(() => jStatus('')));
  $('#vFiles').onchange = e => { V.files = Array.from(e.target.files || []); $('#vFilesN').textContent = V.files.length ? V.files.length + ' file' : ''; boardLoad().catch(x => toast(x.message, true)); };
  if ($('#vLoad')) $('#vLoad').onclick = e => busy(e.target, boardLoad);
  if ($('#vMax')) $('#vMax').onchange = () => boardLoad().catch(x => toast(x.message, true));
  $('#vMusic').onchange = e => { V.music = e.target.files[0] || null; };
  if ($('#vMood')) { $('#vMood').onchange = () => { $('#vMusicL').hidden = $('#vMood').value !== 'file'; $('#vTrackBox').hidden = /^(file|off)$/.test($('#vMood').value); };
    $('#vPrev').onclick = () => trackPrev().catch(e => { toast('Soundtrack: ' + e.message, true); $('#vPrev').textContent = '▶ Rona ezemplu (15 s)'; }); $('#vWav').onclick = trackWav; }
  $('#vGo').onclick = e => busy(e.target, jVideo).finally(() => jStatus('')); $('#vDown').onclick = vidDown; $('#vDrive').onclick = vidDrive;
})();
