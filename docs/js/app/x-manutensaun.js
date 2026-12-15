/* Moved out of index.html (inline <script>) so it can load with defer, in the same order. */
/* ═════════ LMSM – Tambahan: Manutensaun no seguransa (Admin ▸ Ferramenta) ═════════
   Konfigurasaun tinan · Taka avaliasaun · Backup · Rotina automátika · Arkivu · Verifika partilla Google Drive.
   Needs Manutensaun.gs. Júri haree de'it mensajen "Avaliasaun taka ona" bainhira admin taka. */
(function(){
  if (typeof S === 'undefined' || typeof api !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const adm = () => S.boot && S.boot.role === 'ADMIN';
  const M = { d: null, share: null, busy: false };
  const msg = t => { const m = document.getElementById('mnMsg'); if (m) m.textContent = t; };
  function act(fn, args, done, confirmText) {
    if (confirmText) {
      if (typeof confirmBox === 'function') return confirmBox('⚠️ Konfirma', '<p>' + E(confirmText) + '</p>', 'Sim, kontinua', () => run2(fn, args, done));
      if (!confirm(confirmText)) return;
    }
    return run2(fn, args, done);
  }
  async function run2(fn, args, done) {
    if (M.busy) return; M.busy = true; msg('Hein…');
    try { const r = await api(fn, ...(args || [])); if (done) done(r); else { M.d = r; paint(); } if (!done) msg('✅ Halo ona.'); }
    catch (e) { msg('⚠️ ' + ((e && e.message) || e)); }
    M.busy = false;
  }
  function paint() {
    const box = document.getElementById('mnCard'); if (!box || !M.d) return;
    const d = M.d, c = {}; d.cfg.forEach(x => c[x.k] = x.v);
    const auto = { folder_backup: 1, backup_ikus: 1, rotina_ikus: 1, avaliasaun_taka: 1 };
    const sh = M.share;
    box.innerHTML = `<h2 style="margin:0">🛡️ Manutensaun no seguransa</h2>
      <p class="muted" style="margin:4px 0 0">Ferramenta atu uza aplikasaun ba tinan barak ho seguru. <span id="mnMsg"></span></p>
      <div class="mnGrid">
        <div class="mnBox"><h3>🔒 Avaliasaun</h3>
          <p>Estatus: ${d.closed ? '<span class="mnSt no">TAKA – juri la bele submete</span>' : '<span class="mnSt ok">LOKE – juri bele avalia</span>'}</p>
          <p class="muted">Taka bainhira rezultadu finál ona. Juri sei haree mensajen no la bele submete tan.</p>
          ${d.closed ? '<button class="btn ghost sm" id="mnOpen">🔓 Loke fali avaliasaun</button>' : '<button class="btn danger sm" id="mnClose">🔒 Taka avaliasaun</button>'}</div>
        <div class="mnBox"><h3>💾 Backup</h3>
          <p>Backup ikus: <b>${E(c.backup_ikus || 'seidauk')}</b></p>
          <p class="muted">Kópia Google Sheet rezultadu kada loron (oras 2 dadeer). Rai ${E(c.backup_rai || '14')} ikus.</p>
          <button class="btn sm" id="mnBak">💾 Backup agora</button> ${d.backupFolder ? `<a class="btn ghost sm" href="${E(d.backupFolder)}" target="_blank" rel="noopener">📁 Folder backup</a>` : ''}</div>
        <div class="mnBox"><h3>⏱ Rotina automátika</h3>
          <p>${d.rotina.rotina ? '<span class="mnSt ok">ATIVU – timer ida kada minutu 15</span>' : '<span class="mnSt wa">LA ATIVU</span>'} ${d.rotina.backup ? '<span class="mnSt ok">backup kada loron</span>' : ''}</p>
          ${d.rotina.outros ? `<p class="hint">Timer tuan ${d.rotina.outros} sei iha – klik “Instala” atu troka ho timer ida de'it.</p>` : ''}
          <p class="muted">Ikus: ${E(c.rotina_ikus || '–')}</p>
          <button class="btn sm" id="mnRot">⏱ Instala / reinstala rotina</button> <button class="btn ghost sm" id="mnStop">⏸ Para rotina (hafoin eventu)</button></div>
        <div class="mnBox"><h3>🗄️ Arkivu tinan ${E(c.tinan)}</h3>
          <p class="muted">Kópia sheet rezultadu, lista tópiku, rejistrasaun no relatóriu PDF ba folder “LMSM ${E(c.tinan)} – Arkivu” (privadu).</p>
          <button class="btn sm" id="mnArc">🗄️ Arkiva agora</button> <span id="mnArcOut"></span></div>
      </div>
      <div class="mnBox" style="margin-top:14px"><h3>🔍 Partilla Google Drive (dadus pesoál)</h3>
        <p class="muted">Buka file / folder iha folder LMSM ne'ebé loke ba “ema hotu ho link”. Taka hotu hafoin taka avaliasaun (juri presiza loke dokumentu).</p>
        <button class="btn sm" id="mnScan">🔍 Verifika agora</button>
        ${sh && sh.items.length ? `<button class="btn danger sm" id="mnShutAll" ${d.closed ? '' : 'disabled title="Taka avaliasaun uluk"'}>🔒 Taka partilla hotu (${sh.items.length})</button>` : ''}
        ${sh ? `<p style="margin-top:8px"><b>${sh.items.length}</b> loke · verifika ${sh.scanned} item${sh.partial ? ' (la kompletu – tempu remata, klik fali)' : ''} · ${E(sh.asof)}</p>
          <div class="mnList">${sh.items.map(x => `<div><span class="mnSt ${/ANYONE/.test(x.access) ? 'no' : 'wa'}">${x.access === 'ANYONE_WITH_LINK' ? 'ho link' : E(x.access)}</span>
            <span style="flex:1"><a href="${E(x.url)}" target="_blank" rel="noopener"><b>${E(x.name)}</b></a><br><span class="muted">${E(x.type)} · ${E(x.path)}</span></span>
            <button class="btn ghost sm" data-shut="${E(x.id)}">🔒 Taka</button></div>`).join('') || '<div>✅ Laiha file loke.</div>'}</div>` : ''}
      </div>
      <div class="mnBox" style="margin-top:14px"><h3>⚙️ Konfigurasaun tinan (troka iha ne'e – la presiza troka kódigu)</h3>
        <div class="mnCfg">${d.cfg.filter(x => !auto[x.k]).map(x => `<label for="cf_${x.k}">${E(x.label)}</label><input id="cf_${x.k}" data-cf="${x.k}" type="text" value="${E(x.v)}">`).join('')}</div>
        <div style="margin-top:10px"><button class="btn sm" id="mnSave">💾 Rai konfigurasaun</button> <a class="btn ghost sm" href="${E(d.sheetUrl)}" target="_blank" rel="noopener">📄 Tab Konfigurasaun</a></div>
        <p class="muted">La presiza deploy foun. Countdown, poster anúnsiu no dokumentu revizaun uza valór foun hafoin refresh aplikasaun (cache minutu 5).</p>
      </div>`;
    const on = (id, f) => { const el = document.getElementById(id); if (el) el.onclick = f; };
    on('mnClose', () => act('setAvaliasaunTaka', [true], null, 'Taka avaliasaun? Juri sei la bele submete tan.'));
    on('mnOpen', () => act('setAvaliasaunTaka', [false]));
    on('mnBak', () => act('backupAgora', [], r => { msg('✅ Backup: ' + r.name); load(); }));
    on('mnRot', () => act('rotinaInstala'));
    on('mnStop', () => act('rotinaPara', [], null, 'Para timer automátiku hotu? (Uza hafoin eventu remata.)'));
    on('mnArc', () => act('arkivaTinan', [], r => { msg('✅ Arkivu kria ona.'); const o = document.getElementById('mnArcOut'); if (o) o.innerHTML = `<a href="${E(r.url)}" target="_blank" rel="noopener">📁 Loke arkivu</a>`; }, 'Kria arkivu tinan ne’e agora?'));
    on('mnScan', () => { msg('Verifika… (bele to’o minutu 4)'); act('verificaPartilha', [], r => { M.share = r; paint(); msg('✅ Verifika remata.'); }); });
    on('mnShutAll', () => act('takaPartilha', [M.share.items.map(x => x.id), true], r => { msg('✅ Taka ona: ' + r.done); M.share = null; paint(); }, 'Taka partilla ba file / folder hotu iha lista? Link sira ne’ebé fahe ona sei la funsiona tan.'));
    box.querySelectorAll('[data-shut]').forEach(b => b.onclick = () => act('takaPartilha', [[b.dataset.shut], false], r => { M.share.items = M.share.items.filter(x => x.id !== b.dataset.shut); paint(); msg('✅ Taka ona.'); },
      d.closed ? '' : 'Avaliasaun sei loke: se file / folder ne’e iha dokumentu projetu, juri sei la bele loke tan. Kontinua?'));
    on('mnSave', () => { const o = {}; box.querySelectorAll('[data-cf]').forEach(i => o[i.dataset.cf] = i.value); act('setKonfig', [o]); });
  }
  async function load() { try { M.d = await api('getManutensaun'); paint(); } catch (e) { const b = document.getElementById('mnCard'); if (b) b.innerHTML = '<h2>🛡️ Manutensaun</h2><p class="hint">' + E((e && e.message) || e) + ' – presiza Manutensaun.gs.</p>'; } }
  function panel() {
    if (!adm() || S.view !== 'tools' || document.getElementById('mnCard')) return;
    const top = document.querySelector('#app .card.top'); if (!top) return;
    const d = document.createElement('div'); d.className = 'card'; d.id = 'mnCard'; d.innerHTML = '<div class="center"><div class="spin"></div>Manutensaun…</div>';
    top.parentNode.insertBefore(d, top); if (M.d) paint(); load();
  }
  function closedBar() {
    const c = S.boot && S.boot.cfg; if (!c || !c.avaliasaun_taka || !S.token) return;
    if (['start', 'home'].indexOf(S.view) < 0 || document.getElementById('closedBar')) return;
    const app = document.getElementById('app'); if (!app.firstChild) return;
    const d = document.createElement('div'); d.className = 'closedBar'; d.id = 'closedBar';
    d.textContent = '🔒 Avaliasaun taka ona. Ita bele haree avaliasaun ne’ebé submete ona, maibé la bele submete foun.';
    app.insertBefore(d, app.firstChild);
  }
  function run() { try { panel(); closedBar(); } catch (e) { console.warn('LMSM man', e); } }
  const app = document.getElementById('app');
  if (app) new MutationObserver(run).observe(app, { childList: true });
  run();
})();
