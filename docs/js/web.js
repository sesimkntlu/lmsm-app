/* LMSM – WEB PÚBLIKU (la presiza login). Hatudu de'it post ne'ebé Admin publika husi Studio (getFeed).
 * Stories (leten) · feed · jogu · lian 3 (Tetun / English / Português). Link ba post ida: web.html#<slug>. */
(function () {
  const $ = s => document.querySelector(s);
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = {
    tet: { sub: 'Siénsia no Matemátika · Timor-Leste', all: 'Hotu', games: '🎮 Jogu no esplora', quiz: 'Kuis Siénsia', quizS: 'Koko Ita-nia matenek', map: 'Istória LMSM', mapS: 'Mapa 2014 – 2026', more: 'Lee tan', less: 'Badak', share: 'Fahe', copied: 'Link kopia ona', empty: 'Seidauk iha post. Fila mai fali lalais!', err: 'La konsege karrega. Haree internet no koko fali.', retry: '↻ Koko fali', req: '🔐 Download ho pedidu', reqSoon: 'Pedidu download sei loke lalais', ft: 'Organiza husi Ministériu Edukasaun no KNTLU', app: '🔑 Aplikasaun LMSM (Júri / Komisaun)',
      tipu: { anunsiu: '📢 Anúnsiu', relatoriu: '📑 Relatóriu', atividade: '🔬 Atividade', jogu: '🎮 Jogu', story: '📱 Story', reel: '🎬 Reel' } },
    en: { sub: 'Science and Mathematics · Timor-Leste', all: 'All', games: '🎮 Games and explore', quiz: 'Science Quiz', quizS: 'Test what you know', map: 'LMSM History', mapS: 'Map 2014 – 2026', more: 'Read more', less: 'Show less', share: 'Share', copied: 'Link copied', empty: 'No posts yet. Come back soon!', err: 'Could not load. Check your internet and try again.', retry: '↻ Try again', req: '🔐 Download on request', reqSoon: 'Download requests open soon', ft: 'Organised by the Ministry of Education and KNTLU', app: '🔑 LMSM app (Jury / Committee)',
      tipu: { anunsiu: '📢 Announcement', relatoriu: '📑 Report', atividade: '🔬 Activity', jogu: '🎮 Game', story: '📱 Story', reel: '🎬 Reel' } },
    pt: { sub: 'Ciência e Matemática · Timor-Leste', all: 'Tudo', games: '🎮 Jogos e explorar', quiz: 'Quiz de Ciência', quizS: 'Teste o que sabe', map: 'História LMSM', mapS: 'Mapa 2014 – 2026', more: 'Ler mais', less: 'Mostrar menos', share: 'Partilhar', copied: 'Link copiado', empty: 'Ainda não há publicações. Volte em breve!', err: 'Não foi possível carregar. Verifique a internet e tente outra vez.', retry: '↻ Tentar outra vez', req: '🔐 Download a pedido', reqSoon: 'Pedidos de download em breve', ft: 'Organizado pelo Ministério da Educação e KNTLU', app: '🔑 App LMSM (Júri / Comissão)',
      tipu: { anunsiu: '📢 Anúncio', relatoriu: '📑 Relatório', atividade: '🔬 Atividade', jogu: '🎮 Jogo', story: '📱 Story', reel: '🎬 Reel' } }
  };
  let LANG = 'tet'; try { LANG = localStorage.getItem('lmsm_lang') || 'tet'; } catch (e) { }
  if (!T[LANG]) LANG = 'tet';
  const t = k => T[LANG][k];
  const W = { items: null, f: '', err: '' };
  const STORY = ['story', 'reel', 'anunsiu'];
  const seen = () => { try { return JSON.parse(localStorage.getItem('lmsmSeen') || '[]'); } catch (e) { return []; } };
  const markSeen = id => { try { const s = seen(); if (s.indexOf(id) < 0) { s.push(id); localStorage.setItem('lmsmSeen', JSON.stringify(s.slice(-200))); } } catch (e) { } };
  const dt = s => { if (!s) return ''; const d = new Date(String(s).slice(0, 10) + 'T00:00:00'); return isNaN(d) ? '' : d.toLocaleDateString(LANG === 'en' ? 'en-GB' : 'pt-PT', { day: 'numeric', month: 'short', year: 'numeric' }); };
  function toast(m) { const x = document.createElement('div'); x.className = 'toast'; x.textContent = m; document.body.appendChild(x); setTimeout(() => x.remove(), 2200); }

  function chrome() {
    document.documentElement.lang = LANG; $('#lang').value = LANG;
    $('#sub').textContent = t('sub'); $('#ft').textContent = t('ft'); $('#ftApp').textContent = t('app');
  }
  async function load() {
    W.err = ''; draw();
    try { const r = await window.LMSM_API.call('getFeed', [LANG === 'tet' ? 'tet' : LANG]); W.items = (r && r.items) || []; }
    catch (e) { W.err = String((e && e.message) || e); W.items = W.items || null; }
    draw(); openHash();
  }
  function draw() {
    chrome();
    const it = W.items;
    // stories
    const st = (it || []).filter(x => STORY.indexOf(x.tipu) > -1).slice(0, 15), sn = seen();
    $('#stories').innerHTML = st.map((x, i) => `<button class="st ${sn.indexOf(x.id) > -1 ? 'seen' : ''}" data-s="${i}" title="${E(x.titulu)}"><span class="ring"><span ${x.img ? `style="background-image:url('${E(x.img)}')"` : ''}>${x.img ? '' : E((T[LANG].tipu[x.tipu] || '📢').split(' ')[0])}</span></span><b>${E(x.titulu)}</b></button>`).join('');
    $('#stories').style.display = st.length ? '' : 'none';
    $('#stories').querySelectorAll('[data-s]').forEach(b => b.onclick = () => viewer(st, +b.dataset.s));
    // filtru
    const tps = it ? Object.keys(T[LANG].tipu).filter(k => it.some(x => x.tipu === k)) : [];
    $('#chips').innerHTML = tps.length > 1 ? [['', t('all')]].concat(tps.map(k => [k, T[LANG].tipu[k]])).map(c => `<button data-f="${c[0]}" class="${W.f === c[0] ? 'on' : ''}">${E(c[1])}</button>`).join('') : '';
    $('#chips').querySelectorAll('[data-f]').forEach(b => b.onclick = () => { W.f = b.dataset.f; draw(); });
    // feed
    const games = `<h3 style="margin:6px 2px 8px">${t('games')}</h3><div class="games"><a class="game" href="kuis.html"><em>🧪</em><span><b>${t('quiz')}</b><small>${t('quizS')}</small></span></a><a class="game" href="istoria.html"><em>🗺️</em><span><b>${t('map')}</b><small>${t('mapS')}</small></span></a></div>`;
    if (!it) { $('#feed').innerHTML = W.err ? `<div class="empty">⚠️ ${E(t('err'))}<br><br><button class="btn" id="rt">${t('retry')}</button></div>${games}` : '<div class="sk"></div><div class="sk"></div>'; const r = $('#rt'); if (r) r.onclick = load; return; }
    const list = it.filter(x => !W.f || x.tipu === W.f);
    $('#feed').innerHTML = (list.length ? list.map(x => `<article class="post" id="p-${E(x.slug || x.id)}">
      ${x.img ? `<div class="img" role="img" aria-label="${E(x.titulu)}" style="background-image:url('${E(x.img)}')"></div>` : ''}
      <div class="bd"><div class="meta"><span class="chip">${E(T[LANG].tipu[x.tipu] || x.tipu)}</span><span>${E(dt(x.data))}</span>${x.lian && x.lian !== LANG ? `<span>· ${E({ en: 'English', tet: 'Tetun', pt: 'Português' }[x.lian] || '')}</span>` : ''}</div>
        <h2>${E(x.titulu)}</h2>${x.testu ? `<div class="tx">${E(x.testu)}</div><button class="more" hidden>${t('more')}</button>` : ''}
        <div class="ac"><button class="btn" data-sh="${E(x.slug || x.id)}">🔗 ${t('share')}</button>${x.vis === 'rekere' ? `<button class="btn" disabled title="${E(t('reqSoon'))}">${t('req')}</button>` : ''}</div></div></article>`).join('')
      : `<div class="empty">${E(t('empty'))}</div>`) + (W.f ? '' : games);
    $('#feed').querySelectorAll('.tx').forEach(tx => { const m = tx.nextElementSibling; if (tx.scrollHeight > tx.clientHeight + 4) { m.hidden = false; m.onclick = () => { tx.classList.toggle('open'); m.textContent = tx.classList.contains('open') ? t('less') : t('more'); }; } });
    $('#feed').querySelectorAll('[data-sh]').forEach(b => b.onclick = () => share(b.dataset.sh));
  }
  async function share(slug) {
    const it = (W.items || []).find(x => (x.slug || x.id) === slug), url = location.href.split('#')[0] + '#' + encodeURIComponent(slug);
    if (navigator.share) { try { await navigator.share({ title: it ? it.titulu : 'LMSM', url: url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); toast(t('copied')); } catch (e) { prompt('Link', url); }
  }
  function openHash() {
    const h = decodeURIComponent(location.hash.slice(1)); if (!h || !W.items) return;
    const el = document.getElementById('p-' + h); if (el) { el.scrollIntoView({ block: 'start' }); el.style.outline = '3px solid #c99a2e'; }
  }
  // ───── story viewer ─────
  let tm = null;
  function viewer(list, i) {
    clearInterval(tm);
    let v = document.getElementById('sv'); if (!v) { v = document.createElement('div'); v.id = 'sv'; document.body.appendChild(v); }
    const x = list[i]; if (!x) { close(); return; } markSeen(x.id);
    v.innerHTML = `<div class="bars">${list.map((y, k) => `<i><b style="width:${k < i ? 100 : 0}%"></b></i>`).join('')}</div>
      <div class="top"><span>${E(T[LANG].tipu[x.tipu] || '')} · ${E(dt(x.data))}</span><button aria-label="Close" data-x>✕</button></div>
      <div class="pic" style="${x.img ? `background-image:url('${E(x.img)}')` : 'background:linear-gradient(135deg,#0b5d55,#3f5121)'}">
        <div class="cap"><h2>${E(x.titulu)}</h2><p>${E(x.testu)}</p></div><div class="nav"><div data-p></div><div data-n></div></div></div>`;
    v.querySelector('[data-x]').onclick = close;
    v.querySelector('[data-p]').onclick = () => viewer(list, Math.max(0, i - 1));
    v.querySelector('[data-n]').onclick = () => viewer(list, i + 1);
    const bar = v.querySelectorAll('.bars b')[i]; let p = 0;
    tm = setInterval(() => { p += 100 / 70; bar.style.width = Math.min(100, p) + '%'; if (p >= 100) viewer(list, i + 1); }, 100);
    document.onkeydown = e => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') viewer(list, i + 1); if (e.key === 'ArrowLeft') viewer(list, Math.max(0, i - 1)); };
  }
  function close() { clearInterval(tm); const v = document.getElementById('sv'); if (v) v.remove(); document.onkeydown = null; draw(); }

  $('#lang').onchange = e => { LANG = e.target.value; try { localStorage.setItem('lmsm_lang', LANG); } catch (x) { } W.items = null; load(); };
  window.addEventListener('hashchange', openHash);
  chrome(); load();
})();
