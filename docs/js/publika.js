/* ═════════ LMSM – 🌐 PUBLIKA BA WEB (Studio) ═════════
 * Hakerek post (anúnsiu, relatóriu, atividade, jogu, story, reel) iha lian 3, rai nu'udar rascunho, depois Publika.
 * Molok publika, server rai kópia (snapshot). "Hasai" → la iha web tan. "↶ Fila fali" → kansela asaun ikus.
 * Admin hakerek no publika; Komisaun Organizadora haree de'it. Presiza server: zz_Publika.gs. */
(function () {
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TIPU = { anunsiu: '📢 Anúnsiu', relatoriu: '📑 Relatóriu', atividade: '🔬 Atividade', jogu: '🎮 Jogu', story: '📱 Story', reel: '🎬 Reel' };
  const ST = { rascunho: ['Rascunho', 'nil'], publika: ['Iha web', 'ok'], muda: ['Iha mudansa – seidauk publika', 'warn'], hasai: ['Hasai husi web', 'no'] };
  const LI = [['en', 'English'], ['tet', 'Tetun'], ['pt', 'Português']];
  const P = { data: null, filtru: '', edit: null, lian: 'en', busy: false };
  const adm = () => S.boot && S.boot.role === 'ADMIN';
  const tit = x => x.titulu_en || x.titulu_tet || x.titulu_pt || '(la iha títulu)';
  const dt = s => s ? String(s).replace('T', ' ').slice(0, 16) : '';
  let box = null;

  const css = `.pbChip{display:inline-block;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700;margin-right:4px}
.pbChip.ok{background:#dcefd9;color:#1F7A3D}.pbChip.nil{background:#eef1f0;color:#56645f}.pbChip.warn{background:#fbf0d3;color:#8a6410}.pbChip.no{background:#f6dcdc;color:#9b2c2c}.pbChip.t{background:#e3f1ee;color:#0b5d55}
.pbItem{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap}.pbItem .tx{flex:1;min-width:220px}.pbItem h3{margin:4px 0;font-size:16px}
.pbItem .ac{display:flex;gap:6px;flex-wrap:wrap}.pbF{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
.pbF button{border:1.5px solid #9fc2b9;background:#fff;color:#0b5d55;border-radius:999px;padding:6px 12px;font:600 13px system-ui;cursor:pointer}.pbF button.on{background:#0b5d55;color:#fff}
.pbLi{display:flex;gap:6px;margin:10px 0 6px}.pbLi button{border:0;border-bottom:3px solid transparent;background:none;padding:6px 10px;font:700 14px system-ui;cursor:pointer;color:#56645f}.pbLi button.on{border-color:#0b5d55;color:#0b5d55}
.pbGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}.pbHist td{padding:4px 8px;font-size:13px;border-bottom:1px solid #eef1f0}`;
  if (!document.getElementById('pbCss')) { const st = document.createElement('style'); st.id = 'pbCss'; st.textContent = css; document.head.appendChild(st); }

  async function load() {
    try { P.data = await api('pubLista'); }
    catch (e) { P.data = { items: [], pushes: [], err: msgOf(e) }; }
    draw();
  }
  function draw() {
    if (!box || !box.isConnected || S.view !== 'publika') return;
    if (P.edit) return drawForm();
    const d = P.data;
    if (!d) { box.innerHTML = `<div class="card top"><h1>🌐 Publika ba web</h1><p class="muted">Karrega…</p></div>`; return; }
    const its = d.items.filter(x => !P.filtru || x.status === P.filtru);
    const ativu = id => d.pushes.some(h => h.publikasaun_id === id && !h.rollback_iha);
    const cnt = k => d.items.filter(x => x.status === k).length;
    box.innerHTML = `<div class="card top"><h1>🌐 Publika ba web</h1>
      <p class="muted" style="margin:0">Hakerek iha ne'e, depois <b>Publika</b>. Molok publika, sistema rai kópia ida. Web públiku hatudu de'it buat ne'ebé publika ona. <b>↶ Fila fali</b> kansela asaun ikus.</p>
      ${d.err ? `<p class="hint">⚠️ ${E(d.err)}</p>` : ''}
      ${adm() ? '<button class="btn" id="pbNew" style="margin-top:10px">＋ Post foun</button>' : '<p class="muted">👁 Komisaun: haree de\'it.</p>'}</div>
    <div class="pbF">${[['', 'Hotu (' + d.items.length + ')'], ['rascunho', 'Rascunho (' + cnt('rascunho') + ')'], ['publika', 'Iha web (' + cnt('publika') + ')'], ['muda', 'Iha mudansa (' + cnt('muda') + ')'], ['hasai', 'Hasai (' + cnt('hasai') + ')']]
      .map(f => `<button data-f="${f[0]}" class="${P.filtru === f[0] ? 'on' : ''}">${E(f[1])}</button>`).join('')}</div>
    ${its.length ? its.map(x => { const s = ST[x.status] || [x.status, 'nil'];
      return `<div class="card pbItem"><div class="tx"><span class="pbChip t">${E(TIPU[x.tipu] || x.tipu)}</span><span class="pbChip ${s[1]}">${E(s[0])}</span>${x.visibilidade === 'rekere' ? '<span class="pbChip nil">🔐 Download ho pedidu</span>' : ''}
        <h3>${E(tit(x))}</h3><div class="muted" style="font-size:13px">${x.publika_iha ? 'Publika ikus: ' + E(dt(x.publika_iha)) + ' · ' + E(x.publika_husi || '') : 'Seidauk publika'} · ${E(x.tinan || '')}</div></div>
        ${adm() ? `<div class="ac"><button class="btn ghost sm" data-ed="${E(x.id)}">✏️ Edita</button>
          ${x.status !== 'publika' ? `<button class="btn sm" data-pu="${E(x.id)}">🌐 Publika</button>` : ''}
          ${x.status === 'publika' || x.status === 'muda' ? `<button class="btn ghost sm" data-ha="${E(x.id)}">⛔ Hasai</button>` : ''}
          ${ativu(x.id) ? `<button class="btn ghost sm" data-rb="${E(x.id)}">↶ Fila fali</button>` : ''}</div>` : ''}</div>`; }).join('')
      : '<div class="card"><p class="muted">La iha post.</p></div>'}
    ${d.pushes.length ? `<details class="card"><summary style="cursor:pointer;font-weight:700">🕘 Istória publikasaun (${d.pushes.length})</summary><table class="pbHist">${d.pushes.slice(0, 40).map(h => {
      const it = d.items.find(x => x.id === h.publikasaun_id);
      return `<tr><td>${E(dt(h.data))}</td><td>${h.visibilidade === 'hasai' ? '⛔ Hasai' : '🌐 Publika'}${h.rollback_iha ? ' <span class="pbChip no">fila fali</span>' : ''}</td><td>${E(it ? tit(it) : h.publikasaun_id)}</td><td class="muted">${E(h.husi || '')}</td></tr>`; }).join('')}</table></details>` : ''}`;
    box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { P.filtru = b.dataset.f; draw(); });
    const nb = box.querySelector('#pbNew'); if (nb) nb.onclick = () => { P.edit = { tipu: 'anunsiu', visibilidade: 'publiku', tinan: new Date().getFullYear() }; P.lian = 'en'; draw(); };
    box.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { P.edit = Object.assign({}, d.items.find(x => x.id === b.dataset.ed)); P.lian = 'en'; draw(); });
    box.querySelectorAll('[data-pu]').forEach(b => b.onclick = () => act('pubPush', b.dataset.pu, 'Publika ona ✅'));
    box.querySelectorAll('[data-ha]').forEach(b => b.onclick = () => confirmBox('Hasai husi web?', '<p>Post ne\'e sei la mosu tan iha web públiku. Ita bele publika fali ka uza ↶ Fila fali.</p>', '⛔ Hasai', () => act('pubHasai', b.dataset.ha, 'Hasai ona')));
    box.querySelectorAll('[data-rb]').forEach(b => b.onclick = () => confirmBox('Fila fali asaun ikus?', '<p>Web fila ba estadu molok publikasaun (ka hasai) ikus: versaun publika uluk, ka la iha web se la iha.</p>', '↶ Fila fali', () => act('pubRollback', b.dataset.rb, 'Fila fali ona')));
  }
  async function act(fn, id, ok) {
    if (P.busy) return; P.busy = true;
    try { await api(fn, id); toast(ok); await load(); } catch (e) { toast(msgOf(e)); } finally { P.busy = false; }
  }
  function grab() {
    const e = P.edit, v = id => (box.querySelector('#' + id) || {}).value;
    if (box.querySelector('#pbTipu')) { e.tipu = v('pbTipu'); e.visibilidade = v('pbVis'); e.tinan = v('pbTinan'); e.thumb_file_id = v('pbThumb'); e.master_file_id = v('pbMaster'); }
    if (box.querySelector('#pbTit')) { e['titulu_' + P.lian] = v('pbTit'); e['testu_' + P.lian] = v('pbTxt'); }
  }
  function drawForm() {
    const e = P.edit, l = P.lian;
    box.innerHTML = `<div class="card top"><h1>${e.id ? '✏️ Edita post' : '＋ Post foun'}</h1>
      <div class="pbGrid">
        <div class="q"><label for="pbTipu">Tipu</label><select id="pbTipu">${Object.keys(TIPU).map(k => `<option value="${k}" ${e.tipu === k ? 'selected' : ''}>${TIPU[k]}</option>`).join('')}</select></div>
        <div class="q"><label for="pbVis">Ema se mak bele haree</label><select id="pbVis"><option value="publiku" ${e.visibilidade !== 'rekere' ? 'selected' : ''}>🌐 Públiku – ema hotu</option><option value="rekere" ${e.visibilidade === 'rekere' ? 'selected' : ''}>🔐 Download ho pedidu email</option></select></div>
        <div class="q"><label for="pbTinan">Tinan</label><input id="pbTinan" type="number" min="2014" max="2100" value="${E(e.tinan || '')}"></div></div>
      <div class="pbLi">${LI.map(x => `<button type="button" data-li="${x[0]}" class="${l === x[0] ? 'on' : ''}">${x[1]}${(e['titulu_' + x[0]] || '').trim() ? ' ✓' : ''}</button>`).join('')}</div>
      <p class="muted" style="margin:0 0 6px;font-size:13px">English mak lian prinsipál. Tetun no Português: tradusaun.</p>
      <div class="q"><label for="pbTit">Títulu (${E(l)})</label><input id="pbTit" maxlength="200" value="${E(e['titulu_' + l] || '')}"></div>
      <div class="q"><label for="pbTxt">Testu (${E(l)})</label><textarea id="pbTxt" rows="7" maxlength="5000">${E(e['testu_' + l] || '')}</textarea></div>
      <div class="pbGrid">
        <div class="q"><label for="pbThumb">Imajen (link Google Drive)</label><input id="pbThumb" placeholder="https://drive.google.com/…" value="${E(e.thumb_file_id || '')}"></div>
        <div class="q"><label for="pbMaster">Ficheiru (PDF / vídeo, link Drive)</label><input id="pbMaster" placeholder="https://drive.google.com/…" value="${E(e.master_file_id || '')}"></div></div>
      <div id="pbMsg" class="hint"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn" id="pbSave">💾 Rai rascunho</button><button class="btn" id="pbSavePub">🌐 Rai no Publika</button><button class="btn ghost" id="pbCancel">Kansela</button></div></div>`;
    box.querySelectorAll('[data-li]').forEach(b => b.onclick = () => { grab(); P.lian = b.dataset.li; drawForm(); });
    box.querySelector('#pbCancel').onclick = () => { P.edit = null; draw(); };
    const save = async pub => {
      if (P.busy) return; grab(); P.busy = true; box.querySelector('#pbMsg').textContent = t('wait');
      try { const r = await api('pubRai', P.edit); if (pub) await api('pubPush', r.id); toast(pub ? 'Publika ona ✅' : 'Rai ona'); P.edit = null; await load(); }
      catch (err) { const m = box.querySelector('#pbMsg'); if (m) m.textContent = msgOf(err); }
      finally { P.busy = false; }
    };
    box.querySelector('#pbSave').onclick = () => save(false);
    box.querySelector('#pbSavePub').onclick = () => save(true);
  }
  window.lmsmPublika = {
    render(el) {
      box = el; S.view = 'publika'; P.edit = null;
      if (typeof hideBar === 'function') try { hideBar(); } catch (e) { }
      el.innerHTML = ''; draw(); load(); scrollTo(0, 0);
    }
  };
})();
