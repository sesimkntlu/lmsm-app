(function () {
  const DISC = ['Biolojia', 'Fízika', 'Kímika', 'Matemátika'];
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const adm = () => S.token && S.boot && S.boot.role === 'ADMIN';
  const A = { d: null, timer: null, seg: 'all', npend: 0 };

  // ───── 1. Rejistu iha ekran login ─────
  // Testu hotu iha lian 3: [Tetun, English, Português] – tuir lian ne'ebé ema hili.
  const RJ = {
    pend: ['⏳ Ita-nia pedidu asesu sei hein aprovasaun husi Admin. Bainhira aprova, Ita sei simu email ho Kódigu Asesu.', '⏳ Your access request is waiting for Admin approval. Once it is approved, you will receive an email with your access code.', '⏳ O seu pedido de acesso aguarda a aprovação do Admin. Após a aprovação, receberá um email com o código de acesso.'],
    rej: ['⛔ Pedidu asesu ba email ne\'e la aprova. Kontaktu Admin.', '⛔ The access request for this email was not approved. Contact the Admin.', '⛔ O pedido de acesso deste email não foi aprovado. Contacte o Admin.'],
    notReg: ['👉 Email ne\'e seidauk rejistu. Klik "Husu asesu (Rejistu)" iha okos.', '👉 This email is not registered yet. Tap "Request access (Registration)" below.', '👉 Este email ainda não está registado. Toque em "Pedir acesso (Registo)" abaixo.'],
    link: ['📝 La iha asesu? Husu asesu (Rejistu)', '📝 No access? Request access (Registration)', '📝 Sem acesso? Pedir acesso (Registo)'],
    title: ['📝 Husu asesu – LMSM', '📝 Request access – LMSM', '📝 Pedir acesso – LMSM'],
    intro: ['Prienxe formuláriu. Admin sei verifika no aprova. Bainhira aprova, Ita sei simu <b>Kódigu Asesu</b> iha Ita nia email.', 'Fill in the form. The Admin will review and approve your request. Once it is approved, you will receive your <b>access code</b> by email.', 'Preencha o formulário. O Admin vai verificar e aprovar o seu pedido. Após a aprovação, receberá o <b>código de acesso</b> no seu email.'],
    email: ['Email (ne\'ebé Ita uza beibeik) *', 'Email (the one you use regularly) *', 'Email (o que usa habitualmente) *'],
    name: ['Naran Kompletu *', 'Full name *', 'Nome completo *'],
    prof: ['Profisaun *', 'Profession *', 'Profissão *'],
    profPh: ['ezemplu: Dosente, Profesór, Inspetór', 'example: Lecturer, Teacher, Inspector', 'exemplo: Docente, Professor, Inspetor'],
    inst: ['Instituisaun / Fatin serbisu *', 'Institution / Workplace *', 'Instituição / Local de trabalho *'],
    phone: ['Númeru Kontaktu (WhatsApp) *', 'Contact number (WhatsApp) *', 'Número de contacto (WhatsApp) *'],
    role: ['Papél ne\'ebé Ita husu *', 'Requested role *', 'Função pretendida *'],
    roleJ: ['Júri (avalia tópiku)', 'Jury (evaluates topics)', 'Júri (avalia tópicos)'],
    roleO: ['Komisaun Organizadór (haree de\'it)', 'Organizing Committee (view only)', 'Comissão Organizadora (apenas visualização)'],
    disc: ['Dixiplina *', 'Discipline *', 'Disciplina *'],
    grp: ['Parte ne\'ebé Ita avalia *', 'Category you will evaluate *', 'Categoria que vai avaliar *'],
    esk: ['Eskola (Ensinu Báziku + Ensinu Sekundáriu)', 'School (Basic + Secondary education)', 'Escola (Ensino Básico + Ensino Secundário)'],
    uni: ['Universitáriu', 'University', 'Ensino Universitário'],
    why: ['Razaun / Se mak konvida Ita? *', 'Reason / Who invited you? *', 'Motivo / Quem fez o convite? *'],
    whyPh: ['ezemplu: Konvida husi Komisaun LMSM liu husi karta nú. ...', 'example: Invited by the LMSM Committee in letter no. ...', 'exemplo: Convite da Comissão LMSM através da carta n.º ...'],
    req: ['Prienxe informasaun hotu ho marka *.', 'Fill in all fields marked *.', 'Preencha todos os campos marcados com *.'],
    cancel: ['Kansela', 'Cancel', 'Cancelar'],
    send: ['📨 Haruka pedidu', '📨 Send request', '📨 Enviar pedido'],
    sending: ['Prosesa hela…', 'Sending…', 'A enviar…'],
    thanks: ['Obrigadu!', 'Thank you!', 'Obrigado!'],
    already: ['✅ Email ne\'e rejistu ona. Uza Kódigu Asesu ne\'ebé Ita simu iha email. Haluha kódigu? Kontaktu Admin.', '✅ This email is already registered. Use the access code you received by email. Forgot it? Contact the Admin.', '✅ Este email já está registado. Use o código de acesso que recebeu por email. Esqueceu-o? Contacte o Admin.'],
    sent: ['✅ Pedidu haruka ona. Admin sei verifika. Bainhira aprova, Ita simu email ho Kódigu Asesu (haree mós folder Spam).', '✅ Request sent. The Admin will review it. Once it is approved, you will receive an email with your access code (please also check your Spam folder).', '✅ Pedido enviado. O Admin vai analisá-lo. Após a aprovação, receberá um email com o código de acesso (verifique também a pasta de Spam).']
  };
  const DISC_L = { 'Biolojia': ['Biolojia', 'Biology', 'Biologia'], 'Fízika': ['Fízika', 'Physics', 'Física'], 'Kímika': ['Kímika', 'Chemistry', 'Química'], 'Matemátika': ['Matemátika', 'Mathematics', 'Matemática'] };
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
        } catch (e) { } finally { setTimeout(() => { delete le.dataset.busy; }, 50); }
      }).observe(le, { childList: true, characterData: true, subtree: true });
    }
  }
  function signup() {
    const em = ((document.getElementById('lEmail') || {}).value || '').trim();
    const chk = (n, arr, vals) => `<div class="rjChk">${arr.map((x, i) => `<label><input type="checkbox" name="${n}" value="${E(vals ? vals[i] : x)}"> ${E(x)}</label>`).join('')}</div>`;
    const discLbl = DISC.map(d => (DISC_L[d] || [d])[li()] || d);
    document.getElementById('modal').innerHTML = `<div class="modal"><div class="box rjBox"><h2>${E(R('title'))}</h2>
      <p class="muted" style="margin-top:0">${R('intro')}</p>
      <div class="q"><label>${E(R('email'))}</label><input id="rjEmail" type="email" autocapitalize="off" value="${E(em)}"></div>
      <div class="q"><label>${E(R('name'))}</label><input id="rjName" maxlength="80"></div>
      <div class="q"><label>${E(R('prof'))}</label><input id="rjProf" maxlength="80" placeholder="${E(R('profPh'))}"></div>
      <div class="q"><label>${E(R('inst'))}</label><input id="rjInst" maxlength="120"></div>
      <div class="q"><label>${E(R('phone'))}</label><input id="rjPhone" inputmode="tel" maxlength="30" placeholder="+670 7..."></div>
      <div class="q"><label>${E(R('role'))}</label><select id="rjRole"><option value="JURI">${E(R('roleJ'))}</option><option value="OC">${E(R('roleO'))}</option></select></div>
      <div id="rjJ"><div class="q"><label>${E(R('disc'))}</label>${chk('rjDisc', discLbl, DISC)}</div>
      <div class="q"><label>${E(R('grp'))}</label>${chk('rjGrp', [R('esk'), R('uni')], ['ESK', 'UNI'])}</div></div>
      <div class="q"><label>${E(R('why'))}</label><textarea id="rjWhy" rows="3" maxlength="400" placeholder="${E(R('whyPh'))}"></textarea></div>
      <input class="rjHp" id="rjWeb" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div id="rjErr" class="hint"></div>
      <div class="row2"><button class="btn ghost" id="rjNo">${E(R('cancel'))}</button><button class="btn" id="rjOk">${E(R('send'))}</button></div></div></div>`;
    const $m = s => document.querySelector(s);
    $m('#rjRole').onchange = e => { $m('#rjJ').style.display = e.target.value === 'OC' ? 'none' : ''; };
    $m('#rjNo').onclick = () => document.getElementById('modal').innerHTML = '';
    $m('#rjOk').onclick = async () => {
      const vals = n => Array.from(document.querySelectorAll('input[name="' + n + '"]:checked')).map(x => x.value);
      const d = { email: $m('#rjEmail').value, name: $m('#rjName').value, profession: $m('#rjProf').value, institution: $m('#rjInst').value,
        phone: $m('#rjPhone').value, role: $m('#rjRole').value, discipline: vals('rjDisc'), groups: vals('rjGrp'), reason: $m('#rjWhy').value, website: $m('#rjWeb').value };
      if (!d.email || !d.name || !d.profession || !d.institution || !d.phone || !d.reason) { $m('#rjErr').textContent = R('req'); return; }
      $m('#rjOk').disabled = true; $m('#rjOk').textContent = R('sending');
      try {
        const r = await call('rejistuPedidu', d);
        const msg = R(r.status === 'REJISTU_ONA' ? 'already' : 'sent');
        document.querySelector('#modal .box').innerHTML = `<h2>${E(R('thanks'))}</h2><p style="font-size:16px">${E(msg)}</p><button class="btn full" id="rjClose">OK</button>`;
        document.getElementById('rjClose').onclick = () => document.getElementById('modal').innerHTML = '';
      } catch (e) { $m('#rjErr').textContent = (e && e.message) || String(e); $m('#rjOk').disabled = false; $m('#rjOk').textContent = R('send'); }
    };
  }

  // ───── 2. Sinál online (kada minutu ida, ekran nakloke de'it) ─────
  const dev = (() => { const u = navigator.userAgent || ''; return (/Android/i.test(u) ? 'Android' : /iPhone|iPad/i.test(u) ? 'iPhone/iPad' : /Windows/i.test(u) ? 'Windows' : /Mac/i.test(u) ? 'Mac' : 'Seluk') + (/Mobile/i.test(u) ? ' · telemovel' : ''); })();
  let lastSig = 0, lastView = '';
  function sinal(force) {
    if (!S.token || document.hidden) return;
    if (!force && Date.now() - lastSig < 55000 && S.view === lastView) return;
    lastSig = Date.now(); lastView = S.view;
    call('sinalOnline', S.token, S.view || '', dev).catch(() => { });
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
    try { const n = await api('getPedNum'); if (n > A.npend && typeof toast === 'function') toast('🔔 Pedidu asesu foun: ' + n + ' hein aprovasaun'); A.npend = n; setBadge(); } catch (e) { }
  }
  setInterval(() => { if (adm() && !document.hidden) { lastPN = 0; pollPend(); } }, 180000);

  async function render() {
    S.view = 'akses'; if (typeof hideBar === 'function') hideBar();
    const app = document.getElementById('app');
    app.innerHTML = roleTabs('akses') + '<div class="card center"><div class="spin"></div>Karrega asesu…</div>';
    if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn();
    try { A.d = await api('getAkses'); } catch (e) { app.innerHTML += '<div class="card hint">' + E(e.message || e) + '</div>'; return; }
    if (S.view !== 'akses') return;
    draw();
    clearInterval(A.timer);
    A.timer = setInterval(async () => {
      if (S.view !== 'akses') { clearInterval(A.timer); return; }
      if (document.hidden || document.querySelector('#modal .modal')) return;
      try { const o = await api('getOnline'); if (S.view === 'akses') { A.d.online = o.online; drawOnline(); } } catch (e) { }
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
        <p class="muted" style="margin:0">Dadus to'o ${E(d.asof)}. Ema foun husu asesu iha ekran login ▸ "Husu asesu". ${d.appUrl ? '' : '⚠️ Link aplikasaun la hetan – email aprovasaun sei la iha butaun "Loke aplikasaun".'}</p></div>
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
    el.innerHTML = `<div class="akWrap"><table class="akTbl"><tr><th>Status</th><th>Ema</th><th>Papél</th><th>Ekran</th><th>Hahú</th><th>Aparellu</th></tr>${o.map(x => {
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
          <select data-r="${E(p.id)}"><option value="JURI" ${p.role === 'JURI' ? 'selected' : ''}>Júri</option><option value="OC" ${p.role === 'OC' ? 'selected' : ''}>Komisaun (KO)</option></select>
          <input data-dc="${E(p.id)}" value="${E(p.discipline)}" placeholder="Dixiplina (ezemplu: Fízika, Kímika)">
          <select data-g="${E(p.id)}"><option value="ESK" ${/ESK/.test(p.groups) && !/UNI/.test(p.groups) ? 'selected' : ''}>Eskola</option><option value="UNI" ${/UNI/.test(p.groups) && !/ESK/.test(p.groups) ? 'selected' : ''}>Universitáriu</option><option value="ESK,UNI" ${/ESK/.test(p.groups) && /UNI/.test(p.groups) ? 'selected' : ''}>Eskola + Universitáriu</option></select>
          <input data-n="${E(p.id)}" placeholder="Nota (opsionál)"></div>
        <div class="akBtns"><button class="btn" data-ok="${E(p.id)}">✅ Aprova + haruka kódigu</button><button class="btn ghost" data-no="${E(p.id)}">⛔ Rejeita</button></div>` :
        `<div class="m">${p.status === 'APROVA' ? '✅ Aprova' : '⛔ Rejeita'} husi ${E(p.by)} · ${E(p.when)}${p.note ? ' · Nota: ' + E(p.note) : ''}</div>`;
      return `<div class="akPed ${cls}"><h3>${E(p.name)} <span class="muted" style="font-size:13px;font-weight:500">· ${E(p.date)}</span></h3>
        <div class="m">📧 ${E(p.email)} · 📱 ${E(p.phone)}<br>💼 ${E(p.profession)} · 🏛 ${E(p.institution)}<br>
        🎯 Husu: <b>${E(ROLE(p.role))}</b>${p.discipline ? ' · ' + E(p.discipline) : ''}${p.groups ? ' · ' + E(p.groups) : ''}<br>💬 ${E(p.reason)}</div>
        ${p.flag ? `<div class="akFlag">⚠️ Konflitu interese? ${E(p.flag)}<br><span style="font-weight:500">Ema ne'ebé partisipa (kanorin ka manorin) labele sai júri ba tópiku sira-nian.</span></div>` : ''}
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
