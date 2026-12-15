/* ═════════ LMSM – Tambahan: lista partisipante tuir kategoria iha tab "👥 Partisipante" (Admin + Komisaun) ═════════
   Butaun kategoria: 📋 Lista Rejistu (hotu) · 🏆 Manán Na’in · 👩‍🏫 Manorin Akompañante · 🗂️ OC · 🏛️ Staff TLNCU · ⚖️ Júri · 🤝 Voluntáriu.
   Admin bele hadia / aumenta / hamoos; Komisaun haree de'it. Download Word / PDF (watermark) no Excel / CSV (Admin).
   Tabela "Lista Rejistu" tuan la muda. Needs zz_ListaKategoria.gs (getPartKat, savePartKat, exportPartKat). Paste right BEFORE </body>. */
(function () {
  if (typeof S === 'undefined' || typeof api !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const key = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const staff = () => S.token && S.boot && (S.boot.role === 'ADMIN' || S.boot.role === 'OC');
  const adm = () => S.boot && S.boot.role === 'ADMIN';
  const CATS = [{ k: 'all', i: '📋', l: 'Lista Rejistu (hotu)' }, { k: 'manan', i: '🏆', l: 'Manán Na’in', one: 'kanorin' },
    { k: 'manorin', i: '👩‍🏫', l: 'Manorin Akompañante', one: 'manorin' }, { k: 'oc', i: '🗂️', l: 'KO', one: 'membru KO' },
    { k: 'staff', i: '🏛️', l: 'Staff TLNCU', one: 'staff' }, { k: 'juri', i: '⚖️', l: 'Juri', one: 'juri' }, { k: 'vol', i: '🤝', l: 'Voluntáriu', one: 'voluntáriu' }];
  const LV = { EBC: 'EBC', ESGP: 'ESGP', UNI: 'Universidade' };
  const LVN = { EBC: 'Ensinu Báziku Siklu 3 (EBC)', ESGP: 'Ensinu Sekundáriu (ESGP)', UNI: 'Ensinu Superiór (Universidade)' };
  const COLS = {
    manan: [['name', 'Naran Kompletu'], ['sex', 'Seksu'], ['lvl', 'Nivel'], ['school', 'Eskola / Instituisaun'], ['mun', 'Munisípiu'], ['klase', 'Klase'], ['disc', 'Dixiplina'], ['titles', 'Tópiku PASA'], ['kontaktu', 'Kontaktu']],
    manorin: [['name', 'Naran Kompletu'], ['sex', 'Seksu'], ['lvl', 'Nivel'], ['school', 'Eskola / Instituisaun'], ['titles', 'Tópiku PASA'], ['kontaktu', 'Kontaktu'], ['email', 'Email']],
    oc: [['name', 'Naran Kompletu'], ['sex', 'Seksu'], ['unit', 'Komisaun'], ['kontaktu', 'Kontaktu'], ['email', 'Email'], ['nota', 'Nota']],
    staff: [['name', 'Naran Kompletu'], ['sex', 'Seksu'], ['unit', 'Funsaun'], ['kontaktu', 'Kontaktu'], ['email', 'Email'], ['nota', 'Nota']],
    vol: [['name', 'Naran Kompletu'], ['sex', 'Seksu'], ['unit', 'Instituisaun / Funsaun'], ['kontaktu', 'Kontaktu'], ['email', 'Email'], ['nota', 'Nota']],
    juri: [['name', 'Naran Kompletu'], ['sex', 'Seksu'], ['unit', 'Profisaun'], ['disc', 'Dixiplina'], ['n', 'Avalia'], ['kontaktu', 'Kontaktu'], ['email', 'Email']]
  };
  const DESC = {
    manan: 'Kanorin husi tópiku PASA (Formuláriu Rejistrasaun) + kanorin ne’ebé Admin aumenta. Naran ne’ebé hadi’a iha ne’e uza iha sertifikadu, ID kartaun, karta, Field Visit, lista prezensa, poster no relatóriu. Dixiplina tuir tópiku PASA (Biolojia, Fízika, Jeolojia, Kímika, Matemátika) – Admin bele troka iha ✏️.',
    manorin: 'Manorin akompañante husi tópiku PASA (Formuláriu Rejistrasaun, la inklui manorin universidade) + manorin ne’ebé Admin aumenta. Naran ne’ebé hadi’a uza iha fatin hotu (sertifikadu, ID kartaun, karta, Field Visit, prezensa).',
    oc: 'Komisaun Organizadora – lista hanesan iha 🧭 Field Visit, 📋 Prezensa no 🏅 Sertifikadu & ID KO (tab “Field Visit – Staff”).',
    staff: 'Staff TLNCU – lista hanesan iha 🧭 Field Visit, 📋 Prezensa no 🏅 Sertifikadu & ID OC.',
    vol: 'Voluntáriu – lista hanesan iha 🧭 Field Visit, 📋 Prezensa no 🏅 Sertifikadu & ID OC.',
    juri: 'Júri ne’ebé avalia tópiku + juri ativu iha tab “Juri”. Naran no profisaun ne’ebé hadi’a mós atualiza tab “Juri” (karta juri uza naran foun). Email no dixiplina asesu aplikasaun la muda iha ne’e.'
  };
  const K = { d: null, at: 0, cat: 'manan', q: '', sx: '', sub: '', dc: '', pending: null, f: {}, so: null, st: '' };
  // filtru adisionál (hanesan Lista Rejistu) – koluna ho valór
  const FX = { manan: [['mun', 'Munisípiu'], ['school', 'Naran Eskola'], ['klase', 'Klase']], manorin: [['school', 'Naran Eskola']],
    oc: [], staff: [['unit', 'Funsaun']], vol: [['unit', 'Instituisaun / Funsaun']], juri: [['unit', 'Profisaun']] };
  const isNew = x => x.src === 'extra' || x.src === 'manual';
  const sv = (x, f) => f === 'titles' ? (x.titles || []).join(' ') : f === 'lvl' ? (LV[x.lvl] || x.lvl || '') : f === 'n' ? ('0000' + (Number(x.n) || 0)).slice(-5) : String(x[f] == null ? '' : x[f]);
  const DISCS = ['Biolojia', 'Fízika', 'Jeolojia', 'Kímika', 'Matemátika'];
  const discOf = x => String(x.disc || '').split(' · ').filter(Boolean);
  const named = L => (L || []).filter(x => !x.blank);
  const grp = x => K.cat === 'oc' ? (x.unit ? 'Komisaun ' + x.unit : 'Komisaun Organizadora') : (K.cat === 'manan' || K.cat === 'manorin') ? (LVN[x.lvl] || 'Seluk') : '';

  async function load(force) {
    if (!force && K.d && Date.now() - K.at < 110000) return K.d;
    if (K.pending) return K.pending;
    K.pending = api('getPartKat').then(r => { K.d = r; K.at = Date.now(); return r; }).finally(() => { K.pending = null; });
    return K.pending;
  }

  // ── butaun kategoria ──
  function bar(cur) {
    return '<div class="pkBar" id="pkBar">' + CATS.map(c => `<button type="button" class="pkChip ${cur === c.k ? 'on' : ''}" data-pk="${c.k}">${c.i} ${E(c.l)}${c.k !== 'all' && K.d && K.d.lists[c.k] ? ' <b>' + named(K.d.lists[c.k]).length + '</b>' : ''}</button>`).join('') + '</div>';
  }
  function bindBar(root) { root.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => go(b.dataset.pk)); }
  function go(k) {
    if (k === 'all') { if (S.view === 'part') return; const b = document.querySelector('#app [data-pt]'); if (b) b.click(); return; }
    if (K.cat !== k) { K.q = ''; K.sx = ''; K.sub = ''; K.dc = ''; K.f = {}; K.so = null; K.st = ''; }
    K.cat = k; render(); scrollTo(0, 0);
  }
  /** Tab "Lista Rejistu" tuan: tau butaun kategoria iha okos tab sira. */
  function inject() {
    if (!staff()) return;
    const app = document.getElementById('app'); if (!app) return;
    if (S.view === 'part') {
      if (app.querySelector('#pkBar')) return;
      const tabs = app.querySelector('.tabs'); if (!tabs) return;
      tabs.insertAdjacentHTML('afterend', bar('all')); bindBar(app);
      if (!K.d && !K.pending) load().then(() => { const b = document.getElementById('pkBar'); if (b && S.view === 'part') { b.outerHTML = bar('all'); bindBar(document.getElementById('app')); } }).catch(e => { self.lmsmErr && lmsmErr(e, 'lista-kategoria:68'); });
    } else if (S.view === 'partK') {
      const b = app.querySelector('[data-pt]'); if (b && b.classList.contains('ghost')) b.classList.remove('ghost');
    }
  }

  // ── ekran kategoria ──
  async function render() {
    S.view = 'partK'; if (typeof hideBar === 'function') hideBar();
    const app = document.getElementById('app');
    if (!K.d) {
      app.innerHTML = (typeof roleTabs === 'function' ? roleTabs('part') : '') + bar(K.cat) + '<div class="card center"><div class="spin"></div>Karrega lista…</div>';
      if (typeof bindAdminTabs === 'function') bindAdminTabs(); bindBar(app);
      try { await load(); } catch (e) { app.insertAdjacentHTML('beforeend', '<div class="card hint">⚠️ ' + E(e.message || e) + '</div>'); return; }
      if (S.view !== 'partK') return;
    }
    draw();
    if (Date.now() - K.at > 60000) load(true).then(() => { if (S.view === 'partK' && !document.getElementById('modal').innerHTML) draw(true); }).catch(e => { self.lmsmErr && lmsmErr(e, 'lista-kategoria:85'); });
  }
  function list() {
    const q = key(K.q);
    const out = (K.d.lists[K.cat] || []).filter(x => (!K.sx || (K.sx === '-' ? !x.blank && !x.sex : x.sex === K.sx)) && (!K.sub || grp(x) === K.sub) &&
      (!K.dc || K.cat !== 'manan' || (K.dc === '-' ? !x.blank && !discOf(x).length : discOf(x).indexOf(K.dc) > -1)) &&
      (FX[K.cat] || []).every(([f]) => !K.f[f] || String(x[f] || '') === K.f[f]) &&
      (!K.st || (K.st === 'new' ? isNew(x) : K.st === 'ed' ? x.edited : !isNew(x) && !x.edited)) &&
      (!q || key([x.name, x.school, x.unit, x.disc, x.mun, x.kontaktu, x.email, x.nota, (x.titles || []).join(' ')].join(' ')).indexOf(q) > -1));
    if (!K.so) return out;
    const [f, dir] = K.so;
    return out.map((x, i) => [x, i]).sort((A, B) => String(grp(A[0])).localeCompare(String(grp(B[0]))) ||
      dir * sv(A[0], f).localeCompare(sv(B[0], f), 'pt', { numeric: true, sensitivity: 'base' }) || A[1] - B[1]).map(z => z[0]);
  }
  function cell(x, f) {
    if (f === 'name') return x.blank ? '<span class="pkPh">(naran seidauk iha)</span>' : `<b>${E(x.name)}</b>` +
      (x.edited ? ` <span class="pkTag" title="Naran orijinál: ${E(x.orig)}">✏️ hadi’a</span>` : '') + (x.src === 'extra' || x.src === 'manual' ? ' <span class="pkTag n">➕ foun</span>' : '');
    if (f === 'titles') return (x.titles || []).length ? E(x.titles.join(' · ')) : '<span class="pkPh">–</span>';
    if (f === 'lvl') return x.lvl ? E(LV[x.lvl] || x.lvl) : '<span class="pkPh">–</span>';
    if (f === 'n') return x.src === 'manual' ? '<span class="pkPh">–</span>' : E(x.n) + (x.pasa ? ` <span class="pkTag n">PASA ${E(x.pasa)}</span>` : '');
    const v = x[f]; return v === '' || v == null ? '<span class="pkPh">–</span>' : E(v);
  }
  function draw(quiet) {
    const y = scrollY, app = document.getElementById('app'), c = CATS.find(z => z.k === K.cat), all = K.d.lists[K.cat] || [], L = list(), N = named(all), cols = COLS[K.cat];
    const fe = N.filter(x => x.sex === 'Feto').length, ma = N.filter(x => x.sex === 'Mane').length, nos = N.length - fe - ma, bl = all.length - N.length;
    const groups = [...new Set(all.map(grp).filter(Boolean))];
    const kx = [];
    if (K.cat === 'manan' || K.cat === 'manorin') ['EBC', 'ESGP', 'UNI'].forEach(l => { const n = N.filter(x => x.lvl === l).length; if (n) kx.push([n, LV[l]]); });
    if (K.cat === 'juri') kx.push([N.reduce((s, x) => s + (Number(x.n) || 0), 0), 'Avaliasaun']);
    if (K.cat === 'oc') kx.push([groups.length, 'Komisaun']);
    let rows = '', g0 = null, n = 0;
    L.forEach(x => {
      const g = grp(x);
      if (g && g !== g0) { g0 = g; rows += `<tr class="pkG"><td colspan="${cols.length + 2}">${E(g)} · ${L.filter(z => grp(z) === g).length}</td></tr>`; }
      rows += `<tr class="${isNew(x) ? 'lmNew' : x.edited ? 'lmEd' : ''}"><td class="pkAct lmNoPrint">${adm() ? `<button type="button" class="btn ghost sm" data-ped="${E(x.key)}" title="Hadi’a">✏️</button>` : ''}</td><td>${++n}</td>${cols.map(([f]) => `<td>${cell(x, f)}</td>`).join('')}</tr>`;
    });
    app.innerHTML = (typeof roleTabs === 'function' ? roleTabs('part') : '') + bar(K.cat) + `
    <div class="card top"><h1>${c.i} ${E(c.l)}</h1>
      <p class="muted" style="margin:0">${E(DESC[K.cat])}</p>
      <div class="ptKpi">
        <div><b>${N.length}</b>Totál</div>
        <div class="g ${K.sx === 'Feto' ? 'on' : ''}" data-sx="Feto"><b>${fe}</b>Feto</div><div class="g ${K.sx === 'Mane' ? 'on' : ''}" data-sx="Mane"><b>${ma}</b>Mane</div>
        ${nos ? `<div class="g ${K.sx === '-' ? 'on' : ''}" data-sx="-"><b>${nos}</b>Seksu seidauk iha</div>` : ''}
        ${kx.map(k => `<div class="g"><b>${E(k[0])}</b>${E(k[1])}</div>`).join('')}
        ${bl ? `<div class="g"><b>${bl}</b>Fatin mamuk (naran seidauk iha)</div>` : ''}
      </div>
    </div>
    <div class="card">
      <div class="filters">
        <div><label for="pkQ">🔎 Buka (naran, eskola, kontaktu…)</label><input id="pkQ" type="text" value="${E(K.q)}" placeholder="Buka…"></div>
        <div><label for="pkSx">Seksu</label><select id="pkSx"><option value="">Hotu</option>${[['Feto', 'Feto'], ['Mane', 'Mane'], ['-', 'Seidauk iha']].map(o => `<option value="${o[0]}" ${K.sx === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>
        ${K.cat === 'manan' ? `<div><label for="pkDc">Dixiplina</label><select id="pkDc"><option value="">Hotu</option>${(K.d.discs || DISCS).map(o => `<option ${K.dc === o ? 'selected' : ''}>${E(o)}</option>`).join('')}<option value="-" ${K.dc === '-' ? 'selected' : ''}>Seidauk iha</option></select></div>` : ''}
        ${(FX[K.cat] || []).map(([f, l]) => { const ov = [...new Set(all.map(x => String(x[f] || '')).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt', { numeric: true }));
          return ov.length > 1 ? `<div><label>${E(l)}</label><select data-pkf="${f}" class="${K.f[f] ? 'filled' : ''}"><option value="">Hotu</option>${ov.map(o => `<option ${K.f[f] === o ? 'selected' : ''}>${E(o)}</option>`).join('')}</select></div>` : ''; }).join('')}
        <div><label for="pkSt">Status dadus</label><select id="pkSt" class="${K.st ? 'filled' : ''}">${[['', 'Hotu'], ['new', '➕ Foun (aumenta)'], ['ed', '✏️ Hadi’a ona'], ['orig', 'Orijinál']].map(o => `<option value="${o[0]}" ${K.st === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>
        ${groups.length > 1 ? `<div><label for="pkSub">${K.cat === 'oc' ? 'Komisaun' : 'Nivel'}</label><select id="pkSub"><option value="">Hotu</option>${groups.map(g => `<option ${K.sub === g ? 'selected' : ''}>${E(g)}</option>`).join('')}</select></div>` : ''}
      </div>
      <div class="ptTools">
        ${adm() ? `<button type="button" class="btn sm" id="pkAdd">➕ Aumenta ${E(c.one)}</button>
          <button type="button" class="btn ghost sm" data-pkx="docx">📝 Word</button><button type="button" class="btn ghost sm" data-pkx="pdf">📕 PDF</button>
          <button type="button" class="btn ghost sm" id="pkCsv">⬇ Excel / CSV</button>` : '<span class="muted">👁 Haree de’it – Admin mak bele hadi’a</span>'}
        <button type="button" class="btn sm" id="pkDh" title="Download lista + poster + dokumentu seluk ba ema hili">📦 Download hili</button>
        <button type="button" class="btn ghost sm" id="pkClr">✕ Hamoos filtru</button>
        <button type="button" class="btn ghost sm" id="pkRef">↻ Atualiza</button>
        <span class="muted" style="margin-left:auto;font-size:12px">Dadus to’o ${E(K.d.asof)}</span>
      </div>
      <p class="muted" style="margin:10px 0 0"><b>${L.length}</b> liña husi ${all.length}${adm() ? ' · klik ✏️ atu hadia' : ''} · klik títulu koluna atu sorta · <span class="lmLeg lmNew">➕ foun</span> <span class="lmLeg lmEd">✏️ hadi’a ona</span> (kór la sai iha imprime / download)</p>
      <div class="ptWrap"><table class="pt pkT"><thead><tr><th class="lmNoPrint">${adm() ? 'Hadia' : ''}</th><th>No</th>${cols.map(([f, h]) => `<th data-pks="${f}" style="cursor:pointer">${E(h)}${K.so && K.so[0] === f ? (K.so[1] > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr></thead>
        <tbody>${rows || `<tr><td colspan="${cols.length + 2}" class="muted" style="text-align:center;padding:20px">Laiha dadus ba filtru ne’e.</td></tr>`}</tbody></table></div>
    </div>`;
    if (typeof bindAdminTabs === 'function') bindAdminTabs();
    bindBar(app);
    if (quiet) scrollTo(0, y);
    app.querySelectorAll('[data-sx]').forEach(el => el.onclick = () => { K.sx = K.sx === el.dataset.sx ? '' : el.dataset.sx; draw(true); });
    const sx = document.getElementById('pkSx'); sx.onchange = () => { K.sx = sx.value; draw(true); };
    const sb = document.getElementById('pkSub'); if (sb) sb.onchange = () => { K.sub = sb.value; draw(true); };
    app.querySelectorAll('[data-pkf]').forEach(el => el.onchange = () => { K.f[el.dataset.pkf] = el.value; draw(true); });
    const stS = document.getElementById('pkSt'); if (stS) stS.onchange = () => { K.st = stS.value; draw(true); };
    app.querySelectorAll('[data-pks]').forEach(el => el.onclick = () => { const f = el.dataset.pks; K.so = K.so && K.so[0] === f ? (K.so[1] > 0 ? [f, -1] : null) : [f, 1]; draw(true); });
    document.getElementById('pkDh').onclick = () => { if (!window.lmsmDH) return; const LVR = { EBC: 'EBC', ESGP: 'ESGP', UNI: 'Universidade' };
      const lv = Object.keys(LVN).find(k => LVN[k] === K.sub);
      window.lmsmDH.open(Object.assign({ cats: [K.cat], q: K.q, sex: K.sx && K.sx !== '-' ? K.sx : '', disc: K.dc && K.dc !== '-' ? K.dc : '', lvl: lv ? LVR[lv] : '', unit: K.cat === 'oc' && K.sub ? K.sub.replace(/^Komisaun /, '') : '' }, K.f,
        { docs: K.cat === 'manan' ? ['lista', 'a4'] : ['lista'] })); scrollTo(0, 0); };
    document.getElementById('pkClr').onclick = () => { K.q = ''; K.sx = ''; K.sub = ''; K.dc = ''; K.f = {}; K.so = null; K.st = ''; draw(true); };
    const dc = document.getElementById('pkDc'); if (dc) dc.onchange = () => { K.dc = dc.value; draw(true); };
    const qi = document.getElementById('pkQ');
    qi.oninput = e => { K.q = e.target.value; const pos = e.target.selectionStart; clearTimeout(K.qt); K.qt = setTimeout(() => { draw(true); const q2 = document.getElementById('pkQ'); q2.focus(); q2.setSelectionRange(pos, pos); }, 250); };
    document.getElementById('pkRef').onclick = async e => { e.target.disabled = true; try { await load(true); } catch (x) { if (typeof toast === 'function') toast('⚠️ ' + (x.message || x)); } draw(true); };
    app.querySelectorAll('[data-ped]').forEach(b => b.onclick = () => form(all.find(x => x.key === b.dataset.ped)));
    if (adm()) {
      document.getElementById('pkAdd').onclick = () => form(null);
      document.getElementById('pkCsv').onclick = () => csv();
      app.querySelectorAll('[data-pkx]').forEach(b => b.onclick = () => exp(b, b.dataset.pkx));
    }
  }

  // ── formuláriu hadia / aumenta ──
  function form(x) {
    const add = !x, cat = K.cat, c = CATS.find(z => z.k === cat), stu = cat === 'manan' || cat === 'manorin';
    x = x || { key: '', src: cat === 'juri' ? 'manual' : stu ? 'extra' : 'staff', name: '', sex: '', school: '', unit: '', disc: '', kontaktu: '', email: '', nota: '', lvl: 'ESGP', klase: '', titles: [] };
    const rej = x.src === 'rej', jur = x.src === 'juri';
    const inp = (id, lab, v, o) => { o = o || {}; return `<div class="q"><label for="${id}">${lab}</label><input id="${id}" type="${o.type || 'text'}" value="${E(v)}" maxlength="${o.max || 150}"${o.ro ? ' readonly style="background:#f1f4f2"' : ''}${o.list ? ' list="' + o.list + '"' : ''}${o.ph ? ' placeholder="' + E(o.ph) + '"' : ''}></div>`; };
    const sel = (id, lab, v, opts) => `<div class="q"><label for="${id}">${lab}</label><select id="${id}">${opts.map(o => `<option value="${E(o[0])}" ${o[0] === (v || '') ? 'selected' : ''}>${E(o[1])}</option>`).join('')}</select></div>`;
    let h = inp('pkName', 'Naran Kompletu' + (x.blank || rej ? '' : ' *'), x.name, { max: 90, ph: rej ? x.orig : '' }) + sel('pkSex', 'Seksu', x.sex, [['', '–'], ['Feto', 'Feto'], ['Mane', 'Mane']]);
    if (stu && rej) h += `<p class="muted" style="font-size:13px;margin:0 0 10px">🏫 ${E(x.school)}${x.lvl ? ' · ' + E(LV[x.lvl] || x.lvl) : ''}${(x.titles || []).length ? '<br>📌 ' + E(x.titles.join(' · ')) : ''}
      <br>Eskola no tópiku husi Formuláriu Rejistrasaun (la muda).${x.edited ? '<br>Naran orijinál: <b>' + E(x.orig) + '</b> – hamoos naran atu fila fali ba orijinál.' : ''}</p>`;
    else if (stu) h += inp('pkSchool', 'Eskola / Instituisaun', x.school) + sel('pkLvl', 'Nivel', x.lvl || 'ESGP', [['EBC', 'EBC (Ensinu Báziku Siklu 3)'], ['ESGP', 'ESGP (Ensinu Sekundáriu)']].concat(cat === 'manan' ? [['UNI', 'Universidade']] : [])) +
      (cat === 'manan' ? inp('pkKlase', 'Klase / Semestre', x.klase, { max: 40 }) : '');
    if (cat === 'manan') { const ds = K.d.discs || DISCS, cur = x.disc || '';
      h += sel('pkDisc', 'Dixiplina' + (x.discAuto ? ' (tuir tópiku: ' + x.discAuto + ')' : ''), ds.indexOf(cur) > -1 ? cur : '',
        [['', x.discAuto ? 'Tuir tópiku – ' + x.discAuto : '–']].concat(ds.map(d => [d, d]))); }
    if (cat === 'juri') h += inp('pkUnit', 'Profisaun', x.unit) + inp('pkDisc', 'Dixiplina', x.disc, { max: 100 });
    else if (!stu) h += inp('pkUnit', cat === 'oc' ? 'Komisaun' : cat === 'staff' ? 'Funsaun' : 'Instituisaun / Funsaun', x.unit, cat === 'oc' ? { list: 'pkUnits' } : {}) +
      (cat === 'oc' ? `<datalist id="pkUnits">${(K.d.units || []).map(u => `<option value="${E(u)}">`).join('')}</datalist>` : '');
    h += inp('pkTel', 'Númeru Kontaktu', x.kontaktu, { max: 60 }) + inp('pkMail', 'Email', x.email, { type: 'email', max: 120, ro: jur }) + inp('pkNota', 'Nota', x.nota, { max: 300 });
    if (jur) h += '<p class="muted" style="font-size:12.5px;margin:0">Email no asesu juri muda iha 👤 Utilizadór de’it.</p>';
    if (stu && !rej) h += '<p class="muted" style="font-size:12.5px;margin:0">Ema foun tama mós iha 🧭 Field Visit no 📋 Prezensa (tab “Field Visit – Staff”).</p>';
    const M = document.getElementById('modal');
    M.innerHTML = `<div class="modal"><div class="box pkBox"><h2>${add ? '➕ Aumenta ' + E(c.one) : '✏️ Hadia'} – ${c.i} ${E(c.l)}</h2>${h}<p class="pkMsg" id="pkMsg"></p>
      <div class="pkBtns">${!add && x.del ? '<button type="button" class="btn ghost" id="pkDel" style="color:#b3261e">🗑 Hamoos</button>' : ''}<button type="button" class="btn ghost" id="pkNo">Kansela</button><button type="button" class="btn" id="pkOk">💾 Rai</button></div></div></div>`;
    const v = id => { const el = document.getElementById(id); return el ? el.value.trim() : undefined; };
    const msg = t => { const m = document.getElementById('pkMsg'); if (m) m.textContent = t; };
    const lock = on => M.querySelectorAll('button').forEach(b => b.disabled = on);
    const send = async (act, f) => {
      lock(true); msg('');
      const ok = document.getElementById('pkOk'), t0 = ok.textContent; ok.textContent = 'Rai hela…';
      try {
        K.d = await api('savePartKat', { act: act, cat: cat, key: x.key, f: f }); K.at = Date.now();
        M.innerHTML = ''; if (S.view === 'partK') draw(true); if (K.onSaved) { const cb = K.onSaved; K.onSaved = null; try { cb(act, f); } catch (z) { self.lmsmErr && lmsmErr(z, 'lista-kategoria:213'); } } if (typeof toast === 'function') toast(act === 'del' ? '🗑 Hamoos ona' : '✅ Rai ona – fatin hotu atualiza');
      } catch (e) { msg('⚠️ ' + (e.message || e)); lock(false); ok.textContent = t0; }
    };
    document.getElementById('pkNo').onclick = () => { M.innerHTML = ''; K.onSaved = null; };
    document.getElementById('pkOk').onclick = () => {
      const f = { name: v('pkName'), sex: v('pkSex'), school: v('pkSchool'), lvl: v('pkLvl'), klase: v('pkKlase'), unit: v('pkUnit'), disc: v('pkDisc'), kontaktu: v('pkTel'), email: v('pkMail'), nota: v('pkNota') };
      Object.keys(f).forEach(k => { if (f[k] === undefined) f[k] = x[k] == null ? '' : String(x[k]); });
      if (!f.name && !rej && !x.blank) { msg('Hakerek naran.'); return; }
      if (f.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) { msg('Email la loos.'); return; }
      send(add ? 'add' : 'save', f);
    };
    const del = document.getElementById('pkDel');
    if (del) del.onclick = () => { if (!del.dataset.ok) { del.dataset.ok = '1'; del.textContent = '⚠️ Klik fali atu hamoos'; return; } send('del', {}); };
    setTimeout(() => { const n = document.getElementById('pkName'); if (n && add) n.focus(); }, 50);
  }

  // ── download ──
  const dl = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 800); };
  async function exp(btn, fmt) {
    const t0 = btn.textContent; btn.disabled = true; btn.textContent = 'Kria ' + (fmt === 'pdf' ? 'PDF' : 'Word') + '…';
    try {
      const r = await api('exportPartKat', { cat: K.cat, fmt: fmt }), s = atob(r.b64), u = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
      dl(new Blob([u], { type: r.mime }), r.name);
      if (typeof toast === 'function') toast('✅ ' + r.name + ' (kópia iha Drive ▸ Lista Partisipante LMSM 2026)');
    } catch (e) { if (typeof toast === 'function') toast('⚠️ ' + (e.message || e)); }
    btn.disabled = false; btn.textContent = t0;
  }
  function csv() {
    const cols = COLS[K.cat], c = CATS.find(z => z.k === K.cat), L = list().filter(x => !x.blank);
    const val = (x, f) => f === 'titles' ? (x.titles || []).join('; ') : f === 'lvl' ? (LV[x.lvl] || x.lvl || '') : x[f] == null ? '' : x[f];
    const rows = [['No'].concat(cols.map(z => z[1]), ['Nota'].filter(() => !cols.some(z => z[0] === 'nota')))]
      .concat(L.map((x, i) => [i + 1].concat(cols.map(z => val(x, z[0])), cols.some(z => z[0] === 'nota') ? [] : [x.nota || ''])));
    const txt = '﻿' + rows.map(r => r.map(v => { v = String(v == null ? '' : v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(',')).join('\r\n');
    dl(new Blob([txt], { type: 'text/csv;charset=utf-8' }), 'Lista ' + c.l.replace(/[’']/g, '') + '.csv');
  }

  /** Uza husi tab seluk (Lista Rejistu, Prezensa): loke formuláriu hadia / aumenta ho dadus hanesan (atualiza fatin hotu). */
  window.lmsmPk = {
    load: load, data: () => K.d, isNew: isNew,
    find: (cats, name, school) => { if (!K.d) return null; const n = key(name).replace(/[^a-z0-9]/g, ''), sc = key(school).replace(/[^a-z0-9]/g, '');
      for (const c of cats) { const L = (K.d.lists[c] || []).filter(x => !x.blank && [x.name, x.orig].some(v => key(v).replace(/[^a-z0-9]/g, '') === n));
        const hit = L.find(x => !sc || key(x.school).replace(/[^a-z0-9]/g, '') === sc) || L[0]; if (hit) return { cat: c, x: hit }; } return null; },
    open: async (cat, x, onSaved) => { await load(); K.cat = cat; K.onSaved = onSaved || null; form(x || null); }
  };
  const app0 = document.getElementById('app');
  if (app0) new MutationObserver(() => { try { inject(); } catch (e) { console.warn('LMSM lista kategoria', e); } }).observe(app0, { childList: true });
  inject();
})();
