/* ═════════ LMSM 2026 – Tambahan: tab "👥 Partisipante" (Admin) + Galeria LMSM 2025 ═════════
   • Tab foun ho tabela interativu (filtru, buka, sorta, gráfiku klik), atualiza rasik kada minutu 2
   • Download Excel/CSV no Relatóriu formal PDF ho watermark LMSM (tuir filtru)
   • Galeria foto LMSM 2025 (karrega husi Google Drive) iha ekran Rezultadu, Poster, Partisipante no ekran hahú júri
   Needs Relatoriu.gs (getListaPartisipante, getGaleria). Jury forms are not touched. */
(function(){
  if (typeof S === 'undefined' || typeof api !== 'function') return;
  const H = ['Munisípiu', 'Postu Administrativu', 'Nivel Eskola', 'Naran Eskola', 'Naran Kompletu', 'Seksu', 'Pozisaun', 'Klase', 'Títulu/Tópiku Atividade', 'Númeru Kontaktu', 'Email', 'Rezultadu Avaliasaun', 'Dixiplina'];
  const ORD = [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 9, 10, 11];   // orden koluna iha ekran / CSV / PDF (Dixiplina tuir Títulu)
  const FIL = [[0, 'Munisípiu'], [1, 'Postu Administrativu'], [2, 'Nivel Eskola'], [12, 'Dixiplina'], [3, 'Naran Eskola'], [6, 'Pozisaun'], [5, 'Seksu'], [7, 'Klase'], [11, 'Rezultadu']];
  const P = { rows: [], asof: '', f: {}, q: '', sort: [0, 1], uniq: false, loaded: 0, timer: null };
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const key = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const adm = () => S.boot && (S.boot.role === 'ADMIN' || S.boot.role === 'OC');
  const own = () => S.boot && S.boot.role === 'ADMIN';

  // ── data ──
  async function load(force) {
    if (!force && P.rows.length && Date.now() - P.loaded < 110000) return;
    if (P.pending) return P.pending;
    P.pending = api('getListaPartisipante');
    let r; try { r = await P.pending; } finally { P.pending = null; }
    P.rows = r.rows.map(x => x.map(v => v == null ? '' : String(v))); P.asof = r.asof; P.loaded = Date.now();
    // Dixiplina tuir tópiku (rezultadu avaliasaun)
    let ov = typeof OC !== 'undefined' && OC.rows && OC.rows.length ? OC.rows : null;
    if (!ov) { try { ov = await api('getOverview'); } catch (e) { ov = []; } }
    const dm = {}; (ov || []).forEach(p => { const t = key(p.title); dm[t + '|' + key(p.school)] = p.discipline; if (!dm[t]) dm[t] = p.discipline; });
    P.rows.forEach(x => { x[12] = dm[key(x[8]) + '|' + key(x[3])] || dm[key(x[8])] || ''; });
    try { if (window.lmsmPk) { await window.lmsmPk.load(true); mergePk(); } } catch (e) { console.warn('LMSM lista rejistu + kategoria', e); }
    const cnt = {}; P.rows.forEach(x => { const k = x[6] + '|' + key(x[4]); cnt[k] = (cnt[k] || 0) + 1; });
    P.rows.forEach(x => x.dup = cnt[x[6] + '|' + key(x[4])]);
  }
  /** Naran ne'ebé hadia + ema foun husi 🏆 Manán Na’in / 👩‍🏫 Manorin (atualiza fatin hotu) tama mós iha lista ne'e. */
  function mergePk() {
    const d = window.lmsmPk.data(); if (!d) return;
    const LVN2 = { EBC: 'Ensinu Báziku Siklu 3', ESGP: 'Ensinu Sekundáriu', UNI: 'Ensinu Superiór (Universidade)' };
    const pasa = (P.rows.find(x => /^pasa/i.test(x[11])) || [])[11] || 'Pasa ✅';
    [['manan', 'Kanorin'], ['manorin', 'Manorin']].forEach(([c, pos]) => (d.lists[c] || []).forEach(x => {
      if (x.blank) return;
      if (window.lmsmPk.isNew(x)) {
        const r = [x.mun || '', '', LVN2[x.lvl] || x.lvl || '', x.school || '', x.name, x.sex || '', pos, x.klase || '', (x.titles || []).join(' · '), x.kontaktu || '', x.email || '', pasa, x.disc || ''];
        r.nw = true; r.pk = { cat: c, x: x }; P.rows.push(r); return;
      }
      if (x.edited && x.orig) P.rows.forEach(r => { if (r[6] === pos && key(r[4]) === key(x.orig)) { r[4] = x.name; if (x.sex) r[5] = x.sex; r.ed = true; r.pk = { cat: c, x: x }; } });
    }));
  }
  function filtered() {
    const q = key(P.q); let out = P.rows.filter(x => FIL.every(([i]) => !P.f[i] || x[i] === P.f[i]) && (!q || key(x.join(' ')).indexOf(q) > -1));
    if (P.uniq) { const seen = {}; out = out.filter(x => { const k = x[6] + '|' + key(x[4]); if (seen[k]) return false; seen[k] = 1; return true; }); }
    const [c, d] = P.sort; return out.slice().sort((a, b) => d * String(a[c]).localeCompare(String(b[c]), 'pt', { numeric: true }) || String(a[4]).localeCompare(String(b[4])));
  }
  const uniqCount = (rows, pos) => new Set(rows.filter(x => !pos || x[6] === pos).map(x => x[6] + '|' + key(x[4]))).size;
  const label = () => FIL.filter(([i]) => P.f[i]).map(([i, l]) => l + ': ' + P.f[i]).concat(P.q ? ['Buka: ' + P.q] : []).join(' · ');

  // ── tab button ──
  function addTabBtn() {
    if (!adm()) return;
    document.querySelectorAll('#app .tabs').forEach(t => {
      if (!t.querySelector('[data-at]') || t.querySelector('[data-pt]')) return;
      const b = document.createElement('button'); b.className = 'btn ' + (S.view === 'part' ? '' : 'ghost'); b.setAttribute('data-pt', '1'); b.textContent = '👥 Partisipante';
      b.onclick = () => { render(); scrollTo(0, 0); }; t.appendChild(b);
    });
  }

  // ── view ──
  async function render(quiet) {
    S.view = 'part'; if (typeof hideBar === 'function') hideBar();
    const app = document.getElementById('app');
    if (P.rows.length) draw(quiet);   // data in memory → hatudu kedas, atualiza iha kotuk
    else {
      app.innerHTML = (typeof roleTabs === 'function' ? roleTabs('part') : '') + '<div class="card center"><div class="spin"></div>Karrega lista partisipante… (dala uluk de’it bele naruk uitoan)</div>';
      if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn();
      try { await (P.pending || load(true)); } catch (e) { if (S.view === 'part') app.insertAdjacentHTML('beforeend', '<div class="card hint">' + E(e.message || e) + '</div>'); return; }
      if (S.view !== 'part') return;
      draw(quiet);
    }
    clearInterval(P.timer);
  }
  async function refreshBg() {
    if (P.busy || document.getElementById('modal').innerHTML) return;
    P.busy = true;
    try { const before = JSON.stringify(P.rows); await load(true); if (S.view === 'part') { if (JSON.stringify(P.rows) !== before) draw(true); else stamp(); } } catch (e) { self.lmsmErr && lmsmErr(e, 'main-08:82'); }
    P.busy = false;
  }
  function stamp() { const s = document.getElementById('ptStamp'); if (s) s.textContent = 'Dadus to’o ' + P.asof; }
  function bars(rows, idx, top, cls) {
    const m = {}; rows.forEach(x => { const k = x[idx] || '—'; m[k] = m[k] || new Set(); m[k].add(x[6] + '|' + key(x[4])); });
    const arr = Object.keys(m).map(k => [k, m[k].size]).sort((a, b) => b[1] - a[1]).slice(0, top || 99), mx = Math.max(1, ...arr.map(a => a[1]));
    return arr.map(([k, n]) => `<div class="ptBar ${cls ? 'r-' + k.split(' ')[0] : ''} ${P.f[idx] === k ? 'on' : ''}" data-pf="${idx}" data-pv="${E(k)}" title="Klik atu filtra"><span>${E(k)}</span><div class="ptTr"><i style="width:${n / mx * 100}%"></i></div><span>${n}</span></div>`).join('');
  }
  function draw(quiet) {
    const y = scrollY, all = P.rows, list = filtered();
    const st = uniqCount(list, 'Kanorin'), tc = uniqCount(list, 'Manorin');
    const sex = g => new Set(list.filter(x => x[6] === 'Kanorin' && x[5].toLowerCase().indexOf(g) === 0).map(x => key(x[4]))).size;
    const fe = sex('feto'), ma = sex('mane');
    const schools = new Set(list.map(x => key(x[3]))).size, muns = new Set(list.map(x => x[0])).size, proj = new Set(list.map(x => key(x[8]) + key(x[3]))).size;
    const opts = (i) => [...new Set(all.map(x => x[i]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt', { numeric: true }));
    const app = document.getElementById('app');
    app.innerHTML = (typeof roleTabs === 'function' ? roleTabs('part') : '') + `
    <div class="card ptRes"><h3 style="margin:0 0 8px;font-size:16px;color:var(--brand)">🏆 Tuir rezultadu <span class="muted" style="font-weight:500;font-size:13px">· partisipante úniku · klik atu filtra</span></h3>${bars(list, 11, 0, true)}</div>
    <div class="card top"><h1>👥 Lista Partisipante LMSM 2026</h1>
      <p class="muted" style="margin:0" id="ptStamp"></p>
      <div class="ptKpi">
        <div><b>${st + tc}</b>Partisipante úniku</div><div class="g"><b>${st}</b>Kanorin</div><div class="g"><b>${tc}</b>Manorin</div>
        <div class="g"><b>${fe}</b>Kanorin feto</div><div class="g"><b>${ma}</b>Kanorin mane</div>
        <div class="g"><b>${proj}</b>Projetu</div><div class="g"><b>${schools}</b>Eskola / instituisaun</div><div class="g"><b>${muns}</b>Munisípiu</div>
      </div>
      <p class="muted" style="margin:10px 0 0">Ema ne’ebé iha tópiku liu ida konta ona <b>dala ida de’it</b> iha númeru ida leten (iha tabela, sira-nia naran iha marka <span class="dup">×2</span>).</p>
    </div>
    <div class="ptGrid">
      <div class="card" style="margin:0"><h3>📍 Tuir munisípiu</h3>${bars(list, 0, 12)}</div>
      <div class="card" style="margin:0"><h3>🏫 Tuir nivel eskola</h3>${bars(list, 2)}</div>
      <div class="card" style="margin:0"><h3>⚥ Kanorin tuir seksu</h3>
        <div class="ptSex"><div data-pf="5" data-pv="Feto" style="flex:${fe || 1};background:linear-gradient(180deg,#e0b84a,#b8921e)">Feto ${fe}</div><div data-pf="5" data-pv="Mane" style="flex:${ma || 1};background:linear-gradient(180deg,#2a8f83,#0b5d55)">Mane ${ma}</div></div>
        <h3 style="margin-top:16px">🎓 Tuir pozisaun</h3>${bars(list, 6)}</div>
    </div>
    <div class="card" style="margin-top:14px">
      <div class="filters">
        <div><label for="ptQ">🔎 Buka (naran, eskola, títulu, kontaktu…)</label><input id="ptQ" type="text" value="${E(P.q)}" placeholder="Buka…"></div>
        ${FIL.map(([i, l]) => `<div><label>${l}</label><select data-fs="${i}" class="${P.f[i] ? 'filled' : ''}"><option value="">Hotu</option>${opts(i).map(o => `<option ${P.f[i] === o ? 'selected' : ''}>${E(o)}</option>`).join('')}</select></div>`).join('')}
      </div>
      <div class="ptTools">
        <label style="display:flex;gap:8px;align-items:center;font-weight:600;font-size:14px"><input type="checkbox" id="ptU" ${P.uniq ? 'checked' : ''} style="width:20px;height:20px"> Hatudu ema ida dala ida de’it</label>
        <button class="btn ghost sm" id="ptClr">✕ Hamoos filtru</button>
        ${own() ? `<button class="btn sm" id="ptCsv">⬇ Excel / CSV</button>
        <button class="btn sm" id="ptPdf">📄 Relatóriu formál (PDF ho watermark)</button>` : '<span class="muted">👁 Haree de\'it – download / imprime la permite</span>'}
        ${own() ? '<button class="btn sm" id="ptAddK">➕ Aumenta kanorin</button><button class="btn sm" id="ptAddM">➕ Aumenta manorin</button>' : ''}
        <button class="btn ghost sm" id="ptRef">↻ Atualiza agora</button>
        ${S.boot.resultsUrl ? `<a class="btn ghost sm" href="${E(S.boot.resultsUrl)}" target="_blank" rel="noopener">📄 Google Sheet (tab Lista Partisipante)</a>` : ''}
      </div>
      <p class="muted" style="margin:10px 0 0"><b>${list.length}</b> liña husi ${all.length}${label() ? ' · ' + E(label()) : ''} · klik iha títulu koluna atu sorta${own() ? ' · klik ✏️ atu hadia' : ''} · <span class="lmLeg lmNew">➕ foun</span> <span class="lmLeg lmEd">✏️ hadi’a ona</span></p>
      <div class="ptWrap"><table class="pt"><thead><tr>${own() ? '<th class="lmNoPrint">Hadi’a</th>' : ''}<th>No</th>${ORD.map(i => `<th data-so="${i}">${E(H[i])}${P.sort[0] === i ? (P.sort[1] > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr></thead>
      <tbody>${list.map((x, n) => `<tr class="${x.nw ? 'lmNew' : x.ed ? 'lmEd' : ''}">${own() ? `<td class="lmNoPrint"><button class="btn ghost sm" data-rh="${n}" title="Hadi’a">✏️</button></td>` : ''}<td>${n + 1}</td>${ORD.map(i => [x[i] == null ? '' : x[i], i]).map(([v, i]) => `<td>${i === 6 ? `<span class="pc ${v === 'Manorin' ? 'm' : 'k'}">${E(v)}</span>`
        : i === 11 ? `<span class="pc ${E(v.split(' ')[0])}">${E(v)}</span>` : i === 4 ? `<b>${E(v)}</b>${x.dup > 1 ? `<span class="dup" title="Tama projetu ${x.dup}">×${x.dup}</span>` : ''}` : E(v)}</td>`).join('')}</tr>`).join('')
        || `<tr><td colspan="15" class="muted" style="text-align:center;padding:20px">Laiha dadus ba filtru ne’e.</td></tr>`}</tbody></table></div>
    </div>`;
    stamp();
    if (typeof bindAdminTabs === 'function') bindAdminTabs();
    addTabBtn();
    if (quiet) scrollTo(0, y);
    const set = (i, v) => { P.f[i] = P.f[i] === v ? '' : v; draw(true); };
    app.querySelectorAll('[data-pf]').forEach(el => el.onclick = () => set(el.dataset.pf, el.dataset.pv));
    app.querySelectorAll('[data-fs]').forEach(el => el.onchange = () => { P.f[el.dataset.fs] = el.value; draw(true); });
    app.querySelectorAll('[data-so]').forEach(el => el.onclick = () => { const c = Number(el.dataset.so); P.sort = [c, P.sort[0] === c ? -P.sort[1] : 1]; draw(true); });
    const qi = document.getElementById('ptQ'); qi.oninput = e => { P.q = e.target.value; const pos = e.target.selectionStart; clearTimeout(P.qt); P.qt = setTimeout(() => { draw(true); const n = document.getElementById('ptQ'); n.focus(); n.setSelectionRange(pos, pos); }, 250); };
    document.getElementById('ptU').onchange = e => { P.uniq = e.target.checked; draw(true); };
    document.getElementById('ptClr').onclick = () => { P.f = {}; P.q = ''; P.uniq = false; draw(true); };
    document.getElementById('ptRef').onclick = async e => { e.target.disabled = true; try { await load(true); } catch (x) { self.lmsmErr && lmsmErr(x, 'main-08:148'); } draw(true); };
    if (own()) document.getElementById('ptCsv').onclick = () => {
      const rows = [['No'].concat(ORD.map(i => H[i]))].concat(filtered().map((x, n) => [n + 1].concat(ORD.map(i => x[i]))));
      const txt = '﻿' + rows.map(r => r.map(v => { v = String(v == null ? '' : v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(',')).join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv;charset=utf-8' })); a.download = 'Lista Partisipante LMSM 2026.csv'; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 500);
    };
    if (own()) document.getElementById('ptPdf').onclick = e => pdf(e.target);
    if (own()) {
      const after = () => { load(true).then(() => { if (S.view === 'part') draw(true); }).catch(e => { self.lmsmErr && lmsmErr(e, 'main-08:156'); }); };
      const add = c => { if (!window.lmsmPk) { if (typeof toast === 'function') toast('⚠️ Presiza bloku lista kategoria'); return; } window.lmsmPk.open(c, null, after); };
      document.getElementById('ptAddK').onclick = () => add('manan');
      document.getElementById('ptAddM').onclick = () => add('manorin');
      app.querySelectorAll('[data-rh]').forEach(b => b.onclick = async () => {
        const x = list[Number(b.dataset.rh)]; if (!x || !window.lmsmPk) return;
        b.disabled = true;
        try {
          await window.lmsmPk.load();
          const hit = x.pk || window.lmsmPk.find([x[6] === 'Manorin' ? 'manorin' : 'manan'], x[4], x[3]);
          if (hit) window.lmsmPk.open(hit.cat, hit.x, after);
          else if (typeof toast === 'function') toast('ℹ️ ' + x[4] + ' la iha lista 🏆 Manán Na’in / 👩‍🏫 Manorin (tópiku la pasa) – hadi’a iha Formuláriu Rejistrasaun.');
        } finally { b.disabled = false; }
      });
    }
  }

  // ── relatóriu formal PDF (jsPDF + autotable), watermark LMSM iha pájina hotu ──
  const lib = u => typeof loadScript === 'function' ? loadScript(u) : new Promise((res, rej) => { const s = document.createElement('script'); s.src = u; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  const toData = (img, alpha) => { if (!img) return null; const c = document.createElement('canvas'); c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
    const x = c.getContext('2d'); if (alpha != null) x.globalAlpha = alpha; x.drawImage(img, 0, 0); return { url: c.toDataURL('image/png'), w: c.width, h: c.height }; };
  async function pdf(btn) {
    const old = btn.textContent; btn.disabled = true; btn.textContent = 'Kria PDF…';
    try {
      if (!window.jspdf) await lib('vendor/jspdf@2.5.1/jspdf.umd.min.js');
      if (!window.jspdf.jsPDF.API.autoTable) await lib('vendor/jspdf-autotable@3.8.2/jspdf.plugin.autotable.min.js');
      let banner = null, wm = null;
      if (typeof posterImages === 'function') { try { const im = await posterImages(); banner = toData(im.banner); wm = toData(im.wm, 0.10); } catch (x) { self.lmsmErr && lmsmErr(x, 'main-08:184'); } }
      const list = filtered(), st = uniqCount(list, 'Kanorin'), tc = uniqCount(list, 'Manorin');
      const doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' }), W = 297, Hh = 210;
      const head = () => {
        if (wm) { const s = Math.min(150 / wm.w, 150 / wm.h); doc.addImage(wm.url, 'PNG', (W - wm.w * s) / 2, (Hh - wm.h * s) / 2 + 8, wm.w * s, wm.h * s, 'lmsmWm', 'FAST'); }
        if (banner) { const s = Math.min(150 / banner.w, 16 / banner.h); doc.addImage(banner.url, 'PNG', (W - banner.w * s) / 2, 6, banner.w * s, banner.h * s, 'lmsmBanner', 'FAST'); }
        doc.setDrawColor(85, 107, 47); doc.setLineWidth(0.6); doc.line(10, 25, W - 10, 25);
      };
      head();
      doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(43, 54, 18); doc.text('LISTA PARTISIPANTE LMSM 2026', W / 2, 33, { align: 'center' });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(90, 99, 80);
      doc.text('Komisaun Nasionál Timor-Leste ba UNESCO · Komemorasaun Loron Mundiál Siénsia no Matemátika (LMSM) – Lautém 2026', W / 2, 38.5, { align: 'center' });
      doc.text('Dadus to’o ' + P.asof + (label() ? ' · Filtru: ' + label() : ' · Lista kompletu'), W / 2, 43, { align: 'center' });
      doc.setFont('helvetica', 'bold'); doc.setTextColor(11, 93, 85);
      doc.text(`Liña: ${list.length}   ·   Partisipante úniku: ${st + tc}   (kanorin ${st} · manorin ${tc})   ·   ema ne'ebé tama projetu liu ida konta dala ida de'it`, W / 2, 48.5, { align: 'center' });
      doc.autoTable({
        startY: 52, margin: { top: 30, left: 12.5, right: 12.5, bottom: 16 }, theme: 'grid',
        head: [['No'].concat(ORD.map(i => H[i].replace('Títulu/Tópiku Atividade', 'Títulu / Tópiku').replace('Rezultadu Avaliasaun', 'Rezultadu')))],
        body: list.map((x, n) => [n + 1].concat(ORD.map(i => x[i] == null ? '' : x[i]))),
        styles: { fontSize: 6.6, cellPadding: 1.2, overflow: 'linebreak', valign: 'top', textColor: [23, 32, 30], lineColor: [210, 222, 218], lineWidth: 0.15, fillColor: false },
        headStyles: { fillColor: [11, 93, 85], textColor: 255, fontStyle: 'bold', fontSize: 7 },
        alternateRowStyles: { fillColor: false },
        columnStyles: { 0: { cellWidth: 7 }, 1: { cellWidth: 15 }, 2: { cellWidth: 18 }, 3: { cellWidth: 18 }, 4: { cellWidth: 28 }, 5: { cellWidth: 30, fontStyle: 'bold' }, 6: { cellWidth: 10 },
          7: { cellWidth: 13 }, 8: { cellWidth: 13 }, 9: { cellWidth: 40 }, 10: { cellWidth: 17 }, 11: { cellWidth: 17 }, 12: { cellWidth: 30 }, 13: { cellWidth: 16 } },
        didParseCell: d => { if (d.section === 'body' && d.column.index === 13) { const v = String(d.cell.raw); d.cell.styles.fontStyle = 'bold';
          d.cell.styles.textColor = v === 'Pasa' ? [31, 122, 61] : v === 'La pasa' ? [179, 38, 30] : [138, 106, 0]; } },
        didDrawPage: d => { if (d.pageNumber > 1) head();
          doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(90, 99, 80);
          doc.text('Lista Partisipante LMSM 2026 · Komisaun Nasionál Timor-Leste ba UNESCO', 10, Hh - 6);
          doc.text('Pájina ' + d.pageNumber, W - 10, Hh - 6, { align: 'right' }); }
      });
      doc.save('Relatoriu Lista Partisipante LMSM 2026.pdf');
    } catch (e) { if (typeof toast === 'function') toast('PDF la konsege: ' + (e.message || e)); }
    btn.disabled = false; btn.textContent = old;
  }

  // ── galeria ──
  let G = null, gi = 0, gt = null, gLoading = false, GN = null;
  function galNode() {
    if (GN) return GN;
    const d = document.createElement('details'); d.className = 'card galCard'; d.id = 'galCard';
    d.innerHTML = '<summary style="cursor:pointer;font-weight:700">📸 Momentu LMSM 2025 <span class="muted" style="font-weight:500" id="galSub">· klik atu haree foto</span></summary><div id="galBody"></div>';
    d.addEventListener('toggle', () => { try { sessionStorage.setItem('lmsmGal', d.open ? '1' : '0'); } catch (e) { self.lmsmErr && lmsmErr(e, 'main-08:226'); } if (d.open) fill(); });
    GN = d; return d;
  }
  async function fill() {
    const d = galNode();
    if (G) return; if (gLoading) return; gLoading = true;
    d.querySelector('#galBody').innerHTML = '<div class="center" style="padding:20px"><div class="spin"></div></div>';
    try { G = await api('getGaleria'); } catch (e) { G = { items: [] }; }
    gLoading = false;
    if (!G.items || !G.items.length) { d.querySelector('#galBody').innerHTML = '<p class="muted">Laiha foto.</p>'; return; }
    d.querySelector('#galSub').textContent = '· foto ' + G.items.length;
    d.querySelector('#galBody').innerHTML = `<div class="galBox">${G.items.map((x, i) => `<img src="${x.src}" alt="${E(x.cap)}" class="${i === gi ? 'on' : ''}" loading="lazy">`).join('')}
        <div class="galCap" id="galCap">${E(G.items[gi].cap)}</div><button class="galNav l" id="galL" aria-label="Uluk">‹</button><button class="galNav r" id="galR" aria-label="Tuirmai">›</button></div>
      <div class="galDots">${G.items.map((x, i) => `<i data-gi="${i}" class="${i === gi ? 'on' : ''}"></i>`).join('')}</div>`;
    const go = n => { gi = (n + G.items.length) % G.items.length; d.querySelectorAll('.galBox img').forEach((im, i) => im.classList.toggle('on', i === gi));
      d.querySelectorAll('.galDots i').forEach((x, i) => x.classList.toggle('on', i === gi)); d.querySelector('#galCap').textContent = G.items[gi].cap; };
    d.querySelector('#galL').onclick = e => { e.preventDefault(); go(gi - 1); };
    d.querySelector('#galR').onclick = e => { e.preventDefault(); go(gi + 1); };
    d.querySelectorAll('[data-gi]').forEach(x => x.onclick = () => go(Number(x.dataset.gi)));
    clearInterval(gt); gt = setInterval(() => { if (d.isConnected && d.open && !document.hidden) go(gi + 1); }, 4500);
  }
  function gallery() {
    const ok = ['oc', 'poster', 'start'].indexOf(S.view) > -1;
    if (!S.token || !ok) return;
    const anchor = S.view === 'start' ? document.querySelector('#app') : document.querySelector('#app .card.top');
    if (!anchor) return;
    const d = galNode();
    if (d.isConnected && d.parentNode === (S.view === 'start' ? anchor : anchor.parentNode)) return;
    if (S.view === 'start') anchor.appendChild(d); else anchor.after(d);
    if (!d.dataset.init) { d.dataset.init = '1'; if (sessionStorageGet()) { d.open = true; setTimeout(fill, 1500); } }
  }
  function sessionStorageGet() { try { return sessionStorage.getItem('lmsmGal') === '1'; } catch (e) { return false; } }

  function run() { try { addTabBtn(); gallery(); if (adm() && !P.rows.length && !P.pref && S.token) { P.pref = true; setTimeout(() => { load(true).catch(() => { P.pref = false; }); }, 5000); } } catch (e) { console.warn('LMSM part', e); } }
  const app = document.getElementById('app');
  if (app) new MutationObserver(run).observe(app, { childList: true });
  run();
})();
