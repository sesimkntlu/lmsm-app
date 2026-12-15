/* ═════════ LMSM 2026 – Tambahan: 🏆 SELESAUN TOP 10 ═════════
   • Selesionadór (maximu 10): butaun "🏆 Selesaun Top 10" iha ekran login → email + Kódigu Selesaun → lista tópiku PASA hotu
     → valór eskala 1–5 ba kritériu 7 (+ konflitu interese + komentáriu). Bele troka to'o Admin taka selesaun.
   • Admin: tab "🏆 Top 10" → aumenta / bloke selesionadór, kódigu, email kódigu, rank ao vivu, taka selesaun, rai rezultadu.
   • Komisaun (OC): tab "🏆 Top 10" → haree rank no progresu de'it (la haree kódigu).
   Needs Top10.gs. Ekran avaliasaun júri la muda. */
(function () {
  if (typeof S === 'undefined' || typeof call !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = () => (typeof LANG !== 'undefined' && LANG === 'en') ? 1 : (typeof LANG !== 'undefined' && LANG === 'pt') ? 2 : 0;
  const L3 = a => a[L()] || a[0];
  const f1 = x => x == null || x === '' ? '–' : String(Math.round(x * 10) / 10).replace('.', ',');
  const TX = {
    btn: ['🏆 Selesaun Top 10 (selesionadór)', '🏆 Top 10 selection (selectors)', '🏆 Seleção Top 10 (selecionadores)'],
    title: ['🏆 Selesaun Top 10 – LMSM 2026', '🏆 Top 10 Selection – LMSM 2026', '🏆 Seleção Top 10 – LMSM 2026'],
    close: ['✕ Taka', '✕ Close', '✕ Fechar'], logout: ['Sai', 'Log out', 'Sair'],
    loginHelp: ['Tama ho Ita-nia email no Kódigu Selesaun ne\'ebé Komisaun Organizadór fó (la hanesan ho kódigu juri).',
      'Log in with your email and the Selection Code given by the Organizing Committee (not the jury code).',
      'Entre com o seu email e o Código de Seleção dado pela Comissão Organizadora (não é o código do júri).'],
    email: ['Email (ka naran-uzuáriu)', 'Email (or username)', 'Email (ou nome de utilizador)'], code: ['Kódigu Selesaun', 'Selection code', 'Código de seleção'], enter: ['🔑 Tama', '🔑 Log in', '🔑 Entrar'],
    notSel: ['Email ne\'e la iha lista selesionadór Top 10 (ka bloke). Kontaktu Komisaun Organizadór.', 'This email is not on the Top 10 selector list (or is blocked). Contact the Organizing Committee.', 'Este email não está na lista de selecionadores Top 10 (ou está bloqueado). Contacte a Comissão Organizadora.'],
    locked: ['Kódigu sala barak liu – bloke. Husu kódigu foun ba Admin.', 'Too many wrong codes – locked. Ask the Admin for a new code.', 'Demasiados códigos errados – bloqueado. Peça um novo código ao Admin.'],
    bad: ['Kódigu sala. Tentativa restu:', 'Wrong code. Attempts left:', 'Código errado. Tentativas restantes:'],
    sess: ['Sesaun remata. Favór tama fali.', 'Session ended. Please log in again.', 'Sessão terminada. Entre novamente.'],
    hello: ['Benvindu', 'Welcome', 'Bem-vindo/a'],
    intro: ['Fó valór ba tópiku PASA nivel eskola (Ensinu Báziku Siklu 3 no Sekundáriu) tuir aprezentasaun no espozisaun kanorin sira. Kritériu 10 bazeia ba objetivu LMSM, tema 2026 (Siénsia ba Pás no Dezenvolvimentu) no ODS (SDG); kada kritériu eskala 1–5. Sistema sura média husi selesionadór hotu no hili tópiku 10 ho valór aas liu.',
      'Score every PASSED school-level topic (Basic cycle 3 and Secondary) based on the students\' presentation and exhibition. The 10 criteria follow the LMSM goals, the 2026 theme (Science for peace and development) and the SDGs; each uses a 1–5 scale. The system averages all selectors and picks the 10 highest-scoring topics.',
      'Avalie todos os tópicos APROVADOS do nível escolar (Básico 3.º ciclo e Secundário) com base na apresentação e exposição dos alunos. Os 10 critérios seguem os objetivos do LMSM, o tema de 2026 (Ciência para a paz e o desenvolvimento) e os ODS; cada um usa uma escala de 1–5. O sistema calcula a média dos selecionadores e escolhe os 10 tópicos com maior pontuação.'],
    prog: ['Progresu', 'Progress', 'Progresso'], of: ['husi', 'of', 'de'], topics: ['tópiku', 'topics', 'tópicos'],
    all: ['Hotu', 'All', 'Todos'], todo: ['Seidauk valór', 'Not scored yet', 'Por avaliar'], done: ['Valór ona', 'Scored', 'Avaliados'],
    allDisc: ['Dixiplina hotu', 'All disciplines', 'Todas as disciplinas'], search: ['🔍 Buka títulu ka eskola…', '🔍 Search title or school…', '🔍 Procurar título ou escola…'],
    none: ['Laiha tópiku.', 'No topics.', 'Sem tópicos.'], back: ['‹ Fila ba lista', '‹ Back to list', '‹ Voltar à lista'],
    doc: ['📄 Dokumentu', '📄 Document', '📄 Documento'], vid: ['🎬 Video / Canva', '🎬 Video / Canva', '🎬 Vídeo / Canva'],
    coi: ['Konflitu interese – ha\'u la fó valór ba tópiku ne\'e (ezemplu: ha\'u-nia eskola / kanorin / família)', 'Conflict of interest – I will not score this topic (e.g. my own school / student / family)', 'Conflito de interesses – não avalio este tópico (ex.: a minha escola / aluno / família)'],
    comment: ['Komentáriu (opsionál)', 'Comment (optional)', 'Comentário (opcional)'],
    sdg: ['🌍 ODS (SDG) ne’ebé tópiku ne’e kontribui – hili ida ka liu (opsionál, la tama valór)', '🌍 SDGs this topic contributes to – pick one or more (optional, not scored)', '🌍 ODS para que este tópico contribui – escolha um ou mais (opcional, não pontuado)'],
    total: ['Valór', 'Score', 'Pontuação'], save: ['💾 Rai valór', '💾 Save score', '💾 Guardar pontuação'], saveNext: ['💾 Rai & tuirmai ›', '💾 Save & next ›', '💾 Guardar e seguinte ›'],
    saved: ['✅ Valór grava ona', '✅ Score saved', '✅ Pontuação guardada'], need: ['Hili valór ba kritériu hotu:', 'Choose a score for every criterion:', 'Escolha uma pontuação para cada critério:'],
    closed: ['🔒 Selesaun taka ona – valór la bele troka tan.', '🔒 Selection closed – scores can no longer be changed.', '🔒 Seleção encerrada – as pontuações já não podem ser alteradas.'],
    allDone: ['🎉 Ita hetan ona valór ba tópiku hotu! Obrigadu barak. Ita bele nafatin troka valór to\'o selesaun taka.', '🎉 You have scored all topics! Thank you. You can still change scores until the selection closes.', '🎉 Avaliou todos os tópicos! Obrigado. Ainda pode alterar até ao encerramento.'],
    wait: ['Hein…', 'Please wait…', 'Aguarde…'], loading: ['Karrega…', 'Loading…', 'A carregar…'], refresh: ['↻ Atualiza', '↻ Refresh', '↻ Atualizar'],
    edit: ['Ita bele troka valór no klik "Grava" fali.', 'You can change the scores and click "Save" again.', 'Pode alterar e clicar "Guardar" novamente.'],
    unsaved: ['Valór seidauk submete (ezbosu Grava ona automátiku). Sai nafatin?', 'Scores not submitted yet (draft saved automatically). Leave anyway?', 'Pontuação ainda não submetida (rascunho guardado automaticamente). Sair mesmo assim?'],
    myDb: ['Ha’u-nia rezultadu no rezultadu jerál', 'My results and overall results', 'Os meus resultados e resultados gerais'],
    draftOk: ['☁️ Ezbosu grava ona', '☁️ Draft saved', '☁️ Rascunho guardado'],
    draftNote: ['✏️ Ita-nia ezbosu (seidauk submete) karrega ona – kontinua no klik "Grava".', '✏️ Your unsaved draft was loaded – continue and click "Save".', '✏️ O seu rascunho (não submetido) foi carregado – continue e clique "Guardar".']
  };
  const LV = { SK3: ['Ensinu Báziku Siklu 3', 'Basic cycle 3', 'Básico 3.º ciclo'], SEK: ['Ensinu Sekundáriu', 'Secondary', 'Secundário'], UNI: ['Universitáriu', 'University', 'Universitário'] };
  const T = { tok: '', d: null, view: 'list', cur: null, f: { lv: '', disc: '', q: '', st: '' }, draft: null, dirty: false };
  try { T.tok = sessionStorage.getItem('t10tok') || ''; } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:50'); }
  const t10call = (fn, ...a) => call(fn, T.tok, ...a).catch(e => { if (String((e && e.message) || e).indexOf('T10_SESAUN') > -1) { T.tok = ''; try { sessionStorage.removeItem('t10tok'); } catch (x) { self.lmsmErr && lmsmErr(x, 'top10:51'); } loginView(L3(TX.sess)); throw new Error('…'); } throw e; });

  // ───────── janela selesionadór ─────────
  function wrap() {
    let w = document.getElementById('t10Wrap');
    if (!w) { w = document.createElement('div'); w.id = 't10Wrap'; document.body.appendChild(w); }
    document.body.style.overflow = 'hidden';
    return w;
  }
  // rascunho automátiku: rai resposta iha servidór (segundu 2 hafoin troka) maske seidauk klik "Rai"
  const DQ = { t: null };
  function queueDraft(ms) { if (!T.d || T.d.closed) return; clearTimeout(DQ.t); DQ.t = setTimeout(sendDraft, ms || 1800); }
  function sendDraft() {
    clearTimeout(DQ.t); const D = T.draft; if (!D || !T.dirty || !T.tok || (T.d && T.d.closed)) return;
    const pl = { id: D.id, k: D.k.slice(), coi: D.coi, comment: D.comment, sdg: D.sdg.slice() };
    call('t10Draft', T.tok, pl).then(r => {
      if (!r || !r.ok) return;
      const p = T.d && T.d.topics.find(x => x.id === pl.id); if (p) p.draft = { at: r.at, k: pl.k, coi: pl.coi, comment: pl.comment, sdg: pl.sdg.join(', ') };
      const m = document.getElementById('t10Msg'); if (m && !/…/.test(m.textContent)) { m.style.color = ''; m.textContent = L3(TX.draftOk) + ' ' + r.at; }
    }).catch(e => { self.lmsmErr && lmsmErr(e, 'top10:70'); });
  }
  window.addEventListener('pagehide', () => { try { sendDraft(); } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:73'); } });
  function closeWrap() {
    sendDraft();
    if (T.dirty && !confirm(L3(TX.unsaved))) return;
    const w = document.getElementById('t10Wrap'); if (w) w.remove(); document.body.style.overflow = ''; T.dirty = false;
  }
  function top(sub) {
    return `<div class="tTop"><h2>${L3(TX.title)}${sub ? `<small>${E(sub)}</small>` : ''}</h2>
      <select id="t10Lang">${['tet', 'pt', 'en'].map(l => `<option value="${l}" ${((typeof LANG !== 'undefined' ? LANG : 'tet') === l) ? 'selected' : ''}>${{ tet: 'Tetun', pt: 'PT', en: 'EN' }[l]}</option>`).join('')}</select>
      ${T.tok ? `<button id="t10Out">${L3(TX.logout)}</button>` : ''}<button id="t10X">${L3(TX.close)}</button></div>`;
  }
  function bindTop() {
    const w = document.getElementById('t10Wrap'); if (!w) return;
    const x = w.querySelector('#t10X'); if (x) x.onclick = closeWrap;
    const o = w.querySelector('#t10Out'); if (o) o.onclick = async () => { if (T.dirty && !confirm(L3(TX.unsaved))) return; T.dirty = false; try { await call('t10Logout', T.tok); } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:86'); } T.tok = ''; T.d = null; try { sessionStorage.removeItem('t10tok'); } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:87'); } loginView(''); };
    const l = w.querySelector('#t10Lang'); if (l) l.onchange = () => { const ls = document.getElementById('langSel'); if (ls) { ls.value = l.value; ls.dispatchEvent(new Event('change')); } else if (typeof LANG !== 'undefined') LANG = l.value; redraw(); };
  }
  function redraw() { if (!document.getElementById('t10Wrap')) return; if (!T.tok) return loginView(''); if (T.view === 'form' && T.cur) return formView(T.cur, true); listView(); }

  function open() { wrap(); T.tok ? loadData() : loginView(''); }
  function loginView(msg) {
    const w = wrap(), lg = window.__logos || (S.boot && S.boot.logos) || [];
    w.innerHTML = `<div class="tIn">${top('')}
      <div class="card top t10Hero" style="text-align:center">${lg.length ? `<div style="display:flex;justify-content:center;gap:18px;margin-bottom:8px">${lg.slice(0, 2).map(s => `<img src="${s}" alt="" style="height:64px">`).join('')}</div>` : ''}
        <h1>${L3(TX.title)}</h1><p>${L3(TX.loginHelp)}</p></div>
      <div class="card">${msg ? `<p class="hint" style="font-size:15px">${E(msg)}</p>` : ''}
        <div class="q"><label for="t10E">${L3(TX.email)}</label><input id="t10E" type="text" inputmode="email" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="ezemplu@gmail.com / hortencio" value="${E(T.lastEmail || '')}"></div>
        <div class="q"><label for="t10C">${L3(TX.code)}</label><input id="t10C" type="password" autocomplete="current-password" maxlength="20" placeholder="••••••" style="letter-spacing:4px"></div>
        <div id="t10Err" class="hint"></div><button class="btn full" id="t10Go" style="margin-top:10px;width:100%">${L3(TX.enter)}</button></div></div>`;
    bindTop();
    const go = async () => {
      const em = w.querySelector('#t10E').value.trim(), cd = w.querySelector('#t10C').value.trim(), b = w.querySelector('#t10Go'), er = w.querySelector('#t10Err');
      if (!em || !cd) { er.textContent = L3(TX.need).replace(/:$/, '') + '.'; return; }
      T.lastEmail = em; b.disabled = true; b.textContent = L3(TX.wait); er.textContent = '';
      try { const r = await call('t10Login', em, cd); T.tok = r.token; try { sessionStorage.setItem('t10tok', T.tok); } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:107'); } loadData(); }
      catch (e) { const m = String((e && e.message) || e), bd = m.match(/T10_BAD:(\d+)/);
        er.textContent = m.indexOf('T10_NOT_SEL') > -1 ? L3(TX.notSel) : m.indexOf('T10_LOCKED') > -1 ? L3(TX.locked) : bd ? L3(TX.bad) + ' ' + bd[1] : m;
        b.disabled = false; b.textContent = L3(TX.enter); }
    };
    w.querySelector('#t10Go').onclick = go;
    w.querySelector('#t10C').onkeydown = e => { if (e.key === 'Enter') go(); };
  }
  async function loadData() {
    const w = wrap(); w.innerHTML = `<div class="tIn">${top('')}<div class="card center"><div class="spin"></div>${L3(TX.loading)}</div></div>`; bindTop();
    try { T.d = await t10call('t10Data'); } catch (e) { if (T.tok) w.querySelector('.card').innerHTML = '⚠️ ' + E((e && e.message) || e); return; }
    T.view === 'form' && T.cur ? formView(T.cur) : listView();
  }
  const isDone = p => !!p.mine;
  const stBadge = p => !p.mine && p.draft ? `<span class="t10St no" title="Rascunho">✏️ ${(p.draft.k || []).filter(Boolean).length}/${(T.d.crit || []).length}</span>` : !p.mine ? `<span class="t10St no">⏳</span>` : p.mine.coi ? `<span class="t10St coi">—</span>` : `<span class="t10St ok">${f1(p.mine.score)}</span>`;
  function filtered() {
    const f = T.f, q = f.q.toLowerCase();
    return T.d.topics.filter(p => (!f.lv || p.level === f.lv) && (!f.disc || p.discipline === f.disc) &&
      (!f.st || (f.st === 'todo' ? !isDone(p) : isDone(p))) && (!q || (p.title + ' ' + p.school + ' ' + p.municipality).toLowerCase().indexOf(q) > -1));
  }
  function listView() {
    T.view = 'list'; T.cur = null; T.dirty = false;
    const d = T.d, w = wrap(), n = d.topics.length, done = d.topics.filter(isDone).length, discs = Array.from(new Set(d.topics.map(p => p.discipline))).sort();
    w.innerHTML = `<div class="tIn">${top(d.me.name)}
      <div class="card top t10Hero"><h1>${L3(TX.hello)}, ${E(d.me.name)} 👋</h1><p>${L3(TX.intro)}</p>
        <div class="t10Leg">${d.scale.map(s => `<span><b>${s[0]}</b> = ${E(s[1 + L()])}</span>`).join('')}</div>
        <p style="margin-top:10px"><b>${L3(TX.prog)}:</b> ${done} ${L3(TX.of)} ${n} ${L3(TX.topics)}</p><div class="t10Bar"><i style="width:${n ? done / n * 100 : 0}%"></i></div>
        <button class="btn sm" id="t10MyDb" style="margin-top:10px;background:linear-gradient(180deg,#f3dd93,#C9A227);color:#2B3612;border-color:#8a7228">📊 ${L3(TX.myDb)}</button></div>
      ${d.closed ? `<div class="closedBar">${L3(TX.closed)}</div>` : done === n && n ? `<div class="card" style="background:#dcefd9;border-color:#9ccc97">${L3(TX.allDone)}</div>` : ''}
      <div class="card">
        <div class="t10Seg" id="t10Lv">${[['', L3(TX.all)], ['SK3', L3(LV.SK3)], ['SEK', L3(LV.SEK)], ['UNI', L3(LV.UNI)]].filter(x => !x[0] || d.topics.some(p => p.level === x[0])).map(x => `<button data-lv="${x[0]}" class="${T.f.lv === x[0] ? 'on' : ''}">${E(x[1])} (${d.topics.filter(p => !x[0] || p.level === x[0]).length})</button>`).join('')}</div>
        <div class="t10Seg" id="t10St">${[['', L3(TX.all)], ['todo', L3(TX.todo) + ' (' + (n - done) + ')'], ['done', L3(TX.done) + ' (' + done + ')']].map(x => `<button data-st="${x[0]}" class="${T.f.st === x[0] ? 'on' : ''}">${E(x[1])}</button>`).join('')}</div>
        <div class="t10F"><select id="t10Disc"><option value="">${L3(TX.allDisc)}</option>${discs.map(x => `<option ${T.f.disc === x ? 'selected' : ''}>${E(x)}</option>`).join('')}</select>
          <input id="t10Q" placeholder="${L3(TX.search)}" value="${E(T.f.q)}"><button class="btn ghost sm" id="t10Ref">${L3(TX.refresh)}</button></div>
        <div id="t10List"></div></div></div>`;
    bindTop();
    const drawList = () => {
      const rows = filtered();
      w.querySelector('#t10List').innerHTML = rows.length ? rows.map(p => `<button class="t10Item" data-id="${E(p.id)}"><span class="no">${p.no}</span>
        <span class="tx"><b>${E(p.title)}</b><small><span class="t10Tag ${p.level}">${E(L3(LV[p.level] || [p.levelLabel]))}</span>${E(p.discipline)} · ${E(p.school)}${p.municipality ? ' · ' + E(p.municipality) : ''}</small></span>${stBadge(p)}</button>`).join('')
        : `<p class="muted">${L3(TX.none)}</p>`;
      w.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { formView(T.d.topics.find(p => p.id === b.dataset.id)); w.scrollTop = 0; });
    };
    w.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { T.f.lv = b.dataset.lv; listView(); });
    w.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { T.f.st = b.dataset.st; listView(); });
    w.querySelector('#t10Disc').onchange = e => { T.f.disc = e.target.value; drawList(); };
    w.querySelector('#t10Q').oninput = e => { T.f.q = e.target.value; drawList(); };
    w.querySelector('#t10Ref').onclick = () => loadData();
    w.querySelector('#t10MyDb').onclick = () => openDb('sel');
    drawList();
  }
  function formView(p, keep) {
    T.view = 'form'; T.cur = p;
    const d = T.d, w = wrap(), ro = d.closed, m = p.mine || {};
    const dsrc = p.draft && !ro ? p.draft : null, src = dsrc || m;
    if (!keep || !T.draft || T.draft.id !== p.id) T.draft = { id: p.id, k: (src.k && src.k.length ? d.crit.map((c, i) => Number(src.k[i]) || 0) : d.crit.map(() => 0)), coi: !!src.coi, comment: src.comment || '', sdg: String(src.sdg || '').split(/[,\s]+/).map(Number).filter(Boolean) };
    const D = T.draft, K = d.crit.length;
    const tot = () => D.k.reduce((a, b) => a + (b || 0), 0), filled = () => D.k.every(x => x >= 1);
    w.innerHTML = `<div class="tIn">${top(d.me.name)}
      <div class="card top"><a href="#" id="t10Back" style="font-size:14px">${L3(TX.back)}</a>
        <h2 style="margin:8px 0 4px">${p.no}. ${E(p.title)}</h2>
        <p class="muted" style="margin:0"><span class="t10Tag ${p.level}">${E(L3(LV[p.level] || [p.levelLabel]))}</span>${E(p.discipline)} · <b>${E(p.school)}</b>${p.municipality ? ' · ' + E(p.municipality) : ''}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${p.docs.map((u, i) => `<a class="btn ghost sm" href="${E(u)}" target="_blank" rel="noopener">${L3(TX.doc)}${p.docs.length > 1 ? ' ' + (i + 1) : ''}</a>`).join('')}
          ${p.links.map(u => `<a class="btn ghost sm" href="${E(u)}" target="_blank" rel="noopener">${L3(TX.vid)}</a>`).join('')}</div></div>
      ${ro ? `<div class="closedBar">${L3(TX.closed)}</div>` : dsrc ? `<p class="muted" style="margin:0 4px 10px;color:#8a7228">${L3(TX.draftNote)}${dsrc.at ? ' · ' + E(dsrc.at) : ''}</p>` : p.mine ? `<p class="muted" style="margin:0 4px 10px">✏️ ${L3(TX.edit)}${m.at ? ' · ' + E(m.at) : ''}</p>` : ''}
      <div class="card">
        <label style="display:flex;gap:10px;align-items:flex-start;font-size:14px;background:#f6f6f2;border-radius:10px;padding:10px;cursor:pointer">
          <input type="checkbox" id="t10Coi" ${D.coi ? 'checked' : ''} ${ro ? 'disabled' : ''} style="width:20px;height:20px;margin-top:1px">${L3(TX.coi)}</label>
        <div id="t10Crit">${d.crit.map((c, i) => `<div class="t10Crit"><div class="q">${i + 1}. ${E(c[0])}${L() ? `<span class="tr">${E(c[L()])}</span>` : ''}${c[3] ? `<span class="gq">${E(c[3 + L()] || c[3])}</span>` : ''}</div>
          <div class="t10Sc">${d.scale.map(s => `<button data-c="${i}" data-v="${s[0]}" class="${D.k[i] === s[0] ? 'on' : ''}" ${ro || D.coi ? 'disabled' : ''}>${s[0]}<small>${E(s[1 + L()])}</small></button>`).join('')}</div></div>`).join('')}</div>
        ${(d.sdgs || []).length ? `<div class="q" style="margin-top:12px"><label>${L3(TX.sdg)}</label><div class="t10Sdg">${d.sdgs.map((x, i) => `<button type="button" data-sdg="${i + 1}" class="${D.sdg.indexOf(i + 1) > -1 ? 'on' : ''}" ${ro ? 'disabled' : ''}>${E(x)}</button>`).join('')}</div></div>` : ''}
        <div class="q" style="margin-top:12px"><label for="t10Com">${L3(TX.comment)}</label><textarea id="t10Com" rows="3" maxlength="500" ${ro ? 'disabled' : ''}>${E(D.comment)}</textarea></div>
        <div class="t10Tot"><span class="v" id="t10V"></span><span style="flex:1"></span><span id="t10Msg" class="muted"></span>
          ${ro ? '' : `<button class="btn ghost sm" id="t10Save">${L3(TX.save)}</button><button class="btn sm" id="t10Next">${L3(TX.saveNext)}</button>`}</div></div></div>`;
    bindTop();
    const showV = () => {
      const v = w.querySelector('#t10V');
      v.innerHTML = D.coi ? '—' : filled() ? `${f1(tot() / (K * 5) * 100)}<small> / 100 · ${tot()}/${K * 5}</small>` : `<small>${L3(TX.total)}: ${D.k.filter(x => x >= 1).length}/${K}</small>`;
    };
    showV();
    w.querySelector('#t10Back').onclick = e => { e.preventDefault(); sendDraft(); if (T.dirty && !confirm(L3(TX.unsaved))) return; listView(); w.scrollTop = 0; };
    if (ro) return;
    if (dsrc) T.dirty = true;
    w.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      const i = +b.dataset.c; D.k[i] = +b.dataset.v; T.dirty = true;
      w.querySelectorAll(`[data-c="${i}"]`).forEach(x => x.classList.toggle('on', x === b)); showV(); queueDraft();
    });
    w.querySelector('#t10Coi').onchange = e => { D.coi = e.target.checked; T.dirty = true; w.querySelectorAll('[data-c]').forEach(x => x.disabled = D.coi); showV(); queueDraft(); };
    w.querySelector('#t10Com').oninput = e => { D.comment = e.target.value; T.dirty = true; queueDraft(3000); };
    w.querySelectorAll('[data-sdg]').forEach(b => b.onclick = () => { const v = +b.dataset.sdg, i = D.sdg.indexOf(v); i > -1 ? D.sdg.splice(i, 1) : D.sdg.push(v); b.classList.toggle('on', i < 0); T.dirty = true; queueDraft(); });
    const save = async next => {
      const msg = w.querySelector('#t10Msg');
      if (!D.coi && !filled()) { msg.textContent = L3(TX.need) + ' ' + D.k.map((x, i) => x ? '' : i + 1).filter(Boolean).join(', '); msg.style.color = '#b23b3b'; return; }
      const bs = w.querySelectorAll('#t10Save,#t10Next'); bs.forEach(b => b.disabled = true); msg.style.color = ''; msg.textContent = L3(TX.wait);
      try {
        const r = await t10call('t10Save', { id: p.id, k: D.k, coi: D.coi, comment: D.comment, sdg: D.sdg });
        clearTimeout(DQ.t); p.mine = r.mine; p.draft = null; T.dirty = false; msg.textContent = L3(TX.saved);
        if (next) {
          const L2 = T.d.topics, i = L2.indexOf(p), nx = L2.slice(i + 1).concat(L2.slice(0, i)).find(x => !x.mine);
          nx ? formView(nx) : listView(); w.scrollTop = 0;
        } else bs.forEach(b => b.disabled = false);
      } catch (e) { msg.style.color = '#b23b3b'; msg.textContent = '⚠️ ' + ((e && e.message) || e); bs.forEach(b => b.disabled = false); }
    };
    w.querySelector('#t10Save').onclick = () => save(false);
    w.querySelector('#t10Next').onclick = () => save(true);
  }

  // Selesaun Top 10 remata ona (LMSM 2026): butaun login selesionadór no link ?top10 la hatudu.
  // Atu loke fali ba edisaun foun: troka ba true.
  const T10_LOGIN_LOKE = false;
  // butaun iha ekran login
  function addLoginBtn() {
    if (!T10_LOGIN_LOKE) { const o = document.getElementById('t10LoginBtn'); if (o) o.remove(); return; }
    if (S.view !== 'login' || document.getElementById('t10LoginBtn')) return;
    const card = document.querySelector('#app .card'); if (!card) return;
    const b = document.createElement('button'); b.id = 't10LoginBtn'; b.className = 'btn full'; b.textContent = L3(TX.btn); b.onclick = open;
    card.appendChild(b);
  }
  // link ho ?top10=1 → loke direta
  // ── 👁 Admin haree de'it (xefe): banner + subar butaun hadia iha Top 10. Servidór mak bloke asaun (zzz_AdminHaree.gs).
  const RO = { tok: '' };
  setInterval(() => {
    if (!S.token || !S.boot || S.boot.role !== 'ADMIN') { if (!S.token && window.LMSM_RO) { window.LMSM_RO = false; const b = document.getElementById('lmsmROBar'); if (b) b.remove(); document.body.classList.remove('lmsmRO'); } return; }
    if (RO.tok === S.token) return; RO.tok = S.token;
    call('hareeInfo', S.token).then(r => {
      window.LMSM_RO = !!(r && r.viewOnly); if (!window.LMSM_RO) return;
      document.body.classList.add('lmsmRO');
      if (!document.getElementById('lmsmROBar')) { const b = document.createElement('div'); b.id = 'lmsmROBar';
        b.innerHTML = '👁 <b>Modu HAREE DE’IT</b> – Ita bele haree dadus hotu, maibé la bele hadi’a, aumenta ka hamoos buat ida.'; document.body.appendChild(b); }
    }).catch(e => { self.lmsmErr && lmsmErr(e, 'top10:235'); });
  }, 1500);
  // setTimeout: hein to'o script hotu karrega (VW, openView… define iha okos)
  setTimeout(() => { try { if (window.google && google.script && google.script.url) google.script.url.getLocation(loc => { if (loc && loc.parameter && loc.parameter.t10view) { openView(String(loc.parameter.t10view)); return; } if (T10_LOGIN_LOKE && loc && loc.parameter && ('top10' in loc.parameter)) setTimeout(open, 400); }); } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:240'); } }, 0);

  // ───────── tab "🏆 Top 10" (Admin + Komisaun) ─────────
  const A = { d: null, at: 0, q: '', lv: '' };
  const staff = () => S.token && S.boot && (S.boot.role === 'ADMIN' || S.boot.role === 'OC');
  function addTabBtn() {
    if (!staff()) return;
    document.querySelectorAll('#app .tabs').forEach(t => {
      if (!t.querySelector('[data-at]') || t.querySelector('[data-t10]')) return;
      const b = document.createElement('button'); b.className = 'btn ' + (S.view === 't10' ? '' : 'ghost'); b.setAttribute('data-t10', '1'); b.textContent = '🏆 Top 10';
      b.onclick = () => { renderAdmin(true); scrollTo(0, 0); };
      const res = t.querySelector('[data-at="res"]'); res && res.nextSibling ? t.insertBefore(b, res.nextSibling) : t.appendChild(b);
    });
  }
  const tabs = () => (typeof roleTabs === 'function' ? roleTabs('t10') : '');
  const bindTabs = () => { if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn(); };
  async function renderAdmin(force) {
    S.view = 't10'; if (typeof hideBar === 'function') hideBar();
    const app = document.getElementById('app');
    if (force || !A.d) {
      app.innerHTML = tabs() + '<div class="card center"><div class="spin"></div>Karrega Top 10…</div>'; bindTabs();
      try { A.d = await api('t10Admin'); A.at = Date.now(); } catch (e) { if (S.view === 't10') { app.innerHTML = tabs() + '<div class="card hint">⚠️ ' + E((e && e.message) || e) + '</div>'; bindTabs(); } return; }
      if (S.view !== 't10') return;
    }
    drawAdmin();
  }
  async function act(fn, ...a) {
    const m = document.getElementById('t10AMsg'); if (m) { m.style.color = ''; m.textContent = 'Hein…'; }
    try { const r = await api(fn, ...a); if (r && r.rank) { A.d = r; drawAdmin(); } return r; }
    catch (e) { const m2 = document.getElementById('t10AMsg'); if (m2) { m2.style.color = '#b23b3b'; m2.textContent = '⚠️ ' + ((e && e.message) || e); } else alert((e && e.message) || e); }
  }
  function drawAdmin() {
    const d = A.d, r = d.rank, app = document.getElementById('app'), adm = d.admin;
    const topN = r.rows.filter(x => x.top), scored = r.rows.filter(x => x.n > 0).length;
    const selHtml = d.selectors.length ? d.selectors.map(s => `<div class="t10Sel"><div class="nm"><b>${E(s.name)}</b> ${s.active ? '' : '<span class="t10Tag" style="background:#f3d6d3;color:#7A2B2B">BLOKE</span>'}<br>
        <small class="muted">Login: <b>${E(s.email)}</b> · ${E(s.profession)}</small><div class="t10Bar" style="max-width:260px"><i style="width:${r.total ? s.done / r.total * 100 : 0}%"></i></div><small>✅ ${s.done}/${r.total} submete${s.drafts ? ` · ✏️ ${s.drafts} rascunho` : ''}${s.last ? ` · 🕒 ${E(s.last)}` : ''}</small></div>
      <button class="btn sm" data-pv="${E(s.email)}">👁 Haree ekrán no progresu</button>
      ${adm ? `<code>${E(s.code)}</code>${s.email.indexOf('@') > -1 ? `<button class="btn ghost sm" data-sa="mail" data-e="${E(s.email)}">✉️ Email kódigu</button>` : '<small class="muted">(laiha email – fó kódigu rasik)</small>'}
        <button class="btn ghost sm" data-sa="code" data-e="${E(s.email)}">🔑 Kódigu foun</button>
        <button class="btn ghost sm" data-sa="${s.active ? 'off' : 'on'}" data-e="${E(s.email)}">${s.active ? '⛔ Bloke' : '✅ Ativa'}</button>
        <button aria-label="Edita" class="btn ghost sm" data-sa="edit" data-e="${E(s.email)}">✏️</button>
        ${s.done ? '' : `<button aria-label="Hamoos" class="btn ghost sm" data-sa="del" data-e="${E(s.email)}">🗑</button>`}` : ''}</div>`).join('')
      : '<p class="muted">Seidauk iha selesionadór.</p>';
    app.innerHTML = tabs() + `
      <div class="card top t10Hero"><h1>🏆 Selesaun Top 10 – LMSM 2026</h1>
        <p>Selesionadór (maximu ${d.maxSel}) fó valór eskala 1–5 ba kritériu ${d.crit.length} (objetivu LMSM, tema 2026 no ODS/SDG) ba tópiku PASA nivel eskola (${r.total}) – ${E(d.scope || '')}. Tópiku universidade la tama Top 10. Valór finál = média selesionadór (0–100). Top ${d.top} = rank aas liu.</p>
        <p style="font-size:13px;opacity:.85">Dadus to'o ${E(d.asof)} · Estatus: <b>${d.closed ? '🔒 TAKA' : '🟢 LOKE'}</b></p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px">
          <button class="btn" id="t10DbBtn" style="background:#0b5d55;color:#fff;border:1.5px solid #e2c875">📊 Dashboard progresu no rezultadu</button>
          <button class="btn" id="t10PstBtn" style="background:#fff;color:#0b5d55;border:1.5px solid #e2c875">🖼️ Poster automátiku Top ${d.top}</button>
          <button class="btn" id="t10ShowBtn" style="background:linear-gradient(180deg,#f3dd93,#C9A227);color:#2B3612;border-color:#8a7228">🎬 Anúnsiu Top ${d.top} (ekrán boot)</button></div></div>
      <div class="t10Kpi"><div><b>${r.total}</b>Tópiku PASA (eskola)</div><div><b>${r.nsel}</b>Selesionadór ativu</div><div><b>${scored}</b>Tópiku ho valór</div>
        <div><b>${r.nvals}</b>Valór hotu</div><div class="g"><b>${r.nsel ? Math.round(r.prog.reduce((a, p) => a + p.done, 0) / (r.nsel * r.total) * 100) : 0}%</b>Progresu jerál</div></div>
      <div class="card"><h2 style="margin-top:0">👥 Selesionadór (${d.selectors.length}/${d.maxSel})</h2>
        ${adm && d.link ? `<p class="muted" style="margin:0 0 6px">Link ba selesionadór: <a href="${E(d.link)}" target="_blank" rel="noopener">${E(d.link)}</a> · ka ekrán login ▸ "🏆 Selesaun Top 10".</p>` : ''}
        ${selHtml}
        ${adm ? `<div style="border-top:2px solid var(--line,#d9e1de);margin-top:10px;padding-top:10px"><b id="t10FTitle">➕ Aumenta selesionadór</b>
          <div class="t10Form"><input id="t10fE" type="text" list="t10People" placeholder="Email ka naran-uzuáriu" autocapitalize="off"><input id="t10fO" type="hidden"><input id="t10fN" placeholder="Naran Kompleitu"><input id="t10fP" placeholder="Profisaun / Instituisaun"></div>
          <datalist id="t10People">${d.people.map(p => `<option value="${E(p.email)}">${E(p.name)}</option>`).join('')}</datalist>
          <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" id="t10fSave">💾 Rai selesionadór</button>
          <span class="muted" style="font-size:13px;align-self:center">Kódigu Selesaun kria automátiku. Login = email ka naran-uzuáriu badak (laiha email). ✏️ → bele troka login (molok fó valór).</span></div></div>` : ''}
        <div id="t10AMsg" class="muted" style="margin-top:8px"></div></div>
      <details class="card t10QH" ${A.qOpen ? 'open' : ''}><summary>📋 Kritériu no Pergunta ba Selesionadór (${d.crit.length}) <span class="muted" style="font-size:13px;font-weight:500">– klik atu hatudu / subar</span></summary>
        <p class="muted" style="margin:8px 0">Selesionadór haree pergunta hirak ne'e iha formuláriu. Kada kritériu eskala 1–5; total ${d.crit.length}–${d.crit.length * 5} → valór 0–100.</p>
        <div class="t10Leg" style="margin:0 0 8px">${d.scale.map(x => `<span style="background:#f4f6ee;color:#2B3612"><b>${x[0]}</b> = ${E(x[1])}</span>`).join('')}</div>
        <div>${d.crit.map((c, i) => `<div class="t10Q"><span class="no">${i + 1}</span><div><b>${E(c[0])}</b><span class="gq">${E(c[3] || '')}</span><small>EN: ${E(c[1])} – ${E(c[4] || '')}</small><small>PT: ${E(c[2])} – ${E(c[5] || '')}</small></div></div>`).join('')}</div>
        ${(d.sdgs || []).length ? `<p style="margin:12px 0 6px"><b>🌍 ODS (SDG)</b> <span class="muted">– selesionadór bele marka (opsionál, la tama valór):</span></p><div class="t10Sdg">${d.sdgs.map(x => `<button type="button" disabled style="opacity:1;cursor:default">${E(x)}</button>`).join('')}</div>` : ''}
        <p class="muted" style="margin:10px 0 0;font-size:12.5px">Selesionadór mós bele marka "Konflitu interese" (la tama média) no hakerek komentáriu. Atu troka pergunta: T10_CRIT_ iha Top10.gs (molok selesionadór hahú).</p></details>
      ${r.tie ? `<div class="card" style="background:#fdecea;border-color:#e3a39d"><b>⚠️ Valór hanesan iha rank ${d.top} no ${d.top + 1}</b> – Komisaun / selesionadór presiza deside.</div>` : ''}
      <div class="card"><h2 style="margin-top:0">🥇 Top ${d.top} (ao vivu)</h2>
        ${topN.length ? `<div class="t10Wrap2"><table class="t10Tbl"><tr><th>#</th><th>Títulu</th><th>Eskola</th><th>Nivel · Dixiplina</th><th class="n">Selesionadór</th><th class="n">Valór</th></tr>
          ${topN.map(x => `<tr class="top"><td>${x.rank}</td><td>${E(x.title)}</td><td>${E(x.school)}</td><td><span class="t10Tag ${x.level}">${E(x.levelLabel)}</span>${E(x.discipline)}</td><td class="n">${x.n}${x.coi ? ' (+' + x.coi + ' KI)' : ''}</td><td class="n"><b>${f1(x.avg)}</b></td></tr>`).join('')}</table></div>`
          : '<p class="muted">Seidauk iha valór.</p>'}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          ${adm ? `${d.closed ? '<button class="btn ghost sm" id="t10Open">🔓 Loke fali selesaun</button>' : '<button class="btn danger sm" id="t10Close">🔒 Taka selesaun (finál)</button>'}
            <button class="btn ghost sm" id="t10Exp">📊 Grava rank iha Google Sheet</button>${d.sheetUrl ? `<a class="btn ghost sm" href="${E(d.sheetUrl)}" target="_blank" rel="noopener">📁 Loke Google Sheet</a>` : ''}
            <button class="btn ghost sm" id="t10Print">🖨 Imprime lista Top ${d.top}</button><button class="btn ghost sm" id="t10Top">↻ Atualiza lista tópiku PASA</button>` : ''}
          <button class="btn ghost sm" id="t10Ref2">↻ Atualiza</button></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px solid var(--line,#d9e1de)">
          ${adm ? '<button class="btn ghost sm" id="t10Drive">💾 Grava iha Google Drive agora</button><button class="btn ghost sm" id="t10Ppt" style="border-color:#C43E1C;color:#C43E1C">📊 Download PowerPoint (bele hadi’a)</button>' : ''}</div>
        <p class="muted" style="margin:6px 0 0;font-size:12.5px">Rezultadu rai iha aplikasaun (tab "Top10 – Valór" / "Top10 – Rezultadu") no iha Google Drive ▸ LMSM 2026 ▸ "Top 10 LMSM 2026" (automátiku kada minutu 30, bainhira taka selesaun, no butaun 💾).
          ${d.drive ? `Ikus: ${E(d.drive.at)} · <a href="${E(d.drive.folder)}" target="_blank" rel="noopener">📁 Folder</a> · <a href="${E(d.drive.sheet)}" target="_blank" rel="noopener">📊 Google Sheet</a> · <a href="${E(d.drive.pdf)}" target="_blank" rel="noopener">📕 PDF</a>` : 'Seidauk grava iha Drive.'}
          · Anúnsiu: klik / ▶ / Space = tuirmai · ◀ = fila · S = subar/hatudu valór · F = ekrán tomak · Esc = taka.</p></div>
      <div class="card"><h2 style="margin-top:0">📋 Rank kompletu (${r.total})</h2>
        <div class="t10Seg">${[['', 'Hotu'], ['SK3', 'Báziku Siklu 3'], ['SEK', 'Sekundáriu'], ['UNI', 'Universitáriu']].filter(x => !x[0] || r.rows.some(p => p.level === x[0])).map(x => `<button data-alv="${x[0]}" class="${A.lv === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div>
        <div class="t10F" style="margin-bottom:8px"><input id="t10AQ" placeholder="🔍 Buka títulu ka eskola…" value="${E(A.q)}"></div>
        <div class="t10Wrap2" id="t10Rank"></div>
        <p class="muted" style="font-size:12.5px">KI = konflitu interese (la tama média). Klik liña ida atu haree valór kada selesionadór. Kritériu: ${d.crit.map((c, i) => 'K' + (i + 1) + ' ' + E(c[0])).join(' · ')}</p></div>`;
    bindTabs();
    const drawRank = () => {
      const q = A.q.toLowerCase(), rows = r.rows.filter(x => (!A.lv || x.level === A.lv) && (!q || (x.title + ' ' + x.school).toLowerCase().indexOf(q) > -1));
      document.getElementById('t10Rank').innerHTML = `<table class="t10Tbl"><tr><th>#</th><th>Títulu · Eskola</th><th>Nivel · Dixiplina</th><th class="n">Sel.</th><th class="n">Média</th><th class="n">Min–Max</th>${d.crit.map((c, i) => `<th class="n" title="${E(c[0])}">K${i + 1}</th>`).join('')}<th>ODS (SDG)</th></tr>
        ${rows.map(x => `<tr class="${x.top ? 'top' : ''}" data-rr="${E(x.id)}" style="cursor:pointer"><td>${x.rank || '–'}</td><td><b>${E(x.title)}</b><br><small class="muted">${E(x.school)}</small></td>
          <td><span class="t10Tag ${x.level}">${E(x.levelLabel)}</span><br><small>${E(x.discipline)}</small></td><td class="n">${x.n}/${r.nsel}${x.coi ? '<br><small>KI ' + x.coi + '</small>' : ''}</td>
          <td class="n"><b>${f1(x.avg)}</b></td><td class="n">${x.n ? f1(x.min) + '–' + f1(x.max) : '–'}</td>${x.kav.map(v => `<td class="n">${v == null ? '–' : f1(v)}</td>`).join('')}<td><small>${E(x.sdg || '–')}</small></td></tr>
          <tr data-rd="${E(x.id)}" style="display:none"><td></td><td colspan="${6 + d.crit.length}">${x.by.length ? x.by.map(b => `<div style="padding:3px 0">• <b>${E(b.name)}</b>: ${b.coi ? 'Konflitu interese' : f1(b.score)}${b.sdg ? ' · ODS ' + E(b.sdg) : ''}${b.comment ? ' – <i>' + E(b.comment) + '</i>' : ''}</div>`).join('') : '<span class="muted">Seidauk iha valór.</span>'}</td></tr>`).join('')}</table>`;
      document.querySelectorAll('[data-rr]').forEach(tr => tr.onclick = () => { const x = document.querySelector(`[data-rd="${tr.dataset.rr}"]`); if (x) x.style.display = x.style.display === 'none' ? '' : 'none'; });
    };
    drawRank();
    document.querySelectorAll('[data-alv]').forEach(b => b.onclick = () => { A.lv = b.dataset.alv; document.querySelectorAll('[data-alv]').forEach(x => x.classList.toggle('on', x === b)); drawRank(); });
    document.getElementById('t10AQ').oninput = e => { A.q = e.target.value; drawRank(); };
    document.getElementById('t10Ref2').onclick = () => renderAdmin(true);
    document.getElementById('t10ShowBtn').onclick = openShow;
    document.getElementById('t10DbBtn').onclick = () => openDb('admin');
    document.getElementById('t10PstBtn').onclick = openPst;
    document.querySelectorAll('[data-pv]').forEach(b => b.onclick = () => openPv(b.dataset.pv));
    const pp = document.getElementById('t10Ppt'); if (pp) pp.onclick = () => makePptx(pp);
    const dv = document.getElementById('t10Drive'); if (dv) dv.onclick = async () => { const m = document.getElementById('t10AMsg'); dv.disabled = true; m.style.color = ''; m.textContent = 'Rai iha Google Drive…';
      try { const x = await api('t10SaveDriveApi'); m.innerHTML = `✅ Rai ona iha Google Drive (${E(x.at)}) – <a href="${E(x.folder)}" target="_blank" rel="noopener">loke folder</a>`; A.d.drive = x; } catch (e) { m.style.color = '#b23b3b'; m.textContent = '⚠️ ' + ((e && e.message) || e); } dv.disabled = false; };
    const qd = document.querySelector('.t10QH'); if (qd) qd.addEventListener('toggle', () => { A.qOpen = qd.open; });
    if (!adm) return;
    const fE = document.getElementById('t10fE'), fN = document.getElementById('t10fN'), fP = document.getElementById('t10fP');
    fE.onchange = () => { const em = fE.value.toLowerCase().trim(), p = d.people.find(x => x.email === em) || d.selectors.find(x => x.email === em); if (p) { if (!fN.value) fN.value = p.name || ''; if (!fP.value) fP.value = p.profession || ''; } };
    document.getElementById('t10fSave').onclick = () => act('t10SaveSel', { email: fE.value, name: fN.value, profession: fP.value, oldEmail: document.getElementById('t10fO').value });
    document.querySelectorAll('[data-sa]').forEach(b => b.onclick = async () => {
      const a = b.dataset.sa, em = b.dataset.e, s = d.selectors.find(x => x.email === em);
      if (a === 'edit') { fE.value = s.email; document.getElementById('t10fO').value = s.email; fN.value = s.name; fP.value = s.profession; document.getElementById('t10FTitle').textContent = '✏️ Troka selesionadór'; fN.focus(); return; }
      if (a === 'mail') { if (!confirm('Haruka Kódigu Selesaun ba ' + em + '?')) return; const r2 = await act('t10MailCode', em); if (r2 && r2.ok) { const m = document.getElementById('t10AMsg'); m.textContent = '✅ Email haruka ona ba ' + em; } return; }
      if (a === 'code' && !confirm('Kria kódigu foun ba ' + s.name + '? Kódigu tuan la funsiona tan.')) return;
      if (a === 'del' && !confirm('Hamoos ' + s.name + ' husi lista selesionadór?')) return;
      act('t10SelAction', em, a);
    });
    const cl = document.getElementById('t10Close'); if (cl) cl.onclick = () => { if (confirm('Taka selesaun Top 10? Selesionadór la bele troka valór tan. Rank sei rai iha tab "Top10 – Rezultadu".')) act('t10SetClosed', true); };
    const op = document.getElementById('t10Open'); if (op) op.onclick = () => act('t10SetClosed', false);
    document.getElementById('t10Top').onclick = () => act('t10RefreshTopics');
    document.getElementById('t10Exp').onclick = async () => { const x = await act('t10Export'); if (x && x.url) { const m = document.getElementById('t10AMsg'); m.innerHTML = `✅ Rank rai ona (${x.rows} liña) – <a href="${E(x.url)}" target="_blank" rel="noopener">loke tab "Top10 – Rezultadu"</a>` + (x.drive ? ` · <a href="${E(x.drive.folder)}" target="_blank" rel="noopener">📁 Google Drive</a>` : x.driveError ? ' · ⚠️ Drive: ' + E(x.driveError) : ''); } };
    document.getElementById('t10Print').onclick = () => printTop(d);
  }
  // ───────── 🎬 ANÚNSIU TOP 10 (ekran boot) ─────────
  const V = { d: null, i: 0, sc: true, slides: [] };
  async function openShow() {
    let w = document.getElementById('t10Show');
    if (!w) { w = document.createElement('div'); w.id = 't10Show'; document.body.appendChild(w); }
    w.innerHTML = '<div class="sl"><h2>Karrega rezultadu…</h2></div>'; document.body.style.overflow = 'hidden';
    try { V.d = await api('t10Show'); } catch (e) { w.innerHTML = '<div class="sl"><h2>⚠️ ' + E((e && e.message) || e) + '</h2><p>Klik atu taka.</p></div>'; w.onclick = closeShow; return; }
    buildSlides(); V.i = 0; drawShow();
    w.onclick = ev => { if (ev.target.closest('.ctl')) return; go(1); };
    document.addEventListener('keydown', keyShow);
    try { if (w.requestFullscreen) w.requestFullscreen().catch(e => { self.lmsmErr && lmsmErr(e, 'top10:376'); }); } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:380'); }
  }
  function closeShow() {
    const w = document.getElementById('t10Show'); if (w) w.remove();
    document.body.style.overflow = ''; document.removeEventListener('keydown', keyShow);
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:385'); }
  }
  function keyShow(e) {
    const k = e.key;
    if (['ArrowRight', 'PageDown', ' ', 'Enter', 'ArrowDown'].indexOf(k) > -1) { e.preventDefault(); go(1); }
    else if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].indexOf(k) > -1) { e.preventDefault(); go(-1); }
    else if (k === 'Escape') closeShow();
    else if (k === 'f' || k === 'F') fs();
    else if (k === 's' || k === 'S') { V.sc = !V.sc; drawShow(); }
    else if (k === 'Home') { V.i = 0; drawShow(); } else if (k === 'End') { V.i = V.slides.length - 1; drawShow(); }
  }
  function fs() { const w = document.getElementById('t10Show'); try { document.fullscreenElement ? document.exitFullscreen() : w.requestFullscreen(); } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:393'); } }
  function go(n) { const j = Math.max(0, Math.min(V.slides.length - 1, V.i + n)); if (j !== V.i) { V.i = j; drawShow(); } }
  function buildSlides() {
    const d = V.d, s = [{ t: 'title' }, { t: 'info' }];
    d.top.slice().sort((a, b) => b.rank - a.rank).forEach(x => { s.push({ t: 'suspense', x }); s.push({ t: 'reveal', x }); });
    s.push({ t: 'all' }, { t: 'end' });
    V.slides = s;
  }
  const LVL = { SK3: 'Ensinu Báziku Siklu 3', SEK: 'Ensinu Sekundáriu', UNI: 'Universitáriu' };
  function bars(obj, max) {
    const ks = Object.keys(obj).sort((a, b) => obj[b] - obj[a]); max = max || Math.max.apply(null, ks.map(k => obj[k]).concat([1]));
    return ks.length ? ks.map(k => `<div class="vbar"><div class="lb"><span>${E(k)}</span><b>${obj[k]}</b></div><div class="vtr"><i data-w="${Math.round(obj[k] / max * 100)}"></i></div></div>`).join('') : '<p class="muted2">–</p>';
  }
  function drawShow() {
    const w = document.getElementById('t10Show'); if (!w) return;
    const d = V.d, sl = V.slides[V.i], lg = (S.boot && S.boot.logos) || [];
    let h = '';
    if (sl.t === 'title') {
      h = `<div class="sl"><div class="logos">${plogoImgs('11vh')}</div>
        <div class="muted2" style="font-size:2.6vh;letter-spacing:.4vh">KOMISAUN NASIONÁL TIMOR-LESTE BA UNESCO</div>
        <div class="gold" style="font-size:3vh;margin-top:1vh">Komemorasaun Loron Mundiál Siénsia no Matemátika (LMSM) ${E(d.tinan)}</div>
        <h1>🏆 ANÚNSIU TOP ${d.top.length || 10}</h1>
        ${d.tema ? `<div style="font-size:2.8vh;font-style:italic;max-width:1200px">“${E(d.tema)}”</div>` : ''}
        <div class="muted2" style="margin-top:4vh;font-size:2.2vh">Klik ka ▶ atu kontinua</div></div>`;
    } else if (sl.t === 'info') {
      h = `<div class="sl"><h2>📊 Selesaun Top 10 iha <span class="gold">númeru</span></h2>
        <div class="kpis"><div class="kpi"><b data-c="${d.total}">0</b><span>Tópiku PASA (eskola)</span></div><div class="kpi"><b data-c="${d.nsel}">0</b><span>Júri Selesionadór</span></div>
          <div class="kpi"><b data-c="${d.nvals}">0</b><span>Valór hotu</span></div><div class="kpi"><b data-c="${d.crit.length}">0</b><span>Kritériu (eskala 1–5)</span></div></div>
        <div class="cols"><div class="box"><h3>🏫 Top 10 tuir nivel</h3>${bars(d.byLevel, d.top.length)}</div>
          <div class="box"><h3>🔬 Top 10 tuir dixiplina</h3>${bars(d.byDisc, d.top.length)}</div>
          <div class="box"><h3>🌍 ODS (SDG) iha Top 10</h3>${Object.keys(d.bySdg).length ? `<div class="chips">${Object.keys(d.bySdg).sort((a, b) => d.bySdg[b] - d.bySdg[a]).slice(0, 10).map(k => {
            const no = +k.replace(/\D/g, ''), nm = (d.sdgs[no - 1] || k).replace(/^\d+\.\s*/, ''); return `<span class="chip" title="${E(nm)}">${E(k)} · ${E(nm)}</span>`; }).join('')}</div>` : '<p class="muted2">–</p>'}</div></div></div>`;
    } else if (sl.t === 'suspense') {
      h = `<div class="sl"><div class="muted2" style="font-size:3vh;letter-spacing:.5vh">TOP 10 · LMSM ${E(d.tinan)}</div>
        <div class="rk"><small>RANK</small>#${sl.x.rank}</div><div class="q">?</div></div>`;
    } else if (sl.t === 'reveal') {
      const x = sl.x;
      h = `<div class="sl"><div class="card"><div class="badge"><span>RANK</span><b>${x.rank}</b></div><div>
          <div class="t">${E(x.title)}</div><div class="s">🏫 ${E(x.school)}</div>
          <div class="m"><span class="tg ${x.level}">${E(LVL[x.level] || x.levelLabel)}</span><span>🔬 ${E(x.discipline)}</span>${x.municipality ? `<span>📍 ${E(x.municipality)}</span>` : ''}</div>
          ${V.sc ? `<div class="score"><b data-c="${x.avg || 0}" data-dec="1">0</b><span style="color:#56645f;font-size:2.2vh">/ 100</span><div class="tr"><i data-w="${x.avg || 0}"></i></div></div>` : ''}
          ${x.sdg ? `<div class="chips">${String(x.sdg).split(',').map(t => t.replace(/\(.*\)/, '').trim()).filter(Boolean).map(t => {
            const no = +t.replace(/\D/g, ''); return `<span class="chip">${E(t)} · ${E((d.sdgs[no - 1] || '').replace(/^\d+\.\s*/, ''))}</span>`; }).join('')}</div>` : ''}
        </div></div></div>`;
    } else if (sl.t === 'all') {
      const L = d.top.slice().sort((a, b) => a.rank - b.rank);
      h = `<div class="sl"><h2>🏆 Top ${L.length} LMSM ${E(d.tinan)}</h2><div class="grid">${L.map((x, i) => `<div class="gi ${x.rank === 1 ? 'g1' : ''}" style="animation-delay:${i * 0.08}s"><span class="n">${x.rank}</span><div>
          <b>${E(x.title)}</b><small>${E(x.school)} · ${E(LVL[x.level] || x.levelLabel)} · ${E(x.discipline)}${V.sc && x.avg != null ? ' · ' + f1(x.avg) : ''}</small></div></div>`).join('')}</div></div>`;
    } else {
      h = `<div class="sl"><div class="logos">${plogoImgs('11vh')}</div>
        <h1>🎉 PARABÉNS!</h1><h2 class="gold">Ba Manán-na’in Top 10 no partisipante hotu LMSM ${E(d.tinan)}</h2>
        <div style="font-size:2.6vh;max-width:1200px">Obrigadu ba kanorin, manorin akompañante, juri selesionadór, Komisaun Organizadora no parseiru sira hotu.</div></div>`;
    }
    w.innerHTML = (lg[1] ? `<img class="t10wm" src="${lg[1]}" alt="">` : '') + h + (d.closed ? '' : '<div class="warn">⚠️ Rezultadu seidauk finál</div>') +
      `<div class="ctl"><button aria-label="Molok" data-v="prev">◀</button><button aria-label="Tuir mai" data-v="next">▶</button><div class="dots">${V.slides.map((_, j) => `<i class="${j === V.i ? 'on' : ''}"></i>`).join('')}</div>
        <button data-v="sc">${V.sc ? '🙈 Subar valór' : '👁 Hatudu valór'}</button><button aria-label="Hahú fali" data-v="re">↻</button><button aria-label="Ekrán tomak" data-v="fs">⛶</button><button aria-label="Taka" data-v="x">✕</button></div>`;
    w.querySelectorAll('.ctl [data-v]').forEach(b => b.onclick = ev => { ev.stopPropagation(); const v = b.dataset.v;
      if (v === 'prev') go(-1); else if (v === 'next') go(1); else if (v === 'fs') fs(); else if (v === 'x') closeShow();
      else if (v === 'sc') { V.sc = !V.sc; drawShow(); } else if (v === 're') { const i = V.i; api('t10Show').then(r => { V.d = r; buildSlides(); V.i = Math.min(i, V.slides.length - 1); drawShow(); }).catch(e => { self.lmsmErr && lmsmErr(e, 'top10:450'); }); } });
    requestAnimationFrame(() => setTimeout(() => {
      w.querySelectorAll('[data-w]').forEach(i => i.style.width = i.dataset.w + '%');
      w.querySelectorAll('[data-c]').forEach(el => { const to = +el.dataset.c, dec = el.dataset.dec ? 1 : 0, t0 = performance.now();
        const step = t => { const p = Math.min(1, (t - t0) / 1200), v = to * (1 - Math.pow(1 - p, 3)); el.textContent = dec ? f1(v) : Math.round(v); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); });
    }, 60));
    if (sl.t === 'reveal' && sl.x.rank === 1 || sl.t === 'end') confetti(w);
  }
  function confetti(w) {
    const cols = ['#E2C875', '#C9A227', '#ffffff', '#0a5ea8', '#e8603c', '#7cc242'];
    for (let i = 0; i < 140; i++) { const c = document.createElement('i'); c.className = 'cf';
      c.style.cssText = `left:${Math.random() * 100}vw;background:${cols[i % cols.length]};animation-duration:${2.5 + Math.random() * 2.5}s;animation-delay:${Math.random() * 1.2}s`; w.appendChild(c); setTimeout(() => c.remove(), 6500); }
  }
  // ───────── 👁 HAREE EKRAN NO PROGRESU SELESIONADÓR (Admin / Komisaun) ─────────
  const PV = { d: null, email: '', f: '', cur: null, ver: null };
  async function openPv(email) {
    PV.email = email; PV.f = ''; PV.cur = null;
    let w = document.getElementById('t10Pv'); if (!w) { w = document.createElement('div'); w.id = 't10Pv'; document.body.appendChild(w); }
    document.body.style.overflow = 'hidden';
    w.innerHTML = `<div class="tIn">${pvTop('…')}<div class="card center"><div class="spin"></div>Karrega…</div></div>`; pvBindTop();
    try { PV.d = await api('t10SelDetail', email); } catch (e) { w.querySelector('.card').innerHTML = '⚠️ ' + E((e && e.message) || e); return; }
    PV.cur ? pvTopic(PV.cur) : pvList();
  }
  function pvClose() { const w = document.getElementById('t10Pv'); if (w) w.remove(); document.body.style.overflow = ''; if (S.view === 't10') renderAdmin(true); }
  function pvTop(sub) { return `<div class="tTop"><h2>👁 Ekrán selesionadór<small>${E(sub)}</small></h2><button id="pvRe">↻ Atualiza</button><button id="pvX">✕ Taka</button></div>`; }
  function pvBindTop() { const w = document.getElementById('t10Pv'); w.querySelector('#pvX').onclick = pvClose; w.querySelector('#pvRe').onclick = () => openPv(PV.email); }
  const pvSt = t => t.saved ? (t.saved.coi ? 'coi' : 'ok') : t.draft ? 'dr' : 'no';
  function pvList() {
    const d = PV.d, w = document.getElementById('t10Pv'), T2 = d.topics, n = T2.length;
    const c = { ok: T2.filter(t => t.saved).length, dr: T2.filter(t => !t.saved && t.draft).length, no: T2.filter(t => !t.saved && !t.draft).length, ed: T2.filter(t => t.saved && t.draft).length };
    const rows = T2.filter(t => !PV.f || (PV.f === 'ok' ? t.saved : PV.f === 'dr' ? t.draft : !t.saved && !t.draft));
    w.innerHTML = `<div class="tIn">${pvTop(d.sel.name + ' · ' + d.sel.email)}
      <div class="card top t10Hero"><h1 style="font-size:20px">${E(d.sel.name)}</h1><p>${E(d.sel.profession)} · Login: <b>${E(d.sel.email)}</b>${d.sel.active ? '' : ' · ⛔ BLOKE'}</p>
        <div class="t10Bar"><i style="width:${n ? c.ok / n * 100 : 0}%"></i></div><p style="margin-top:6px">✅ Submete <b>${c.ok}/${n}</b> · ✏️ Ezbosu (seidauk submete) <b>${c.dr}</b>${c.ed ? ' · ✏️ Troka seidauk submete ' + c.ed : ''} · ⏳ Seidauk <b>${c.no}</b> · Dadus to'o ${E(d.asof)}</p></div>
      <div class="card"><div class="t10Seg">${[['', 'Hotu (' + n + ')'], ['ok', '✅ Submete (' + c.ok + ')'], ['dr', '✏️ Rascunho (' + (c.dr + c.ed) + ')'], ['no', '⏳ Seidauk (' + c.no + ')']].map(x => `<button data-pf="${x[0]}" class="${PV.f === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div>
        ${rows.map(t => `<button class="t10Item" data-pt="${E(t.id)}"><span class="no">${t.no}</span><span class="tx"><b>${E(t.title)}</b><small><span class="t10Tag ${t.level}">${E(t.levelLabel)}</span>${E(t.discipline)} · ${E(t.school)}</small></span>
          ${t.saved ? (t.saved.coi ? '<span class="t10St coi">KI</span>' : `<span class="t10St ok">${f1(t.saved.score)}</span>`) : ''}${t.draft ? `<span class="t10St no">✏️ ${(t.draft.k || []).filter(Boolean).length}/${d.crit.length}</span>` : ''}${!t.saved && !t.draft ? '<span class="t10St no">⏳</span>' : ''}</button>`).join('') || '<p class="muted">Laiha.</p>'}</div></div>`;
    pvBindTop();
    w.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => { PV.f = b.dataset.pf; pvList(); });
    w.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { PV.cur = b.dataset.pt; PV.ver = null; pvTopic(PV.cur); w.scrollTop = 0; });
  }
  function pvTopic(id) {
    const d = PV.d, w = document.getElementById('t10Pv'), t = d.topics.find(x => x.id === id); if (!t) return pvList();
    const opts = []; if (t.saved) opts.push(['saved', '✅ Valór submete', t.saved]); if (t.draft) opts.push(['draft', '✏️ Rascunho (seidauk submete)', t.draft]);
    (t.hist || []).forEach(h => opts.push(['h' + h.row, h.at, Object.assign({ at: h.at, score: h.score }, h.data), h]));
    if (!PV.ver || !opts.find(o => o[0] === PV.ver)) PV.ver = opts.length ? opts[0][0] : '';
    const o = opts.find(x => x[0] === PV.ver), v = o ? o[2] : null, K = d.crit.length;
    const kk = v && v.k ? d.crit.map((c, i) => Number(v.k[i]) || 0) : d.crit.map(() => 0), sd = String((v && v.sdg) || '').split(/[,\s]+/).map(Number).filter(Boolean);
    const tot = kk.reduce((a, b) => a + b, 0), full = kk.every(Boolean);
    const tyc = ty => /^SUBMETE/.test(ty) ? 'SUBMETE' : /RESTAURA/.test(ty) ? 'RES' : 'RB';
    w.innerHTML = `<div class="tIn">${pvTop(d.sel.name)}
      <div class="card top"><a href="#" id="pvBack" style="font-size:14px">‹ Fila ba lista ${E(d.sel.name)}</a>
        <h2 style="margin:8px 0 4px">${t.no}. ${E(t.title)}</h2><p class="muted" style="margin:0"><span class="t10Tag ${t.level}">${E(t.levelLabel)}</span>${E(t.discipline)} · <b>${E(t.school)}</b></p>
        <div class="t10Tab">${t.saved ? `<button data-vv="saved" class="${PV.ver === 'saved' ? 'on' : ''}">✅ Submete ${t.saved.coi ? '(KI)' : f1(t.saved.score)}</button>` : ''}${t.draft ? `<button data-vv="draft" class="${PV.ver === 'draft' ? 'on' : ''}">✏️ Rascunho ${(t.draft.k || []).filter(Boolean).length}/${K}</button>` : ''}</div>
        ${!opts.length ? '<p class="muted">⏳ Selesionadór seidauk loke / fó valór ba tópiku ne’e.</p>' : `<p class="muted" style="margin:4px 0 0">Haree: <b>${E(o[1])}</b>${v && v.at && o[0].charAt(0) !== 'h' ? ' · ' + E(v.at) : ''} · ekrán hanesan saida mak selesionadór haree (haree de'it).</p>`}</div>
      ${opts.length ? `<div class="card">
        ${v && v.coi ? '<div class="closedBar" style="background:#eee;color:#555">Konflitu interese – la fó valór</div>' : ''}
        <div>${d.crit.map((c, i) => `<div class="t10Crit"><div class="q">${i + 1}. ${E(c[0])}<span class="gq">${E(c[3] || '')}</span></div>
          <div class="t10Sc">${d.scale.map(x => `<button class="${kk[i] === x[0] ? 'on' : ''}" disabled style="opacity:${kk[i] === x[0] ? 1 : .45}">${x[0]}<small>${E(x[1])}</small></button>`).join('')}</div></div>`).join('')}</div>
        <div class="q" style="margin-top:12px"><label>🌍 ODS (SDG)</label><div class="t10Sdg">${sd.length ? sd.map(n => `<button class="on" disabled style="opacity:1">${E(d.sdgs[n - 1] || n)}</button>`).join('') : '<span class="muted">–</span>'}</div></div>
        <div class="q" style="margin-top:12px"><label>Komentáriu</label><div style="background:#f6f6f2;border-radius:10px;padding:10px;min-height:20px">${E((v && v.comment) || '–')}</div></div>
        <div class="t10Tot"><span class="v">${v && v.coi ? '—' : full ? f1(tot / (K * 5) * 100) + `<small> / 100 · ${tot}/${K * 5}</small>` : `<small>Kritériu prenxe ${kk.filter(Boolean).length}/${K}</small>`}</span><span style="flex:1"></span>
          ${d.admin && o && o[0] !== 'saved' && (full || (v && v.coi)) ? `<button class="btn sm" id="pvRestore">♻️ Restaura versaun ne’e nu’udar valór</button>` : ''}<span id="pvMsg" class="muted"></span></div></div>` : ''}
      <div class="card"><h3 style="margin:0 0 6px">📜 Istória (rascunho rai automátiku + submete) – ${(t.hist || []).length}</h3>
        ${(t.hist || []).map(h => `<div class="t10H"><span class="ty ${tyc(h.type)}">${E(h.type)}</span><b>${E(h.at)}</b><span>${h.data && h.data.coi ? 'Konflitu interese' : 'Kritériu ' + ((h.data.k || []).filter(Boolean).length) + '/' + K + (h.score !== '' && h.score != null ? ' · valór ' + f1(h.score) : '')}</span>
          ${h.by && h.by !== d.sel.email ? `<small class="muted">husi ${E(h.by)}</small>` : ''}<span style="flex:1"></span><button class="btn ghost sm" data-hv="h${h.row}">👁 Haree</button></div>`).join('') || '<p class="muted">Seidauk iha istória.</p>'}
        <p class="muted" style="font-size:12.5px;margin:8px 0 0">Kada troka selesionadór nian rai automátiku (rascunho) iha tab "Top10 – Rascunho" no istória iha "Top10 – Istória" (la hamoos). Se selesionadór hamoos resposta, versaun tuan rai nafatin iha ne'e.</p></div></div>`;
    pvBindTop();
    w.querySelector('#pvBack').onclick = e => { e.preventDefault(); PV.cur = null; pvList(); };
    w.querySelectorAll('[data-vv],[data-hv]').forEach(b => b.onclick = () => { PV.ver = b.dataset.vv || b.dataset.hv; pvTopic(id); });
    const rb = w.querySelector('#pvRestore');
    if (rb) rb.onclick = async () => {
      if (!confirm('Restaura versaun ne’e nu’udar valór submete ba ' + d.sel.name + '? (valór agora sei troka; versaun hotu rai nafatin iha istória)')) return;
      rb.disabled = true; const m = w.querySelector('#pvMsg'); m.textContent = 'Hein…';
      try { PV.d = await api('t10Restore', PV.email, o[0] === 'draft' ? { draftId: id } : { row: o[3].row }); PV.ver = 'saved'; pvTopic(id); }
      catch (e) { m.style.color = '#b23b3b'; m.textContent = '⚠️ ' + ((e && e.message) || e); rb.disabled = false; }
    };
  }

  // ───────── 📊 POWERPOINT (bele hadia) – infografiku + interativu (klik rank → slide) ─────────
  async function pptLib() {
    if (window.PptxGenJS) return window.PptxGenJS;
    const urls = ['vendor/pptxgenjs@3.12.0/pptxgen.bundle.js'];
    for (const u of urls) { try { await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = u; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); }); if (window.PptxGenJS) return window.PptxGenJS; } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:537'); } }
    throw new Error('Biblioteka PowerPoint la karrega (internet?).');
  }
  async function makePptx(btn) {
    const m = document.getElementById('t10AMsg'), old = btn.textContent; btn.disabled = true; btn.textContent = 'Kria PowerPoint…'; if (m) { m.style.color = ''; m.textContent = 'Kria PowerPoint…'; }
    try {
      const P = await pptLib(), PD = await plogoData(), sh = await api('t10Show'), d = A.d, r = d.rank, lg = ((S.boot && S.boot.logos) || []).map(x => String(x).replace(/^data:/, ''));
      const G = '0B5D55', GD = '062F2B', GO = 'C9A227', GL = 'E2C875', OL = '556B2F', F = 'Arial', TOP = sh.top.slice().sort((a, b) => a.rank - b.rank), N = TOP.length;
      const LVL = { SK3: 'Ensinu Báziku Siklu 3', SEK: 'Ensinu Sekundáriu', UNI: 'Universitáriu' };
      const pp = new P(); pp.layout = 'LAYOUT_WIDE'; pp.author = 'Komisaun Organizadora LMSM ' + sh.tinan; pp.title = 'Anúnsiu Top 10 LMSM ' + sh.tinan;
      const MENU = 2, RANK0 = 4, rankSlide = rk => RANK0 + (N - rk);       // rank 10 → slide 4 … rank 1 → slide 13
      const bg = s => { s.background = { color: G }; s.addShape(pp.ShapeType.rect, { x: 0, y: 6.95, w: 13.33, h: 0.55, fill: { color: GD } });
        s.addText('LMSM ' + sh.tinan + ' · Selesaun Top 10 · Komisaun Nasionál Timor-Leste ba UNESCO', { x: 0.4, y: 6.98, w: 9, h: 0.45, fontFace: F, fontSize: 11, color: GL }); };
      const navBtn = (s, txt, slide, x) => s.addText(txt, { shape: pp.ShapeType.roundRect, rectRadius: 0.1, x: x, y: 7.0, w: 1.75, h: 0.4, fill: { color: GO }, color: '2B3612', bold: true, fontFace: F, fontSize: 11, align: 'center', hyperlink: { slide: slide, tooltip: txt } });
      const logos = (s, y, h) => { h = Math.min(h, 1.05); const K = ['moe', 'kntlu', 'santos', 'bu'], pad = 0.08, ws = K.map(k => h * PLOGO[k].w / PLOGO[k].h), gap = 0.3, tot = ws.reduce((a, b) => a + b + 2 * pad, 0) + gap * (K.length - 1); let x = (13.33 - tot) / 2;
        K.forEach((k, i) => { try { s.addShape(pp.ShapeType.roundRect, { x: x, y: y - pad, w: ws[i] + 2 * pad, h: h + 2 * pad, rectRadius: 0.08, fill: { color: 'FFFFFF' }, line: { color: 'FFFFFF' } });
          s.addImage({ data: PD[k].replace(/^data:/, ''), x: x + pad, y: y, w: ws[i], h: h }); } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:552'); } x += ws[i] + 2 * pad + gap; }); };
      // 1. Títulu
      let s = pp.addSlide(); bg(s); logos(s, 0.7, 1.35);
      s.addText('KOMISAUN NASIONÁL TIMOR-LESTE BA UNESCO', { x: 0.5, y: 2.3, w: 12.33, h: 0.45, align: 'center', fontFace: F, fontSize: 16, color: 'FFFFFF', charSpacing: 4 });
      s.addText('Komemorasaun Loron Mundiál Siénsia no Matemátika (LMSM) ' + sh.tinan, { x: 0.5, y: 2.8, w: 12.33, h: 0.5, align: 'center', fontFace: F, fontSize: 20, color: GL });
      s.addText('🏆 ANÚNSIU TOP ' + N, { x: 0.5, y: 3.4, w: 12.33, h: 1.2, align: 'center', fontFace: 'Georgia', fontSize: 54, bold: true, color: 'FFFFFF' });
      if (sh.tema) s.addText('“' + sh.tema + '”', { x: 1, y: 4.7, w: 11.33, h: 0.6, align: 'center', fontFace: F, fontSize: 18, italic: true, color: 'FFFFFF' });
      s.addText(sh.scope ? 'Tópiku nivel ' + sh.scope : '', { x: 1, y: 5.4, w: 11.33, h: 0.4, align: 'center', fontFace: F, fontSize: 13, color: GL });
      navBtn(s, '▶ Lista Top ' + N, MENU, 11.2);
      // 2. Menu interativu
      s = pp.addSlide(); bg(s);
      s.addText('🏆 Top ' + N + ' LMSM ' + sh.tinan + ' – klik rank ida atu haree', { x: 0.5, y: 0.25, w: 12.33, h: 0.7, fontFace: 'Georgia', fontSize: 28, bold: true, color: 'FFFFFF' });
      TOP.forEach((x, i) => { const col = i < 5 ? 0 : 1, row = i % 5, X = 0.5 + col * 6.3, Y = 1.15 + row * 1.12;
        s.addShape(pp.ShapeType.roundRect, { x: X, y: Y, w: 6.05, h: 0.98, rectRadius: 0.12, fill: { color: 'FFFFFF', transparency: 88 }, line: { color: GL, width: 1 }, hyperlink: { slide: rankSlide(x.rank) } });
        s.addText(String(x.rank), { shape: pp.ShapeType.ellipse, x: X + 0.12, y: Y + 0.14, w: 0.7, h: 0.7, fill: { color: x.rank === 1 ? 'F3DD93' : GO }, color: '2B3612', bold: true, fontFace: 'Georgia', fontSize: x.rank > 9 ? 15 : 20, align: 'center', valign: 'middle', margin: 0, hyperlink: { slide: rankSlide(x.rank) } });
        s.addText([{ text: x.title, options: { bold: true, fontSize: 13, color: 'FFFFFF', breakLine: true, hyperlink: { slide: rankSlide(x.rank) } } },
          { text: x.school + ' · ' + (LVL[x.level] || x.levelLabel), options: { fontSize: 10, color: GL } }], { x: X + 0.95, y: Y + 0.05, w: 5.0, h: 0.88, fontFace: F, valign: 'middle', fit: 'shrink' }); });
      navBtn(s, '📊 Numeru', 3, 9.3); navBtn(s, '▶ Rank ' + N, rankSlide(N), 11.2);
      // 3. Infografiku numeru
      s = pp.addSlide(); bg(s);
      s.addText('📊 Selesaun Top ' + N + ' iha numeru', { x: 0.5, y: 0.2, w: 12.33, h: 0.65, fontFace: 'Georgia', fontSize: 28, bold: true, color: 'FFFFFF' });
      [[sh.total, 'Tópiku PASA (eskola)'], [sh.nsel, 'Júri Selesionadór'], [sh.nvals, 'Valór hotu'], [sh.crit.length, 'Kritériu (eskala 1–5)']].forEach((k, i) => {
        s.addShape(pp.ShapeType.roundRect, { x: 0.5 + i * 3.1, y: 1.0, w: 2.85, h: 1.35, rectRadius: 0.15, fill: { color: 'FFFFFF', transparency: 88 }, line: { color: GL, width: 1 } });
        s.addText(String(k[0]), { x: 0.5 + i * 3.1, y: 1.05, w: 2.85, h: 0.8, align: 'center', fontFace: 'Georgia', fontSize: 40, bold: true, color: GL });
        s.addText(k[1], { x: 0.5 + i * 3.1, y: 1.8, w: 2.85, h: 0.45, align: 'center', fontFace: F, fontSize: 13, color: 'FFFFFF' }); });
      const chart = (obj, x, title) => { const ks = Object.keys(obj).sort((a, b) => obj[b] - obj[a]); if (!ks.length) return;
        s.addChart(pp.ChartType.bar, [{ name: title, labels: ks, values: ks.map(k => obj[k]) }], { x: x, y: 2.6, w: 4.1, h: 4.2, barDir: 'bar', chartColors: [GO], catAxisLabelColor: 'FFFFFF', valAxisLabelColor: 'FFFFFF', catAxisLabelFontSize: 11,
          valAxisHidden: true, valGridLine: { style: 'none' }, showValue: true, dataLabelColor: 'FFFFFF', dataLabelFontSize: 12, showTitle: true, title: title, titleColor: GL, titleFontSize: 14, catAxisOrientation: 'maxMin' }); };
      chart(sh.byLevel, 0.4, 'Top ' + N + ' tuir nivel'); chart(sh.byDisc, 4.6, 'Top ' + N + ' tuir dixiplina');
      s.addText('🌍 ODS (SDG) iha Top ' + N, { x: 8.9, y: 2.6, w: 4.1, h: 0.4, fontFace: F, fontSize: 14, bold: true, color: GL });
      Object.keys(sh.bySdg).sort((a, b) => sh.bySdg[b] - sh.bySdg[a]).slice(0, 9).forEach((k, i) => { const no = +k.replace(/\D/g, '');
        s.addText(k + ' · ' + String(sh.sdgs[no - 1] || '').replace(/^\d+\.\s*/, ''), { shape: pp.ShapeType.roundRect, rectRadius: 0.2, x: 8.9, y: 3.1 + i * 0.42, w: 4.1, h: 0.36, fill: { color: '0A5EA8' }, color: 'FFFFFF', fontFace: F, fontSize: 11, bold: true }); });
      navBtn(s, '◀ Lista', MENU, 9.3); navBtn(s, '▶ Rank ' + N, rankSlide(N), 11.2);
      // 4–13. Rank N → 1
      TOP.slice().sort((a, b) => b.rank - a.rank).forEach(x => {
        s = pp.addSlide(); bg(s);
        s.addShape(pp.ShapeType.roundRect, { x: 0.45, y: 0.45, w: 12.43, h: 6.25, rectRadius: 0.2, fill: { color: 'FFFFFF' }, line: { color: GO, width: 3 } });
        s.addText([{ text: 'RANK', options: { fontSize: 16, bold: true, breakLine: true } }, { text: String(x.rank), options: { fontSize: 66, bold: true, fontFace: 'Georgia' } }],
          { shape: pp.ShapeType.ellipse, x: 0.9, y: 0.95, w: 2.4, h: 2.4, fill: { color: x.rank === 1 ? 'F3DD93' : GO }, color: '2B3612', align: 'center', valign: 'middle', fontFace: F });
        s.addText(x.title, { x: 3.6, y: 0.8, w: 8.9, h: 1.3, fontFace: 'Georgia', fontSize: 28, bold: true, color: G, valign: 'top', fit: 'shrink' });
        s.addText('🏫 ' + x.school, { x: 3.6, y: 2.1, w: 8.9, h: 0.5, fontFace: F, fontSize: 18, bold: true, color: '17201E' });
        s.addText((LVL[x.level] || x.levelLabel) + '   ·   🔬 ' + x.discipline + (x.municipality ? '   ·   📍 ' + x.municipality : ''), { x: 3.6, y: 2.6, w: 8.9, h: 0.4, fontFace: F, fontSize: 14, color: '56645F' });
        const sc = x.avg || 0;
        s.addText(String(sc).replace('.', ','), { x: 3.6, y: 3.05, w: 1.6, h: 0.75, fontFace: 'Georgia', fontSize: 34, bold: true, color: OL });
        s.addText('/ 100', { x: 5.1, y: 3.25, w: 0.8, h: 0.4, fontFace: F, fontSize: 12, color: '56645F' });
        s.addShape(pp.ShapeType.roundRect, { x: 6.0, y: 3.32, w: 6.5, h: 0.26, rectRadius: 0.13, fill: { color: 'EEF1E6' }, line: { color: 'EEF1E6' } });
        s.addShape(pp.ShapeType.roundRect, { x: 6.0, y: 3.32, w: Math.max(0.1, 6.5 * sc / 100), h: 0.26, rectRadius: 0.13, fill: { color: GO }, line: { color: GO } });
        s.addChart(pp.ChartType.bar, [{ name: 'Média kritériu (1–5)', labels: sh.crit.map((c, i) => 'K' + (i + 1) + ' ' + c), values: (x.kav || []).map(v => v || 0) }],
          { x: 0.9, y: 3.95, w: 7.6, h: 2.65, barDir: 'bar', chartColors: [OL], catAxisLabelFontSize: 8, catAxisLabelColor: '17201E', valAxisMinVal: 0, valAxisMaxVal: 5, valAxisLabelFontSize: 8,
            showValue: true, dataLabelFontSize: 8, catAxisOrientation: 'maxMin', valGridLine: { color: 'E5E7E0', size: 0.5 }, showTitle: true, title: 'Média kada kritériu (1–5)', titleFontSize: 11, titleColor: G });
        s.addText('🌍 ODS (SDG)', { x: 8.8, y: 3.95, w: 3.8, h: 0.35, fontFace: F, fontSize: 13, bold: true, color: G });
        String(x.sdg || '').split(',').map(t => t.replace(/\(.*\)/, '').trim()).filter(Boolean).slice(0, 6).forEach((t, i) => { const no = +t.replace(/\D/g, '');
          s.addText(t + ' · ' + String(sh.sdgs[no - 1] || '').replace(/^\d+\.\s*/, ''), { shape: pp.ShapeType.roundRect, rectRadius: 0.2, x: 8.8, y: 4.4 + i * 0.4, w: 3.8, h: 0.34, fill: { color: '0A5EA8' }, color: 'FFFFFF', fontFace: F, fontSize: 10, bold: true }); });
        navBtn(s, '◀ Lista Top ' + N, MENU, 9.3); navBtn(s, x.rank > 1 ? '▶ Rank ' + (x.rank - 1) : '▶ Top ' + N, x.rank > 1 ? rankSlide(x.rank - 1) : RANK0 + N, 11.2);
      });
      // Tabela Top N (bele edita)
      s = pp.addSlide(); bg(s);
      s.addText('🏆 Top ' + N + ' LMSM ' + sh.tinan, { x: 0.5, y: 0.2, w: 12.33, h: 0.65, fontFace: 'Georgia', fontSize: 28, bold: true, color: 'FFFFFF' });
      const H = (t) => ({ text: t, options: { bold: true, color: 'FFFFFF', fill: { color: GD } } });
      s.addTable([[H('Rank'), H('Títulu ka Tópiku Atividade'), H('Naran Eskola'), H('Nivel'), H('Dixiplina'), H('Valór')]].concat(TOP.map(x => [
        { text: String(x.rank), options: { bold: true, align: 'center' } }, x.title, x.school, LVL[x.level] || x.levelLabel, x.discipline, { text: String(x.avg).replace('.', ','), options: { bold: true, align: 'center' } }])),
        { x: 0.5, y: 1.0, w: 12.33, colW: [0.7, 4.6, 3.3, 1.6, 1.3, 0.83], fontFace: F, fontSize: 11, color: '17201E', fill: { color: 'FFFFFF' }, border: { type: 'solid', color: 'C9D3CF', pt: 0.5 }, rowH: 0.5, valign: 'middle', autoPage: false });
      navBtn(s, '◀ Lista', MENU, 9.3);
      // Rank kompletu (tópiku hotu)
      const rows = r.rows.filter(x => x.rank != null);
      for (let i = 0; i < rows.length; i += 17) {
        s = pp.addSlide(); bg(s);
        s.addText('📋 Rank kompletu (' + rows.length + ' tópiku)' + (rows.length > 17 ? ' – ' + (i / 17 + 1) : ''), { x: 0.5, y: 0.15, w: 12.33, h: 0.55, fontFace: 'Georgia', fontSize: 22, bold: true, color: 'FFFFFF' });
        s.addTable([[H('#'), H('Títulu'), H('Eskola'), H('Nivel'), H('Dixiplina'), H('Sel.'), H('Valór')]].concat(rows.slice(i, i + 17).map(x => [
          { text: String(x.rank), options: { align: 'center', bold: x.top, fill: { color: x.top ? 'FBF3D5' : 'FFFFFF' } } }, { text: x.title, options: { fill: { color: x.top ? 'FBF3D5' : 'FFFFFF' } } }, x.school, LVL[x.level] || x.levelLabel, x.discipline,
          { text: String(x.n), options: { align: 'center' } }, { text: x.avg == null ? '–' : String(x.avg).replace('.', ','), options: { align: 'center', bold: true } }])),
          { x: 0.4, y: 0.8, w: 12.53, colW: [0.5, 4.9, 3.3, 1.6, 1.3, 0.45, 0.48], fontFace: F, fontSize: 9, color: '17201E', fill: { color: 'FFFFFF' }, border: { type: 'solid', color: 'C9D3CF', pt: 0.5 }, rowH: 0.33, valign: 'middle', autoPage: false });
      }
      // Kritériu
      s = pp.addSlide(); bg(s);
      s.addText('📋 Kritériu selesaun (eskala 1–5 · valór 0–100)', { x: 0.5, y: 0.15, w: 12.33, h: 0.6, fontFace: 'Georgia', fontSize: 24, bold: true, color: 'FFFFFF' });
      s.addTable([[H('#'), H('Kritériu'), H('Pergunta-matan')]].concat(d.crit.map((c, i) => [{ text: String(i + 1), options: { align: 'center', bold: true } }, { text: c[0], options: { bold: true } }, c[3] || ''])),
        { x: 0.5, y: 0.9, w: 12.33, colW: [0.5, 3.3, 8.53], fontFace: F, fontSize: 10.5, color: '17201E', fill: { color: 'FFFFFF' }, border: { type: 'solid', color: 'C9D3CF', pt: 0.5 }, rowH: 0.55, valign: 'middle', autoPage: false });
      s.addText('Júri selesionadór: ' + d.selectors.filter(x => x.active).map(x => x.name).join('; '), { x: 0.5, y: 6.45, w: 12.33, h: 0.45, fontFace: F, fontSize: 10, color: GL, fit: 'shrink' });
      // Parabéns
      s = pp.addSlide(); bg(s); logos(s, 1.0, 1.35);
      s.addText('🎉 PARABÉNS!', { x: 0.5, y: 2.7, w: 12.33, h: 1.1, align: 'center', fontFace: 'Georgia', fontSize: 54, bold: true, color: 'FFFFFF' });
      s.addText('Ba Manán-na’in Top ' + N + ' no partisipante hotu LMSM ' + sh.tinan, { x: 0.5, y: 3.9, w: 12.33, h: 0.6, align: 'center', fontFace: F, fontSize: 22, bold: true, color: GL });
      s.addText('Obrigadu ba kanorin, manorin akompañante, juri selesionadór, Komisaun Organizadora no parseiru sira hotu.', { x: 1, y: 4.6, w: 11.33, h: 0.6, align: 'center', fontFace: F, fontSize: 15, color: 'FFFFFF' });
      navBtn(s, '◀ Lista Top ' + N, MENU, 11.2);
      const name = 'Anunsiu Top 10 LMSM ' + sh.tinan + '.pptx', b64 = await pp.write({ outputType: 'base64' });
      const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u8], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 1500);
      let drv = null; try { drv = await api('t10SavePptx', b64, name); } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:638'); }
      if (m) m.innerHTML = '✅ PowerPoint download ona (' + E(name) + ')' + (drv ? ` · rai mós iha <a href="${E(drv.folder)}" target="_blank" rel="noopener">📁 Google Drive</a>` : '') + (sh.closed ? '' : ' · ⚠️ rezultadu seidauk finál');
    } catch (e) { if (m) { m.style.color = '#b23b3b'; m.textContent = '⚠️ PowerPoint: ' + ((e && e.message) || e); } }
    btn.disabled = false; btn.textContent = old;
  }
  // ───────── 📊 DASHBOARD PROGRESU NO REZULTADU (Admin/Komisaun: ho naran · Selesionadór: naran júri subar) ─────────
  const DB = { mode: '', d: null, timer: null, sort: 'rank', f: '' };
  async function openDb(mode) {
    DB.mode = mode; let w = document.getElementById('t10Db');
    if (!w) { w = document.createElement('div'); w.id = 't10Db'; document.body.appendChild(w); }
    document.body.style.overflow = 'hidden';
    if (!DB.d || DB.d.mode !== mode) w.innerHTML = `<div class="tIn">${dbTop()}<div class="card center"><div class="spin"></div>Karrega…</div></div>`;
    dbBind();
    try { DB.d = mode === 'sel' ? await t10call('t10MyDash') : await api('t10Dash'); } catch (e) { const c = w.querySelector('.card'); if (c) c.innerHTML = '⚠️ ' + E((e && e.message) || e); return; }
    if (!document.getElementById('t10Db')) return;
    { const y = w.scrollTop; dbDraw(); const n = document.getElementById('t10Db'); if (n) n.scrollTop = y; }
    clearInterval(DB.timer);
  }
  function dbClose() { clearInterval(DB.timer); const w = document.getElementById('t10Db'); if (w) w.remove(); DB.d = null; if (!document.getElementById('t10Wrap') && !document.getElementById('t10Pv')) document.body.style.overflow = ''; }
  function dbTop() {
    return `<div class="tTop"><h2>📊 Dashboard Selesaun Top 10<small>${DB.mode === 'sel' ? 'Ita-nia rezultadu + rezultadu jerál (naran juri la mosu)' : 'Progresu no rezultadu – Admin / Komisaun'}${DB.d ? ' · ' + E(DB.d.asof) : ''}</small></h2>
      <button id="dbRe">↻ Atualiza</button><button id="dbX">✕ Taka</button></div>`;
  }
  function dbBind() { const w = document.getElementById('t10Db'); w.querySelector('#dbX').onclick = dbClose; w.querySelector('#dbRe').onclick = () => openDb(DB.mode); }
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const ring = (p, c) => `<div class="ring" style="background:conic-gradient(${c || '#f3dd93'} ${p * 3.6}deg,rgba(255,255,255,.18) 0)"><span>${p}%</span></div>`;
  const bar = (lb, v, max, txt, cls, me) => `<div class="dbR${me ? ' me' : ''}"><span class="lb" title="${E(lb)}">${E(lb)}</span><span class="tr"><i class="${cls || ''}" style="width:${max ? Math.max(0, Math.min(100, v / max * 100)) : 0}%"></i></span><span class="v">${txt}</span></div>`;
  const hc = v => v === 'KI' ? 'ki' : v >= 90 ? 'h5' : v >= 75 ? 'h4' : v >= 60 ? 'h3' : v >= 45 ? 'h2' : 'h1';
  function dbDraw() {
    const d = DB.d, w = document.getElementById('t10Db'), sel = d.mode === 'sel', N = d.total, need = d.nsel * N, K = d.crit.length;
    const scored = d.rows.filter(r => r.n || r.coi).length, top = d.rows.filter(r => r.top), m = d.me;
    const sdgName = k => String(d.sdgs[+k - 1] || k).replace(/^\d+\.\s*/, '');
    const distBars = (dist, cls) => { const t = dist.reduce((a, b) => a + b, 0); return [5, 4, 3, 2, 1].map(x => bar(x + ' – ' + ['La di’ak', 'Ladún di’ak', 'Naton', 'Di’ak', 'Di’ak liu'][x - 1], dist[x - 1], t, pct(dist[x - 1], t) + '%', cls)).join(''); };
    // ── Ita-nia rezultadu (selesionadór)
    const meHtml = sel && m ? `<div class="card top t10Hero"><h1 style="font-size:20px">👤 Ita-nia rezultadu · ${E(m.label)}</h1>
        <p>Ita submete valór ba <b>${m.done}</b> husi <b>${N}</b> tópiku${m.coi ? ' (konflitu interese ' + m.coi + ')' : ''}. Naran juri seluk subar – sira hatudu ho letra de'it.</p></div>
      <div class="dbG dbK"><div>${ring(pct(m.done, N))}<small>Ita-nia progresu</small></div><div><b>${f1(m.avg)}</b><small>Ita-nia valór média</small></div>
        <div><b>${f1(d.overall.avg)}</b><small>Média juri hotu</small></div><div><b>${f1(m.max)}</b><small>Valór aas liu ne’ebé Ita fó</small></div><div><b>${f1(m.min)}</b><small>Valór ki’ik liu ne’ebé Ita fó</small></div></div>
      <div class="dbG db2" style="margin-top:10px"><div class="card"><h3 class="dbH">Eskala ne’ebé Ita uza (1–5)</h3><div class="dbLeg"><span style="--c:#C9A227">Ita</span><span style="--c:#556B2F">Juri hotu</span></div>
          ${[5, 4, 3, 2, 1].map(x => { const t1 = m.dist.reduce((a, b) => a + b, 0), t2 = d.overall.dist.reduce((a, b) => a + b, 0);
            return bar(x + ' – ' + ['La di’ak', 'Ladún di’ak', 'Naton', 'Di’ak', 'Di’ak liu'][x - 1], m.dist[x - 1], t1, pct(m.dist[x - 1], t1) + '%', 'g') + bar('', d.overall.dist[x - 1], t2, pct(d.overall.dist[x - 1], t2) + '%'); }).join('')}</div>
        <div class="card"><h3 class="dbH">Média kada kritériu: Ita vs juri hotu</h3><div class="dbLeg"><span style="--c:#C9A227">Ita</span><span style="--c:#556B2F">Juri hotu</span></div>
          ${d.crit.map((c, i) => bar('K' + (i + 1) + ' ' + c, m.kav[i] || 0, 5, f1(m.kav[i]), 'g') + bar('', d.overall.kav[i] || 0, 5, f1(d.overall.kav[i]))).join('')}</div></div>
      <div class="card"><h3 class="dbH">🌍 ODS (SDG) ne’ebé Ita marka</h3>${Object.keys(m.sdg).sort((a, b) => m.sdg[b] - m.sdg[a]).map(k => `<span class="dbChip">ODS ${k} · ${E(sdgName(k))}<i>×${m.sdg[k]}</i></span>`).join('') || '<span class="muted">Seidauk marka.</span>'}</div>` : '';
    // ── Progresu júri
    const jHtml = `<div class="card"><h3 class="dbH">👥 Progresu kada juri ${sel ? '(naran subar)' : ''}</h3>
      ${d.jurors.map(j => bar(j.label, j.done, N, `${j.done}/${N}${j.drafts ? ' · ✏️' + j.drafts : ''}`, j.me ? 'g' : '', j.me)).join('')}
      <p class="muted" style="font-size:12.5px;margin:8px 0 0">Média valór kada juri: ${d.jurors.map(j => `<b>${E(j.label.replace(' (Ita)', ''))}</b> ${f1(j.avg)}`).join(' · ')}</p></div>`;
    // ── Top 10 live
    const tHtml = `<div class="card"><h3 class="dbH">🏆 Top ${d.top} agora ${d.closed ? '(FINÁL)' : '(seidauk finál – muda tuir valór foun)'}</h3>${d.tie ? '<p style="color:#b23b3b;font-size:13px">⚠️ Valór hanesan iha rank ' + d.top + ' no ' + (d.top + 1) + '.</p>' : ''}
      ${top.map(r => `<div class="dbT" data-dr="${E(r.id)}"><span class="rk ${r.rank === 1 ? 'r1' : ''}">${r.rank}</span><span class="tx"><b>${E(r.title)}</b><small>${E(r.school)} · ${E(r.levelLabel)} · ${E(r.discipline)}</small>
        <span class="dbR" style="grid-template-columns:1fr;margin:3px 0 0"><span class="tr"><i class="g" style="width:${r.avg || 0}%"></i></span></span></span>
        <span class="sc">${f1(r.avg)}<small>Júri ${r.n}${sel && r.mine != null ? ' · Ita: ' + (r.mine === 'KI' ? 'KI' : f1(r.mine)) : ''}</small></span></div>`).join('') || '<p class="muted">Seidauk iha valór.</p>'}</div>`;
    // ── Kompozisaun
    const cnt = (arr, key) => { const o = {}; arr.forEach(r => o[r[key]] = (o[r[key]] || 0) + 1); return o; };
    const lv = cnt(top, 'levelLabel'), dc = cnt(top, 'discipline'), sd = d.sdgAll, sdK = Object.keys(sd).sort((a, b) => sd[b] - sd[a]), sdMax = sdK.length ? sd[sdK[0]] : 0;
    const cHtml = `<div class="dbG db2"><div class="card"><h3 class="dbH">Top ${d.top} tuir nivel no dixiplina</h3>${Object.keys(lv).map(k => bar(k, lv[k], top.length, lv[k], 'g')).join('')}<hr style="border:0;border-top:1px solid #e5e9e6">${Object.keys(dc).sort((a, b) => dc[b] - dc[a]).map(k => bar(k, dc[k], top.length, dc[k])).join('') || '<p class="muted">–</p>'}</div>
      <div class="card"><h3 class="dbH">Progresu tópiku tuir nivel</h3>${Object.keys(d.lvProg).map(k => bar(k, d.lvProg[k].scored, d.lvProg[k].total, d.lvProg[k].scored + '/' + d.lvProg[k].total, 'b')).join('')}
        <h3 class="dbH" style="margin-top:12px">Média kada kritériu (juri hotu)</h3>${d.crit.map((c, i) => bar('K' + (i + 1) + ' ' + c, d.overall.kav[i] || 0, 5, f1(d.overall.kav[i]))).join('')}</div></div>
      <div class="dbG db2"><div class="card"><h3 class="dbH">🌍 ODS (SDG) – marka husi juri hotu</h3>${sdK.slice(0, 12).map(k => bar('ODS ' + k + ' · ' + sdgName(k), sd[k], sdMax, sd[k], 'b')).join('') || '<p class="muted">Seidauk iha.</p>'}</div>
      <div class="card"><h3 class="dbH">Eskala uza husi juri hotu (1–5)</h3>${distBars(d.overall.dist)}</div></div>`;
    // ── Tabela rank kompletu + valór kada júri
    let rows = d.rows.slice(); const q = DB.f.toLowerCase();
    if (q) rows = rows.filter(r => (r.title + ' ' + r.school + ' ' + r.discipline + ' ' + r.levelLabel).toLowerCase().includes(q));
    if (DB.sort === 'n') rows.sort((a, b) => a.n - b.n || (a.rank || 999) - (b.rank || 999));
    const L = d.labels;
    const xHtml = `<div class="card"><h3 class="dbH">📋 Rank kompletu – valór kada juri (0–100)${sel ? ' · naran júri subar' : ''}</h3>
      <div class="t10F" style="margin-bottom:8px"><input id="dbQ" placeholder="Buka tópiku / eskola…" value="${E(DB.f)}"><select id="dbS"><option value="rank">Tuir rank</option><option value="n" ${DB.sort === 'n' ? 'selected' : ''}>Júri menus liu uluk</option></select></div>
      <div class="dbLeg"><span style="--c:#cfe3b8">≥90</span><span style="--c:#e3efd3">75–89</span><span style="--c:#f4f1e6">60–74</span><span style="--c:#f7e0cf">45–59</span><span style="--c:#f3d6d3">&lt;45</span><span style="--c:#fff">KI = konflitu interese</span>${sel ? '<span style="--c:#C9A227">Ita-nia valór (legal)</span>' : ''}</div>
      <div class="dbX" id="dbTbl"><table><tr><th>#</th><th>Títulu ka Tópiku</th><th>Eskola</th><th>Nivel</th><th>Júri</th><th>Média</th>${sel ? '<th>Ita</th>' : ''}${L.map(l => `<th title="${E(l)}">${E(sel ? l.replace('Júri ', '').replace(' (Ita)', '★') : l.split(' ').slice(0, 2).join(' '))}</th>`).join('')}</tr>
        ${rows.map(r => `<tr class="${r.top ? 'tp' : ''}"><td class="c">${r.rank || '–'}</td><td class="t"><b>${E(r.title)}</b><br><small class="muted">${E(r.discipline)}</small></td><td class="t" style="min-width:140px">${E(r.school)}</td><td>${E(r.levelLabel)}</td>
          <td class="c">${r.n}/${d.nsel}</td><td class="c">${f1(r.avg)}</td>${sel ? `<td class="c ${r.mine == null ? '' : hc(r.mine)}">${r.mine == null ? '–' : r.mine === 'KI' ? 'KI' : f1(r.mine)}</td>` : ''}
          ${L.map(l => { const v = r.cells[l]; return `<td class="c ${v == null ? '' : hc(v)}${sel && / \(Ita\)$/.test(l) ? ' mn' : ''}">${v == null ? '' : v === 'KI' ? 'KI' : f1(v)}</td>`; }).join('')}</tr>`).join('')}</table></div></div>`;
    w.innerHTML = `<div class="tIn" style="max-width:1180px">${dbTop()}${meHtml}
      <div class="card top t10Hero"><h1 style="font-size:20px">📊 Rezultadu jerál – Selesaun Top ${d.top} LMSM</h1><p>${E(d.scope)} · ${d.closed ? '🔒 Selesaun taka (finál)' : '🟢 Selesaun loke – dadus atualiza automátiku kada minutu 1'}</p></div>
      <div class="dbG dbK"><div><b>${N}</b><small>Tópiku PASA</small></div><div><b>${d.nsel}</b><small>Júri selesionadór</small></div>
        <div>${ring(pct(d.nvals, need))}<small>Valór submete ${d.nvals}/${need}</small></div><div>${ring(pct(scored, N), '#9fd1c8')}<small>Tópiku ho valór ${scored}/${N}</small></div>
        <div><b>${f1(d.overall.avg)}</b><small>Valór média jerál</small></div><div><b>${d.jurors.filter(j => j.done >= N && N).length}/${d.nsel}</b><small>Juri remata ona</small></div></div>
      <div class="dbG db2" style="margin-top:10px"><div>${tHtml}</div><div>${jHtml}</div></div>${cHtml}${xHtml}</div>`;
    dbBind();
    w.querySelectorAll('[data-dr]').forEach(b => b.onclick = () => { DB.f = (d.rows.find(r => r.id === b.dataset.dr) || {}).title || ''; dbDraw(); const t = document.querySelector('#t10Db .dbX'); if (t) t.scrollIntoView({ behavior: 'smooth' }); });
    const keep = fn => { const y = w.scrollTop; fn(); const n = document.getElementById('t10Db'); if (n) n.scrollTop = y; };
    const qi = w.querySelector('#dbQ'); qi.oninput = e => { DB.f = e.target.value; clearTimeout(DB.qt); DB.qt = setTimeout(() => keep(() => { dbDraw(); const n = document.getElementById('dbQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }), 350); };
    w.querySelector('#dbS').onchange = e => { DB.sort = e.target.value; keep(dbDraw); };
  }
  // ───────── 🖼️ POSTER AUTOMÁTIKU TOP 10 (ekran boot · interativu · PNG · imprime) ─────────
  const PS = { d: null, i: -1, play: false, t: null, ph: {}, land: null, outLand: true, lang: 'tet' };   // lang: 'tet' | 'en' (poster Inglés)
  const isLand = () => PS.land == null ? window.innerWidth > window.innerHeight * 1.1 : PS.land;
  const SDGC = ['E5243B', 'DDA63A', '4C9F38', 'C5192D', 'FF3A21', '26BDE2', 'FCC30B', 'A21942', 'FD6925', 'DD1367', 'FD9D24', 'BF8B2E', '3F7E44', '0A97D9', '56C02B', '00689D', '19486A'];
  const LVF = { SK3: 'Ensinu Báziku Siklu 3', SEK: 'Ensinu Sekundáriu', UNI: 'Universitáriu' };
  async function openPst() {
    let w = document.getElementById('t10Pst'); if (!w) { w = document.createElement('div'); w.id = 't10Pst'; document.body.appendChild(w); }
    document.body.style.overflow = 'hidden'; PS.i = -1; PS.play = false; PS.ph = {};   // kada loke: foto + naran kanorin karrega fali (dadus foun)
    w.innerHTML = `<div class="pBar"><h2>🖼️ Poster automátiku Top 10<small>Karrega dadus…</small></h2><button id="psX">✕ Taka</button></div><div class="pStage"><div class="spin"></div></div>`;
    w.querySelector('#psX').onclick = closePst; document.addEventListener('keydown', keyPst);
    try { PS.d = await call('t10PosterData', S.token); }
    catch (e) {
      const m = String((e && e.message) || e);
      if (m.indexOf('SESAUN_REMATA') > -1) { try { logout(true); } catch (x) { self.lmsmErr && lmsmErr(x, 'top10:736'); } return closePst(); }
      if (/t10PosterData/.test(m) || /is not a function|not found|la hetan/i.test(m)) {   // versaun servidór tuan → uza dadus anúnsiu (t10Show)
        try { const sh = await api('t10Show');
          PS.d = { tinan: sh.tinan, tema: sh.tema, closed: sh.closed, total: sh.total, nsel: sh.nsel, asof: sh.asof, crit: sh.crit, sdgs: sh.sdgs,
            top: (sh.top || []).map((x, i) => Object.assign({ id: x.id || ('r' + x.rank), teacher: '', students: [], comments: [] }, x)) };
          const idMap = {}; ((A.d && A.d.rank && A.d.rank.rows) || []).forEach(r => { if (r.top) idMap[r.rank] = r.id; });
          PS.d.top.forEach(t => { if (idMap[t.rank]) t.id = idMap[t.rank]; });
        } catch (e2) { w.querySelector('.pStage').innerHTML = '⚠️ ' + E((e2 && e2.message) || e2); return; }
      } else { w.querySelector('.pStage').innerHTML = '⚠️ ' + E(m); return; }
    }
    if (!PS.d.top.length) { w.querySelector('.pStage').innerHTML = '<p>Seidauk iha Top 10 (laiha valór).</p>'; return; }
    galPst();
    PS.d.top.forEach(t => { if (PS.ph[t.id]) return; PS.ph[t.id] = 'load';      // foto + naran kanorin (Poster.gs)
      call('getPosterStudents', S.token, t.id).then(r => { PS.ph[t.id] = r && r.found ? r.students : []; refreshPst(t.id); }).catch(() => { PS.ph[t.id] = []; refreshPst(t.id); }); });
  }
  function closePst() { clearInterval(PS.t); document.removeEventListener('keydown', keyPst); const w = document.getElementById('t10Pst'); if (w) w.remove(); document.body.style.overflow = ''; }
  function keyPst(e) {
    if (!document.getElementById('t10Pst')) return document.removeEventListener('keydown', keyPst);
    if (e.key === 'Escape') { e.preventDefault(); PS.i >= 0 ? galPst() : closePst(); }
    else if (PS.i >= 0 && (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown')) { e.preventDefault(); goPst(PS.i + 1); }
    else if (PS.i >= 0 && (e.key === 'ArrowLeft' || e.key === 'PageUp')) { e.preventDefault(); goPst(PS.i - 1); }
    else if (e.key === 'f' || e.key === 'F') fsPst(); else if ((e.key === 'p' || e.key === 'P') && PS.i >= 0) togglePlay();
  }
  function fsPst() { const w = document.getElementById('t10Pst'); try { document.fullscreenElement ? document.exitFullscreen() : w.requestFullscreen(); } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:761'); } }
  const ordPst = () => PS.d.top.slice().sort((a, b) => b.rank - a.rank);   // 10 → 1
  function studentsOf(t) {
    const ph = Array.isArray(PS.ph[t.id]) ? PS.ph[t.id] : [], names = t.students || [];
    const list = ph.length ? ph.map((p, i) => ({ name: p.name || names[i] || '', photo: t.photoOff ? '' : (p.photo || '') })) : names.map(n => ({ name: n, photo: '' }));
    const tm = Array.isArray(t.team) ? t.team : [];   // seksu · idade · klase (husi servidór)
    list.forEach((x, i) => { const k = typeof keyN === 'function' ? keyN : (s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''));
      const m = tm.find(y => k(y.name) && k(y.name) === k(x.name)) || tm[i] || {}; x.sex = m.sex || ''; x.age = m.age || ''; x.klase = m.klase || ''; });
    return list.filter(x => x.name || x.photo).slice(0, 3);
  }
  // logo parseiru (Ministériu Edukasaun · KNTLU · Santos · Bayu-Undan) – proporsaun orijinál, fundu orijinál
  // logo parseiru: file iha img/ (uluk base64 iha laran script ne'e = 128 KB kada ema loke aplikasaun)
  const PLOGO = {"moe": {"src": "img/plogo-moe.png", "w": 219, "h": 240}, "kntlu": {"src": "img/plogo-kntlu.jpg", "w": 289, "h": 240}, "santos": {"src": "img/plogo-santos.jpg", "w": 567, "h": 240}, "bu": {"src": "img/plogo-bu.jpg", "w": 301, "h": 240}};
  let PLOGO_D = null;   // data: URL ba PowerPoint, karrega bainhira presiza de'it
  const plogoData = () => PLOGO_D || (PLOGO_D = Promise.all(Object.keys(PLOGO).map(k => fetch(PLOGO[k].src).then(r => r.blob()).then(b => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res([k, f.result]); f.onerror = rej; f.readAsDataURL(b); }))))
    .then(a => { const o = {}; a.forEach(x => o[x[0]] = x[1]); return o; }, e => { PLOGO_D = null; throw e; }));
  const plogoImgs = (h, cls) => ['moe', 'kntlu', 'santos', 'bu'].map((k, i) => `<img src="${PLOGO[k].src}" alt="${k}" style="--i:${i};height:${h};width:auto;aspect-ratio:${PLOGO[k].w}/${PLOGO[k].h}" class="${cls || ''}">`).join('');
  // Poster Inglés (08-12-2026): etiketa + títulu projetu Inglés (tradusaun ofisiál husi poster ofisiál LMSM 2026)
  const PL = {
    tet: { org: 'KOMISAUN NASIONÁL TIMOR-LESTE BA UNESCO', ev: 'Loron Mundiál Siénsia no Matemátika (LMSM)', rule: 'SELESAUN NASIONÁL TIMOR-LESTE · TOP 10', ttl: 'TÍTULU PROJETU', sch: 'NARAN ESKOLA', stu: 'KANORIN',
      mun: m => 'Munisípiu ' + m, age: a => a + ' tinan', sex: x => x, kl: k => k, load: 'Karrega naran kanorin…', team: s => 'Ekipa ' + s,
      icia: y => `LMSM ${y} mak Selesaun Nasionál ofisiál Timor-Leste ba ICIA, liuhusi parseria KNTLU – ICIA-Krya. Ekipa ne’e hili iha Top 10 selesaun nasionál ne’e.`,
      ft: y => `Komisaun Organizadora LMSM ${y} · Komisaun Nasionál Timor-Leste ba UNESCO` },
    en: { org: 'TIMOR-LESTE NATIONAL COMMISSION FOR UNESCO', ev: 'World Science and Mathematics Day (LMSM)', rule: 'TIMOR-LESTE NATIONAL SELECTION · TOP 10', ttl: 'PROJECT TITLE', sch: 'SCHOOL', stu: 'STUDENTS',
      mun: m => m + ' Municipality', age: a => a + ' years old', sex: x => ({ Feto: 'Female', Mane: 'Male' })[x] || x, kl: k => String(k).replace(/^Klase/i, 'Grade').replace(/^Semestre/i, 'Semester'), load: 'Loading students…', team: s => 'Team ' + s,
      icia: y => `LMSM ${y} is Timor-Leste’s official National Selection for ICIA, through the TLNCU – ICIA-Krya partnership. This team was selected in the Top 10 of the national selection.`,
      ft: y => `LMSM ${y} Organising Committee · Timor-Leste National Commission for UNESCO`, tema: 'Common ground through science diplomacy' }
  };
  const PT_EN = { agromusguekosolar: 'Eco-Solar Agro-Moss System', sabaunhusiahumamanosodakue: 'Soap from Betel Lime and Baking Soda',
    inovasaunfiltrasaunnobombabeeuzasasanresikladu: 'Water Filtration and Pump Innovation Using Recycled Materials', kombustivelhusiserejafuan: 'Fuel from Cherry Fruit',
    modelusimples3dekosistemaaihoris: 'Simple 3D Model of a Plant Ecosystem', sistemaraiudanbeeniharaiokos: 'Underground Rainwater Harvesting System',
    planukartezianuiharakmanutolun: 'Cartesian Plane on an Egg Tray', antiseptikuhusiaimatandukursamaneasamanniafuan: 'Antiseptic from Rain Tree (Samanea saman) Fruit',
    produsaunpapelartehusipapellixu: 'Producing Art Paper from Waste Paper', produsadubuorganikahusiaifuanneebedodoknohusinuubeenneebelauzasaifalihusimetodufermentasaunbaadubuorganikapoc: 'Liquid Organic Fertiliser (POC) from Rotten Fruit and Unused Coconut Water by Fermentation',
    produsadubuorganikahusiaifuanneebedodokpoc: 'Liquid Organic Fertiliser (POC) from Rotten Fruit',
    modelusimples3dekosistemaaihorisutilizasensorbaihaakesimenturainoaihorisnian: 'Simple 3D Model of a Plant Ecosystem (Using Sensors for Soil and Plant Growth)',
    produsaunpapelartehusipapellixuliuprosesupulpingmekanika: 'Producing Art Paper from Waste Paper through Mechanical Pulping' };
  const ptKey = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const ptEn = t => PT_EN[ptKey(t.title)] || '';
  const enPst = () => PS.lang === 'en';
  const langBtn = () => `<button id="psLang" title="Troka lian poster (Tetun / English)">${enPst() ? '🌐 Tetun' : '🌐 English'}</button>`;
  function posterHtml(t, anim, land) {
    // Poster anúnsiu (08-12-2026): rezultadu Selesaun Nasionál Timor-Leste – títulu projetu, eskola, munisípiu, kanorin (naran, seksu, idade, klase)
    const d = PS.d, lg = (S.boot && S.boot.logos) || d.logos || [], st = studentsOf(t), en = enPst(), W = PL[en ? 'en' : 'tet'];
    const ttl = (en && ptEn(t)) || t.title, orig = en && ptEn(t) ? t.title : '', tl = String(ttl || '').length + (orig ? 25 : 0), tema = en ? W.tema : d.tema;
    const ini = n => String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
    const fs = land ? (tl > 110 ? 28 : tl > 90 ? 33 : tl > 60 ? 40 : 50) : (tl > 110 ? 38 : tl > 75 ? 44 : tl > 50 ? 52 : 60);
    const det = p => [W.sex(p.sex), p.age ? W.age(p.age) : ''].filter(Boolean).join(' · ');
    return `<div class="pS pF pA ${en ? 'en' : ''} ${anim ? 'anim' : ''} ${land ? 'land' : ''} ${land && PS.a4 ? 'a4' : ''}"><div class="bg"></div>${lg[1] ? `<img class="wm" src="${lg[1]}" alt="">` : ''}<div class="fFrame"></div>
      <div class="lgs">${plogoImgs(land ? '78px' : '96px')}</div>
      <div class="fHd"><b>${W.org}</b><span>${W.ev} ${E(d.tinan)}</span>${tema ? `<em>“${E(tema)}”</em>` : ''}</div>
      <div class="fRule"><span>${W.rule}</span></div>
      <div class="body"><div class="colA">
        <div class="fHero"><div class="fRank"><small>RANK</small><b>${t.rank}</b></div>
          <div class="fTt"><small class="fCap">${W.ttl}</small><h1 style="--fs:${fs}px">${E(ttl)}</h1>${orig ? `<i class="fOrig">${E(orig)}</i>` : ''}</div></div>
        <div class="fMeta"><small class="fCap">${W.sch}</small><b>${E(t.school)}</b>${t.municipality ? `<span>${E(W.mun(t.municipality))}</span>` : ''}</div>
        ${land ? fIciaHtml(d) : ''}
      </div><div class="colB">
        <div class="fSec"><div class="fLbl"><span>${W.stu}</span></div><div class="ppl">${st.length ? st.map((p, i) => `<div class="p" style="--i:${i}"><div class="ph">${p.photo ? `<img src="${p.photo}" alt="">` : `<span>${ini(p.name)}</span>`}</div><b>${E(p.name)}</b>${det(p) ? `<small>${E(det(p))}</small>` : ''}${p.klase ? `<small>${E(W.kl(p.klase))}</small>` : ''}</div>`).join('')
          : `<div class="p wide"><b>${PS.ph[t.id] === 'load' ? W.load : E(W.team(t.school))}</b></div>`}</div></div>
        ${land ? '' : fIciaHtml(d)}
      </div></div>
      <div class="fFt">${E(W.ft(d.tinan))}</div></div>`;
  }
  function fIciaHtml(d) {
    return `<div class="fIcia"><div class="fIc1"><small>ROAD TO</small><b>ICIA 2027</b></div><div class="fIc2"><b>Timor-Leste National Selection</b><span>${E(PL[enPst() ? 'en' : 'tet'].icia(d.tinan))}</span></div></div>`;
  }
  function galPst() {
    clearInterval(PS.t); PS.play = false; PS.i = -1;
    const w = document.getElementById('t10Pst'), d = PS.d;
    w.innerHTML = `<div class="pBar"><h2>🖼️ Poster automátiku Top 10 – LMSM ${E(d.tinan)}<small>Versaun formál 08-12 · dadus to’o ${E(d.asof)} · klik poster ida atu hatudu iha ekrán boot · <b style="color:#f3dd93">Versaun T10-1717</b></small></h2>
      ${S.boot && S.boot.role === 'ADMIN' && !window.LMSM_RO ? '<button id="psShare" style="background:#C9A227;color:#2B3612;border-color:#f3dd93">🔗 Link preview (fahe)</button>' : ''}${langBtn()}<button id="psRe" title="Karrega fali dadus foun (naran, foto, valór)">↻ Atualiza dadus</button><button id="psPlay">▶ Hatudu hotu (10 → 1)</button><button id="psOut" title="Orientasaun ba PDF / imajen / imprime">${PS.outLand ? '▭ Horizontál' : '▯ Vertikál'}</button><button id="psPdfAll">📕 PDF hotu (10)</button><button id="psZip">🖼️ Imajen hotu (ZIP)</button><button id="psPrint">🖨️ Imprime</button><button id="psFs">⛶ Ekrán tomak</button><button id="psX">✕ Taka</button></div>
      <div class="pGal">${ordPst().map(t => `<div class="pThumb" data-pi="${E(t.id)}"><div class="pS-h">${posterHtml(t, false)}</div></div>`).join('')}</div>`;
    w.querySelectorAll('.pThumb').forEach(b => { const fit = () => { const k = b.clientWidth / 1080; b.querySelector('.pS').style.transform = `scale(${k})`; b.querySelector('.pS').classList.add('pS'); }; fit();
      b.querySelector('.pS').style.position = 'absolute'; b.querySelector('.pS').style.transformOrigin = '0 0'; b.onclick = () => goPst(ordPst().findIndex(t => t.id === b.dataset.pi)); });
    w.querySelector('#psX').onclick = closePst; w.querySelector('#psFs').onclick = fsPst; w.querySelector('#psPrint').onclick = printPst; w.querySelector('#psPdfAll').onclick = e => pdfPst(ordPst().slice().reverse(), e.currentTarget, PS.outLand); w.querySelector('#psOut').onclick = e => { PS.outLand = !PS.outLand; e.currentTarget.textContent = PS.outLand ? '▭ Horizontál' : '▯ Vertikál'; }; w.querySelector('#psZip').onclick = e => zipPst(e.currentTarget);
    w.querySelector('#psPlay').onclick = () => { goPst(0); togglePlay(true); };
    const gal = w.querySelector('.pGal'), bar = w.querySelector('.pBar'); if (gal && bar) gal.style.top = bar.offsetHeight + 'px';
    w.querySelector('#psRe').onclick = () => openPst();
    w.querySelector('#psLang').onclick = () => { PS.lang = enPst() ? 'tet' : 'en'; galPst(); };
    const shb = w.querySelector('#psShare'); if (shb) shb.onclick = sharePanel;
  }
  // poster iha espasu entre bar (leten) no númeru (okos) – telefone: bar bele aas liu, la taka poster
  function fitStage(w, p, side) {
    const bar = w.querySelector('.pBar'), dots = w.querySelector('.pDots'), st = w.querySelector('.pStage'), narrow = w.clientWidth < 760;
    const top = bar ? bar.offsetHeight : 0, bot = dots ? dots.offsetHeight + 16 : 0; st.style.top = top + 'px'; st.style.bottom = bot + 'px';
    const W = p.offsetWidth, H = p.offsetHeight, k = Math.min((st.clientHeight - 16) / H, (w.clientWidth - (narrow ? 16 : side)) / W);
    p.style.transform = `scale(${k})`; p.parentNode.style.width = W * k + 'px'; p.parentNode.style.height = H * k + 'px'; p.parentNode.style.marginTop = '0';
  }
  function fitPst() { const w = document.getElementById('t10Pst'), p = w && w.querySelector('.pStage .pS'); if (!p) return; fitStage(w, p, 140); }
  function goPst(i) {
    const L = ordPst(), w = document.getElementById('t10Pst'); if (!w) return; i = (i + L.length) % L.length; PS.i = i; const t = L[i];
    w.innerHTML = `<div class="pBar"><h2>Rank ${t.rank} · ${E(t.title)}<small>${E(t.school)}<span class="pKey"> · ← → troka · P auto · F ekrán tomak · Esc fila</span></small></h2>
      <button id="psPlay" class="${PS.play ? 'on' : ''}">${PS.play ? '⏸ Para' : '▶ Auto'}</button><button id="psOr" title="Troka orientasaun (ekrán / poster)">${isLand() ? '▯ Poster vertikál' : '▭ Ekrán horizontál'}</button>${langBtn()}<button id="psPng">🖼️ Imajen (PNG)</button><button id="psPdf">📕 PDF</button><button aria-label="Ekrán tomak" id="psFs">⛶</button><button id="psG">▦ Galeria</button><button aria-label="Taka" id="psX">✕</button></div>
      <button aria-label="Molok" class="pNav l" id="psL">‹</button><button aria-label="Tuir mai" class="pNav r" id="psR">›</button>
      <div class="pStage"><div style="position:relative">${posterHtml(t, true, isLand())}</div></div>
      <div class="pDots">${L.map((x, j) => `<i class="${j === i ? 'on' : ''}" data-pj="${j}">${x.rank}</i>`).join('')}</div>`;
    const p = w.querySelector('.pStage .pS'); p.style.position = 'absolute'; p.style.left = '0'; p.style.top = '0'; p.style.transformOrigin = '0 0'; fitPst();
    w.querySelector('#psL').onclick = () => goPst(PS.i - 1); w.querySelector('#psR').onclick = () => goPst(PS.i + 1); w.querySelector('#psG').onclick = galPst;
    w.querySelector('#psX').onclick = closePst; w.querySelector('#psFs').onclick = fsPst; w.querySelector('#psPlay').onclick = () => togglePlay(); w.querySelector('#psPng').onclick = () => pngPst(t, isLand()); w.querySelector('#psPdf').onclick = e => pdfPst([t], e.currentTarget, isLand()); w.querySelector('#psOr').onclick = () => { PS.land = !isLand(); goPst(PS.i); }; w.querySelector('#psLang').onclick = () => { PS.lang = enPst() ? 'tet' : 'en'; goPst(PS.i); };
    w.querySelectorAll('[data-pj]').forEach(b => b.onclick = () => goPst(+b.dataset.pj));
    const c = p.querySelector('[data-cnt]'), target = c ? +c.dataset.cnt : 0; let st0 = null;
    if (c) setTimeout(() => { const step = ts => { if (!c.isConnected) return; st0 = st0 || ts; const k = Math.min(1, (ts - st0) / 1500); c.textContent = f1(target * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }, 1900);
  }
  function refreshPst(id) {
    const w = document.getElementById('t10Pst'); if (!w) return;
    if (PS.i >= 0) { if (ordPst()[PS.i].id === id) { const box = w.querySelector('.pStage .pS .ppl'), t = ordPst()[PS.i]; if (box) { const tmp = document.createElement('div'); tmp.innerHTML = posterHtml(t, true, isLand()); const nb = tmp.querySelector('.ppl'), tc = tmp.querySelector('.tch');
      box.innerHTML = nb.innerHTML; box.querySelectorAll('.p').forEach(x => x.style.animationDelay = '0s'); } } return; }
    const th = w.querySelector(`.pThumb[data-pi="${id}"] .pS .ppl`), t = PS.d.top.find(x => x.id === id); if (th && t) { const tmp = document.createElement('div'); tmp.innerHTML = posterHtml(t, false); th.innerHTML = tmp.querySelector('.ppl').innerHTML; }
  }
  window.addEventListener('resize', () => { if (PS.i >= 0) fitPst(); });
  function togglePlay(on) {
    PS.play = on == null ? !PS.play : on; clearInterval(PS.t);
    if (PS.play) PS.t = setInterval(() => { if (!document.getElementById('t10Pst') || PS.i < 0) return clearInterval(PS.t); goPst(PS.i + 1); }, 13000);
    const b = document.getElementById('psPlay'); if (b && PS.i >= 0) { b.classList.toggle('on', PS.play); b.textContent = PS.play ? '⏸ Para' : '▶ Auto'; }
  }
  async function libPst(name, urls) {
    if (window[name]) return window[name];
    for (const u of urls) { try { await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = u; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); }); if (window[name]) return window[name]; } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:878'); } }
    throw new Error('biblioteka la karrega (internet?)');
  }
  const h2c = () => libPst('html2canvas', ['vendor/html2canvas@1.4.1/html2canvas.min.js']);
  async function canvasPst(t, land) {      // poster → canvas (laiha animasaun, kualidade aas)
    await h2c(); PS.a4 = !!land;
    const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:-20000px;top:0'; box.innerHTML = posterHtml(t, false, land); document.body.appendChild(box);
    await Promise.all([...box.querySelectorAll('img')].map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
    try { return await html2canvas(box.firstElementChild, { scale: 2, useCORS: true, backgroundColor: '#fbfaf3', width: land ? 1600 : 1080, height: land ? 1131 : 1527 }); }
    finally { box.remove(); PS.a4 = false; }
  }
  const nmPst = t => `Poster Top 10 LMSM ${PS.d.tinan} - Rank ${t.rank}${enPst() ? ' (English)' : ''}`;
  const dlPst = (href, name) => { const a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); if (href.indexOf('blob:') === 0) URL.revokeObjectURL(href); }, 1500); };
  async function busyPst(btn, fn) { const old = btn.textContent; btn.disabled = true; try { await fn(m => btn.textContent = m); } catch (e) { alert('⚠️ ' + ((e && e.message) || e)); } btn.disabled = false; btn.textContent = old; }
  function pngPst(t, land) {
    return busyPst(document.getElementById('psPng'), async st => { st('Hein…'); const cv = await canvasPst(t, land); dlPst(cv.toDataURL('image/png'), nmPst(t) + '.png'); });
  }
  /** PDF (A4 vertikál, ka horizontál ba poster ekran) – poster ida ka hotu. */
  function pdfPst(list, btn, land) {
    return busyPst(btn, async st => {
      st('Hein…'); await libPst('jspdf', ['vendor/jspdf@2.5.1/jspdf.umd.min.js']);
      const doc = new window.jspdf.jsPDF({ orientation: land ? 'landscape' : 'portrait', unit: 'mm', format: 'a4', compress: true });
      const W = land ? 297 : 210, H = land ? 210 : 297;
      for (let i = 0; i < list.length; i++) {
        st(`PDF ${i + 1}/${list.length}…`); const cv = await canvasPst(list[i], land);
        if (i) doc.addPage('a4', land ? 'landscape' : 'portrait');
        const k = Math.min(W / cv.width, H / cv.height), w = cv.width * k, h = cv.height * k;
        doc.addImage(cv.toDataURL('image/jpeg', 0.93), 'JPEG', (W - w) / 2, (H - h) / 2, w, h);
      }
      doc.save(list.length > 1 ? `Poster Top 10 LMSM ${PS.d.tinan}${enPst() ? ' (English)' : ''}.pdf` : nmPst(list[0]) + '.pdf');
    });
  }
  /** Imajen PNG hotu iha ZIP ida (poster vertikál). */
  function zipPst(btn) {
    return busyPst(btn, async st => {
      st('Hein…'); await libPst('JSZip', ['vendor/jszip@3.10.1/jszip.min.js']);
      const z = new JSZip(), L = PS.d.top.slice().sort((a, b) => a.rank - b.rank);
      for (let i = 0; i < L.length; i++) { st(`Imajen ${i + 1}/${L.length}…`); const cv = await canvasPst(L[i], PS.outLand); z.file(nmPst(L[i]) + '.png', cv.toDataURL('image/png').split(',')[1], { base64: true }); }
      st('ZIP…'); const blob = await z.generateAsync({ type: 'blob' }); dlPst(URL.createObjectURL(blob), `Poster Top 10 LMSM ${PS.d.tinan}${enPst() ? ' (English)' : ''} (imajen).zip`);
    });
  }
  function printPst() {
    let pr = document.getElementById('t10PstPrint'); if (pr) pr.remove();
    pr = document.createElement('div'); pr.id = 't10PstPrint'; const L2 = PS.outLand; PS.a4 = L2; pr.innerHTML = (L2 ? `<style>@page{size:A4 landscape;margin:0}#t10PstPrint .pg{width:297mm;height:209mm;display:flex;align-items:center;justify-content:center;page-break-after:always;overflow:hidden}#t10PstPrint .pS{zoom:.7;box-shadow:none;page-break-after:auto}</style>`
      : `<style>@page{size:A4 portrait;margin:0}#t10PstPrint .pg{page-break-after:always}#t10PstPrint .pS{zoom:.7;box-shadow:none;page-break-after:auto}</style>`) + PS.d.top.slice().sort((a, b) => a.rank - b.rank).map(t => `<div class="pg">${posterHtml(t, false, L2)}</div>`).join(''); PS.a4 = false;
    document.body.appendChild(pr); document.body.classList.add('t10PrintPst');
    const done = () => { document.body.classList.remove('t10PrintPst'); pr.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done); setTimeout(() => window.print(), 400);
  }
  // ───────── 🔗 LINK PREVIEW (Admin fahe · ema seluk haree de'it, ekran tomak) ─────────
  async function sharePanel() {
    const w = document.getElementById('t10Pst'); let p = w.querySelector('#psSP'); if (p) p.remove();
    p = document.createElement('div'); p.id = 'psSP';
    p.style.cssText = 'position:absolute;right:14px;top:62px;z-index:9;width:min(460px,94vw);background:#fff;color:#17201E;border-radius:16px;padding:16px 18px;box-shadow:0 20px 50px rgba(0,0,0,.45);font:14px/1.45 system-ui';
    w.appendChild(p);
    const draw = (sh, msg) => {
      p.innerHTML = `<div style="display:flex;align-items:center;gap:8px"><b style="flex:1;font-size:16px;color:#0b5d55">🔗 Link preview poster Top 10</b><button aria-label="Taka" id="spX" class="btn ghost sm">✕</button></div>
        <p style="margin:6px 0 10px;color:#56645f">Ema ne’ebé iha link bele haree poster iha ekrán tomak (laiha login). Sira <b>la iha butaun download / imprime</b>. Dadus atualiza automátiku.</p>
        ${sh && sh.on ? `<div style="background:#e3f4e8;border-radius:10px;padding:10px;margin-bottom:10px"><b style="color:#1F7A3D">🟢 Link LOKE</b>${sh.exp ? ' · remata ' + E(sh.exp) : ' · to’o Ita taka'}${sh.photos ? '' : ' · laiha foto kanorin'}${sh.naranKompletu ? ' · naran kompletu' : ' · naran badak'}
            <input id="spL" readonly value="${E(sh.link)}" style="width:100%;margin-top:8px;font-size:12.5px;padding:7px;border:1px solid #cfd8d4;border-radius:8px">
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn sm" id="spC">📋 Kopia link</button><a class="btn ghost sm" href="${E(sh.link)}" target="_blank" rel="noopener">👁 Loke</a>
            <button class="btn ghost sm" id="spOff" style="color:#b23b3b;border-color:#b23b3b">⛔ Taka link</button></div></div>`
          : `<div style="background:#f4f1e6;border-radius:10px;padding:10px;margin-bottom:10px"><b>⚪ Link TAKA</b> – ema la bele haree.</div>`}
        <div style="display:grid;gap:8px"><label>Tempu link loke <select id="spH" style="width:100%;margin-top:4px"><option value="2">oras 2</option><option value="6">oras 6</option><option value="24" selected>oras 24</option><option value="72">loron 3</option><option value="0">To’o Admin taka</option></select></label>
          <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="spF" ${sh && sh.photos === true ? 'checked' : ''}> Hatudu foto kanorin iha link (de'it se inan-aman autoriza foto)</label>
          <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="spN" ${sh && sh.naranKompletu === true ? 'checked' : ''}> Hatudu naran kompletu kanorin (default: "Maria S.")</label>
          <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" id="spOn">${sh && sh.on ? '🔄 Atualiza tempu / foto' : '🔗 Loke link'}</button>${sh && sh.link ? '<button class="btn ghost sm" id="spNew" title="Link tuan sei la funsiona tan">🔑 Link foun</button>' : ''}</div></div>
        <p style="margin:10px 0 0;font-size:12px;color:#8a7228">⚠️ Aplikasaun web la bele hapara 100% screenshot ka vídeo husi telemóvel/kámera. Link ne’e subar butaun download, bloke imprime / klik-loos, no hatudu marka-bee “PREVIEW” ho data/oras iha poster.</p>
        <p id="spM" style="margin:6px 0 0;font-size:13px">${msg || ''}</p>`;
      p.querySelector('#spX').onclick = () => p.remove();
      const act = async (a, o) => { const m = p.querySelector('#spM'); m.textContent = 'Hein…'; try { const r = await api('t10Share', a, o); if (A.d) A.d.share = r; draw(r, a === 'off' ? '⛔ Link taka ona.' : '✅ Grava ona.'); } catch (e) { m.style.color = '#b23b3b'; m.textContent = '⚠️ ' + ((e && e.message) || e); } };
      const opt = nk => ({ hours: +p.querySelector('#spH').value, photos: p.querySelector('#spF').checked, naranKompletu: p.querySelector('#spN').checked, newKey: !!nk });
      p.querySelector('#spOn').onclick = () => act('on', opt());
      const nb = p.querySelector('#spNew'); if (nb) nb.onclick = () => { if (confirm('Kria link foun? Link tuan sei la funsiona tan.')) act('on', opt(true)); };
      const off = p.querySelector('#spOff'); if (off) off.onclick = () => act('off');
      const cp = p.querySelector('#spC'); if (cp) cp.onclick = async () => { const i = p.querySelector('#spL'); i.select(); try { await navigator.clipboard.writeText(i.value); } catch (e) { document.execCommand('copy'); } p.querySelector('#spM').textContent = '✅ Link kopia ona – fahe liuhusi WhatsApp / email.'; };
    };
    draw(A.d && A.d.share);
  }
  // ── Ekran haree de'it (ema ho link ?t10view=…) ──
  const VW = { key: '', i: 0, t: null, r: null, play: true };
  async function openView(key) {
    VW.key = key; PS.ph = {};
    let w = document.getElementById('t10View'); if (!w) { w = document.createElement('div'); w.id = 't10View'; w.className = 't10Pst2'; document.body.appendChild(w); }
    w.innerHTML = `<div class="pStage"><div class="spin"></div></div>`; document.body.style.overflow = 'hidden';
    viewGuard();
    try { PS.d = await call('t10ViewData', key); } catch (e) { return viewOff(e); }
    if (!PS.d.top.length) { w.innerHTML = '<div class="pStage"><p style="font-size:20px">🏆 Rezultadu Top 10 seidauk iha.</p></div>'; return; }
    PS.d.top.forEach(t => { PS.ph[t.id] = 'load'; call('t10ViewStudents', key, t.id).then(r => { PS.ph[t.id] = r && r.found ? r.students : []; if (ordPst()[VW.i] && ordPst()[VW.i].id === t.id) goView(VW.i, true); }).catch(() => { PS.ph[t.id] = []; }); });
    goView(0); viewPlay(true);
    clearInterval(VW.r); VW.r = setInterval(async () => { try { const d = await call('t10ViewData', VW.key); const cur = ordPst()[VW.i]; PS.d = d; if (cur && !d.top.some(x => x.id === cur.id)) goView(0); } catch (e) { viewOff(e); } }, 60000);
  }
  function viewOff(e) {
    clearInterval(VW.t); clearInterval(VW.r); const w = document.getElementById('t10View'); if (!w) return;
    const off = /T10_VIEW_OFF/.test(String((e && e.message) || e));
    w.innerHTML = `<div class="pStage"><div style="text-align:center;max-width:560px;padding:20px"><div style="font-size:60px">🔒</div><h2 style="color:#f3dd93">${off ? 'Link preview la loke ka remata ona' : 'La konsege karrega'}</h2><p>${off ? 'Husu link foun ba Komisaun Organizadora LMSM.' : E((e && e.message) || e)}</p></div></div>`;
  }
  function goView(i, keepAnim) {
    const L = ordPst(), w = document.getElementById('t10View'); if (!w || !L.length) return; i = (i + L.length) % L.length; VW.i = i; const t = L[i];
    const land = window.innerWidth > window.innerHeight * 1.1, now = new Date(), stamp = 'PREVIEW · LMSM ' + E(PS.d.tinan) + ' · ' + now.toLocaleDateString('pt') + ' ' + now.toTimeString().slice(0, 5);
    w.innerHTML = `<div class="pBar"><h2>🏆 Top 10 LMSM ${E(PS.d.tinan)} · Rank ${t.rank}<small>Preview – haree de'it<span class="pKey"> · ← → troka</span></small></h2>
        <button id="vwP" class="${VW.play ? 'on' : ''}">${VW.play ? '⏸ Para' : '▶ Auto'}</button><button aria-label="Ekrán tomak" id="vwF">⛶</button></div>
      <button aria-label="Molok" class="pNav l" id="vwL">‹</button><button aria-label="Tuir mai" class="pNav r" id="vwR">›</button>
      <div class="pStage"><div style="position:relative">${posterHtml(t, !keepAnim, land)}<div class="vwWm">${Array.from({ length: 24 }, () => `<span>${stamp}</span>`).join('')}</div></div></div>
      <div class="pDots">${L.map((x, j) => `<i class="${j === i ? 'on' : ''}" data-vj="${j}">${x.rank}</i>`).join('')}</div>`;
    const p = w.querySelector('.pStage .pS'); p.style.position = 'absolute'; p.style.left = '0'; p.style.top = '0'; p.style.transformOrigin = '0 0';
    const fit = () => fitStage(w, p, 40);
    fit(); VW.fit = fit;
    w.querySelectorAll('img').forEach(im => { im.draggable = false; });
    w.querySelector('#vwL').onclick = () => goView(VW.i - 1); w.querySelector('#vwR').onclick = () => goView(VW.i + 1);
    w.querySelector('#vwP').onclick = () => viewPlay(); w.querySelector('#vwF').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : w.requestFullscreen(); } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:987'); } };
    w.querySelectorAll('[data-vj]').forEach(b => b.onclick = () => goView(+b.dataset.vj));
    const c = p.querySelector('[data-cnt]'); if (c && !keepAnim) { const target = +c.dataset.cnt; let st0 = null; setTimeout(() => { const step = ts => { if (!c.isConnected) return; st0 = st0 || ts; const k = Math.min(1, (ts - st0) / 1500); c.textContent = f1(target * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }, 1900); }
    else if (c) c.textContent = f1(+c.dataset.cnt);
  }
  function viewPlay(on) { VW.play = on == null ? !VW.play : on; clearInterval(VW.t); if (VW.play) VW.t = setInterval(() => goView(VW.i + 1), 13000); const b = document.getElementById('vwP'); if (b) { b.classList.toggle('on', VW.play); b.textContent = VW.play ? '⏸ Para' : '▶ Auto'; } }
  function viewGuard() {
    if (VW.guard) return; VW.guard = 1;
    const w = () => document.getElementById('t10View');
    ['contextmenu', 'dragstart', 'selectstart', 'copy', 'cut'].forEach(ev => document.addEventListener(ev, e => { if (w()) e.preventDefault(); }, true));
    document.addEventListener('keydown', e => {
      if (!w()) return; const k = (e.key || '').toLowerCase();
      if (k === 'arrowright' || k === ' ') { e.preventDefault(); goView(VW.i + 1); return; } if (k === 'arrowleft') { e.preventDefault(); goView(VW.i - 1); return; }
      if (k === 'printscreen' || ((e.ctrlKey || e.metaKey) && /^[spcu]$/.test(k)) || ((e.ctrlKey || e.metaKey) && e.shiftKey) || k === 'f12') {
        e.preventDefault(); w().classList.add('vwHide'); try { navigator.clipboard.writeText('').catch(e => { self.lmsmErr && lmsmErr(e, 'top10:999'); }); } catch (x) { self.lmsmErr && lmsmErr(x, 'top10:1002'); } setTimeout(() => { const v = w(); if (v) v.classList.remove('vwHide'); }, 1500);
      }
    }, true);
    document.addEventListener('keyup', e => { if (w() && (e.key || '').toLowerCase() === 'printscreen') { try { navigator.clipboard.writeText('').catch(e => { self.lmsmErr && lmsmErr(e, 'top10:1002'); }); } catch (x) { self.lmsmErr && lmsmErr(x, 'top10:1005'); } } }, true);
    const hide = on => { const v = w(); if (v) v.classList.toggle('vwHide', on); };
    document.addEventListener('visibilitychange', () => hide(document.hidden));
    window.addEventListener('blur', () => hide(true)); window.addEventListener('focus', () => hide(false));
    window.addEventListener('resize', () => { if (w() && VW.fit) goView(VW.i, true); });
    window.addEventListener('beforeprint', () => hide(true)); window.addEventListener('afterprint', () => hide(false));
  }
  function printTop(d) {
    const r = d.rank, top = r.rows.filter(x => x.top), lg = (S.boot && S.boot.logos) || [], tin = ((S.boot && S.boot.cfg) || {}).tinan || '2026';
    const w = window.open('', '_blank'); if (!w) { alert('Browser bloke janela foun (pop-up). Permite pop-up.'); return; }
    w.document.write(`<html><head><meta charset="utf-8"><title>Top 10 LMSM ${E(tin)}</title><style>body{font-family:Arial,sans-serif;font-size:11pt;color:#111;margin:24px}
      table{width:100%;border-collapse:collapse;margin-top:12px}th,td{border:1px solid #777;padding:6px;text-align:left;vertical-align:top}th{background:#e3f1ee}
      .h{display:flex;align-items:center;gap:12px;border-bottom:2px solid #0b5d55;padding-bottom:8px}.h img{height:70px}.h div{flex:1;text-align:center}
      .sig{display:flex;justify-content:space-between;margin-top:50px;text-align:center}.sig div{width:45%}</style></head><body>
      <div class="h">${lg[0] ? `<img alt="" src="${lg[0]}">` : ''}<div><b style="font-size:13pt">KOMISAUN NASIONÁL TIMOR-LESTE BA UNESCO</b><br>Komemorasaun Loron Mundiál Siénsia no Matemátika (LMSM) ${E(tin)}<br>
      <b style="font-size:14pt;color:#0b5d55">REZULTADU SELESAUN TOP ${d.top}</b></div>${lg[1] ? `<img alt="" src="${lg[1]}">` : ''}</div>
      <p>Rezultadu selesaun husi tópiku PASA ${r.total}, valór husi selesionadór ${r.nsel} (eskala 1–5, kritériu ${d.crit.length}, valór média 0–100). Dadus to'o ${E(d.asof)}.</p>
      <table><tr><th>Rank</th><th>Títulu ka Tópiku Atividade</th><th>Naran Eskola</th><th>Nivel Eskola</th><th>Dixiplina</th><th>Valór</th></tr>
      ${top.map(x => `<tr><td style="text-align:center"><b>${x.rank}</b></td><td>${E(x.title)}</td><td>${E(x.school)}</td><td>${E(x.levelLabel)}</td><td>${E(x.discipline)}</td><td style="text-align:center"><b>${f1(x.avg)}</b></td></tr>`).join('')}</table>
      <p style="margin-top:16px"><b>Selesionadór:</b> ${d.selectors.filter(s => s.active).map(s => E(s.name)).join('; ')}</p>
      <div class="sig"><div>Lospalos, ____ / ____ / ${E(tin)}<br><br><br><br>______________________________<br>Koordenadór Komisaun Organizadora</div>
      <div><br><br><br><br>______________________________<br>Sekretáriu Ezekutivu</div></div></body></html>`);
    w.document.close(); setTimeout(() => { try { w.print(); } catch (e) { self.lmsmErr && lmsmErr(e, 'top10:1028'); } }, 600);
  }

  const ls = document.getElementById('langSel');
  if (ls) ls.addEventListener('change', () => { if (S.view === 't10' && A.d) setTimeout(drawAdmin, 0); const b = document.getElementById('t10LoginBtn'); if (b) b.textContent = L3(TX.btn); });
  function run() { try { addLoginBtn(); addTabBtn(); } catch (e) { console.warn('LMSM top10', e); } }
  const app = document.getElementById('app');
  if (app) new MutationObserver(run).observe(app, { childList: true });
  run();
})();
