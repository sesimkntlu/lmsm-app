/* ═════════ LMSM – Studio ▸ 👁 Utilizadór LMSM Haree (Admin de'it) ═════════
 * Ema rejistu rasik ho email iha haree.html (servidór: zz_Haree.gs). Iha ne'e Admin:
 *  • haree lista utilizadór, bloke ka loke fali, haruka kódigu foun;
 *  • hili album Galeria ne'ebé utilizadór bele haree (padraun: laiha – foto kanorin la sai se Admin la hili);
 *  • hili se rejistu foun presiza aprovasaun Admin ka lae (padraun: lae – kódigu haruka kedas).
 * Planu LMSM 2027: Admin hakerek iha Google Sheet rezultadu ▸ tab "Planu LMSM 2027". */
(function () {
  if (window.lmsmHareeAdm) return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tok = () => { try { if (typeof S !== 'undefined' && S && S.token) return S.token; } catch (e) { } return ''; };
  const call = (fn, ...a) => window.LMSM_API.call(fn, [tok()].concat(a));
  const EST = { ATIVU: ['🟢 Ativu', '#1f7a3d', '#dcefd9'], PENDENTE: ['⏳ Hein', '#8a6410', '#fbf0d3'], BLOKE: ['⛔ Bloke', '#9b2c2c', '#f6dcdc'] };

  async function render(el) {
    el.innerHTML = '<div class="card top"><h1>👁 Utilizadór LMSM Haree</h1><p class="muted">Karrega…</p></div>';
    let d; try { d = await call('hareeUtilLista'); } catch (e) { el.innerHTML = '<div class="card"><p class="hint">⚠️ ' + E(e.message) + '</p></div>'; return; }
    paint(el, d);
  }
  function paint(el, d) {
    const n = k => d.lista.filter(u => u.estadu === k).length;
    el.innerHTML = `<div class="card top"><h1>👁 Utilizadór LMSM Haree</h1>
      <p class="muted" style="margin:0">Ema rejistu rasik ho email no haree buat 8 de'it: Galeria, Lista tópiku, Dashboard, Planu LMSM 2027, Formuláriu Rejistrasaun, Formatu LMSM, Poster Anúnsiu rezultadu 2026 no Tópiku 10 Klasifikasaun Di'ak. La bele download, imprime ka kopia; marka-bee logo LMSM no email.</p>
      <p style="margin:8px 0 0">🔗 Link ba utilizadór: <a href="${E(d.link)}" target="_blank" rel="noopener">${E(d.link)}</a></p>
      <p class="muted" style="margin:6px 0 0">Ativu: <b>${n('ATIVU')}</b> · Hein: <b>${n('PENDENTE')}</b> · Bloke: <b>${n('BLOKE')}</b></p></div>

    <div class="card"><h2>⚙️ Rejistu</h2>
      <label style="display:flex;gap:10px;align-items:center;font-weight:600"><input type="checkbox" id="hrAp" ${d.aprova ? 'checked' : ''} style="width:22px;height:22px"> Rejistu foun presiza Admin aprova uluk</label>
      <p class="muted" style="margin:4px 0 0">${d.aprova ? 'Ema rejistu → Ita simu email → klik ✔ Aprova → nia simu kódigu.' : 'Agora: ema rejistu → kódigu haruka kedas ba nia email.'}</p></div>

    <div class="card"><h2>🖼️ Album Galeria ba utilizadór</h2>
      <p class="muted">Hili album ne'ebé utilizadór bele haree. ⚠️ Foto iha kanorin (labarik menor) – hili de'it album ne'ebé Ita kontente atu hatudu.</p>
      <div id="hrAlb" style="display:grid;gap:6px">${d.albums.map(a => `<label style="display:flex;gap:10px;align-items:center;font-weight:500"><input type="checkbox" value="${E(a.id)}" ${d.album.indexOf(a.id) > -1 ? 'checked' : ''} style="width:20px;height:20px"> ${E(a.name)}</label>`).join('') || '<p class="muted">Laiha album iha Drive ▸ Galeria LMSM.</p>'}</div>
      <button class="btn sm" id="hrAlbSv" style="margin-top:10px">💾 Rai album</button></div>

    <div class="card"><h2>🗓️ Planu LMSM 2027</h2><p class="muted" style="margin:0">Hakerek planu iha Google Sheet rezultadu ▸ tab <b>“${E(d.planuTab)}”</b> (koluna: Bainhira · Atividade · Fatin · Nota). Utilizadór haree kedas. Tab mamuk → “Sei prepara hela”.</p></div>

    <div class="card"><h2>👥 Lista utilizadór (${d.lista.length})</h2>
      <input id="hrQ" type="search" placeholder="🔎 Buka email ka naran" aria-label="Buka utilizadór" style="margin-bottom:8px">
      <div style="overflow:auto"><table class="kolT" style="width:100%;border-collapse:collapse"><thead><tr><th>Naran / email</th><th>Instituisaun</th><th>Estadu</th><th>Rejistu · login ikus</th><th></th></tr></thead><tbody id="hrTb"></tbody></table></div></div>`;
    const tb = el.querySelector('#hrTb');
    const draw = () => {
      const q = el.querySelector('#hrQ').value.toLowerCase().trim();
      tb.innerHTML = d.lista.filter(u => !q || (u.email + ' ' + u.naran).toLowerCase().indexOf(q) > -1).map(u => {
        const s = EST[u.estadu] || [u.estadu, '#333', '#eee'];
        return `<tr><td><b>${E(u.naran)}</b><br><small>${E(u.email)}</small></td><td>${E(u.inst)}</td>
          <td><span style="display:inline-block;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700;color:${s[1]};background:${s[2]}">${E(s[0])}</span></td>
          <td><small>${E(u.data)}<br>${E(u.ikus || '–')}</small></td>
          <td style="white-space:nowrap">${u.estadu !== 'ATIVU' ? `<button class="btn sm" data-a="aprova" data-e="${E(u.email)}">✔ ${u.estadu === 'BLOKE' ? 'Loke fali' : 'Aprova'}</button> ` : ''}${u.estadu !== 'BLOKE' ? `<button class="btn sm ghost" data-a="bloke" data-e="${E(u.email)}">⛔ Bloke</button> ` : ''}${u.estadu === 'ATIVU' ? `<button class="btn sm ghost" data-a="kodigu" data-e="${E(u.email)}" title="Kódigu foun (kódigu tuan la funsiona tan) no haruka ba email">🔑 Kódigu foun</button>` : ''}</td></tr>`;
      }).join('') || '<tr><td colspan="5" class="muted">Seidauk iha utilizadór.</td></tr>';
      tb.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
        const a = b.dataset.a, e = b.dataset.e;
        if (a === 'bloke' && !confirm('Bloke ' + e + '? Nia sei la bele tama tan.')) return;
        if (a === 'kodigu' && !confirm('Halo kódigu foun ba ' + e + ' no haruka ba nia email? Kódigu tuan la funsiona tan.')) return;
        b.disabled = true;
        try { d = await call('hareeUtilEstadu', e, a); paint(el, d); } catch (x) { alert(x.message); b.disabled = false; }
      });
    };
    el.querySelector('#hrQ').oninput = draw; draw();
    el.querySelector('#hrAp').onchange = async ev => { ev.target.disabled = true; try { d = await call('hareeUtilKonfig', { aprova: ev.target.checked }); paint(el, d); } catch (x) { alert(x.message); ev.target.disabled = false; } };
    el.querySelector('#hrAlbSv').onclick = async ev => {
      const ids = Array.from(el.querySelectorAll('#hrAlb input:checked')).map(i => i.value);
      ev.target.disabled = true;
      try { d = await call('hareeUtilKonfig', { album: ids }); paint(el, d); } catch (x) { alert(x.message); ev.target.disabled = false; }
    };
  }
  window.lmsmHareeAdm = { render };
})();
