/* ═════════ LMSM - SESIM - KNTLU – Tambahan foun (03-12-2026) ═════════
   🎬 Media: 🎞 Video LMSM (full screen) · 🖼 Galeria LMSM (album, upload) · 🎬 Kria video husi foto (muzika orijinál) · 📐 Formatu LMSM
   📝 Relatóriu Automátiku (Finál · Loroloron · Field Visit · Júri) → Word / PDF formál.
   "Hadia" → "Hadia" iha aplikasaun tomak. Needs zz_Media.gs, zz_RelatoriuAuto.gs, FormatuLMSM.html. Paste right BEFORE </body>. */
(function () {
  if (typeof S === 'undefined' || typeof api !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const staff = () => S.token && S.boot && (S.boot.role === 'ADMIN' || S.boot.role === 'OC');
  const adm = () => S.token && S.boot && S.boot.role === 'ADMIN';
  const say = m => { if (typeof toast === 'function') toast(m); };
  const err = e => say('⚠️ ' + ((e && e.message) || e));
  const LS = { get: k => { try { return localStorage.getItem('lmsm_' + k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem('lmsm_' + k, v); } catch (e) { self.lmsmErr && lmsmErr(e, 'sesim:12'); } } };
  const M = { sub: 'vid', vids: null, albums: null, alb: null, page: 0, fotos: null, sel: [], selMode: false, ra: { tipu: LS.get('raTipu') || 'final', d: null } };
  window.lmsmSel = M.sel;

  // ═════════ "Hadia" → "Hadia" (testu iha ekran de'it; dokumentu la muda) ═════════
  const RX = /\b(EDITA|Edita|edita)\b/g, REP = m => m === 'EDITA' ? 'HADIA' : m === 'Edita' ? 'Hadia' : 'hadia';
  const SKIP = 'script,style,textarea,[contenteditable],.pvBody,.docx-wrapper,svg,.mdFrm';
  function hadia(root) {
    if (typeof LANG !== 'undefined' && LANG !== 'tet') return;
    root = root || document.body; if (!root || !root.querySelectorAll) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => !n.parentElement || n.parentElement.closest(SKIP) || !/dita/i.test(n.nodeValue) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const L = []; while (w.nextNode()) L.push(w.currentNode);
    L.forEach(n => { const v = n.nodeValue.replace(RX, REP); if (v !== n.nodeValue) n.nodeValue = v; });
    root.querySelectorAll('[title],[placeholder],[aria-label]').forEach(el => ['title', 'placeholder', 'aria-label'].forEach(a => { const v = el.getAttribute(a); if (v && /dita/i.test(v)) { const x = v.replace(RX, REP); if (x !== v) el.setAttribute(a, x); } }));
  }
  if (window.lmsmTrDict) Object.assign(window.lmsmTrDict, { 'Hadia': ['Edit', 'Editar'], '✏️ Hadia': ['✏️ Edit', '✏️ Editar'], '🎬 Media': ['🎬 Media', '🎬 Média'], '📝 Auto Relatóriu': ['📝 Auto report', '📝 Relatório automático'] });
  let hT = 0; new MutationObserver(() => { clearTimeout(hT); hT = setTimeout(() => { try { hadia(); } catch (e) { self.lmsmErr && lmsmErr(e, 'sesim:28'); } }, 60); }).observe(document.body, { childList: true, subtree: true });

  // ═════════ Tab ═════════
  function addTabs() {
    if (!staff()) return;
    document.querySelectorAll('#app .tabs').forEach(t => {
      if (!t.querySelector('[data-at]')) return;
      if (!t.querySelector('[data-md]')) { const b = document.createElement('button'); b.className = 'btn ' + (S.view === 'media' ? '' : 'ghost'); b.setAttribute('data-md', '1'); b.textContent = '🎬 Media'; b.onclick = () => { renderMedia(); scrollTo(0, 0); }; t.appendChild(b); }
      if (adm() && !t.querySelector('[data-ra]')) { const b = document.createElement('button'); b.className = 'btn ' + (S.view === 'relauto' ? '' : 'ghost'); b.setAttribute('data-ra', '1'); b.textContent = '📝 Relatóriu Auto'; b.onclick = () => { renderRA(); scrollTo(0, 0); }; t.appendChild(b); }
    });
  }
  function shell(view, inner) {
    S.view = view; if (typeof hideBar === 'function') hideBar();
    const app = document.getElementById('app');
    app.innerHTML = (typeof roleTabs === 'function' ? roleTabs(view) : '') + inner;
    if (typeof bindAdminTabs === 'function') bindAdminTabs();
    addTabs();
    app.querySelectorAll('.tabs .btn').forEach(b => { if (!b.matches(view === 'media' ? '[data-md]' : '[data-ra]')) b.classList.add('ghost'); else b.classList.remove('ghost'); });
    return app;
  }
  const b64u8 = b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  const blobB64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(blob); });
  const dl = (href, name) => { const a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 800); };
  const fs = el => { const f = el.requestFullscreen || el.webkitRequestFullscreen || el.webkitEnterFullscreen; if (f) try { f.call(el); } catch (e) { self.lmsmErr && lmsmErr(e, 'sesim:51'); } };
  const lbClose = () => { const x = document.getElementById('mdLb'); if (x) x.remove(); if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(e => { self.lmsmErr && lmsmErr(e, 'sesim:52'); }); };
  document.addEventListener('keydown', e => { const lb = document.getElementById('mdLb'); if (!lb) return; if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowRight' && lb.next) lb.next(); if (e.key === 'ArrowLeft' && lb.prev) lb.prev(); });

  // ═════════ 🎬 MEDIA ═════════
  const SUBS = [['vid', '🎞 Video LMSM'], ['gal', '🖼 Galeria LMSM'], ['mk', '🎬 Kria vídeo husi foto'], ['fmt', '📐 Formatu LMSM']];
  function renderMedia(sub) {
    if (sub) M.sub = sub;
    const app = shell('media', `<div class="card top"><h1>🎬 Media LMSM</h1>
      <p class="muted" style="margin:0">Vídeo, foto atividade LMSM tinan-tinan, kria vídeo husi foto ho múzika orijinál, no guia Formatu LMSM.</p>
      <div class="mdSub">${SUBS.map(s => `<button class="btn sm ${M.sub === s[0] ? '' : 'ghost'}" data-ms="${s[0]}">${s[1]}</button>`).join('')}</div></div>
      <div id="mdBody"></div>`);
    app.querySelectorAll('[data-ms]').forEach(b => b.onclick = () => renderMedia(b.dataset.ms));
    ({ vid: vidView, gal: galView, mk: mkView, fmt: fmtView })[M.sub]();
  }
  const body = () => document.getElementById('mdBody');
  const spin = t => `<div class="card center"><div class="spin"></div>${E(t || 'Karrega…')}</div>`;

  // ───── 🎞 Video ─────
  async function vidView(force) {
    const B = body(); if (!B) return;
    if (!M.vids || force) { B.innerHTML = spin('Karrega video…'); try { M.vids = await api('vidList'); } catch (e) { B.innerHTML = '<div class="card hint">⚠️ ' + E(e.message || e) + '<br><small>Presiza zz_Media.gs (Deploy ▸ New version).</small></div>'; return; } }
    if (S.view !== 'media' || M.sub !== 'vid') return;
    const V = M.vids.items, A = M.vids.admin;
    B.innerHTML = `${A ? `<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <label class="btn sm" style="cursor:pointer">⬆ Upload video<input type="file" id="mdVf" accept="video/*" hidden></label>
        <button class="btn sm ghost" id="mdYt">▶ Aumenta link YouTube</button>
        <a class="btn sm ghost" href="${E(M.vids.folder)}" target="_blank" rel="noopener">📁 Folder “Video LMSM” (Drive)</a>
        <button class="btn sm ghost" id="mdVr">↻ Atualiza</button></div>
        <div id="mdUp" class="muted" style="margin-top:6px;font-size:13px">Vídeo boot mós bele (haruka pedasuk-pedasuk). Ka hatama rasik file MP4 ba folder “Video LMSM” iha Drive ▸ LMSM 2026.</div></div>` : ''}
      ${V.length ? `<div class="mdGrid">${V.map((v, i) => `<div class="mdCard" data-vi="${i}"><div class="im">${v.kind === 'yt' ? `<img src="${E(v.thumb)}" alt="">` : `<img src="https://drive.google.com/thumbnail?id=${E(v.id)}&sz=w640" alt="" onerror="this.remove()">`}<div class="pl">▶</div></div>
          <div class="tx"><b>${E(v.name)}</b><span>${v.kind === 'yt' ? 'YouTube' : E(v.mb) + ' MB'}</span></div>${A ? `<button class="del" data-vd="${E(v.id)}" title="Hasai">🗑</button>` : ''}</div>`).join('')}</div>`
        : '<div class="card center muted">Seidauk iha vídeo. Admin bele upload vídeo (ezemplu “LMSM 2014–2025 video v6”) ka hatama ba folder “Video LMSM”.</div>'}`;
    B.querySelectorAll('[data-vi]').forEach(c => c.onclick = e => { if (e.target.closest('[data-vd]')) return; play(V[Number(c.dataset.vi)]); });
    B.querySelectorAll('[data-vd]').forEach(b => b.onclick = async () => { if (!confirm('Hasai vídeo ne’e? (ba lixu Drive)')) return; try { M.vids = await api('vidHamoos', b.dataset.vd); vidView(); } catch (e) { err(e); } });
    if (!A) return;
    document.getElementById('mdVr').onclick = () => vidView(true);
    document.getElementById('mdYt').onclick = async () => {
      const u = prompt('Link YouTube:'); if (!u) return; const t = prompt('Títulu video:', 'Video LMSM') || 'Video LMSM';
      try { M.vids = await api('vidLinkAdd', t, u); vidView(); } catch (e) { err(e); }
    };
    document.getElementById('mdVf').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      const st = document.getElementById('mdUp');
      try { await upFile(f, f.name, 'video', p => { st.innerHTML = `⬆ Upload ${E(f.name)} – ${p}%<div class="mdProg"><i style="width:${p}%"></i></div>`; }); say('✅ Video upload ona'); vidView(true); }
      catch (x) { st.textContent = '⚠️ ' + (x.message || x); }
    };
  }
  async function upFile(blob, name, dest, prog) {
    const CH = 8 * 1024 * 1024, total = blob.size;
    const s = await api('vidUpStart', name, blob.type || 'video/mp4', total, dest);
    let pos = 0;
    while (pos < total) {
      const b64 = await blobB64(blob.slice(pos, Math.min(total, pos + CH)));
      const r = await api('vidUpChunk', s.uri, b64, pos, total);
      if (r.done) { prog && prog(100); return r; }
      pos = r.next; prog && prog(Math.round(pos / total * 100));
    }
  }
  function play(v) {
    lbClose();
    const lb = document.createElement('div'); lb.className = 'mdLb'; lb.id = 'mdLb';
    lb.innerHTML = `<div class="tp"><b>🎞 ${E(v.name)}</b><button id="mdFs">⛶ Full screen</button>${v.dl ? `<a href="${E(v.dl)}" target="_blank" rel="noopener">⬇</a>` : ''}<button aria-label="Taka" id="mdX">✕</button></div>
      <div class="st"><iframe src="${E(v.src)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>`;
    document.body.appendChild(lb);
    lb.querySelector('#mdX').onclick = lbClose;
    lb.querySelector('#mdFs').onclick = () => fs(lb);
  }

  // ───── 🖼 Galeria ─────
  async function galView(force) {
    const B = body(); if (!B) return;
    if (M.alb) return albView();
    if (!M.albums || force) { B.innerHTML = spin('Karrega album… (dala uluk bele naruk uitoan)'); try { M.albums = await api('galAlbums'); } catch (e) { B.innerHTML = '<div class="card hint">⚠️ ' + E(e.message || e) + '</div>'; return; } }
    if (S.view !== 'media' || M.sub !== 'gal' || M.alb) return;
    const A = M.albums.albums;
    B.innerHTML = `<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b style="flex:1">🖼 Album ${A.length} · foto ${A.reduce((s, a) => s + a.n, 0)}</b>
        <button class="btn sm" id="mdAl">➕ Album foun</button><button class="btn sm ghost" id="mdAr">↻ Atualiza</button></div>
        <p class="muted" style="margin:6px 0 0;font-size:13px">Album “Galeria LMSM” (ezemplu LMSM 2026) bele simu foto foun. Album tinan uluk husi folder foto LMSM iha Drive.</p></div>
      ${selBar()}
      <div class="mdGrid">${A.map((a, i) => `<div class="mdCard" data-ai="${i}"><div class="im">${a.cover ? `<img src="${a.cover}" alt="">` : '📷'}</div>
        <div class="tx"><b>${E(a.name)}</b><span>${a.n} foto${a.up ? ' · ⬆ bele upload' : ''}</span></div></div>`).join('')}</div>`;
    bindSel();
    B.querySelectorAll('[data-ai]').forEach(c => c.onclick = () => { M.alb = A[Number(c.dataset.ai)]; M.page = 0; M.fotos = null; albView(); });
    document.getElementById('mdAr').onclick = () => galView(true);
    document.getElementById('mdAl').onclick = async () => { const n = prompt('Naran album foun:', 'LMSM ' + new Date().getFullYear()); if (!n) return;
      try { await api('galAlbumAdd', n); galView(true); } catch (e) { err(e); } };
  }
  function selBar() {
    return M.sel.length ? `<div class="mdBar"><b>☑ Foto hili: ${M.sel.length}</b><button class="btn sm" data-sb="mk">🎬 Kria video</button>${adm() ? '<button class="btn sm" data-sb="ra">📝 Uza iha relatóriu</button>' : ''}<button class="btn sm" data-sb="clr">✕ Hamoos hili</button></div>` : '';
  }
  function bindSel() {
    document.querySelectorAll('[data-sb]').forEach(b => b.onclick = () => {
      if (b.dataset.sb === 'clr') { M.sel.length = 0; M.selMode = false; renderMedia(); }
      else if (b.dataset.sb === 'mk') renderMedia('mk'); else renderRA();
    });
  }
  async function albView() {
    const B = body(), a = M.alb;
    if (!M.fotos) { B.innerHTML = spin('Karrega foto ' + a.name + '…'); try { M.fotos = await api('galFotos', a.id, M.page); } catch (e) { B.innerHTML = '<div class="card hint">⚠️ ' + E(e.message || e) + '</div>'; return; } }
    if (S.view !== 'media' || M.sub !== 'gal' || M.alb !== a) return;
    const F = M.fotos, on = id => M.sel.some(x => x.id === id);
    B.innerHTML = `<div class="card ${M.selMode ? 'mdSelOn' : ''}" id="mdAlb"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <button class="btn sm ghost" id="mdBk">← Album</button><b style="flex:1;font-size:17px">${E(a.name)} <span class="muted" style="font-weight:500">· foto ${F.total}</span></b>
        ${a.up ? '<label class="btn sm" style="cursor:pointer">⬆ Upload foto<input type="file" id="mdPf" accept="image/*" multiple hidden></label>' : ''}
        <button class="btn sm ${M.selMode ? '' : 'ghost'}" id="mdSm">☑ ${M.selMode ? 'Remata hili' : 'Hili foto (video / relatóriu)'}</button></div>
        <div id="mdPu" class="muted" style="font-size:13px;margin:6px 0"></div>
        <div class="mdPh">${F.items.map((x, i) => `<div class="t ${on(x.id) ? 'on' : ''}" data-pi="${i}">${x.thumb ? `<img src="${x.thumb}" alt="" loading="lazy">` : ''}<span class="ck">✓</span></div>`).join('') || '<p class="muted">Seidauk iha foto.</p>'}</div>
        ${F.pages > 1 ? `<div style="display:flex;gap:8px;justify-content:center;margin-top:12px;align-items:center"><button class="btn sm ghost" id="mdPp" ${F.page ? '' : 'disabled'}>‹ Uluk</button><span>Pájina ${F.page + 1} / ${F.pages}</span><button class="btn sm ghost" id="mdPn" ${F.page + 1 < F.pages ? '' : 'disabled'}>Tuirmai ›</button></div>` : ''}
      </div>${selBar()}`;
    bindSel();
    const go = p => { M.page = p; M.fotos = null; albView(); scrollTo(0, 0); };
    document.getElementById('mdBk').onclick = () => { M.alb = null; galView(); };
    document.getElementById('mdSm').onclick = () => { M.selMode = !M.selMode; albView(); };
    const pp = document.getElementById('mdPp'), pn = document.getElementById('mdPn');
    if (pp) pp.onclick = () => go(F.page - 1); if (pn) pn.onclick = () => go(F.page + 1);
    B.querySelectorAll('[data-pi]').forEach(t => t.onclick = () => {
      const x = F.items[Number(t.dataset.pi)];
      if (M.selMode) { const k = M.sel.findIndex(z => z.id === x.id); if (k > -1) M.sel.splice(k, 1); else M.sel.push({ id: x.id, thumb: x.thumb, name: x.name }); albView(); return; }
      photo(F.items, Number(t.dataset.pi));
    });
    const pf = document.getElementById('mdPf');
    if (pf) pf.onchange = async e => {
      const files = Array.from(e.target.files || []), st = document.getElementById('mdPu'); let ok = 0, bad = [];
      for (let i = 0; i < files.length; i++) {
        st.innerHTML = `⬆ Upload foto ${i + 1} / ${files.length}…<div class="mdProg"><i style="width:${Math.round(i / files.length * 100)}%"></i></div>`;
        try { const j = await shrink(files[i], 2000, 0.86); await api('galUpload', a.id, files[i].name.replace(/\.[^.]+$/, '') + '.jpg', j, 'image/jpeg'); ok++; }
        catch (x) { bad.push(files[i].name); }
      }
      st.textContent = '✅ Foto ' + ok + ' upload ona' + (bad.length ? ' · ⚠️ la konsege: ' + bad.join(', ') + ' (HEIC: troka ba JPG uluk)' : '');
      a.n += ok; M.albums = null; M.fotos = null; setTimeout(albView, 900);
    };
  }
  async function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Imajen la loke')); i.src = src; }); }
  async function shrink(file, max, q) {
    let src; try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { src = await loadImg(URL.createObjectURL(file)); }
    const w = src.width, h = src.height, k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', q).split(',')[1];
  }
  function photo(items, i) {
    lbClose();
    const lb = document.createElement('div'); lb.className = 'mdLb'; lb.id = 'mdLb';
    const can = adm() && M.alb && M.alb.up;
    lb.innerHTML = `<div class="tp"><b id="mdLt"></b><button aria-label="Ekrán tomak" id="mdFs">⛶</button><button aria-label="Download" id="mdDl">⬇</button>${can ? '<button aria-label="Hamoos" id="mdDe">🗑</button>' : ''}<button aria-label="Taka" id="mdX">✕</button></div>
      <div class="st"><img id="mdLi" alt=""><button aria-label="Molok" class="nv l" id="mdLp">‹</button><button aria-label="Tuir mai" class="nv r" id="mdLn">›</button></div>`;
    document.body.appendChild(lb);
    const img = lb.querySelector('#mdLi'); let cur = null;
    const show = async k => {
      i = (k + items.length) % items.length; const x = items[i];
      lb.querySelector('#mdLt').textContent = (i + 1) + ' / ' + items.length + ' · ' + x.name;
      img.src = x.thumb || ''; cur = x;
      try { const r = await api('galFoto', x.id, 1600); if (cur === x && r.src) { img.src = r.src; x.big = r.src; } } catch (e) { self.lmsmErr && lmsmErr(e, 'sesim:205'); }
    };
    lb.next = () => show(i + 1); lb.prev = () => show(i - 1);
    lb.querySelector('#mdLn').onclick = lb.next; lb.querySelector('#mdLp').onclick = lb.prev;
    lb.querySelector('#mdX').onclick = lbClose; lb.querySelector('#mdFs').onclick = () => fs(lb);
    lb.querySelector('#mdDl').onclick = () => dl(cur.big || cur.thumb, cur.name.replace(/\.[^.]+$/, '') + '.jpg');
    let sx = 0; lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) (d < 0 ? lb.next : lb.prev)(); });
    const de = lb.querySelector('#mdDe');
    if (de) de.onclick = async () => { if (!confirm('Hasai foto ne’e? (ba lixu Drive)')) return; try { await api('galHamoos', cur.id); lbClose(); M.fotos = null; M.albums = null; albView(); } catch (e) { err(e); } };
    show(i);
  }

  // ───── 🎬 Kria video husi foto (muzika orijinál, kria iha aparellu) ─────
  const MOODS = { alegre: { l: '🎉 Alegre – selebrasaun', bpm: 104, prog: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], root: 60, perc: 2 },
    kalma: { l: '🌿 Kalma – natureza / field visit', bpm: 76, prog: [[9, 12, 16], [5, 9, 12], [0, 4, 7], [7, 11, 14]], root: 57, perc: 0 },
    inspira: { l: '🚀 Inspirasaun – siénsia', bpm: 92, prog: [[5, 9, 12], [7, 11, 14], [4, 7, 11], [9, 12, 16]], root: 59, perc: 1 } };
  function mkView() {
    const B = body(); if (!B) return;
    const o = JSON.parse(LS.get('mkOpt') || '{}');
    B.innerHTML = `<div class="card"><h3 style="margin:0 0 6px">🎬 Kria vídeo husi foto</h3>
      <p class="muted" style="margin:0 0 10px;font-size:13.5px">Aplikasaun halo vídeo slideshow ho efeitu zoom no tranzisaun, títulu LMSM no <b>múzika orijinál</b> ne’ebé kompoin automátiku iha Ita-nia aparellu (la uza múzika husi ema seluk – livre husi plájiu). Rezultadu: MP4 / WebM.</p>
      <div class="raF">
        <div class="w"><label>📷 Foto</label><div class="raNum"><div><b>${M.sel.length}</b>hili husi 🖼 Galeria</div><div><b id="mkLn">0</b>husi Ita-nia aparellu</div></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button class="btn sm ghost" id="mkGal">🖼 Hili husi Galeria</button><label class="btn sm ghost" style="cursor:pointer">📁 Hili husi aparellu<input type="file" id="mkLoc" accept="image/*" multiple hidden></label></div></div>
        <div><label>Títulu</label><input type="text" id="mkT" value="${E(o.t || 'LMSM 2026 · Lospalos, Lautém')}"></div>
        <div><label>Sub-títulu</label><input type="text" id="mkS" value="${E(o.s || 'Komemorasaun Loron Mundiál Siénsia no Matemátika')}"></div>
        <div><label>Segundu kada foto</label><select id="mkD">${[2, 3, 4, 5, 6].map(x => `<option ${Number(o.d || 4) === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
        <div><label>Formatu</label><select id="mkF">${[['h', '16:9 – YouTube / ekrán (1280×720)'], ['v', '9:16 – Facebook Reels / TikTok (720×1280)'], ['q', '1:1 – Instagram (1080×1080)']].map(x => `<option value="${x[0]}" ${(o.f || 'h') === x[0] ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></div>
        <div><label>Múzika orijinál</label><select id="mkM">${Object.keys(MOODS).map(k => `<option value="${k}" ${(o.m || 'alegre') === k ? 'selected' : ''}>${MOODS[k].l}</option>`).concat([`<option value="" ${o.m === '' ? 'selected' : ''}>🔇 Laiha múzika</option>`]).join('')}</select></div>
        <div><label>Testu remata</label><input type="text" id="mkE" value="${E(o.e || 'SESIM — Kaer rasik, Koko rasik, Buka rasik, mak foin hatene LOOS!')}"></div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn" id="mkGo">🎬 Kria video</button><button class="btn ghost" id="mkHear">🔊 Rona múzika (5 s)</button></div>
      <div id="mkSt" class="muted" style="margin-top:8px"></div></div><div id="mkOut"></div>`;
    let local = [];
    document.getElementById('mkGal').onclick = () => { M.selMode = true; renderMedia('gal'); };
    document.getElementById('mkLoc').onchange = e => { local = Array.from(e.target.files || []); document.getElementById('mkLn').textContent = local.length; };
    const opt = () => { const v = id => document.getElementById(id).value; const x = { t: v('mkT'), s: v('mkS'), d: Number(v('mkD')), f: v('mkF'), m: v('mkM'), e: v('mkE') }; LS.set('mkOpt', JSON.stringify(x)); return x; };
    document.getElementById('mkHear').onclick = () => { const x = opt(); if (!x.m) return; const ac = new AudioContext(); music(ac, ac.destination, x.m, 5, 7); setTimeout(() => ac.close(), 5600); };
    document.getElementById('mkGo').onclick = async e => {
      const x = opt(), st = document.getElementById('mkSt');
      if (!M.sel.length && !local.length) { st.textContent = 'Hili foto uluk (Galeria ka aparellu).'; return; }
      if (typeof MediaRecorder === 'undefined') { st.textContent = '⚠️ Browser ne’e la suporta kria vídeo. Uza Chrome ka Edge.'; return; }
      e.target.disabled = true;
      try {
        const imgs = [];
        for (let i = 0; i < M.sel.length; i++) { st.innerHTML = `Karrega foto ${i + 1} / ${M.sel.length + local.length}…`; try { const r = await api('galFoto', M.sel[i].id, 1400); if (r.src) imgs.push(await loadImg(r.src)); } catch (z) { self.lmsmErr && lmsmErr(z, 'sesim:250'); } }
        for (let i = 0; i < local.length; i++) { st.innerHTML = `Karrega foto ${M.sel.length + i + 1} / ${M.sel.length + local.length}…`; try { imgs.push(await loadImg('data:image/jpeg;base64,' + await shrink(local[i], 1600, 0.9))); } catch (z) { self.lmsmErr && lmsmErr(z, 'sesim:251'); } }
        if (!imgs.length) throw new Error('Foto la karrega.');
        const out = await makeVideo(imgs, x, p => { st.innerHTML = `🎬 Kria video… ${p}% <small>(keta taka tab ne’e)</small><div class="mdProg"><i style="width:${p}%"></i></div>`; });
        const url = URL.createObjectURL(out.blob), name = (x.t || 'Video LMSM').replace(/[\\/:*?"<>|]/g, ' ').slice(0, 80) + '.' + out.ext;
        st.textContent = '✅ Video prontu – ' + Math.round(out.blob.size / 1048576 * 10) / 10 + ' MB · ' + out.sec + ' segundu';
        document.getElementById('mkOut').innerHTML = `<div class="card"><video controls playsinline style="width:100%;max-height:70vh;background:#000;border-radius:10px" src="${url}"></video>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn" id="mkDl">⬇ Download video</button>${adm() ? '<button class="btn ghost" id="mkSv">💾 Rai iha 🎞 Video LMSM</button>' : ''}<span id="mkSs" class="muted"></span></div></div>`;
        document.getElementById('mkDl').onclick = () => dl(url, name);
        const sv = document.getElementById('mkSv');
        if (sv) sv.onclick = async () => { sv.disabled = true; const ss = document.getElementById('mkSs');
          try { await upFile(new File([out.blob], name, { type: out.blob.type }), name, 'video', p => { ss.textContent = '⬆ ' + p + '%'; }); ss.textContent = '✅ Rai ona iha Video LMSM'; M.vids = null; } catch (z) { ss.textContent = '⚠️ ' + (z.message || z); sv.disabled = false; } };
      } catch (z) { st.textContent = '⚠️ ' + (z.message || z); }
      e.target.disabled = false;
    };
  }
  /** Muzika orijinál: kompozisaun automátiku (akorde + arpejiu + baixu + perkusaun) ho seed – kada video ninia melodia rasik. */
  function music(ac, out, mood, sec, seed) {
    const P = MOODS[mood] || MOODS.alegre, beat = 60 / P.bpm, t0 = ac.currentTime + 0.1;
    let sd = seed || (Date.now() % 100000); const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    const mst = ac.createGain(); mst.gain.setValueAtTime(0, t0); mst.gain.linearRampToValueAtTime(0.8, t0 + 1.5);
    mst.gain.setValueAtTime(0.8, t0 + Math.max(2, sec - 2.5)); mst.gain.linearRampToValueAtTime(0, t0 + sec); mst.connect(out);
    const cmp = ac.createDynamicsCompressor(); cmp.connect(mst);
    const note = (type, f, at, dur, vol, att, cut) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
      let n = o; if (cut) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = cut; o.connect(fl); n = fl; }
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + (att || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      n.connect(g); g.connect(cmp); o.start(at); o.stop(at + dur + 0.05); };
    const noise = (() => { const b = ac.createBuffer(1, ac.sampleRate * 0.2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })();
    const hat = at => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = 7000;
      g.gain.setValueAtTime(0.12, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.06); s.connect(f); f.connect(g); g.connect(cmp); s.start(at); s.stop(at + 0.08); };
    const kick = at => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(130, at); o.frequency.exponentialRampToValueAtTime(45, at + 0.18);
      g.gain.setValueAtTime(0.5, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.25); o.connect(g); g.connect(cmp); o.start(at); o.stop(at + 0.3); };
    const pat = [0, 1, 2, 1, 2, 0, 1, 2].map(() => Math.floor(rnd() * 3)), oct = [0, 12, 12, 0, 12, 24, 12, 0].map(v => rnd() < 0.3 ? 12 : v);
    const bars = Math.ceil(sec / (beat * 4)) + 1;
    for (let b = 0; b < bars; b++) {
      const ch = P.prog[b % P.prog.length], tb = t0 + b * beat * 4; if (tb > t0 + sec) break;
      ch.forEach(iv => { note('triangle', hz(P.root + iv - 12), tb, beat * 4.1, 0.05, 0.6, 1800); note('sawtooth', hz(P.root + iv) * 1.003, tb, beat * 4.1, 0.018, 0.8, 1200); });
      note('sine', hz(P.root + ch[0] - 24), tb, beat * 1.9, 0.22, 0.02); note('sine', hz(P.root + ch[0] - 24), tb + beat * 2, beat * 1.9, 0.18, 0.02);
      for (let s = 0; s < 8; s++) {
        const at = tb + s * beat / 2; if (P.perc === 0 && s % 2) continue;
        if (rnd() < 0.85) note(P.perc === 0 ? 'sine' : 'triangle', hz(P.root + ch[pat[s]] + oct[s]), at, beat * (P.perc === 0 ? 0.9 : 0.45), P.perc === 0 ? 0.07 : 0.09, 0.005);
        if (P.perc >= 1 && s % 2 === 1) hat(at);
        if (P.perc === 2 && s % 4 === 0) kick(at); else if (P.perc === 1 && s === 0) kick(at);
      }
    }
  }
  async function makeVideo(imgs, x, prog) {
    const SZ = { h: [1280, 720], v: [720, 1280], q: [1080, 1080] }[x.f] || [1280, 720], W = SZ[0], H = SZ[1];
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    let logo = null; try { if (typeof posterImages === 'function') { const im = await posterImages(); logo = im.wm || im.banner || null; } } catch (e) { self.lmsmErr && lmsmErr(e, 'sesim:300'); }
    const INTRO = 3.2, OUTRO = 3.6, D = x.d || 4, FADE = 0.9, total = INTRO + imgs.length * D + OUTRO;
    const ac = new (window.AudioContext || window.webkitAudioContext)(), dest = ac.createMediaStreamDestination();
    if (x.m) music(ac, dest, x.m, total + 0.3);
    const stream = new MediaStream([...c.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
    const mime = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m)) || '';
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 6e6 } : {}), parts = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
    const cover = (im, t, k) => {          // Ken Burns: zoom + muda fatin
      const z = 1.04 + 0.1 * t, s = Math.max(W / im.width, H / im.height) * z, w = im.width * s, h = im.height * s;
      const dx = k % 2 ? -(w - W) * t : -(w - W) * (1 - t), dy = -(h - H) * (k % 3 === 0 ? t : 0.5);
      g.drawImage(im, dx, dy, w, h);
    };
    const txt = (t, y, sz, col, wt) => { g.font = (wt || 700) + ' ' + sz + 'px system-ui,Segoe UI,Roboto,sans-serif'; g.fillStyle = col; g.textAlign = 'center';
      const words = String(t).split(' '), lines = []; let ln = ''; words.forEach(w => { if (g.measureText(ln + ' ' + w).width > W * 0.86 && ln) { lines.push(ln); ln = w; } else ln = ln ? ln + ' ' + w : w; }); lines.push(ln);
      lines.forEach((l, i) => g.fillText(l, W / 2, y + i * sz * 1.25)); return lines.length; };
    const card = (a, title, sub) => {
      const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0b5d55'); gr.addColorStop(1, '#2B3612'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(0, 0, W, H);
      if (logo) { const s = Math.min(W * 0.28 / logo.width, H * 0.32 / logo.height); g.drawImage(logo, (W - logo.width * s) / 2, H * 0.12, logo.width * s, logo.height * s); }
      const base = H * (logo ? 0.56 : 0.42), sz = Math.round(Math.min(W, H) * 0.07);
      const n = txt(title, base, sz, '#fff8e7'); if (sub) txt(sub, base + n * sz * 1.3 + 8, Math.round(sz * 0.5), '#e2c875', 600);
      g.globalAlpha = 1;
    };
    const frame = t => {
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      if (t < INTRO) { if (imgs[0]) cover(imgs[0], 0, 0); card(t > INTRO - FADE ? (INTRO - t) / FADE : 1, x.t, x.s); return; }
      const u = t - INTRO, k = Math.min(imgs.length - 1, Math.floor(u / D)), lt = (u - k * D) / D;
      if (u < imgs.length * D) {
        cover(imgs[k], lt, k);
        const rem = D - (u - k * D);
        if (rem < FADE && imgs[k + 1]) { g.globalAlpha = 1 - rem / FADE; cover(imgs[k + 1], 0, k + 1); g.globalAlpha = 1; }
        const gr = g.createLinearGradient(0, H * 0.78, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = gr; g.fillRect(0, H * 0.78, W, H * 0.22);
        g.font = '700 ' + Math.round(H * 0.032) + 'px system-ui'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(x.t, W * 0.04, H * 0.95);
        if (logo) { const s = H * 0.11 / logo.height; g.globalAlpha = 0.85; g.drawImage(logo, W - logo.width * s - W * 0.03, H * 0.03, logo.width * s, logo.height * s); g.globalAlpha = 1; }
        if (u > imgs.length * D - FADE) { g.globalAlpha = (u - (imgs.length * D - FADE)) / FADE; card(1, x.e || 'LMSM', 'Komisaun Nasionál Timor-Leste ba UNESCO · SESIM'); g.globalAlpha = 1; }
        return;
      }
      card(1, x.e || 'LMSM', 'Komisaun Nasionál Timor-Leste ba UNESCO · SESIM');
    };
    frame(0);
    return new Promise(res => {
      rec.onstop = () => { try { ac.close(); } catch (e) { self.lmsmErr && lmsmErr(e, 'sesim:340'); } stream.getTracks().forEach(t => t.stop()); const type = (mime || 'video/webm').split(';')[0];
        res({ blob: new Blob(parts, { type: type }), ext: type === 'video/mp4' ? 'mp4' : 'webm', sec: Math.round(total) }); };
      rec.start(500);
      const st = performance.now();
      const iv = setInterval(() => {
        const t = (performance.now() - st) / 1000;
        if (t >= total) { clearInterval(iv); frame(total); setTimeout(() => rec.stop(), 250); prog(100); return; }
        frame(t); prog(Math.round(t / total * 100));
      }, 1000 / 30);
    });
  }

  // ───── 📐 Formatu LMSM ─────
  async function fmtView() {
    const B = body(); if (!B) return;
    B.innerHTML = spin('Karrega Formatu LMSM…');
    let r; try { r = M.fmt || (M.fmt = await api('mdFormatu')); } catch (e) { B.innerHTML = '<div class="card hint">⚠️ ' + E(e.message || e) + '</div>'; return; }
    if (S.view !== 'media' || M.sub !== 'fmt') return;
    B.innerHTML = `<div class="card" id="fmtC"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><b style="flex:1">📐 Guia Formatu Mellor Prátika & Atividade Prátika (EBC · ES · Universitáriu)</b>
      <button class="btn sm ghost" id="fmtFs">⛶ Full screen</button><button class="btn sm ghost" id="fmtPr">🖨 Imprime / PDF</button></div>
      <iframe class="mdFrm" id="fmtF" title="Formatu LMSM"></iframe></div>`;
    const f = document.getElementById('fmtF'); f.srcdoc = window.lmsmFormatu ? await window.lmsmFormatu(r.html) : r.html;
    document.getElementById('fmtFs').onclick = () => fs(f);
    document.getElementById('fmtPr').onclick = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { err(e); } };
  }

  // ═════════ 📝 RELATÓRIU AUTOMÁTIKU ═════════
  const RT = { final: ['📘 Relatóriu Finál', 'Relatóriu kompletu LMSM ba Ministériu / parseiru'], loron: ['📅 Relatóriu Loroloron', 'Relatóriu ba loron ida (2 – 5 Dezembru)'],
    fv: ['🧭 Relatóriu Field Visit', 'Grupu, sítiu no aprendizajen iha Parke Nino Konis Santana'], juri: ['⚖️ Relatóriu Avaliasaun Júri', 'Tópiku, rezultadu no júri avaliadór'],
    doador: ['🤝 Relatóriu ba Parseiru', 'Ba doadór / parseiru: númeru, tabela, tinan ba tinan, susesu internasionál'], xefe: ['🧾 Rezumu Ezekutivu', 'Pájina 1–2 ba xefe: númeru xave, komparasaun, pedidu desizaun'],
    kAgradese: ['💌 Karta Agradesimentu', 'Karta formál obrigadu ba parseiru, doadór ka eskola'], kHatoo: ['📨 Karta Hato’o Relatóriu', 'Karta formál atu hato’o relatóriu / dokumentu ba xefe'],
    kLivre: ['✉️ Karta Formál', 'Karta livre ho kop KNTLU: Ita hakerek asuntu no testu'] };
  function fields(t, d) {
    const p = d.p || {}, fvG = (d.fv || []).map(g => g.name);
    const ta = (id, l, ph, def, w) => ({ id, l, ph, def: def || '', ta: true, w: w !== false });
    const inp = (id, l, def, ph) => ({ id, l, def: def || '', ph: ph || '' });
    const sel = (id, l, opts, def) => ({ id, l, sel: opts, def: def });
    const me = S.boot && S.boot.juror ? S.boot.juror.name : '';
    if (t === 'doador') return [inp('ba', 'Hato’o ba (parseiru / doadór)', '', 'Naran parseiru'), inp('projetu', 'Projetu / apoiu <small>(opsionál)</small>', ''),
      ta('rezumu', 'Informasaun adisionál ba rezumu <small>(opsionál)</small>', ''), ta('apoiu', 'Oinsá apoiu uza <small>(ida kada liña)</small>', 'Transporte kanorin husi munisípiu…'),
      ta('rezultadu', 'Rezultadu husi apoiu <small>(ida kada liña)</small>', ''), ta('dezafiu', 'Dezafiu <small>(ida kada liña)</small>', ''),
      ta('planu', 'Planu ba tinan oin <small>(ida kada liña)</small>', ''), ta('agradese', 'Agradesimentu <small>(opsionál)</small>', '')];
    if (t === 'xefe') return [inp('ba', 'Ba', 'Sekretáriu Ezekutivu KNTLU'), inp('husi', 'Husi (naran)', me), inp('husiPozisaun', 'Pozisaun', ''),
      ta('pontu', 'Pontu importante <small>(ida kada liña)</small>', ''), ta('pedidu', 'Pedidu desizaun <small>(ida kada liña)</small>', 'Aprova planu LMSM…')];
    if (t[0] === 'k') {
      const top = [inp('ref', 'Ref. <small>(opsionál)</small>', '', 'KNTLU/____/XII/' + (d.tinan || '')), inp('data', 'Data', '', 'Dili, loron ohin (automátiku)'),
        ta('ba', 'Ba <small>(naran, pozisaun, instituisaun – ida kada liña)</small>', 'Exmo. Sr. …\nDiretór …'), inp('cc', 'CC <small>(opsionál)</small>', '')];
      const end = [inp('despedida', 'Despedida', 'Ho respeitu,'), inp('asina', 'Naran ne’ebé asina', me), inp('pozisaun', 'Pozisaun', '')];
      const sau = inp('saudasaun', 'Saudasaun', 'Exmo. Sr. / Exma. Sra.,');
      if (t === 'kAgradese') return top.concat([inp('asuntu', 'Asuntu <small>(opsionál)</small>', ''), sau, ta('testu', 'Testu karta <small>(parágrafu ida kada liña)</small>', 'Ami hato’o agradesimentu ba…'),
        sel('numeru', 'Tau númeru LMSM husi dadus?', [['SIM', 'Sin – tau númeru husi aplikasaun'], ['LAE', 'Lae']], 'SIM'), ta('testu2', 'Testu ikus <small>(opsionál)</small>', '')], end);
      if (t === 'kHatoo') return top.concat([inp('dokumentu', 'Dokumentu ne’ebé hato’o', 'Relatóriu Finál LMSM ' + (d.tinan || '')), inp('asuntu', 'Asuntu <small>(opsionál)</small>', ''), sau,
        ta('testu', 'Testu karta <small>(parágrafu ida kada liña)</small>', 'Ho karta ne’e, ami hato’o…'), sel('numeru', 'Tau númeru LMSM husi dadus?', [['SIM', 'Sin – tau númeru husi aplikasaun'], ['LAE', 'Lae']], 'SIM'),
        ta('aneksu', 'Aneksu <small>(ida kada liña)</small>', '')], end);
      return top.concat([inp('asuntu', 'Asuntu', ''), sau, ta('testu', 'Testu karta <small>(parágrafu ida kada liña)</small>', ''),
        sel('numeru', 'Tau númeru LMSM husi dadus?', [['LAE', 'Lae'], ['SIM', 'Sin – tau númeru husi aplikasaun']], 'LAE')], end);
    }
    if (t === 'final') return [ta('konteztu', 'Kontestu adisionál <small>(opsionál – parágrafu ida kada liña)</small>', ''),
      ta('objetivu', 'Objetivu <small>(ida kada liña)</small>', '', 'Hasa’e interese kanorin ba siénsia no matemátika liuhusi atividade prátika\nFó fatin ba kanorin atu aprezenta no fahe sira-nia projetu\nLiga aprendizajen iha eskola ho natureza no komunidade liuhusi estudu kampo'),
      ta('loron2', 'Kuarta, 2 Dezembru <small>(atividade ida kada liña)</small>', 'Partisipante to’o iha Fuiloro\nRejistu no fahe ID kartaun…', '', false), ta('loron3', 'Kinta, 3 Dezembru', 'Field visit ba Tutuala…', '', false),
      ta('loron4', 'Sesta, 4 Dezembru', 'Serimónia ofisiál no espozisaun…', '', false), ta('loron5', 'Sábadu, 5 Dezembru', 'Entrega prémiu no fila ba munisípiu…', '', false),
      ta('susesu', 'Susesu <small>(ida kada liña)</small>', 'Partisipante hotu to’o ho seguru…', ''), ta('dezafiu', 'Dezafiu', 'Udan iha loron field visit…', ''),
      ta('rekomendasaun', 'Rekomendasaun ba tinan oin', 'Hahú rejistrasaun sedu liu…', ''), ta('parseiru', 'Parseiru / apoiante <small>(ida kada liña)</small>', 'Ministériu Edukasaun…', '')];
    if (t === 'loron') return [{ id: 'loron', l: 'Loron', sel: d.days || [], def: String(Math.min(5, Math.max(2, new Date().getDate()))) }, inp('fatin', 'Fatin', d.fatin), inp('responsavel', 'Hakerek husi', S.boot && S.boot.juror ? S.boot.juror.name : ''),
      ta('rezumu', 'Rezumu loron <small>(opsionál)</small>', 'Loron ne’e la’o di’ak tuir ajenda…'), ta('atividade', 'Atividade <small>(ida kada liña – bele hahú ho oras, ezemplu “08:00 Abertura”)</small>', '08:00 Abertura ofisiál\n09:30 – 11:00 Semináriu…'),
      inp('pKanorin', 'Kanorin prezente', p.kanorin || ''), inp('pManorin', 'Manorin prezente', p.manorin || ''), inp('pOc', 'KO no staff prezente', (p.oc || 0) + (p.staff || 0) + (p.vol || 0) || ''), inp('pKonv', 'Konvidadu', ''),
      ta('destake', 'Momentu importante', 'Vizita husi…'), ta('dezafiu', 'Dezafiu no solusaun', ''), ta('planu', 'Planu ba loron tuirmai <small>(ida kada liña)</small>', '')];
    if (t === 'fv') return [inp('data', 'Data', 'Kinta, 3 Dezembru ' + (d.tinan || '2026')), inp('fatin', 'Fatin', 'Tutuala, ' + (d.kampo || 'Parke Nasionál Nino Konis Santana')),
      ta('fvObjetivu', 'Objetivu <small>(opsionál)</small>', ''), ta('tempu', 'Kondisaun tempu no viajen', 'Grupu sai husi Fuiloro oras 06:30…')]
      .concat(fvG.map((g, i) => ta('sitiu' + (i + 1), 'Grupu ' + g + ' – saida mak kanorin observa no aprende <small>(ida kada liña)</small>', '')))
      .concat([ta('seguransa', 'Seguransa no lojístika', ''), ta('rekomendasaun', 'Rekomendasaun', '')]);
    return [inp('periodu', 'Períodu avaliasaun', 'Outubru – Novembru ' + (d.tinan || '2026')), ta('prosesu', 'Informasaun adisionál kona-ba prosesu <small>(opsionál)</small>', ''),
      ta('observasaun', 'Observasaun júri kona-ba kualidade tópiku', 'Tópiku barak liga ho moris loroloron…'), ta('rekomendasaun', 'Rekomendasaun', '')];
  }
  async function renderRA() {
    const app = shell('relauto', `<div class="card top"><h1>📝 Relatóriu Automátiku</h1>
      <p class="muted" style="margin:0">Hili tipu relatóriu, hatama informasaun badak (liña ida kada pontu) – aplikasaun hakerek relatóriu formál ho kop KNTLU, watermark LMSM, tabela husi dadus reál, foto no asinatura. Rezultadu bele haree no hadi’a uluk molok download (Word / PDF).</p></div>
      <div id="raB">${spin('Karrega dadus…')}</div>`);
    try { M.ra.d = await api('relAutoDadus'); } catch (e) { document.getElementById('raB').innerHTML = '<div class="card hint">⚠️ ' + E(e.message || e) + '<br><small>Presiza zz_RelatoriuAuto.gs.</small></div>'; return; }
    if (S.view !== 'relauto') return;
    drawRA();
  }
  function drawRA() {
    const B = document.getElementById('raB'), R = M.ra, d = R.d.d, t = R.tipu, F = fields(t, Object.assign({ days: R.d.days }, d));
    const val = f => { const v = LS.get('ra_' + t + '_' + f.id); return v == null ? f.def : v; };
    const p = d.p || {}, tt = d.t || {};
    B.innerHTML = `<div class="card"><div class="raT">${Object.keys(RT).map(k => `<button data-rt="${k}" class="${t === k ? 'on' : ''}"><b>${RT[k][0]}</b><span>${RT[k][1]}</span></button>`).join('')}</div></div>
      <div class="card"><h3 style="margin:0 0 8px">📊 Dadus automátiku husi aplikasaun <small class="muted">(to’o ${E(R.d.asof)})</small></h3>
        <div class="raNum"><div><b>${p.kanorin || 0}</b>kanorin</div><div><b>${p.feto || 0}</b>feto</div><div><b>${p.mane || 0}</b>mane</div><div><b>${p.manorin || 0}</b>manorin</div><div><b>${p.eskola || 0}</b>eskola</div>
          <div><b>${tt.total || 0}</b>tópiku</div><div><b>${tt.pasa || 0}</b>pasa</div><div><b>${tt.juri || 0}</b>júri</div><div><b>${(d.fv || []).length}</b>grupu field visit</div></div></div>
      <div class="card"><h3 style="margin:0 0 10px">${RT[t][0]} – informasaun</h3><div class="raF">
        ${F.map(f => `<div class="${f.ta && f.w ? 'w' : ''}"><label for="ra_${f.id}">${f.l}</label>${f.sel ? `<select id="ra_${f.id}" data-rf="${f.id}">${f.sel.map(o => `<option value="${o[0]}" ${val(f) === o[0] ? 'selected' : ''}>${E(o[1])}</option>`).join('')}</select>`
          : f.ta ? `<textarea id="ra_${f.id}" data-rf="${f.id}" placeholder="${E(f.ph || '')}">${E(val(f))}</textarea>` : `<input type="text" id="ra_${f.id}" data-rf="${f.id}" value="${E(val(f))}" placeholder="${E(f.ph || '')}">`}</div>`).join('')}
        ${t[0] === 'k' ? '' : `<div class="w"><label>📷 Foto dokumentasaun <small>(máximu 8)</small></label><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          ${M.sel.slice(0, 8).map(x => `<img alt="" src="${x.thumb}" style="width:64px;height:64px;object-fit:cover;border-radius:8px">`).join('')}
          <span class="muted">${M.sel.length ? M.sel.length + ' foto hili' : 'Seidauk hili foto'}</span><button class="btn sm ghost" id="raFt">🖼 Hili foto husi Galeria</button>${M.sel.length ? '<button aria-label="Taka" class="btn sm ghost" id="raFc">✕</button>' : ''}</div></div>`}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn" data-rg="docx">👁 Haree / Hadi’a (Word)</button><button class="btn ghost" data-rg="pdf">📕 PDF</button><button class="btn ghost" id="raRs">↺ Hamoos formuláriu</button>
        <span id="raM" class="muted"></span></div>
      <p class="muted" style="font-size:12.5px;margin:8px 0 0">Kópia rai iha Drive ▸ LMSM 2026 ▸ “Relatóriu Automátiku LMSM 2026”. Testu hakerek tuir dadus no informasaun ne’ebé Ita hatama – lee no hadi’a iha Word molok asina.</p></div>`;
    B.querySelectorAll('[data-rt]').forEach(b => b.onclick = () => { R.tipu = b.dataset.rt; LS.set('raTipu', R.tipu); drawRA(); });
    B.querySelectorAll('[data-rf]').forEach(el => el.oninput = el.onchange = () => LS.set('ra_' + t + '_' + el.dataset.rf, el.value));
    const ft = document.getElementById('raFt'); if (ft) ft.onclick = () => { M.selMode = true; M.sub = 'gal'; renderMedia('gal'); };
    const fc = document.getElementById('raFc'); if (fc) fc.onclick = () => { M.sel.length = 0; drawRA(); };
    document.getElementById('raRs').onclick = () => { if (!confirm('Hamoos testu hotu iha formuláriu ne’e?')) return; F.forEach(f => { try { localStorage.removeItem('lmsm_ra_' + t + '_' + f.id); } catch (e) { self.lmsmErr && lmsmErr(e, 'sesim:445'); } }); drawRA(); };
    B.querySelectorAll('[data-rg]').forEach(b => b.onclick = async () => {
      const o = { tipu: t, fmt: b.dataset.rg, foto: t[0] === 'k' ? [] : M.sel.slice(0, 8).map(x => x.id) }; F.forEach(f => { const el = document.getElementById('ra_' + f.id); o[f.id] = el ? el.value : ''; });
      const m = document.getElementById('raM'), t0 = b.textContent; b.disabled = true; b.textContent = '⏳ Hakerek relatóriu…'; m.textContent = '';
      try {
        const r = await api('relAuto', o), u8 = b64u8(r.b64);
        if (typeof window.lmsmPreview === 'function') window.lmsmPreview({ name: r.name, mime: r.mime, u8: u8 });
        else dl(URL.createObjectURL(new Blob([u8], { type: r.mime })), r.name);
        m.textContent = '✅ ' + r.name;
      } catch (e) { m.textContent = '⚠️ ' + (e.message || e); }
      b.disabled = false; b.textContent = t0;
    });
  }

  const app0 = document.getElementById('app');
  if (app0) new MutationObserver(() => { try { addTabs(); } catch (e) { console.warn('LMSM media', e); } }).observe(app0, { childList: true });
  addTabs();
  window.lmsmMedia = { render: renderMedia, report: renderRA, music: music };
})();
