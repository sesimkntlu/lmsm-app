/* LMSM – WEB PÚBLIKU (la presiza login). Hatudu de'it post ne'ebé Admin publika husi Studio (getFeed).
 * Stories (leten) · feed · jogu · lian 3 (Tetun / English / Português). Link ba post ida: web.html#<slug>. */
(function () {
  const $ = s => document.querySelector(s);
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = {
    tet: { open: 'Loke file', sub: 'Siénsia no Matemátika · Timor-Leste', all: 'Hotu', games: '🎮 Jogu no esplora', quiz: 'Kuis Siénsia', quizS: 'Koko Ita-nia matenek', map: 'Istória LMSM', mapS: 'Mapa 2014 – 2026', more: 'Lee tan', less: 'Badak', share: 'Fahe', copied: 'Link kopia ona', empty: 'Seidauk iha post. Fila mai fali lalais!', err: 'La konsege karrega. Haree internet no koko fali.', retry: '↻ Koko fali', req: '🔐 Download', ft: 'Organiza husi Ministériu Edukasaun no KNTLU', app: '🔑 Aplikasaun LMSM (Júri / Komisaun)',
      tipu: { anunsiu: '📢 Anúnsiu', relatoriu: '📑 Relatóriu', atividade: '🔬 Atividade', jogu: '🎮 Jogu', story: '📱 Story', reel: '🎬 Reel' } },
    en: { open: 'Open file', sub: 'Science and Mathematics · Timor-Leste', all: 'All', games: '🎮 Games and explore', quiz: 'Science Quiz', quizS: 'Test what you know', map: 'LMSM History', mapS: 'Map 2014 – 2026', more: 'Read more', less: 'Show less', share: 'Share', copied: 'Link copied', empty: 'No posts yet. Come back soon!', err: 'Could not load. Check your internet and try again.', retry: '↻ Try again', req: '🔐 Download', ft: 'Organised by the Ministry of Education and KNTLU', app: '🔑 LMSM app (Jury / Committee)',
      tipu: { anunsiu: '📢 Announcement', relatoriu: '📑 Report', atividade: '🔬 Activity', jogu: '🎮 Game', story: '📱 Story', reel: '🎬 Reel' } },
    pt: { open: 'Abrir ficheiro', sub: 'Ciência e Matemática · Timor-Leste', all: 'Tudo', games: '🎮 Jogos e explorar', quiz: 'Quiz de Ciência', quizS: 'Teste o que sabe', map: 'História LMSM', mapS: 'Mapa 2014 – 2026', more: 'Ler mais', less: 'Mostrar menos', share: 'Partilhar', copied: 'Link copiado', empty: 'Ainda não há publicações. Volte em breve!', err: 'Não foi possível carregar. Verifique a internet e tente outra vez.', retry: '↻ Tentar outra vez', req: '🔐 Download', ft: 'Organizado pelo Ministério da Educação e KNTLU', app: '🔑 App LMSM (Júri / Comissão)',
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
      ${x.img ? `<a href="${E(x.file || x.img.replace(/&sz=w\d+/, '&sz=w2400'))}" target="_blank" rel="noopener"><img class="img" loading="lazy" alt="${E(x.titulu)}" src="${E(x.img)}"></a>` : ''}
      <div class="bd"><div class="meta"><span class="chip">${E(T[LANG].tipu[x.tipu] || x.tipu)}</span><span>${E(dt(x.data))}</span>${x.lian && x.lian !== LANG ? `<span>· ${E({ en: 'English', tet: 'Tetun', pt: 'Português' }[x.lian] || '')}</span>` : ''}</div>
        <h2>${E(x.titulu)}</h2>${x.testu ? `<div class="tx">${E(x.testu)}</div><button class="more" hidden>${t('more')}</button>` : ''}
        <div class="ac"><button class="btn" data-sh="${E(x.slug || x.id)}">🔗 ${t('share')}</button>${x.file ? `<a class="btn" href="${E(x.file)}" target="_blank" rel="noopener">📄 ${t('open')}</a>` : ''}${x.vis === 'rekere' ? `<button class="btn pri" data-rq="${E(x.id)}">${t('req')}</button>` : ''}</div></div></article>`).join('')
      : `<div class="empty">${E(t('empty'))}</div>`) + (W.f ? '' : games);
    $('#feed').querySelectorAll('.tx').forEach(tx => { const m = tx.nextElementSibling; if (tx.scrollHeight > tx.clientHeight + 4) { m.hidden = false; m.onclick = () => { tx.classList.toggle('open'); m.textContent = tx.classList.contains('open') ? t('less') : t('more'); }; } });
    $('#feed').querySelectorAll('[data-sh]').forEach(b => b.onclick = () => share(b.dataset.sh));
    $('#feed').querySelectorAll('[data-rq]').forEach(b => b.onclick = () => gate((W.items || []).find(x => x.id === b.dataset.rq)));
  }
  // ───── download ho pedidu email ─────
  const GT = {
    tet: { h: '🔐 Download', em: 'Ita-nia email', go: 'Kontinua', code: 'Kódigu 6 númeru husi email', ok: 'Download', sent: 'Ami haruka ona kódigu ba Ita-nia email (válidu minutu 15). Haree mós Spam.', pend: 'Obrigadu! Ita-nia pedidu to\'o ona Admin. Bainhira aprova, Ita simu email no bele fila mai download.', done: 'Download hahú ona ✅', drive: 'Ficheiru boot: fahe ona ho Ita-nia email iha Google Drive. Loke link:', close: 'Taka',
      e: { EMAIL_LA_LOOS: 'Email la loos.', BARAK_LIU: 'Pedidu barak liu. Koko fali iha oras ida.', KUOTA_EMAIL: 'Ohin la bele haruka email tan. Koko fali aban.', KODIGU_REMATA: 'Kódigu remata ka uza ona. Husu kódigu foun.', KODIGU_BLOKE: 'Kódigu sala dala barak. Husu kódigu foun.', KODIGU_SALA: 'Kódigu sala. Tentativa hela:', TOKEN_REMATA: 'Tempu remata. Koko fali.', POST_LA_IHA: 'Ficheiru ne\'e la disponivel.' } },
    en: { h: '🔐 Download', em: 'Your email', go: 'Continue', code: '6-digit code from the email', ok: 'Download', sent: 'We sent a code to your email (valid for 15 minutes). Check Spam too.', pend: 'Thank you! Your request has reached the Admin. Once approved, you will get an email and can come back to download.', done: 'Download started ✅', drive: 'Large file: shared with your email in Google Drive. Open the link:', close: 'Close',
      e: { EMAIL_LA_LOOS: 'Invalid email.', BARAK_LIU: 'Too many requests. Try again in an hour.', KUOTA_EMAIL: 'No more emails can be sent today. Try again tomorrow.', KODIGU_REMATA: 'Code expired or already used. Ask for a new code.', KODIGU_BLOKE: 'Too many wrong codes. Ask for a new code.', KODIGU_SALA: 'Wrong code. Tries left:', TOKEN_REMATA: 'Time ran out. Try again.', POST_LA_IHA: 'This file is not available.' } },
    pt: { h: '🔐 Download', em: 'O seu email', go: 'Continuar', code: 'Código de 6 dígitos do email', ok: 'Descarregar', sent: 'Enviámos um código para o seu email (válido 15 minutos). Veja também o Spam.', pend: 'Obrigado! O seu pedido chegou ao Admin. Quando for aprovado, receberá um email e poderá voltar para descarregar.', done: 'Download iniciado ✅', drive: 'Ficheiro grande: partilhado com o seu email no Google Drive. Abra o link:', close: 'Fechar',
      e: { EMAIL_LA_LOOS: 'Email inválido.', BARAK_LIU: 'Demasiados pedidos. Tente daqui a uma hora.', KUOTA_EMAIL: 'Hoje não é possível enviar mais emails. Tente amanhã.', KODIGU_REMATA: 'Código expirado ou já usado. Peça um novo código.', KODIGU_BLOKE: 'Demasiados códigos errados. Peça um novo código.', KODIGU_SALA: 'Código errado. Tentativas restantes:', TOKEN_REMATA: 'O tempo acabou. Tente outra vez.', POST_LA_IHA: 'Este ficheiro não está disponível.' } }
  };
  function gErr(e) { const m = String((e && e.message) || e), g = GT[LANG].e, k = Object.keys(g).find(x => m.indexOf(x) === 0); if (!k) return m; return g[k] + (k === 'KODIGU_SALA' ? ' ' + (m.split(':')[1] || '') : ''); }
  function gate(x) {
    if (!x) return; const g = GT[LANG];
    let v = document.getElementById('gt'); if (!v) { v = document.createElement('div'); v.id = 'gt'; document.body.appendChild(v); }
    const em0 = (() => { try { return localStorage.getItem('lmsmGateEm') || ''; } catch (e) { return ''; } })();
    v.innerHTML = `<div class="gtBox" role="dialog" aria-modal="true"><div class="gtHd"><b>${g.h}</b><button data-x aria-label="${g.close}">✕</button></div><p class="gtT">${E(x.titulu)}</p>
      <div id="gtS1"><label>${g.em}<input id="gtEm" type="email" autocomplete="email" autocapitalize="off" value="${E(em0)}"></label><button class="btn pri" id="gtGo">${g.go}</button></div>
      <div id="gtS2" hidden><p class="gtI">${g.sent}</p><label>${g.code}<input id="gtCd" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></label><button class="btn pri" id="gtOk">⬇️ ${g.ok}</button></div>
      <p id="gtMsg" class="gtI"></p></div>`;
    const msg = m => { v.querySelector('#gtMsg').textContent = m; }, busy = (b, on) => { b.disabled = on; };
    v.onclick = e => { if (e.target === v || e.target.hasAttribute('data-x')) v.remove(); };
    v.querySelector('#gtGo').onclick = async ev => {
      const em = v.querySelector('#gtEm').value.trim(); msg(''); busy(ev.target, true);
      try { try { localStorage.setItem('lmsmGateEm', em); } catch (e) { }
        const r = await window.LMSM_API.call('gateRequest', [em, x.id]);
        if (r.status === 'kodigu') { v.querySelector('#gtS1').hidden = true; v.querySelector('#gtS2').hidden = false; v.querySelector('#gtCd').focus(); }
        else { v.querySelector('#gtS1').hidden = true; msg(g.pend); }
      } catch (e) { msg(gErr(e)); } finally { busy(ev.target, false); }
    };
    v.querySelector('#gtOk').onclick = async ev => {
      const em = v.querySelector('#gtEm').value.trim(), cd = v.querySelector('#gtCd').value.trim(); msg(''); busy(ev.target, true);
      try {
        const k = await window.LMSM_API.call('gateVerify', [em, x.id, cd]), f = await window.LMSM_API.call('gateDownload', [k.token]);
        if (f.b64) {
          const bin = atob(f.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
          const url = URL.createObjectURL(new Blob([u8], { type: f.mime || 'application/octet-stream' })), a = document.createElement('a');
          a.href = url; a.download = f.naran || 'LMSM'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
          v.querySelector('#gtS2').hidden = true; msg(g.done);
        } else if (f.url) { v.querySelector('#gtS2').hidden = true; v.querySelector('#gtMsg').innerHTML = E(g.drive) + ` <a href="${E(f.url)}" target="_blank" rel="noopener">${E(f.naran)}</a>`; }
      } catch (e) { msg(gErr(e)); } finally { busy(ev.target, false); }
    };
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
