/* ═════════ LMSM – STUDIO (Admin no Komisaun Organizadora) ═════════
 * Menu ida de'it ba ferramenta hotu, inklui Sentru Dadus (loke iha laran aplikasaun, la presiza tama fali).
 *  • Komputadór (≥ 1000px): menu iha sorin karuk.   • Telefone: bar iha okos + lista ferramenta.
 *  • 🏠 Studio: pájina inisiu ho ferramenta hotu tuir kategoria.
 * Butaun tab orijinál la muda: menu ne'e klik de'it butaun ne'ebé iha ona (papél / direitu hanesan uluk).
 *  • ◀ ▶ (no butaun Back / Forward browser nian): fila ba ferramenta uluk / tuir mai. Atualiza pájina → fila ba ekran ikus.
 * Júri la haree buat ida foun. */
(function () {
  if (typeof S === 'undefined') return;
  const app = document.getElementById('app'); if (!app) return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = (tet, en, pt) => (typeof LANG !== 'undefined' && LANG === 'en') ? en : (typeof LANG !== 'undefined' && LANG === 'pt') ? pt : tet;

  // Sentru Dadus: ekran iha dadus.html (a = Admin de'it)
  const DADUS = [['dash', '📊', 'Dashboard'], ['dadus', '🗂️', 'Dadus'], ['lis', '👥', 'Lista'], ['rel', '📄', 'Relatóriu'], ['info', '📈', 'Infografiku'],
    ['gal', '🖼️', 'Galeria'], ['rej', '📝', 'Rejistu', 'a'], ['jera', '⚡', 'Jera Automátiku'], ['lixu', '🗑️', 'Lixu', 'a'], ['seg', '🔒', 'Seguransa Drive', 'a']];
  const CATS = [
    { k: 'aval', s: 'Avaliasaun', i: '📊', l: () => L('Avaliasaun', 'Evaluation', 'Avaliação'), sel: ['[data-at="res"]', '[data-t10]', '[data-at="poster"]'] },
    { k: 'part', s: 'Partisipante', i: '👥', l: () => L('Partisipante', 'Participants', 'Participantes'), sel: ['[data-pt]', '[data-fv]', '[data-pz]'] },
    { k: 'dadus', s: 'Dadus', i: '🗂️', l: () => 'Sentru Dadus', dadus: true },
    { k: 'kol', s: 'Kolega', i: '👥', l: () => L('Kolega', 'Colleagues', 'Colegas'), mod: 'lmsmKolega', adm: true, pages: [['kol', () => '👥 ' + L('Kolega (haree de\'it)', 'Colleagues (view only)', 'Colegas (só ver)')], ['ped', () => '📥 ' + L('Pedidu download', 'Download requests', 'Pedidos de download')]] },
    { k: 'hr', s: 'Públiku', i: '👁', l: () => L('Pájina públiku', 'Public page', 'Página pública'), mod: 'lmsmHareeAdm', adm: true, pages: [['hr', () => '👁 ' + L('Pájina públiku LMSM Haree', 'LMSM Haree public page', 'Página pública LMSM Haree')]] },
    { k: 'not', s: 'Notísia', i: '📰', l: () => L('Notísia', 'News', 'Notícias'), mod: 'lmsmNotisiaAdm', adm: true, pages: [['not', () => '📰 ' + L('Notísia divizaun siénsia', 'Science division news', 'Notícias da divisão de ciências')]] },
    { k: 'ai', s: 'AI', i: '🤖', l: () => L('AI pesoál', 'Personal AI', 'IA pessoal'), mod: 'lmsmAI', adm: true, pages: [['ai', () => '🤖 ' + L('AI pesoál', 'Personal AI', 'IA pessoal')]] },
    { k: 'doc', s: 'Dokumentu', i: '📄', l: () => L('Dokumentu', 'Documents', 'Documentos'), sel: ['[data-dh]', '[data-ka]', '[data-se]', '[data-sko]', '[data-rev]'] },
    { k: 'rel', s: 'Relatóriu', i: '📑', l: () => L('Relatóriu', 'Reports', 'Relatórios'), sel: ['[data-rf]', '[data-ra]'] },
    { k: 'med', s: 'Media', i: '🎬', l: () => 'Media', sel: ['[data-md]'] },
    { k: 'adm', s: 'Admin', i: '⚙️', l: () => L('Admin & Sistema', 'Admin & System', 'Admin & Sistema'), sel: ['[data-at="people"]', '[data-ak]', '[data-at="tools"]'] }];

  // Telefone (< 1000px): menu okos ho 4 kategoria prinsipál + "⋯ Seluk" (kategoria seluk iha lista)
  const MAIN = ['aval', 'part', 'dadus'];
  const css = `
body.stu #app .tabs,body.stu .tgBar,body.stu #lmsmDadusLink{display:none!important}
#stuNav{position:fixed;z-index:60;background:#fff;font:600 14px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#stuNav button{font:inherit;cursor:pointer;border:0;background:none;color:#17201e;text-align:left}
#stuNav .snHome.on,#stuNav .snIt button.on{background:#e3f1ee;color:#0b5d55}
#stuNav #stuQ{width:100%;box-sizing:border-box;border:1px solid #c9d3cf;border-radius:10px;padding:8px 10px;font:14px system-ui;margin:6px 0 10px}
.stuGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;margin-top:12px}
.stuGrid .stuCat{margin:0}.stuCat h2{margin:0 0 10px;font-size:17px}
.stuTiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
.stuTiles button{border:1.5px solid #cfe0db;background:#f7fbfa;border-radius:12px;padding:12px 10px;font:600 14px system-ui;color:#0b5d55;cursor:pointer;text-align:left;min-height:54px}
.stuTiles button:hover{background:#e3f1ee;border-color:#0b5d55}
#stuDadus[hidden]{display:none!important}
#stuDadus{position:fixed;z-index:55;background:#eef3f1;display:flex;flex-direction:column;inset:0}
#stuDadus .sdBar{display:flex;gap:10px;align-items:center;background:linear-gradient(135deg,#0b5d55,#07443e);color:#fff;padding:8px 12px;font:600 14px system-ui}
#stuDadus .sdBar span{flex:1;opacity:.85}#stuDadus .sdBar button{background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.4);border-radius:8px;padding:5px 10px;cursor:pointer}
#stuHist{display:inline-flex;gap:6px}
.stuHb{font:700 15px system-ui;min-width:40px;min-height:36px;border-radius:8px;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.16);color:#fff;cursor:pointer;padding:4px 10px}
.stuHb:disabled{opacity:.35;cursor:default}
#stuDadus iframe{flex:1;border:0;width:100%;background:#fff}
#stuSheet{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.35);display:flex;align-items:flex-end}
#stuSheet .ssBox{background:#fff;width:100%;max-height:75vh;overflow:auto;border-radius:16px 16px 0 0;padding:10px 12px 18px;box-sizing:border-box}
#stuSheet .ssHd{display:flex;align-items:center;justify-content:space-between;padding:4px 4px 10px;font-size:16px}
#stuSheet .ssHd button{border:0;background:#eef3f1;border-radius:8px;padding:5px 10px;font-size:15px}
#stuSheet .ssIt{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid #eef1f0;background:none;padding:14px 8px;font:600 16px system-ui;color:#17201e}
#stuSheet .ssIt.on{color:#0b5d55;background:#e3f1ee}
@media (min-width:1000px){
 body.stu{padding-left:248px}
 #stuNav{left:0;top:0;bottom:0;width:248px;overflow:auto;border-right:1px solid #d9e1de;padding:12px 10px 20px;box-sizing:border-box;box-shadow:2px 0 10px rgba(0,0,0,.04)}
 #stuNav .snHome{display:block;width:100%;padding:10px 12px;border-radius:10px;font-size:16px;font-weight:800;color:#0b5d55}
 #stuNav .snH{display:flex;gap:8px;width:100%;padding:9px 10px;border-radius:10px;font-weight:800;color:#0b5d55}
 #stuNav .snH:hover,#stuNav .snIt button:hover{background:#f1f6f4}
 #stuNav .snH em{font-style:normal;width:22px;text-align:center}
 #stuNav .snCat.on>.snH{background:#e9f3f0}
 #stuNav .sh,#stuNav .snMore{display:none}
 #stuNav .snIt{display:none;padding:2px 0 6px 30px}#stuNav .snCat.op .snIt{display:block}
 #stuNav .snIt button{display:block;width:100%;padding:7px 10px;border-radius:8px;font-weight:600;font-size:13.5px}
 body.stu #stuDadus{left:248px}
 body.stu :is(#t10Wrap,#t10Pv,#t10Db){left:248px}
 body.stu #lmApTab{left:248px!important}
}
@media (max-width:999.98px){
 body.stu{padding-bottom:68px}
 #stuNav{left:0;right:0;bottom:0;height:62px;display:flex;overflow-x:auto;border-top:1px solid #d9e1de;box-shadow:0 -2px 10px rgba(0,0,0,.08);-webkit-overflow-scrolling:touch}
 #stuNav #stuQ,#stuNav .snIt,#stuNav .lg{display:none}
 #stuNav .snCat{flex:1 0 64px;display:flex}
 #stuNav .snHome,#stuNav .snH{flex:1 0 64px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:11px;font-weight:700;color:#56645f;padding:4px 2px;text-align:center}
 #stuNav .snHome{font-size:20px}#stuNav .snHome span{font-size:11px}
 #stuNav .snH em{font-style:normal;font-size:20px}
 #stuNav .snH span{max-width:78px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #stuNav .snX{display:none}
 #stuNav .snMore{flex:1 0 64px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:11px;font-weight:700;color:#56645f;padding:4px 2px;text-align:center}
 #stuNav .snMore em{font-style:normal;font-size:20px}
 #stuNav .snMore.on{color:#0b5d55;background:#e3f1ee}
 #stuNav{overflow-x:hidden}
 #stuNav .snCat.on .snH,#stuNav .snHome.on{color:#0b5d55;background:#e3f1ee}
 body.stu #stuDadus{bottom:62px}
 #stuHist{position:fixed;right:10px;bottom:72px;z-index:50}
 #stuHist .stuHb{background:#0b5d55;border-color:#07443e;min-width:44px;min-height:44px;box-shadow:0 2px 8px rgba(0,0,0,.25)}
 #stuHist .stuHb:disabled{opacity:1;background:#9db8b3;border-color:#9db8b3}
 body.stu #lmFreshBar{bottom:76px!important}
}
@media print{#stuNav,#stuSheet,#stuHist{display:none!important}body.stu{padding:0!important}}`;
  const st = document.createElement('style'); st.id = 'lmsmStudioCss'; st.textContent = css; document.head.appendChild(st);

  const ST = { tools: {}, open: '', cur: '', home: false, dv: '', landed: false };   // tools: seletór → naran (husi butaun loos)
  const on = () => !!(S.token && S.boot && (S.boot.role === 'ADMIN' || S.boot.role === 'OC') && S.view !== 'login');
  const isAdm = () => S.boot && S.boot.role === 'ADMIN';
  // Naran butaun la ho kontadór (badge: elementu ho númeru de'it)
  const cleanLbl = b => { const c = b.cloneNode(true); c.querySelectorAll('*').forEach(x => { if (/^\s*\d*\s*$/.test(x.textContent) || /\[object Object\]/.test(x.textContent)) x.remove(); });
    return c.textContent.replace(/\[object Object\]/g, '').replace(/\s+/g, ' ').trim(); };

  // Hanoin butaun tab sira (naran + seletór) bainhira sira iha ekran
  function learn() {
    const t = app.querySelector('.tabs'); if (!t || !t.querySelector('[data-at]')) return false;
    let ch = false; ST.cur = '';
    CATS.forEach(c => (c.sel || []).forEach(s => {
      const b = t.querySelector(s); if (!b) return;
      const lb = cleanLbl(b); if (ST.tools[s] !== lb) { ST.tools[s] = lb; ch = true; }
      if (!b.classList.contains('ghost') && !ST.dv && !ST.home) ST.cur = s;
    }));
    return ch;
  }
  const items = c => c.pages ? (window[c.mod] && (!c.adm || (isAdm() && !window.LMSM_RO)) ? c.pages.map(p => ({ id: 'p:' + p[0], lbl: p[1]() })) : []) : c.dadus ? DADUS.filter(d => !d[3] || isAdm()).map(d => ({ id: 'd:' + d[0], lbl: d[1] + ' ' + d[2] }))
    : c.sel.filter(s => ST.tools[s]).map(s => ({ id: s, lbl: ST.tools[s] }));
  const catOfId = id => CATS.find(c => id.indexOf('d:') === 0 ? c.dadus : id.indexOf('p:') === 0 ? !!(c.pages && c.pages.some(pg => 'p:' + pg[0] === id)) : (c.sel || []).indexOf(id) > -1);

  // ───── molok / tuir mai (istória browser) ─────
  // Ekran ida-idak rai iha history.state ({id, i, u}); URL la muda. u = konta: istória ema seluk nian la uza.
  const MAXK = 'lmsmStuMax';
  const me = () => String((S.boot && (S.boot.email || (S.boot.juror && S.boot.juror.name))) || '');
  const hst = () => { const h = history.state && history.state.stu; return h && h.u === me() ? h : null; };
  const hMax = () => { try { return Number(sessionStorage.getItem(MAXK)) || 0; } catch (e) { return 0; } };
  function note(id) {
    try {
      const h = hst(); if (h && h.id === id) return;
      const i = h ? h.i + 1 : 0;
      history[h ? 'pushState' : 'replaceState']({ stu: { id: id, i: i, u: me() } }, '');
      sessionStorage.setItem(MAXK, String(i));
    } catch (e) { self.lmsmErr && lmsmErr(e, 'studio:note'); }
  }
  // Loke ekran husi istória (la rejista fali). Ferramenta ne'ebé la iha ona (papél muda) → Studio.
  function restore(h) {
    const c = h && h.id !== 'home' ? catOfId(h.id) : null;
    if (!c || (!c.sel && !items(c).some(x => x.id === h.id))) return home(true);
    return go(h.id, true);
  }
  window.addEventListener('popstate', () => {
    if (!on()) return;
    ['#t10Pv #pvX', '#t10Db #dbX', '#modal #mNo'].forEach(q => { const b = document.querySelector(q); if (b) b.click(); });
    restore(hst());
  });
  const histBtns = () => `<button type="button" class="stuHb" data-hb="-1" title="${E(L('Fila', 'Back', 'Voltar'))}" aria-label="${E(L('Fila', 'Back', 'Voltar'))}">◀</button><button type="button" class="stuHb" data-hb="1" title="${E(L('Tuir mai', 'Next', 'Seguinte'))}" aria-label="${E(L('Tuir mai', 'Next', 'Seguinte'))}">▶</button>`;
  function paintHist(yes) {
    let b = document.getElementById('stuHist');
    if (!yes) { if (b) b.remove(); return; }
    const who = document.getElementById('who');
    if (!b && who) { b = document.createElement('span'); b.id = 'stuHist'; who.before(b); }
    const h = hst(), i = h ? h.i : 0, m = hMax();
    [b, document.getElementById('sdHist')].forEach(x => {
      if (!x) return;
      const html = histBtns(); if (x.dataset.h !== html) { x.dataset.h = html; x.innerHTML = html; x.querySelectorAll('[data-hb]').forEach(y => y.onclick = () => history.go(Number(y.dataset.hb))); }
      x.querySelector('[data-hb="-1"]').disabled = i < 1; x.querySelector('[data-hb="1"]').disabled = i >= m;
    });
  }

  // ───── loke ferramenta ─────
  let goN = 0;   // klik lalais: de'it ekran ikus mak loke
  function wait(sel, ms) {
    return new Promise(res => { const t0 = Date.now(); (function k() { const b = app.querySelector('.tabs ' + sel); if (b || Date.now() - t0 > ms) return res(b); setTimeout(k, 80); })(); });
  }
  async function go(id, hist) {
    closeSheet();
    if (id.indexOf('d:') === 0) return dadus(id.slice(2), hist);
    const n = ++goN; ST.und = id; if (hist !== true) note(id);
    if (id.indexOf('p:') === 0) { closeDadus(); ST.home = false; if (window.lmsmKolega && (id === 'p:kol' || id === 'p:ped')) window.lmsmKolega.render(app, id.slice(2)); else if (window.lmsmAI && id === 'p:ai') window.lmsmAI.render(app); else if (window.lmsmHareeAdm && id === 'p:hr') window.lmsmHareeAdm.render(app); else if (window.lmsmNotisiaAdm && id === 'p:not') window.lmsmNotisiaAdm.render(app); return paint(); }
    closeDadus(); ST.home = false;
    let b = app.querySelector('.tabs ' + id);
    // Butaun tab seidauk iha (ex. husi 🏠 Studio): hatudu bar tab de'it atu módulu sira tau sira-nia butaun, depois klik.
    // Uluk showTab('res') desenha lista Rezultadu tomak uluk (render dala rua kada klik).
    if (!b && typeof roleTabs === 'function') { app.innerHTML = roleTabs('res'); if (typeof bindAdminTabs === 'function') bindAdminTabs(); b = await wait(id, 3000); if (n !== goN) return; }
    if (!b && typeof showTab === 'function') { showTab('res'); b = await wait(id, 3000); if (n !== goN) return; }
    if (b) { b.click(); scrollTo(0, 0); }
    paint();
  }

  // ───── Sentru Dadus iha laran aplikasaun ─────
  function dadus(v, hist) {
    goN++; if (hist !== true) note('d:' + v);
    ST.dv = v; ST.home = false;
    let w = document.getElementById('stuDadus');
    if (w && w.dataset.tok !== String(S.token || '')) { w.remove(); w = null; }   // login foun: loke fali ho sesaun foun
    if (!w) {
      // Sesaun hanesan (tab ida-ne'e): Sentru Dadus tama kedas
      try { sessionStorage.setItem('lmsmDadus', JSON.stringify({ t: S.token, r: S.boot.role, e: S.boot.email || '' })); } catch (e) { self.lmsmErr && lmsmErr(e, 'studio:136'); }
      w = document.createElement('div'); w.id = 'stuDadus'; w.dataset.tok = String(S.token || '');
      w.innerHTML = `<div class="sdBar"><i id="sdHist" style="display:inline-flex;gap:6px"></i><b>🗂️ Sentru Dadus</b><span id="sdV"></span><button type="button" id="sdX" title="Taka">✕</button></div><iframe title="Sentru Dadus" src="dadus.html?emb=1#${encodeURIComponent(v)}"></iframe>`;
      document.body.appendChild(w);
      w.querySelector('#sdX').onclick = () => { if (!ST.und || ST.und === 'home') return home(); closeDadus(); note(ST.und); paint(); };   // fila ba ekran iha kotuk
    } else {
      // Sentru Dadus nakloke ona (subar de'it): troka ekran laran, la karrega fali pájina tomak
      w.hidden = false;
      try { const cw = w.querySelector('iframe').contentWindow;
        if (decodeURIComponent(cw.location.hash.slice(1)) === v && cw.LMSM_D && cw.LMSM_D.show) cw.LMSM_D.show(v); else cw.location.replace(cw.location.href.split('#')[0] + '#' + encodeURIComponent(v)); } catch (e) { self.lmsmErr && lmsmErr(e, 'studio:145'); }
    }
    const d = DADUS.find(x => x[0] === v); w.querySelector('#sdV').textContent = d ? d[1] + ' ' + d[2] : '';
    document.body.classList.add('sdOpen');
    paint();
  }
  // Taka Sentru Dadus: subar de'it (atu loke fali lalais, la karrega dadus no biblioteka fali). full=true (logout) → hasai.
  function closeDadus(full) { ST.dv = ''; const w = document.getElementById('stuDadus'); if (w) { if (full) w.remove(); else w.hidden = true; } document.body.classList.remove('sdOpen'); }

  // ───── 🏠 Studio (pájina inisiu) ─────
  function home(hist) {
    goN++; ST.und = 'home'; if (hist !== true) note('home');
    closeDadus(); closeSheet(); ST.home = true;
    if (typeof hideBar === 'function') try { hideBar(); } catch (e) { self.lmsmErr && lmsmErr(e, 'studio:157'); }
    S.view = 'studio';
    // Web públiku taka (2026-12-13): dala ida, server hasai post hotu no taka fali file ne'ebé loke ona
    if (isAdm() && !localStorage.getItem('lmsmWebTaka') && typeof api === 'function') api('takaWebPubliku').then(r => { if (r && r.ok) localStorage.setItem('lmsmWebTaka', '1'); }).catch(e => { self.lmsmErr && lmsmErr(e, 'studio:160'); });
    const nm = (S.boot.juror && S.boot.juror.name) || '';
    app.innerHTML = `<div class="card top stuHero"><h1>🏠 Studio LMSM</h1>
      <p class="muted" style="margin:0">${E(L('Bondia', 'Welcome', 'Bem-vindo'))}${nm ? ', <b>' + E(nm) + '</b>' : ''} · ${isAdm() ? 'Admin' : L('Komisaun Organizadora', 'Organizing Committee', 'Comissão Organizadora')}</p>
      <p class="muted" style="margin:6px 0 0">${E(L('Ferramenta hotu iha fatin ida. Hili ida atu hahú.', 'All your tools in one place. Pick one to start.', 'Todas as ferramentas num só lugar. Escolha uma para começar.'))}</p></div>
      <div class="stuGrid">${CATS.map(c => { const it = items(c); if (!it.length) return '';
        return `<section class="card stuCat"><h2>${c.i} ${E(c.l())}</h2><div class="stuTiles">${it.map(x => `<button type="button" data-go="${E(x.id)}">${E(x.lbl)}</button>`).join('')}</div></section>`; }).join('')}</div>`;
    app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
    scrollTo(0, 0); paint();
  }

  // ───── menu (sorin / okos) ─────
  function closeSheet() { const s = document.getElementById('stuSheet'); if (s) s.remove(); }
  function sheet(c) {
    closeSheet();
    const s = document.createElement('div'); s.id = 'stuSheet';
    s.innerHTML = `<div class="ssBox"><div class="ssHd"><b>${c.i} ${E(c.l())}</b><button aria-label="Taka" type="button" data-x>✕</button></div>
      ${items(c).map(x => `<button type="button" class="ssIt ${x.id === activeId() ? 'on' : ''}" data-go="${E(x.id)}">${E(x.lbl)}</button>`).join('') || '<p class="muted">–</p>'}</div>`;
    s.onclick = e => { if (e.target === s || e.target.hasAttribute('data-x')) closeSheet(); };
    s.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
    document.body.appendChild(s);
  }
  function moreSheet() {
    closeSheet();
    const act = activeId(), ac = act && act !== 'home' ? catOfId(act) : null;
    const ex = CATS.filter(c => MAIN.indexOf(c.k) < 0 && items(c).length);
    const s = document.createElement('div'); s.id = 'stuSheet';
    s.innerHTML = `<div class="ssBox"><div class="ssHd"><b>⋯ ${E(L('Seluk', 'More', 'Mais'))}</b><button aria-label="Taka" type="button" data-x>✕</button></div>
      ${ex.map(c => `<button type="button" class="ssIt ${ac === c ? 'on' : ''}" data-cat2="${c.k}">${c.i} ${E(c.l())}</button>`).join('') || '<p class="muted">–</p>'}</div>`;
    s.onclick = e => { if (e.target === s || e.target.hasAttribute('data-x')) closeSheet(); };
    s.querySelectorAll('[data-cat2]').forEach(b => b.onclick = () => sheet(CATS.find(z => z.k === b.dataset.cat2)));
    document.body.appendChild(s);
  }
  const activeId = () => ST.dv ? 'd:' + ST.dv : ST.home ? 'home' : S.view === 'kolega' ? 'p:kol' : S.view === 'kolPed' ? 'p:ped' : S.view === 'ai' ? 'p:ai' : S.view === 'hr' ? 'p:hr' : S.view === 'not' ? 'p:not' : ST.cur;
  function paint() {
    const yes = on();
    document.body.classList.toggle('stu', yes); paintHist(yes);
    let nav = document.getElementById('stuNav');
    if (!yes) { if (nav) nav.remove(); closeDadus(true); closeSheet(); return; }
    if (!nav) { nav = document.createElement('aside'); nav.id = 'stuNav'; nav.setAttribute('aria-label', 'Studio'); document.body.appendChild(nav); }
    const act = activeId(), ac = act && act !== 'home' ? catOfId(act) : null;
    if (ac && ST.lastAct !== act) ST.open = ac.k;   // kategoria ativu loke rasik
    ST.lastAct = act;
    const q = (nav.querySelector('#stuQ') || {}).value || '';
    const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const html = `<button type="button" class="snHome ${act === 'home' ? 'on' : ''}" data-home>🏠 <span>Studio</span></button>
      <input id="stuQ" type="search" placeholder="🔎 ${E(L('Buka ferramenta…', 'Find a tool…', 'Procurar ferramenta…'))}" value="${E(q)}">
      ${CATS.map(c => { const it = items(c).filter(x => !q || norm(x.lbl).indexOf(norm(q)) > -1); if (!it.length) return '';
        const op = q || ST.open === c.k;
        return `<div class="snCat ${ac === c ? 'on' : ''} ${op ? 'op' : ''} ${MAIN.indexOf(c.k) < 0 ? 'snX' : ''}"><button type="button" class="snH" data-cat="${c.k}"><em>${c.i}</em><span class="lg">${E(c.l())}</span><span class="sh">${E(c.s)}</span></button>
          <div class="snIt">${it.map(x => `<button type="button" class="${x.id === act ? 'on' : ''}" data-go="${E(x.id)}">${E(x.lbl)}</button>`).join('')}</div></div>`; }).join('')}
      <button type="button" class="snMore ${ac && MAIN.indexOf(ac.k) < 0 ? 'on' : ''}" data-more><em>⋯</em><span>${E(L('Seluk', 'More', 'Mais'))}</span></button>`;
    if (nav.dataset.h === html) return;
    const hadFocus = document.activeElement && document.activeElement.id === 'stuQ';
    nav.dataset.h = html; nav.innerHTML = html;
    nav.querySelector('[data-home]').onclick = home;
    const mb = nav.querySelector('[data-more]'); if (mb) mb.onclick = moreSheet;
    nav.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
    nav.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => {
      const c = CATS.find(z => z.k === b.dataset.cat);
      if (innerWidth < 1000) return sheet(c);
      ST.open = ST.open === c.k ? '' : c.k; paint();
    });
    const qi = nav.querySelector('#stuQ');
    qi.oninput = paint;
    qi.onkeydown = e => { if (e.key === 'Enter') { const b = nav.querySelector('[data-go]'); if (b) b.click(); } };
    if (hadFocus) { qi.focus(); qi.setSelectionRange(qi.value.length, qi.value.length); }
  }

  // ───── observa ekran ─────
  let rq = 0;
  function run() {
    if (rq) return;
    rq = requestAnimationFrame(() => {
      rq = 0;
      try {
        if (S.loggedOut && history.state && history.state.stu) history.replaceState(null, '');   // sai ona: login tuir mai hahú iha Studio
        if (!S.token) { ST.landed = false; ST.home = false; ST.tools = {}; ST.und = ''; }
        if (S.view !== 'studio') ST.home = false;
        learn();
        // Primeiru ekran depois tama: Studio
        if (on() && !ST.landed && app.querySelector('.tabs [data-at]')) {
          ST.landed = true;   // tab adisionál sira tama iha kotuk: hein uitoan molok hatudu Studio
          setTimeout(() => { learn(); if (on() && S.view === 'oc') { const h = hst(); if (h) restore(h); else home(); } else paint(); }, 900); return;
        }
        paint();
      } catch (e) { console.warn('LMSM studio', e); }
    });
  }
  new MutationObserver(run).observe(app, { childList: true, subtree: true });
  window.addEventListener('resize', () => { if (innerWidth >= 1000) closeSheet(); });
  setInterval(run, 1500);   // papél / lian muda
  run();
  window.lmsmStudio = { home: home, go: go, dadus: dadus };
})();
