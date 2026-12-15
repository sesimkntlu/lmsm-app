/* ═════════ LMSM – Tambahan: tab "🧭 Field Visit" (Admin + Komisaun) ═════════
   Grupu Field Visit (Lene Cece · Ili Kere-Kere · Lene Hara): kanorin + manorin husi tópiku PASA fahe automátiku;
   OC, Staff TLNCU no Voluntáriu: Admin aumenta / hadia / hamoos iha aplikasaun. Lista kompletu kada grupu, CSV no imprime.
   Download lista Word / PDF (grupu hotu ka kada grupu). Tab "📋 Prezensa": lista prezensa 3–5 Dez (Manán-na'in, OC, Staff TLNCU) + Field Visit (Partida / Fila). Needs FieldVisit.gs (getFieldVisit, fvSaveStaff, adminFieldVisit, exportFieldVisit) + Cetak.gs. Júri la haree tab ne'e. Paste right BEFORE </body>. */
(function () {
  if (typeof S === 'undefined' || typeof api !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const key = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const staff = () => S.token && S.boot && (S.boot.role === 'ADMIN' || S.boot.role === 'OC');
  const adm = () => S.boot && S.boot.role === 'ADMIN';
  const COL = ['#0B5D55', '#8A5A00', '#2E5E8C'], LV = { EBC: 'EBC', ESGP: 'ESGP', UNI: 'Universidade' };
  const ECATS = ['Kanorin', 'Manorin', 'OC', 'Staff TLNCU', 'Voluntáriu'];
  const F = { d: null, at: 0, g: '', cat: '', q: '', ed: null, edOpen: false, lista: null, sx: {} };
  /** Lista hanesan tab 👥 Partisipante (kanorin + manorin ho rezultadu). */
  async function lista() {
    try { const r = await api('getListaPartisipante'); F.lista = r && r.rows ? { head: r.head, rows: r.rows } : null; } catch (e) { F.lista = null; }
    return F.lista;
  }

  function addTabBtn() {
    if (!staff()) return;
    document.querySelectorAll('#app .tabs').forEach(t => {
      if (!t.querySelector('[data-at]') || t.querySelector('[data-fv]')) return;
      const b = document.createElement('button'); b.className = 'btn ' + (S.view === 'fv' ? '' : 'ghost'); b.setAttribute('data-fv', '1'); b.textContent = '🧭 Field Visit';
      b.onclick = () => { render(); scrollTo(0, 0); };
      t.appendChild(b);
    });
  }
  const shell = inner => { const app = document.getElementById('app'); app.innerHTML = (typeof roleTabs === 'function' ? roleTabs('fv') : '') + inner;
    if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn(); addPzBtn(); return app; };

  async function render(force) {
    S.view = 'fv'; if (typeof hideBar === 'function') hideBar();
    if (force || !F.d || Date.now() - F.at > 120000) {
      shell('<div class="card center"><div class="spin"></div>Karrega grupu Field Visit…</div>');
      try {
        F.d = await api('getFieldVisit', F.lista || null);
        const n = F.d.groups.reduce((a, g) => a + g.rows.filter(r => r[1] === 'Kanorin' || r[1] === 'Manorin').length, 0);
        if (!n && !F.lista && await lista()) F.d = await api('getFieldVisit', F.lista);   // reserva: lista husi tab Partisipante
        F.at = Date.now(); F.ed = null;
      }
      catch (e) { shell('<div class="card hint">' + E((e && e.message) || e) + '<br><small>Presiza file FieldVisit.gs foun iha Apps Script (Deploy ▸ New version).</small></div>'); return; }
      if (S.view !== 'fv') return;
    }
    draw();
  }

  const rowsOf = g => g.rows.map(r => ({ name: r[0], cat: r[1], lvl: r[2], school: r[3], sex: r[4], age: r[5], klase: r[6], ph: r[7], sub: r[8] || 0, role: r[9] || '', grp: g.name }));
  const rOrd = p => p.cat === 'Staff TLNCU' ? 0 : p.cat === 'Manorin' ? 1 : p.role === 'Supervisor' ? 2 : p.cat === 'OC' ? 3 : p.cat === 'Voluntáriu' ? 4 : 5;
  function stat(g) {
    const R = rowsOf(g), n = (c, l) => R.filter(p => p.cat === c && (!l || p.lvl === l)).length, ages = R.filter(p => p.cat === 'Kanorin' && p.age !== '').map(p => +p.age);
    return { tot: R.length, k: n('Kanorin'), kE: n('Kanorin', 'EBC'), kS: n('Kanorin', 'ESGP'), kU: n('Kanorin', 'UNI'), m: n('Manorin'), oc: n('OC'), st: n('Staff TLNCU'), v: n('Voluntáriu'),
      f: R.filter(p => p.sex === 'Feto').length, ma: R.filter(p => p.sex === 'Mane').length,
      avg: ages.length ? (Math.round(ages.reduce((a, b) => a + b, 0) / ages.length * 10) / 10).toString().replace('.', ',') : '–',
      rng: ages.length ? Math.min(...ages) + '–' + Math.max(...ages) : '–' };
  }
  const match = p => { const q = key(F.q); return (!F.cat || p.cat === F.cat) && (!q || key([p.name, p.school, p.cat, p.lvl, p.klase].join(' ')).indexOf(q) > -1); };
  const schoolOf = p => p.school || (p.cat === 'OC' ? 'Komisaun Organizadora' : p.cat === 'Kanorin' || p.cat === 'Manorin' ? '–' : 'TLNCU');

  /** Seksu: Admin troka iha tabela (dropdown) → 💾 Rai seksu. */
  function sxCell(p) {
    if (!adm() || p.ph) return `<td class="c">${E(p.sex || '–')}</td>`;
    const k = key(p.name), ch = F.sx[k], v = ch ? ch.sex : (p.sex || '');
    return `<td class="c"><select class="fvSx" data-sxn="${E(p.name)}" data-sxc="${E(p.cat)}" data-sxo="${E(p.sex || '')}" style="padding:2px 4px;font-size:13px;min-width:70px${ch ? ';background:#FFF3C4;border-color:#C9A227' : ''}">${['', 'Feto', 'Mane'].map(o => `<option value="${o}" ${o === v ? 'selected' : ''}>${o || '–'}</option>`).join('')}</select></td>`;
  }
  const sxN = () => Object.keys(F.sx).length;

  function groupTable(g, i) {
    const R = rowsOf(g).filter(match);
    let no = 0;
    const tr = p => `<tr><td class="c">${++no}</td><td class="${p.ph ? 'fvPh' : ''}">${E(p.name)}${p.ph ? ' <small>(naran seidauk iha)</small>' : ''}</td><td>${E(p.role || (p.cat === 'Kanorin' ? 'Partisipante (kanorin)' : p.cat))}</td><td>${E(LV[p.lvl] || '–')}</td><td>${E(schoolOf(p))}</td>${sxCell(p)}<td class="c">${E(p.age === '' ? '–' : p.age)}</td><td>${E(p.klase || '–')}</td></tr>`;
    const lead = R.filter(p => p.sub === 0);
    let body = lead.length ? `<tr class="sub"><td colspan="8">⭐ Responsavel Prinsipál Grupu ${E(g.name)}</td></tr>` + lead.map(tr).join('') : '';
    const sc = [];
    for (let k = 1; k <= (g.sites || 3); k++) {
      const S2 = R.filter(p => p.sub === k); if (!S2.length) continue;
      const rs = S2.filter(p => p.cat !== 'Kanorin').sort((a, b) => rOrd(a) - rOrd(b) || a.name.localeCompare(b.name)), ks = S2.filter(p => p.cat === 'Kanorin');
      sc.push(`<span>${E(g.name)} ${k}: ${S2.length} (kanorin ${ks.length})</span>`);
      body += `<tr class="sub"><td colspan="8" style="background:${COL[i % 3]}!important;color:#fff">👥 Sítiu ${E(g.name)} ${k} · ${S2.length} ema · kanorin ${ks.length} · responsavel ${rs.length}</td></tr>` +
        (rs.length ? `<tr class="sub"><td colspan="8">Responsavel sítiu</td></tr>` + rs.map(tr).join('') : '') +
        (ks.length ? `<tr class="sub"><td colspan="8">Kanorin (estudante)</td></tr>` + ks.map(tr).join('') : '');
    }
    return `<div class="card fvGrp"><div class="fvGh"><i style="background:${COL[i % 3]}"></i><h3>Grupu ${E(g.name)}</h3><span class="cnt">${R.length} ema</span>
        <span class="fvNoPrint" style="display:flex;gap:6px"><button class="btn sm" data-fx="docx" data-fg="${E(g.name)}">📝 Haree / Hadi’a (Word)</button><button class="btn sm ghost" data-fx="pdf" data-fg="${E(g.name)}">📕 PDF</button><button class="btn sm ghost" data-dhg="${E(g.name)}" title="Hili sítiu / ema / dokumentu">📦 Hili &amp; download</button></span></div>
      <div class="fvSubs">${sc.join('')}</div>
      <div class="fvScroll"><table class="fvTbl"><tr><th class="c">No</th><th>Naran Kompletu</th><th>Papél</th><th>Nivel</th><th>Eskola / Instituisaun / Komisaun</th><th class="c">Seksu</th><th class="c">Idade</th><th>Klase</th></tr>
      ${body || '<tr><td colspan="8" class="c fvMuted">La iha ema ne’ebé hanesan ho filtru.</td></tr>'}</table></div></div>`;
  }

  function editor() {
    if (!adm()) return '';
    if (!F.ed) F.ed = (F.d.staff || []).map(r => Object.assign({}, r));
    const opt = (v, l, cur) => `<option value="${E(v)}" ${v === cur ? 'selected' : ''}>${E(l)}</option>`;
    const cnt = c => F.ed.filter(r => r.cat === c).length, stu = c => c === 'Kanorin' || c === 'Manorin';
    const rows = F.ed.map((r, i) => `<tr><td class="c">${i + 1}</td>
      <td><input type="text" data-e="${i}" data-k="name" value="${E(r.name)}" placeholder="${E(r.cat)} – naran kompletu"></td>
      <td><select data-e="${i}" data-k="cat" data-redraw="1">${ECATS.map(c => opt(c, c, r.cat)).join('')}</select></td>
      <td><input type="text" ${r.cat === 'OC' ? 'list="fvUnits"' : ''} data-e="${i}" data-k="unit" value="${E(r.unit || '')}" placeholder="${stu(r.cat) ? 'Naran eskola / universidade' : r.cat === 'OC' ? 'Logistika / Protokolu…' : 'Funsaun (Koordenadór…)'}" style="min-width:150px"></td>
      <td>${stu(r.cat) ? `<select data-e="${i}" data-k="lvl">${opt('', '–', r.lvl)}${['EBC', 'ESGP', 'UNI'].map(l => opt(l, LV[l], r.lvl)).join('')}</select>` : '–'}</td>
      <td><select data-e="${i}" data-k="sex">${opt('', '–', r.sex)}${opt('Feto', 'Feto', r.sex)}${opt('Mane', 'Mane', r.sex)}</select></td>
      <td><input type="number" min="10" max="99" data-e="${i}" data-k="age" value="${E(r.age)}"></td>
      <td>${r.cat === 'Kanorin' ? `<input type="text" data-e="${i}" data-k="klase" value="${E(r.klase || '')}" placeholder="Klase 9" style="width:90px">` : '–'}</td>
      <td><select data-e="${i}" data-k="fix">${opt('', 'Automátiku', r.fix)}${F.d.groups.map(g => opt(g.name, g.name, r.fix)).join('')}</select></td>
      <td class="c"><button class="btn ghost sm" data-del="${i}" title="Hamoos">✖</button></td></tr>`).join('');
    return `<details class="card fvNoPrint" id="fvEdBox" ${F.edOpen ? 'open' : ''}><summary style="cursor:pointer;font-weight:700;font-size:17px">✏️ Aumenta / hadi’a: partisipante foun, KO, Staff TLNCU no Voluntáriu
        <span class="fvMuted" style="font-weight:500"> · Kanorin foun ${cnt('Kanorin')} · Manorin foun ${cnt('Manorin')} · KO ${cnt('OC')} · Staff ${cnt('Staff TLNCU')} · Voluntáriu ${cnt('Voluntáriu')}</span></summary>
      <p class="fvMuted" style="margin:8px 0">• <b>Partisipante foun</b> (kanorin / manorin ne’ebé seidauk iha rejistu): hakerek naran, eskola, nivel, seksu, idade no klase – sira tama iha grupu, sítiu no lista prezensa.
        • <b>KO</b>: koluna Eskola/Komisaun = Logistika, Protokolu, Seguransa ka Supervisor. • <b>Staff TLNCU</b>: hakerek <b>Koordenadór</b> atu sai Responsavel Prinsipál grupu.
        • "Grupu" = Automátiku (fahe ho ekilíbriu) ka grupu fixu. Klik 💾 atu rai.</p>
      <div class="fvScroll" style="max-height:55vh"><table class="fvTbl fvEd"><tr><th class="c">No</th><th>Naran Kompletu</th><th>Kategoria</th><th>Eskola / Komisaun / Funsaun</th><th>Nivel</th><th>Seksu</th><th>Idade</th><th>Klase</th><th>Grupu</th><th></th></tr>${rows || '<tr><td colspan="10" class="c fvMuted">Seidauk iha ema.</td></tr>'}</table></div>
      <datalist id="fvUnits"><option value="Logistika"><option value="Protokolu"><option value="Seguransa"><option value="Supervisor"></datalist>
      <div class="fvBar">${ECATS.map(c => `<button class="btn ghost sm" data-add="${E(c)}">＋ ${E(c === 'Kanorin' ? 'Kanorin foun' : c === 'Manorin' ? 'Manorin foun' : c)}</button>`).join('')}
        <button class="btn sm" id="fvSave" style="margin-left:auto">💾 Rai no fahe fali grupu</button></div><div class="fvMsg" id="fvEdMsg"></div></details>`;
  }

  function draw() {
    const d = F.d, G = d.groups, ST = G.map(stat), totK = ST.reduce((a, s) => a + s.k, 0), totM = ST.reduce((a, s) => a + s.m, 0);
    const cards = G.map((g, i) => { const s = ST[i]; return `<div class="fvG ${F.g === g.name ? 'on' : ''}" data-gc="${E(g.name)}" style="background:${COL[i % 3]}"><h3>${E(g.name)}</h3><div class="n">${s.tot}</div><small>ema · ${E(g.lvls.map(l => LV[l]).join(', '))}</small>
      <div class="chips"><span>Kanorin ${s.k}</span><span>Manorin ${s.m}</span>${s.oc ? `<span>OC ${s.oc}</span>` : ''}<span>Staff ${s.st}</span><span>Voluntáriu ${s.v}</span><span>Feto ${s.f} · Mane ${s.ma}</span><span>Idade médiu ${s.avg} (${s.rng})</span><span>Sítiu ${g.sites || 3}</span></div></div>`; }).join('');
    const sum = `<div class="fvScroll"><table class="fvTbl"><tr><th>Grupu</th><th class="c">Kanorin EBC</th><th class="c">Kanorin ESGP</th><th class="c">Kanorin Univ.</th><th class="c">Manorin</th><th class="c">KO</th><th class="c">Staff TLNCU</th><th class="c">Voluntáriu</th><th class="c">Totál</th><th class="c">Feto</th><th class="c">Mane</th><th class="c">Idade kanorin</th></tr>` +
      G.map((g, i) => { const s = ST[i]; return `<tr><td><b>${E(g.name)}</b></td>${[s.kE, s.kS, s.kU, s.m, s.oc, s.st, s.v].map(x => `<td class="c">${x}</td>`).join('')}<td class="c"><b>${s.tot}</b></td><td class="c">${s.f}</td><td class="c">${s.ma}</td><td class="c">${s.avg} (${s.rng})</td></tr>`; }).join('') + '</table></div>';
    const bandOf = a => a === '' ? 'La hatene' : a <= 13 ? '≤13' : a <= 15 ? '14–15' : a <= 17 ? '16–17' : a <= 20 ? '18–20' : a <= 25 ? '21–25' : '26+';
    const ageT = `<div class="fvScroll"><table class="fvTbl"><tr><th>Grupu</th>${d.bands.map(b => `<th class="c">${E(b === 'La hatene' ? 'Data moris la iha' : b + ' tinan')}</th>`).join('')}</tr>` +
      G.map(g => `<tr><td><b>${E(g.name)}</b></td>${d.bands.map(b => `<td class="c">${rowsOf(g).filter(p => p.cat === 'Kanorin' && bandOf(p.age === '' ? '' : +p.age) === b).length}</td>`).join('')}</tr>`).join('') + '</table></div>';
    const SC = {}; G.forEach((g, i) => rowsOf(g).forEach(p => { if (!p.school || (p.cat !== 'Kanorin' && p.cat !== 'Manorin')) return; const s = SC[p.school] || (SC[p.school] = { lvl: p.lvl, n: G.map(() => 0) }); s.n[i]++; }));
    const schT = `<div class="fvScroll" style="max-height:45vh"><table class="fvTbl"><tr><th>Eskola / Instituisaun</th><th>Nivel</th>${G.map(g => `<th class="c">${E(g.name)}</th>`).join('')}<th class="c">Totál</th></tr>` +
      (Object.keys(SC).length ? Object.keys(SC).sort((a, b) => String(SC[a].lvl).localeCompare(String(SC[b].lvl)) || a.localeCompare(b))
        .map(s => `<tr><td>${E(s)}</td><td>${E(LV[SC[s].lvl] || SC[s].lvl)}</td>${SC[s].n.map(x => `<td class="c">${x || '–'}</td>`).join('')}<td class="c"><b>${SC[s].n.reduce((a, b) => a + b, 0)}</b></td></tr>`).join('')
        : `<tr><td colspan="${G.length + 3}" class="c fvMuted">Seidauk iha kanorin / manorin.</td></tr>`) + '</table></div>';
    const opt = (v, l, cur) => `<option value="${E(v)}" ${v === cur ? 'selected' : ''}>${E(l)}</option>`;
    const warn = !totK && !totM ? `<div class="fvWarn">⚠️ Kanorin no manorin seidauk mosu. Verifika: (1) FieldVisit.gs foun iha Apps Script no <b>Deploy ▸ New version</b>; (2) tab 👥 Partisipante iha naran ho rezultadu Pasa.<br><small>Kontrolu: ${E(d.diag || '–')}</small></div>` : '';
    shell(`<div class="fvHero"><div class="k">LMSM ${E(((S.boot && S.boot.cfg) || {}).tinan || '2026')} · Estudu Kampo</div>
        <h2>Grupu Field Visit</h2><div class="sub">Parke Nasionál Nino Konis Santana · Lene Cece · Ili Kere-Kere · Lene Hara</div>
        <div class="fvRules"><span>✔ Kanorin + manorin tópiku PASA</span><span>✔ Eskola fahe ba grupu oioin</span><span>✔ Idade no seksu ekilibradu</span><span>✔ Ili Kere-Kere: ESGP + Universidade</span><span>✔ Sítiu: ${E(G.map(g => g.name + ' ' + (g.sites || 3)).join(' · '))} · Staff TLNCU responsavel prinsipál</span><span>✔ Naran ida mosu dala ida de’it</span></div>
        <div class="fvTools fvNoPrint"><button class="btn sm ghost" id="fvRe">🔄 Karrega fali</button>
          ${adm() ? '<button class="btn sm" id="fvSheet">📗 Atualiza tab Google Sheet</button>' + (d.sheetUrl ? `<a class="btn sm ghost" target="_blank" rel="noopener" href="${E(d.sheetUrl)}">↗ Google Sheet</a>` : '') : ''}
          <button class="btn sm" data-fx="docx" data-fg="">📝 Haree / Hadi’a (Word) – grupu hotu</button><button class="btn sm" data-fx="pdf" data-fg="">📕 PDF – grupu hotu</button>
          <button class="btn sm ghost" id="fvCsv">⬇ CSV</button><button class="btn sm ghost" id="fvPrint">🖨 Imprime</button><span class="asof">Dadus to'o ${E(d.asof)}</span></div>
        <div class="fvMsg" id="fvMsg"></div></div>
      ${warn}<div class="fvGrid">${cards}</div>
      ${editor()}
      <div class="card"><h3 style="margin-top:0">1. Rezumu grupu</h3>${sum}</div>
      <div class="card"><h3 style="margin-top:0">2. Ekilíbriu idade (kanorin)</h3>${ageT}</div>
      <div class="card"><h3 style="margin-top:0">3. Distribuisaun eskola</h3>${schT}</div>
      <div class="card fvNoPrint"><h3 style="margin-top:0">4. Lista naran kada grupu</h3>
        <div class="fvBar"><select id="fvG">${opt('', 'Grupu hotu', F.g)}${G.map(g => opt(g.name, g.name, F.g)).join('')}</select>
          <select id="fvC">${opt('', 'Kategoria hotu', F.cat)}${(d.cats || []).map(c => opt(c, c, F.cat)).join('')}</select>
          <input id="fvQ" placeholder="Buka naran ka eskola…" value="${E(F.q)}" style="flex:1;min-width:180px"></div>
        ${adm() ? `<div class="fvBar" style="margin-top:8px"><span class="fvMuted">✏️ Seksu: troka iha koluna <b>Seksu</b> iha tabela grupu, depois klik 💾. Kanorin: seksu mós atualiza iha sheet rejistu.</span>
          <button class="btn sm" id="fvSxSave" style="margin-left:auto" ${sxN() ? '' : 'disabled'}>💾 Rai seksu (${sxN()})</button>
          <button class="btn sm ghost" id="fvSxUndo" ${sxN() ? '' : 'disabled'}>↺ Kansela</button></div><div class="fvMsg" id="fvSxMsg"></div>` : ''}</div>
      ${G.map((g, i) => !F.g || F.g === g.name ? groupTable(g, i) : '').join('')}`);
    bind();
    if (window.lmsmTrAll) setTimeout(window.lmsmTrAll, 0);
  }

  function bind() {
    const $ = id => document.getElementById(id), app = document.getElementById('app');
    $('fvRe').onclick = () => render(true);
    $('fvG').onchange = e => { F.g = e.target.value; draw(); };
    $('fvC').onchange = e => { F.cat = e.target.value; draw(); };
    $('fvQ').oninput = e => { F.q = e.target.value; clearTimeout(F.t); F.t = setTimeout(() => { draw(); const q = $('fvQ'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 300); };
    app.querySelectorAll('[data-gc]').forEach(c => c.onclick = () => { F.g = F.g === c.dataset.gc ? '' : c.dataset.gc; draw(); });
    $('fvPrint').onclick = () => window.print();
    $('fvCsv').onclick = () => {
      const h = ['No', 'Grupu', 'Sítiu', 'Naran Kompletu', 'Kategoria', 'Papél', 'Nivel', 'Eskola / Instituisaun', 'Seksu', 'Idade', 'Klase'];
      const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      const L = F.d.groups.filter(g => !F.g || g.name === F.g).flatMap(rowsOf).filter(match);
      const csv = '﻿' + [h].concat(L.map((p, i) => [i + 1, p.grp, p.sub ? p.grp + ' ' + p.sub : 'Responsavel prinsipál', p.name, p.cat, p.role, LV[p.lvl] || '', schoolOf(p), p.sex, p.age, p.klase])).map(r => r.map(q).join(',')).join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      a.download = 'Grupu Field Visit LMSM 2026' + (F.g ? ' - ' + F.g : '') + '.csv'; document.body.appendChild(a); a.click(); a.remove();
    };
    app.querySelectorAll('[data-dhg]').forEach(b => b.onclick = () => { if (window.lmsmDH) { window.lmsmDH.open({ grp: b.dataset.dhg, sign: 'fv', docs: ['lista'] }); scrollTo(0, 0); } });
    app.querySelectorAll('[data-fx]').forEach(b => b.onclick = async () => {
      const m = $('fvMsg'), old = b.textContent, nm = b.dataset.fg || 'grupu hotu';
      app.querySelectorAll('[data-fx]').forEach(x => x.disabled = true); b.textContent = '⏳ …';
      if (m) m.textContent = '⏳ Prepara ' + (b.dataset.fx === 'pdf' ? 'PDF' : 'Word') + ' – ' + nm + '… (PDF bele hela minutu ida)';
      try {
        const r = await api('exportFieldVisitLs', { fmt: b.dataset.fx, group: b.dataset.fg, lista: F.lista || null });
        const bin = atob(r.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u8], { type: r.mime })); a.download = r.name;
        document.body.appendChild(a); a.click(); a.remove();
        if (m) m.textContent = '✅ ' + r.name + ' (kópia mós iha Google Drive ▸ LMSM 2026 ▸ Field Visit LMSM 2026)';
      } catch (e) { if (m) m.textContent = '⚠️ ' + ((e && e.message) || e); }
      app.querySelectorAll('[data-fx]').forEach(x => x.disabled = false); b.textContent = old;
      if (b.dataset.fg) scrollTo(0, 0);
    });
    const sb = $('fvSheet');
    if (sb) sb.onclick = async () => {
      sb.disabled = true; const m = $('fvMsg'); m.textContent = '⏳ Atualiza tab Google Sheet…';
      try { F.d = await api('adminFieldVisit', F.lista || null); F.at = Date.now(); F.ed = null; draw(); const mm = $('fvMsg'); if (mm) mm.textContent = '✅ Tab "Grupu Field Visit" iha Google Sheet atualiza ona.'; }
      catch (e) { m.textContent = '⚠️ ' + ((e && e.message) || e); sb.disabled = false; }
    };
    // seksu (Admin)
    const sxBtn = () => { const b = $('fvSxSave'), u = $('fvSxUndo'); if (b) { b.textContent = '💾 Rai seksu (' + sxN() + ')'; b.disabled = !sxN(); } if (u) u.disabled = !sxN(); };
    app.querySelectorAll('select.fvSx').forEach(x => x.onchange = () => {
      const k = key(x.dataset.sxn);
      if (x.value === x.dataset.sxo) delete F.sx[k]; else F.sx[k] = { name: x.dataset.sxn, cat: x.dataset.sxc, sex: x.value };
      x.style.background = F.sx[k] ? '#FFF3C4' : ''; x.style.borderColor = F.sx[k] ? '#C9A227' : ''; sxBtn();
    });
    const sxs = $('fvSxSave');
    if (sxs) sxs.onclick = async () => {
      const m = $('fvSxMsg'), n = sxN(); if (!n) return;
      sxs.disabled = true; m.textContent = '⏳ Rai seksu ' + n + ' no fahe fali grupu…';
      try { F.d = await api('fvSaveSex', Object.values(F.sx), F.lista || null); F.at = Date.now(); F.sx = {}; F.ed = null; draw();
        const mm = $('fvSxMsg'); if (mm) mm.textContent = '✅ Seksu ' + n + ' rai ona. Grupu no tab Google Sheet atualiza ona.'; }
      catch (e) { m.textContent = '⚠️ ' + ((e && e.message) || e) + ' (Presiza file zz_FieldVisitSeksu.gs iha Apps Script + Deploy ▸ New version)'; sxs.disabled = false; }
    };
    const sxu = $('fvSxUndo'); if (sxu) sxu.onclick = () => { F.sx = {}; draw(); };
    // editor
    const box = $('fvEdBox'); if (!box) return;
    box.addEventListener('toggle', () => { F.edOpen = box.open; });
    box.querySelectorAll('[data-e]').forEach(x => { x.oninput = () => { F.ed[+x.dataset.e][x.dataset.k] = x.value; };
      x.onchange = () => { F.ed[+x.dataset.e][x.dataset.k] = x.value; if (x.dataset.redraw) { F.edOpen = true; draw(); } }; });
    box.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { F.ed.splice(+b.dataset.del, 1); F.edOpen = true; draw(); });
    box.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { F.ed.push({ name: '', cat: b.dataset.add, sex: '', age: '', fix: '', unit: '', lvl: '', klase: '' }); F.edOpen = true; draw();
      const ins = document.querySelectorAll('#fvEdBox input[type=text]'); if (ins.length) ins[ins.length - 1].focus(); });
    $('fvSave').onclick = async () => {
      const b = $('fvSave'), m = $('fvEdMsg'); b.disabled = true; m.textContent = '⏳ Rai no fahe fali grupu…';
      try { F.d = await api('fvSaveStaff', F.ed, F.lista || null); F.at = Date.now(); F.ed = null; F.edOpen = true; draw(); const mm = $('fvEdMsg'); if (mm) mm.textContent = '✅ Rai ona. Grupu no tab Google Sheet atualiza ona.'; }
      catch (e) { m.textContent = '⚠️ ' + ((e && e.message) || e); b.disabled = false; }
    };
  }

  // ═════════ Tab "📋 Prezensa": lista prezensa 3–5 Dezembru (Manán-na'in, OC, Staff TLNCU) + Field Visit (check box) ═════════
  const Z = { d: null, at: 0, l: 'part', g: '', q: '', pend: [], t: null, busy: false };
  function addPzBtn() {
    if (!staff()) return;
    document.querySelectorAll('#app .tabs').forEach(t => {
      if (!t.querySelector('[data-at]') || t.querySelector('[data-pz]')) return;
      const b = document.createElement('button'); b.className = 'btn ' + (S.view === 'pz' ? '' : 'ghost'); b.setAttribute('data-pz', '1'); b.textContent = '📋 Prezensa';
      b.onclick = () => { renderPz(); scrollTo(0, 0); };
      const fv = t.querySelector('[data-fv]'); fv && fv.nextSibling ? t.insertBefore(b, fv.nextSibling) : t.appendChild(b);
    });
  }
  const shellPz = inner => { const app = document.getElementById('app'); app.innerHTML = (typeof roleTabs === 'function' ? roleTabs('pz') : '') + inner;
    if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn(); addPzBtn(); return app; };
  async function renderPz(force) {
    S.view = 'pz'; if (typeof hideBar === 'function') hideBar();
    if (force || !Z.d || Date.now() - Z.at > 120000) {
      shellPz('<div class="card center"><div class="spin"></div>Karrega lista prezensa…</div>');
      try {
        Z.d = await api('getPrezensa', F.lista || null);
        if (!Z.d.lists.part.length && !F.lista && await lista()) Z.d = await api('getPrezensa', F.lista);   // reserva
        Z.at = Date.now();
      }
      catch (e) { shellPz('<div class="card hint">' + E((e && e.message) || e) + '<br><small>Presiza FieldVisit.gs foun (Deploy ▸ New version).</small></div>'); return; }
      if (S.view !== 'pz') return;
    }
    drawPz();
  }
  const mk = (l, k, f) => ((Z.d.marks || {})[l + '|' + k] || {})[f];
  const LVs = { EBC: 'EBC', ESGP: 'ESGP', UNI: 'Univ.' };
  function drawPz() {
    const d = Z.d, L = Z.l, q = key(Z.q);
    const tabsL = ['part', 'oc', 'staff', 'fv'].map(l => `<button class="btn sm ${Z.l === l ? '' : 'ghost'}" data-pl="${l}">${{ part: '🎓 Manán-na’in', oc: '🧑‍💼 KO', staff: '🏛️ Staff TLNCU', fv: '🧭 Field Visit' }[l]}</button>`).join('');
    let body = '', cnts = '';
    const cb = (l, r, f) => `<input type="checkbox" class="pzCb" data-l="${l}" data-k="${E(r[0])}" data-n="${E(r[1])}" data-f="${f}" ${mk(l, r[0], f) ? 'checked' : ''}>`;
    if (L !== 'fv') {
      const rows = d.lists[L].filter(r => !q || key(r.join(' ')).indexOf(q) > -1), sig = true, DY = L === 'part' ? (d.daysPart || d.days) : d.days;   // lista hotu: ema ASINA iha papél (la uza marka ☑)
      cnts = L !== 'part' ? `<span>Totál <b>${d.lists[L].length}</b></span><span>✍️ Asina iha papél: ${E(DY.map(x => x.s).join(', '))}</span>` : `<span>Kanorin <b>${d.lists.part.filter(r => r[2] === 'Kanorin').length}</b></span><span>Manorin <b>${d.lists.part.filter(r => r[2] === 'Manorin').length}</b></span><span>Totál <b>${d.lists.part.length}</b></span><span>✍️ Asina iha papél: ${E(DY.map(x => x.s).join(', '))}</span>`;
      let sec = '', n = 0;
      body = `<div class="fvScroll"><table class="fvTbl"><tr><th class="c">No</th><th>Naran Kompletu</th><th>${L === 'part' ? 'Kategoria' : L === 'oc' ? 'Komisaun' : 'Funsaun'}</th>${L === 'part' ? '<th>Nivel</th><th>Dixiplina</th><th>Eskola / Instituisaun</th>' : ''}<th class="c">Seksu</th>${DY.map(x => `<th class="c">${E(x.s)}${sig ? '<br><small>asinatura</small>' : ''}</th>`).join('')}</tr>` +
        rows.map(r => { const h = r[6] !== sec ? `<tr class="sub"><td colspan="${L === 'part' ? 11 : 7}">${E(r[6])}</td></tr>` : ''; sec = r[6]; n++;
          return h + `<tr data-rk="${E(r[0])}" data-rl="${L}"><td class="c">${n}</td><td class="${r[1] ? '' : 'fvPh'}">${E(r[1] || '(naran seidauk iha – hakerek iha ✏️ Field Visit)')}</td><td>${E(L === 'part' ? r[2] : r[4] || r[2])}</td>${L === 'part' ? `<td>${E(LVs[r[3]] || '–')}</td><td>${E(pzDisc(r) || '–')}</td><td>${E(r[4] || '–')}</td>` : ''}<td class="c">${E(r[5] || '–')}</td>${DY.map(x => `<td class="c">${sig ? '<span class="fvMuted">✍️</span>' : r[1] ? cb(L, r, x.k) : ''}</td>`).join('')}</tr>`; }).join('') +
        (rows.length ? '' : `<tr><td colspan="9" class="c fvMuted">La iha ema.</td></tr>`) + '</table></div>';
    } else {
      const G = d.fv.filter(g => !Z.g || g.name === Z.g);
      cnts = d.fv.map(g => `<span>${E(g.name)}: <b>${g.rows.length}</b> ema</span>`).join('') + '<span>✍️ Asina iha papél: Partida no Fila</span>';
      body = G.map((g, gi) => {
        const R = g.rows.filter(r => !q || key(r.join(' ')).indexOf(q) > -1), part = k => R.filter(r => r[6] === k);
        const tr = (r, i) => `<tr data-rk="${E(r[0])}" data-rl="fv"><td class="c">${i + 1}</td><td class="${r[1] ? '' : 'fvPh'}">${E(r[1] || '(naran seidauk iha)')}</td><td>${E(r[7])}</td><td>${E(String(r[4] || '–').replace(/^Komisaun\s*/, ''))}</td><td class="c"><span class="fvMuted">✍️</span></td><td class="c"><span class="fvMuted">✍️</span></td></tr>`;
        let h = part(0).length ? `<tr class="sub"><td colspan="6">⭐ Responsavel Prinsipál</td></tr>` + part(0).map(tr).join('') : '';
        for (let k = 1; k <= (g.sites || 3); k++) { const P = part(k); if (!P.length) continue;
          h += `<tr class="sub"><td colspan="6" style="background:${COL[d.fv.indexOf(g) % 3]}!important;color:#fff">👥 Sítiu ${E(g.name)} ${k} · ${P.length} ema</td></tr>` + P.map(tr).join(''); }
        return `<div class="card"><div class="fvGh"><i style="background:${COL[d.fv.indexOf(g) % 3]}"></i><h3>Grupu ${E(g.name)}</h3><span class="cnt">${g.rows.length} ema</span>
          <span class="fvNoPrint" style="display:flex;gap:6px"><button class="btn sm" data-px="docx" data-pg="${E(g.name)}">📝 Haree / Hadi’a (Word)</button><button class="btn sm ghost" data-px="pdf" data-pg="${E(g.name)}">📕 PDF</button></span></div>
          <div class="fvScroll"><table class="fvTbl"><tr><th class="c">No</th><th>Naran Kompletu</th><th>Papél</th><th>Eskola / Komisaun</th><th class="c">Partida<br><small>asinatura</small></th><th class="c">Fila<br><small>asinatura</small></th></tr>${h}</table></div></div>`;
      }).join('');
    }
    const opt = (v, l, cur) => `<option value="${E(v)}" ${v === cur ? 'selected' : ''}>${E(l)}</option>`;
    shellPz(`<div class="fvHero"><div class="k">LMSM 2026 · Relatóriu ba sponsor</div><h2>📋 Lista Prezensa</h2>
        <div class="sub">${L === 'fv' ? E('Field Visit · ' + d.fvDay + ' · ema asina Partida / Fila tuir grupu no sítiu') : E(d.names[L] + ' · ' + (L === 'part' ? (d.daysPart || d.days) : d.days).map(x => x.l).join(' · '))}</div>
        <div class="fvTools fvNoPrint">${tabsL}</div>
        <div class="fvTools fvNoPrint"><button class="btn sm ghost" id="pzRe">🔄 Karrega fali</button>
          <button class="btn sm" data-px="docx" data-pg="">📝 Haree / Hadi’a (Word)${L === 'fv' ? ' – grupu hotu' : ''}</button><button class="btn sm" data-px="pdf" data-pg="">📕 PDF${L === 'fv' ? ' – grupu hotu' : ''}</button>
          <span class="asof">Dadus to'o ${E(d.asof)}</span></div><div class="fvMsg" id="pzMsg"></div></div>
      <div class="card fvNoPrint"><div class="fvSubs">${cnts}</div><div class="fvBar">${L === 'fv' ? `<select id="pzG">${opt('', 'Grupu hotu', Z.g)}${d.groups.map(g => opt(g, g, Z.g)).join('')}</select>` : ''}
        <input id="pzQ" placeholder="Buka naran ka eskola…" value="${E(Z.q)}" style="flex:1;min-width:180px"></div>
        <div class="fvMuted">${L === 'part' ? 'Partisipante Manán-na’in (kanorin no manorin) <b>asina</b> iha lista papél loron 2 – 5 Dezembru – imprime Word / PDF.' : L === 'fv' ? 'Ema ida-idak <b>asina</b> iha lista papél bainhira Partida no Fila – imprime Word / PDF.' : 'Ema ida-idak <b>asina</b> iha lista papél loron 3 – 5 Dezembru – imprime Word / PDF.'} Word / PDF formál ho watermark LMSM, koluna asinatura ba loron ida-idak no liña mamuk 5.</div></div>
      ${L === 'fv' ? body : `<div class="card">${body}</div>`}`);
    bindPz();
  }
  async function flushPz() {
    if (Z.busy || !Z.pend.length) return;
    Z.busy = true; const ch = Z.pend.splice(0), m = document.getElementById('pzMsg');
    if (m) m.textContent = '⏳ Rai prezensa…';
    try { Z.d.marks = await api('savePrezensa', ch); const mm = document.getElementById('pzMsg'); if (mm) mm.textContent = '✅ Prezensa rai ona (' + ch.length + ')'; }
    catch (e) { Z.pend = ch.concat(Z.pend); const mm = document.getElementById('pzMsg'); if (mm) mm.textContent = '⚠️ La konsege rai: ' + ((e && e.message) || e) + ' – koko fali'; }
    Z.busy = false; if (Z.pend.length) { clearTimeout(Z.t); Z.t = setTimeout(flushPz, 800); }
  }
  function bindPz() {
    const $ = id => document.getElementById(id), app = document.getElementById('app');
    app.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { Z.l = b.dataset.pl; Z.q = ''; drawPz(); });
    $('pzRe').onclick = () => renderPz(true);
    const g = $('pzG'); if (g) g.onchange = e => { Z.g = e.target.value; drawPz(); };
    $('pzQ').oninput = e => { Z.q = e.target.value; clearTimeout(Z.qt); Z.qt = setTimeout(() => { drawPz(); const q = $('pzQ'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 300); };
    app.querySelectorAll('.pzCb').forEach(c => c.onchange = () => {
      const k = c.dataset.l + '|' + c.dataset.k, m = Z.d.marks[k] || (Z.d.marks[k] = {}); if (c.checked) m[c.dataset.f] = 1; else delete m[c.dataset.f];
      Z.pend.push({ l: c.dataset.l, k: c.dataset.k, n: c.dataset.n, f: c.dataset.f, v: c.checked });
      clearTimeout(Z.t); Z.t = setTimeout(flushPz, 600);
    });
    app.querySelectorAll('[data-px]').forEach(b => b.onclick = async () => {
      const m = $('pzMsg'), old = b.textContent; app.querySelectorAll('[data-px]').forEach(x => x.disabled = true); b.textContent = '⏳ …';
      if (m) m.textContent = '⏳ Prepara ' + (b.dataset.px === 'pdf' ? 'PDF' : 'Word') + '… (PDF bele hela minutu ida)';
      try {
        await flushPz();
        const r = await api('exportPrezensaLs', { fmt: b.dataset.px, list: Z.l, group: b.dataset.pg, lista: F.lista || null });
        const bin = atob(r.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u8], { type: r.mime })); a.download = r.name; document.body.appendChild(a); a.click(); a.remove();
        if (m) m.textContent = '✅ ' + r.name + ' (kópia iha Google Drive ▸ LMSM 2026 ▸ Lista Prezensa LMSM 2026)';
      } catch (e) { if (m) m.textContent = '⚠️ ' + ((e && e.message) || e); }
      app.querySelectorAll('[data-px]').forEach(x => x.disabled = false); b.textContent = old;
    });
    try { pzEditUi(); } catch (e) { console.warn('LMSM pz hadia', e); }
    if (window.lmsmTrAll) setTimeout(window.lmsmTrAll, 0);
  }
  // ═════════ ✏️ Hadia lista prezensa iha aplikasaun (Admin) – presiza zz_PrezensaEdita.gs ═════════
  const pzK = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  function pzDisc(r) {
    const d = window.lmsmPk && window.lmsmPk.data(); if (!d) { pzPkLoad(); return ''; }
    const hit = window.lmsmPk.find([r[2] === 'Manorin' ? 'manorin' : 'manan'], r[1], r[4]);
    return hit ? String(hit.x.disc || hit.x.discAuto || '') : '';
  }
  function pzPkLoad() {
    if (!window.lmsmPk || Z.pkL) return; Z.pkL = 1;
    window.lmsmPk.load().then(() => { if (S.view === 'pz' && !document.getElementById('modal').innerHTML) drawPz(); }).catch(e => { self.lmsmErr && lmsmErr(e, 'field-visit:337'); }).finally(() => { Z.pkL = 0; });
  }
  const PZCATS = { part: r => [r[2] === 'Manorin' ? 'manorin' : 'manan'], oc: () => ['oc'], staff: () => ['staff', 'vol'], fv: () => ['manan', 'manorin', 'oc', 'staff', 'vol'] };
  const pzReload = () => { Z.at = 0; renderPz(true); };
  function pzRow(L, k) {
    if (L !== 'fv') { const r = (Z.d.lists[L] || []).find(x => x[0] === k); return r ? { r: r } : null; }
    for (const g of Z.d.fv) { const r = g.rows.find(x => x[0] === k); if (r) return { r: r, g: g.name }; }
    return null;
  }
  function pzForm(L, act, k) {
    const d = Z.d, hit = k ? pzRow(L, k) : null, r = hit ? hit.r : [];
    const v = act === 'add' ? { naran: '', seksu: '', kat: L === 'part' ? 'Kanorin' : '', nivel: '', eskola: '', grupu: Z.g || (d.groups || [])[0] || '', situ: '1' }
      : { naran: r[1] || '', seksu: r[5] || '', kat: L === 'part' ? r[2] : L === 'fv' ? r[7] : r[4], nivel: r[3] || '', eskola: r[4] || '', grupu: hit && hit.g || '', situ: String(r[6] == null ? '' : r[6]) };
    const opt = (o, cur) => o.map(x => `<option value="${E(x[0])}" ${String(x[0]) === String(cur) ? 'selected' : ''}>${E(x[1])}</option>`).join('');
    const katL = { part: 'Kategoria', oc: 'Komisaun', staff: 'Funsaun / Kategoria', fv: 'Papél' }[L];
    const fld = (lbl, html) => `<div><label>${lbl}</label>${html}</div>`;
    return `<div class="card" id="pzForm" style="border:2px solid #e8a200">
      <h3 style="margin:0 0 8px">${act === 'add' ? '➕ Aumenta ema iha lista' : '✏️ Hadi’a: ' + E(v.naran || '(naran mamuk)')}</h3>
      <div class="fvBar" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px">
        ${fld('Naran Kompletu', `<input id="pfN" value="${E(v.naran)}">`)}
        ${fld('Seksu', `<select id="pfS">${opt([['', '–'], ['Feto', 'Feto'], ['Mane', 'Mane']], v.seksu)}</select>`)}
        ${fld(katL, L === 'part' ? `<select id="pfK">${opt([['Kanorin', 'Kanorin'], ['Manorin', 'Manorin']], v.kat)}</select>`
          : `<input id="pfK" value="${E(v.kat)}" list="pfKL"><datalist id="pfKL">${(L === 'oc' ? (d.units || []) : L === 'staff' ? ['Staff TLNCU', 'Voluntáriu'] : ['Partisipante', 'Responsavel Sítiu', 'Supervisor', 'Voluntáriu']).map(x => `<option value="${E(x)}">`).join('')}</datalist>`)}
        ${L === 'part' ? fld('Nivel', `<select id="pfL">${opt([['', '–'], ['EBC', 'EBC (Ensinu Báziku Siklu 3)'], ['ESGP', 'ESGP (Ensinu Sekundáriu)'], ['UNI', 'Universidade']], v.nivel)}</select>`) : ''}
        ${L === 'part' || L === 'fv' ? fld('Eskola / Instituisaun', `<input id="pfE" value="${E(v.eskola)}">`) : ''}
        ${L === 'fv' ? fld('Grupu', `<select id="pfG">${opt((d.groups || []).map(x => [x, x]), v.grupu)}</select>`) + fld('Sítiu', `<select id="pfT">${opt([['0', 'Responsavel Prinsipál'], ['1', 'Sítiu 1'], ['2', 'Sítiu 2'], ['3', 'Sítiu 3']], v.situ)}</select>`) : ''}
      </div>
      ${act === 'edit' ? '<label style="display:flex;gap:6px;align-items:center;margin-top:8px"><input type="checkbox" id="pfA" checked> Naran no seksu muda mós iha lista prezensa seluk (Manán-na’in, KO, Staff, Field Visit)</label>' : ''}
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" id="pfSv">💾 Rai</button><button class="btn ghost" id="pfX">✕ Kansela</button><span class="fvMuted" id="pfM"></span></div>
      <p class="fvMuted" style="margin:8px 0 0">Mudansa rai iha tab Sheet “Prezensa – Edita” (naran tab la muda). Dadus orijinál (rejistu / Field Visit) la muda – ↩ fila fali bainhira de’it.</p></div>`;
  }
  async function pzSave(o, m) {
    if (m) m.textContent = '⏳ Rai…';
    try { Z.d = await api('pzEditSave', o, F.lista || null); Z.at = Date.now(); Z.form = null; drawPz(); const mm = document.getElementById('pzMsg'); if (mm) mm.textContent = '✅ Lista atualiza ona – Word / PDF sei uza lista foun.'; }
    catch (e) { if (m) m.textContent = '⚠️ ' + ((e && e.message) || e); else alert((e && e.message) || e); }
  }
  function pzEditUi() {
    const d = Z.d, app = document.getElementById('app'); if (!d || S.view !== 'pz') return;
    const L = Z.l, fl = d.flags || {}, pk = window.lmsmPk && window.lmsmPk.data();
    app.querySelectorAll('tr[data-rk]').forEach(tr => {
      const f = fl[tr.dataset.rl + '|' + tr.dataset.rk];
      let nw = f === 'add';
      if (!nw && pk) { const r = pzRow(tr.dataset.rl, tr.dataset.rk); const h = r && r.r[1] && window.lmsmPk.find(PZCATS[tr.dataset.rl](r.r), r.r[1], r.r[4]); if (h && window.lmsmPk.isNew(h.x)) nw = true; }
      if (nw) { tr.classList.add('lmNew'); tr.title = 'Ema foun'; } else if (f === 'edit') { tr.classList.add('lmEd'); tr.title = 'Hadia ona iha aplikasaun'; }
    });
    if (!pk) pzPkLoad();
    if (!d.canEdit) return;
    app.querySelectorAll('table.fvTbl').forEach(t => { const hr = t.querySelector('tr'); if (hr && hr.querySelector('th') && !hr.querySelector('.pzAct')) hr.insertAdjacentHTML('afterbegin', '<th class="c pzAct lmNoPrint">Hadi’a</th>');
      t.querySelectorAll('tr.sub td').forEach(td => { td.colSpan = td.colSpan + 1; }); });
    app.querySelectorAll('tr[data-rk]').forEach(tr => { const f = fl[tr.dataset.rl + '|' + tr.dataset.rk];
      tr.insertAdjacentHTML('afterbegin', `<td class="c pzAct lmNoPrint" style="white-space:nowrap"><button class="btn sm ghost" data-pe="edit" title="Hadi’a">✏️</button> <button class="btn sm ghost" data-pe="del" title="Hasai husi lista ne'e">🗑</button>${f === 'edit' ? ' <button class="btn sm ghost" data-pe="restore" title="Fila ba dadus orijinál">↩</button>' : ''}</td>`); });
    const hid = (d.hidden || {})[L] || [], first = app.querySelector('.fvHero');
    const ADD = { part: [['manan', '➕ Aumenta kanorin'], ['manorin', '➕ Aumenta manorin']], oc: [['oc', '➕ Aumenta membru KO']], staff: [['staff', '➕ Aumenta staff'], ['vol', '➕ Aumenta voluntáriu']], fv: [['_fv', '➕ Aumenta ema iha grupu']] }[L];
    const box = document.createElement('div');
    box.innerHTML = (Z.form ? pzForm(L, Z.form.act, Z.form.key) : '') + `<div class="card lmNoPrint" id="pzEdBar" style="border-left:6px solid #e8a200"><b>✏️ Hadi’a lista:</b> klik ✏️ iha liña atu hadi’a ema ida (naran foun atualiza mós sertifikadu, ID, karta, Field Visit no lista seluk), 🗑 atu hasai husi lista ne'e, ↩ atu fila ba orijinál. Ema foun hatudu ho kór <span class="lmLeg lmNew">verde</span>, ema ne'ebé hadi’a ona <span class="lmLeg lmEd">kinur</span> – kór la sai iha Word / PDF / imprime.
        <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">${ADD.map(a => `<button class="btn sm" data-pa="${a[0]}">${a[1]}</button>`).join('')}</div>
        ${hid.length ? `<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:600">🗑 Ema ne'ebé hasai husi lista ne'e (${hid.length})</summary>
          <table class="fvTbl">${hid.map(r => `<tr><td>${E(r[1] || '(mamuk)')}</td><td>${E(L === 'fv' ? r[8] || '' : r[6] || '')}</td><td class="c"><button class="btn sm ghost" data-pr="${E(r[0])}">↩ Fila fali</button></td></tr>`).join('')}</table></details>` : ''}</div>`;
    if (first) first.after(...Array.from(box.children));
    const $ = id => document.getElementById(id);
    app.querySelectorAll('[data-pa]').forEach(b => b.onclick = () => {
      if (b.dataset.pa === '_fv' || !window.lmsmPk) { Z.form = { act: 'add' }; drawPz(); scrollTo(0, 0); return; }
      window.lmsmPk.open(b.dataset.pa, null, pzReload);
    });
    app.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => pzSave({ act: 'restore', l: L, key: b.dataset.pr }));
    app.querySelectorAll('[data-pe]').forEach(b => b.onclick = async () => {
      const tr = b.closest('tr'), k = tr.dataset.rk, l = tr.dataset.rl, hit = pzRow(l, k);
      if (b.dataset.pe === 'edit') {
        if (window.lmsmPk && hit && hit.r[1]) {
          b.disabled = true;
          try { await window.lmsmPk.load(); const h = window.lmsmPk.find(PZCATS[l](hit.r), hit.r[1], hit.r[4]); if (h) { window.lmsmPk.open(h.cat, h.x, pzReload); return; } }
          catch (e) { self.lmsmErr && lmsmErr(e, 'field-visit:409'); } finally { b.disabled = false; }
        }
        Z.form = { act: 'edit', key: k }; drawPz(); const f = $('pzForm'); if (f) f.scrollIntoView({ block: 'start' }); return;
      }
      if (b.dataset.pe === 'del' && !confirm('Hasai ' + ((hit && hit.r[1]) || 'ema ne’e') + ' husi lista ne’e? (Bele ↩ fila fali)')) return;
      pzSave({ act: b.dataset.pe, l: l, key: k, naran: hit ? hit.r[1] : '' });
    });
    if (Z.form) {
      $('pfX').onclick = () => { Z.form = null; drawPz(); };
      $('pfSv').onclick = () => {
        const g = id => { const x = $(id); return x ? x.type === 'checkbox' ? x.checked : x.value : ''; };
        const o = { act: Z.form.act, l: L, key: Z.form.key || '', naran: g('pfN'), seksu: g('pfS'), kat: g('pfK'), nivel: g('pfL'), eskola: g('pfE'), grupu: g('pfG'), situ: g('pfT'), all: !!g('pfA') };
        if (!String(o.naran).trim()) { $('pfM').textContent = 'Hakerek naran uluk.'; return; }
        $('pfSv').disabled = true; pzSave(o, $('pfM')).then(() => { const b = $('pfSv'); if (b) b.disabled = false; });
      };
    }
  }
  function run() { try { addTabBtn(); addPzBtn(); } catch (e) { console.warn('LMSM fv', e); } }
  const app = document.getElementById('app');
  if (app) new MutationObserver(run).observe(app, { childList: true });
  run();
})();
