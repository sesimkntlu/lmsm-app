/* LMSM – Sentru Dadus: dashboard, dadus (aumenta / hadia / preview / importa / esporta / Drive), relatóriu, infografiku, lixu. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^https:\/\//i.test(String(u || '')) ? String(u) : '';
  const fmt = n => (Number(n) || 0).toLocaleString('pt-PT');
  const S = { token: '', role: '', email: '', skema: null, lixuLoron: 14, rows: [], col: 'Edisaun', dash: null, charts: {} };
  const PALETTE = ['#0b5d55', '#808000', '#c99a2e', '#0a5ea8', '#b3261e', '#6b4fa0', '#2f8f6b', '#d07a2a', '#5a6b67', '#9c3d6e'];

  // ───────── ajuda ─────────
  function toast(m, err) { const d = document.createElement('div'); d.textContent = m; if (err) d.className = 'e'; $('#toast').appendChild(d); setTimeout(() => d.remove(), err ? 7000 : 3500); }
  async function api(fn, ...args) {
    try { return await window.LMSM_API.call(fn, [S.token].concat(args)); }
    catch (e) { const m = String((e && e.message) || e); if (m.indexOf('SESAUN_REMATA') > -1) { logout(); throw new Error('Sesaun remata. Tama fali.'); } throw e; }
  }
  async function busy(btn, fn) { if (btn) btn.disabled = true; try { return await fn(); } catch (e) { toast(e.message || String(e), true); } finally { if (btn) btn.disabled = false; } }
  const isAdmin = () => S.role === 'ADMIN';
  function download(name, text, mime) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
  function fillYears(sel, years, withAll) {
    const cur = sel.value; sel.innerHTML = (withAll ? '<option value="">Hotu</option>' : '') + years.slice().reverse().map(y => '<option>' + esc(y) + '</option>').join('');
    if (cur && years.map(String).indexOf(cur) > -1) sel.value = cur;
  }

  // ───────── login ─────────
  async function login() {
    const email = $('#lEmail').value.trim(), code = $('#lCode').value.trim();
    $('#lMsg').textContent = '';
    await busy($('#lBtn'), async () => {
      try {
        const r = await window.LMSM_API.call('login', [email, code]);
        if (!r || !r.boot || ['ADMIN', 'OC'].indexOf(r.boot.role) < 0) { $('#lMsg').textContent = 'Sentru Dadus ba Admin no OC de\'it.'; return; }
        S.token = r.token; S.role = r.boot.role; S.email = r.boot.email;
        try { sessionStorage.setItem('lmsmDadus', JSON.stringify({ t: S.token, r: S.role, e: S.email })); } catch (e) { }
        await start();
      } catch (e) {
        const m = String(e.message || e);
        $('#lMsg').textContent = m.indexOf('BAD_CODE') > -1 ? 'Kódigu sala. Tentativa hela: ' + m.split(':')[1] :
          m.indexOf('LOCKED') > -1 ? 'Kódigu blokeia. Kontaktu Admin.' : m.indexOf('NOT_REGISTERED') > -1 ? 'Email la rejistu.' : m;
      }
    });
  }
  function logout() {
    if (S.token) window.LMSM_API.call('logoutSession', [S.token]).catch(() => { });
    S.token = ''; try { sessionStorage.removeItem('lmsmDadus'); } catch (e) { }
    $('#nav').hidden = true; $('#sai').hidden = true; $('#who').textContent = ''; show('login');
  }
  async function start() {
    $('#nav').hidden = false; $('#sai').hidden = false;
    $('#who').textContent = S.email + ' · ' + (isAdmin() ? 'Admin' : 'OC (haree de\'it)');
    $$('[data-admin]').forEach(b => { b.hidden = !isAdmin(); });
    const sk = await api('dadusSkema'); S.skema = sk.skema; S.lixuLoron = sk.lixuLoron;
    $('#kCol').innerHTML = Object.keys(S.skema).map(k => '<option value="' + esc(k) + '">' + esc(S.skema[k].label) + '</option>').join('');
    show('dash'); await loadDash();
  }
  function show(v) {
    $$('main > section').forEach(s => { s.hidden = s.id !== 'v-' + v; });
    $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    if (v === 'dadus' && S.skema) loadDadus();
    if (v === 'lixu') loadLixu();
    if ((v === 'rel' || v === 'info') && !S.dash) loadDash();
  }

  // ───────── dashboard ─────────
  async function loadDash(tinan) {
    const d = await api('dadusDashboard', tinan ? { tinan } : {}); S.dash = d;
    ['#dTinan', '#rTinan', '#iTinan'].forEach(s => fillYears($(s), d.tinanHotu, false));
    fillYears($('#kTinan'), d.tinanHotu, true);
    if (d.tinan) $('#dTinan').value = d.tinan;
    const tot = d.istoria.reduce((a, r) => ({ p: a.p + r.projetu, a: a.a + r.partisipante }), { p: 0, a: 0 });
    const kpi = [['Edisaun LMSM', d.istoria.length], ['Projetu (hotu)', tot.p], ['Partisipante (hotu)', tot.a], ['Suksesu internasionál', d.suksesu.length],
      ['Projetu ' + (d.tinan || ''), d.detallu.projetu], ['Partisipante ' + (d.tinan || ''), d.detallu.partisipante]];
    if (d.avaliasaun) kpi.push(['Tópiku avalia ona', d.avaliasaun.avalia + ' / ' + d.avaliasaun.topiku], ['Tópiku PASA', d.avaliasaun.pasa]);
    $('#dKpi').innerHTML = kpi.map(k => '<div class="kpi"><b>' + esc(typeof k[1] === 'number' ? fmt(k[1]) : k[1]) + '</b><span>' + esc(k[0]) + '</span></div>').join('');
    chart('cIst', 'bar', d.istoria.map(r => r.tinan), [{ label: 'Projetu', data: d.istoria.map(r => r.projetu) }, { label: 'Partisipante', data: d.istoria.map(r => r.partisipante) }]);
    pie('cRez', d.detallu.rezultadu); bars('cDix', d.detallu.dixiplina); pie('cKat', d.detallu.kategoria); pie('cSex', d.detallu.seksu); bars('cMun', d.detallu.munisipiu);
    $('#dIst').innerHTML = table(['Tinan', 'Fatin', 'Munisípiu', 'Tema', 'Projetu', 'PASA', 'Partisipante', 'Eskola', 'Suksesu int.'],
      d.istoria.slice().reverse().map(r => [r.tinan, r.fatin, r.munisipiu, r.tema, r.projetu, r.pasa, r.partisipante, r.eskola, r.suksesu]));
  }
  function chart(id, type, labels, sets, opt) {
    if (S.charts[id]) S.charts[id].destroy();
    S.charts[id] = new Chart(document.getElementById(id), { type, data: { labels, datasets: sets.map((s, i) => Object.assign({ backgroundColor: type === 'bar' && sets.length > 1 ? PALETTE[i] : PALETTE, borderWidth: 0 }, s)) },
      options: Object.assign({ responsive: true, plugins: { legend: { display: sets.length > 1 || type !== 'bar' } } }, opt || {}) });
  }
  const sorted = o => Object.entries(o || {}).sort((a, b) => b[1] - a[1]);
  function pie(id, o) { const e = sorted(o); chart(id, 'doughnut', e.map(x => x[0]), [{ data: e.map(x => x[1]) }]); }
  function bars(id, o) { const e = sorted(o).slice(0, 15); chart(id, 'bar', e.map(x => x[0]), [{ label: 'Totál', data: e.map(x => x[1]) }], { indexAxis: 'y' }); }
  function table(head, rows) {
    return '<table><thead><tr>' + head.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
      (rows.length ? rows.map(r => '<tr>' + r.map(c => '<td' + (typeof c === 'number' ? ' class="num"' : '') + '>' + esc(c) + '</td>').join('') + '</tr>').join('') : '<tr><td colspan="' + head.length + '" class="muted">Seidauk iha dadus.</td></tr>') + '</tbody></table>';
  }

  // ───────── dadus ─────────
  async function loadDadus() {
    S.col = $('#kCol').value || S.col;
    const r = await api('dadusLista', S.col, $('#kTinan').value ? { tinan: $('#kTinan').value } : {});
    S.rows = r.rows; renderDadus();
  }
  function renderDadus() {
    const sk = S.skema[S.col], q = $('#kBusk').value.trim().toLowerCase();
    const rows = S.rows.filter(r => !q || sk.fields.some(f => String(r[f.k] || '').toLowerCase().indexOf(q) > -1));
    const cols = sk.fields.filter(f => f.t !== 'textarea');
    $('#kInfo').textContent = rows.length + ' rekord · ' + sk.label + (isAdmin() ? ' · klik liña atu haree / hadia' : '');
    $('#kTbl').innerHTML = '<table><thead><tr>' + (isAdmin() ? '<th><input type="checkbox" id="kAll"></th>' : '') + cols.map(f => '<th>' + esc(f.l) + '</th>').join('') + '<th>Atualiza</th></tr></thead><tbody>' +
      (rows.length ? rows.map(r => '<tr data-id="' + esc(r.id) + '">' + (isAdmin() ? '<td><input type="checkbox" class="kSel" value="' + esc(r.id) + '"></td>' : '') +
        cols.map(f => '<td' + (f.t === 'num' ? ' class="num"' : '') + '>' + (f.t === 'url' && safeUrl(r[f.k]) ? '<a href="' + esc(safeUrl(r[f.k])) + '" target="_blank" rel="noopener">Loke</a>' : esc(r[f.k])) + '</td>').join('') +
        '<td class="muted">' + esc(r._atualiza) + '</td></tr>').join('') : '<tr><td colspan="99" class="muted">Seidauk iha dadus. Klik "＋ Aumenta" ka "⬆ Importa CSV".</td></tr>') + '</tbody></table>';
    const all = $('#kAll'); if (all) all.onchange = () => $$('.kSel').forEach(c => { c.checked = all.checked; });
    $$('#kTbl tbody tr[data-id]').forEach(tr => tr.addEventListener('click', ev => { if (ev.target.closest('input,a')) return; if (isAdmin()) openForm(S.rows.find(r => r.id === tr.dataset.id)); }));
  }
  function openForm(rec) {
    const sk = S.skema[S.col], r = rec || { tinan: $('#kTinan').value || new Date().getFullYear() };
    $('#fTitle').textContent = (rec ? 'Hadia – ' : 'Aumenta – ') + sk.label;
    $('#fFields').innerHTML = sk.fields.map(f => {
      const v = r[f.k] == null ? '' : r[f.k], lab = '<span class="' + (f.req ? 'req' : '') + '">' + esc(f.l) + '</span>';
      if (f.t === 'select') return '<label>' + lab + '<select name="' + esc(f.k) + '"' + (f.req ? ' required' : '') + '><option value=""></option>' + f.o.map(o => '<option' + (String(v) === o ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select></label>';
      if (f.t === 'textarea') return '<label class="wide">' + lab + '<textarea name="' + esc(f.k) + '">' + esc(v) + '</textarea></label>';
      return '<label>' + lab + '<input name="' + esc(f.k) + '" type="' + (f.t === 'num' ? 'number' : f.t === 'url' ? 'url' : 'text') + '" value="' + esc(v) + '"' + (f.req ? ' required' : '') + (f.t === 'num' ? ' step="any"' : '') + '></label>';
    }).join('');
    const form = $('#fForm'), prev = () => {
      const o = formData();
      $('#fPrev').innerHTML = '<dl>' + sk.fields.filter(f => o[f.k] !== '').map(f => '<dt>' + esc(f.l) + '</dt><dd>' + esc(o[f.k]) + '</dd>').join('') + '</dl>' +
        (rec ? '<p class="muted">Versaun tuan sei tama Lixu (loron ' + S.lixuLoron + ') bainhira Ita rai.</p>' : '');
    };
    form.oninput = prev; prev();
    form.dataset.id = rec ? rec.id : '';
    $('#dlgForm').showModal();
  }
  function formData() { const o = {}; new FormData($('#fForm')).forEach((v, k) => { o[k] = String(v).trim(); }); return o; }
  async function saveForm(ev) {
    ev.preventDefault();
    if (!$('#fForm').reportValidity()) return;
    const o = formData(); if ($('#fForm').dataset.id) o.id = $('#fForm').dataset.id;
    await busy($('#fSave'), async () => {
      const r = await api('dadusRai', S.col, o);
      $('#dlgForm').close(); toast(r.atualiza ? 'Hadia ona. Versaun tuan iha Lixu.' : 'Rai ona.'); await loadDadus(); S.dash = null;
    });
  }
  async function delSel() {
    const ids = $$('.kSel:checked').map(c => c.value); if (!ids.length) return toast('Hili liña uluk.', true);
    if (!confirm('Hamoos rekord ' + ids.length + '? Sira tama Lixu no bele restaura iha loron ' + S.lixuLoron + '.')) return;
    await busy($('#kDel'), async () => { const r = await api('dadusHamoos', S.col, ids); toast(r.hamoos + ' tama Lixu.'); await loadDadus(); S.dash = null; });
  }
  function csvOf(col, rows) {
    const f = S.skema[col].fields.map(x => x.k);
    return Papa.unparse({ fields: f, data: rows.map(r => f.map(k => { const v = r[k] == null ? '' : String(r[k]); return /^[=+\-@]/.test(v) ? "'" + v : v; })) });
  }
  function expCsv() { download('LMSM_' + S.col + ($('#kTinan').value ? '_' + $('#kTinan').value : '') + '.csv', '﻿' + csvOf(S.col, S.rows), 'text/csv'); }
  async function toDrive() {
    await busy($('#kDrive'), async () => {
      const priv = confirm('Partilla ho Komisaun Organizadora (OC)?\nOK = Admin + OC · Kansela = Ita de\'it (privadu)') ? 'Komisaun' : 'Privadu';
      const r = await api('dadusRaiDrive', { nome: 'LMSM ' + S.skema[S.col].label + ($('#kTinan').value ? ' ' + $('#kTinan').value : ' (hotu)'), tipu: 'csv', konteudu: csvOf(S.col, S.rows), privasidade: priv });
      toast('Rai ona iha Drive: ' + r.nome); window.open(r.url, '_blank', 'noopener');
    });
  }
  let IMP = [];
  function openImp() { IMP = []; $('#impFile').value = ''; $('#impPrev').innerHTML = ''; $('#impTinan').value = $('#kTinan').value || ''; $('#dlgImp').showModal(); }
  function readImp() {
    const f = $('#impFile').files[0]; if (!f) return;
    Papa.parse(f, { header: true, skipEmptyLines: true, complete: res => {
      const keys = S.skema[S.col].fields.map(x => x.k), byLabel = {}; S.skema[S.col].fields.forEach(x => { byLabel[x.l.toLowerCase()] = x.k; });
      IMP = res.data.map(r => { const o = {}; Object.keys(r).forEach(h => { const k = keys.indexOf(h.trim()) > -1 ? h.trim() : byLabel[h.trim().toLowerCase()]; if (k) o[k] = String(r[h]).replace(/^'/, ''); }); return o; });
      $('#impPrev').innerHTML = '<p class="muted">' + IMP.length + ' liña · preview 10 dahuluk</p>' + table(keys, IMP.slice(0, 10).map(o => keys.map(k => o[k] || '')));
    } });
  }
  async function doImp(ev) {
    ev.preventDefault();
    if (!IMP.length) return toast('Hili file CSV uluk.', true);
    const modu = $('#impModu').value, tinan = $('#impTinan').value;
    if (modu === 'troka' && !confirm('Dadus tuan ' + (tinan ? 'tinan ' + tinan : 'HOTU') + ' iha "' + S.skema[S.col].label + '" sei tama Lixu no troka ho liña ' + IMP.length + '. Kontinua?')) return;
    await busy($('#impGo'), async () => {
      const r = await api('dadusImporta', S.col, IMP, modu, tinan || '');
      $('#dlgImp').close(); toast('Rai ' + r.rai + ' · ba Lixu ' + r.baLixu + (r.duplikadu ? ' · duplikadu ' + r.duplikadu : '')); await loadDadus(); S.dash = null;
    });
  }
  function tplCsv(ev) { ev.preventDefault(); download('Template_' + S.col + '.csv', '﻿' + Papa.unparse({ fields: S.skema[S.col].fields.map(x => x.k), data: [] }), 'text/csv'); }

  // ───────── lixu ─────────
  async function loadLixu() {
    if (!isAdmin()) return;
    const L = await api('dadusLixu');
    $('#xInfo').textContent = L.length + ' item · hamoos permanente automátiku depois loron ' + S.lixuLoron;
    $('#xTbl').innerHTML = '<table><thead><tr><th><input type="checkbox" id="xAll"></th><th>Kolesaun</th><th>Dadus</th><th>Razaun</th><th>Husi</th><th>Data</th><th>Loron hela</th></tr></thead><tbody>' +
      (L.length ? L.map(x => {
        const d = x.dadus || {}, sum = ['tinan', 'naran', 'titulu', 'fatin', 'kompetisaun', 'kategoria', 'eskola'].filter(k => d[k]).map(k => d[k]).join(' · ');
        return '<tr><td><input type="checkbox" class="xSel" value="' + esc(x.lid) + '"></td><td>' + esc((S.skema[x.col] || {}).label || x.col) + '</td><td>' + esc(sum) + '</td><td>' + esc(x.razaun) + '</td><td>' + esc(x.husi) + '</td><td>' + esc(x.data) +
          '</td><td><span class="tag ' + (x.loronHela <= 2 ? 'bad' : x.loronHela <= 5 ? 'warn' : '') + '">' + esc(x.loronHela) + '</span></td></tr>';
      }).join('') : '<tr><td colspan="7" class="muted">Lixu mamuk.</td></tr>') + '</tbody></table>';
    const a = $('#xAll'); if (a) a.onchange = () => $$('.xSel').forEach(c => { c.checked = a.checked; });
  }
  async function lixuAct(kind, btn) {
    const ids = $$('.xSel:checked').map(c => c.value); if (!ids.length) return toast('Hili item uluk.', true);
    if (kind === 'del' && !confirm('Hamoos PERMANENTE item ' + ids.length + '? La bele restaura tan.')) return;
    await busy(btn, async () => { const r = await api(kind === 'del' ? 'dadusHamoosPermanente' : 'dadusRestaura', ids);
      toast(kind === 'del' ? r.hamoos + ' hamoos permanente.' : r.restaura + ' restaura ona.'); await loadLixu(); S.dash = null; });
  }

  // ───────── relatóriu ─────────
  async function geraRel() {
    const t = $('#rTinan').value; if (!S.dash || String(S.dash.tinan) !== String(t)) await loadDash(t);
    const d = S.dash, ist = d.istoria.find(r => String(r.tinan) === String(d.tinan)) || {}, dt = d.detallu;
    const list = o => sorted(o).map(e => [e[0], e[1]]);
    $('#rDoc').innerHTML = '<div class="wm"><h1>RELATÓRIU LMSM ' + esc(d.tinan || '') + '</h1>' +
      '<div class="sub">Komemorasaun Loron Mundiál Siénsia no Matemátika · Komisaun Nasionál Timor-Leste ba UNESCO – Divizaun Siénsia (SESIM)<br>' + esc([ist.fatin, ist.munisipiu].filter(Boolean).join(', ')) + (ist.tema ? ' · Tema: ' + esc(ist.tema) : '') + '</div>' +
      '<h2>1. Rezumu</h2><table><tr><th>Projetu</th><th>Projetu PASA</th><th>Partisipante</th><th>Eskola</th><th>Suksesu internasionál</th></tr><tr><td>' +
      [ist.projetu, ist.pasa, ist.partisipante, ist.eskola, ist.suksesu].map(v => esc(fmt(v))).join('</td><td>') + '</td></tr></table>' +
      (d.avaliasaun ? '<p>Avaliasaun júri: tópiku ' + esc(d.avaliasaun.avalia) + ' husi ' + esc(d.avaliasaun.topiku) + ' avalia ona; ' + esc(d.avaliasaun.pasa) + ' PASA.</p>' : '') +
      '<h2>2. Projetu</h2>' + table(['Rezultadu', 'Totál'], list(dt.rezultadu)) + table(['Dixiplina', 'Totál'], list(dt.dixiplina)) + table(['Nivel', 'Totál'], list(dt.nivel)) +
      '<h2>3. Partisipante</h2>' + table(['Kategoria', 'Totál'], list(dt.kategoria)) + table(['Kanorin – seksu', 'Totál'], list(dt.seksu)) + table(['Munisípiu (projetu)', 'Totál'], list(dt.munisipiu)) +
      '<h2>4. Suksesu internasionál</h2>' + table(['Tinan', 'Kompetisaun', 'Fatin', 'Partisipante', 'Prémiu'], d.suksesu.map(s => [s.tinan, s.kompetisaun, s.fatin, s.partisipante, s.premiu])) +
      '<h2>5. Istória LMSM</h2>' + table(['Tinan', 'Fatin', 'Munisípiu', 'Projetu', 'Partisipante'], d.istoria.map(r => [r.tinan, r.fatin, r.munisipiu, r.projetu, r.partisipante])) +
      '<p class="muted" style="margin-top:24px;font-size:9pt">Gera automátiku husi Sentru Dadus LMSM · ' + esc(d.atualiza) + '</p></div>';
  }
  async function relDrive() {
    if (!$('#rDoc').innerHTML.trim()) await geraRel();
    await busy($('#rDrive'), async () => {
      const css = '<style>body{font:11pt/1.5 "Times New Roman",serif;color:#111}h1{font-size:17pt;text-align:center;color:#0b5d55;margin:0}.sub{text-align:center;color:#555;margin-bottom:14px}h2{font-size:12.5pt;color:#0b5d55;border-bottom:2px solid #0b5d55}table{border-collapse:collapse;width:100%;margin:6px 0 10px;font-size:10pt}th,td{border:1px solid #999;padding:4px 6px;text-align:left}th{background:#e3f1ee}</style>';
      const r = await api('dadusRaiDrive', { nome: 'Relatoriu LMSM ' + $('#rTinan').value, tipu: 'pdf', konteudu: '<html><head><meta charset="utf-8">' + css + '</head><body>' + $('#rDoc').innerHTML + '</body></html>', privasidade: 'Komisaun' });
      toast('PDF rai ona (Admin + OC de\'it).'); window.open(r.url, '_blank', 'noopener');
    });
  }

  // ───────── infografiku ─────────
  async function geraInfo() {
    const t = $('#iTinan').value; if (!S.dash || String(S.dash.tinan) !== String(t)) await loadDash(t);
    const d = S.dash, ist = d.istoria.find(r => String(r.tinan) === String(d.tinan)) || {}, dt = d.detallu, el = $('#iCanvas');
    el.className = 'info ' + $('#iFmt').value;
    const hb = (o, n) => { const e = sorted(o).slice(0, n || 6), mx = Math.max(1, ...e.map(x => x[1]));
      return e.map(x => '<div class="hbar"><span>' + esc(x[0]) + '</span><i style="width:' + Math.round(100 * x[1] / mx) + '%"></i><b>' + esc(x[1]) + '</b></div>').join('') || '<p class="muted">Seidauk iha dadus.</p>'; };
    const fem = dt.seksu.Feto || 0, mas = dt.seksu.Mane || 0;
    el.innerHTML = '<div class="hd"><h1>LMSM ' + esc(d.tinan || '') + ' – Iha Númeru</h1><p>' + esc([ist.fatin, ist.munisipiu].filter(Boolean).join(' · ')) + (ist.tema ? ' · ' + esc(ist.tema) : '') + '</p></div>' +
      '<div class="big"><div><b>' + esc(fmt(ist.projetu)) + '</b><span>Projetu</span></div><div><b>' + esc(fmt(ist.pasa)) + '</b><span>Projetu PASA</span></div><div><b>' + esc(fmt(ist.partisipante)) + '</b><span>Partisipante</span></div><div><b>' + esc(fmt(ist.eskola)) + '</b><span>Eskola</span></div></div>' +
      '<div class="row"><div class="panel"><h3>Dixiplina</h3>' + hb(dt.dixiplina) + '</div><div class="panel"><h3>Partisipante</h3>' + hb(dt.kategoria) +
      (fem + mas ? '<p style="margin:8px 0 0;font-size:13px">Kanorin: <b>' + esc(fem) + '</b> feto · <b>' + esc(mas) + '</b> mane</p>' : '') + '</div></div>' +
      '<div class="row"><div class="panel"><h3>Munisípiu</h3>' + hb(dt.munisipiu, 7) + '</div><div class="panel"><h3>Suksesu internasionál</h3>' +
      (d.suksesu.length ? d.suksesu.slice(0, 6).map(s => '<div style="font-size:13px;margin:4px 0">🏅 <b>' + esc(s.kompetisaun) + '</b> ' + esc(s.tinan) + (s.premiu ? ' – ' + esc(s.premiu) : '') + '</div>').join('') : '<p class="muted">Seidauk iha dadus.</p>') + '</div></div>' +
      '<div class="panel"><h3>Dalan LMSM</h3><div class="tl">' + d.istoria.map(r => '<div><b>' + esc(r.tinan) + '</b>' + esc(r.munisipiu || r.fatin || '') + '</div>').join('') + '</div></div>' +
      '<div class="ft"><span>KNTLU · Divizaun Siénsia (SESIM)</span><span>SESIM — Kaer rasik, Koko rasik mak foin hatene!</span></div>';
  }
  async function infoPng() {
    if (!$('#iCanvas').innerHTML.trim()) await geraInfo();
    await busy($('#iPng'), async () => { const c = await html2canvas($('#iCanvas'), { scale: 2, backgroundColor: null });
      const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'Infografiku_LMSM_' + $('#iTinan').value + '.png'; a.click(); });
  }

  // ───────── seguransa Drive ─────────
  let SEG = [];
  async function segCek() {
    await busy($('#sCek'), async () => {
      toast('Buka… (bele to\'o minutu 4)');
      const r = await api('dadusSeguransaDrive', {}); SEG = r.loke;
      $('#sTbl').innerHTML = '<p class="muted">Haree ' + esc(r.haree) + ' item' + (r.kompletu ? '' : ' (seidauk kompletu – klik fali atu kontinua)') + ' · loke ba públiku: <b>' + esc(SEG.length) + '</b></p>' +
        '<table><thead><tr><th><input type="checkbox" id="sAll"></th><th>Tipu</th><th>Naran</th><th></th></tr></thead><tbody>' +
        SEG.map(x => '<tr><td><input type="checkbox" class="sSel" value="' + esc(x.id) + '"></td><td>' + esc(x.tipu) + '</td><td>' + esc(x.nome) + '</td><td><a href="' + esc(safeUrl(x.url)) + '" target="_blank" rel="noopener">Loke</a></td></tr>').join('') + '</tbody></table>';
      const a = $('#sAll'); if (a) a.onchange = () => $$('.sSel').forEach(c => { c.checked = a.checked; });
    });
  }
  async function segTaka() {
    const sel = $$('.sSel:checked').map(c => c.value); if (!sel.length) return toast('Hili file ne\'ebé atu taka.', true);
    if (!confirm('Taka (privadu) item ' + sel.length + '? Ema ho link sei la bele loke tan.')) return;
    await busy($('#sTaka'), async () => { const keep = SEG.map(x => x.id).filter(id => sel.indexOf(id) < 0);
      const r = await api('dadusSeguransaDrive', { hadia: true, rai: keep }); toast(r.taka + ' taka ona.'); await segCek(); });
  }

  // ───────── eventu ─────────
  $('#lBtn').onclick = login; $('#lCode').onkeydown = e => { if (e.key === 'Enter') login(); };
  $('#sai').onclick = logout;
  $$('#nav button').forEach(b => { b.onclick = () => show(b.dataset.v); });
  $('#dTinan').onchange = () => busy(null, () => loadDash($('#dTinan').value)); $('#dReload').onclick = e => busy(e.target, () => loadDash($('#dTinan').value));
  $('#kCol').onchange = () => busy(null, loadDadus); $('#kTinan').onchange = () => busy(null, loadDadus); $('#kBusk').oninput = renderDadus;
  $('#kFoun').onclick = () => openForm(null); $('#fForm').onsubmit = saveForm; $('#fForm').querySelector('[value=cancel]').onclick = () => $('#dlgForm').close();
  $('#kDel').onclick = delSel; $('#kExp').onclick = expCsv; $('#kDrive').onclick = toDrive;
  $('#kImp').onclick = openImp; $('#impFile').onchange = readImp; $('#impGo').onclick = doImp; $('#impTpl').onclick = tplCsv;
  $('#xRest').onclick = e => lixuAct('rest', e.target); $('#xDel').onclick = e => lixuAct('del', e.target);
  $('#rGera').onclick = e => busy(e.target, geraRel); $('#rPrint').onclick = async () => { if (!$('#rDoc').innerHTML.trim()) await geraRel(); window.print(); }; $('#rDrive').onclick = relDrive;
  $('#iGera').onclick = e => busy(e.target, geraInfo); $('#iPng').onclick = infoPng;
  $('#sCek').onclick = segCek; $('#sTaka').onclick = segTaka;

  // sesaun anterior (tab ne'e de'it)
  try { const p = JSON.parse(sessionStorage.getItem('lmsmDadus') || 'null'); if (p && p.t) { S.token = p.t; S.role = p.r; S.email = p.e; start().catch(() => logout()); } } catch (e) { }
})();
