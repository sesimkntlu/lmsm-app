/* LMSM – Sentru Dadus: dashboard, dadus (aumenta / hadia / preview / importa / esporta / Drive), relatóriu, infografiku, lixu. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^https:\/\//i.test(String(u || '')) ? String(u) : '';
  const fmt = n => (Number(n) || 0).toLocaleString('pt-PT');
  const S = { token: '', role: '', email: '', skema: null, lixuLoron: 14, rows: [], col: 'Edisaun', dash: null, charts: {} };
  // Tema LMSM = tema Loron Mundiál Siénsia ba Pás no Dezenvolvimentu (UNESCO) iha tinan ne'e.
  const TEMA_UNESCO = {
    2014: 'Quality Science Education: Ensuring a Sustainable Future for All', 2015: 'Science for a Sustainable Future',
    2016: 'Celebrating Science Centres and Science Museums', 2017: 'Science for Global Understanding', 2018: 'Science, a Human Right',
    2019: 'Open Science, Leaving No One Behind', 2020: 'Science for and with Society', 2021: 'Building Climate-Ready Communities',
    2022: 'Basic Sciences for Sustainable Development', 2023: 'Building Trust in Science',
    2024: 'Why Science Matters: Engaging Minds and Empowering Futures', 2025: 'Trust, Transformation, and Tomorrow: The Science We Need for 2050',
    2026: 'Common Ground through Science Diplomacy'
  };
  const PALETTE = ['#0b5d55', '#808000', '#c99a2e', '#0a5ea8', '#b3261e', '#6b4fa0', '#2f8f6b', '#d07a2a', '#5a6b67', '#9c3d6e'];

  // ───────── ajuda ─────────
  function toast(m, err) { const d = document.createElement('div'); d.textContent = m; if (err) d.className = 'e'; $('#toast').appendChild(d); setTimeout(() => d.remove(), err ? 7000 : 3500); }
  async function api(fn, ...args) {
    try { return await window.LMSM_API.call(fn, [S.token].concat(args)); }
    catch (e) { const m = String((e && e.message) || e); if (m.indexOf('SESAUN_REMATA') > -1) { logout(); throw new Error('Sesaun remata. Tama fali.'); } throw e; }
  }
  async function busy(btn, fn) { if (btn) btn.disabled = true; try { return await fn(); } catch (e) { toast(e.message || String(e), true); } finally { if (btn) btn.disabled = false; } }
  const isAdmin = () => S.role === 'ADMIN';
  function download(name, text, mime) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
  function fillYears(sel, years, withAll) {
    const cur = sel.value; sel.innerHTML = (withAll ? '<option value="">Hotu</option>' : '') + years.slice().reverse().map(y => '<option>' + esc(y) + '</option>').join('');
    if (cur && years.map(String).indexOf(cur) > -1) sel.value = cur;
  }

  // verifika: "tipu:kampu:mensajen ¦ ..." (prienxe = presiza hakerek; konfirma = presiza konfirma)
  function ver(r) {
    return String((r && r.verifika) || '').split(' ¦ ').map(x => x.trim()).filter(String).map(x => {
      const a = x.indexOf(':'), b = x.indexOf(':', a + 1); return { tipu: x.slice(0, a), k: x.slice(a + 1, b), msg: x.slice(b + 1) };
    }).filter(x => x.tipu && x.k);
  }

  // ───────── login ─────────
  async function login() {
    const email = $('#lEmail').value.trim(), code = $('#lCode').value.trim();
    $('#lMsg').textContent = '';
    await busy($('#lBtn'), async () => {
      try {
        await loginOk(await window.LMSM_API.call('login', [email, code]));
      } catch (e) {
        const m = String(e.message || e);
        $('#lMsg').textContent = m.indexOf('BAD_CODE') > -1 ? 'Kódigu sala. Tentativa hela: ' + m.split(':')[1] :
          m.indexOf('LOCKED') > -1 ? 'Kódigu blokeia. Kontaktu Admin.' : m.indexOf('NOT_REGISTERED') > -1 ? 'Email la rejistu.' : m;
      }
    });
  }
  async function loginOk(r) {
    if (!r || !r.boot || ['ADMIN', 'OC'].indexOf(r.boot.role) < 0) { $('#lMsg').textContent = 'Sentru Dadus ba Admin no KO de\'it.'; return; }
    S.token = r.token; S.role = r.boot.role; S.email = r.boot.email;
    try { sessionStorage.setItem('lmsmDadus', JSON.stringify({ t: S.token, r: S.role, e: S.email })); } catch (e) { }
    await start();
  }
  function logout() {
    if (S.token) window.LMSM_API.call('logoutSession', [S.token]).catch(() => { });
    S.token = ''; S.raw = null; try { sessionStorage.removeItem('lmsmDadus'); sessionStorage.removeItem(SNAP); } catch (e) { }
    $('#nav').hidden = true; $('#sai').hidden = true; $('#who').textContent = ''; show('login');
  }
  // ───────── kópia lokál (velosidade) ─────────
  // Dadus ikus rai iha sessionStorage (tab ne'e de'it; lakon bainhira taka tab ka sai). Pájina hatudu kópia ne'e kedas,
  // depois atualiza husi servidór iha kotuk. Telefone / email kanorin la mai website, entaun la rai iha ne'e.
  const SNAP = 'lmsmDadusSnap';
  function snapGet() { try { const s = JSON.parse(sessionStorage.getItem(SNAP) || 'null'); return s && s.e === S.email ? s : null; } catch (e) { return null; } }
  function snapPut(k, v) {
    try { const s = snapGet() || { e: S.email }; s[k] = v; sessionStorage.setItem(SNAP, JSON.stringify(s)); }
    catch (e) { try { sessionStorage.removeItem(SNAP); } catch (e2) { } }   // boot liu ba browser: la rai
  }
  function useSkema(sk) {
    S.skema = sk.skema; S.lixuLoron = sk.lixuLoron;
    const cur = $('#kCol').value;
    $('#kCol').innerHTML = Object.keys(S.skema).map(k => '<option value="' + esc(k) + '">' + esc(S.skema[k].label) + '</option>').join('');
    if (cur && S.skema[cur]) $('#kCol').value = cur;
  }
  // Iha laran aplikasaun (Studio): menu aplikasaun hili ekran liu husi #hash
  const EMB = /[?&]emb=1/.test(location.search) && window.parent !== window;
  if (EMB) document.documentElement.classList.add('emb');
  function firstView() {
    const v = decodeURIComponent(location.hash.slice(1)), b = v && document.querySelector('#nav [data-v="' + v.replace(/[^\w-]/g, '') + '"]');
    return b && !b.hidden ? v : 'dash';
  }
  window.addEventListener('hashchange', () => { if (S.token && S.skema) show(firstView()); });
  async function start() {
    $('#nav').hidden = false; $('#sai').hidden = false;
    $('#who').textContent = S.email + ' · ' + (isAdmin() ? 'Admin' : 'KO (haree de\'it)');
    $$('[data-admin]').forEach(b => { b.hidden = !isAdmin(); });
    const snap = snapGet();
    if (snap && snap.sk) {          // hatudu kedas ho kópia lokál; skema atualiza iha kotuk
      useSkema(snap.sk); show(firstView());
      api('dadusSkema').then(sk => { useSkema(sk); snapPut('sk', sk); }).catch(() => { });
      return;
    }
    const sk = await api('dadusSkema'); useSkema(sk); snapPut('sk', sk);
    show(firstView());
  }
  function show(v) {
    $$('main > section').forEach(s => { s.hidden = s.id !== 'v-' + v; });
    $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    if (v === 'dadus' && S.skema) { if (S.rows && S.rowsKey === ($('#kCol').value || S.col) + '|' + $('#kTinan').value) renderDadus(); else loadDadus(); }
    if (v === 'lixu') loadLixu();
    if (v === 'dash' && S.skema) busy(null, () => loadDashView(false));
    if ((v === 'rel' || v === 'info') && !S.dash) loadDash();
    if (window.LMSM_D && window.LMSM_D.onShow) window.LMSM_D.onShow(v);
  }

  // ───────── dashboard (filtru liga malu: tinan + klik iha gráfiku) ─────────
  const nk = v => String(v == null ? '' : v).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const dixN = v => /fizik|fisic/.test(nk(v)) ? 'Fízika' : (v || '–');
  const isPasa = r => ['PASA', 'TOP 10', "MANÁN-NA'IN"].indexOf(String(r || '')) > -1;
  /** PASA = Manán Na'in (valór rai: PASA; hatudu: "PASA (Manán Na'in)"). */
  const dShort = v => { const d = new Date(v); if (!v || isNaN(d)) return v || ''; const z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); };
  const rzL = v => (v === 'PASA' || /^MAN/i.test(String(v || ''))) ? "PASA (Manán Na'in)" : v;
  /** Kategoria dashboard: La avalia · La pasa · PASA (la inklui TOP 10) · TOP 10 (haree analiza.js). */
  const rzC = p => window.LMSM_A ? window.LMSM_A.rzK(p) : rzL(p.rezultadu || '–');
  const FLBL = { tinan: 'Tinan', rezultadu: 'Rezultadu', dixiplina: 'Dixiplina', munisipiu: 'Munisípiu', kategoria: 'Kategoria', seksu: 'Seksu', nivel: 'Nivel' };
  S.f = {}; S.raw = null; S.sort = {};
  const anosDadus = d => (d.istoria || []).filter(r => r.projetu || r.partisipante).map(r => r.tinan);
  function fillSelects(d) {
    const ys = anosDadus(d).length ? anosDadus(d) : d.tinanHotu;
    ['#rTinan', '#iTinan', '#jTinan'].forEach(s => { if ($(s)) fillYears($(s), ys, false); });
    fillYears($('#kTinan'), d.tinanHotu, true);
    const cur = S.f.tinan || ''; $('#dTinan').innerHTML = '<option value="">Tinan hotu</option>' + ys.slice().reverse().map(y => '<option>' + esc(y) + '</option>').join(''); $('#dTinan').value = cur;
  }
  async function loadDash(tinan) {   // relatóriu / infografiku / jera uza dadus tinan ida
    const d = await api('dadusDashboard', tinan ? { tinan } : {}); S.dash = d;
    d.istoria.forEach(r => { if (!r.tema) r.tema = TEMA_UNESCO[r.tinan] || ''; });
    if (!tinan) S.dashAll = d;
    fillSelects(S.dashAll || d);
    return d;
  }
  function useDash(all, raw) {
    all.istoria.forEach(r => { if (!r.tema) r.tema = TEMA_UNESCO[r.tinan] || ''; });
    S.dashAll = all; S.raw = raw;
    if (!S.dash) S.dash = all;
    if (S.f.tinan === undefined) S.f.tinan = String(all.tinan || '');
    fillSelects(all);
  }
  async function loadDashView(force) {
    const fresh = force || !S.raw;
    if (!S.raw && !force) {          // kópia lokál → hatudu kedas, depois atualiza
      const s = snapGet();
      if (s && s.dash) { useDash(s.dash.all, s.dash.raw); renderDash(); dashNota(true); }
    }
    if (fresh) {
      try {
        const [all, P, A] = await Promise.all([api('dadusDashboard', {}), api('dadusLista', 'Projetu', {}), api('dadusLista', 'Partisipante', {})]);
        useDash(all, { P: P.rows, A: A.rows }); snapPut('dash', { all, raw: S.raw });
      } finally { dashNota(false); }
    }
    renderDash();
  }
  /** Avizu kiik "atualiza hela…" bainhira dashboard hatudu kópia lokál. */
  function dashNota(on) {
    let n = $('#dNota');
    if (!n && on) {
      n = document.createElement('div'); n.id = 'dNota'; n.setAttribute('role', 'status'); n.className = 'muted'; n.style.cssText = 'font-size:14px;margin:4px 0';
      const v = $('#v-dash'); if (v) v.insertBefore(n, v.firstChild);
    }
    if (n) { n.textContent = on ? '⟳ Hatudu dadus ikus · atualiza hela husi servidór…' : ''; n.hidden = !on; }
  }
  function pick(k, v) { setTimeout(() => pick_(k, v), 0); }   // keta destroi gráfiku durante ninia eventu
  function pick_(k, v) { if (v == null || v === '') return; S.f[k] = String(S.f[k]) === String(v) ? '' : String(v); if (k === 'tinan') $('#dTinan').value = S.f.tinan; renderDash(); }
  function dashData() {
    const f = S.f, P0 = S.raw.P, A0 = S.raw.A, has = k => f[k] !== undefined && f[k] !== '';
    const mP = (p, skipT) => (skipT || !has('tinan') || String(p.tinan) === f.tinan) && (!has('rezultadu') || rzC(p) === f.rezultadu) &&
      (!has('dixiplina') || dixN(p.dixiplina) === f.dixiplina) && (!has('munisipiu') || (p.munisipiu || '–') === f.munisipiu) && (!has('nivel') || (p.nivel || '–') === f.nivel);
    const mA = (a, skipT) => (skipT || !has('tinan') || String(a.tinan) === f.tinan) && (!has('kategoria') || (a.kategoria || '–') === f.kategoria) &&
      (!has('seksu') || (a.seksu || '–') === f.seksu) && (!has('munisipiu') || (a.munisipiu || '–') === f.munisipiu) && (!has('nivel') || (a.nivel || '–') === f.nivel);
    const ttl = a => String(a.projetu || '').split(';').map(t => a.tinan + '|' + nk(t)).filter(x => !/\|$/.test(x));
    function run(skipT) {
      let P = P0.filter(p => mP(p, skipT)), A = A0.filter(a => mA(a, skipT));
      if (has('rezultadu') || has('dixiplina')) { const ks = new Set(P.map(p => p.tinan + '|' + nk(p.titulu))); A = A.filter(a => ttl(a).some(t => ks.has(t))); }
      if (has('kategoria') || has('seksu')) { const ks = new Set([].concat(...A.map(ttl))); P = P.filter(p => ks.has(p.tinan + '|' + nk(p.titulu))); }
      return { P, A };
    }
    return Object.assign(run(false), { hist: run(true) });
  }
  const cnt = (rows, fn) => rows.reduce((m, r) => { const k = fn(r); m[k] = (m[k] || 0) + 1; return m; }, {});
  function renderDash() {
    if (!S.raw) return;
    const d = S.dashAll, f = S.f, { P, A, hist } = dashData(), yr = f.tinan, lab = yr ? ' ' + yr : ' (tinan hotu)';
    const kan = A.filter(a => a.kategoria === 'Kanorin');
    const anos = Array.from(new Set(P.map(p => p.tinan).concat(A.map(a => a.tinan)).map(String))).sort();
    const suk = (d.suksesu || []).filter(s => !yr || String(s.tinan) === yr).length;
    const AN = window.LMSM_A, en = $('#dLang').value === 'en', Tt = (t, e) => en ? e : t;
    const nEv = AN ? P.filter(AN.isEval).length : 0;
    const jur = d.avaliasaun && String(d.tinan) === yr ? Tt(' Formuláriu júri remata: ' + d.avaliasaun.avalia + ' / ' + d.avaliasaun.topiku + '.', ' Jury forms completed: ' + d.avaliasaun.avalia + ' / ' + d.avaliasaun.topiku + '.') : '';
    // [label, valór, definisaun]
    const kpi = [];
    if (!yr) kpi.push(['Edisaun ho dadus', anos.length, Tt("Tinan LMSM ne'ebé iha dadus projetu ka partisipante iha Sentru Dadus, tuir filtru agora.", 'LMSM years that have project or participant data in the Data Centre, for the current filter.')]);
    kpi.push(['Projetu' + lab, P.length, Tt("Projetu hotu ne'ebé rejistu.", 'All registered projects.')],
      ['Projetu avalia husi júri' + lab, fmt(nEv) + ' / ' + fmt(P.length), Tt("Projetu ne'ebé júri avalia (PASA, TOP 10 ka La pasa) kompara ho projetu rejistu hotu. Projetu 'La avalia' la tama avaliasaun (ex. la kualifika).", "Projects evaluated by the jury (PASA, TOP 10 or Did not pass) out of all registered projects. 'Not evaluated' projects did not enter the evaluation (e.g. did not qualify).") + jur],
      ['Projetu pasa (PASA + TOP 10)' + lab, P.filter(p => isPasa(p.rezultadu)).length, Tt('Projetu pasa hotu: PASA (Manán Na\'in) no TOP 10.', 'All passed projects: PASA (winners) and TOP 10.')],
      ['Partisipante' + lab, A.length, Tt('Ema hotu iha lista partisipante: kanorin, manorin, júri, KO, konvidadu, voluntáriu no seluk.', 'Everyone on the participant list: students, teachers, jury, OC, guests, volunteers and others.')],
      ['Kanorin' + lab, kan.length, Tt('Partisipante ho kategoria Kanorin.', 'Participants in the Students category.')],
      ['Eskola no universidade' + lab, new Set(P.map(p => nk(p.eskola)).filter(String)).size, Tt("Instituisaun (eskola ka universidade) ne'ebé haruka projetu. Kada instituisaun konta dala ida, maski haruka projetu barak.", 'Institutions (schools or universities) that submitted projects. Each institution is counted once, even if it submitted several projects.')],
      ['Munisípiu' + lab, new Set(P.map(p => p.munisipiu).filter(Boolean)).size, Tt("Munisípiu ne'ebé projetu mai husi.", 'Municipalities the projects came from.')],
      ['Suksesu internasionál' + lab, suk, Tt("Rekord iha lista Suksesu internasionál (Dadus ▸ Suksesu): partisipasaun LMSM nian iha kompetisaun ka konferénsia internasionál, ho prémiu ka la ho prémiu.", 'Records in the International achievements list (Data ▸ Suksesu): LMSM participation in an international competition or conference, with or without an award.')]);
    const nv = d.verifika ? (d.verifika.Projetu || 0) + (d.verifika.Partisipante || 0) : 0;
    const ICO = [['Edisaun', '🗓️'], ['avalia', '⚖️'], ['PASA', '🏅'], ['Projetu', '🔬'], ['Kanorin', '🎓'], ['Partisipante', '👥'], ['Eskola', '🏫'], ['Munisípiu', '📍'], ['Suksesu', '🌏'], ['Tópiku', '⚖️']];
    const ico = l => (ICO.find(x => l.indexOf(x[0]) > -1) || ['', '📊'])[1];
    $('#dKpi').innerHTML = kpi.map(k => '<div class="kpi" title="' + esc(k[2] || '') + '"><i>' + ico(k[0]) + '</i><b>' + esc(typeof k[1] === 'number' ? fmt(k[1]) : k[1]) + '</b><span>' + esc(k[0]) + (k[2] ? ' <small class="kdef" aria-hidden="true">ⓘ</small>' : '') + '</span></div>').join('') +
      (nv ? '<div class="kpi warn" id="kpiVer" title="Klik atu prienxe"><b>⚠ ' + fmt(nv) + '</b><span>Grava atu prienxe / konfirma (Projetu ' + fmt(d.verifika.Projetu || 0) + ' · Partisipante ' + fmt(d.verifika.Partisipante || 0) + ')</span></div>' : '');
    const RZd = AN ? [[AN.RZ.no, Tt("Projetu rejistu ne'ebé la tama avaliasaun júri (ex. la kualifika ka rejistu de'it).", 'Registered projects that did not enter the jury evaluation (e.g. did not qualify or registration only).')],
      [AN.RZ.ev, Tt("Projetu ne'ebé júri avalia no la pasa.", 'Projects evaluated by the jury that did not pass.')], [AN.RZ.pa, Tt("Projetu pasa (Manán Na'in) ne'ebé la tama TOP 10.", 'Passed projects (winners) not in the TOP 10.')],
      [AN.RZ.t10, Tt('Projetu pasa ho pontu aas liu. PASA + TOP 10 = projetu pasa hotu.', 'Passed projects with the highest scores. PASA + TOP 10 = all passed projects.')]] : [];
    if ($('#dDef')) $('#dDef').innerHTML = '<summary>' + esc(Tt('ℹ️ Definisaun indikadór no rezultadu', 'ℹ️ Indicator and result definitions')) + '</summary><dl>' +
      kpi.concat(RZd).map(k => '<dt>' + esc(k[0].replace(lab, '')) + '</dt><dd>' + esc(k[2] || k[1]) + '</dd>').join('') + '</dl>';
    const kv = $('#kpiVer'); if (kv) kv.onclick = () => { $('#kCol').value = d.verifika.Projetu ? 'Projetu' : 'Partisipante'; $('#kTinan').value = ''; $('#kVer').checked = true; show('dadus'); };
    // filtru ativu
    const act = Object.keys(f).filter(k => f[k]);
    $('#dChips').innerHTML = act.length ? '<span class="muted">Filtru:</span> ' + act.map(k => '<button class="chip" data-k="' + k + '">' + esc(FLBL[k] || k) + ': <b>' + esc(f[k]) + '</b> ✖</button>').join('') +
      (act.length > 1 ? ' <button class="chip clr" data-k="*">Hamoos hotu</button>' : '') : '<span class="muted">💡 Klik iha gráfiku (bar / pedasu) atu filtra – dashboard tomak sei muda tuir.</span>';
    $$('#dChips .chip').forEach(b => b.onclick = () => { if (b.dataset.k === '*') S.f = { tinan: '' }; else S.f[b.dataset.k] = ''; $('#dTinan').value = S.f.tinan || ''; renderDash(); });
    // gráfiku
    const ys = Array.from(new Set(hist.P.map(p => String(p.tinan)).concat(hist.A.map(a => String(a.tinan))))).sort();
    const cp = cnt(hist.P, r => String(r.tinan)), ca = cnt(hist.A, r => String(r.tinan)), dim = (c, y) => !yr || y === yr ? c : c + '55';
    // tinan hotu husi primeiru to'o ikus – tinan laiha dadus hatudu mamuk (la subar)
    const yF = []; if (ys.length) for (let y = +ys[0]; y <= +ys[ys.length - 1]; y++) yF.push(String(y));
    const okY = y => !!(cp[y] || ca[y]), NOD = en ? 'no data' : 'laiha dadus';
    const pickY = y => { if (okY(String(y))) pick('tinan', String(y)); };
    const rzE = () => { const c = cnt(P, rzC); return (AN ? AN.RZ_ORD.filter(k => c[k]) : Object.keys(c)).map(k => [k, c[k]]); }, rzCor = k => (AN && AN.RZ_COR[k]) || PALETTE[0];
    const SXK = ['Kanorin', 'Manorin'], SXC = { Feto: PALETTE[9], Mane: PALETTE[3] };
    const sxS = ['Feto', 'Mane'].map(s => ({ name: s, values: SXK.map(k => A.filter(a => a.kategoria === k && a.seksu === s).length), color: SXC[s] }));
    const dixE = sorted(cnt(P, r => dixN(r.dixiplina))).slice(0, 15);
    if (use3d()) {
      const T = window.LMSM_3D;
      T.cols(box3('cIst'), yF.map(y => okY(y) ? y : y + '\n(' + NOD + ')'), [{ name: 'Projetu', values: yF.map(y => cp[y] || 0), color: PALETTE[0] }, { name: 'Partisipante', values: yF.map(y => ca[y] || 0), color: PALETTE[2] }], { sel: yr, dual: true, onClick: v => pickY(String(v).slice(0, 4)) });
      const p3 = (id, o, k) => T.pie(box3(id), sorted(o), PALETTE, { sel: f[k], onClick: v => pick(k, v) });
      const b3 = (id, o, k) => { const e = sorted(o).slice(0, 15); if (e.length > 6) T.hbars(box3(id), e.map(x => x[0]), e.map(x => x[1]), PALETTE, { sel: f[k], onClick: v => pick(k, v) }); else T.bars(box3(id), e.map(x => x[0]), [{ name: 'Totál', values: e.map(x => x[1]), colors: PALETTE }], { sel: f[k], onClick: v => pick(k, v) }); };
      const rz = rzE(); T.pie(box3('cRez'), rz, rz.map(x => rzCor(x[0])), { sel: f.rezultadu, onClick: v => pick('rezultadu', v) });
      T.hbars(box3('cDix'), dixE.map(x => x[0]), dixE.map(x => x[1]), PALETTE, { sel: f.dixiplina, onClick: v => pick('dixiplina', v) });
      p3('cKat', cnt(A, r => r.kategoria || '–'), 'kategoria'); T.bars(box3('cSex'), SXK, sxS, { sel: f.kategoria, onClick: v => pick('kategoria', v) }); b3('cMun', cnt(P, r => r.munisipiu || '–'), 'munisipiu');
    } else {
      ['cIst', 'cRez', 'cDix', 'cKat', 'cSex', 'cMun'].forEach(box2);
      chart('cIst', 'bar', yF.map(y => okY(y) ? y : [y, '(' + NOD + ')']), [
        { label: 'Projetu', data: yF.map(y => cp[y] || null), backgroundColor: yF.map(y => dim(PALETTE[0], y)), yAxisID: 'y', order: 2 },
        { type: 'line', label: 'Partisipante', data: yF.map(y => ca[y] || null), borderColor: PALETTE[2], backgroundColor: PALETTE[2], pointBackgroundColor: yF.map(y => dim(PALETTE[2], y)), pointRadius: 5, borderWidth: 2, spanGaps: false, yAxisID: 'y1', order: 1 }],
        { onClick: (e, el) => { if (el.length) pickY(yF[el[0].index]); },
          scales: { x: { ticks: { autoSkip: false, maxRotation: 0 } }, y: { beginAtZero: true, grace: '12%', position: 'left', title: { display: true, text: Tt('Projetu', 'Projects'), color: PALETTE[0] }, ticks: { color: PALETTE[0] } },
            y1: { beginAtZero: true, grace: '12%', position: 'right', grid: { drawOnChartArea: false }, title: { display: true, text: Tt('Partisipante', 'Participants'), color: '#8a6a1f' }, ticks: { color: '#8a6a1f' } } } });
      const rz = rzE();
      chart('cRez', 'doughnut', rz.map(x => x[0]), [{ data: rz.map(x => x[1]), backgroundColor: rz.map(x => f.rezultadu && f.rezultadu !== x[0] ? rzCor(x[0]) + '55' : rzCor(x[0])) }], clickF('rezultadu'));
      bars('cDix', cnt(P, r => dixN(r.dixiplina)), 'dixiplina');
      pie('cKat', cnt(A, r => r.kategoria || '–'), 'kategoria');
      chart('cSex', 'bar', SXK, sxS.map(s => ({ label: s.name, data: s.values, backgroundColor: f.seksu && f.seksu !== s.name ? s.color + '55' : s.color })),
        { onClick: (e, el, c) => { if (el.length) pick('seksu', c.data.datasets[el[0].datasetIndex].label); }, onHover: (e, el) => { e.native.target.style.cursor = el.length ? 'pointer' : 'default'; } });
      bars('cMun', cnt(P, r => r.munisipiu || '–'), 'munisipiu');
    }
    S.dashView = { yr, kpi, filtru: act.map(k => [FLBL[k] || k, f[k]]), ch: {
      ist: { kind: 'bar', e: yF.map(y => [y, cp[y] || 0]), series: [{ name: 'Projetu', values: yF.map(y => cp[y] || 0), color: PALETTE[0] }, { name: 'Partisipante', values: yF.map(y => ca[y] || 0), color: PALETTE[2] }] },
      rez: { kind: 'pie', e: rzE() }, dix: { kind: 'hbar', e: sorted(cnt(P, r => dixN(r.dixiplina))).slice(0, 15) },
      kat: { kind: 'pie', e: sorted(cnt(A, r => r.kategoria || '–')) }, sex: { kind: 'bar', e: SXK.map((k, i) => [k, sxS[0].values[i] + sxS[1].values[i]]), series: sxS },
      mun: { kind: 'hbar', e: sorted(cnt(P, r => r.munisipiu || '–')).slice(0, 15) } } };
    countUp(); renderAna(P, A, yr);
    // tabela edisaun
    const sv = $('#dVazio').checked, q = nk($('#dBusk').value);
    let rows = d.istoria.filter(r => sv || r.projetu || r.partisipante).filter(r => !q || nk([r.tinan, r.fatin, r.munisipiu, r.tema].join(' ')).indexOf(q) > -1)
      .map(r => [r.tinan, r.fatin, r.munisipiu, r.tema, r.projetu || 0, r.pasa || 0, r.partisipante || 0, r.eskola || 0, r.suksesu || 0]);
    tableS('#dIst', ['Tinan', 'Fatin', 'Munisípiu', 'Tema', 'Projetu', 'PASA', 'Partisipante', 'Eskola', 'Suksesu int.'], rows, { k: 0, dir: -1 }, r => pick('tinan', r[0]));
  }
  // Interpretasaun, análize no lista projetu (tuir filtru agora)
  function renderAna(P, A, yr) {
    const AN = window.LMSM_A; if (!AN) return;
    const lang = $('#dLang').value || 'tet', r = AN.analyze({ P, A, E: S.dashAll.istoria, t: yr || '', lang });
    const map = { ist: r.notes.ist, rez: r.notes.rez, dix: [r.notes.dix, r.notes.niv].filter(Boolean).join(' '), kat: [r.notes.kat, r.notes.aviz].filter(Boolean).join(' '), sex: [r.notes.sex, r.notes.aviz].filter(Boolean).join(' '), mun: r.notes.mun };
    $$('.interp').forEach(el => { el.textContent = map[el.dataset.k] ? '📝 ' + map[el.dataset.k] : ''; });
    const act = Object.keys(S.f).filter(k => S.f[k]).map(k => (FLBL[k] || k) + ': ' + S.f[k]);
    $('#dAnaSub').textContent = (lang === 'en' ? 'Based on: ' : 'Baze: ') + (act.length ? act.join(' · ') : (lang === 'en' ? 'all data' : 'dadus hotu'));
    $('#dAna').innerHTML = r.findings.length ? '<ul>' + r.findings.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' + (r.conclusion ? '<div class="concl">' + esc(r.conclusion) + '</div>' : '') : '<p class="muted">–</p>';
    $('#dRec').innerHTML = r.recs.length ? '<ul>' + r.recs.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '<p class="muted">' + (lang === 'en' ? 'No specific recommendation for this selection.' : 'Laiha rekomendasaun espesífiku ba filtru ne\'e.') + '</p>';
    S.dashAna = { r, map, act, lang };
    S.listP = P; renderList();
  }
  function renderList() {
    const q = nk($('#dLBusk').value), P = (S.listP || []).filter(p => !q || nk([p.titulu, p.eskola, p.munisipiu, p.dixiplina].join(' ')).indexOf(q) > -1);
    $('#dLInfo').textContent = P.length + ' projetu';
    S.listRows = P.map(p => [p.tinan, p.titulu || '', p.eskola || '', p.munisipiu || '', p.nivel || '', dixN(p.dixiplina), rzC(p)]);
    tableS('#dList', ['Tinan', 'Títulu', 'Eskola', 'Munisípiu', 'Nivel', 'Dixiplina', 'Rezultadu'], S.listRows, { k: 6, dir: 1 });
  }
  function listXls() {
    if (typeof XLSX === 'undefined') throw new Error('Biblioteka Excel seidauk karrega. Refresh pájina.');
    const ws = XLSX.utils.aoa_to_sheet([['Tinan', 'Títulu', 'Eskola', 'Munisípiu', 'Nivel', 'Dixiplina', 'Rezultadu']].concat(S.listRows || []));
    ws['!cols'] = [{ wch: 7 }, { wch: 55 }, { wch: 40 }, { wch: 14 }, { wch: 18 }, { wch: 14 }, { wch: 12 }];
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Projetu'); XLSX.writeFile(wb, 'Lista_Projetu_LMSM' + (S.f.tinan ? '_' + S.f.tinan : '') + '.xlsx');
  }
  // 3D / 2D
  function use3d() { if (S.m3 === undefined) { try { S.m3 = localStorage.getItem('lmsm3d') === '1'; } catch (e) { S.m3 = false; } } $('#d3d').textContent = S.m3 ? '🧊 3D' : '📊 2D'; $('#d3d').classList.toggle('on', S.m3); return S.m3 && window.LMSM_3D && window.LMSM_3D.ok(); }
  function box3(id) {
    const cv = document.getElementById(id); let d = document.getElementById(id + '_3');
    if (!d) { d = document.createElement('div'); d.id = id + '_3'; d.className = 'e3'; cv.parentNode.insertBefore(d, cv.nextSibling); }
    if (S.charts[id]) { S.charts[id].destroy(); delete S.charts[id]; }
    cv.style.display = 'none'; d.style.display = 'block'; return d;
  }
  function box2(id) { const cv = document.getElementById(id), d = document.getElementById(id + '_3'); if (d) { const c = window.echarts && echarts.getInstanceByDom(d); if (c) c.dispose(); d.style.display = 'none'; } cv.style.display = ''; }
  function countUp() {
    $$('#dKpi .kpi b').forEach(b => { const m = String(b.textContent).match(/^([^\d]*)([\d.\s]+)$/); if (!m) return; const to = Number(m[2].replace(/[.\s]/g, '')); if (!to) return;
      const pre = m[1], t0 = performance.now(); (function st(n) { const p = Math.min(1, (n - t0) / 700), e = 1 - Math.pow(1 - p, 3); b.textContent = pre + fmt(Math.round(to * e)); if (p < 1) requestAnimationFrame(st); })(t0); });
  }
  /** Tabela ho sort (klik iha títulu kolúna) */
  function tableS(sel, head, rows, def, onRow) {
    const st = S.sort[sel] || (S.sort[sel] = Object.assign({}, def || { k: 0, dir: 1 }));
    const cmp = (a, b) => { const x = a[st.k], y = b[st.k]; const nx = typeof x === 'number' || (/^-?\d+(\.\d+)?$/.test(String(x)) && x !== ''), ny = typeof y === 'number' || /^-?\d+(\.\d+)?$/.test(String(y));
      return (nx && ny ? Number(x) - Number(y) : String(x == null ? '' : x).localeCompare(String(y == null ? '' : y), 'pt', { numeric: true })) * st.dir; };
    const R = rows.slice().sort(cmp);
    $(sel).innerHTML = '<table class="sortable"><thead><tr>' + head.map((h, i) => '<th data-i="' + i + '">' + esc(h) + ' <i>' + (st.k === i ? (st.dir > 0 ? '▲' : '▼') : '↕') + '</i></th>').join('') + '</tr></thead><tbody>' +
      (R.length ? R.map((r, i) => '<tr data-r="' + i + '"' + (onRow ? ' class="clk"' : '') + '>' + r.map(c => '<td' + (typeof c === 'number' ? ' class="num"' : '') + '>' + esc(c) + '</td>').join('') + '</tr>').join('') : '<tr><td colspan="' + head.length + '" class="muted">Seidauk iha dadus.</td></tr>') + '</tbody></table>';
    $$(sel + ' th').forEach(th => th.onclick = () => { const i = +th.dataset.i; if (st.k === i) st.dir *= -1; else { st.k = i; st.dir = 1; } tableS(sel, head, rows, def, onRow); });
    if (onRow) $$(sel + ' tr[data-r]').forEach(tr => tr.onclick = () => onRow(R[+tr.dataset.r]));
  }
  // Label númeru iha gráfiku: valór iha bar nia rohan; valór + % iha doughnut nia pedasu.
  const LABEL = {
    id: 'lmsmLabel',
    afterDatasetsDraw(c) {
      const x = c.ctx, tipu = c.config.type, horiz = c.options.indexAxis === 'y';
      x.save(); x.font = '600 11px system-ui, sans-serif'; x.textBaseline = 'middle';
      c.data.datasets.forEach((ds, di) => {
        const meta = c.getDatasetMeta(di); if (meta.hidden) return;
        const tot = ds.data.reduce((a, b) => a + (Number(b) || 0), 0);
        meta.data.forEach((el, i) => {
          const v = Number(ds.data[i]) || 0; if (!v) return;
          if (tipu === 'doughnut' || tipu === 'pie') {
            const pct = tot ? v / tot * 100 : 0; if (pct < 4) return;
            const p = el.tooltipPosition(); x.fillStyle = '#fff'; x.textAlign = 'center';
            x.fillText(fmt(v), p.x, p.y - 7); x.fillText(pct.toFixed(pct < 10 ? 1 : 0) + '%', p.x, p.y + 7);
          } else if (ds.type === 'line') {   // liña (eixu loos): label iha pontu leten
            x.fillStyle = '#8a6a1f'; x.textAlign = 'center'; x.fillText(fmt(v), el.x, el.y - 11);
          } else if (!horiz && c.data.datasets.some(d => d.type === 'line') && el.base - el.y > 18) {   // bar ho liña: label iha bar okos (la kona pontu liña)
            x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(fmt(v), el.x, el.base - 9);
          } else {
            x.fillStyle = '#1d2b28';
            if (horiz) { x.textAlign = 'left'; x.fillText(fmt(v), el.x + 4, el.y); }
            else { x.textAlign = 'center'; x.fillText(fmt(v), el.x, el.y - 8); }
          }
        });
      });
      x.restore();
    }
  };
  function chart(id, type, labels, sets, opt) {
    if (S.charts[id]) S.charts[id].destroy();
    const horiz = opt && opt.indexAxis === 'y';
    S.charts[id] = new Chart(document.getElementById(id), { type, plugins: [LABEL], data: { labels, datasets: sets.map((s, i) => Object.assign({ backgroundColor: type === 'bar' && sets.length > 1 ? PALETTE[i] : PALETTE, borderWidth: 0 }, s)) },
      options: Object.assign({ responsive: true, layout: { padding: type === 'bar' ? (horiz ? { right: 34 } : { top: 18 }) : 4 },
        plugins: { legend: { display: sets.length > 1 || type !== 'bar' } } }, opt || {}) });
  }
  const sorted = o => Object.entries(o || {}).sort((a, b) => b[1] - a[1]);
  const clickF = k => k ? { onClick: (e, el, c) => { if (el.length) pick(k, c.data.labels[el[0].index]); }, onHover: (e, el) => { e.native.target.style.cursor = el.length ? 'pointer' : 'default'; } } : {};
  function pie(id, o, k) { const e = sorted(o); chart(id, 'doughnut', e.map(x => x[0]), [{ data: e.map(x => x[1]), backgroundColor: e.map((x, i) => S.f && S.f[k] && S.f[k] !== x[0] ? PALETTE[i % PALETTE.length] + '55' : PALETTE[i % PALETTE.length]) }], clickF(k)); }
  function bars(id, o, k) { const e = sorted(o).slice(0, 15); chart(id, 'bar', e.map(x => x[0]), [{ label: 'Totál', data: e.map(x => x[1]), backgroundColor: e.map((x, i) => S.f && S.f[k] && S.f[k] !== x[0] ? PALETTE[i % PALETTE.length] + '55' : PALETTE[i % PALETTE.length]) }], Object.assign({ indexAxis: 'y' }, clickF(k))); }
  function table(head, rows) {
    return '<table><thead><tr>' + head.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
      (rows.length ? rows.map(r => '<tr>' + r.map(c => '<td' + (typeof c === 'number' ? ' class="num"' : '') + '>' + esc(c) + '</td>').join('') + '</tr>').join('') : '<tr><td colspan="' + head.length + '" class="muted">Seidauk iha dadus.</td></tr>') + '</tbody></table>';
  }

  // ───────── dadus ─────────
  async function loadDadus() {
    S.col = $('#kCol').value || S.col;
    const r = await api('dadusLista', S.col, $('#kTinan').value ? { tinan: $('#kTinan').value } : {});
    S.rows = r.rows; S.rowsKey = S.col + '|' + $('#kTinan').value;
    if (S.col === 'Edisaun') S.rows.forEach(x => { if (!x.tema) x.tema = TEMA_UNESCO[x.tinan] || ''; });
    renderDadus();
  }
  function renderDadus() {
    const sk = S.skema[S.col], q = $('#kBusk').value.trim().toLowerCase();
    const soVer = $('#kVer').checked, nVer = S.rows.filter(r => ver(r).length).length;
    $('#kVerN').textContent = nVer ? '(' + nVer + ')' : ''; $('#kVerBox').hidden = !sk.fields.some(f => f.t === 'check');
    const rows = S.rows.filter(r => (!q || sk.fields.some(f => String(r[f.k] || '').toLowerCase().indexOf(q) > -1)) && (!soVer || ver(r).length));
    const cols = sk.fields.filter(f => f.t !== 'textarea' && f.t !== 'check' && (!f.priv || isAdmin()));
    const ks = S.kSort && S.kSort.col === S.col ? S.kSort : (S.kSort = { col: S.col, k: '', dir: 1 });
    if (ks.k) { const num = cols.find(f => f.k === ks.k && f.t === 'num'); rows.sort((a, b) => (num ? (Number(a[ks.k]) || 0) - (Number(b[ks.k]) || 0) : String(a[ks.k] || '').localeCompare(String(b[ks.k] || ''), 'pt', { numeric: true })) * ks.dir); }
    S.view = { col: S.col, cols, rows };
    $('#kInfo').textContent = rows.length + ' grava · ' + sk.label + (isAdmin() ? ' · klik liña atu haree / hadia' : '') + (nVer ? ' · ⚠ ' + nVer + ' atu prienxe / konfirma' : '');
    $('#kTbl').innerHTML = '<table><thead><tr>' + (isAdmin() ? '<th><input type="checkbox" id="kAll"></th>' : '') + cols.map(f => '<th class="srt" data-k="' + esc(f.k) + '">' + esc(f.l) + ' <i>' + (ks.k === f.k ? (ks.dir > 0 ? '▲' : '▼') : '↕') + '</i></th>').join('') + '<th>Atualiza</th></tr></thead><tbody>' +
      (rows.length ? rows.map(r => { const v = ver(r), cls = k => { const x = v.find(i => i.k === k); return x ? (x.tipu === 'prienxe' ? ' need' : ' chk') : ''; };
        return '<tr data-id="' + esc(r.id) + '"' + (v.length ? ' class="hasver" title="' + esc(v.map(i => '⚠ ' + i.msg).join('\n')) + '"' : '') + '>' + (isAdmin() ? '<td><input type="checkbox" class="kSel" value="' + esc(r.id) + '"></td>' : '') +
        cols.map(f => (S.edit && isAdmin()) ? edCell(r, f, cls(f.k)) : '<td class="' + (f.t === 'num' ? 'num' : '') + cls(f.k) + '">' + (f.t === 'url' && safeUrl(r[f.k]) ? '<a href="' + esc(safeUrl(r[f.k])) + '" target="_blank" rel="noopener">Loke</a>' : esc(f.k === 'rezultadu' ? rzL(r[f.k]) : r[f.k])) + '</td>').join('') +
        '<td class="muted nowrap">' + esc(dShort(r._atualiza)) + '</td></tr>'; }).join('') : '<tr><td colspan="99" class="muted">Seidauk iha dadus. Klik "＋ Aumenta" ka "⬆ Importa CSV".</td></tr>') + '</tbody></table>';
    $$('#kTbl th.srt').forEach(th => th.onclick = () => { if (ks.k === th.dataset.k) ks.dir *= -1; else { ks.k = th.dataset.k; ks.dir = 1; } renderDadus(); });
    const all = $('#kAll'); if (all) all.onchange = () => $$('.kSel').forEach(c => { c.checked = all.checked; });
    $$('#kTbl tbody tr[data-id]').forEach(tr => tr.addEventListener('click', ev => { if (ev.target.closest('input,a,select')) return; if (isAdmin() && !S.edit) openForm(S.rows.find(r => r.id === tr.dataset.id)); }));
    if (S.edit) $$('#kTbl .eC').forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => edSet(el.dataset.id, el.dataset.k, el.value, el)));
    if (window.LMSM_D && window.LMSM_D.onEdCount) window.LMSM_D.onEdCount();
  }
  /** Modu "hadia barak": selula sai kampu; mudansa rai iha S.pend to'o klik "Rai hotu". */
  function edCell(r, f, extra) {
    const p = S.pend && S.pend[r.id], has = p && f.k in p, v = has ? p[f.k] : (r[f.k] == null ? '' : r[f.k]);
    const at = ' class="eC" data-id="' + esc(r.id) + '" data-k="' + esc(f.k) + '"', td = '<td class="ed' + (has ? ' chg' : '') + (S.pendErr && S.pendErr[r.id] ? ' bad' : '') + extra + '">';
    if (f.t === 'select') return td + '<select' + at + '><option value=""></option>' + f.o.map(o => '<option value="' + esc(o) + '"' + (String(v) === o ? ' selected' : '') + '>' + esc(f.k === 'rezultadu' ? rzL(o) : o) + '</option>').join('') + '</select></td>';
    return td + '<input' + at + ' value="' + esc(v) + '"' + (f.t === 'num' ? ' type="number" step="any" style="width:80px"' : '') + '></td>';
  }
  function edSet(id, k, v, el) {
    const r = S.rows.find(x => x.id === id); if (!r) return;
    S.pend = S.pend || {}; const p = S.pend[id] = S.pend[id] || {};
    if (String(r[k] == null ? '' : r[k]) === String(v)) delete p[k]; else p[k] = v;
    if (!Object.keys(p).length) delete S.pend[id];
    if (el) el.parentNode.classList.toggle('chg', k in (S.pend[id] || {}));
    if (window.LMSM_D && window.LMSM_D.onEdCount) window.LMSM_D.onEdCount();
  }
  function openForm(rec) {
    const sk = S.skema[S.col], r = rec || { tinan: $('#kTinan').value || new Date().getFullYear() };
    $('#fTitle').textContent = (rec ? 'Hadia – ' : 'Aumenta – ') + sk.label;
    const v = ver(rec), need = k => v.some(i => i.k === k && i.tipu === 'prienxe');
    $('#fVer').hidden = !v.length;
    $('#fVer').innerHTML = v.length ? '<b>⚠ Informasaun atu prienxe / konfirma</b><ul>' + v.map(i => '<li>' +
      (i.tipu === 'konfirma' ? '<label class="ck"><input type="checkbox" class="fKonf" value="' + esc(i.k) + '"> ✔ Konfirma ona – ' : '<span class="tag">Prienxe</span> ') +
      esc(i.msg) + (i.tipu === 'konfirma' ? '</label>' : '') + '</li>').join('') + '</ul>' : '';
    $('#fFields').innerHTML = sk.fields.filter(f => f.t !== 'check' && (!f.priv || isAdmin())).map(f => {
      const v = r[f.k] == null ? '' : r[f.k], lab = '<span class="' + (f.req ? 'req' : '') + '">' + esc(f.l) + (need(f.k) ? ' ⚠' : '') + '</span>';
      const L = need(f.k) ? '<label class="need">' : '<label>';
      if (f.t === 'select') return L + lab + '<select name="' + esc(f.k) + '"' + (f.req ? ' required' : '') + '><option value=""></option>' + f.o.map(o => '<option value="' + esc(o) + '"' + (String(v) === o || (f.k === 'rezultadu' && o === 'PASA' && /^MAN/i.test(String(v))) ? ' selected' : '') + '>' + esc(f.k === 'rezultadu' ? rzL(o) : o) + '</option>').join('') + '</select></label>';
      if (f.t === 'textarea') return '<label class="wide' + (need(f.k) ? ' need' : '') + '">' + lab + '<textarea name="' + esc(f.k) + '">' + esc(v) + '</textarea></label>';
      return L + lab + '<input name="' + esc(f.k) + '" type="' + (f.t === 'num' ? 'number' : f.t === 'url' ? 'url' : 'text') + '" value="' + esc(v) + '"' + (f.req ? ' required' : '') + (f.t === 'num' ? ' step="any"' : '') + '></label>';
    }).join('');
    const form = $('#fForm');
    if (S.col === 'Edisaun') {   // prienxe tema automátiku tuirmai tinan (bele hadia)
      const iT = form.querySelector('[name="tinan"]'), iM = form.querySelector('[name="tema"]');
      if (iT && iM) {
        const auto = () => { const t = TEMA_UNESCO[parseInt(iT.value, 10)]; if (t && (!iM.value || Object.values(TEMA_UNESCO).indexOf(iM.value) > -1)) iM.value = t; };
        iM.placeholder = 'Tema UNESCO – Loron Mundiál Siénsia'; iT.addEventListener('input', auto); auto();
      }
    }
    const prev = () => {
      const o = formData();
      $('#fPrev').innerHTML = '<dl>' + sk.fields.filter(f => f.t !== 'check' && o[f.k] !== undefined && o[f.k] !== '').map(f => '<dt>' + esc(f.l) + '</dt><dd>' + esc(o[f.k]) + '</dd>').join('') + '</dl>' +
        (rec ? '<p class="muted">Versaun tuan sei tama Lixu (loron ' + S.lixuLoron + ') bainhira Ita rai.' + (S.col === 'Projetu' ? ' Partisipante sira husi projetu ne\'e no totál iha Edisaun sei atualiza automátiku.' : (S.col === 'Partisipante' ? ' Totál iha Edisaun sei atualiza automátiku.' : '')) + '</p>' : '');
    };
    form.oninput = prev; prev();
    form.dataset.id = rec ? rec.id : '';
    $('#fNext').hidden = !(rec && v.length);
    $('#dlgForm').showModal();
  }
  function formData() { const o = {}; new FormData($('#fForm')).forEach((v, k) => { o[k] = String(v).trim(); }); return o; }
  async function saveForm(ev, next) {
    if (ev) ev.preventDefault();
    if (!$('#fForm').reportValidity()) return;
    const o = formData(); if ($('#fForm').dataset.id) o.id = $('#fForm').dataset.id;
    o._konfirma = $$('.fKonf:checked').map(c => c.value);
    const curId = o.id;
    await busy(next ? $('#fNext') : $('#fSave'), async () => {
      const r = await api('dadusRai', S.col, o);
      $('#dlgForm').close();
      toast((r.atualiza ? 'Hadia ona. Versaun tuan iha Lixu.' : 'Rai ona.') + (r.liga ? ' Partisipante ' + r.liga + ' atualiza automátiku.' : '') +
        (S.col === 'Projetu' || S.col === 'Partisipante' ? ' Totál Edisaun atualiza ona.' : '') + (r.verifika ? ' ⚠ Sei iha buat atu prienxe.' : ''));
      const order = (S.rows || []).filter(x => ver(x).length).map(x => x.id), at = order.indexOf(curId);
      patchLocal(S.col, r.rec);   // la karrega fali lista tomak → lalais liu
      if (next) {
        const pend = S.rows.filter(x => ver(x).length);
        const nx = pend.find(x => order.indexOf(x.id) > at && x.id !== curId) || pend.find(x => x.id !== curId);
        if (nx) openForm(nx); else toast('✔ Hotu ona – laiha tan grava atu prienxe iha lista ne\'e.');
      }
    });
  }
  /** Troka grava ida iha lista lokál (la presiza karrega dadus hotu husi servidór). */
  function patchLocal(col, rec) {
    if (rec && S.rows && S.rowsKey && S.rowsKey.split('|')[0] === col) {
      const i = S.rows.findIndex(x => x.id === rec.id);
      if (i > -1) S.rows[i] = Object.assign({}, S.rows[i], rec); else S.rows.unshift(rec);
      renderDadus();
    } else if (S.rows && S.rowsKey && S.rowsKey.split('|')[0] !== col) S.rowsKey = '';
    S.dash = null; S.raw = null;
    if (window.LMSM_D && window.LMSM_D.onSaved) try { window.LMSM_D.onSaved(col, rec); } catch (e) { }
  }
  async function delSel() {
    const ids = $$('.kSel:checked').map(c => c.value); if (!ids.length) return toast('Hili liña uluk.', true);
    if (!confirm('Hamoos grava ' + ids.length + '? Sira tama Lixu no bele restaura iha loron ' + S.lixuLoron + '.')) return;
    await busy($('#kDel'), async () => { const r = await api('dadusHamoos', S.col, ids); toast(r.hamoos + ' tama Lixu.'); await loadDadus(); S.dash = null; S.raw = null; S.listaStale = true; });
  }
  function csvOf(col, rows) {
    const f = S.skema[col].fields.map(x => x.k);
    return Papa.unparse({ fields: f, data: rows.map(r => f.map(k => { const v = r[k] == null ? '' : String(r[k]); return /^[=+\-@]/.test(v) ? "'" + v : v; })) });
  }
  function expCsv() { download('LMSM_' + S.col + ($('#kTinan').value ? '_' + $('#kTinan').value : '') + '.csv', '﻿' + csvOf(S.col, S.rows), 'text/csv'); }
  async function toDrive() {
    await busy($('#kDrive'), async () => {
      const priv = confirm('Partilla ho Komisaun Organizadora (KO)?\nOK = Admin + KO · Kansela = Ita de\'it (privadu)') ? 'Komisaun' : 'Privadu';
      const r = await api('dadusRaiDrive', { nome: 'LMSM ' + S.skema[S.col].label + ($('#kTinan').value ? ' ' + $('#kTinan').value : ' (hotu)'), tipu: 'csv', konteudu: csvOf(S.col, S.rows), privasidade: priv });
      toast('Rai ona iha Drive: ' + r.nome); window.open(r.url, '_blank', 'noopener');
    });
  }
  let IMP = [];
  function openImp() { IMP = []; $('#impFile').value = ''; $('#impPrev').innerHTML = ''; $('#impTinan').value = $('#kTinan').value || ''; $('#dlgImp').showModal(); }
  function readImp() {
    const f = $('#impFile').files[0]; if (!f) return;
    Papa.parse(f, { header: true, skipEmptyLines: true, complete: res => {
      const keys = S.skema[S.col].fields.map(x => x.k), byLabel = {}; S.skema[S.col].fields.forEach(x => { byLabel[x.l.toLowerCase()] = x.k; });
      IMP = res.data.map(r => { const o = {}; Object.keys(r).forEach(h => { const k = keys.indexOf(h.trim()) > -1 ? h.trim() : byLabel[h.trim().toLowerCase()]; if (k) o[k] = String(r[h]).replace(/^'/, ''); }); return o; });
      $('#impPrev').innerHTML = '<p class="muted">' + IMP.length + ' liña · preview 10 dahuluk</p>' + table(keys, IMP.slice(0, 10).map(o => keys.map(k => o[k] || '')));
    } });
  }
  async function doImp(ev) {
    ev.preventDefault();
    if (!IMP.length) return toast('Hili file CSV uluk.', true);
    const modu = $('#impModu').value, tinan = $('#impTinan').value;
    if (modu === 'troka' && !confirm('Dadus tuan ' + (tinan ? 'tinan ' + tinan : 'HOTU') + ' iha "' + S.skema[S.col].label + '" sei tama Lixu no troka ho liña ' + IMP.length + '. Kontinua?')) return;
    await busy($('#impGo'), async () => {
      const r = await api('dadusImporta', S.col, IMP, modu, tinan || '');
      $('#dlgImp').close(); toast('Rai ' + r.rai + ' · ba Lixu ' + r.baLixu + (r.duplikadu ? ' · duplikadu ' + r.duplikadu : '')); await loadDadus(); S.dash = null; S.raw = null; S.listaStale = true;
    });
  }
  function tplCsv(ev) { ev.preventDefault(); download('Template_' + S.col + '.csv', '﻿' + Papa.unparse({ fields: S.skema[S.col].fields.map(x => x.k), data: [] }), 'text/csv'); }

  // ───────── lixu ─────────
  async function loadLixu() {
    if (!isAdmin()) return;
    const L = await api('dadusLixu');
    $('#xInfo').textContent = L.length + ' item · hamoos permanente automátiku depois loron ' + S.lixuLoron;
    $('#xTbl').innerHTML = '<table><thead><tr><th><input type="checkbox" id="xAll"></th><th>Kolesaun</th><th>Dadus</th><th>Razaun</th><th>Husi</th><th>Data</th><th>Loron hela</th></tr></thead><tbody>' +
      (L.length ? L.map(x => {
        const d = x.dadus || {}, sum = ['tinan', 'naran', 'titulu', 'fatin', 'kompetisaun', 'kategoria', 'eskola'].filter(k => d[k]).map(k => d[k]).join(' · ');
        return '<tr><td><input type="checkbox" class="xSel" value="' + esc(x.lid) + '"></td><td>' + esc((S.skema[x.col] || {}).label || x.col) + '</td><td>' + esc(sum) + '</td><td>' + esc(x.razaun) + '</td><td>' + esc(x.husi) + '</td><td>' + esc(x.data) +
          '</td><td><span class="tag ' + (x.loronHela <= 2 ? 'bad' : x.loronHela <= 5 ? 'warn' : '') + '">' + esc(x.loronHela) + '</span></td></tr>';
      }).join('') : '<tr><td colspan="7" class="muted">Lixu mamuk.</td></tr>') + '</tbody></table>';
    const a = $('#xAll'); if (a) a.onchange = () => $$('.xSel').forEach(c => { c.checked = a.checked; });
  }
  async function lixuAct(kind, btn) {
    const ids = $$('.xSel:checked').map(c => c.value); if (!ids.length) return toast('Hili item uluk.', true);
    if (kind === 'del' && !confirm('Hamoos PERMANENTE item ' + ids.length + '? La bele restaura tan.')) return;
    await busy(btn, async () => { const r = await api(kind === 'del' ? 'dadusHamoosPermanente' : 'dadusRestaura', ids);
      toast(kind === 'del' ? r.hamoos + ' hamoos permanente.' : r.restaura + ' restaura ona.'); await loadLixu(); S.dash = null; });
  }

  // ───────── relatóriu ─────────
  // Relatóriu: modelu ida ba pájina, Word (.docx) no PDF – ho gráfiku klaru
  async function relModel(t, lang) {
    lang = lang === 'en' ? 'en' : 'tet'; const L = (tet, en) => lang === 'en' ? en : tet, AN = window.LMSM_A, W = v => AN.tr(v, lang);
    const d = await loadDash(t), ist = d.istoria.find(r => String(r.tinan) === String(d.tinan)) || {}, X = window.LMSM_X;
    let P = [], A = []; try { [P, A] = (await Promise.all([api('dadusLista', 'Projetu', { tinan: d.tinan }), api('dadusLista', 'Partisipante', { tinan: d.tinan })])).map(r => r.rows || []); } catch (e) { }
    const r = AN.analyze({ P, A, E: d.istoria, t: String(d.tinan), lang }), K = r.kpi;
    const cntW = (rows, fn) => rows.reduce((m, x) => { const k = W(fn(x)); if (k) m[k] = (m[k] || 0) + 1; return m; }, {});
    const rez = cntW(P, p => lang === 'en' ? (p.rezultadu || '–') : rzL(p.rezultadu || '–')), dix = cntW(P, p => dixN(p.dixiplina)), niv = cntW(P, p => p.nivel || '–'), kat = cntW(A, a => a.kategoria || '–'),
      sex = cntW(A.filter(a => a.kategoria === 'Kanorin'), a => a.seksu || '–'), mun = cntW(P, p => p.munisipiu || '–');
    const list = o => sorted(o).map(e => [e[0], e[1]]), TOT = L('Totál', 'Total');
    const pie = (o, cap) => ({ img: Object.assign(X.chartPng('pie', sorted(o)), { wcm: 13, caption: cap }) });
    const hbar = (o, cap) => ({ img: Object.assign(X.chartPng('hbar', sorted(o).slice(0, 15)), { wcm: 14, caption: cap }) });
    const ord = { "MANÁN-NA'IN": 0, 'TOP 10': 1, 'PASA': 2 };
    const Wn = P.filter(p => p.rezultadu in ord).sort((a, b) => ord[a.rezultadu] - ord[b.rezultadu] || String(a.titulu).localeCompare(String(b.titulu)));
    const H = d.istoria.filter(x => x.projetu || x.partisipante), suk = (d.suksesu || []).filter(x => String(x.tinan) === String(d.tinan));
    const B = [
      { h2: L('1. Introdusaun', '1. Introduction') },
      { p: L(`Selebrasaun Loron Mundiál Siénsia no Matemátika (LMSM) ${d.tinan} hala'o iha ${[ist.fatin, ist.munisipiu].filter(Boolean).join(', ') || '–'}, ho tema UNESCO ba Loron Mundiál Siénsia ba Pás no Dezenvolvimentu: “${ist.tema || '–'}”. Relatóriu ne'e aprezenta rezultadu prinsipál, análize dadus no rekomendasaun.`,
        `The ${d.tinan} Celebration of World Science and Mathematics Day (LMSM) was held at ${[ist.fatin, ist.munisipiu].filter(Boolean).join(', ') || '–'}, under the UNESCO World Science Day for Peace and Development theme “${ist.tema || '–'}”. This report presents the main results, data analysis and recommendations.`) },
      { h2: L('2. Rezumu', '2. Summary') },
      { table: { head: [L('Projetu rejistu', 'Registered projects'), L('Avalia husi júri', 'Evaluated by jury'), L('Projetu pasa', 'Passed projects'), L('Partisipante', 'Participants'), L('Eskola', 'Schools'), L('Munisípiu', 'Municipalities')],
        rows: [[K.projetu, K.avalia, K.pasa, K.partisipante, K.eskola, K.munisipiu]] } },
      { p: r.conclusion },
      { h2: L('3. Rezultadu projetu', '3. Project results') },
      pie(rez, L('Gráfiku 1. Projetu tuir rezultadu', 'Figure 1. Projects by result')), { table: { head: [L('Rezultadu', 'Result'), TOT], rows: list(rez), widths: [70, 30] } }, { p: r.notes.rez },
      { h2: L('4. Dixiplina no nivel', '4. Disciplines and levels') },
      hbar(dix, L('Gráfiku 2. Projetu tuir dixiplina', 'Figure 2. Projects by discipline')), { table: { head: [L('Dixiplina', 'Discipline'), TOT], rows: list(dix), widths: [70, 30] } }, { p: r.notes.dix },
      { table: { head: [L('Nivel', 'Level'), TOT], rows: list(niv), widths: [70, 30] } }, { p: r.notes.niv },
      { h2: L('5. Partisipante', '5. Participants') },
      pie(kat, L('Gráfiku 3. Partisipante tuir kategoria', 'Figure 3. Participants by category')), { table: { head: [L('Kategoria', 'Category'), TOT], rows: list(kat), widths: [70, 30] } }, { p: r.notes.kat },
      pie(sex, L('Gráfiku 4. Kanorin tuir seksu', 'Figure 4. Students by sex')), { p: r.notes.sex },
      { h2: L('6. Kobertura jeográfiku no eskola', '6. Geographic coverage and schools') },
      hbar(mun, L('Gráfiku 5. Projetu tuir munisípiu', 'Figure 5. Projects by municipality')), { table: { head: [L('Munisípiu', 'Municipality'), TOT], rows: list(mun), widths: [70, 30] } }, { p: r.notes.mun }, { p: r.notes.esk },
      { h2: L("7. Projetu ne'ebé pasa", '7. Projects that passed') },
      { table: { head: [L('Nú.', 'No.'), L('Títulu projetu', 'Project title'), L('Eskola', 'School'), L('Dixiplina', 'Discipline'), L('Rezultadu', 'Result')], rows: Wn.map((p, i) => [i + 1, p.titulu || '', p.eskola || '', W(dixN(p.dixiplina)), lang === 'en' ? W(p.rezultadu) : rzL(p.rezultadu)]), widths: [6, 42, 26, 10, 16] } },
      suk.length ? { h2: L('8. Suksesu internasionál', '8. International achievements') } : null,
      suk.length ? { table: { head: [L('Kompetisaun', 'Competition'), L('Fatin', 'Venue'), L('Partisipante', 'Participants'), L('Prémiu', 'Award')], rows: suk.map(x => [x.kompetisaun, x.fatin, x.partisipante, x.premiu]) } } : null,
      { h2: L((suk.length ? '9' : '8') + '. Tendénsia LMSM', (suk.length ? '9' : '8') + '. LMSM trends') },
      H.length > 1 ? { img: Object.assign(X.chartPng('bar', H.map(x => [String(x.tinan), x.projetu]), { series: [{ name: L('Projetu', 'Projects'), values: H.map(x => x.projetu), color: PALETTE[0] }, { name: L('Partisipante', 'Participants'), values: H.map(x => x.partisipante), color: PALETTE[2] }] }), { wcm: 15, caption: L('Gráfiku 6. Projetu no partisipante kada tinan', 'Figure 6. Projects and participants per year') }) } : null,
      { p: r.notes.ist },
      { h2: L((suk.length ? '10' : '9') + '. Konkluzaun no rekomendasaun', (suk.length ? '10' : '9') + '. Conclusion and recommendations') },
      { p: r.conclusion }
    ].concat(r.recs.map((x, i) => ({ p: (i + 1) + '. ' + x }))).filter(b => b && (!('p' in b) || b.p));
    // Aneksu: lista kanorin no manorin (hanesan lista iha aplikasaun; la iha kontaktu)
    const LR = window.LMSM_L ? window.LMSM_L.rows(P, A.filter(a => a.kategoria === 'Kanorin' || a.kategoria === 'Manorin')) : [];
    if (LR.length) B.push({ pagebreak: true }, { h2: L('Aneksu 1. Lista kanorin no manorin', 'Annex 1. List of students and mentors') },
      { p: L('Lista tuir munisípiu, eskola no projetu. Kontaktu (telefone / email) la inklui tanba konfidensiál.', 'Listed by municipality, school and project. Contacts (phone / email) are not included because they are confidential.') },
      { table: { head: [L('Nú.', 'No.'), L('Munisípiu', 'Municipality'), L('Eskola', 'School'), L('Naran kompletu', 'Full name'), L('Seksu', 'Sex'), L('Pozisaun', 'Role'), L('Klase', 'Class'), L('Títulu projetu', 'Project title'), L('Rezultadu', 'Result')],
        rows: LR.map((x, i) => [i + 1, x.munisipiu, x.eskola, x.naran, W(x.seksu), W(x.kategoria), x.klase, x.titulu, lang === 'en' ? W(x.rezultadu) : rzL(x.rezultadu)]), widths: [5, 10, 15, 16, 6, 8, 7, 23, 10] } });
    return { title: L('RELATÓRIU LMSM ', 'LMSM REPORT ') + (d.tinan || ''), sub: [L('Selebrasaun Loron Mundiál Siénsia no Matemátika', 'Celebration of World Science and Mathematics Day'), L('Komisaun Nasionál Timor-Leste ba UNESCO – Divizaun Siénsia (SESIM)', 'Timor-Leste National Commission for UNESCO – Science Division (SESIM)')],
      blocks: B, foot: '', lang };
  }
  async function geraRel() {
    const t = $('#rTinan').value; await window.LMSM_X.logos();
    S.relM = await relModel(t, $('#rLang').value); $('#rDoc').innerHTML = window.LMSM_X.html(S.relM);
  }
  async function relWord() { if (!S.relM || String(S.relM.title).indexOf($('#rTinan').value) < 0 || S.relM.lang !== $('#rLang').value) await geraRel(); await window.LMSM_X.docx(S.relM, (S.relM.lang === 'en' ? 'Report_LMSM_' : 'Relatoriu_LMSM_') + $('#rTinan').value); toast('Word (.docx) download ona – loke iha Microsoft Word atu hadia.'); }
  async function relPdf() { if (!S.relM || String(S.relM.title).indexOf($('#rTinan').value) < 0 || S.relM.lang !== $('#rLang').value) await geraRel(); await window.LMSM_X.pdf(S.relM, (S.relM.lang === 'en' ? 'Report_LMSM_' : 'Relatoriu_LMSM_') + $('#rTinan').value); toast('PDF download ona.'); }
  async function relDrive() {
    if (!$('#rDoc').innerHTML.trim()) await geraRel();
    await busy($('#rDrive'), async () => {
      const css = '<style>body{font:11pt/1.5 "Times New Roman",serif;color:#111}h1{font-size:17pt;text-align:center;color:#0b5d55;margin:0}.sub{text-align:center;color:#555;margin-bottom:14px}h2{font-size:12.5pt;color:#0b5d55;border-bottom:2px solid #0b5d55}table{border-collapse:collapse;width:100%;margin:6px 0 10px;font-size:10pt}th,td{border:1px solid #999;padding:4px 6px;text-align:left}th{background:#e3f1ee}</style>';
      const r = await api('dadusRaiDrive', { nome: 'Relatoriu LMSM ' + $('#rTinan').value, tipu: 'pdf', konteudu: '<html><head><meta charset="utf-8">' + css + '</head><body>' + $('#rDoc').innerHTML + '</body></html>', privasidade: 'Komisaun' });
      toast('PDF rai ona (Admin + KO de\'it).'); window.open(r.url, '_blank', 'noopener');
    });
  }

  // ───────── infografiku ─────────
  async function geraInfo() {
    // Karrega sempre dadus tinan ne'e (uluk uza S.dash husi Dashboard – dadus tinan hotu – entaun suksesu tinan seluk mosu
    // no númeru bele tuan). Suksesu: tinan ne'ebé hili de'it.
    const t = $('#iTinan').value; await loadDash(t);
    const d = S.dash, suk = (d.suksesu || []).filter(s => String(s.tinan) === String(d.tinan)), ist = d.istoria.find(r => String(r.tinan) === String(d.tinan)) || {}, dt = d.detallu, el = $('#iCanvas');
    el.className = 'info ' + $('#iFmt').value;
    const hb = (o, n) => { const e = sorted(o).slice(0, n || 6), mx = Math.max(1, ...e.map(x => x[1]));
      return e.map(x => '<div class="hbar"><span>' + esc(x[0]) + '</span><i style="width:' + Math.round(100 * x[1] / mx) + '%"></i><b>' + esc(x[1]) + '</b></div>').join('') || '<p class="muted">Seidauk iha dadus.</p>'; };
    // Kompetisaun hanesan mosu dala ida de'it; prémiu sira tuir malu (uluk naran kompetisaun repete kada liña)
    const sukG = []; suk.forEach(s => { const k = String(s.kompetisaun || '').trim(); let g = sukG.find(x => x.k === k); if (!g) sukG.push(g = { k, p: [] });
      String(s.premiu || '').split(';').map(x => x.trim()).filter(Boolean).forEach(x => g.p.push(x)); });
    const fem = dt.seksu.Feto || 0, mas = dt.seksu.Mane || 0;
    el.innerHTML = '<div class="hd"><h1>LMSM ' + esc(d.tinan || '') + ' – Iha Númeru</h1><p>' + esc([ist.fatin, ist.munisipiu].filter(Boolean).join(' · ')) + (ist.tema ? ' · ' + esc(ist.tema) : '') + '</p></div>' +
      '<div class="ib"><div class="big"><div><b>' + esc(fmt(ist.projetu)) + '</b><span>Projetu</span></div><div><b>' + esc(fmt(ist.pasa)) + '</b><span>Projetu PASA</span></div><div><b>' + esc(fmt(ist.partisipante)) + '</b><span>Partisipante</span></div><div><b>' + esc(fmt(ist.eskola)) + '</b><span>Eskola</span></div></div>' +
      '<div class="row"><div class="panel"><h3>Dixiplina</h3>' + hb(dt.dixiplina) + '</div><div class="panel"><h3>Partisipante</h3>' + hb(dt.kategoria) +
      (fem + mas ? '<p style="margin:8px 0 0;font-size:13px">Kanorin: <b>' + esc(fem) + '</b> feto · <b>' + esc(mas) + '</b> mane</p>' : '') + '</div></div>' +
      '<div class="row"><div class="panel"><h3>Munisípiu</h3>' + hb(dt.munisipiu, 7) + '</div><div class="panel"><h3>Suksesu internasionál</h3>' +
      (sukG.length ? sukG.slice(0, 6).map(g => '<div class="suk">🏅 <b>' + esc(g.k) + '</b>' + (g.p.length ? ': ' + esc(g.p.join(' · ')) : '') + '</div>').join('') : '<p class="muted">Seidauk iha dadus.</p>') + '</div></div>' +
      '<div class="panel"><h3>Dalan LMSM</h3><div class="tl">' + d.istoria.map(r => '<div><b>' + esc(r.tinan) + '</b>' + esc(r.munisipiu || r.fatin || '') + '</div>').join('') + '</div></div></div>' +
      '<div class="ft"><span>KNTLU · Divizaun Siénsia (SESIM)</span><span>SESIM — Kaer rasik, Koko rasik mak foin hatene!</span></div>';
    fitInfo();
  }
  // Formatu ho altura fiksu (16:9, kuadradu): se konteúdu boot liu, hamenus tamañu atu la sobu rodapé
  function fitInfo() {
    const el = $('#iCanvas'), ib = el.querySelector('.ib'); if (!ib) return;
    ib.style.transform = '';
    if (el.classList.contains('v')) return;
    const need = ib.scrollHeight, avail = ib.clientHeight;
    if (need > avail + 1) ib.style.transform = 'scale(' + (avail / need).toFixed(4) + ')';
  }
  async function infoPng() {
    if (!$('#iCanvas').innerHTML.trim()) await geraInfo();
    await busy($('#iPng'), async () => { const c = await html2canvas($('#iCanvas'), { scale: 2, backgroundColor: null });
      const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'Infografiku_LMSM_' + $('#iTinan').value + '.png'; a.click(); });
  }

  // ───────── seguransa Drive ─────────
  let SEG = [];
  async function segCek() {
    await busy($('#sCek'), async () => {
      toast('Buka… (bele to\'o minutu 4)');
      const r = await api('dadusSeguransaDrive', {}); SEG = r.loke;
      $('#sTbl').innerHTML = '<p class="muted">Haree ' + esc(r.haree) + ' item' + (r.kompletu ? '' : ' (seidauk kompletu – klik fali atu kontinua)') + ' · loke ba públiku: <b>' + esc(SEG.length) + '</b></p>' +
        '<table><thead><tr><th><input type="checkbox" id="sAll"></th><th>Tipu</th><th>Naran</th><th></th></tr></thead><tbody>' +
        SEG.map(x => '<tr><td><input type="checkbox" class="sSel" value="' + esc(x.id) + '"></td><td>' + esc(x.tipu) + '</td><td>' + esc(x.nome) + '</td><td><a href="' + esc(safeUrl(x.url)) + '" target="_blank" rel="noopener">Loke</a></td></tr>').join('') + '</tbody></table>';
      const a = $('#sAll'); if (a) a.onchange = () => $$('.sSel').forEach(c => { c.checked = a.checked; });
    });
  }
  async function segTaka() {
    const sel = $$('.sSel:checked').map(c => c.value); if (!sel.length) return toast('Hili file ne\'ebé atu taka.', true);
    if (!confirm('Taka (privadu) item ' + sel.length + '? Ema ho link sei la bele loke tan.')) return;
    await busy($('#sTaka'), async () => { const keep = SEG.map(x => x.id).filter(id => sel.indexOf(id) < 0);
      const r = await api('dadusSeguransaDrive', { hadia: true, rai: keep }); toast(r.taka + ' taka ona.'); await segCek(); });
  }

  // ───────── eventu ─────────
  if (window.lmsmGoogleBtn) lmsmGoogleBtn($('#lGoogle'), async cred => {
    $('#lMsg').textContent = '';
    try { await loginOk(await window.LMSM_API.call('adminGoogleLogin', [cred])); } catch (e) { $('#lMsg').textContent = window.lmsmGoogleErr(e); }
  });
  $('#lBtn').onclick = login; $('#lCode').onkeydown = e => { if (e.key === 'Enter') login(); };
  $('#sai').onclick = logout;
  $$('#nav button').forEach(b => { b.onclick = () => show(b.dataset.v); });
  $('#dTinan').onchange = () => { S.f.tinan = $('#dTinan').value; renderDash(); }; $('#dReload').onclick = e => busy(e.target, () => loadDashView(true));
  $('#dVazio').onchange = renderDash; $('#dLang').onchange = renderDash; $('#dShow').onclick = e => busy(e.target, () => window.LMSM_AP.open(S.f.tinan || (S.dashAll && S.dashAll.tinan) || '', $('#dLang').value)); $('#dLBusk').oninput = renderList; $('#dLXls').onclick = e => busy(e.target, async () => listXls()); $('#d3d').onclick = () => { S.m3 = !S.m3; try { localStorage.setItem('lmsm3d', S.m3 ? '1' : '0'); } catch (e) { } renderDash(); }; $('#dBusk').oninput = renderDash;
  $('#kCol').onchange = () => busy(null, loadDadus); $('#kTinan').onchange = () => busy(null, loadDadus); $('#kBusk').oninput = renderDadus;
  $('#kFoun').onclick = () => openForm(null); $('#fNext').onclick = e => { e.preventDefault(); saveForm(null, true); };
  $('#kVer').onchange = renderDadus; $('#fForm').onsubmit = saveForm; $('#fForm').querySelector('[value=cancel]').onclick = () => $('#dlgForm').close();
  $('#kDel').onclick = delSel; $('#kExp').onclick = expCsv; $('#kDrive').onclick = toDrive;
  $('#kImp').onclick = openImp; $('#impFile').onchange = readImp; $('#impGo').onclick = doImp; $('#impTpl').onclick = tplCsv;
  $('#xRest').onclick = e => lixuAct('rest', e.target); $('#xDel').onclick = e => lixuAct('del', e.target);
  $('#rGera').onclick = e => busy(e.target, geraRel); $('#rLang').onchange = () => busy($('#rGera'), geraRel); $('#rTinan').onchange = () => busy($('#rGera'), geraRel);   // muda tinan / lian → relatóriu atualiza rasik $('#rWord').onclick = e => busy(e.target, relWord); $('#rPdf').onclick = e => busy(e.target, relPdf); $('#rPrint').onclick = async () => { if (!$('#rDoc').innerHTML.trim()) await geraRel(); window.print(); }; $('#rDrive').onclick = relDrive;
  $('#iGera').onclick = e => busy(e.target, geraInfo); $('#iPng').onclick = infoPng;
  // 🌐 Publika ba web: foti imajen infografiku / dashboard → formuláriu publika (Admin hakerek deskrisaun de'it)
  const toBlob = c => new Promise(r => c.toBlob(r, 'image/png'));
  const pubWeb = (blob, naran, tit, yr, testu) => {
    if (!window.lmsmPubFonte) return toast('Módulu publika seidauk karrega. Refresh pájina.', true);
    window.lmsmPubFonte.open({ api, blob, mime: 'image/png', naran, titulu: tit, tinan: yr, tipu: 'relatoriu', lian: 'en', testu });
  };
  // Deskrisaun automátiku husi númeru ekran nian (Admin bele muda)
  const kpiTxt = () => [...document.querySelectorAll('#dKpi > *')].map(k => { const b = k.querySelector('b,strong,.v,.n'), l = k.querySelector('span,small,.l');
    const v = (b ? b.textContent : '').trim(), t = (l ? l.textContent : k.textContent.replace(v, '')).replace(/ⓘ/g, '').trim(); return v && t ? t + ': ' + v : ''; }).filter(Boolean).join('\n');
  const infoTxt = () => [...document.querySelectorAll('#iCanvas .big > div')].map(d => { const b = d.querySelector('b'), sp = d.querySelector('span'); return b && sp ? b.textContent.trim() + ' ' + sp.textContent.trim().toLowerCase() : ''; }).filter(Boolean).join(' · ');
  $('#iWeb').onclick = e => busy(e.target, async () => {
    if (!$('#iCanvas').innerHTML.trim()) await geraInfo();
    const yr = $('#iTinan').value, c = await html2canvas($('#iCanvas'), { scale: 2, backgroundColor: '#ffffff' });
    const n = infoTxt(); pubWeb(await toBlob(c), 'Infografiku LMSM ' + yr + '.png', 'LMSM ' + yr + ' in numbers', yr, n ? 'LMSM ' + yr + ' at a glance: ' + n + '.' : '');
  });
  $('#dWeb').onclick = e => busy(e.target, async () => {
    if (!S.raw) throw new Error('Dashboard seidauk karrega.');
    const yr = $('#dTinan').value, parts = [$('#dKpi'), $('#v-dash .grid2')].filter(Boolean);
    const cs = []; for (const el of parts) cs.push(await html2canvas(el, { scale: 1.5, backgroundColor: '#f4f7f6' }));
    const W = Math.max(...cs.map(c => c.width)), HD = 90, G = 20, H = HD + cs.reduce((a, c) => a + c.height + G, 0);
    const out = document.createElement('canvas'); out.width = W; out.height = H;
    const x = out.getContext('2d'); x.fillStyle = '#f4f7f6'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#0b5d55'; x.fillRect(0, 0, W, HD - 20); x.fillStyle = '#fff'; x.font = 'bold 34px system-ui, sans-serif'; x.textBaseline = 'middle';
    x.fillText('LMSM Dashboard' + (yr ? ' ' + yr : '') + ' · ' + new Date().toISOString().slice(0, 10), 24, (HD - 20) / 2);
    let y = HD; cs.forEach(c => { x.drawImage(c, 0, y); y += c.height + G; });
    pubWeb(await toBlob(out), 'Dashboard LMSM ' + (yr || 'hotu') + ' ' + new Date().toISOString().slice(0, 10) + '.png', 'LMSM ' + (yr || '') + ' dashboard: key numbers', yr || new Date().getFullYear(), (() => { const n = kpiTxt(); return n ? 'Key numbers from the LMSM' + (yr ? ' ' + yr : '') + ' data centre (' + new Date().toISOString().slice(0, 10) + '):\n' + n : ''; })());
  });
  // Muda tinan → karrega fali; muda formatu → troka layout de'it (la presiza klik "Gera")
  $('#iTinan').addEventListener('change', () => busy($('#iGera'), geraInfo));
  $('#iFmt').addEventListener('change', () => { const el = $('#iCanvas'); if (el.innerHTML.trim()) { el.className = 'info ' + $('#iFmt').value; fitInfo(); } else busy($('#iGera'), geraInfo); });
  $('#sCek').onclick = segCek; $('#sTaka').onclick = segTaka;

  // ba módulu Galeria / Jera Automátiku (js/dadus-media.js)
  window.LMSM_D = { edSet, rzL, ver, dixN, S, api, busy, toast, esc, fmt, show, openForm, loadDadus, renderDadus, patchLocal, loadDash, loadDashView, renderDash, geraRel, relWord, relPdf, geraInfo, infoPng, download, sorted, isAdmin, TEMA_UNESCO, PALETTE, fillYears };

  // sesaun anterior (tab ne'e de'it)
  try { const p = JSON.parse(sessionStorage.getItem('lmsmDadus') || 'null'); if (p && p.t) { S.token = p.t; S.role = p.r; S.email = p.e; start().catch(() => logout()); } } catch (e) { }
})();
