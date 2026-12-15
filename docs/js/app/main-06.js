/* ═════════ LMSM 2026 – Tambahan: Poster Anúnsiu Rezultadu (Admin) ═════════
   Botaun "📢 Poster Anúnsiu Rezultadu" iha tab Poster. Poster kria husi dadus FOUN (Relatoriu.gs → getAnunsiuData).
   Númeru hotu ho "±" (exetu persentajen). Jury screens are not touched. */
(function(){
  if (typeof S === 'undefined' || typeof api !== 'function') return;
  const W = 1080, H = 1350, OL = '#556B2F', OLD = '#2B3612', GOLD = '#E2C875', GOLD2 = '#C9A227', CREAM = '#FFF8E7', RED = '#C0392B', GREY = '#A7AE96';
  const FS = 'Fraunces, Georgia, serif', FM = 'Montserrat, Arial, sans-serif';
  const isAdm = () => S.boot && S.boot.role === 'ADMIN';
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const fit = (c, txt, font, size, maxW) => { let s = size; c.font = font(s); while (s > 8 && c.measureText(txt).width > maxW) { s--; c.font = font(s); } return s; };
  const wrap = (c, txt, maxW) => { const ws = String(txt).split(' '), out = []; let cur = ''; ws.forEach(w => { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width <= maxW) cur = t; else { if (cur) out.push(cur); cur = w; } }); if (cur) out.push(cur); return out; };
  const spaced = (c, txt, cx, y, sp) => { const ch = [...txt], w = ch.reduce((s, k) => s + c.measureText(k).width, 0) + sp * (ch.length - 1); let x = cx - w / 2; c.textAlign = 'left'; ch.forEach(k => { c.fillText(k, x, y); x += c.measureText(k).width + sp; }); c.textAlign = 'center'; };
  // 3D extruded text: dark layers below, then the face
  function text3d(c, txt, x, y, face, depth, dark) {
    c.save();
    for (let i = depth; i >= 1; i--) { c.fillStyle = dark[Math.min(dark.length - 1, Math.floor((i - 1) / depth * dark.length))]; c.fillText(txt, x, y + i); }
    c.shadowColor = 'rgba(0,0,0,0)'; c.fillStyle = face; c.fillText(txt, x, y); c.restore();
  }
  const GD = ['#b8921e', '#a68219', '#937214', '#806310', '#6d540c', '#5a4509'];
  const WD = ['#d8cca9', '#c6b98f', '#a99a6c', '#8a7c4f', '#6b6037'];
  const ODK = ['#d7bd63', '#b89a3c', '#8a7228'];
  // number with ± (smaller ±), centred
  function pmNum(c, v, cx, y, size, face, dark, depth) {
    const pm = PM, num = String(v);
    c.font = `800 ${Math.round(size * .55)}px ${FM}`; const w1 = pm ? c.measureText(pm).width + 4 : 0;
    c.font = `700 ${size}px ${FS}`; const w2 = c.measureText(num).width;
    const x0 = cx - (w1 + w2) / 2;
    c.textAlign = 'left';
    if (pm) { c.font = `800 ${Math.round(size * .55)}px ${FM}`; text3d(c, pm, x0, y - size * .18, face, 2, dark); }
    c.font = `700 ${size}px ${FS}`; text3d(c, num, x0 + w1, y, face, depth, dark);
    c.textAlign = 'center';
  }
  let PM = '±';   // '±' de'it bainhira rezultadu provizóriu; rezultadu finál = númeru exatu
  const dataTet = s => { const m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); const M = ['Janeiru', 'Fevereiru', 'Marsu', 'Abríl', 'Maiu', 'Juñu', 'Jullu', 'Agostu', 'Setembru', 'Outubru', 'Novembru', 'Dezembru'];
    return m ? Number(m[1]) + ' ' + M[Number(m[2]) - 1] + ' ' + m[3] : String(s || ''); };
  function tile3d(c, x, y, w, h, hi) {
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 18; c.shadowOffsetY = 10;
    c.fillStyle = hi ? '#8a7228' : 'rgba(26,34,10,.75)'; rr(c, x, y + 8, w, h, 16); c.fill(); c.restore();
    const g = c.createLinearGradient(0, y, 0, y + h);
    if (hi) { g.addColorStop(0, '#f3dd93'); g.addColorStop(1, GOLD2); } else { g.addColorStop(0, 'rgba(255,248,231,.22)'); g.addColorStop(1, 'rgba(255,248,231,.07)'); }
    c.fillStyle = hi ? g : '#5d7434'; rr(c, x, y, w, h, 16); c.fill();
    if (!hi) { c.fillStyle = g; rr(c, x, y, w, h, 16); c.fill(); }
    c.strokeStyle = hi ? '#f6e7b0' : 'rgba(226,200,117,.65)'; c.lineWidth = 1.5; rr(c, x + .75, y + .75, w - 1.5, h - 1.5, 16); c.stroke();
  }
  function card(c, x, y, w, h) {
    c.fillStyle = 'rgba(26,34,10,.38)'; rr(c, x, y, w, h, 16); c.fill();
    c.strokeStyle = 'rgba(226,200,117,.45)'; c.lineWidth = 1; rr(c, x + .5, y + .5, w - 1, h - 1, 16); c.stroke();
  }
  // 3D donut (ellipse ring with thickness)
  function donut3d(c, cx, cy, rx, ry, thick, vals, cols, darks, depth) {
    const tot = vals.reduce((a, b) => a + b, 0) || 1, inner = 1 - thick;
    const ring = (yOff, colset) => {
      let a0 = -Math.PI / 2;
      vals.forEach((v, i) => {
        if (!v) return; const a1 = a0 + v / tot * Math.PI * 2;
        c.beginPath(); c.ellipse(cx, cy + yOff, rx, ry, 0, a0, a1); c.ellipse(cx, cy + yOff, rx * inner, ry * inner, 0, a1, a0, true); c.closePath();
        c.fillStyle = colset[i]; c.fill(); a0 = a1;
      });
    };
    for (let k = depth; k >= 1; k--) ring(k, darks);
    ring(0, cols);
    c.strokeStyle = 'rgba(255,248,231,.35)'; c.lineWidth = 1; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.stroke();
  }
  async function loadFonts() {
    if (typeof posterFonts === 'function') { try { await posterFonts(); } catch (e) { self.lmsmErr && lmsmErr(e, 'main-06:65'); } }
    try { await Promise.race([Promise.all(['italic 700 40px Fraunces', '700 60px Fraunces', '800 20px Montserrat', '600 20px Montserrat', '500 20px Montserrat'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 3000))]); } catch (e) { self.lmsmErr && lmsmErr(e, 'main-06:66'); }
  }
  async function draw(cv, D) {
    PM = D.pending ? '±' : '';
    await loadFonts();
    let banner = null, wm = null;
    if (typeof posterImages === 'function') { try { const im = await posterImages(); banner = im.banner; wm = im.wm; } catch (e) { self.lmsmErr && lmsmErr(e, 'main-06:72'); } }
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), cx = W / 2; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    let g = c.createRadialGradient(540, 600, 0, 540, 600, 900); g.addColorStop(0, '#6a8139'); g.addColorStop(.45, OL); g.addColorStop(1, '#3f5121');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (wm) { const s = Math.min(480 / wm.width, 620 / wm.height); c.globalAlpha = .10; c.drawImage(wm, cx - wm.width * s / 2, 400, wm.width * s, wm.height * s); c.globalAlpha = 1; }
    c.strokeStyle = GOLD; c.lineWidth = 2; rr(c, 18, 18, W - 36, H - 36, 22); c.stroke();
    c.strokeStyle = 'rgba(226,200,117,.45)'; c.lineWidth = 1; rr(c, 28.5, 28.5, W - 57, H - 57, 16); c.stroke();
    // logo band
    c.save(); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 18; c.shadowOffsetY = 6; c.fillStyle = '#fff'; rr(c, 58, 46, 964, 108, 14); c.fill(); c.restore();
    if (banner) { const s = Math.min(928 / banner.width, 96 / banner.height); c.drawImage(banner, cx - banner.width * s / 2, 52 + (96 - banner.height * s) / 2, banner.width * s, banner.height * s); }
    // event line
    const K = (S.boot && S.boot.cfg) || {}, TIN = K.tinan || '2026';
    const parts = [['Komemorasaun ', '500', CREAM], ['Loron Mundiál Siénsia no Matemátika (LMSM)', '700', GOLD], [' – ' + (K.munisipiu_eventu || 'Lautém') + ' ' + TIN, '500', CREAM]];
    const pw = parts.map(([t, w]) => { c.font = `${w} 19px ${FM}`; return c.measureText(t).width; }), tot = pw.reduce((a, b) => a + b, 0);
    let x = cx - tot / 2; c.textAlign = 'left'; parts.forEach(([t, w, col], i) => { c.font = `${w} 19px ${FM}`; c.fillStyle = col; c.fillText(t, x, 188); x += pw[i]; }); c.textAlign = 'center';
    // theme
    g = c.createLinearGradient(58, 204, 1022, 304); g.addColorStop(0, 'rgba(226,200,117,.24)'); g.addColorStop(1, 'rgba(226,200,117,.06)');
    c.save(); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 16; c.shadowOffsetY = 6; c.fillStyle = g; rr(c, 58, 204, 964, 100, 16); c.fill(); c.restore();
    c.strokeStyle = GOLD; c.lineWidth = 1.5; rr(c, 58.75, 204.75, 962.5, 98.5, 16); c.stroke();
    c.font = `800 15px ${FM}`; const lab = 'TEMA LORON MUNDIÁL SIÉNSIA ' + TIN; const lw = c.measureText(lab).width + 2 * ([...lab].length - 1) + 40;
    c.fillStyle = GOLD; rr(c, cx - lw / 2, 216, lw, 26, 13); c.fill(); c.fillStyle = OLD; spaced(c, lab, cx, 234, 2);
    const q = '“' + (K.tema_wsd || 'Common ground through science diplomacy') + '”'; const qs = fit(c, q, s => `italic 700 ${s}px ${FS}`, 36, 920);
    c.font = `italic 700 ${qs}px ${FS}`; c.fillStyle = '#2f3d14'; c.fillText(q, cx, 284 + 2); c.fillStyle = CREAM; c.fillText(q, cx, 284);
    // title
    const ts = fit(c, 'ANÚNSIU REZULTADU', s => `700 ${s}px ${FS}`, 64, 940);
    c.font = `700 ${ts}px ${FS}`; c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 14; c.shadowOffsetY = 9; c.fillStyle = '#5a4509'; c.fillText('ANÚNSIU REZULTADU', cx, 382 + 7); c.restore();
    text3d(c, 'ANÚNSIU REZULTADU', cx, 382, GOLD, 7, GD);
    c.font = `700 20px ${FM}`; c.fillStyle = CREAM; spaced(c, 'AVALIASAUN TÓPIKU · LMSM ' + TIN, cx, 418, 5);
    // tiles
    // partisipante (kanorin / manorin) konta dala ida de'it maski tama projetu liu ida
    const tiles = D.pending ? [['Tópiku rejistu', D.total, 0], ['Tópiku avalia ona', D.eval, 0], ['Seidauk avalia', D.pending, 0], ['Tópiku PASA', D.pasa, 1],
      ['Kanorin partisipante', D.students, 0], ['Manorin akompañante', D.teachers, 0], ['Eskola / instituisaun', D.schools, 0], ['Munisípiu', D.muns, 0]]
      : [['Tópiku avalia ona', D.eval, 0], ['Tópiku la pasa', D.lapasa, 0], ['Eskola / instituisaun', D.schools, 0], ['Tópiku PASA', D.pasa, 1],
      ['Kanorin partisipa', D.students, 0], ['Manorin akompañante', D.teachers, 0], ['Munisípiu', D.muns, 0], ['Dixiplina', (D.disc || []).length, 0]];
    const tw = (964 - 48) / 4, th = 108;
    tiles.forEach(([l, v, hi], i) => {
      const tx = 58 + (i % 4) * (tw + 16), ty = 440 + Math.floor(i / 4) * (th + 22);
      tile3d(c, tx, ty, tw, th, hi);
      pmNum(c, v || 0, tx + tw / 2, ty + 64, 50, hi ? OLD : CREAM, hi ? ODK : WD, 5);
      const fs = fit(c, l, s => `700 ${s}px ${FM}`, 16, tw - 14);
      c.font = `700 ${fs}px ${FM}`; c.fillStyle = hi ? OLD : CREAM; c.fillText(l, tx + tw / 2, ty + 93);
    });
    // donut card + levels card
    const my = 712, mh = 282;
    card(c, 58, my, 330, mh); card(c, 406, my, 616, mh);
    const pr = (D.rate || 0).toFixed(1) + '%';
    c.font = `700 50px ${FS}`; const pw2 = c.measureText(pr).width; c.font = `800 14px ${FM}`; const lw2 = c.measureText('TAXA PASA').width + 18;
    const sx = 223 - (pw2 + 12 + lw2) / 2; c.textAlign = 'left'; c.font = `700 50px ${FS}`; text3d(c, pr, sx, my + 62, GOLD, 5, GD);
    c.font = `800 14px ${FM}`; c.fillStyle = CREAM; c.fillText('T A X A   P A S A', sx + pw2 + 12, my + 54); c.textAlign = 'center';
    donut3d(c, 223, my + 150, 120, 66, .42, [D.pasa, D.lapasa, D.pending], [GOLD, RED, GREY], ['#8a7228', '#7a1f16', '#6e7362'], 16);
    const lg = [['Pasa', D.pasa, GOLD], ['La pasa', D.lapasa, RED]].concat(D.pending ? [['Prosesu', D.pending, GREY]] : []);
    c.font = `700 14px ${FM}`; const items = lg.map(([n, v]) => n + ' ' + PM + v), iw = items.map(s => c.measureText(s).width + 20), totw = iw.reduce((a, b) => a + b, 0) + 16 * 2;
    let lx = 223 - totw / 2; c.textAlign = 'left';
    lg.forEach(([n, v, col], i) => { c.fillStyle = col; rr(c, lx, my + mh - 32, 13, 13, 3); c.fill(); c.fillStyle = CREAM; c.fillText(items[i], lx + 19, my + mh - 21); lx += iw[i] + 16; });
    c.textAlign = 'left'; c.font = `800 16px ${FM}`; c.fillStyle = GOLD; c.fillText('PASA TUIR NIVEL ESKOLA', 430, my + 36);
    const lv = (D.level || []).slice(0, 3), mx = Math.max(1, ...lv.map(r => r[1]));
    lv.forEach((r, i) => {
      const yy = my + 72 + i * 66;
      c.font = `700 17px ${FM}`; c.fillStyle = CREAM; c.textAlign = 'left'; c.fillText(r[0], 430, yy);
      c.textAlign = 'right'; c.fillStyle = GOLD; c.fillText(D.pending ? '±' + r[3] + ' pasa / ±' + r[2] : r[3] + ' pasa husi ' + r[2] + ' (' + (r[2] ? Math.round(r[3] / r[2] * 1000) / 10 : 0).toFixed(1).replace('.0', '') + '%)', 998, yy); c.textAlign = 'left';
      const bx = 430, by = yy + 10, bw = 568, bh = 24;
      c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, bx, by, bw, bh, 12); c.fill();
      const ev = bw * r[2] / mx, pa = bw * r[3] / mx;
      if (ev > 0) { const g1 = c.createLinearGradient(0, by, 0, by + bh); g1.addColorStop(0, '#ece6d2'); g1.addColorStop(.5, '#bdb79f'); g1.addColorStop(1, '#8f8a74'); c.fillStyle = g1; rr(c, bx, by, Math.max(ev, bh), bh, 12); c.fill(); }
      if (pa > 0) { const g2 = c.createLinearGradient(0, by, 0, by + bh); g2.addColorStop(0, '#f7e4a1'); g2.addColorStop(.5, GOLD2); g2.addColorStop(1, '#9a7d1c'); c.fillStyle = g2; rr(c, bx, by, Math.max(pa, bh), bh, 12); c.fill(); }
      const hw = Math.max(ev, pa); if (hw > 20) { c.fillStyle = 'rgba(255,255,255,.28)'; rr(c, bx + 6, by + 3, hw - 12, 5, 3); c.fill(); }
    });
    c.font = `600 14px ${FM}`; c.fillStyle = GOLD; rr(c, 430, my + mh - 32, 13, 13, 3); c.fill(); c.fillStyle = CREAM; c.fillText('Pasa', 449, my + mh - 21);
    c.fillStyle = '#cfc9b2'; rr(c, 510, my + mh - 32, 13, 13, 3); c.fill(); c.fillStyle = CREAM; c.fillText('Avalia ona', 529, my + mh - 21);
    c.textAlign = 'center';
    // disciplines
    const ds = (D.disc || []).filter(r => r[3] > 0);
    c.font = `800 16px ${FM}`; c.fillStyle = GOLD; spaced(c, 'TÓPIKU PASA TUIR DIXIPLINA', cx, my + mh + 30, 2);
    const n = Math.max(1, ds.length), cw = (964 - 12 * (n - 1)) / n, cy0 = my + mh + 42;
    ds.forEach((r, i) => {
      const x0 = 58 + i * (cw + 12); card(c, x0, cy0, cw, 74);
      pmNum(c, r[3], x0 + cw / 2, cy0 + 44, 38, CREAM, WD, 4);
      const nm = String(r[0]).replace(' no Siénsia', ''); const fs = fit(c, nm, s => `700 ${s}px ${FM}`, 15, cw - 16);
      c.font = `700 ${fs}px ${FM}`; c.fillStyle = CREAM; c.fillText(nm, x0 + cw / 2, cy0 + 64);
    });
    // event info
    const ey = cy0 + 88, info = [['DATA', K.data_eventu_testu || '2 – 5 Dezembru 2026', .8], ['FATIN', K.fatin_prinsipal || 'Comunidade Académica Dom Bosco Fuiloro, Postu Administrativu Lospalos Vila, Munisípiu Lautém', 1.9], ['ESTUDU KAMPO', K.fatin_estudu_kampo || 'Parke Nasionál Nino Konis Santana', 1]];
    const wsum = info.reduce((a, b) => a + b[2], 0); let ex = 58;
    info.forEach(([k, v, f]) => {
      const w = (964 - 24) * f / wsum; card(c, ex, ey, w, 76);
      c.font = `800 12px ${FM}`; c.fillStyle = GOLD; spaced(c, k, ex + w / 2, ey + 20, 2);
      c.font = `600 15px ${FM}`; c.fillStyle = CREAM; const ls = wrap(c, v, w - 20).slice(0, 2);
      ls.forEach((l, j) => c.fillText(l, ex + w / 2, ey + (ls.length === 1 ? 50 : 42) + j * 19));
      ex += w + 12;
    });
    // note
    const ny = ey + 88; c.fillStyle = 'rgba(255,248,231,.12)'; rr(c, 58, ny, 964, 42, 12); c.fill();
    c.setLineDash([6, 4]); c.strokeStyle = GOLD; c.lineWidth = 1; rr(c, 58.5, ny + .5, 963, 41, 12); c.stroke(); c.setLineDash([]);
    c.font = `600 17px ${FM}`; c.fillStyle = CREAM; c.fillText('Parabéns ba ekipa ' + PM + D.pasa + ' ne’ebé pasa ona! Lista kompletu tópiku pasa iha imajen tuirmai.', cx, ny + 27);
    // footer
    c.font = `500 15px ${FM}`; c.fillStyle = 'rgba(255,248,231,.92)';
    c.fillText(D.pending ? 'Rezultadu provizóriu to’o ' + D.asof + ' · Tópiku ±' + D.pending + ' sei iha prosesu avaliasaun' : 'Rezultadu finál · Komisaun Organizadór LMSM ' + TIN + ' · ' + dataTet(D.asof), cx, H - 50);
    return cv;
  }
  window.lmsmDrawAnunsiu = draw;   // used for testing

  // ── Pájina lista tópiku PASA (tabela) – tuir poster anúnsiu ──
  const LCOL = [['No', 40], ['Munisípiu', 108], ['Postu Administrativu', 128], ['Nivel Eskola', 120], ['Naran Eskola', 190], ['Títulu / Tópiku Atividade', 290], ['Rezultadu Avaliasaun', 88]];
  async function tablePages(D, T) {   // T = {cols, rows, rc (koluna rezultadu ka -1), title, sub}
    const LCOL = T.cols, RC = T.rc;
    PM = D.pending ? '±' : '';
    const rows = T.rows || []; if (!rows.length) return [];
    await loadFonts();
    let banner = null, wm = null;
    if (typeof posterImages === 'function') { try { const im = await posterImages(); banner = im.banner; wm = im.wm; } catch (e) { self.lmsmErr && lmsmErr(e, 'main-06:182'); } }
    const K = (S.boot && S.boot.cfg) || {}, TIN = K.tinan || '2026';
    const mc = document.createElement('canvas').getContext('2d'), LH = 17, FONT = `600 14px ${FM}`;
    mc.font = FONT;
    const lines = (t, w) => { const ls = wrap(mc, String(t || '–'), w - 16); if (ls.length > 7) { ls.length = 7; ls[6] = ls[6].replace(/.{0,2}$/, '…'); } return ls; };
    const prep = rows.map(r => { const cells = LCOL.map((c, k) => k === RC ? ['PASA'] : lines(r[k], c[1])); return { cells, h: Math.max(...cells.map(c => c.length)) * LH + 14 }; });
    const TOP = 330, BOT = H - 92, HEAD = 46, pages = [];
    let cur = [], y = TOP + HEAD;
    prep.forEach(p => { if (y + p.h > BOT && cur.length) { pages.push(cur); cur = []; y = TOP + HEAD; } cur.push(p); y += p.h; });
    if (cur.length) pages.push(cur);
    // fahe liña hanesan iha pájina sira (la husik pájina ikus ho liña 1-2 de'it)
    if (pages.length > 1) {
      const tot = prep.reduce((a, p) => a + p.h, 0), tgt = tot / pages.length, bal = []; let c2 = [], acc = 0;
      prep.forEach(p => { if (c2.length && (acc + p.h > tgt + 10 || TOP + HEAD + acc + p.h > BOT) && bal.length < pages.length - 1) { bal.push(c2); c2 = []; acc = 0; } c2.push(p); acc += p.h; });
      if (c2.length) bal.push(c2);
      if (bal.length === pages.length && bal.every(pg => TOP + HEAD + pg.reduce((a, p) => a + p.h, 0) <= BOT)) pages.splice(0, pages.length, ...bal);
    }
    let no = 0;
    return pages.map((pg, pi) => {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const c = cv.getContext('2d'), cx = W / 2; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      let g = c.createRadialGradient(540, 600, 0, 540, 600, 900); g.addColorStop(0, '#6a8139'); g.addColorStop(.45, OL); g.addColorStop(1, '#3f5121');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      if (wm) { const s = Math.min(480 / wm.width, 620 / wm.height); c.globalAlpha = .07; c.drawImage(wm, cx - wm.width * s / 2, 420, wm.width * s, wm.height * s); c.globalAlpha = 1; }
      c.strokeStyle = GOLD; c.lineWidth = 2; rr(c, 18, 18, W - 36, H - 36, 22); c.stroke();
      c.strokeStyle = 'rgba(226,200,117,.45)'; c.lineWidth = 1; rr(c, 28.5, 28.5, W - 57, H - 57, 16); c.stroke();
      c.save(); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 18; c.shadowOffsetY = 6; c.fillStyle = '#fff'; rr(c, 58, 46, 964, 108, 14); c.fill(); c.restore();
      if (banner) { const s = Math.min(928 / banner.width, 96 / banner.height); c.drawImage(banner, cx - banner.width * s / 2, 52 + (96 - banner.height * s) / 2, banner.width * s, banner.height * s); }
      c.font = `700 19px ${FM}`; c.fillStyle = CREAM; c.fillText('Komemorasaun Loron Mundiál Siénsia no Matemátika (LMSM) – ' + (K.munisipiu_eventu || 'Lautém') + ' ' + TIN, cx, 188);
      const ttl = T.title; const ts = fit(c, ttl, s => `700 ${s}px ${FS}`, 56, 940);
      c.font = `700 ${ts}px ${FS}`; c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 12; c.shadowOffsetY = 8; c.fillStyle = '#5a4509'; c.fillText(ttl, cx, 256 + 6); c.restore();
      text3d(c, ttl, cx, 256, GOLD, 6, GD);
      c.font = `700 18px ${FM}`; c.fillStyle = CREAM; spaced(c, T.sub, cx, 294, 3);
      // header
      const X0 = 58; let x = X0;
      c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 10; c.shadowOffsetY = 4;
      const hg = c.createLinearGradient(0, TOP, 0, TOP + HEAD); hg.addColorStop(0, '#f3dd93'); hg.addColorStop(1, GOLD2);
      c.fillStyle = hg; rr(c, X0, TOP, 964, HEAD, 10); c.fill(); c.restore();
      c.textAlign = 'left'; c.fillStyle = OLD;
      LCOL.forEach(([h, w]) => { c.font = `800 13px ${FM}`; const ls = wrap(c, h, w - 14); ls.slice(0, 2).forEach((l, k) => c.fillText(l, x + 8, TOP + (ls.length > 1 ? 19 + k * 16 : 28))); x += w; });
      // rows
      let y = TOP + HEAD;
      pg.forEach((p, ri) => {
        no++;
        c.fillStyle = ri % 2 ? 'rgba(255,248,231,.10)' : 'rgba(26,34,10,.40)'; c.fillRect(X0, y, 964, p.h);
        c.strokeStyle = 'rgba(226,200,117,.28)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, y + p.h - .5); c.lineTo(X0 + 964, y + p.h - .5); c.stroke();
        let xx = X0;
        p.cells.forEach((ls, k) => {
          const w = LCOL[k][1];
          if (k === RC) {
            c.fillStyle = GOLD; rr(c, xx + 12, y + 8, 60, 22, 11); c.fill();
            c.font = `800 12px ${FM}`; c.fillStyle = OLD; c.textAlign = 'center'; c.fillText('PASA', xx + 42, y + 23); c.textAlign = 'left';
          } else {
            c.font = k === 4 ? `700 14px ${FM}` : FONT; c.fillStyle = k === 4 ? '#FFFFFF' : CREAM;
            ls.forEach((l, li) => c.fillText(l, xx + 8, y + 20 + li * LH));
          }
          xx += w;
        });
        y += p.h;
      });
      c.strokeStyle = 'rgba(226,200,117,.55)'; c.lineWidth = 1.2; rr(c, X0 + .5, TOP + .5, 963, y - TOP - 1, 10); c.stroke();
      // column lines
      x = X0; c.strokeStyle = 'rgba(226,200,117,.18)'; LCOL.slice(0, -1).forEach(([, w]) => { x += w; c.beginPath(); c.moveTo(x, TOP + HEAD); c.lineTo(x, y); c.stroke(); });
      c.textAlign = 'center'; c.font = `500 15px ${FM}`; c.fillStyle = 'rgba(255,248,231,.92)';
      c.fillText('Pájina ' + (pi + 1) + ' / ' + pages.length + ' · ' + (D.pending ? 'Rezultadu provizóriu to’o ' + D.asof : 'Rezultadu finál · Komisaun Organizadór LMSM ' + TIN + ' · ' + dataTet(D.asof)), cx, H - 50);
      return cv;
    });
  }
  const listPages = D => tablePages(D, { cols: LCOL, rows: (D.passList || []).map((r, i) => [i + 1].concat(r)), rc: 6, title: 'LISTA TÓPIKU PASA',
    sub: 'AVALIASAUN TÓPIKU · LMSM ' + (((S.boot && S.boot.cfg) || {}).tinan || '2026') + ' · TÓPIKU PASA ' + (D.pending ? '±' : '') + (D.passList || []).length });
  const QCOL = [['No', 40], ['Munisípiu', 92], ['Nivel Eskola', 104], ['Naran Eskola', 160], ['Naran Kompletu', 168], ['Seksu', 58], ['Pozisaun', 80], ['Títulu / Tópiku Atividade', 262]];
  const qualPages = D => tablePages(D, { cols: QCOL, rows: (D.qualList || []).map((r, i) => [i + 1].concat(r)), rc: -1, title: 'PARTISIPANTE KUALIFIKADU',
    sub: 'KANORIN NO MANORIN HUSI TÓPIKU PASA · LMSM ' + (((S.boot && S.boot.cfg) || {}).tinan || '2026') });
  window.lmsmDrawLista = listPages;   // used for testing

  async function open() {
    const M = document.getElementById('modal');
    M.innerHTML = '<div class="modal"><div class="box"><div class="center"><div class="spin"></div>Kria poster anúnsiu…</div></div></div>';
    try {
      const D = await api('getAnunsiuData'), cv = await draw(document.createElement('canvas'), D), lp = await listPages(D), qp = [];   // lista partisipante la publika (tuir desizaun Admin)
      const all = [cv].concat(lp, qp), TIN = (((S.boot && S.boot.cfg) || {}).tinan || '2026'), day = String(D.asof).slice(0, 10).replace(/\//g, '-');
      const urls = all.map(x => x.toDataURL('image/jpeg', .85));
      const desc = (D.desc || []).join('\n\n');
      const E2 = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      M.innerHTML = `<div class="modal"><div class="box" style="max-width:720px"><h2>📢 Anúnsiu Rezultadu LMSM ${TIN}</h2>
        <p class="muted" style="margin:0 0 8px">Dadus to’o ${E2(D.asof)} · Tópiku ${D.total} · Pasa ${D.pasa} · ${(D.rate || 0).toFixed(1)}% · pájina ${all.length}: poster 1 + lista tópiku pasa ${lp.length}. Pájina hotu iha watermark LMSM.</p>
        <div style="display:grid;gap:8px;margin:10px 0">
          <button class="btn full" id="annPdf">📄 Download dadus hotu iha PDF ida (poster + lista tópiku pasa)</button>
          <button class="btn full" id="annDocx">📝 Download infográfiku iha formatu MS Word – bele hadi’a</button>
          <button class="btn ghost full" id="annDocPdf">📑 Download PDF infográfiku (hanesan Word)</button>
          <button class="btn ghost full" id="annZip">🖼 Download imajen hotu ba WhatsApp (ZIP ida)</button>
        </div>
        <div id="annMsg" class="muted" style="margin:4px 0 8px"></div>
        <details open><summary style="cursor:pointer;font-weight:700">📝 Deskrisaun badak (kopia ba Facebook / WhatsApp / email)</summary>
          <textarea id="annDesc" readonly style="width:100%;min-height:190px;margin-top:8px;font-size:14px">${E2(desc)}</textarea>
          <button class="btn ghost sm" id="annCopy" style="margin-top:6px">📋 Kopia deskrisaun</button></details>
        <details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">👁 Haree pájina hotu (${all.length})</summary>
          ${urls.map((u, i) => `<img src="${u}" alt="Pájina ${i + 1}" style="width:100%;border-radius:10px;display:block;margin:10px 0">`).join('')}</details>
        <div class="row2"><button class="btn ghost" id="annNo">Fila</button></div></div></div>`;
      const msg = t => { const m = document.getElementById('annMsg'); if (m) m.textContent = t; };
      const busy = async (id, fn) => { const b = document.getElementById(id), old = b.textContent; b.disabled = true; b.textContent = 'Hein…';
        try { await fn(); } catch (x) { msg('⚠️ ' + ((x && x.message) || x)); } b.disabled = false; b.textContent = old; };
      const dl = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 800); };
      const b64blob = (b64, mime) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Blob([u], { type: mime }); };
      document.getElementById('annNo').onclick = () => { M.innerHTML = ''; };
      document.getElementById('annCopy').onclick = () => { const t = document.getElementById('annDesc'); t.select(); try { navigator.clipboard.writeText(t.value); } catch (e) { document.execCommand('copy'); } msg('✅ Deskrisaun kopia ona.'); };
      document.getElementById('annPdf').onclick = () => busy('annPdf', async () => {
        if (!window.jspdf) await loadScript('vendor/jspdf@2.5.1/jspdf.umd.min.js');
        const doc = new window.jspdf.jsPDF({ unit: 'pt', format: [W * .75, H * .75] });
        urls.forEach((u, i) => { if (i) doc.addPage([W * .75, H * .75]); doc.addImage(u, 'JPEG', 0, 0, W * .75, H * .75, 'p' + i, 'FAST'); });
        const name = 'Anunsiu Rezultadu LMSM ' + TIN + ' - poster no lista - ' + day + '.pdf';
        doc.save(name);
        try { await api('saveAnunsiuPdf', doc.output('datauristring'), 'Anunsiu Rezultadu LMSM ' + TIN + ' - poster no lista.pdf'); msg('✅ Download ona, no kópia sira grava ona iha Google Drive (LMSM ' + TIN + ' ▸ Relatóriu no Anúnsiu Rezultadu).'); }
        catch (e) { msg('✅ Download ona. (Falla kópia ba Google Drive: ' + ((e && e.message) || e) + ')'); }
      });
      const docFile = fmt => busy(fmt === 'pdf' ? 'annDocPdf' : 'annDocx', async () => {
        msg('Kria dokumentu… (bele to’o minutu 1)');
        const r = await api('exportAnunsiu', fmt); dl(b64blob(r.b64, r.mime), r.name);
        msg('✅ ' + r.name + ' download ona, no kópia sira grava ona iha Google Drive (LMSM ' + TIN + ' ▸ Relatóriu no Anúnsiu Rezultadu).');
      });
      document.getElementById('annDocx').onclick = () => docFile('docx');
      document.getElementById('annDocPdf').onclick = () => docFile('pdf');
      document.getElementById('annZip').onclick = () => busy('annZip', async () => {
        if (typeof JSZip === 'undefined') await loadScript('vendor/jszip@3.10.1/jszip.min.js');
        const z = new JSZip();
        all.forEach((x, i) => z.file(zipName(i, i === 0 ? 'Poster Anunsiu Rezultadu' : i <= lp.length ? 'Lista Tópiku Pasa ' + i : 'Partisipante Kualifikadu ' + (i - lp.length), 'jpg'), urls[i].split(',')[1], { base64: true }));
        dl(await z.generateAsync({ type: 'blob', compression: 'DEFLATE', platform: 'DOS', mimeType: 'application/zip' }), 'LMSM' + TIN + '_Anunsiu_' + all.length + '.zip');
        msg('✅ ZIP download ona.');
      });
    } catch (e) { M.innerHTML = ''; if (typeof toast === 'function') toast(String((e && e.message) || e)); }
  }
  function addButton() {
    if (!isAdm() || S.view !== 'poster' || document.getElementById('psAnn')) return;
    const z = document.getElementById('psZip'); if (!z) return;
    const b = document.createElement('button'); b.className = 'btn sm'; b.id = 'psAnn'; b.textContent = '📢 Poster Anúnsiu Rezultadu';
    b.onclick = open; z.parentNode.insertBefore(b, z);
  }
  // Rezultadu: kaixa "Seidauk avalia" (Tópiku – Avalia ona), tuir filtru ne'ebé hili
  function addTodo() {
    if (S.view !== 'oc') return;
    const st = document.querySelector('#app .card.top .stat');
    if (!st || st.children.length < 2) return;
    const num = el => { const b = el.querySelector('b') || {}; return Number(b.dataset && b.dataset.v != null ? b.dataset.v : b.textContent || 0); };
    const v = Math.max(0, num(st.children[0]) - num(st.children[1]));
    let el = st.querySelector('.statTodo');
    if (!el) { el = document.createElement('div'); el.className = 'statTodo'; el.innerHTML = '<b></b><span></span>'; st.appendChild(el); }
    const lab = typeof t === 'function' ? t('notYet') : 'Seidauk avalia';
    const bb = el.querySelector('b'), cur = bb.dataset.v != null ? bb.dataset.v : bb.textContent;
    if (cur !== String(v)) { bb.textContent = v; bb.dataset.v = v; }
    if (el.querySelector('span').textContent !== lab) el.querySelector('span').textContent = lab;
  }
  const app = document.getElementById('app');
  let rq = 0;   // dala ida kada frame (uluk kada mudansa ki'ik iha ekran)
  if (app) new MutationObserver(() => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; addButton(); addTodo(); }); }).observe(app, { childList: true, subtree: true });
  addButton(); addTodo();
})();
