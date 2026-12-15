/* LMSM – Aprezentasaun EKRAN TOMAK iha aplikasaun (la presiza PowerPoint).
   ← → / Espasu / klik / swipe atu muda slide · F = ekran tomak · Esc = sai. Dadus no análize husi Sentru Dadus. */
(function () {
  'use strict';
  const D = window.LMSM_D; if (!D) return;
  const { S, api, esc, fmt } = D;
  const PAL = D.PALETTE || ['#0b5d55', '#808000', '#c99a2e', '#0a5ea8', '#b3261e', '#6b4fa0', '#2f8f6b', '#d07a2a'];
  let st = null;

  async function build(t, lang) {
    const L = (tet, en) => lang === 'en' ? en : tet, AN = window.LMSM_A, W = v => AN.tr(v, lang);
    const d = await D.loadDash(t), ist = d.istoria.find(r => String(r.tinan) === String(d.tinan)) || {};
    const [P, A] = (await Promise.all([api('dadusLista', 'Projetu', { tinan: d.tinan }), api('dadusLista', 'Partisipante', { tinan: d.tinan })])).map(r => r.rows || []);
    const R = AN.analyze({ P, A, E: d.istoria, t: String(d.tinan), lang }), K = R.kpi;
    const cnt = (rows, fn) => rows.reduce((m, x) => { const k = W(fn(x)); if (k) m[k] = (m[k] || 0) + 1; return m; }, {});
    const srt = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
    let photos = [];
    try { const al = ((await api('galAlbums')).albums || []).filter(a => String(a.name).indexOf(String(d.tinan)) > -1 && a.n);
      for (const a of al) { if (photos.length >= 6) break; const r = await api('galFotos', a.id, 0); r.items.slice(0, 6 - photos.length).forEach(i => photos.push(i)); } } catch (e) { self.lmsmErr && lmsmErr(e, 'aprezenta:19'); }
    const ord = { "MANÁN-NA'IN": 0, 'TOP 10': 1, 'PASA': 2 };
    const Wn = P.filter(p => p.rezultadu in ord).sort((a, b) => ord[a.rezultadu] - ord[b.rezultadu] || String(a.titulu).localeCompare(String(b.titulu)));
    const H = d.istoria.filter(r => r.projetu || r.partisipante);
    const S2 = [];
    S2.push({ k: 'title', html: `<div class="ap-logos l"><img alt="Ministériu Edukasaun" src="img/moe.png"><img alt="KNTLU" src="img/tlncu.png"></div><img alt="LMSM" class="ap-lmsm" src="img/lmsm.png">
      <div class="ap-hero"><h1>LMSM ${esc(d.tinan)}</h1><h2>${L('Selebrasaun Loron Mundiál Siénsia no Matemátika', 'Celebration of World Science and Mathematics Day')}</h2>
      <p class="ap-tema">${L('Tema UNESCO', 'UNESCO theme')}: “${esc(ist.tema || '')}”</p><p class="ap-fatin">📍 ${esc([ist.fatin, ist.munisipiu].filter(Boolean).join(', '))}</p></div>
      <div class="ap-foot"><span>${L('Komisaun Nasionál Timor-Leste ba UNESCO – Divizaun Siénsia (SESIM) · ho Ministériu Edukasaun', 'Timor-Leste National Commission for UNESCO – Science Division (SESIM) · with the Ministry of Education')}</span>
      <span class="ap-don">${L('Ho apoiu husi', 'Supported by')} <img alt="Santos" src="img/santos.png" onerror="this.replaceWith('SANTOS')"><img alt="Bayu-Undan" src="img/bayu-undan.png" onerror="this.replaceWith('Bayu-Undan')"></span></div>` });
    const kp = [[L('Projetu rejistu', 'Registered projects'), K.projetu, '🔬'], [L('Avalia husi juri', 'Evaluated'), K.avalia, '⚖️'], [L('Projetu pasa', 'Passed'), K.pasa, '🏅'], [L('Partisipante', 'Participants'), K.partisipante, '👥'], [L('Eskola', 'Schools'), K.eskola, '🏫'], [L('Munisípiu', 'Municipalities'), K.munisipiu + ' / 14', '📍']];
    S2.push({ k: 'kpi', title: L('Rezumu LMSM ', 'LMSM summary ') + d.tinan, html: `<div class="ap-kpis">${kp.map(x => `<div class="ap-kpi"><i>${x[2]}</i><b data-n="${typeof x[1] === 'number' ? x[1] : ''}">${typeof x[1] === 'number' ? fmt(x[1]) : esc(x[1])}</b><span>${esc(x[0])}</span></div>`).join('')}</div><p class="ap-concl">${esc(R.conclusion)}</p>` });
    S2.push({ k: 'ch', title: L('Rezultadu no dixiplina', 'Results and disciplines'), charts: [{ type: 'pie', title: L('Projetu tuir rezultadu', 'Projects by result'), data: (c => AN.RZ_ORD.filter(k => c[k]).map(k => [W(k), c[k]]))(cnt(P, p => AN.rzK(p))) }, { type: 'hbar', title: L('Projetu tuir dixiplina', 'Projects by discipline'), data: srt(cnt(P, p => AN.dixN(p.dixiplina))) }], note: R.notes.rez + ' ' + (R.notes.dix || '') });
    S2.push({ k: 'ch', title: L('Partisipante', 'Participants'), charts: [{ type: 'bar', title: L('Tuir kategoria', 'By category'), data: srt(cnt(A, a => a.kategoria || '–')) }, { type: 'bar', title: L('Partisipante tuir seksu', 'Participants by sex'), data: srt(cnt(A.filter(a => (a.kategoria === 'Kanorin' || a.kategoria === 'Manorin') && a.seksu), a => W(a.kategoria) + ' – ' + W(a.seksu))) }], note: R.notes.sex });
    S2.push({ k: 'ch', title: L('Munisípiu no tendénsia', 'Municipalities and trends'), charts: [{ type: 'hbar', title: L('Projetu tuir munisípiu', 'Projects by municipality'), data: srt(cnt(P, p => AN.munN(p.munisipiu))) },
      { type: 'group', title: L('LMSM kada tinan', 'LMSM per year'), labels: H.map(r => String(r.tinan)), series: [{ name: L('Projetu', 'Projects'), values: H.map(r => r.projetu), color: PAL[0] }, { name: L('Partisipante', 'Participants'), values: H.map(r => r.partisipante), color: PAL[2] }] }], note: R.notes.mun });
    for (let i = 0; i < Wn.length; i += 8) S2.push({ k: 'tbl', title: L("Projetu ne'ebé pasa", 'Projects that passed') + (Wn.length > 8 ? ` (${i / 8 + 1}/${Math.ceil(Wn.length / 8)})` : ''),
      html: `<table class="ap-tbl"><tr><th>#</th><th>${L('Títulu projetu', 'Project title')}</th><th>${L('Eskola', 'School')}</th><th>${L('Rezultadu', 'Result')}</th></tr>${Wn.slice(i, i + 8).map((p, k) => `<tr class="${p.rezultadu === 'PASA' ? '' : 'aptop'}"><td>${i + k + 1}</td><td>${esc(p.titulu)}</td><td>${esc(p.eskola)}</td><td><b>${esc(W(p.rezultadu))}</b></td></tr>`).join('')}</table>` });
    if (photos.length) S2.push({ k: 'foto', title: L('Dokumentasaun', 'Documentation'), html: `<div class="ap-fotos">${photos.map(f => `<img alt="" data-id="${esc(f.id)}" src="${esc(f.thumb || '')}">`).join('')}</div>` });
    S2.push({ k: 'ana', title: L('Análize no rekomendasaun', 'Analysis and recommendations'), html: `<div class="ap-ana"><ul>${R.findings.slice(0, 5).map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="ap-rec"><h3>💡 ${L('Rekomendasaun', 'Recommendations')}</h3><ul>${R.recs.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>` });
    S2.push({ k: 'end', html: `<div class="ap-hero c"><h1>${L('Obrigadu barak!', 'Thank you!')}</h1><h2>${L('Ba eskola, manorin, kanorin, juri, Komisaun Organizadora no parseiru sira hotu', 'To all schools, teachers, students, jury, the Organizing Committee and partners')}</h2></div>
      <div class="ap-partners"><img alt="Ministériu Edukasaun" src="img/moe.png"><img alt="KNTLU" src="img/tlncu.png"><img alt="Santos" src="img/santos.png" onerror="this.remove()"><img alt="Bayu-Undan" src="img/bayu-undan.png" onerror="this.remove()"></div><img alt="LMSM" class="ap-lmsm" src="img/lmsm.png">` });
    return { slides: S2, photos };
  }

  function chartOn(cv, c) {
    const lbl = { id: 'apL', afterDatasetsDraw(ch) { const x = ch.ctx; x.save(); x.textBaseline = 'middle';
      ch.data.datasets.forEach((ds, di) => ch.getDatasetMeta(di).data.forEach((el, i) => { const v = Number(ds.data[i]) || 0; if (!v) return;
        if (c.type === 'pie') { const tot = ds.data.reduce((a, b) => a + b, 0), pc = 100 * v / tot; if (pc < 4) return; const p = el.tooltipPosition(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '700 22px system-ui'; x.fillText(fmt(v), p.x, p.y - 12); x.font = '600 17px system-ui'; x.fillText(pc.toFixed(0) + '%', p.x, p.y + 12); }
        else if (c.type === 'hbar') { x.fillStyle = '#1d2b28'; x.font = '700 18px system-ui'; x.textAlign = 'left'; x.fillText(fmt(v), el.x + 8, el.y); }
        else { x.fillStyle = '#1d2b28'; x.font = '700 17px system-ui'; x.textAlign = 'center'; x.fillText(fmt(v), el.x, el.y - 12); } })); x.restore(); } };
    const labels = c.labels || c.data.map(e => e[0]);
    const sets = c.series ? c.series.map(s => ({ label: s.name, data: s.values, backgroundColor: s.color, borderRadius: 6 })) : [{ data: c.data.map(e => e[1]), backgroundColor: labels.map((_, i) => PAL[i % PAL.length]), borderColor: '#fff', borderWidth: c.type === 'pie' ? 3 : 0, borderRadius: c.type === 'pie' ? 0 : 6 }];
    return new Chart(cv, { type: c.type === 'pie' ? 'doughnut' : 'bar', plugins: [lbl], data: { labels, datasets: sets },
      options: { responsive: true, maintainAspectRatio: false, animation: { duration: 900 }, indexAxis: c.type === 'hbar' ? 'y' : 'x', cutout: c.type === 'pie' ? '50%' : undefined,
        layout: { padding: c.type === 'hbar' ? { right: 50 } : c.type === 'pie' ? 10 : { top: 30 } },
        plugins: { legend: { display: c.type === 'pie' || !!c.series, position: c.type === 'pie' ? 'right' : 'bottom', labels: { font: { size: 17 }, color: '#1d2b28', padding: 14 } } },
        scales: c.type === 'pie' ? {} : { x: { ticks: { font: { size: 15 }, color: '#2b3a36', autoSkip: false }, grid: { color: '#eef2f0' }, beginAtZero: true }, y: { ticks: { font: { size: 15 }, color: '#2b3a36', autoSkip: false }, grid: { display: c.type !== 'hbar', color: '#eef2f0' }, beginAtZero: true } } } });
  }

  function render() {
    const s = st.slides[st.i], box = st.el.querySelector('.ap-slide');
    (st.charts || []).forEach(c => c.destroy()); st.charts = [];
    box.className = 'ap-slide k-' + s.k;
    box.innerHTML = (s.title ? `<div class="ap-hd"><div class="ap-logos"><img alt="Ministériu Edukasaun" src="img/moe.png"><img alt="KNTLU" src="img/tlncu.png"></div><h2>${esc(s.title)}</h2><img alt="LMSM" class="ap-lmsm sm" src="img/lmsm.png"></div>` : '') +
      (s.charts ? `<div class="ap-charts">${s.charts.map((c, i) => `<div class="ap-ch"><h3>${esc(c.title)}</h3><div class="ap-cw"><canvas id="apc${i}"></canvas></div></div>`).join('')}</div>${s.note ? `<p class="ap-note">📝 ${esc(s.note)}</p>` : ''}` : (s.html || ''));
    if (s.charts) s.charts.forEach((c, i) => st.charts.push(chartOn(box.querySelector('#apc' + i), c)));
    box.querySelectorAll('.ap-kpi b[data-n]').forEach(b => { const to = Number(b.dataset.n); if (!to) return; const t0 = performance.now();
      (function f(n) { const p = Math.min(1, (n - t0) / 900); b.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(f); })(t0); });
    box.querySelectorAll('.ap-fotos img[data-id]').forEach(im => api('galFoto', im.dataset.id, 1280).then(r => { if (r && r.src) im.src = r.src; }).catch(e => { self.lmsmErr && lmsmErr(e, 'aprezenta:68'); }));
    st.el.querySelector('.ap-n').textContent = (st.i + 1) + ' / ' + st.slides.length;
    st.el.querySelector('.ap-prog i').style.width = (100 * (st.i + 1) / st.slides.length) + '%';
    fit();
  }
  function fit() { if (!st) return; const box = st.el.querySelector('.ap-stage'), k = Math.min(window.innerWidth / 1280, (window.innerHeight - 4) / 720); box.style.transform = `translate(-50%,-50%) scale(${k})`; }
  function go(n) { if (!st) return; st.i = Math.max(0, Math.min(st.slides.length - 1, n)); render(); }
  function key(e) { if (!st) return; if (['ArrowRight', 'PageDown', ' ', 'Enter'].indexOf(e.key) > -1) { e.preventDefault(); go(st.i + 1); } else if (['ArrowLeft', 'PageUp', 'Backspace'].indexOf(e.key) > -1) { e.preventDefault(); go(st.i - 1); }
    else if (e.key === 'Home') go(0); else if (e.key === 'End') go(st.slides.length - 1); else if (e.key === 'Escape') close(); else if (e.key === 'f' || e.key === 'F') fs(); }
  function fs() { const el = st && st.el; if (!el) return; if (!document.fullscreenElement) (el.requestFullscreen || el.webkitRequestFullscreen || function () { }).call(el); else (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
  function close() { if (!st) return; (st.charts || []).forEach(c => c.destroy()); if (document.fullscreenElement) document.exitFullscreen().catch(e => { self.lmsmErr && lmsmErr(e, 'aprezenta:78'); }); st.el.remove(); document.removeEventListener('keydown', key); window.removeEventListener('resize', fit); st = null; document.body.style.overflow = ''; }

  async function open(t, lang) {
    const data = await build(t, lang === 'en' ? 'en' : 'tet');
    const el = document.createElement('div'); el.className = 'ap-wrap';
    el.innerHTML = `<div class="ap-stage"><div class="ap-slide"></div></div><div class="ap-prog"><i></i></div>
      <div class="ap-ctl"><button class="ap-prev" title="←" aria-label="Slide anterior">◀</button><span class="ap-n"></span><button class="ap-next" title="→" aria-label="Slide tuir mai">▶</button><button class="ap-fs" title="F" aria-label="Ekrán tomak">⛶</button><button class="ap-x" title="Esc" aria-label="Taka">✖</button></div>`;
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    st = { el, slides: data.slides, i: 0, charts: [] };
    el.querySelector('.ap-prev').onclick = e => { e.stopPropagation(); go(st.i - 1); }; el.querySelector('.ap-next').onclick = e => { e.stopPropagation(); go(st.i + 1); };
    el.querySelector('.ap-fs').onclick = e => { e.stopPropagation(); fs(); }; el.querySelector('.ap-x').onclick = e => { e.stopPropagation(); close(); };
    el.querySelector('.ap-stage').onclick = e => { if (e.target.closest('a,button') || Date.now() - (st.sw || 0) < 500) return; go(e.clientX > window.innerWidth / 2 ? st.i + 1 : st.i - 1); };
    let sx = null; el.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { st.sw = Date.now(); go(st.i + (dx < 0 ? 1 : -1)); } sx = null; });
    document.addEventListener('keydown', key); window.addEventListener('resize', fit);
    render(); fs();
  }
  window.LMSM_AP = { open, close };
})();
