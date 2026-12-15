/* Moved out of index.html (inline <script>) so it can load with defer, in the same order. */
/* ═════════ LMSM – Tambahan: tab "📧 Revizaun Email" (Admin) ═════════
   Butaun "📧 Atualiza husi email": lee email ho dokumentu revizaun, rai iha Drive (LMSM 2026 ▸ Dokumentu Revizaun LMSM 2026)
   no atualiza dokumentu tópiku iha aplikasaun (dokumentu foun = "Loke dokumentu 1"). Lista hatudu dokumentu hotu ho status;
   dokumentu ne'ebé aplikasaun la hatene tópiku: Admin hili tópiku → 💾 Rai. Needs zz_RevizaunEmail.gs. Paste right BEFORE </body>. */
(function () {
  if (typeof S === 'undefined' || typeof api !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const adm = () => S.token && S.boot && S.boot.role === 'ADMIN';
  const R = { d: null, f: 'all', msg: '', busy: false };
  const ST = s => /✅/.test(s) ? 'ok' : /⚠️/.test(s) ? 'wait' : /☑️|⏭/.test(s) ? 'old' : /❌/.test(s) ? 'bad' : '';

  function addTabBtn() {
    if (!adm()) return;
    document.querySelectorAll('#app .tabs').forEach(t => {
      if (!t.querySelector('[data-at]') || t.querySelector('[data-rev]')) return;
      const b = document.createElement('button'); b.className = 'btn ' + (S.view === 'rev' ? '' : 'ghost'); b.setAttribute('data-rev', '1'); b.textContent = '📧 Revizaun Email';
      b.onclick = () => { render(); scrollTo(0, 0); };
      const ref = t.querySelector('[data-sko]') || t.querySelector('[data-se]');
      ref && ref.nextSibling ? t.insertBefore(b, ref.nextSibling) : t.appendChild(b);
    });
  }
  const shell = inner => { const app = document.getElementById('app'); app.innerHTML = (typeof roleTabs === 'function' ? roleTabs('rev') : '') + inner;
    if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn(); return app; };
  const errBox = e => '<div class="card hint">' + E((e && e.message) || e) + '<br><small>Presiza script file zz_RevizaunEmail.gs (Deploy ▸ Manage deployments ▸ ✏️ ▸ New version).</small></div>';

  async function render(force) {
    S.view = 'rev'; if (typeof hideBar === 'function') hideBar();
    if (force || !R.d) {
      shell('<div class="card center"><div class="spin"></div>Karrega lista revizaun…</div>');
      try { R.d = await api('adminRevizaunList'); } catch (e) { shell(errBox(e)); return; }
      if (S.view !== 'rev') return;
    }
    draw();
  }

  function draw() {
    const d = R.d, rows = d.rows.slice().reverse();
    const cnt = k => rows.filter(r => ST(r.status) === k).length;
    const F = { all: ['Hotu', rows.length], wait: ['⚠️ Hein tópiku', cnt('wait')], ok: ['✅ Iha aplikasaun', cnt('ok')], old: ['☑️ Tuan / la uza', cnt('old')] };
    const list = rows.filter(r => R.f === 'all' || ST(r.status) === R.f);
    const opts = sel => '<option value="">— Hili tópiku —</option><option value="LAE"' + (sel === 'LAE' ? ' selected' : '') + '>⏭ La uza dokumentu ne\'e</option>' +
      d.topics.map(p => `<option value="${E(p.id)}"${p.id === sel ? ' selected' : ''}>${E(p.title)} · ${E(p.school)}</option>`).join('');
    const tr = list.map(r => {
      const w = ST(r.status) === 'wait', pick = w ? (r.sug || '') : r.id;
      return `<tr><td style="white-space:nowrap">${E(r.date)}</td>
        <td><b>${E(r.from)}</b><br><small>${E(r.subject)}</small></td>
        <td>${r.url ? `<a href="${E(r.url)}" target="_blank" rel="noopener">📄 ${E(r.file || 'Dokumentu')}</a>` : E(r.file)}</td>
        <td>${w ? '' : `<div>${E(r.title || '')}</div><small>${E(r.school || '')}</small>`}
          <div data-ed="${r.row}" style="${w ? '' : 'display:none;'}margin-top:4px"><select data-sel="${r.row}">${opts(pick)}</select>
            <button class="btn sm" data-sv="${r.row}">💾 Rai</button>${w && r.sug ? ' <small>Sujestaun: ' + E(r.sugTitle || r.sug) + ' (' + E(r.score) + ')</small>' : ''}</div>
          ${w ? '' : `<button class="btn sm ghost" data-tk="${r.row}" style="margin-top:4px">✏️ Troka tópiku</button>`}</td>
        <td><span class="revSt ${ST(r.status)}">${E(r.status || '')}</span></td></tr>`;
    }).join('');
    shell(`<div class="revHero"><div class="k">LMSM 2026 · Dokumentu revizaun</div><h2>📧 Revizaun husi Email</h2>
        <div class="sub">Lee email ${E(d.mailbox || '')} (desde ${E(d.desde)}) ho dokumentu ne'ebé hadi’a tuir feedback juri, rai iha Drive no troka dokumentu tópiku iha aplikasaun.
          Dokumentu foun sai <b>Loke dokumentu 1</b>; dokumentu orijinál sai <b>dokumentu 2</b>. Karta, konfirmasaun, formuláriu no foto la uza.</div>
        <div class="revBar"><button class="btn" id="revGo" ${R.busy ? 'disabled' : ''}>📧 Atualiza husi email</button>
          ${d.folderUrl ? `<a class="btn ghost" href="${E(d.folderUrl)}" target="_blank" rel="noopener">📁 Folder Drive</a>` : ''}
          ${d.logUrl ? `<a class="btn ghost" href="${E(d.logUrl)}" target="_blank" rel="noopener">📋 Tab "Revizaun Email"</a>` : ''}</div>
        <div class="revMsg" id="revMsg">${E(R.msg)}</div></div>
      <div class="card"><div class="revPills">${Object.keys(F).map(k => `<button data-f="${k}" class="${R.f === k ? 'on' : ''}">${F[k][0]} · ${F[k][1]}</button>`).join('')}</div>
        ${list.length ? `<div class="revWrap"><table class="revTbl"><thead><tr><th style="width:120px">Data</th><th>Husi / Asuntu</th><th>Dokumentu</th><th style="min-width:260px">Tópiku</th><th>Status</th></tr></thead><tbody>${tr}</tbody></table></div>`
          : `<p class="hint">${rows.length ? 'La iha dokumentu iha filtru ne\'e.' : 'Seidauk iha dokumentu. Klik "📧 Atualiza husi email".'}</p>`}</div>`);
    const app = document.getElementById('app');
    app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { R.f = b.dataset.f; draw(); });
    app.querySelectorAll('[data-tk]').forEach(b => b.onclick = () => { const x = app.querySelector(`[data-ed="${b.dataset.tk}"]`); if (x) x.style.display = ''; b.style.display = 'none'; });
    app.querySelectorAll('[data-sv]').forEach(b => b.onclick = async () => {
      const row = +b.dataset.sv, v = app.querySelector(`[data-sel="${row}"]`).value;
      if (!v) { alert('Hili tópiku uluk.'); return; }
      b.disabled = true; b.textContent = '⏳';
      try { R.d = await api('adminRevizaunSet', row, v); R.msg = R.d.msg || ''; if (typeof OC !== 'undefined') { try { OC.rows = await api('getOverview'); } catch (e2) { self.lmsmErr && lmsmErr(e2, 'x-revizaun-email:72'); } } draw(); }
      catch (e) { b.disabled = false; b.textContent = '💾 Rai'; alert((e && e.message) || e); }
    });
    const go = document.getElementById('revGo');
    if (go) go.onclick = async () => {
      R.busy = true; go.disabled = true; go.textContent = '⏳ Hein… (minutu 1–5)'; document.getElementById('revMsg').textContent = 'Lee email no grava dokumentu sira iha Drive…';
      try { R.d = await api('adminRevizaunEmail'); R.msg = R.d.msg || ''; if (typeof OC !== 'undefined') { try { OC.rows = await api('getOverview'); } catch (e2) { self.lmsmErr && lmsmErr(e2, 'x-revizaun-email:78'); } } }
      catch (e) { R.msg = '⚠️ ' + ((e && e.message) || e); }
      R.busy = false; if (S.view === 'rev') draw();
    };
  }

  function run() { try { addTabBtn(); } catch (e) { console.warn('LMSM rev', e); } }
  const app = document.getElementById('app');
  if (app) new MutationObserver(run).observe(app, { childList: true });
  run();
})();
