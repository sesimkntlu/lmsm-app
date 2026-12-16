/* ═════════ LMSM 2026 – Tambahan: INTERFASE FOUN ═════════
   Paste this whole block INSIDE Index.html, right BEFORE the last line </body>, AFTER all the other added blocks.
   Needs zz_KartaHub.gs (getFotoLMSM, dataVersion). Formuláriu avaliasaun júri la muda.
   • Ekran login: foto atividade LMSM uluk (2025 · 2024 · 2023) ho slogan, muda rasik kada segundu 5.
   • Iha aplikasaun: banner foto atividade LMSM iha leten ekran (bele taka ✕ – aplikasaun hanoin).
   • Tab Admin: 🔎 buka ferramenta (hakerek naran tab), no iha telefone tab sira bele dada (scroll) ba karuk / los.
   • Atualiza automátiku: kada segundu 40 aplikasaun husu se dadus muda (rejistu, tópiku, rezultadu, naran);
     bainhira muda, ekran atualiza rasik (la atualiza bainhira Ita hakerek hela ka janela haree loke). */
(function () {
  if (typeof S === 'undefined' || typeof call !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const app = document.getElementById('app');

  // ───── foto LMSM ─────
  const F = { items: null, p: null, i: 0 };
  function fotos() {
    if (F.items && !F.items.length && S.token && !F.tok) { F.tok = 1; F.items = null; F.p = null; }
    if (F.items) return Promise.resolve(F.items);
    try { const c = sessionStorage.getItem('lmsmFoto2'); if (c) { F.items = JSON.parse(c); if (F.items.length) return Promise.resolve(F.items); } } catch (e) { self.lmsmErr && lmsmErr(e, 'main-22:19'); }
    if (F.p) return F.p;
    F.p = call('getFotoLMSM', S.token || '').then(r => {
      F.items = (r && r.items) || [];
      try { if (F.items.length) sessionStorage.setItem('lmsmFoto2', JSON.stringify(F.items)); } catch (e) { self.lmsmErr && lmsmErr(e, 'main-22:23'); }
      return F.items;
    }).catch(() => { F.items = []; return []; });
    return F.p;
  }
  const capOf = it => it ? (it.lbl || 'LMSM') + (it.cap ? ' · ' + it.cap : '') : '';
  function show(box, n) {
    const im = box.querySelectorAll('img[data-i]'); if (!im.length) return;
    F.i = (n + im.length) % im.length;
    im.forEach((x, k) => x.classList.toggle('on', k === F.i));
    box.querySelectorAll('[data-d]').forEach((x, k) => x.classList.toggle('on', k === F.i));
    const c = box.querySelector('[data-cap]'); if (c) c.textContent = capOf(F.items[F.i]);
    const st = document.querySelectorAll('.lgStrip img'); st.forEach((x, k) => x.classList.toggle('on', k === F.i));
  }
  setInterval(() => {
    if (document.hidden || !F.items || !F.items.length) return;
    const b = document.getElementById('lgHero') || document.getElementById('lmBan'); if (b) show(b, F.i + 1);
  }, 5200);

  function loginHero() {
    if (S.view !== 'login' || document.getElementById('lgHero')) return;
    const card = app.querySelector('.card.top'), cover = card && card.querySelector('.cover'); if (!cover) return;
    const h = document.createElement('div'); h.id = 'lgHero'; h.className = 'lgHero';
    h.innerHTML = `<div class="lgShade"></div><div class="lgDots"></div><div class="lgTxt"><span class="lgK">LMSM · 2014 – 2026</span>
      <div class="lgT">Selebrasaun Loron Mundiál Siénsia no Matemátika</div><div class="lgS">“SESIM — Kaer rasik, Koko rasik, Buka rasik, mak foin hatene LOOS!”</div><div class="lgC" data-cap></div></div>`;
    card.insertBefore(h, card.firstChild);
    fotos().then(it => {
      if (!h.isConnected || !it.length) return;
      h.insertAdjacentHTML('afterbegin', it.map((x, k) => `<img data-i="${k}" src="${x.src}" alt="${E(capOf(x))}" class="${k === F.i % it.length ? 'on' : ''}">`).join(''));
      h.querySelector('.lgDots').innerHTML = it.map((x, k) => `<i data-d="${k}"></i>`).join('');
      const strip = document.createElement('div'); strip.className = 'lgStrip';
      strip.innerHTML = it.map((x, k) => `<img src="${x.src}" alt="" title="${E(capOf(x))}" data-s="${k}">`).join('');
      cover.after(strip);
      strip.querySelectorAll('[data-s]').forEach(x => x.onclick = () => show(h, +x.dataset.s));
      show(h, F.i % it.length);
    });
  }

  const BAN_VIEWS = ['start', 'home', 'oc', 'poster', 'people', 'tools', 'karta', 'part', 'partK', 'rel', 'sert', 'sko', 'fv', 'pz', 'akses', 'agenda', 'ag', 'done'];
  const banOff = () => { try { return localStorage.getItem('lmsmBan') === '0'; } catch (e) { return false; } };
  let semFoto = false;   // la iha foto: la koko tan (uluk banner tama-sai la para no ekran nonok)
  // Telefone: foto mosu automátiku dala ida loron ida de'it; depois butaun ki'ik "Hatudu foto"
  const banDia = new Date().toISOString().slice(0, 10);
  let banAgora = false, banHusu = false;
  const banHaree = () => { try { return localStorage.getItem('lmsmBanDia') === banDia; } catch (e) { return false; } };
  function banner() {
    if (semFoto || !S.token || BAN_VIEWS.indexOf(S.view) < 0 || app.querySelector('#lmBan,.lmBanOff')) return;
    const tabs = app.querySelector('.tabs'), ref = tabs ? tabs.nextSibling : app.firstChild;
    if (banOff() || (innerWidth < 760 && !banAgora && !banHusu && banHaree())) {
      const b = document.createElement('button'); b.className = 'lmBanOff'; b.textContent = '📸 Hatudu foto LMSM';
      b.onclick = () => { banHusu = true; try { localStorage.setItem('lmsmBan', '1'); } catch (e) { self.lmsmErr && lmsmErr(e, 'main-22:73'); } b.remove(); banner(); };
      app.insertBefore(b, ref); return;
    }
    if (innerWidth < 760) { banAgora = true; try { localStorage.setItem('lmsmBanDia', banDia); } catch (e) { self.lmsmErr && lmsmErr(e, 'main-22:76'); } }
    const d = document.createElement('div'); d.id = 'lmBan'; d.className = 'lmBan';
    d.innerHTML = `<div class="sh"></div><div class="tx"><b>📸 Momentu LMSM uluk</b><span>Kaer rasik, Koko rasik, Buka rasik, mak foin hatene LOOS!</span><small data-cap></small></div><button title="Taka foto" aria-label="Taka">✕</button>`;
    d.querySelector('button').onclick = () => { try { localStorage.setItem('lmsmBan', '0'); } catch (e) { self.lmsmErr && lmsmErr(e, 'main-22:79'); } d.remove(); banner(); };
    app.insertBefore(d, ref);
    fotos().then(it => {
      if (!d.isConnected) return;
      if (!it.length) { semFoto = true; d.remove(); return; }
      d.insertAdjacentHTML('afterbegin', it.map((x, k) => `<img data-i="${k}" src="${x.src}" alt="${E(capOf(x))}" loading="lazy">`).join(''));
      show(d, F.i % it.length);
    });
  }

  // ───── tab: buka ferramenta ─────
  function tabFind() {
    app.querySelectorAll('.tabs').forEach(t => {
      if (!t.querySelector('[data-at]') || t.querySelector('.tfFind')) return;
      if (t.querySelectorAll('.btn').length < 6) return;
      const i = document.createElement('input'); i.className = 'tfFind'; i.type = 'search'; i.placeholder = 'Buka ferramenta…'; i.setAttribute('aria-label', 'Buka ferramenta');
      i.oninput = () => { const q = i.value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
        t.querySelectorAll('.btn').forEach(b => b.classList.toggle('tfHide', !!q && b.textContent.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').indexOf(q) < 0)); };
      i.onkeydown = e => { if (e.key === 'Enter') { const b = t.querySelector('.btn:not(.tfHide)'); if (b) b.click(); } };
      t.insertBefore(i, t.firstChild);
      const on = t.querySelector('.btn:not(.ghost)'); if (on && on.scrollIntoView && innerWidth < 760) try { on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { self.lmsmErr && lmsmErr(e, 'main-22:99'); }
    });
  }

  // ───── atualiza automátiku ─────
  const A = { v: '', off: true, pend: false, t: 0 };
  const busyNow = () => {
    const a = document.activeElement;
    return !!(document.getElementById('pvW') || (document.getElementById('modal') && document.getElementById('modal').innerHTML.trim()) ||
      document.querySelector('.skoModal') || (a && a !== document.body && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)));
  };
  const fakeEv = b => ({ target: b, currentTarget: b, preventDefault() { }, stopPropagation() { } });
  function fresh(m) { const x = document.createElement('div'); x.className = 'lmFresh'; x.textContent = m; document.body.appendChild(x); setTimeout(() => x.remove(), 2600); }
  // Atualiza MANUÁL de'it: dadus foun → avizu ho butaun; ekran la muda rasik durante Ita uza.
  function refreshView() {
    if (!S.token || S.view === 'form' || S.view === 'login') { A.pend = false; return; }
    A.pend = false;
    if (document.getElementById('lmFreshBar')) return;
    const d = document.createElement('div'); d.id = 'lmFreshBar';
    d.style.cssText = 'position:fixed;right:14px;bottom:60px;z-index:9998;background:#0b5d55;color:#fff;padding:10px 14px;border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.3);font:600 14px system-ui,sans-serif;display:flex;gap:10px;align-items:center';
    d.innerHTML = '<span>🔄 Dadus foun iha</span>';
    const b = document.createElement('button'); b.textContent = '↻ Atualiza'; b.style.cssText = 'background:#c99a2e;color:#fff;border:0;border-radius:8px;padding:6px 12px;font:700 13px system-ui;cursor:pointer';
    b.onclick = () => { d.remove(); doRefreshView(); };
    const x = document.createElement('button'); x.textContent = '✖'; x.title = 'Taka'; x.style.cssText = 'background:transparent;color:#fff;border:0;cursor:pointer;font-size:14px';
    x.onclick = () => d.remove();
    d.appendChild(b); d.appendChild(x); document.body.appendChild(d);
  }
  async function doRefreshView() {
    if (!S.token || S.view === 'form' || S.view === 'login') { A.pend = false; return; }
    A.pend = false;
    window.dispatchEvent(new CustomEvent('lmsm:data', { detail: { v: A.v } }));
    if (S.view === 'karta' && window.lmsmKartaRender) { await window.lmsmKartaRender(true, true); fresh('🔄 Dadus foun – karta atualiza ona'); return; }
    // butaun "↻ Atualiza" iha ekran (tab adisionál)
    const cand = Array.from(app.querySelectorAll('button')).filter(b => b.offsetParent && !b.disabled && b.onclick &&
      (/(^|\s)↻|^🔄|karrega fali|atualiza dadus|atualiza lista|^atualiza$/i.test(b.textContent.trim()) || /Ref$|Reload$/.test(b.id || '')) && !/sinkron|sync|drive|rai /i.test(b.textContent));
    if (cand.length && ['oc', 'poster', 'people', 'tools', 'home', 'start', 'done'].indexOf(S.view) < 0) {
      try { await cand[0].onclick(fakeEv(cand[0])); fresh('🔄 Dadus foun – ekrán atualiza ona'); } catch (e) { self.lmsmErr && lmsmErr(e, 'main-22:135'); }
      return;
    }
    if (['oc', 'poster', 'people', 'tools', 'home', 'start', 'done'].indexOf(S.view) > -1) {
      const b = document.getElementById('btnRefresh'); if (b && b.onclick) try { await b.onclick(fakeEv(b)); } catch (e) { self.lmsmErr && lmsmErr(e, 'main-22:139'); }
    }
  }
  async function poll() {
    if (A.off || !S.token || document.hidden || S.loggedOut) return;
    let r; try { r = await api('dataVersion'); } catch (e) { if (/not found|is not defined|la hetan|dataVersion/i.test(String((e && e.message) || e))) A.off = true; return; }
    if (!r || !r.v) return;
    if (A.v && r.v !== A.v) { A.v = r.v; refreshView(); } else A.v = r.v;
  }
  setInterval(poll, 40000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(poll, 800); });

  // (atualiza automátiku kada segundu 15 hasai ona – manuál de'it)

  function run() { try { document.body.classList.toggle('lmWide', ['part', 'fv', 'pz'].indexOf(S.view) > -1); loginHero(); banner(); tabFind(); if (S.token && !A.v && !A.t) { A.t = 1; setTimeout(poll, 3000); } if (!S.token) { A.v = ''; A.t = 0; } } catch (e) { console.warn('LMSM UI', e); } }
  if (app) new MutationObserver(run).observe(app, { childList: true });
  run(); fotos();
})();
