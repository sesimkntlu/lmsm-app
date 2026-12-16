/* ═════════ LMSM – Studio ▸ 👁 Pájina públiku "LMSM Haree" (Admin de'it) ═════════
 * haree.html: ema hotu bele haree (la presiza login). Iha ne'e Admin hili:
 *  • album Galeria ne'ebé públiku bele haree (padraun: laiha – foto kanorin la sai se Admin la hili);
 *  • poster Top 10 (naran no foto kanorin) públiku ka lae (padraun: lae).
 * Planu LMSM 2027: Admin hakerek iha Google Sheet rezultadu ▸ tab "Planu LMSM 2027". Servidór: zz_Haree.gs. */
(function () {
  if (window.lmsmHareeAdm) return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tok = () => { try { if (typeof S !== 'undefined' && S && S.token) return S.token; } catch (e) { self.lmsmErr && lmsmErr(e, 'haree-admin:9'); } return ''; };
  const call = (fn, ...a) => window.LMSM_API.call(fn, [tok()].concat(a));

  const iha = () => typeof S === 'undefined' || S.view === 'hr';   // sei iha ekran ne'e? (servidór neineik: la hakerek iha ekran seluk)
  async function render(el) {
    if (typeof S !== 'undefined') S.view = 'hr';
    el.innerHTML = '<div class="card top"><h1>👁 Pájina públiku LMSM Haree</h1><p class="muted">Karrega…</p></div>';
    let d; try { d = await call('hareeUtilLista'); } catch (e) { if (iha()) el.innerHTML = '<div class="card"><p class="hint">⚠️ ' + E(e.message) + '</p></div>'; return; }
    if (iha()) paint(el, d);
  }
  function paint(el, d) {
    el.innerHTML = `<div class="card top"><h1>👁 Pájina públiku LMSM Haree</h1>
      <p class="muted" style="margin:0">Ema hotu bele haree, la presiza login: Galeria, Lista tópiku, Dashboard, Planu LMSM 2027, Formuláriu Rejistrasaun, Formatu LMSM, Poster Anúnsiu rezultadu 2026 no Tópiku 10 Klasifikasaun Di'ak. La bele download, imprime ka kopia; marka-bee logo LMSM.</p>
      <p style="margin:8px 0 0">🔗 Link: <a href="${E(d.link)}" target="_blank" rel="noopener">${E(d.link)}</a></p></div>

    <div class="card"><h2>🖼️ Album Galeria públiku</h2>
      <p class="muted">⚠️ Ema hotu iha internét bele haree. Foto iha kanorin (labarik menór) – hili de'it album ne'ebé Ita kontente atu hatudu ba públiku.</p>
      <div id="hrAlb" style="display:grid;gap:6px">${d.albums.map(a => `<label style="display:flex;gap:10px;align-items:center;font-weight:500"><input type="checkbox" value="${E(a.id)}" ${d.album.indexOf(a.id) > -1 ? 'checked' : ''} style="width:20px;height:20px"> ${E(a.name)}</label>`).join('') || '<p class="muted">Laiha album iha Drive ▸ Galeria LMSM.</p>'}</div>
      <button class="btn sm" id="hrAlbSv" style="margin-top:10px">💾 Rai album</button></div>

    <div class="card"><h2>🏅 Poster Tópiku 10 Klasifikasaun Di'ak</h2>
      <label style="display:flex;gap:10px;align-items:center;font-weight:600"><input type="checkbox" id="hrT10" ${d.t10 ? 'checked' : ''} style="width:22px;height:22px"> Hatudu ba públiku</label>
      <p class="muted" style="margin:4px 0 0">⚠️ Poster iha naran no foto kanorin. ${d.t10 ? 'Agora: ema hotu bele haree.' : 'Agora: taka – Admin no KO de\'it.'}</p></div>

    <div class="card"><h2>🗓️ Planu LMSM 2027</h2><p class="muted" style="margin:0">Hakerek planu iha Google Sheet rezultadu ▸ tab <b>“${E(d.planuTab)}”</b> (koluna: Bainhira · Atividade · Fatin · Nota). Públiku haree kedas. Tab mamuk → “Sei prepara hela”.</p></div>`;
    el.querySelector('#hrT10').onchange = async ev => {
      if (ev.target.checked && !confirm('Hatudu poster ho naran no foto kanorin ba ema hotu iha internét?')) { ev.target.checked = false; return; }
      ev.target.disabled = true; try { d = await call('hareeUtilKonfig', { t10: ev.target.checked }); paint(el, d); } catch (x) { alert(x.message); ev.target.disabled = false; } };
    el.querySelector('#hrAlbSv').onclick = async ev => {
      const ids = Array.from(el.querySelectorAll('#hrAlb input:checked')).map(i => i.value);
      ev.target.disabled = true;
      try { d = await call('hareeUtilKonfig', { album: ids }); paint(el, d); } catch (x) { alert(x.message); ev.target.disabled = false; }
    };
  }
  window.lmsmHareeAdm = { render };
})();
