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
      <p class="muted" style="margin:0">Hili buat ne'ebé aplikasaun jera ona, depois <b>Publika</b>. Molok publika, sistema rai kópia ida. Web públiku hatudu de'it buat ne'ebé publika ona. <b>↶ Fila fali</b> kansela asaun ikus.</p>
      ${d.err ? `<p class="hint">⚠️ ${E(d.err)}</p>` : ''}
      ${adm() ? '<button class="btn" id="pbNew" style="margin-top:10px">＋ Publika buat foun</button><p class="muted" style="margin:6px 0 0;font-size:13px">Hili poster, relatóriu, dashboard ka infografiku ne\'ebé aplikasaun jera ona. Ita hakerek deskrisaun de\'it.</p>' : '<p class="muted">👁 Komisaun: haree de\'it.</p>'}</div>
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
    const manual = () => { P.edit = { tipu: 'anunsiu', visibilidade: 'publiku', tinan: new Date().getFullYear() }; P.lian = 'en'; draw(); };
    const nb = box.querySelector('#pbNew');
    if (nb) nb.onclick = () => window.lmsmPubFonte ? window.lmsmPubFonte.pick({ api: (fn, ...a) => api(fn, ...a), onManual: manual }) : manual();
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
      <details${e.thumb_file_id || e.master_file_id ? ' open' : ''}><summary style="cursor:pointer;font-weight:700;margin:6px 0">📎 Imajen / file (link Drive)</summary><div class="pbGrid">
        <div class="q"><label for="pbThumb">Imajen (link Google Drive)</label><input id="pbThumb" placeholder="https://drive.google.com/…" value="${E(e.thumb_file_id || '')}"></div>
        <div class="q"><label for="pbMaster">Ficheiru (PDF / vídeo, link Drive)</label><input id="pbMaster" placeholder="https://drive.google.com/…" value="${E(e.master_file_id || '')}"></div></div></details>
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

  // ───── 🔐 Asesu download (lista permite · pedidu · log) ─────
  const G = { d: null, busy: false };
  async function gLoad() { try { G.d = await api('wlLista'); } catch (e) { G.d = { wl: [], pedidu: [], log: [], posts: [], err: msgOf(e) }; } gDraw(); }
  function gDraw() {
    if (!box || !box.isConnected || S.view !== 'gate') return;
    const d = G.d; if (!d) { box.innerHTML = '<div class="card top"><h1>🔐 Asesu download</h1><p class="muted">Karrega…</p></div>'; return; }
    const pt = id => { if (id === '*') return 'Hotu (post "rekere" hotu)'; const p = d.posts.find(x => x.id === id); return p ? p.titulu : id; };
    const pend = d.pedidu.filter(x => x.status === 'pendente');
    box.innerHTML = `<div class="card top"><h1>🔐 Asesu download</h1>
      <p class="muted" style="margin:0">Post ho vizibilidade <b>🔐 Download ho pedidu</b>: ema iha lista ne'e simu kódigu iha email no bele download. Ema seluk haruka pedidu, Ita aprova iha ne'e.</p>
      ${d.err ? `<p class="hint">⚠️ ${E(d.err)}</p>` : ''}${d.posts.length ? '' : '<p class="hint">Seidauk iha post "🔐 Download ho pedidu". Halo ida iha 🌐 Publika ba web.</p>'}
      ${d.posts.some(p => !p.ficheiru) ? '<p class="hint">⚠️ Post balu seidauk iha ficheiru (link Drive) – ema la bele download.</p>' : ''}</div>
    <div class="card"><h2 style="margin-top:0">📨 Pedidu foun (${pend.length})</h2>
      ${pend.length ? pend.map(x => `<div class="pbItem" style="border-top:1px solid #eef1f0;padding:8px 0"><div class="tx"><b>${E(x.husi)}</b><div class="muted" style="font-size:13px">${E(pt(x.ref_id))} · ${E(dt(x.data))}</div></div>
        ${adm() ? `<div class="ac"><button class="btn sm" data-ok="${E(x.id)}">✅ Aprova (loron 30)</button><button class="btn ghost sm" data-no="${E(x.id)}">✖ Rejeita</button></div>` : ''}</div>`).join('') : '<p class="muted">La iha pedidu.</p>'}</div>
    <div class="card"><h2 style="margin-top:0">✅ Lista permite (${d.wl.length})</h2>
      ${adm() ? `<div class="pbGrid"><div class="q"><label for="gEm">Email</label><input id="gEm" type="email" autocapitalize="off" placeholder="naran@eskola.tl"></div>
        <div class="q"><label for="gSc">Post</label><select id="gSc"><option value="*">Hotu</option>${d.posts.map(p => `<option value="${E(p.id)}">${E(p.titulu)}</option>`).join('')}</select></div>
        <div class="q"><label for="gDy">Válidu (loron, 0 = la remata)</label><input id="gDy" type="text" inputmode="numeric" value="30"></div></div>
        <button class="btn" id="gAdd">＋ Aumenta</button><div id="gMsg" class="hint"></div>` : ''}
      <table class="pbHist" style="margin-top:8px">${d.wl.map(w => `<tr><td><b>${E(w.email)}</b></td><td>${E(pt(String(w.scope)))}</td><td class="muted">${w.remata_iha ? 'to\'o ' + E(dt(w.remata_iha).slice(0, 10)) : 'la remata'}</td>
        <td>${adm() ? `<button class="btn ghost sm" data-rm="${E(w.email)}|${E(w.scope)}">Hasai</button>` : ''}</td></tr>`).join('') || '<tr><td class="muted">Mamuk.</td></tr>'}</table></div>
    <details class="card"><summary style="cursor:pointer;font-weight:700">📥 Log download (${d.log.length})</summary><table class="pbHist">${d.log.slice(0, 100).map(l => `<tr><td>${E(dt(l.data))}</td><td>${E(l.email)}</td><td>${E(pt(String(l.publikasaun_id)))}</td><td class="muted">${E(l.verifika_via)}</td></tr>`).join('') || '<tr><td class="muted">Mamuk.</td></tr>'}</table></details>
    ${d.pedidu.length > pend.length ? `<details class="card"><summary style="cursor:pointer;font-weight:700">🗂️ Pedidu tuan (${d.pedidu.length - pend.length})</summary><table class="pbHist">${d.pedidu.filter(x => x.status !== 'pendente').map(x => `<tr><td>${E(dt(x.data))}</td><td>${E(x.husi)}</td><td>${E(pt(String(x.ref_id)))}</td><td>${x.status === 'aprova' ? '✅' : '✖'} ${E(x.status)}</td></tr>`).join('')}</table></details>` : ''}`;
    const run = async (fn, args, ok) => { if (G.busy) return; G.busy = true; try { const r = await api(fn, ...args); toast(r && r.avizu ? r.avizu : ok); await gLoad(); } catch (e) { toast(msgOf(e)); } finally { G.busy = false; } };
    box.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => run('wlPedidu', [b.dataset.ok, true], 'Aprova ona – email haruka ✅'));
    box.querySelectorAll('[data-no]').forEach(b => b.onclick = () => run('wlPedidu', [b.dataset.no, false], 'Rejeita ona'));
    box.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const p = b.dataset.rm.split('|'); confirmBox('Hasai husi lista?', `<p>${E(p[0])}</p>`, 'Hasai', () => run('wlHasai', [p[0], p[1]], 'Hasai ona')); });
    const ad = box.querySelector('#gAdd');
    if (ad) ad.onclick = () => { const em = box.querySelector('#gEm').value.trim(); if (!/^\S+@\S+\.\S+$/.test(em)) { box.querySelector('#gMsg').textContent = 'Email la loos.'; return; }
      run('wlAumenta', [em, box.querySelector('#gSc').value, Number(box.querySelector('#gDy').value) || 0], 'Aumenta ona ✅'); };
  }
  window.lmsmPublika = {
    reload() { if (box && box.isConnected && S.view === 'publika' && !P.edit) load(); },
    render(el) {
      box = el; S.view = 'publika'; P.edit = null;
      if (typeof hideBar === 'function') try { hideBar(); } catch (e) { }
      el.innerHTML = ''; draw(); load(); scrollTo(0, 0);
    },
    renderGate(el) {
      box = el; S.view = 'gate'; G.d = null;
      if (typeof hideBar === 'function') try { hideBar(); } catch (e) { }
      gDraw(); gLoad(); scrollTo(0, 0);
    }
  };
})();
