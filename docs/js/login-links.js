/* LMSM – ekran login: área públiku interativu (12-12-2026). Uza iha aplikasaun (index.html) no Sentru Dadus (dadus.html).
   • Ilustrasaun animadu iha banner (símbolu siénsia / matemátika) – la iha foto kanorin (privasidade).
   • LMSM 2026 iha númeru (husi anúnsiu rezultadu públiku – laiha naran ema), konta animadu.
   • Kartaun "Esplora": Istória, Kuíz, Rezultadu 2026, Sentru Dadus / Aplikasaun.
   • "Ita hatene ka lae?": faktu siénsia no matemátika muda rasik (bele klik ⟳).
   • Formuláriu: 👁 hatudu / subar kódigu, avizu Caps Lock, Enter iha email → kódigu.
   Laiha dadus privadu iha ne'e – públiku de'it. */
(function () {
  'use strict';
  if (window.__lmsmLoginPlus) return; window.__lmsmLoginPlus = true;
  const isDadus = !!document.getElementById('v-login');
  function li() {
    let l = 'tet';
    try { l = (typeof LANG !== 'undefined' && LANG) || localStorage.getItem('lmsm_lang') || 'tet'; } catch (e) { self.lmsmErr && lmsmErr(e, 'login-links:14'); }
    return l === 'en' ? 1 : l === 'pt' ? 2 : 0;
  }
  const T = {
    pub: ['Ba ema hotu (la presiza login)', 'For everyone (no login needed)', 'Para todos (sem necessidade de login)'],
    num: ['LMSM 2026 iha númeru', 'LMSM 2026 in numbers', 'LMSM 2026 em números'],
    done: ['✔ Remata ho susesu · 2–5 Dezembru 2026 · Lautém', '✔ Successfully concluded · 2–5 December 2026 · Lautém', '✔ Concluído com sucesso · 2–5 de dezembro de 2026 · Lautém'],
    s: [['Tópiku avalia ona', 'Topics evaluated', 'Tópicos avaliados'], ['Tópiku pasa', 'Topics passed', 'Tópicos aprovados'], ['Taxa pasa', 'Pass rate', 'Taxa de aprovação'],
      ['Kanorin partisipa', 'Students took part', 'Alunos participantes'], ['Munisípiu', 'Municipalities', 'Municípios']],
    exp: ['Esplora', 'Explore', 'Explorar'],
    c: {
      ist: ['🗺️', ['Istória LMSM', 'LMSM history', 'História do LMSM'], ['Mapa edisaun 2014 – 2026', 'Map of editions 2014 – 2026', 'Mapa das edições 2014 – 2026'], 'istoria.html'],
      kuis: ['🧠', ['Kuíz Siénsia & Mat.', 'Science & Math quiz', 'Quiz de Ciência e Mat.'], ['Koko Ita-nia kbiit', 'Test your skills', 'Teste os seus conhecimentos'], 'kuis.html'],
      rez: ['📢', ['Rezultadu 2026', '2026 results', 'Resultados 2026'], ['Anúnsiu ofisiál no lista pasa', 'Official announcement and pass list', 'Anúncio oficial e lista de aprovados'], '#rez'],
      dad: ['📊', ['Sentru Dadus', 'Data Centre', 'Centro de Dados'], ['Admin no KO · dashboard', 'Admin & OC · dashboard', 'Admin e CO · painel'], 'dadus.html'],
      hr: ['👁', ['LMSM Haree', 'LMSM Viewer', 'LMSM Ver'], ['Galeria, tópiku, dashboard, poster', 'Gallery, topics, dashboard, posters', 'Galeria, tópicos, painel, cartazes'], 'haree.html'],
      not: ['📰', ['Notísia', 'News', 'Notícias'], ['Atividade divizaun siénsia', 'Science division activities', 'Atividades da divisão de ciências'], 'notisia.html'],
      app: ['📱', ['Aplikasaun LMSM', 'LMSM app', 'Aplicação LMSM'], ['Juri, KO no Admin', 'Jury, OC and Admin', 'Júri, CO e Admin'], 'index.html']
    },
    fact: ['💡 Ita hatene ka lae?', '💡 Did you know?', '💡 Sabia que?'], next: ['⟳ Seluk', '⟳ Another', '⟳ Outro'],
    show: ['Hatudu kódigu', 'Show code', 'Mostrar código'], hide: ['Subar kódigu', 'Hide code', 'Ocultar código'],
    caps: ['⚠ Caps Lock ativu', '⚠ Caps Lock is on', '⚠ Caps Lock ativado'],
    tema: ['Tema 2026', '2026 theme', 'Tema 2026']
  };
  const F = [
    ['Naroman husi loron presiza minutu 8 resin atu to\'o rai.', 'Sunlight takes a little over 8 minutes to reach Earth.', 'A luz do Sol demora pouco mais de 8 minutos a chegar à Terra.'],
    ['Iha foho aas, bee nakali iha temperatura ki\'ik liu: iha Ramelau (± 2 960 m) besik 90 °C.', 'On high mountains water boils at a lower temperature: on Ramelau (about 2,960 m) it is close to 90 °C.', 'Em montanhas altas a água ferve a uma temperatura mais baixa: no Ramelau (cerca de 2960 m) é perto de 90 °C.'],
    ['Loron ida iha planeta Vénus naruk liu fali tinan ida iha ne’ebá.', 'A day on Venus is longer than a year on Venus.', 'Um dia em Vénus é mais longo do que um ano em Vénus.'],
    ['Liman-fatin hexágonu iha uma-bani nian uza wax uitoan liu hodi rai mel barak liu.', 'The hexagons in a beehive use the least wax to store the most honey.', 'Os hexágonos de uma colmeia usam a menor quantidade de cera para guardar mais mel.'],
    ['Timor-Leste iha "Triángulu Korál" – área ne\'ebé iha biodiversidade tasi nian riku liu iha mundu.', 'Timor-Leste is part of the "Coral Triangle", the area with the richest marine biodiversity in the world.', 'Timor-Leste faz parte do "Triângulo de Coral", a zona com a maior biodiversidade marinha do mundo.'],
    ['Lian sai lalais dala 4 iha bee laran kompara ho iha anin.', 'Sound travels about 4 times faster in water than in air.', 'O som propaga-se cerca de 4 vezes mais depressa na água do que no ar.'],
    ['Ema bo\'ot nia isin iha ruin 206.', 'An adult human body has 206 bones.', 'O corpo humano adulto tem 206 ossos.'],
    ['π = 3,14159… – númeru ne\'e nunka remata no nunka repete.', 'π = 3.14159… – its digits never end and never repeat.', 'π = 3,14159… – os seus dígitos nunca acabam nem se repetem.'],
    ['Ai-parapa (mangróve) proteje tasi-ibun husi onda no rai karbonu barak.', 'Mangroves protect coasts from waves and store a lot of carbon.', 'Os mangais protegem a costa das ondas e armazenam muito carbono.'],
    ['Udan-ben (arku-íris) mosu bainhira naroman loron dobra no reflete iha bee-tiris laran.', 'A rainbow forms when sunlight bends and reflects inside raindrops.', 'Um arco-íris forma-se quando a luz do Sol se desvia e reflete dentro das gotas de chuva.'],
    ['Ángulu tolu iha triángulu ida nia laran soma hamutuk 180°.', 'The three angles of a triangle always add up to 180°.', 'Os três ângulos de um triângulo somam sempre 180°.'],
    ['Númeru zero (0) hanesan númeru ida dezenvolve uluk iha Índia.', 'Zero as a number was first developed in India.', 'O zero como número foi desenvolvido primeiro na Índia.']
  ];
  const STATS = [[86, ''], [45, ''], [52.3, '%'], [192, ''], [10, '']];
  const SYM = ['π', '√x', '∑', '⚛', 'e=mc²', '∞', '🧪', '🔭', '📐', '🌱', 'H₂O', '∆', '🧬', 'x²', '⚙️', '🌏'];

  const css = document.createElement('style');
  css.textContent = [
    // banner animadu
    '.lpArt{position:absolute;inset:0;overflow:hidden;pointer-events:none}',
    '.lpArt span{position:absolute;left:var(--x);top:var(--y);color:rgba(255,255,255,.22);font:700 var(--s,26px) Georgia,serif;animation:lpFloat var(--t,14s) ease-in-out infinite;animation-delay:var(--d)}',
    '@keyframes lpFloat{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-18px) rotate(8deg)}}',
    '.lpArt .lpGlow{position:absolute;width:60%;height:140%;left:-10%;top:-20%;background:radial-gradient(closest-side,rgba(226,200,117,.28),transparent);animation:lpGlow 9s ease-in-out infinite alternate}',
    '@keyframes lpGlow{to{transform:translateX(70%)}}',
    '.lpDone{display:inline-block;margin-top:8px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:3px 10px;font-size:12.5px;font-weight:700;text-shadow:none}',
    // seksaun públiku
    '#lmLinks{margin-top:16px;padding-top:14px;border-top:1px solid var(--line,#d9e1de);text-align:left}',
    '#lmLinks h2{margin:14px 0 8px;font:800 13px system-ui,sans-serif;letter-spacing:.6px;text-transform:uppercase;color:#56645f}',
    '#lmLinks h2:first-child{margin-top:0}',
    '#lpTop{margin:0 0 14px}#lpTop h2{margin:0 0 8px;font:800 13px system-ui,sans-serif;letter-spacing:.6px;text-transform:uppercase;color:#56645f}',
    '#v-login #lpTop{position:relative;z-index:1;flex:1 1 100%;max-width:1050px;margin:0 auto 18px}#v-login #lpTop h2{color:#e8f3ef}',
    '.lpStats{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}',
    '.lpStats div{background:linear-gradient(160deg,#0b5d55,#2b3612);color:#fff;border-radius:12px;padding:10px 6px;text-align:center;box-shadow:0 3px 0 #07443e}',
    '.lpStats b{display:block;font:800 22px Georgia,serif;color:#f3dc8c}',
    '.lpStats small{display:block;font-size:12px;line-height:1.2}',
    '.lpCards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}',
    '.lpCards a{display:flex;gap:10px;align-items:center;text-decoration:none;border:1.5px solid #cfe0db;background:#fff;color:#0b5d55;border-radius:14px;padding:11px 12px;box-shadow:0 3px 0 #cfe0db;transition:transform .15s,box-shadow .15s,border-color .15s}',
    '.lpCards a:hover{transform:translateY(-2px);border-color:#0b5d55;box-shadow:0 6px 14px rgba(11,93,85,.15)}',
    '.lpCards a:active{transform:translateY(2px);box-shadow:0 1px 0 #cfe0db}',
    '.lpCards i{font-style:normal;font-size:26px;line-height:1}',
    '.lpCards b{display:block;font:800 14.5px system-ui,sans-serif}',
    '.lpCards small{display:block;color:#56645f;font-size:12px;line-height:1.25}',
    '.lpFact{display:flex;gap:10px;align-items:flex-start;background:#fff8e1;border:1px solid #ecd49a;border-radius:14px;padding:11px 12px}',
    '.lpFact p{margin:0;flex:1;font-size:14.5px;line-height:1.4;color:#3b3a2a;transition:opacity .3s}',
    '.lpFact button{border:1px solid #d9b65c;background:#fff;color:#7a5b00;border-radius:10px;padding:6px 10px;font:700 13px system-ui;cursor:pointer;white-space:nowrap}',
    '.lpTema{margin-top:10px;text-align:center;font:italic 600 15px Georgia,serif;color:#0b5d55}',
    '.lpTema small{display:block;font:700 12px system-ui;letter-spacing:.8px;text-transform:uppercase;color:#8a6a1f;font-style:normal;margin-bottom:2px}',
    // formuláriu
    '.lpEye{position:relative;display:block;width:100%}.lpEye input{width:100%;box-sizing:border-box;padding-right:52px!important}',
    '.lpEye button{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:transparent;font-size:20px;cursor:pointer;padding:6px 8px;min-width:44px;min-height:44px!important}',
    '.lpCaps{color:#8a5a00;font-size:13px;margin-top:4px;display:none}.lpCaps.on{display:block}',
    // interasaun jerál
    '.card{transition:box-shadow .2s}.btn{transition:transform .08s,filter .15s}.btn:active{transform:translateY(1px)}.btn:hover{filter:brightness(1.05)}',
    '@media (max-width:560px){.lpStats{grid-template-columns:repeat(3,1fr)}.lpStats div:nth-child(n+4){grid-column:span 1}.lpStats b{font-size:20px}}',
    // Sentru Dadus
    '#v-login{flex-wrap:wrap;align-content:center}', '#v-login #lmLinks{position:relative;z-index:1;flex:1 1 100%;background:rgba(255,255,255,.96);border-radius:16px;padding:14px 16px;margin:16px auto 0;max-width:1050px;border-top:0;box-shadow:0 10px 30px rgba(0,0,0,.15)}'
  ].join('\n');
  document.head.appendChild(css);

  // ── banner ──
  function art(host) {
    if (!host || host.querySelector('.lpArt')) return;
    const a = document.createElement('div'); a.className = 'lpArt'; a.setAttribute('aria-hidden', 'true');
    a.innerHTML = '<div class="lpGlow"></div>' + SYM.map((s, i) => '<span style="--x:' + ((i * 37) % 92 + 3) + '%;--y:' + ((i * 53) % 70 + 6) + '%;--d:-' + (i % 7) * 1.7 + 's;--t:' + (11 + i % 6) + 's;--s:' + (18 + (i * 7) % 18) + 'px">' + s + '</span>').join('');
    host.insertBefore(a, host.firstChild);
    const tx = host.querySelector('.lgTxt'); if (tx && !tx.querySelector('.lpDone')) { const d = document.createElement('div'); d.className = 'lpDone'; d.dataset.lp = 'done'; tx.appendChild(d); }
  }

  // ── konta animadu ──
  function countUp(box) {
    if (box.dataset.ran) return; box.dataset.ran = '1';
    box.querySelectorAll('b[data-to]').forEach(b => {
      const to = +b.dataset.to, suf = b.dataset.suf || '', dec = to % 1 ? 1 : 0, t0 = performance.now();
      (function st(n) { const p = Math.min(1, (n - t0) / 1100), e = 1 - Math.pow(1 - p, 3);
        b.textContent = (to * e).toFixed(dec).replace('.', li() === 1 ? '.' : ',') + suf; if (p < 1) requestAnimationFrame(st); })(t0);
    });
  }

  let fi = Math.floor(Math.random() * F.length);
  function paint(box) {
    const i = li(), k = String(i); if (box.getAttribute('data-l') === k) return;
    box.setAttribute('data-l', k);
    const cards = isDadus ? ['app', 'ist', 'kuis', 'rez'] : ['hr', 'not', 'ist', 'kuis', 'rez', 'dad'];
    box.innerHTML =
      '<h2>' + T.exp[i] + ' · <span style="text-transform:none;letter-spacing:0;font-weight:600">' + T.pub[i] + '</span></h2><div class="lpCards">' +
      cards.map(c => { const d = T.c[c]; return '<a href="' + d[3] + '"' + (c === 'rez' ? ' data-prf="1"' : '') + '><i aria-hidden="true">' + d[0] + '</i><span><b>' + d[1][i] + '</b><small>' + d[2][i] + '</small></span></a>'; }).join('') + '</div>' +
      '<h2>' + T.fact[i] + '</h2><div class="lpFact"><p data-fact></p><button type="button" data-fn>' + T.next[i] + '</button></div>' +
      '<div class="lpTema"><small>' + T.tema[i] + ' · UNESCO</small>“Common ground through science diplomacy”</div>';
    const rz = box.querySelector('[data-prf]');
    if (rz) rz.onclick = e => { e.preventDefault(); if (window.LMSM_PR) window.LMSM_PR.openFinal(undefined, ['tet', 'en', 'pt'][li()]); };
    box.querySelector('[data-fn]').onclick = () => { factHold = true; fact(box, 1); };   // ema klik ⟳ → la muda rasik tan
    fact(box, 0);
  }
  // LMSM 2026 iha númeru – iha leten ekran login
  function top(el) {
    const i = li(), k = String(i); if (el.getAttribute('data-l') === k) return;
    el.setAttribute('data-l', k); delete el.dataset.ran;
    el.innerHTML = '<h2>' + T.num[i] + '</h2><div class="lpStats">' + STATS.map((s, n) => '<div><b data-to="' + s[0] + '" data-suf="' + s[1] + '">0</b><small>' + T.s[n][i] + '</small></div>').join('') + '</div>';
    setTimeout(() => countUp(el), 250);
  }
  function fact(box, step) {
    const p = box.querySelector('[data-fact]'); if (!p) return;
    fi = (fi + step + F.length) % F.length; p.style.opacity = 0;
    setTimeout(() => { p.textContent = F[fi][li()]; p.style.opacity = 1; }, step ? 180 : 0);
  }
  // muda rasik kada 12 s – maibé la muda bainhira ema lee (rato ka fokus iha laran), hafoin ema klik ⟳, ka ho "reduce motion"
  let factHold = false; const rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  setInterval(() => { const b = document.getElementById('lmLinks'); const f = b && b.querySelector('.lpFact');
    if (b && f && !document.hidden && !factHold && !(rm && rm.matches) && !f.matches(':hover,:focus-within')) fact(b, 1); }, 12000);

  // ── formuláriu ──
  function form() {
    const code = document.getElementById('lCode'), email = document.getElementById('lEmail'); if (!code || code.dataset.lp) return;
    code.dataset.lp = '1'; const i = li();
    const w = document.createElement('div'); w.className = 'lpEye'; code.parentNode.insertBefore(w, code); w.appendChild(code);
    const b = document.createElement('button'); b.type = 'button'; b.textContent = '👁'; b.title = T.show[i]; b.setAttribute('aria-label', T.show[i]); b.setAttribute('aria-pressed', 'false');
    b.onclick = () => { const sh = code.type === 'password'; code.type = sh ? 'text' : 'password'; b.textContent = sh ? '🙈' : '👁'; const l = sh ? T.hide[li()] : T.show[li()]; b.title = l; b.setAttribute('aria-label', l); b.setAttribute('aria-pressed', String(sh)); code.focus(); };
    w.appendChild(b);
    const c = document.createElement('div'); c.className = 'lpCaps'; c.textContent = T.caps[i]; w.after(c);
    const caps = e => { try { c.classList.toggle('on', !!(e.getModifierState && e.getModifierState('CapsLock'))); } catch (x) { self.lmsmErr && lmsmErr(x, 'login-links:158'); } };
    code.addEventListener('keydown', caps); code.addEventListener('keyup', caps);
    if (email) email.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); code.focus(); } });
  }

  setInterval(() => {
    const i = li();
    if (isDadus) {
      const v = document.getElementById('v-login'); if (!v || v.hidden) return;
      let box = document.getElementById('lmLinks');
      if (!box) { box = document.createElement('div'); box.id = 'lmLinks'; (v.querySelector('.lg-wrap') || v).after(box); }
      let tp = document.getElementById('lpTop');
      if (!tp) { tp = document.createElement('div'); tp.id = 'lpTop'; const w = v.querySelector('.lg-wrap'); if (w) w.before(tp); else v.prepend(tp); }
      top(tp); paint(box); form(); return;
    }
    const go = document.getElementById('lGo'), box0 = document.getElementById('lmLinks');
    if (!go) { if (box0) box0.remove(); const t0 = document.getElementById('lpTop'); if (t0) t0.remove(); return; }
    const card = go.closest('.card');
    if (card) {
      let tp = document.getElementById('lpTop');
      const ref = card.querySelector('#lgHero'), want = ref ? ref.nextSibling : card.firstChild;
      if (!tp) { tp = document.createElement('div'); tp.id = 'lpTop'; }
      if (tp.parentNode !== card || tp.previousSibling !== (ref || null)) card.insertBefore(tp, ref ? ref.nextSibling : card.firstChild);
      top(tp);
    }
    let box = box0;
    if (!box) { const card = go.closest('.card') || go.parentNode; if (!card) return; box = document.createElement('div'); box.id = 'lmLinks'; card.appendChild(box); }
    paint(box); form();
    const h = document.getElementById('lgHero'); if (h) { art(h); const d = h.querySelector('[data-lp="done"]'); if (d && d.dataset.l !== String(i)) { d.dataset.l = String(i); d.textContent = T.done[i]; } }
  }, 600);
})();
