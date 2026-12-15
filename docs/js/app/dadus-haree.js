/* ═════════ LMSM – 📦 Download Hili (Admin + Komisaun) ═════════
   Hili ema (kategoria, grupu / sítiu Field Visit, nivel, dixiplina, munisípiu, eskola, seksu, buka, ka marka ida-idak)
   → hili dokumentu: 📋 Lista (Word / PDF), 🖼 Poster A4, 📦 Poster + Fixa Avaliasaun + Ajenda, 🎓 Sertifikadu, 🪪 ID Kartaun, ✉️ Karta
   → file ida (haree / hadia) ka ZIP ida ho folder. Needs zz_DownloadHili.gs. Paste right BEFORE </body>, after the other blocks. */
(function () {
  if (typeof S === 'undefined' || typeof api !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const key = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const staff = () => S.token && S.boot && (S.boot.role === 'ADMIN' || S.boot.role === 'OC');
  const adm = () => S.token && S.boot && S.boot.role === 'ADMIN';
  const CAT = { manan: '🏆 Kanorin Manán Na’in', manorin: '👩‍🏫 Manorin', oc: '🗂️ KO', staff: '🏛️ Staff TLNCU', vol: '🤝 Voluntáriu', juri: '⚖️ Júri' };
  const CATS1 = { manan: 'Kanorin', manorin: 'Manorin', oc: 'OC', staff: 'Staff TLNCU', vol: 'Voluntáriu', juri: 'Júri' };
  const LV = { EBC: 'EBC', ESGP: 'ESGP', UNI: 'Universidade' };
  const FUN = { manan: 'Partisipante Manán Na’in', manorin: 'Manorin Akompañante' };   // Komisaun / Funsaun ba partisipante
  const COLS = [['name', 'Naran Kompletu', 3], ['sex', 'Seksu', 0.8], ['cat', 'Kategoria', 1.2], ['lvl', 'Nivel', 1], ['school', 'Eskola / Instituisaun', 2.6], ['mun', 'Munisípiu', 1.2],
    ['klase', 'Klase', 1], ['disc', 'Dixiplina', 1.2], ['titles', 'Tópiku', 3], ['unit', 'Komisaun / Funsaun', 1.6], ['grp', 'Grupu Field Visit', 1.4], ['site', 'Sítiu', 1.1], ['role', 'Papél', 1.3], ['kontaktu', 'Kontaktu', 1.3]];
  const FL = [['grp', 'Grupu Field Visit'], ['site', 'Sítiu'], ['lvl', 'Nivel'], ['disc', 'Dixiplina'], ['mun', 'Munisípiu'], ['school', 'Eskola'], ['sex', 'Seksu'], ['unit', 'Komisaun / Funsaun']];
  const DOCS = [
    ['lista', '📋 Lista (Word / PDF)', 'Lista formál ho kop no watermark – ema hili de’it', () => true],
    ['a4', '🖼 Poster A4 Manán Na’in (PNG)', 'Poster ida kada tópiku husi kanorin hili', c => c.manan],
    ['pkg', '📦 Poster + Fixa Avaliasaun + Ajenda (PDF)', 'PDF ida kada tópiku (Admin)', c => c.manan && adm()],
    ['sert', '🎓 Sertifikadu (PDF)', 'Kanorin, manorin, KO, staff, voluntáriu', c => c.manan || c.manorin || c.oc || c.staff || c.vol],
    ['id', '🪪 ID Kartaun (PDF A4, 4 kada pájina)', 'Ema hili de’it', c => c.manan || c.manorin || c.oc || c.staff || c.vol],
    ['karta', '✉️ Karta koñesimentu', 'Diretór eskola (ESGP / EBC), inan-aman universidade no KO (Admin)', c => (c.manan || c.manorin || c.oc || c.vol) && adm()]];
  const H = { rows: null, topics: null, cats: { manan: true }, f: {}, q: '', off: {}, docs: { lista: true }, cols: null, grp: 'auto', sign: 'none', fmt: 'pdf', blank: 0, title: '', busy: false };

  // ── dadus: lista kategoria + grupu Field Visit + tópiku ──
  async function load(force) {
    if (H.rows && !force) return;
    if (!window.lmsmPk) throw new Error('Presiza bloku lista kategoria (👥 Partisipante).');
    await window.lmsmPk.load(force);
    const d = window.lmsmPk.data(), fvm = {};
    let fv = [];
    try { fv = ((await api('getPrezensa', null)) || {}).fv || []; } catch (e) { fv = []; }
    fv.forEach(g => g.rows.forEach(r => { if (r[1]) fvm[key(r[1])] = { grp: g.name, site: Number(r[6]) === 0 ? 'Responsavel Prinsipál' : 'Sítiu ' + r[6], role: r[7] || '', r: r }; }));
    const rows = [], seen = {};
    Object.keys(CAT).forEach(c => (d.lists[c] || []).forEach(x => {
      if (x.blank || !x.name) return;
      const f = fvm[key(x.name)] || {}; seen[key(x.name)] = 1;
      rows.push({ id: c + '|' + x.key, c: c, x: x, name: x.name, sex: x.sex || '', cat: CATS1[c], lvl: LV[x.lvl] || x.lvl || '', school: x.school || '', mun: x.mun || '', klase: x.klase || '',
        disc: x.disc || x.discAuto || '', titles: (x.titles || []).join(' · '), unit: x.unit || FUN[c] || '', grp: f.grp || '', site: f.site || '', role: f.role || '', kontaktu: x.kontaktu || '' });
    }));
    const CM = { Kanorin: 'manan', Manorin: 'manorin', OC: 'oc', Staff: 'staff', 'Staff TLNCU': 'staff', 'Voluntáriu': 'vol' };
    Object.keys(fvm).forEach(k => { if (seen[k]) return; const f = fvm[k], r = f.r, c = CM[r[2]] || 'staff';
      rows.push({ id: 'fv|' + k, c: c, x: { name: r[1], school: r[4], sex: r[5] }, name: r[1], sex: r[5] || '', cat: r[2] || '', lvl: LV[r[3]] || r[3] || '', school: r[4] || '', mun: '', klase: '', disc: '', titles: '', unit: FUN[c] || r[4] || '', grp: f.grp, site: f.site, role: f.role, kontaktu: '' }); });
    H.rows = rows;
    let ov = typeof OC !== 'undefined' && OC.rows && OC.rows.length ? OC.rows : null;
    if (!ov) { try { ov = await api('getOverview'); } catch (e) { ov = []; } }
    H.topics = ov || [];
  }
  const pass = (r, skip) => H.cats[r.c] && FL.every(([f]) => f === skip || !H.f[f] || r[f] === H.f[f]) && (!H.q || key([r.name, r.school, r.titles, r.unit, r.mun].join(' ')).indexOf(key(H.q)) > -1);
  const chosen = () => (H.rows || []).filter(r => pass(r) && !H.off[r.id]);
  const catsOn = () => { const o = {}; chosen().forEach(r => o[r.c] = true); return o; };
  const PFX = { manan: 1, manorin: 2, oc: 3, staff: 4, vol: 5, juri: 6 };

  // ── tab ──
  function addTab() {
    if (!staff()) return;
    document.querySelectorAll('#app .tabs').forEach(t => {
      if (!t.querySelector('[data-at]') || t.querySelector('[data-dh]')) return;
      const b = document.createElement('button'); b.className = 'btn ' + (S.view === 'dh' ? '' : 'ghost'); b.setAttribute('data-dh', '1'); b.textContent = '📦 Download Hili';
      b.onclick = () => { open(); scrollTo(0, 0); }; t.appendChild(b);
    });
  }
  /** Loke ho hili ona: { cats:['manan'], grp:'Lene Cece', site, school, mun, disc, lvl, sex, q, docs:['lista','a4'] } */
  async function open(pre) {
    if (pre) {
      if (pre.cats) { H.cats = {}; pre.cats.forEach(c => H.cats[c] = true); }
      H.f = {}; FL.forEach(([f]) => { if (pre[f]) H.f[f] = pre[f]; }); H.q = pre.q || ''; H.off = {};
      if (pre.docs) { H.docs = {}; pre.docs.forEach(d => H.docs[d] = true); }
      if (pre.sign) H.sign = pre.sign; if (pre.grp && !pre.cats) Object.keys(CAT).forEach(c => H.cats[c] = c !== 'juri');
      H.title = ''; H.cols = null;
    }
    S.view = 'dh'; if (typeof hideBar === 'function') hideBar();
    const app = document.getElementById('app');
    app.innerHTML = (typeof roleTabs === 'function' ? roleTabs('dh') : '') + '<div class="card center"><div class="spin"></div>Karrega dadus…</div>';
    if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTab();
    try { await load(); } catch (e) { app.insertAdjacentHTML('beforeend', '<div class="card hint">⚠️ ' + E(e.message || e) + '</div>'); return; }
    if (S.view === 'dh') draw();
  }
  function autoCols() {
    const c = catsOn(), only = k => Object.keys(c).length === 1 && c[k];
    if (H.f.grp || H.sign === 'fv') return ['name', 'sex', 'cat', 'school', 'site', 'role'];
    if (only('manan')) return ['name', 'sex', 'lvl', 'school', 'mun', 'klase', 'disc'];
    if (only('manorin')) return ['name', 'sex', 'lvl', 'school', 'titles'];
    if (only('oc') || only('staff') || only('vol')) return ['name', 'sex', 'unit', 'kontaktu'];
    return ['name', 'sex', 'cat', 'school', 'unit'];
  }
  function autoTitle() {
    const c = Object.keys(catsOn()), p = [];
    if (H.f.grp) p.push('Field Visit ' + H.f.grp + (H.f.site ? ' – ' + H.f.site : ''));
    else p.push(c.length === 1 ? { manan: 'Kanorin Manán Na’in', manorin: 'Manorin Akompañante', oc: 'Komisaun Organizadora', staff: 'Staff TLNCU', vol: 'Voluntáriu', juri: 'Júri' }[c[0]] : 'Partisipante');
    ['school', 'disc', 'lvl', 'mun'].forEach(f => { if (H.f[f]) p.push(H.f[f]); });
    return 'Lista ' + p.join(' – ') + ' LMSM 2026';
  }
  function draw() {
    const app = document.getElementById('app'), y = scrollY, all = H.rows || [], L = all.filter(r => pass(r)), ch = L.filter(r => !H.off[r.id]), con = catsOn();
    const opts = f => [...new Set(all.filter(r => pass(r, f)).map(r => r[f]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt', { numeric: true }));
    const cols = H.cols || autoCols();
    app.innerHTML = (typeof roleTabs === 'function' ? roleTabs('dh') : '') + `
    <div class="card top"><h1>📦 Download Hili</h1><p class="muted" style="margin:0">Hili ema ne’ebé Ita presiza (ezemplu Field Visit <b>Lene Cece</b>, ka Manán Na’in husi eskola ida), hili dokumentu, depois download de’it ida-ne’ebé hili – lista, poster, fixa avaliasaun, sertifikadu, ID kartaun no karta.</p></div>
    <div class="card"><div class="dhStep"><b class="n">1</b><b>Hili ema</b><span class="muted" style="margin-left:auto">${ch.length} hili husi ${L.length}</span></div>
      <div class="dhChips">${Object.keys(CAT).map(c => `<label class="${H.cats[c] ? 'on' : ''}"><input type="checkbox" data-hc="${c}" ${H.cats[c] ? 'checked' : ''}>${CAT[c]} <small class="muted">${all.filter(r => r.c === c).length}</small></label>`).join('')}</div>
      <div class="filters" style="margin-top:10px">
        <div><label for="dhQ">🔎 Buka</label><input id="dhQ" type="text" value="${E(H.q)}" placeholder="Naran, eskola, tópiku…"></div>
        ${FL.map(([f, l]) => { const o = opts(f); return o.length ? `<div><label>${l}</label><select data-hf="${f}" class="${H.f[f] ? 'filled' : ''}"><option value="">Hotu</option>${o.map(v => `<option ${H.f[f] === v ? 'selected' : ''}>${E(v)}</option>`).join('')}</select></div>` : ''; }).join('')}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0"><button class="btn sm ghost" id="dhAll">☑ Hili hotu</button><button class="btn sm ghost" id="dhNone">☐ Hamoos marka hotu</button><button class="btn sm ghost" id="dhClr">✕ Hamoos filtru</button><button class="btn sm ghost" id="dhRef">↻ Atualiza dadus</button></div>
      <div class="dhWrap"><table class="dhTbl"><thead><tr><th style="width:34px"><input type="checkbox" id="dhAllCk" ${ch.length && ch.length === L.length ? 'checked' : ''}></th><th>No</th><th>Naran</th><th>Kategoria</th><th>Eskola / Komisaun</th><th>Grupu · Sítiu</th></tr></thead>
        <tbody>${L.map((r, i) => `<tr class="${H.off[r.id] ? 'off' : ''}"><td><input type="checkbox" data-hr="${E(r.id)}" ${H.off[r.id] ? '' : 'checked'}></td><td>${i + 1}</td><td><b>${E(r.name)}</b>${r.disc ? `<br><small class="muted">${E(r.disc)}</small>` : ''}</td><td>${E(r.cat)}${r.lvl ? ' · ' + E(r.lvl) : ''}</td><td>${E(r.school || r.unit)}</td><td>${E([r.grp, r.site].filter(Boolean).join(' · '))}</td></tr>`).join('') || '<tr><td colspan="6" class="muted" style="text-align:center;padding:16px">Laiha ema ba filtru ne’e.</td></tr>'}</tbody></table></div></div>
    <div class="card"><div class="dhStep"><b class="n">2</b><b>Hili dokumentu</b></div>
      <div class="dhDocs">${DOCS.map(([k, l, s, ok]) => { const can = ok(con); return `<label class="${!can ? 'off' : H.docs[k] ? 'on' : ''}"><input type="checkbox" data-hd="${k}" ${can && H.docs[k] ? 'checked' : ''} ${can ? '' : 'disabled'}><div><b>${l}</b><span>${s}</span></div></label>`; }).join('')}</div>
      ${H.docs.lista ? `<div class="dhOpt">
        <div style="grid-column:1/-1"><label>Títulu lista</label><input id="dhTt" type="text" value="${E(H.title || autoTitle())}"></div>
        <div><label>Formatu</label><select id="dhFm"><option value="pdf" ${H.fmt === 'pdf' ? 'selected' : ''}>📕 PDF</option><option value="docx" ${H.fmt === 'docx' ? 'selected' : ''}>📝 Word (bele hadi’a)</option></select></div>
        <div><label>Agrupa tuir</label><select id="dhGr">${[['auto', 'Automátiku'], ['none', 'Laiha (lista ida)'], ['grpsite', 'Grupu + Sítiu Field Visit'], ['school', 'Eskola'], ['cat', 'Kategoria'], ['lvl', 'Nivel'], ['disc', 'Dixiplina'], ['mun', 'Munisípiu']].map(o => `<option value="${o[0]}" ${H.grp === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>
        <div><label>Koluna asinatura</label><select id="dhSg">${[['none', 'Laiha'], ['one', 'Asinatura (1)'], ['fv', 'Partida + Fila (Field Visit)'], ['days', 'Dezembru Loron 2 – 5']].map(o => `<option value="${o[0]}" ${H.sign === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>
        <div><label>Liña mamuk iha okos</label><select id="dhBl">${[0, 3, 5, 10].map(n => `<option ${H.blank === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div style="grid-column:1/-1"><label>Koluna iha lista</label><div class="dhChips">${COLS.map(([k, l]) => `<label class="${cols.indexOf(k) > -1 ? 'on' : ''}"><input type="checkbox" data-hk="${k}" ${cols.indexOf(k) > -1 ? 'checked' : ''}>${l}</label>`).join('')}</div></div></div>` : ''}
    </div>
    <div class="card"><div class="dhStep"><b class="n">3</b><b>Download</b></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn" id="dhGo" ${ch.length ? '' : 'disabled'}>📦 Download dokumentu hili (${ch.length} ema)</button>
        ${H.docs.lista ? '<button class="btn ghost" id="dhLs">👁 Haree / hadi’a lista de’it</button>' : ''}<span id="dhMsg" class="muted"></span></div>
      <div class="mdProg" id="dhPr" style="display:none"><i></i></div>
      <p class="muted" style="font-size:12.5px;margin:8px 0 0">Dokumentu ida de’it → loke iha janela haree (bele hadi’a / imprime). Dokumentu barak → ZIP ida ho folder ba kada tipu.</p></div>`;
    if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTab();
    scrollTo(0, y);
    const $ = id => document.getElementById(id);
    app.querySelectorAll('[data-hc]').forEach(el => el.onchange = () => { H.cats[el.dataset.hc] = el.checked; H.cols = null; H.title = ''; draw(); });
    app.querySelectorAll('[data-hf]').forEach(el => el.onchange = () => { H.f[el.dataset.hf] = el.value; if (el.dataset.hf === 'grp') H.f.site = ''; H.cols = null; H.title = ''; draw(); });
    app.querySelectorAll('[data-hr]').forEach(el => el.onchange = () => { if (el.checked) delete H.off[el.dataset.hr]; else H.off[el.dataset.hr] = 1; draw(); });
    app.querySelectorAll('[data-hd]').forEach(el => el.onchange = () => { H.docs[el.dataset.hd] = el.checked; draw(); });
    app.querySelectorAll('[data-hk]').forEach(el => el.onchange = () => { const c = (H.cols || autoCols()).slice(); const k = el.dataset.hk; if (el.checked) c.push(k); else c.splice(c.indexOf(k), 1);
      H.cols = COLS.map(z => z[0]).filter(z => c.indexOf(z) > -1); draw(); });
    const qi = $('dhQ'); qi.oninput = e => { H.q = e.target.value; clearTimeout(H.qt); H.qt = setTimeout(() => { draw(); const n = $('dhQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); };
    $('dhAll').onclick = () => { L.forEach(r => delete H.off[r.id]); draw(); };
    $('dhNone').onclick = () => { L.forEach(r => H.off[r.id] = 1); draw(); };
    $('dhAllCk').onchange = e => { L.forEach(r => { if (e.target.checked) delete H.off[r.id]; else H.off[r.id] = 1; }); draw(); };
    $('dhClr').onclick = () => { H.f = {}; H.q = ''; H.off = {}; H.cols = null; H.title = ''; draw(); };
    $('dhRef').onclick = async () => { try { await load(true); } catch (e) { self.lmsmErr && lmsmErr(e, 'dadus-haree:140'); } draw(); };
    if ($('dhTt')) { $('dhTt').oninput = e => { H.title = e.target.value; }; $('dhFm').onchange = e => { H.fmt = e.target.value; }; $('dhGr').onchange = e => { H.grp = e.target.value; };
      $('dhSg').onchange = e => { H.sign = e.target.value; H.cols = H.cols || null; draw(); }; $('dhBl').onchange = e => { H.blank = Number(e.target.value); }; }
    $('dhGo').onclick = () => go(false);
    if ($('dhLs')) $('dhLs').onclick = () => go(true);
  }

  // ── kria dokumentu ──
  const b64u8 = b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  const safe = s => String(s || '').replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
  const blobU8 = async b => new Uint8Array(await b.arrayBuffer());
  async function listaFile(rows) {
    const cols = H.cols || autoCols(), G = {}, order = [];
    const gk = H.grp === 'auto' ? (H.f.grp || rows.some(r => r.grp) && (H.sign === 'fv') ? 'grpsite' : 'none') : H.grp;
    const gname = r => gk === 'grpsite' ? (r.grp ? r.grp + ' – ' + (r.site || '–') : 'La iha grupu') : gk === 'none' ? '' : (r[gk] || '–');
    const srt = rows.slice().sort((a, b) => (gk === 'grpsite' ? String(gname(a)).localeCompare(String(gname(b)), 'pt', { numeric: true }) : 0) ||
      (PFX[a.c] - PFX[b.c]) || String(a.school).localeCompare(String(b.school)) || a.name.localeCompare(b.name));
    srt.forEach(r => { const g = gname(r); if (!G[g]) { G[g] = []; order.push(g); } G[g].push(cols.map(k => r[k])); });
    if (gk !== 'grpsite') order.sort((a, b) => a.localeCompare(b, 'pt', { numeric: true }));
    const filt = FL.filter(([f]) => H.f[f]).map(([f, l]) => l + ': ' + H.f[f]).concat(H.q ? ['Buka: ' + H.q] : []).join(' · ');
    const r = await api('exportListaHili', { fmt: H.fmt, title: H.title || autoTitle(), filtru: filt, head: cols.map(k => COLS.find(z => z[0] === k)[1]),
      w: cols.map(k => COLS.find(z => z[0] === k)[2]), groups: order.map(g => ({ name: g, rows: G[g] })), sign: H.sign, blank: H.blank });
    return { name: r.name, mime: r.mime, u8: b64u8(r.b64), dir: '1. Lista' };
  }
  function topicsOf(rows) {
    const T = typeof posterList === 'function' ? (posterList() || []) : [];
    const pool = (T.length ? T : H.topics).filter(p => !p.result || /^pasa/i.test(p.result));
    const out = [], seen = {};
    rows.filter(r => r.c === 'manan').forEach(r => (r.x.titles || []).forEach(t => {
      const tk = key(t), p = pool.find(p => key(p.title) === tk && key(p.school) === key(r.school)) || pool.find(p => key(p.title) === tk);
      if (p && !seen[p.id || tk]) { seen[p.id || tk] = 1; out.push(p); }
    }));
    return out;
  }
  async function go(onlyList) {
    if (H.busy) return; H.busy = true;
    const rows = chosen(), msg = t => { const m = document.getElementById('dhMsg'); if (m) m.textContent = t; };
    const bar = document.getElementById('dhPr'), prog = (a, b) => { if (!bar) return; bar.style.display = 'block'; bar.firstElementChild.style.width = Math.round(a / Math.max(1, b) * 100) + '%'; };
    const files = [], warn = [];
    const docs = onlyList ? { lista: true } : Object.assign({}, H.docs), con = catsOn();
    DOCS.forEach(([k, , , ok]) => { if (!ok(con)) delete docs[k]; });
    const steps = Object.keys(docs).filter(k => docs[k]); let st = 0;
    try {
      if (!rows.length) throw new Error('Hili ema uluk.');
      if (!steps.length) throw new Error('Hili dokumentu ida uluk.');
      if (docs.lista) { msg('📋 Kria lista…'); prog(st, steps.length); files.push(await listaFile(rows)); st++; }
      if (docs.a4 || docs.pkg) {
        const T = topicsOf(rows);
        if (!T.length) warn.push('Laiha tópiku PASA ba kanorin hili');
        if (docs.a4) {
          if (typeof window.lmsmPosterA4 !== 'function') warn.push('Poster A4: bloku poster A4 la iha');
          else { if (typeof ensureStudents === 'function') { try { await ensureStudents(); } catch (e) { self.lmsmErr && lmsmErr(e, 'dadus-haree:191'); } }
            const cv = document.createElement('canvas');
            for (let i = 0; i < T.length; i++) { msg('🖼 Poster A4 ' + (i + 1) + ' / ' + T.length + '…'); prog(st + i / T.length, steps.length);
              try { await window.lmsmPosterA4(cv, T[i]); files.push({ name: 'Poster A4 - ' + safe(T[i].school + ' - ' + T[i].title) + '.png', mime: 'image/png', u8: await blobU8(await new Promise(r => cv.toBlob(r, 'image/png'))), dir: '2. Poster A4' }); }
              catch (e) { warn.push('Poster ' + T[i].title + ': ' + (e.message || e)); } } }
          st++;
        }
        if (docs.pkg) {
          if (typeof window.lmsmPkg !== 'function') warn.push('Poster + Fixa Avaliasaun: bloku la iha');
          else for (let i = 0; i < T.length; i++) { msg('📦 Poster + Fixa Avaliasaun ' + (i + 1) + ' / ' + T.length + '…'); prog(st + i / T.length, steps.length);
            try { const r = await window.lmsmPkg(T[i]); files.push({ name: r.name, mime: 'application/pdf', u8: b64u8(r.b64), dir: '3. Poster + Fixa Avaliasaun' }); }
            catch (e) { warn.push('Fixa avaliasaun ' + T[i].title + ': ' + (e.message || e)); } }
          st++;
        }
      }
      if (docs.sert || docs.id) {
        const stu = rows.filter(r => r.c === 'manan' || r.c === 'manorin'), oth = rows.filter(r => ['oc', 'staff', 'vol'].indexOf(r.c) > -1);
        let SL = null, KO = null;
        if (stu.length && window.lmsmSertMk) { try { SL = await window.lmsmSertMk.list(); } catch (e) { warn.push('Lista sertifikadu: ' + (e.message || e)); } }
        if (oth.length && window.lmsmSertKO) { try { KO = await window.lmsmSertKO.load(); } catch (e) { warn.push('Lista sertifikadu KO: ' + (e.message || e)); } }
        const grpS = {}, grpK = {};
        stu.forEach(r => { const kind = r.c === 'manan' ? 'kanorin' : 'manorin', L = SL && SL[kind] || [];
          const hit = L.find(x => [x.name, x.orig].some(v => key(v) === key(r.name))) || { name: r.name, school: r.school };
          (grpS[kind] = grpS[kind] || []).push(hit); });
        oth.forEach(r => { if (!KO) return; const t = Object.keys(KO.lists || {}).find(t => (KO.lists[t] || []).some(p => key(p.name) === key(r.name)));
          if (!t) { warn.push('Sertifikadu / ID KO: ' + r.name + ' la iha lista 🏅'); return; } (grpK[t] = grpK[t] || []).push(KO.lists[t].find(p => key(p.name) === key(r.name))); });
        const lbl = { kanorin: 'Kanorin', manorin: 'Manorin' };
        for (const k of Object.keys(grpS)) {
          const P = grpS[k], tt = 'LMSM 2026 - ' + lbl[k] + ' (' + P.length + ')';
          if (docs.sert) { msg('🎓 Sertifikadu ' + lbl[k] + '…'); try { files.push({ name: 'Sertifikadu ' + tt + '.pdf', mime: 'application/pdf', u8: new Uint8Array(await window.lmsmSertMk.pdf(k, P, 'Sertifikadu ' + tt)), dir: '4. Sertifikadu' }); } catch (e) { warn.push('Sertifikadu ' + lbl[k] + ': ' + (e.message || e)); } }
          if (docs.id) { msg('🪪 ID kartaun ' + lbl[k] + '…'); try { files.push({ name: 'ID Kartaun ' + tt + '.pdf', mime: 'application/pdf', u8: new Uint8Array(await window.lmsmSertMk.id(k, P, 'ID Kartaun ' + tt, true)), dir: '5. ID Kartaun' }); } catch (e) { warn.push('ID ' + lbl[k] + ': ' + (e.message || e)); } }
        }
        for (const t of Object.keys(grpK)) {
          const P = grpK[t], pre = (window.lmsmSertKO.pre || {})[t] || t, tt = 'LMSM 2026 - ' + pre + ' (' + P.length + ')';
          if (docs.sert) { msg('🎓 Sertifikadu ' + pre + '…'); try { files.push({ name: 'Sertifikadu ' + tt + '.pdf', mime: 'application/pdf', u8: new Uint8Array(await window.lmsmSertKO.cert(t, P.map(p => p.name), 'Sertifikadu ' + tt)), dir: '4. Sertifikadu' }); } catch (e) { warn.push('Sertifikadu ' + pre + ': ' + (e.message || e)); } }
          if (docs.id && KO.idOf && KO.idOf[t]) { msg('🪪 ID kartaun ' + pre + '…'); try { files.push({ name: 'ID Kartaun ' + tt + '.pdf', mime: 'application/pdf', u8: new Uint8Array(await window.lmsmSertKO.id(t, P, 'ID Kartaun ' + tt, true)), dir: '5. ID Kartaun' }); } catch (e) { warn.push('ID ' + pre + ': ' + (e.message || e)); } }
        }
        st += (docs.sert ? 1 : 0) + (docs.id ? 1 : 0);
      }
      if (docs.karta) {
        if (typeof window.lmsmKartaMake !== 'function') warn.push('Karta: bloku Karta la iha');
        else {
          let KL = null; try { KL = await api('getKartaList'); } catch (e) { warn.push('Karta: ' + (e.message || e)); }
          const jobs = [], seenS = {};
          if (KL) rows.forEach(r => {
            if (r.c === 'manan' || r.c === 'manorin') {
              const s = (KL.schools || []).find(s => key(s.school) === key(r.school)); if (!s) return;
              if (s.uni) { if (r.c === 'manan') jobs.push({ o: { kind: 'inanaman', school: s.school, student: r.name }, lbl: 'Karta inan-aman ' + r.name }); }
              else if (!seenS[s.school]) { seenS[s.school] = 1; jobs.push({ o: { kind: 'eskola', school: s.school }, lbl: 'Karta diretór ' + s.school }); }
            } else if (r.c === 'oc' || r.c === 'vol') jobs.push({ o: { kind: 'oc', name: r.name }, lbl: 'Karta inan-aman KO ' + r.name });
          });
          for (let i = 0; i < jobs.length; i++) { msg('✉️ ' + jobs[i].lbl + ' (' + (i + 1) + ' / ' + jobs.length + ')…'); prog(st + i / jobs.length, steps.length);
            try { const f = await window.lmsmKartaMake(jobs[i].o, 'pdf'); files.push(Object.assign(f, { dir: '6. Karta' })); } catch (e) { warn.push(jobs[i].lbl + ': ' + (e.message || e)); } }
          if (!jobs.length) warn.push('Karta: laiha karta ba ema hili');
          st++;
        }
      }
      prog(1, 1);
      if (!files.length) throw new Error('Laiha dokumentu kria. ' + warn.join(' · '));
      if (files.length === 1) {
        const f = files[0];
        if (window.lmsmPreview && !/^image\//.test(f.mime)) window.lmsmPreview({ name: f.name, mime: f.mime, u8: f.u8 });
        else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([f.u8], { type: f.mime })); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 800); }
      } else {
        msg('🗜 Kria ZIP…');
        if (typeof JSZip === 'undefined') await loadScript('vendor/jszip@3.10.1/jszip.min.js');
        const zip = new JSZip(), used = {};
        files.forEach(f => { let p = f.dir + '/' + safe(f.name.replace(/\.[^.]+$/, '')) + (f.name.match(/\.[^.]+$/) || [''])[0]; while (used[p]) p = p.replace(/(\.[^.]+)$/, '_$1'); used[p] = 1; zip.file(p, f.u8, { binary: true }); });
        if (warn.length) zip.file('LEE-HAU.txt', 'Nota:\r\n' + warn.join('\r\n'));
        const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 }, platform: 'DOS', mimeType: 'application/zip' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = safe(H.title || autoTitle()) + ' (' + files.length + ' file).zip'; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 1000);
      }
      msg('✅ File ' + files.length + ' prontu' + (warn.length ? ' · ⚠️ ' + warn.slice(0, 3).join(' · ') + (warn.length > 3 ? ' …' : '') : ''));
    } catch (e) { msg('⚠️ ' + (e.message || e)); }
    H.busy = false; setTimeout(() => { if (bar) bar.style.display = 'none'; }, 1500);
  }

  window.lmsmDH = { open: open };
  const app0 = document.getElementById('app');
  if (app0) new MutationObserver(() => { try { addTab(); } catch (e) { console.warn('LMSM download hili', e); } }).observe(app0, { childList: true });
  addTab();
})();
