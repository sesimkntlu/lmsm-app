(function () {
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const adm = () => S.token && S.boot && S.boot.role === 'ADMIN';
  const A = { d: null, timer: null, seg: 'all', npend: 0 };

  // ───── 1. Rejistu iha ekran login ─────
  // 2026-12-15 (Gab): ema foun ne'ebé "rejista" ba LMSM 2027 de'it (formuláriu rejistu.html), la'ós husu asesu ba dadus.
  // Asesu kompletu ba ema ne'ebé Admin SESIM fahe ona liu husi email (Juri / KO / Kolega). Ema seluk haree pájina públiku (haree.html).
  // Testu hotu iha lian 3: [Tetun, English, Português] – tuir lian ne'ebé ema hili.
  const RJ = {
    pend: ['⏳ Ita-nia pedidu asesu uluk sei hein Admin. Atu partisipa iha LMSM 2027, klik "Rejista ba LMSM 2027" iha okos.', '⏳ Your earlier access request is still with the Admin. To take part in LMSM 2027, tap "Register for LMSM 2027" below.', '⏳ O seu pedido de acesso anterior ainda está com o Admin. Para participar no LMSM 2027, toque em "Inscrever-se no LMSM 2027" abaixo.'],
    rej: ['⛔ Email ne\'e la iha asesu ba dadus. Atu partisipa iha LMSM 2027, klik "Rejista ba LMSM 2027" iha okos.', '⛔ This email has no access to the data. To take part in LMSM 2027, tap "Register for LMSM 2027" below.', '⛔ Este email não tem acesso aos dados. Para participar no LMSM 2027, toque em "Inscrever-se no LMSM 2027" abaixo.'],
    notReg: ['👉 Email ne\'e la iha asesu. Atu partisipa iha LMSM 2027, klik "Rejista ba LMSM 2027" iha okos.', '👉 This email has no access. To take part in LMSM 2027, tap "Register for LMSM 2027" below.', '👉 Este email não tem acesso. Para participar no LMSM 2027, toque em "Inscrever-se no LMSM 2027" abaixo.'],
    link: ['📝 Rejista ba LMSM 2027', '📝 Register for LMSM 2027', '📝 Inscrever-se no LMSM 2027'],
    title: ['📝 Rejista ba LMSM 2027', '📝 Register for LMSM 2027', '📝 Inscrever-se no LMSM 2027'],
    intro: ['Atu partisipa iha LMSM 2027, prienxe formuláriu rejistrasaun.', 'To take part in LMSM 2027, fill in the registration form.', 'Para participar no LMSM 2027, preencha o formulário de inscrição.'],
    form: ['📝 Loke formuláriu LMSM 2027', '📝 Open the LMSM 2027 form', '📝 Abrir o formulário LMSM 2027'],
    pub: ['👁 Haree informasaun LMSM (públiku)', '👁 See LMSM information (public)', '👁 Ver informação LMSM (pública)'],
    note: ['Atu haree informasaun, uza pájina públiku – la presiza login. Asesu ba dadus kompletu: ema ne\'ebé SESIM konvida liu husi email de\'it.', 'To see information, use the public page – no login needed. Full data access is only for people SESIM invited by email.', 'Para ver informação, use a página pública – não precisa de login. O acesso completo aos dados é só para quem a SESIM convidou por email.'],
    close: ['Taka', 'Close', 'Fechar']
  };
  const li = () => (typeof LANG !== 'undefined' && LANG === 'en') ? 1 : (typeof LANG !== 'undefined' && LANG === 'pt') ? 2 : 0;
  const R = k => RJ[k][li()] || RJ[k][0];
  function loginHook() {
    if (S.view !== 'login') return;
    const go = document.getElementById('lGo');
    let b = document.getElementById('rjLink');
    if (go && !b) {
      b = document.createElement('button'); b.id = 'rjLink'; b.className = 'rjLink'; b.type = 'button';
      b.onclick = signup; go.parentNode.appendChild(b);
    }
    if (b && b.textContent !== R('link')) b.textContent = R('link');
    const le = document.getElementById('lErr');
    if (le && !le.dataset.rj) {
      le.dataset.rj = '1';
      new MutationObserver(async () => {
        if (le.dataset.busy || le.textContent !== t('errNotReg')) return;
        const em = (document.getElementById('lEmail') || {}).value; if (!em) return;
        le.dataset.busy = '1';
        try {
          const r = await call('rejistuStatus', em.trim().toLowerCase());
          le.textContent = R(r.status === 'PENDENTE' ? 'pend' : r.status === 'REJEITA' ? 'rej' : 'notReg');
        } catch (e) { self.lmsmErr && lmsmErr(e, 'main-10:43'); } finally { setTimeout(() => { delete le.dataset.busy; }, 50); }
      }).observe(le, { childList: true, characterData: true, subtree: true });
    }
  }
  // La iha formuláriu "Husu asesu" ona: ema foun ba formuláriu LMSM 2027 ka pájina públiku.
  function signup() {
    document.getElementById('modal').innerHTML = `<div class="modal"><div class="box rjBox" role="dialog" aria-modal="true" aria-labelledby="rjT"><h2 id="rjT">${E(R('title'))}</h2>
      <p style="margin-top:0;font-size:16px">${E(R('intro'))}</p>
      <a class="btn full" href="rejistu.html" style="display:block;text-align:center;text-decoration:none;margin-bottom:10px">${E(R('form'))}</a>
      <a class="btn ghost full" href="haree.html" style="display:block;text-align:center;text-decoration:none;margin-bottom:10px">${E(R('pub'))}</a>
      <p class="muted" style="font-size:14px">${E(R('note'))}</p>
      <button class="btn ghost full" id="rjNo" type="button">${E(R('close'))}</button></div></div>`;
    document.getElementById('rjNo').onclick = () => document.getElementById('modal').innerHTML = '';
  }

  // ───── 2. Sinál online (kada minutu ida, ekran nakloke de'it) ─────
  const dev = (() => { const u = navigator.userAgent || ''; return (/Android/i.test(u) ? 'Android' : /iPhone|iPad/i.test(u) ? 'iPhone/iPad' : /Windows/i.test(u) ? 'Windows' : /Mac/i.test(u) ? 'Mac' : 'Seluk') + (/Mobile/i.test(u) ? ' · telemovel' : ''); })();
  let lastSig = 0, lastView = '';
  function sinal(force) {
    if (!S.token || document.hidden) return;
    if (!force && Date.now() - lastSig < 55000 && S.view === lastView) return;
    lastSig = Date.now(); lastView = S.view;
    call('sinalOnline', S.token, S.view || '', dev).catch(e => { self.lmsmErr && lmsmErr(e, 'main-10:65'); });
  }
  setInterval(() => sinal(false), 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sinal(true); });

  // ───── 3. Tab Admin "🔐 Asesu" ─────
  function addTabBtn() {
    if (!adm()) return;
    document.querySelectorAll('#app .tabs').forEach(t => {
      if (!t.querySelector('[data-at]') || t.querySelector('[data-ak]')) return;
      const b = document.createElement('button'); b.className = 'btn ' + (S.view === 'akses' ? '' : 'ghost'); b.setAttribute('data-ak', '1');
      b.innerHTML = '🔐 Asesu' + (A.npend ? `<span class="akBadge">${A.npend}</span>` : '');
      b.onclick = () => { render(); scrollTo(0, 0); }; t.appendChild(b);
    });
  }
  function setBadge() {
    document.querySelectorAll('[data-ak]').forEach(b => b.innerHTML = '🔐 Asesu' + (A.npend ? `<span class="akBadge">${A.npend}</span>` : ''));
  }
  let lastPN = 0;
  async function pollPend() {
    if (!adm() || Date.now() - lastPN < 120000) return; lastPN = Date.now();
    try { const n = await api('getPedNum'); if (n > A.npend && typeof toast === 'function') toast('🔔 Pedidu asesu foun: ' + n + ' hein aprovasaun'); A.npend = n; setBadge(); } catch (e) { self.lmsmErr && lmsmErr(e, 'main-10:88'); }
  }
  setInterval(() => { if (adm() && !document.hidden) { lastPN = 0; pollPend(); } }, 180000);

  async function render() {
    S.view = 'akses'; if (typeof hideBar === 'function') hideBar();
    const app = document.getElementById('app');
    app.innerHTML = roleTabs('akses') + '<div class="card center"><div class="spin"></div>Karrega asesu…</div>';
    if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn();
    try { A.d = await api('getAkses'); } catch (e) { if (S.view === 'akses') app.insertAdjacentHTML('beforeend', '<div class="card hint">' + E(e.message || e) + '</div>'); return; }
    if (S.view !== 'akses') return;
    draw();
    clearInterval(A.timer);
    A.timer = setInterval(async () => {
      if (S.view !== 'akses') { clearInterval(A.timer); return; }
      if (document.hidden || document.querySelector('#modal .modal')) return;
      try { const o = await api('getOnline'); if (S.view === 'akses') { A.d.online = o.online; drawOnline(); } } catch (e) { self.lmsmErr && lmsmErr(e, 'main-10:105'); }
    }, 30000);
  }
  const ROLE = r => r === 'ADMIN' ? 'Admin' : r === 'OC' ? 'Komisaun (KO)' : 'Júri';
  const VIEW = v => ({ start: 'Ekran prinsipál', list: 'Lista tópiku', form: 'Prense formuláriu', oc: 'Rezultadu', poster: 'Poster', people: 'Utilizadór', tools: 'Ferramenta', part: 'Partisipante', akses: 'Asesu', login: 'Login' }[v] || v || '–');
  function draw() {
    const d = A.d, app = document.getElementById('app');
    const pend = d.pedidu.filter(x => x.status === 'PENDENTE'); A.npend = pend.length;
    const on = d.online.filter(x => x.ago < 150).length;
    const fails = d.log.filter(x => /falla/i.test(x.acao)).length;
    app.innerHTML = roleTabs('akses') + `
      <div class="card top"><h2 style="margin-top:0">🔐 Asesu no seguransa</h2>
        <div class="akKpi"><div><b>${pend.length}</b><span>Pedidu hein aprovasaun</span></div><div><b>${on}</b><span>Online agora</span></div>
          <div><b>${d.pedidu.filter(x => x.status === 'APROVA').length}</b><span>Pedidu aprova ona</span></div><div><b style="color:${fails ? '#b23b3b' : '#0b5d55'}">${fails}</b><span>Login falla (150 ikus)</span></div></div>
        <p class="muted" style="margin:0">Dadus to'o ${E(d.asof)}. Ema foun husu asesu iha ekrán login ▸ "Husu asesu". ${d.appUrl ? '' : '⚠️ Link aplikasaun la hetan – email aprovasaun sei la iha butaun "Loke aplikasaun".'}</p></div>
      <div class="card"><h2 style="margin-top:0">📝 Pedidu asesu</h2>
        <div class="akSeg" id="akSeg">${[['all', 'Hotu'], ['PENDENTE', 'Pendente'], ['APROVA', 'Aprova'], ['REJEITA', 'Rejeita']].map(s => `<button data-s="${s[0]}" class="${A.seg === s[0] ? 'on' : ''}">${s[1]} (${s[0] === 'all' ? d.pedidu.length : d.pedidu.filter(x => x.status === s[0]).length})</button>`).join('')}</div>
        <div id="akPedList"></div></div>
      <div class="card"><h2 style="margin-top:0">🟢 Se mak online agora</h2><div id="akOn"></div></div>
      <div class="card"><h2 style="margin-top:0">📜 Log asesu (150 ikus)</h2>
        <div class="akSeg" id="akLogSeg"><button data-l="" class="on">Hotu</button><button data-l="falla">Login falla</button><button data-l="Login OK">Login OK</button><button data-l="Pedidu|Aprova|Rejeita">Pedidu / desizaun</button></div>
        <input id="akLogQ" placeholder="🔍 Buka email ka naran…" style="width:100%;box-sizing:border-box;padding:9px;border:1px solid #c9d3cf;border-radius:10px;margin-bottom:8px">
        <div class="akWrap" id="akLog"></div><p class="muted">Log kompletu iha tab "Log Asesu" iha Google Sheet rezultadu.</p></div>`;
    if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn(); setBadge();
    document.querySelectorAll('#akSeg [data-s]').forEach(b => b.onclick = () => { A.seg = b.dataset.s; document.querySelectorAll('#akSeg button').forEach(x => x.classList.toggle('on', x === b)); drawPed(); });
    let lf = '';
    const drawLog = () => {
      const q = (document.getElementById('akLogQ').value || '').toLowerCase(), re = lf ? new RegExp(lf, 'i') : null;
      const rows = d.log.filter(x => (!re || re.test(x.acao)) && (!q || (x.email + ' ' + x.name).toLowerCase().indexOf(q) > -1));
      document.getElementById('akLog').innerHTML = rows.length ? `<table class="akTbl"><tr><th>Oras</th><th>Ema</th><th>Asaun</th><th>Detallu</th></tr>${rows.map(x =>
        `<tr class="${/falla/i.test(x.acao) ? 'akFail' : ''}"><td>${E(x.t)}</td><td><b>${E(x.name || '–')}</b><br><span class="muted">${E(x.email)}${x.role ? ' · ' + E(ROLE(x.role)) : ''}</span></td><td>${E(x.acao)}</td><td>${E(x.det)}</td></tr>`).join('')}</table>` : '<p class="muted" style="padding:10px">Laiha.</p>';
    };
    document.querySelectorAll('#akLogSeg [data-l]').forEach(b => b.onclick = () => { lf = b.dataset.l; document.querySelectorAll('#akLogSeg button').forEach(x => x.classList.toggle('on', x === b)); drawLog(); });
    let qt; document.getElementById('akLogQ').oninput = () => { clearTimeout(qt); qt = setTimeout(drawLog, 200); };
    drawPed(); drawOnline(); drawLog();
  }
  function drawOnline() {
    const el = document.getElementById('akOn'); if (!el) return;
    const o = A.d.online;
    if (!o.length) { el.innerHTML = '<p class="muted">Seidauk iha ema online desde aplikasaun atualiza (dadus online rai to\'o minutu 30).</p>'; return; }
    const ago = s => s < 60 ? 'agora' : s < 3600 ? Math.round(s / 60) + ' min liu ba' : Math.round(s / 3600) + ' oras liu ba';
    el.innerHTML = `<div class="akWrap"><table class="akTbl"><tr><th>Status</th><th>Ema</th><th>Papél</th><th>Ekrán</th><th>Hahú</th><th>Aparellu</th></tr>${o.map(x => {
      const st = x.ago < 150 ? 'on' : x.ago < 900 ? 'idle' : 'off';
      return `<tr><td><span class="akDot ${st}"></span>${st === 'on' ? 'Online' : st === 'idle' ? 'Hein' : 'Offline'}<br><span class="muted">${ago(x.ago)}</span></td>
        <td><b>${E(x.name)}</b><br><span class="muted">${E(x.email)}</span></td><td>${E(ROLE(x.role))}${x.disc && x.role === 'JURI' ? '<br><span class="muted">' + E(x.disc) + '</span>' : ''}</td>
        <td>${E(VIEW(x.view))}</td><td>${x.min < 1 ? 'agora' : x.min + ' min'}</td><td>${E(x.dev)}</td></tr>`; }).join('')}</table></div>
      <p class="muted">🟢 Online = sinál iha minutu 2 ikus · 🟡 Hein = la uza minutu 2–15 (ka taka tab) · ⚪ Offline. Atualiza kada segundu 30.</p>`;
  }
  function drawPed() {
    const el = document.getElementById('akPedList'); if (!el) return;
    const rows = A.d.pedidu.filter(x => A.seg === 'all' || x.status === A.seg);
    if (!rows.length) { el.innerHTML = '<p class="muted">Laiha pedidu.</p>'; return; }
    el.innerHTML = rows.map(p => {
      const cls = p.status === 'APROVA' ? 'ok' : p.status === 'REJEITA' ? 'no' : '';
      const ed = p.status === 'PENDENTE' ? `<div class="akEd">
          <select data-r="${E(p.id)}"><option value="JURI" ${p.role === 'JURI' ? 'selected' : ''}>Juri</option><option value="OC" ${p.role === 'OC' ? 'selected' : ''}>Komisaun (KO)</option></select>
          <input data-dc="${E(p.id)}" value="${E(p.discipline)}" placeholder="Dixiplina (ezemplu: Fízika, Kímika)">
          <select data-g="${E(p.id)}"><option value="ESK" ${/ESK/.test(p.groups) && !/UNI/.test(p.groups) ? 'selected' : ''}>Eskola</option><option value="UNI" ${/UNI/.test(p.groups) && !/ESK/.test(p.groups) ? 'selected' : ''}>Universitáriu</option><option value="ESK,UNI" ${/ESK/.test(p.groups) && /UNI/.test(p.groups) ? 'selected' : ''}>Eskola + Universitáriu</option></select>
          <input data-n="${E(p.id)}" placeholder="Nota (opsionál)"></div>
        <div class="akBtns"><button class="btn" data-ok="${E(p.id)}">✅ Aprova + haruka kódigu</button><button class="btn ghost" data-no="${E(p.id)}">⛔ Rejeita</button></div>` :
        `<div class="m">${p.status === 'APROVA' ? '✅ Aprova' : '⛔ Rejeita'} husi ${E(p.by)} · ${E(p.when)}${p.note ? ' · Nota: ' + E(p.note) : ''}</div>`;
      return `<div class="akPed ${cls}"><h3>${E(p.name)} <span class="muted" style="font-size:13px;font-weight:500">· ${E(p.date)}</span></h3>
        <div class="m">📧 ${E(p.email)} · 📱 ${E(p.phone)}<br>💼 ${E(p.profession)} · 🏛 ${E(p.institution)}<br>
        🎯 Husu: <b>${E(ROLE(p.role))}</b>${p.discipline ? ' · ' + E(p.discipline) : ''}${p.groups ? ' · ' + E(p.groups) : ''}<br>💬 ${E(p.reason)}</div>
        ${p.flag ? `<div class="akFlag">⚠️ Konflitu interese? ${E(p.flag)}<br><span style="font-weight:500">Ema ne'ebé partisipa (kanorin ka manorin) labele sai juri ba tópiku sira-nian.</span></div>` : ''}
        ${p.juri && p.status === 'PENDENTE' ? '<div class="akOkJ">ℹ️ Email ne\'e iha ona tab Juri (bele konta blokeia). Aprova sei ativa fali no fó kódigu foun.</div>' : ''}
        ${ed}</div>`;
    }).join('');
    el.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => {
      const id = b.dataset.ok, p = A.d.pedidu.find(x => x.id === id), q = s => el.querySelector(s + '="' + id + '"]');
      const ed = { role: q('[data-r').value, discipline: q('[data-dc').value.split(',').map(x => x.trim()).filter(Boolean), groups: q('[data-g').value.split(','), note: q('[data-n').value };
      confirmBox('Aprova ' + E(p.name) + '?', `<p>Papél: <b>${E(ROLE(ed.role))}</b>${ed.role === 'JURI' ? ' · ' + E(ed.discipline.join(', ')) + ' · ' + E(ed.groups.join(' + ')) : ''}</p>
        <p class="muted">Ema ne'e tama tab Juri ho Kódigu Asesu foun, no simu email iha <b>${E(p.email)}</b>.${p.flag ? '<br><b style="color:#8a1f1f">⚠️ ' + E(p.flag) + '</b>' : ''}</p>`, '✅ Aprova', async () => {
        try { const r = await api('aprovaPedidu', id, ed); A.d = r; draw();
          const bad = /LA BA/.test(r.msg || '');
          document.getElementById('modal').innerHTML = `<div class="modal"><div class="box"><h2>${bad ? '⚠️ Aprova, maibé email la ba' : '✅ Aprova ona'}</h2><p style="font-size:16px">${E(r.msg || '')}</p><button class="btn full" id="akMok">OK</button></div></div>`;
          document.getElementById('akMok').onclick = () => document.getElementById('modal').innerHTML = ''; } catch (e) { alertErr(e); }
      });
    });
    el.querySelectorAll('[data-no]').forEach(b => b.onclick = () => {
      const id = b.dataset.no, p = A.d.pedidu.find(x => x.id === id), note = el.querySelector('[data-n="' + id + '"]').value;
      confirmBox('Rejeita ' + E(p.name) + '?', '<p class="muted">Ema ne\'e simu email badak katak pedidu la aprova.</p>', '⛔ Rejeita', async () => {
        try { A.d = await api('rejeitaPedidu', id, note); draw(); } catch (e) { alertErr(e); }
      });
    });
  }
  function alertErr(e) { if (typeof toast === 'function') toast('⚠️ ' + ((e && e.message) || e)); }

  function run() {
    try {
      loginHook(); addTabBtn();
      if (S.token) sinal(false);
      if (adm()) pollPend();
    } catch (e) { console.warn('LMSM akses', e); }
  }
  const app = document.getElementById('app');
  if (app) new MutationObserver(run).observe(app, { childList: true });
  run();
})();
