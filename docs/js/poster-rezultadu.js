/* LMSM – Poster Anúnsiu Rezultadu (12-12-2026).
   1) Poster finál ofisiál (imajen, tinan ne'ebé iha) – públiku, hatudu iha aplikasaun no Sentru Dadus.
   2) Jera automátiku: poster rezultadu + lista tópiku pasa (pájina barak) husi dadus Sentru Dadus, ho dezeñu hanesan poster ofisiál.
   Uza iha index.html (tab 🏆 Poster, Admin / KO) no dadus.html (⚡ Jera Automátiku).
   API: window.LMSM_PR.open({ api, lang, year }) · window.LMSM_PR.openFinal(year, lang)
   Dadus: dadusDashboard, dadusLista('Edisaun' | 'Projetu' | 'Partisipante') – Admin no KO de'it (servidór kontrola).
   KO: haree de'it – oc-haree-deit.js subar no bloke download / imprime. */
(function () {
  'use strict';
  if (window.LMSM_PR) return;

  // ── poster finál ofisiál (imajen fixu) ──
  const FINAL = {
    2026: { data: '23 Novembru 2026', img: [1, 2, 3, 4, 5].map(i => 'img/rezultadu-2026/anunsiu-rezultadu-2026-' + i + '.jpg'),
      // poster ofisiál (rekapitulasaun eventu, A3) – iha naran no foto kanorin → servidór fó de'it ba Admin / KO (getPosterOfisial)
      ofisial: ['tet', 'en', 'pt'] }
  };
  const LOGOS = ['img/moe.png', 'img/tlncu.png', 'img/santos.png', 'img/bayu-undan.png'], WM = 'img/lmsm.png';
  const W = 1080, H = 1350, K = 2;                       // unidade dezeñu 1080 × 1350 (4:5); rai ho rezolusaun dala 2

  // ── lian (UI de'it; poster rasik iha Tetun – dokumentu ofisiál) ──
  const TX = {
    title: ['📢 Poster Anúnsiu Rezultadu', '📢 Results announcement poster', '📢 Cartaz de anúncio de resultados'],
    tabFinal: ['🏁 Poster finál ofisiál', '🏁 Official final poster', '🏁 Cartaz final oficial'],
    tabGen: ['⚡ Jera automátiku', '⚡ Auto-generate', '⚡ Gerar automaticamente'],
    year: ['Tinan', 'Year', 'Ano'], close: ['✕ Taka', '✕ Close', '✕ Fechar'],
    finalHint: ['Poster no lista ofisiál ne\'ebé Komisaun Organizadora publika. Klik imajen atu haree boot.', 'The official poster and list published by the Organizing Committee. Tap an image to view it large.', 'O cartaz e a lista oficiais publicados pela Comissão Organizadora. Toque numa imagem para a ver em grande.'],
    noFinal: ['Seidauk iha poster finál ofisiál ba tinan ne\'e. Uza ⚡ Jera automátiku.', 'There is no official final poster for this year yet. Use ⚡ Auto-generate.', 'Ainda não há cartaz final oficial para este ano. Use ⚡ Gerar automaticamente.'],
    genHint: ['Númeru hotu mai husi Sentru Dadus: tópiku avalia ona = PASA, TOP 10 ka La pasa. Testu iha kaixa sira bele hadia, depois klik 🔄.', 'All figures come from the Data Centre: evaluated topics = PASA, TOP 10 or Did not pass. You can edit the text boxes, then tap 🔄.', 'Todos os números vêm do Centro de Dados: tópicos avaliados = PASA, TOP 10 ou Não aprovado. Pode editar as caixas de texto e tocar em 🔄.'],
    lugar: ['Fatin iha títulu (munisípiu)', 'Place in the heading (municipality)', 'Local no título (município)'],
    tema: ['Tema', 'Theme', 'Tema'], data: ['Data eventu', 'Event date', 'Data do evento'], fatin: ['Fatin eventu', 'Venue', 'Local do evento'],
    kampo: ['Estudu kampo (opsionál)', 'Field study (optional)', 'Estudo de campo (opcional)'], msg: ['Mensajen', 'Message', 'Mensagem'],
    foot: ['Rodapé', 'Footer', 'Rodapé'], regen: ['🔄 Kria fali', '🔄 Regenerate', '🔄 Gerar de novo'],
    pdf: ['⬇ PDF (pájina hotu)', '⬇ PDF (all pages)', '⬇ PDF (todas as páginas)'], print: ['🖨 Imprime', '🖨 Print', '🖨 Imprimir'],
    png: ['⬇ PNG', '⬇ PNG', '⬇ PNG'], loading: ['Foti dadus…', 'Loading data…', 'A carregar dados…'], making: ['Kria poster…', 'Creating posters…', 'A criar cartazes…'],
    none: ['Laiha tópiku avalia ona ba tinan ne\'e iha Sentru Dadus.', 'There are no evaluated topics for this year in the Data Centre.', 'Não há tópicos avaliados para este ano no Centro de Dados.'],
    page: ['Pájina', 'Page', 'Página'], ofH: ['🏅 Poster ofisiál LMSM', '🏅 Official LMSM poster', '🏅 Cartaz oficial do LMSM'], anH: ['📢 Anúnsiu rezultadu', '📢 Results announcement', '📢 Anúncio de resultados'],
    ofHint: ['Poster rekapitulasaun eventu (A3). 🔒 Iha naran no foto kanorin – Admin no KO de\'it mak haree. PDF ba imprime (Admin).', 'Event recap poster (A3). 🔒 It shows students\' names and photos – visible to Admins and the OC only. PDF for printing (Admin).', 'Cartaz de resumo do evento (A3). 🔒 Mostra nomes e fotos de alunos – visível só para Administradores e CO. PDF para imprimir (Admin).'],
    ofLock: ['🔒 Poster ofisiál iha naran no foto kanorin, ne\'e duni hatudu de\'it ba Admin no Komisaun Organizadora. Tama ho login atu haree.', '🔒 The official poster shows students\' names and photos, so it is shown only to Admins and the Organizing Committee. Log in to view it.', '🔒 O cartaz oficial mostra nomes e fotos de alunos, por isso só é mostrado a Administradores e à Comissão Organizadora. Inicie sessão para o ver.'],
    LN: ['Tetun|English|Português', 'Tetun|English|Portuguese', 'Tétum|Inglês|Português'], pub: ['📢 Rezultadu LMSM', '📢 LMSM results', '📢 Resultados do LMSM']
  };
  let LI = 0; const t = k => (TX[k] || [k])[LI] || TX[k][0];
  const setLang = l => { LI = l === 'en' ? 1 : l === 'pt' ? 2 : 0; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nk = v => String(v == null ? '' : v).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  // ── regra rezultadu (hanesan analiza.js) ──
  const PASA = ['PASA', 'TOP 10', "MANÁN-NA'IN"];
  const isPasa = p => PASA.indexOf(String(p.rezultadu || '')) > -1;
  const isEval = p => isPasa(p) || (String(p.rezultadu || '') === 'LA PASA' && !/la.?kualifika|rejistu de.it/i.test(String(p.nota || '')));
  const dixN = v => /fizik|fisic/.test(nk(v)) ? 'Fízika' : (String(v || '').trim() || 'Seluk');
  const NIV = [['Ensinu Báziku', 'Ensinu Báziku'], ['Ensinu Sekundáriu', 'Ensinu Sekundáriu'], ['Universitáriu', 'Ensinu Superiór']];
  const nivL = v => (NIV.find(x => x[0] === v) || [0, String(v || '–')])[1];
  const nivO = v => { const i = NIV.findIndex(x => x[0] === v); return i < 0 ? 9 : i; };
  const pc = (a, b) => b ? Math.round(1000 * a / b) / 10 : 0;

  // ── kálkulu ──
  function compute(year, P0, A0, ed) {
    const P = P0.filter(p => String(p.tinan) === String(year)), A = A0.filter(a => String(a.tinan) === String(year));
    const Ev = P.filter(isEval), Pa = Ev.filter(isPasa);
    const evKey = new Set(Ev.map(p => nk(p.titulu)));
    const lig = A.filter(a => String(a.projetu || '').split(';').some(x => evKey.has(nk(x))));
    const base = lig.length ? lig : A;                                  // la iha ligasaun → partisipante tinan ne'e hotu
    const postu = {};                                                   // postu administrativu husi partisipante projetu nian
    base.forEach(a => { if (!a.postu) return; String(a.projetu || '').split(';').forEach(x => { const k = nk(x); if (!k) return; (postu[k] = postu[k] || {})[a.postu] = (postu[k][a.postu] || 0) + 1; }); });
    const postuOf = p => { const m = postu[nk(p.titulu)]; return m ? Object.keys(m).sort((a, b) => m[b] - m[a])[0] : ''; };
    const lv = {}; Ev.forEach(p => { const k = p.nivel || '–'; lv[k] = lv[k] || { e: 0, p: 0 }; lv[k].e++; if (isPasa(p)) lv[k].p++; });
    const dx = {}; Pa.forEach(p => { const d = dixN(p.dixiplina); dx[d] = (dx[d] || 0) + 1; });
    const lista = Pa.map(p => ({ mun: p.munisipiu || '', postu: postuOf(p), niv: nivL(p.nivel), nivO: nivO(p.nivel), esk: p.eskola || '', tit: p.titulu || '', rez: String(p.rezultadu) === 'TOP 10' ? 'TOP 10' : 'PASA' }))
      .sort((a, b) => a.mun.localeCompare(b.mun) || a.postu.localeCompare(b.postu) || a.nivO - b.nivO || a.esk.localeCompare(b.esk) || a.tit.localeCompare(b.tit));
    return {
      year: String(year), ev: Ev.length, pa: Pa.length, la: Ev.length - Pa.length,
      esk: new Set(Ev.map(p => nk(p.eskola)).filter(String)).size,
      mun: new Set(Ev.map(p => nk(p.munisipiu)).filter(String)).size,
      dix: new Set(Ev.map(p => dixN(p.dixiplina))).size,
      kan: base.filter(a => a.kategoria === 'Kanorin').length, man: base.filter(a => a.kategoria === 'Manorin').length,
      niveis: Object.keys(lv).sort((a, b) => nivO(a) - nivO(b)).map(k => ({ l: nivL(k), e: lv[k].e, p: lv[k].p })),
      dixs: Object.keys(dx).sort((a, b) => a.localeCompare(b)).map(k => ({ l: k, n: dx[k] })),
      lista, ed: ed || {}
    };
  }

  // ── font no imajen ──
  let fontsP = null;
  function fonts() {
    if (fontsP) return fontsP;
    if (!document.getElementById('lmsmPrFont')) {
      const l = document.createElement('link'); l.id = 'lmsmPrFont'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,700;0,9..144,800;1,9..144,700&family=Montserrat:wght@500;600;700;800&display=swap';
      document.head.appendChild(l);
    }
    const want = ['800 60px Fraunces', 'italic 700 34px Fraunces', '500 18px Montserrat', '600 18px Montserrat', '700 18px Montserrat', '800 18px Montserrat'];
    fontsP = Promise.race([Promise.all(want.map(f => document.fonts.load(f))).catch(() => { }), new Promise(r => setTimeout(r, 6000))]);
    return fontsP;
  }
  const imgs = {};
  const img = src => imgs[src] || (imgs[src] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));

  // ── dezeñu: helper ──
  const C = { bg1: '#617337', bg2: '#45571f', gold: '#e8cf7c', goldD: '#c9a13a', cream: '#fbf6e4', card1: '#7b8d4b', card2: '#64773a', shadow: '#33421a', red: '#bf3a2b' };
  const FR = (w, s, it) => (it ? 'italic ' : '') + w + ' ' + s + 'px Fraunces, Georgia, serif';
  const MO = (w, s) => w + ' ' + s + 'px Montserrat, "Segoe UI", Arial, sans-serif';
  function rr(x, c, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function box(c, x, y, w, h, r, fill, stroke, lw) { rr(x, c, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1.5; c.stroke(); } }
  function txt(c, s, x, y, font, color, align, ls) {
    c.font = font; c.fillStyle = color; c.textAlign = align || 'left'; c.textBaseline = 'alphabetic';
    if ('letterSpacing' in c) { c.letterSpacing = (ls || 0) + 'px'; c.fillText(s, x + (align === 'center' ? (ls || 0) / 2 : 0), y); c.letterSpacing = '0px'; }
    else c.fillText(s, x, y);
  }
  function fit(c, s, font, size, maxW, min) { let z = size; c.font = font(z); while (z > (min || 8) && c.measureText(s).width > maxW) { z -= 1; c.font = font(z); } return z; }
  function wrap(c, s, maxW) {
    const out = []; String(s || '').split(/\n/).forEach(par => {
      let line = ''; par.split(/\s+/).filter(String).forEach(w => {
        const tst = line ? line + ' ' + w : w;
        if (c.measureText(tst).width <= maxW || !line) line = tst; else { out.push(line); line = w; }
      }); out.push(line);
    }); return out;
  }
  function goldGrad(c, y1, y2) { const g = c.createLinearGradient(0, y1, 0, y2); g.addColorStop(0, '#f6e3a0'); g.addColorStop(0.55, '#e2c066'); g.addColorStop(1, '#bd9530'); return g; }

  async function frame(c, im) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.bg1); g.addColorStop(1, C.bg2); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const rg = c.createRadialGradient(W / 2, H * 0.45, 50, W / 2, H * 0.45, W * 0.8); rg.addColorStop(0, 'rgba(255,255,255,.07)'); rg.addColorStop(1, 'rgba(0,0,0,.12)'); c.fillStyle = rg; c.fillRect(0, 0, W, H);
    if (im.wm) { const h = 640, w = h * im.wm.width / im.wm.height; c.globalAlpha = 0.07; c.drawImage(im.wm, (W - w) / 2, 520, w, h); c.globalAlpha = 1; }
    box(c, 18, 18, W - 36, H - 36, 36, null, C.gold, 3); box(c, 30, 30, W - 60, H - 60, 28, null, 'rgba(232,207,124,.45)', 1.5);
    // kartaun logo
    c.save(); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 14; c.shadowOffsetY = 4; box(c, 58, 46, W - 116, 108, 18, '#fff'); c.restore();
    const L = im.logos.filter(Boolean), hgt = 78, gap = 34;
    const ws = L.map(i => Math.min(hgt * i.width / i.height, 190)), tot = ws.reduce((a, b) => a + b, 0) + gap * 2 * (L.length - 1);
    let x = (W - Math.min(tot, W - 160)) / 2; const sc = Math.min(1, (W - 160) / tot);
    L.forEach((i, k) => {
      const w = ws[k] * sc, h = Math.min(hgt, ws[k] * i.height / i.width) * sc; c.drawImage(i, x, 100 - h / 2, w, h); x += w;
      if (k < L.length - 1) { c.fillStyle = '#d6d6d6'; c.fillRect(x + gap * sc - 1, 72, 2, 56); x += gap * 2 * sc; }
    });
  }
  function headLine(c, d, y, bold) {
    const a = 'Komemorasaun ', b = 'Loron Mundiál Siénsia no Matemátika (LMSM)', e = ' – ' + (d.f.lugar ? d.f.lugar + ' ' : '') + d.year;
    const f = MO(bold ? 700 : 500, 20); c.font = f; const wa = c.measureText(a).width, wb = c.measureText(b).width, we = c.measureText(e).width;
    let x = (W - wa - wb - we) / 2;
    txt(c, a, x, y, f, '#fff'); x += wa; txt(c, b, x, y, f, bold ? '#fff' : C.gold); x += wb; txt(c, e, x, y, f, '#fff');
  }
  function footer(c, s) { txt(c, s, W / 2, 1300, MO(500, 15), 'rgba(251,246,228,.85)', 'center'); }

  // ── poster prinsipál ──
  async function drawMain(d, im) {
    const cv = document.createElement('canvas'); cv.width = W * K; cv.height = H * K; const c = cv.getContext('2d'); c.scale(K, K);
    await frame(c, im); headLine(c, d, 188, false);
    // tema
    box(c, 58, 210, W - 116, 96, 16, 'rgba(255,255,255,.07)', 'rgba(232,207,124,.55)');
    const pill = 'TEMA LORON MUNDIÁL SIÉNSIA ' + d.year; c.font = MO(800, 13); const pw = c.measureText(pill).width + 2.5 * pill.length + 44;
    box(c, (W - pw) / 2, 220, pw, 26, 13, C.gold); txt(c, pill, W / 2, 238, MO(800, 13), '#3a4415', 'center', 2.5);
    const tema = '“' + (d.f.tema || '').replace(/^["“”]+|["“”]+$/g, '') + '”', tz = fit(c, tema, z => FR(700, z, true), 34, W - 180, 18);
    txt(c, tema, W / 2, 286, FR(700, tz, true), C.cream, 'center');
    // títulu
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowOffsetY = 4; c.shadowBlur = 6;
    txt(c, 'ANÚNSIU REZULTADU', W / 2, 384, FR(800, 66), goldGrad(c, 330, 390), 'center', 1); c.restore();
    txt(c, 'AVALIASAUN TÓPIKU · LMSM ' + d.year, W / 2, 422, MO(700, 19), C.cream, 'center', 6);
    // kartaun númeru
    const S = [[d.ev, 'Tópiku avalia ona'], [d.la, 'Tópiku la pasa'], [d.esk, 'Eskola / instituisaun'], [d.pa, 'Tópiku PASA', 1],
      [d.kan, 'Kanorin partisipa'], [d.man, 'Manorin akompañante'], [d.mun, 'Munisípiu'], [d.dix, 'Dixiplina']];
    const cw = (W - 116 - 48) / 4;
    S.forEach((s, i) => {
      const x = 58 + (i % 4) * (cw + 16), y = 444 + Math.floor(i / 4) * 130, h = 106;
      box(c, x, y + 7, cw, h, 16, C.shadow);
      const g = c.createLinearGradient(0, y, 0, y + h);
      if (s[2]) { g.addColorStop(0, '#f6e3a0'); g.addColorStop(1, '#d4ad45'); } else { g.addColorStop(0, C.card1); g.addColorStop(1, C.card2); }
      box(c, x, y, cw, h, 16, g, s[2] ? '#f6e3a0' : 'rgba(255,255,255,.18)');
      txt(c, String(s[0]), x + cw / 2, y + 62, FR(800, 52), s[2] ? '#3a4415' : C.cream, 'center');
      const lz = fit(c, s[1], z => MO(700, z), 16, cw - 16, 11); txt(c, s[1], x + cw / 2, y + 91, MO(700, lz), s[2] ? '#3a4415' : '#fff', 'center');
    });
    // taxa pasa
    const py = 712, ph = 282; box(c, 58, py, 330, ph, 16, 'rgba(25,38,8,.32)', 'rgba(232,207,124,.3)');
    const tx = pc(d.pa, d.ev).toFixed(1) + '%'; const tzz = fit(c, tx, z => FR(800, z), 46, 170, 24);
    c.font = FR(800, tzz); const tw = c.measureText(tx).width, gx = 58 + (330 - tw - 14 - 96) / 2;
    txt(c, tx, gx, py + 50, FR(800, tzz), C.gold); txt(c, 'TAXA PASA', gx + tw + 14, py + 44, MO(800, 13), C.cream, 'left', 3);
    const cx = 223, cy = py + 150, R = 84, r0 = 50, fr = d.ev ? d.pa / d.ev : 0;
    const ring = (dy, cp, cl) => { const a0 = -Math.PI / 2, a1 = a0 + 2 * Math.PI * fr;
      [[a0, a1, cp], [a1, a0 + 2 * Math.PI, cl]].forEach(s => { if (s[1] - s[0] < 0.001) return; c.beginPath(); c.arc(cx, cy + dy, R, s[0], s[1]); c.arc(cx, cy + dy, r0, s[1], s[0], true); c.closePath(); c.fillStyle = s[2]; c.fill(); }); };
    ring(12, '#a88a3c', '#7d261c'); ring(0, '#ecd8a0', C.red);
    const lg = [['#ecd8a0', 'Pasa ' + d.pa], [C.red, 'La pasa ' + d.la]]; c.font = MO(700, 15);
    const lw = lg.reduce((a, x) => a + 22 + c.measureText(x[1]).width + 18, -18); let lx = 223 - lw / 2;
    lg.forEach(x => { c.fillStyle = x[0]; c.fillRect(lx, py + 252, 14, 14); txt(c, x[1], lx + 20, py + 264, MO(700, 15), '#fff'); c.font = MO(700, 15); lx += 22 + c.measureText(x[1]).width + 18; });
    // nivel
    const nx = 406, nw = W - 58 - nx; box(c, nx, py, nw, ph, 16, 'rgba(25,38,8,.32)', 'rgba(232,207,124,.3)');
    txt(c, 'PASA TUIR NIVEL ENSINU', nx + 24, py + 36, MO(800, 15), C.gold, 'left', 1);
    const nv = d.niveis.slice(0, 4), mxE = Math.max(1, ...nv.map(x => x.e)), step = nv.length > 3 ? 48 : 66, bw = nw - 48;
    nv.forEach((x, i) => {
      const y = py + 74 + i * step; txt(c, x.l, nx + 24, y, MO(700, 17), '#fff');
      txt(c, x.p + ' pasa husi ' + x.e + ' (' + pc(x.p, x.e).toFixed(1) + '%)', nx + nw - 24, y, MO(700, 16), C.gold, 'right');
      box(c, nx + 24, y + 10, bw, 20, 10, 'rgba(0,0,0,.28)');
      const we = bw * x.e / mxE; if (we > 2) box(c, nx + 24, y + 10, we, 20, 10, '#e4dfcb');
      const wp = bw * x.p / mxE; if (wp > 2) box(c, nx + 24, y + 10, wp, 20, 10, goldGrad(c, y + 10, y + 30));
    });
    c.fillStyle = C.gold; c.fillRect(nx + 24, py + 252, 14, 14); txt(c, 'Pasa', nx + 44, py + 264, MO(700, 15), '#fff');
    c.fillStyle = '#e4dfcb'; c.fillRect(nx + 104, py + 252, 14, 14); txt(c, 'Avalia ona', nx + 124, py + 264, MO(700, 15), '#fff');
    // dixiplina
    txt(c, 'TÓPIKU PASA TUIR DIXIPLINA', W / 2, 1024, MO(800, 15), C.gold, 'center', 4);
    const dl = d.dixs.slice(0, 7), dw = dl.length ? (W - 116 - 14 * (dl.length - 1)) / dl.length : 0;
    dl.forEach((x, i) => { const bx = 58 + i * (dw + 14); box(c, bx, 1038, dw, 74, 14, 'rgba(25,38,8,.38)', 'rgba(232,207,124,.28)');
      txt(c, String(x.n), bx + dw / 2, 1076, FR(800, 34), C.cream, 'center'); const z = fit(c, x.l, q => MO(700, q), 15, dw - 10, 10); txt(c, x.l, bx + dw / 2, 1101, MO(700, z), '#fff', 'center'); });
    // info
    const inf = [['DATA', d.f.data, 1], ['FATIN', d.f.fatin, 2.4], ['ESTUDU KAMPO', d.f.kampo, 1.25]].filter(x => String(x[1] || '').trim());
    const tw2 = inf.reduce((a, x) => a + x[2], 0), avail = W - 116 - 14 * (inf.length - 1); let ix = 58;
    inf.forEach(x => { const w = avail * x[2] / tw2; box(c, ix, 1126, w, 76, 14, 'rgba(25,38,8,.38)', 'rgba(232,207,124,.28)');
      txt(c, x[0], ix + w / 2, 1146, MO(800, 12), C.gold, 'center', 3); c.font = MO(600, 15);
      let ls = wrap(c, x[1], w - 24), z = 15; if (ls.length > 2) { z = 13; c.font = MO(600, z); ls = wrap(c, x[1], w - 24).slice(0, 2); }
      ls.forEach((l, k) => txt(c, l, ix + w / 2, 1170 + k * 19 - (ls.length === 1 ? 0 : 6), MO(600, z), C.cream, 'center')); ix += w + 14; });
    // mensajen + rodapé
    if (d.f.msg) { rr(58, c, 1216, W - 116, 44, 12); c.fillStyle = 'rgba(255,255,255,.06)'; c.fill(); c.setLineDash([6, 5]); c.strokeStyle = 'rgba(232,207,124,.6)'; c.lineWidth = 1.5; c.stroke(); c.setLineDash([]);
      const mz = fit(c, d.f.msg, z => MO(700, z), 17, W - 150, 11); txt(c, d.f.msg, W / 2, 1244, MO(700, mz), C.cream, 'center'); }
    footer(c, d.f.foot);
    return cv;
  }

  // ── lista tópiku pasa (pájina barak) ──
  function listPages(d, im) {
    const hasPostu = d.lista.some(r => r.postu);
    const cols = [['No', 40, 'no'], ['Munisípiu', 108, 'mun']].concat(hasPostu ? [['Postu\nAdministrativu', 128, 'postu']] : [])
      .concat([['Nivel Eskola', 120, 'niv'], ['Naran Eskola', 190, 'esk'], ['Títulu / Tópiku Atividade', hasPostu ? 290 : 418, 'tit'], ['Rezultadu\nAvaliasaun', 88, 'rez']]);
    const m = document.createElement('canvas').getContext('2d'); m.font = MO(700, 14);
    const rows = d.lista.map((r, i) => { const o = Object.assign({ no: String(i + 1) }, r);
      const lines = cols.map(cl => cl[2] === 'rez' ? [''] : wrap(m, o[cl[2]], cl[1] - 16)); return { o, lines, h: Math.max(48, Math.max(...lines.map(l => l.length)) * 17 + 22) }; });
    const top = 376, bottom = 1250, pages = []; let cur = [], y = top;
    rows.forEach(r => { if (y + r.h > bottom && cur.length) { pages.push(cur); cur = []; y = top; } cur.push(r); y += r.h; });
    if (cur.length) pages.push(cur);
    return { cols, pages };
  }
  async function drawList(d, im, cols, rows, pi, pn) {
    const cv = document.createElement('canvas'); cv.width = W * K; cv.height = H * K; const c = cv.getContext('2d'); c.scale(K, K);
    await frame(c, im); headLine(c, d, 188, true);
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowOffsetY = 4; c.shadowBlur = 6;
    txt(c, 'LISTA TÓPIKU PASA', W / 2, 262, FR(800, 60), goldGrad(c, 212, 266), 'center', 1); c.restore();
    txt(c, 'AVALIASAUN TÓPIKU · LMSM ' + d.year + ' · TÓPIKU PASA ' + d.pa, W / 2, 306, MO(700, 18), C.cream, 'center', 4);
    // kabesa tabela
    const x0 = 58, tw = W - 116; let y = 330; box(c, x0, y, tw, 46, 12, goldGrad(c, y, y + 46));
    let x = x0; cols.forEach(cl => { const ls = cl[0].split('\n'); ls.forEach((l, k) => txt(c, l, x + 8, y + (ls.length > 1 ? 20 + k * 15 : 28), MO(700, 13), '#3a4415')); x += cl[1]; });
    y += 46;
    rows.forEach((r, i) => {
      c.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(20,32,6,.30)'; c.fillRect(x0, y, tw, r.h);
      let xx = x0; cols.forEach((cl, ci) => {
        if (ci) { c.fillStyle = 'rgba(232,207,124,.15)'; c.fillRect(xx, y, 1, r.h); }
        if (cl[2] === 'rez') { const s = r.o.rez; c.font = MO(800, 12); const pw = c.measureText(s).width + 24; box(c, xx + (cl[1] - pw) / 2, y + 12, pw, 22, 11, C.gold); txt(c, s, xx + cl[1] / 2, y + 28, MO(800, 12), '#3a4415', 'center'); }
        else r.lines[ci].forEach((l, k) => txt(c, l, xx + 8, y + 26 + k * 17, MO(700, 14), '#fff'));
        xx += cl[1];
      });
      y += r.h;
    });
    box(c, x0, 376, tw, y - 376, 0, null, 'rgba(232,207,124,.35)', 1);
    footer(c, 'Pájina ' + pi + ' / ' + pn + ' · ' + d.f.foot);
    return cv;
  }
  async function render(d) {
    const im = { logos: await Promise.all(LOGOS.map(img)), wm: await img(WM) }; await fonts();
    const out = [await drawMain(d, im)], L = listPages(d, im);
    for (let i = 0; i < L.pages.length; i++) out.push(await drawList(d, im, L.cols, L.pages[i], i + 1, L.pages.length));
    return out;
  }

  // ── UI ──
  const CSS = '#lmPR{position:fixed;inset:0;z-index:100000;background:rgba(10,20,15,.72);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:18px 10px;font:15px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '#lmPR *{box-sizing:border-box}#lmPR .pb{background:#fff;color:#1d2b28;border-radius:16px;max-width:1100px;width:100%;padding:16px 18px 22px;box-shadow:0 12px 40px rgba(0,0,0,.35)}' +
    '#lmPR .ph{display:flex;gap:10px;align-items:center;flex-wrap:wrap}#lmPR h2{margin:0;font-size:20px;color:#0b5d55;flex:1 1 auto}' +
    '#lmPR button,#lmPR select{font:600 14px inherit;font-family:inherit;border:1px solid #c9d8d4;background:#fff;color:#0b5d55;border-radius:10px;padding:8px 12px;cursor:pointer}' +
    '#lmPR button.pri{background:#0b5d55;color:#fff;border-color:#0b5d55}#lmPR .tabs{display:flex;gap:6px;margin:12px 0 8px;flex-wrap:wrap}#lmPR .tabs button.on{background:#e3f1ed;border-color:#0b5d55}' +
    '#lmPR .hint{color:#56645f;font-size:13.5px;margin:4px 0 10px}#lmPR .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}' +
    '#lmPR .grid figure{margin:0;background:#f3f6f5;border-radius:10px;padding:6px}#lmPR .grid img{width:100%;display:block;border-radius:6px;cursor:zoom-in}#lmPR figcaption{display:flex;gap:6px;justify-content:space-between;align-items:center;font-size:13px;margin-top:6px}' +
    '#lmPR .frm{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px 12px;margin-bottom:10px}#lmPR .frm label{display:flex;flex-direction:column;font-size:12.5px;color:#56645f;gap:3px}' +
    '#lmPR .frm input{font:14px inherit;font-family:inherit;padding:7px 9px;border:1px solid #c9d8d4;border-radius:8px}#lmPR .act{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px}' +
    '#lmPR .msg{padding:20px;text-align:center;color:#56645f}#lmPRbig{position:fixed;inset:0;z-index:100001;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;cursor:zoom-out}#lmPRbig img{max-width:96vw;max-height:96vh}';
  let st = null;
  function shell() {
    if (!document.getElementById('lmPRcss')) { const s = document.createElement('style'); s.id = 'lmPRcss'; s.textContent = CSS; document.head.appendChild(s); }
    let w = document.getElementById('lmPR'); if (w) w.remove();
    w = document.createElement('div'); w.id = 'lmPR'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.innerHTML = '<div class="pb"><div class="ph"><h2>' + esc(t('title')) + '</h2><label>' + esc(t('year')) + ' <select id="prY"></select></label><button id="prX">' + esc(t('close')) + '</button></div>' +
      '<div class="tabs"><button data-tb="fin">' + esc(t('tabFinal')) + '</button>' + (st.api ? '<button data-tb="gen">' + esc(t('tabGen')) + '</button>' : '') + '</div><div id="prB"></div></div>';
    document.body.appendChild(w);
    const close = () => { w.remove(); document.removeEventListener('keydown', onKey); }, onKey = e => { if (e.key === 'Escape' && !document.getElementById('lmPRbig')) close(); };
    document.addEventListener('keydown', onKey); w.querySelector('#prX').onclick = close; w.onclick = e => { if (e.target === w) close(); };
    w.querySelectorAll('[data-tb]').forEach(b => b.onclick = () => tab(b.dataset.tb));
    w.querySelector('#prY').onchange = e => { st.year = e.target.value; st.d = null; tab(st.tab); };
    return w;
  }
  function years(list) { const s = document.getElementById('prY'); s.innerHTML = list.map(y => '<option' + (String(y) === String(st.year) ? ' selected' : '') + '>' + esc(y) + '</option>').join(''); }
  function big(src) { const b = document.createElement('div'); b.id = 'lmPRbig'; b.innerHTML = '<img alt="" src="' + esc(src) + '">'; b.onclick = () => b.remove(); document.body.appendChild(b); }
  const fname = (i, n) => 'Anunsiu_Rezultadu_LMSM_' + st.year + (n > 1 ? '_' + String(i + 1).padStart(2, '0') : '') + '.png';
  function gallery(srcs, dl, caps, pdfs) {
    return '<div class="grid">' + srcs.map((s, i) => '<figure><img src="' + esc(s) + '" alt="' + esc(caps ? caps[i] : t('page') + ' ' + (i + 1)) + '" data-big="' + esc(s) + '" loading="lazy"><figcaption><span>' + esc(caps ? caps[i] : t('page') + ' ' + (i + 1) + ' / ' + srcs.length) + '</span><span>' +
      (pdfs ? '<a download href="' + esc(pdfs[i]) + '"><button>⬇ PDF</button></a> ' : '') +
      (dl ? '<a download="' + esc(caps ? s.split('/').pop() : fname(i, srcs.length)) + '" href="' + esc(s) + '"><button>' + esc(caps ? '⬇ JPG' : t('png')) + '</button></a>' : '') + '</span></figcaption></figure>').join('') + '</div>';
  }
  function bindGallery(el) { el.querySelectorAll('[data-big]').forEach(i => i.onclick = () => big(i.dataset.big)); }
  async function tab(k) {
    st.tab = k; const w = document.getElementById('lmPR'); if (!w) return;
    w.querySelectorAll('[data-tb]').forEach(b => b.classList.toggle('on', b.dataset.tb === k));
    const B = w.querySelector('#prB');
    if (k === 'fin') {
      years(Object.keys(FINAL).concat(st.years || []).filter((v, i, a) => a.indexOf(v) === i).sort().reverse());
      const F = FINAL[st.year];
      if (!F) { B.innerHTML = '<p class="msg">' + esc(t('noFinal')) + '</p>'; return; }
      const O = F.ofisial || [];
      B.innerHTML = (O.length ? '<h3 style="margin:6px 0 2px;color:#0b5d55">' + esc(t('ofH') + ' ' + st.year) + '</h3>' +
          (st.api ? '<p class="hint">' + esc(t('ofHint')) + '</p><div id="prOf"><p class="msg">' + esc(t('loading')) + '</p></div>' : '<p class="hint" style="background:#fff8e1;border:1px solid #ecd49a;border-radius:10px;padding:10px 12px">' + esc(t('ofLock')) + '</p>') +
          '<h3 style="margin:18px 0 2px;color:#0b5d55">' + esc(t('anH') + ' ' + st.year) + '</h3>' : '') +
        '<p class="hint">' + esc(t('finalHint')) + ' · ' + esc(F.data) + '</p>' +
        '<div class="act"><button class="pri" id="prPrint">' + esc(t('print')) + '</button></div>' + gallery(F.img, true);
      bindGallery(B); B.querySelector('#prPrint').onclick = () => printImgs(F.img);
      if (O.length && st.api) loadOfisial(O);
      return;
    }
    // jera automátiku
    B.innerHTML = '<p class="msg">' + esc(t('loading')) + '</p>';
    try {
      if (!st.years) {
        const all = await st.api('dadusDashboard', {}); st.years = (all.istoria || []).filter(r => r.projetu).map(r => String(r.tinan)); st.ist = all.istoria || [];
        if (st.years.indexOf(String(st.year)) < 0) st.year = st.years[st.years.length - 1] || st.year;
      }
      years(st.years.slice().reverse());
      if (!st.d) {
        const y = st.year, [E, P, A] = await Promise.all([st.api('dadusLista', 'Edisaun', { tinan: y }), st.api('dadusLista', 'Projetu', { tinan: y }), st.api('dadusLista', 'Partisipante', { tinan: y })]);
        const ed = (E.rows || [])[0] || {}, ist = (st.ist || []).find(r => String(r.tinan) === String(y)) || {};
        st.d = compute(y, P.rows || [], A.rows || [], ed);
        const F = FINAL[y];
        st.d.f = { lugar: ed.munisipiu || ist.munisipiu || '', tema: ed.tema || ist.tema || '', data: ed.data_eventu || '', fatin: [ed.fatin, ed.munisipiu ? 'Munisípiu ' + ed.munisipiu : ''].filter(Boolean).join(', '), kampo: '',
          msg: '', foot: 'Rezultadu finál · Komisaun Organizadór LMSM ' + y + ' · ' + (F ? F.data : new Date().toLocaleDateString('pt-PT')) };
        st.d.f.msg = 'Parabéns ba ekipa ' + st.d.pa + ' ne\'ebé pasa!  Lista kompletu tópiku pasa iha imajen tuirmai.';
      }
      if (!st.d.ev) { B.innerHTML = '<p class="msg">' + esc(t('none')) + '</p>'; return; }
      const f = st.d.f, inp = (k2, lab) => '<label>' + esc(t(lab)) + '<input data-f="' + k2 + '" value="' + esc(f[k2]) + '"></label>';
      B.innerHTML = '<p class="hint">' + esc(t('genHint')) + '</p><div class="frm">' + inp('lugar', 'lugar') + inp('tema', 'tema') + inp('data', 'data') + inp('fatin', 'fatin') + inp('kampo', 'kampo') + inp('msg', 'msg') + inp('foot', 'foot') + '</div>' +
        '<div class="act"><button id="prRe">' + esc(t('regen')) + '</button><button class="pri" id="prPdf">' + esc(t('pdf')) + '</button><button id="prPr">' + esc(t('print')) + '</button></div><div id="prOut"><p class="msg">' + esc(t('making')) + '</p></div>';
      const go = async () => {
        B.querySelectorAll('[data-f]').forEach(i => { f[i.dataset.f] = i.value.trim(); });
        const out = B.querySelector('#prOut'); out.innerHTML = '<p class="msg">' + esc(t('making')) + '</p>';
        const cvs = await render(st.d); st.srcs = cvs.map(cv => cv.toDataURL('image/png'));
        out.innerHTML = gallery(st.srcs, true); bindGallery(out);
      };
      B.querySelector('#prRe').onclick = go; B.querySelector('#prPdf').onclick = () => pdf(st.srcs || []); B.querySelector('#prPr').onclick = () => printImgs(st.srcs || []);
      await go();
    } catch (e) { B.innerHTML = '<p class="msg">⚠ ' + esc((e && e.message) || e) + '</p>'; }
  }
  // poster ofisiál husi servidór (Admin / KO). PDF: Admin de'it.
  async function loadOfisial(O) {
    const box = document.getElementById('prOf'); if (!box) return;
    const ln = t('LN').split('|'), lnOf = l => ln[['tet', 'en', 'pt'].indexOf(l)] || l;
    try {
      st.of = st.of || {};
      for (const l of O) if (!st.of[l]) st.of[l] = (await st.api('getPosterOfisial', l)).img;
      if (!box.isConnected) return;
      box.innerHTML = '<div class="grid">' + O.map(l => '<figure><img src="' + st.of[l] + '" alt="' + esc(lnOf(l)) + '" data-big="' + esc(st.of[l]) + '"><figcaption><span>' + esc(lnOf(l)) + '</span>' +
        (blocked() ? '' : '<span><button data-ofpdf="' + l + '">⬇ PDF</button></span>') + '</figcaption></figure>').join('') + '</div>';
      bindGallery(box);
      box.querySelectorAll('[data-ofpdf]').forEach(b => b.onclick = async () => {
        if (blocked()) return; const old = b.textContent; b.disabled = true; b.textContent = '…';
        try { const r = await st.api('getPosterOfisialPdf', b.dataset.ofpdf), bin = atob(r.data), u8 = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
          const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u8], { type: 'application/pdf' })); a.download = r.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
        } catch (e) { alert((e && e.message) || e); } finally { b.disabled = false; b.textContent = old; }
      });
    } catch (e) { if (box.isConnected) box.innerHTML = '<p class="msg">⚠ ' + esc((e && e.message) || e) + '</p>'; }
  }
  function blocked() { return typeof window.lmsmIsOC === 'function' && window.lmsmIsOC(); }
  function printImgs(srcs) {
    if (blocked() || !srcs.length) return; const w = window.open('', '_blank'); if (!w) return;
    w.document.write('<html><head><meta charset="utf-8"><title>Anunsiu Rezultadu LMSM ' + esc(st.year) + '</title><style>@page{size:A4;margin:8mm}body{margin:0}img{display:block;width:100%;max-height:277mm;object-fit:contain;page-break-after:always}img:last-child{page-break-after:auto}</style></head><body>' +
      srcs.map(s => '<img src="' + s + '">').join('') + '</body></html>');
    w.document.close(); setTimeout(() => { w.focus(); w.print(); }, 800);
  }
  function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('La konsege karrega ' + src)); document.head.appendChild(s); }); }
  async function pdf(srcs) {
    if (blocked() || !srcs.length) return;
    if (!window.jspdf) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
    const doc = new window.jspdf.jsPDF({ unit: 'mm', format: [216, 270], orientation: 'portrait' });
    for (let i = 0; i < srcs.length; i++) {
      if (i) doc.addPage([216, 270], 'portrait');
      const im = await img(srcs[i]), cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; cv.getContext('2d').drawImage(im, 0, 0);
      doc.addImage(cv.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 216, 270);
    }
    doc.save('Anunsiu_Rezultadu_LMSM_' + st.year + '.pdf');
  }

  function open(o) {
    o = o || {}; setLang(o.lang || 'tet');
    st = { api: o.api || null, year: String(o.year || Object.keys(FINAL).sort().pop()), tab: o.tab || (o.api ? 'gen' : 'fin'), years: null, d: null };
    shell(); tab(st.tab);
  }
  function openFinal(year, lang, api) { open({ year: year || Object.keys(FINAL).sort().pop(), lang, tab: 'fin', api }); }
  window.LMSM_PR = { open, openFinal, compute, render, FINAL };

  // ── integrasaun ──
  const curLang = () => { try { return (typeof LANG !== 'undefined' && LANG) || localStorage.getItem('lmsm_lang') || 'tet'; } catch (e) { return 'tet'; } };
  setInterval(() => {
    // aplikasaun (index.html): butaun iha tab 🏆 Poster (Admin / KO)
    const z = document.getElementById('psZip');
    if (z && !document.getElementById('psRez') && typeof window.api === 'function') {
      setLang(curLang()); const b = document.createElement('button'); b.id = 'psRez'; b.className = z.className; b.type = 'button'; b.textContent = t('title');
      b.onclick = () => open({ api: (fn, ...a) => window.api(fn, ...a), lang: curLang() }); z.after(b);
    }
    // Sentru Dadus (dadus.html): kartaun ⚡ Jera Automátiku
    const j = document.getElementById('prJera');
    if (j && !j.dataset.ok && window.LMSM_D) {
      j.dataset.ok = '1';
      j.querySelector('[data-pr="gen"]').onclick = () => open({ api: window.LMSM_D.api, lang: (document.getElementById('jLang') || {}).value || 'tet', year: (document.getElementById('jTinan') || {}).value });
      j.querySelector('[data-pr="fin"]').onclick = () => openFinal((document.getElementById('jTinan') || {}).value in FINAL ? document.getElementById('jTinan').value : undefined, (document.getElementById('jLang') || {}).value, window.LMSM_D.api);
    }
    // ekran login (públiku): link ba poster finál
    const box = document.getElementById('lmLinks');
    if (box && !box.querySelector('[data-prf]')) {
      setLang(curLang()); const d = box.querySelector('div'); if (!d) return;
      const a = document.createElement('a'); a.href = '#'; a.setAttribute('data-prf', '1'); a.style.gridColumn = '1 / -1'; a.textContent = t('pub') + ' ' + Object.keys(FINAL).sort().pop();
      a.onclick = e => { e.preventDefault(); openFinal(undefined, curLang()); }; d.appendChild(a);
    }
  }, 800);
})();
