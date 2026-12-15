/* LMSM – Sentru Dadus ▸ Rejistu: haree, aprova no jere formuláriu rejistrasaun (LMSM 2027 …). */
(function () {
  'use strict';
  const D = window.LMSM_D; if (!D) return;
  const { S, api, busy, toast, esc } = D;
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const R = { rows: [], k: null };
  async function load() {
    const r = await api('rejistuLista', {}); R.rows = r.rows; R.k = r.konfig;
    $('#rjTinan').value = r.konfig.tinan; $('#rjLoke').checked = r.konfig.loke; $('#rjTaka').value = r.konfig.taka || ''; $('#rjTema').value = r.konfig.tema || '';
    $('#rjEstadu').innerHTML = r.loke ? '🟢 <b>Loke</b> – públiku bele rejistu' : '🔴 <b>Taka</b>';
    const fd = $('#rjFolder'); if (fd) { fd.hidden = !r.folder; if (r.folder) fd.href = 'https://drive.google.com/drive/folders/' + encodeURIComponent(r.folder); }
    const url = location.href.replace(/[^/]*$/, '') + 'rejistu.html'; $('#rjLink').href = url; $('#rjLink').textContent = url;
    render();
  }
  function render() {
    const f = $('#rjFiltru').value, q = $('#rjBusk').value.toLowerCase(), t = String(R.k ? R.k.tinan : '');
    const rows = R.rows.filter(r => (!$('#rjSoTinan').checked || String(r.tinan) === t) && (!f || r.status === f) && (!q || [r.id, r.eskola, r.titulu, r.m_naran, r.munisipiu].join(' ').toLowerCase().indexOf(q) > -1));
    const c = st => R.rows.filter(r => r.status === st && String(r.tinan) === t).length;
    $('#rjSum').textContent = `Tinan ${t}: ${R.rows.filter(r => String(r.tinan) === t).length} rejistu · Foun ${c('Foun')} · Haree ${c('Haree')} · Aprova ${c('Aprova')} · Rejeita ${c('Rejeita')}`;
    const pill = s => `<span class="rjst rj-${s}">${s}</span>`;
    $('#rjTbl').innerHTML = '<table><thead><tr><th><input type="checkbox" id="rjAll"></th><th>Kódigu</th><th>Data</th><th>Status</th><th>Eskola</th><th>Munisípiu</th><th>Nivel</th><th>Dixiplina</th><th>Títulu</th><th>Kanorin</th><th>Manorin</th><th>Dokumentu</th></tr></thead><tbody>' +
      (rows.length ? rows.map(r => `<tr><td>${r.status === 'Aprova' ? '' : `<input type="checkbox" class="rjSel" value="${esc(r.id)}">`}</td><td><b>${esc(r.id)}</b></td><td class="muted">${esc(r.data)}</td><td>${pill(r.status)}</td><td>${esc(r.eskola)}</td><td>${esc(r.munisipiu)}${r.postu ? '<br><small class="muted">' + esc(r.postu) + '</small>' : ''}</td><td>${esc(r.nivel)}</td><td>${esc(r.dixiplina)}</td><td>${esc(r.titulu)}</td>
        <td>${[1, 2, 3].filter(i => r['k' + i + '_naran']).map(i => esc(r['k' + i + '_naran']) + ' <small class="muted">(' + esc(r['k' + i + '_seksu']) + (r['k' + i + '_klase'] ? ', ' + esc(r['k' + i + '_klase']) : '') + ')</small>').join('<br>')}</td>
        <td>${esc(r.m_naran)}${r.m_telefone ? '<br><small class="muted">' + esc(r.m_telefone) + ' · ' + esc(r.m_email) + '</small>' : ''}</td>
        <td>${String(r.file_id || '').split(/[,\s]+/).filter(String).map((id, n) => `<a href="https://drive.google.com/file/d/${esc(id)}/view" target="_blank" rel="noopener">📄 File ${n + 1}</a>`).join(' ')}${r.link ? ` <a href="${esc(r.link)}" target="_blank" rel="noopener">🔗 Link</a>` : ''}${r.nota_admin ? '<br><small class="muted">' + esc(r.nota_admin) + '</small>' : ''}</td></tr>`).join('') : '<tr><td colspan="12" class="muted">Seidauk iha rejistu.</td></tr>') + '</tbody></table>';
    const all = $('#rjAll'); if (all) all.onchange = () => $$('.rjSel').forEach(c => { c.checked = all.checked; });
  }
  const sel = () => $$('.rjSel:checked').map(c => c.value);
  async function aprova() { const ids = sel(); if (!ids.length) return toast('Hili rejistu uluk.', true);
    if (!confirm('Aprova rejistu ' + ids.length + '? Sei kria Projetu no Partisipante iha Sentru Dadus.')) return;
    const r = await api('rejistuAprova', ids); toast('Aprova ona: projetu ' + r.projetu + ', partisipante ' + r.partisipante + '.'); S.raw = null; await load(); }
  async function muda(st) { const ids = sel(); if (!ids.length) return toast('Hili rejistu uluk.', true); const nota = st === 'Rejeita' ? prompt('Razaun (opsionál):', '') : null;
    for (const id of ids) await api('rejistuMuda', id, st, nota); toast('Status muda ba ' + st + '.'); await load(); }
  async function konfig() { const k = await api('rejistuKonfig', { tinan: $('#rjTinan').value, loke: $('#rjLoke').checked, taka: $('#rjTaka').value, tema: $('#rjTema').value }); toast('Konfigurasaun rai ona (tinan ' + k.tinan + ').'); await load(); }
  async function xls() {
    await window.lmsmLib('xlsx');
    const H = ['id', 'data', 'tinan', 'status', 'munisipiu', 'postu', 'nivel', 'eskola', 'dixiplina', 'titulu', 'k1_naran', 'k1_seksu', 'k1_klase', 'k2_naran', 'k2_seksu', 'k2_klase', 'k3_naran', 'k3_seksu', 'k3_klase', 'm_naran', 'm_seksu', 'link'];
    const ws = XLSX.utils.aoa_to_sheet([H].concat(R.rows.map(r => H.map(h => r[h] == null ? '' : r[h])))); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Rejistu');
    XLSX.writeFile(wb, 'Rejistu_LMSM_' + (R.k ? R.k.tinan : '') + '.xlsx');
  }
  const prev = D.onShow; D.onShow = v => { if (prev) prev(v); if (v === 'rej') busy(null, load); };
  $('#rjRef').onclick = e => busy(e.target, load); $('#rjFiltru').onchange = render; $('#rjBusk').oninput = render; $('#rjSoTinan').onchange = render;
  $('#rjAprova').onclick = e => busy(e.target, aprova); $('#rjHaree').onclick = e => busy(e.target, () => muda('Haree')); $('#rjRejeita').onclick = e => busy(e.target, () => muda('Rejeita'));
  $('#rjKonfig').onclick = e => busy(e.target, konfig); $('#rjXls').onclick = e => busy(e.target, async () => xls());
  $('#rjCopy').onclick = () => { try { navigator.clipboard.writeText($('#rjLink').href); toast('Link kopia ona.'); } catch (e) { toast($('#rjLink').href); } };
})();
