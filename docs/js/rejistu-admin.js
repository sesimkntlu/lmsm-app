/* LMSM – Sentru Dadus ▸ Rejistu: haree, aprova no jere formuláriu rejistrasaun (LMSM 2027 …). */
(function () {
  'use strict';
  const D = window.LMSM_D; if (!D) return;
  const { S, api, busy, toast, esc } = D;
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const R = { rows: [], k: null, pre: [], tipu: [] };
  async function load() {
    const r = await api('rejistuLista', {}); R.rows = r.rows; R.k = r.konfig; R.pre = r.presiza || []; R.tipu = r.tipu || [];
    const pz = $('#rjPresiza'); if (pz) pz.innerHTML = R.tipu.map(t => `<label><input type="checkbox" value="${esc(t)}"${R.pre.indexOf(t) > -1 ? ' checked' : ''}> ${esc(t)}</label>`).join('') || '<span class="muted">–</span>';
    $('#rjTinan').value = r.konfig.tinan; $('#rjLoke').checked = r.konfig.loke; $('#rjTaka').value = r.konfig.taka || ''; $('#rjTema').value = r.konfig.tema || '';
    $('#rjEstadu').innerHTML = r.loke ? '🟢 <b>Loke</b> – públiku bele rejistu' : '🔴 <b>Taka</b>';
    const fd = $('#rjFolder'); if (fd) { fd.hidden = !r.folder; if (r.folder) fd.href = 'https://drive.google.com/drive/folders/' + encodeURIComponent(r.folder); }
    const url = location.href.replace(/[^/]*$/, '') + 'rejistu.html'; $('#rjLink').href = url; $('#rjLink').textContent = url;
    try { const pf = sessionStorage.getItem('lmsmRjFiltru'); if (pf) { sessionStorage.removeItem('lmsmRjFiltru'); $('#rjFiltru').value = pf; } } catch (e) { }   // husi 🏠 Studio ▸ Ohin
    render();
  }
  function render() {
    const f = $('#rjFiltru').value, q = $('#rjBusk').value.toLowerCase(), t = String(R.k ? R.k.tinan : '');
    const rows = R.rows.filter(r => (!$('#rjSoTinan').checked || String(r.tinan) === t) && (!f || (f === 'falta' ? r.status !== 'Rejeita' && (r.falta || []).length : r.status === f)) && (!q || [r.id, r.eskola, r.titulu, r.m_naran, r.munisipiu].join(' ').toLowerCase().indexOf(q) > -1));
    const c = st => R.rows.filter(r => r.status === st && String(r.tinan) === t).length;
    $('#rjSum').textContent = `Tinan ${t}: ${R.rows.filter(r => String(r.tinan) === t).length} rejistu · Foun ${c('Foun')} · Haree ${c('Haree')} · Aprova ${c('Aprova')} · Rejeita ${c('Rejeita')} · ✖ Falta dokumentu ${R.rows.filter(r => String(r.tinan) === t && r.status !== 'Rejeita' && (r.falta || []).length).length}`;
    const pill = s => `<span class="rjst rj-${s}">${s}</span>`;
    $('#rjTbl').innerHTML = '<table><thead><tr><th><input type="checkbox" id="rjAll"></th><th>Kódigu</th><th>Data</th><th>Status</th><th>Eskola</th><th>Munisípiu</th><th>Nivel</th><th>Dixiplina</th><th>Títulu</th><th>Kanorin</th><th>Manorin</th><th>Lista dokumentu</th><th>Dokumentu</th></tr></thead><tbody>' +
      (rows.length ? rows.map(r => `<tr><td>${r.status === 'Aprova' ? '' : `<input type="checkbox" class="rjSel" value="${esc(r.id)}">`}</td><td><b>${esc(r.id)}</b></td><td class="muted">${esc(r.data)}</td><td>${pill(r.status)}</td><td>${esc(r.eskola)}</td><td>${esc(r.munisipiu)}${r.postu ? '<br><small class="muted">' + esc(r.postu) + '</small>' : ''}</td><td>${esc(r.nivel)}</td><td>${esc(r.dixiplina)}</td><td>${esc(r.titulu)}</td>
        <td>${[1, 2, 3].filter(i => r['k' + i + '_naran']).map(i => esc(r['k' + i + '_naran']) + ' <small class="muted">(' + esc(r['k' + i + '_seksu']) + (r['k' + i + '_klase'] ? ', ' + esc(r['k' + i + '_klase']) : '') + ')</small>').join('<br>')}</td>
        <td>${dkList(r)}</td><td>${esc(r.m_naran)}${r.m_telefone ? '<br><small class="muted">' + esc(r.m_telefone) + ' · ' + esc(r.m_email) + '</small>' : ''}</td>
        <td>${String(r.file_id || '').split(/[,\s]+/).filter(String).map((id, n) => `<a href="https://drive.google.com/file/d/${esc(id)}/view" target="_blank" rel="noopener">📄 File ${n + 1}</a>`).join(' ')}${r.link ? ` <a href="${esc(r.link)}" target="_blank" rel="noopener">🔗 Link</a>` : ''}${r.nota_admin ? '<br><small class="muted">' + esc(r.nota_admin) + '</small>' : ''}</td></tr>`).join('') : '<tr><td colspan="13" class="muted">Seidauk iha rejistu.</td></tr>') + '</tbody></table>';
    const all = $('#rjAll'); if (all) all.onchange = () => $$('.rjSel').forEach(c => { c.checked = all.checked; });
  }
  // Lista dokumentu: ✔ / ✖ ba tipu obrigatóriu ida-idak (+ file seluk hira)
  function dkList(r) {
    const k = r.kat || [], ex = k.filter(t => R.pre.indexOf(t) < 0).length;
    return R.pre.map(t => k.indexOf(t) > -1 ? `<span class="rjDk y">✔ ${esc(t)}</span>` : `<span class="rjDk n">✖ ${esc(t)}</span>`).join('') + (ex ? `<small class="muted">+${ex} seluk</small>` : '') || '<small class="muted">–</small>';
  }
  // 📧 Email lembra: Admin haree no hadi'a testu uluk; servidór foti email manorin husi folla
  const LM_AS = 'LMSM {tinan} – dokumentu ne\'ebé seidauk tama ({kodigu})';
  const LM_TX = 'Bondia Manorin {manorin},\n\nObrigadu ba rejistu {eskola} ba LMSM {tinan} (kódigu {kodigu}, tópiku "{titulu}").\nAmi seidauk simu dokumentu tuir mai ne\'e:\n{falta}\n\nFavór haruka dokumentu sira ne\'e liuhusi link ne\'e: {link}\nHakerek kódigu rejistu {kodigu} no Ita-nia email, depois upload dokumentu ne\'ebé falta.\n\nObrigadu,\nKomisaun Organizadora LMSM';
  let LM = [];
  const lmFill = (tx, r) => { const v = { eskola: r.eskola, kodigu: r.id, titulu: r.titulu, manorin: r.m_naran, tinan: r.tinan,
    falta: (r.falta || []).map(x => '• ' + x).join('\n'), link: location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '') + 'rejistu.html#estadu' };
    return tx.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? String(v[k]) : m); };
  function lmPv() { $('#lmPv').textContent = LM[0] ? lmFill($('#lmAs').value, LM[0]) + '\n\n' + lmFill($('#lmTx').value, LM[0]) : ''; }
  function lembra() {
    const t = String(R.k ? R.k.tinan : ''), ids = sel();
    LM = R.rows.filter(r => (ids.length ? ids.indexOf(r.id) > -1 : String(r.tinan) === t) && r.status !== 'Rejeita' && (r.falta || []).length);
    if (!LM.length) return toast(ids.length ? 'Rejistu ne\'ebé hili la falta dokumentu.' : 'Eskola hotu haruka ona dokumentu obrigatóriu. 🎉');
    const semEmail = LM.filter(r => !r.m_email).length;
    $('#lmKen').textContent = `Email ba manorin ${LM.length - semEmail}` + (ids.length ? ' (rejistu ne\'ebé Ita hili)' : ' (eskola hotu tinan ' + t + ' ne\'ebé falta dokumentu)') + (semEmail ? ` · ${semEmail} la iha email` : '') + '.';
    $('#lmLista').innerHTML = LM.map(r => `<div><b>${esc(r.eskola)}</b> <span class="muted">${esc(r.id)}</span> – falta: ${esc((r.falta || []).join(', '))}${r.m_email ? '' : ' <b style="color:#b3261e">(la iha email)</b>'}</div>`).join('');
    if (!$('#lmAs').value) $('#lmAs').value = LM_AS; if (!$('#lmTx').value) $('#lmTx').value = LM_TX;
    $('#lmHaruka').textContent = '📧 Haruka (' + (LM.length - semEmail) + ')'; lmPv();
    $('#dlgLembra').showModal();
  }
  async function lmHaruka() {
    const ls = LM.filter(r => r.m_email).map(r => ({ id: r.id, asuntu: lmFill($('#lmAs').value, r), testu: lmFill($('#lmTx').value, r) }));
    if (!ls.length) return;
    if (!confirm('Haruka email ' + ls.length + ' agora?')) return;
    const r = await api('rejistuLembra', ls); $('#dlgLembra').close();
    toast('📧 Email haruka ona: ' + r.ok + (r.erru && r.erru.length ? ' · la tama: ' + r.erru.join('; ') : ''), !!(r.erru && r.erru.length)); await load();
  }
  const sel = () => $$('.rjSel:checked').map(c => c.value);
  async function aprova() { const ids = sel(); if (!ids.length) return toast('Hili rejistu uluk.', true);
    if (!confirm('Aprova rejistu ' + ids.length + '? Sei kria Projetu no Partisipante iha Sentru Dadus.')) return;
    const r = await api('rejistuAprova', ids); toast('Aprova ona: projetu ' + r.projetu + ', partisipante ' + r.partisipante + '.'); S.raw = null; await load(); }
  async function muda(st) { const ids = sel(); if (!ids.length) return toast('Hili rejistu uluk.', true); const nota = st === 'Rejeita' ? prompt('Razaun (opsionál):', '') : null;
    for (const id of ids) await api('rejistuMuda', id, st, nota); toast('Status muda ba ' + st + '.'); await load(); }
  async function konfig() { const k = await api('rejistuKonfig', { tinan: $('#rjTinan').value, loke: $('#rjLoke').checked, taka: $('#rjTaka').value, tema: $('#rjTema').value, presiza: $$('#rjPresiza input:checked').map(c => c.value) }); toast('Konfigurasaun rai ona (tinan ' + k.tinan + ').'); await load(); }
  async function xls() {
    await window.lmsmLib('xlsx');
    const H = ['id', 'data', 'tinan', 'status', 'munisipiu', 'postu', 'nivel', 'eskola', 'dixiplina', 'titulu', 'k1_naran', 'k1_seksu', 'k1_klase', 'k2_naran', 'k2_seksu', 'k2_klase', 'k3_naran', 'k3_seksu', 'k3_klase', 'm_naran', 'm_seksu', 'link'];
    const ws = XLSX.utils.aoa_to_sheet([H].concat(R.rows.map(r => H.map(h => r[h] == null ? '' : r[h])))); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Rejistu');
    XLSX.writeFile(wb, 'Rejistu_LMSM_' + (R.k ? R.k.tinan : '') + '.xlsx');
  }
  const prev = D.onShow; D.onShow = v => { if (prev) prev(v); if (v === 'rej') busy(null, load); };
  $('#rjRef').onclick = e => busy(e.target, load); $('#rjFiltru').onchange = render; $('#rjBusk').oninput = render; $('#rjSoTinan').onchange = render;
  $('#rjAprova').onclick = e => busy(e.target, aprova); $('#rjHaree').onclick = e => busy(e.target, () => muda('Haree')); $('#rjRejeita').onclick = e => busy(e.target, () => muda('Rejeita'));
  $('#rjLembra').onclick = lembra; $('#lmHaruka').onclick = e => busy(e.target, lmHaruka); $('#lmKans').onclick = () => $('#dlgLembra').close();
  $('#lmAs').oninput = lmPv; $('#lmTx').oninput = lmPv;
  $('#rjKonfig').onclick = e => busy(e.target, konfig); $('#rjXls').onclick = e => busy(e.target, async () => xls());
  $('#rjCopy').onclick = () => { try { navigator.clipboard.writeText($('#rjLink').href); toast('Link kopia ona.'); } catch (e) { toast($('#rjLink').href); } };
})();
