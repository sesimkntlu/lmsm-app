/* ═════════ LMSM – Tambahan: tab "✉️ Karta" – KARTA HUB (Admin) ═════════
   Karta HOTU iha fatin ida, fahe tuir kategoria (klik kategoria iha leten ka buka):
     🏫 Diretór Eskola · 🎓 Inan-aman Universidade · 👪 Inan-aman KO (FOUN) · ⚖️ Júri (avaliasaun finál + konvite eventu prinsipál)
     🚓 PNTL · 🏛️ Konvite Espozisaun · 📋 Formuláriu · 📁 Arkivu (karta ne'ebé rai ona iha Google Drive)
   Butaun 👁 Haree = loke karta iha janela haree (lee, ✏️ hadia testu, 🖨 imprime, ⬇ download Word ka PDF).
   Dadus atualiza rasik bainhira dadus foun tama (zz_KartaHub.gs ▸ dataVersion).
   Needs Karta.gs, KartaKonvite.gs, zz_KartaJuri.gs, zz_KartaHub.gs, Cetak.gs. Júri no Komisaun la haree tab ne'e.
   (Troka blokú "Tambahan: tab ✉️ Karta" tuan.) */
(function () {
  if (typeof S === 'undefined' || typeof api !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const adm = () => S.token && S.boot && S.boot.role === 'ADMIN';
  const K = { d: null, h: null, at: 0, q: '', cat: '', ag: null, ark: null, ocCat: '' };
  try { K.cat = sessionStorage.getItem('lmsmKaCat') || ''; } catch (e) { }
  const CJ = (...p) => ['https:', '', 'cdnjs.cloudflare.com', 'ajax', 'libs'].concat(p).join('/');
  const PDFLIB = CJ('pdf-lib', '1.17.1', 'pdf-lib.min.js'), JSZIP = CJ('jszip', '3.10.1', 'jszip.min.js');
  if (window.lmsmTrDict) Object.assign(window.lmsmTrDict, {
    "✉️ Karta": ["✉️ Letters", "✉️ Cartas"], "Karrega karta…": ["Loading letters…", "A carregar cartas…"],
    "👁 Haree / Hadi’a": ["👁 View / Edit", "👁 Ver / Editar"], "📕 PDF": ["📕 PDF", "📕 PDF"], "Hotu": ["All", "Todos"],
    "🏫 Diretór Eskola": ["🏫 School directors", "🏫 Diretores escolares"], "🎓 Inan-aman Universidade": ["🎓 University parents", "🎓 Pais (universidade)"],
    "👪 Inan-aman KO": ["👪 OC parents", "👪 Pais (CO)"], "⚖️ Júri": ["⚖️ Jury", "⚖️ Júri"], "⚖️ Juri": ["⚖️ Jury", "⚖️ Júri"], "🚓 PNTL": ["🚓 Police (PNTL)", "🚓 PNTL"],
    "🏛️ Espozisaun": ["🏛️ Exhibition", "🏛️ Exposição"], "📋 Formuláriu": ["📋 Forms", "📋 Formulários"], "📁 Arkivu": ["📁 Archive", "📁 Arquivo"]
  });
  const b64u8 = b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  const dl = (u8, mime, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(u8 instanceof Blob ? u8 : new Blob([u8], { type: mime })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 800); };
  /** Loke file iha janela haree (preview + hadia + imprime) – se janela haree la iha, download. */
  const show = f => window.lmsmPreview ? window.lmsmPreview({ name: f.name, mime: f.mime, u8: f.u8 }) : dl(f.u8, f.mime, f.name);
  async function agenda() {
    if (K.ag === null) { try { const r = await api('getAgendaPdf'); K.ag = r && r.b64 ? r.b64 : ''; } catch (e) { K.ag = ''; } }
    return K.ag;
  }
  /** Karta ida. o.kind: eskola | inanaman | pntl | espozisaun | formulariu | juri (o.jk avalia/konvite, o.email) | oc (o.name / o.custom). */
  async function make(o, fmt) {
    let r;
    if (o.kind === 'juri') r = await api('exportKartaJuri', { kind: o.jk, email: o.email, fmt: fmt });
    else if (o.kind === 'oc') r = await api('exportKartaOc', Object.assign({}, o, { fmt: fmt }));
    else r = await api('exportKarta', Object.assign({}, o, { fmt: fmt }));
    if (fmt !== 'pdf' || r.ajenda || o.kind === 'juri' || o.kind === 'oc') return { name: r.name, mime: r.mime, u8: b64u8(r.b64) };
    const ag = await agenda();
    if (!ag) return { name: r.name, mime: r.mime, u8: b64u8(r.b64) };
    if (typeof PDFLib === 'undefined') await loadScript(PDFLIB);
    const out = await PDFLib.PDFDocument.load(r.b64), a = await PDFLib.PDFDocument.load(ag);
    (await out.copyPages(a, a.getPageIndices())).forEach(p => out.addPage(p));
    return { name: r.name, mime: 'application/pdf', u8: await out.save() };
  }
  const msg = t => { const m = document.getElementById('kaMsg'); if (m) m.textContent = t; };
  async function busy(btn, fn) { const old = btn.innerHTML; btn.disabled = true; btn.textContent = '⏳ Halo favór hein…'; try { await fn(); } catch (e) { msg('⚠️ ' + ((e && e.message) || e)); if (typeof toast === 'function') toast('⚠️ ' + ((e && e.message) || e)); } btn.disabled = false; btn.innerHTML = old; }
  const J = o => E(JSON.stringify(o));
  const btns = (o, lbl) => `<div class="kaBtns"><button class="btn sm" data-ko='${J(o)}' data-kf="docx" title="Loke iha janela haree: lee, hadi’a, imprime ka download">👁 Haree / Hadia${lbl || ''}</button><button class="btn ghost sm" data-ko='${J(o)}' data-kf="pdf">📕 PDF</button></div>`;

  function addTabBtn() {
    if (!adm()) return;
    document.querySelectorAll('#app .tabs').forEach(t => {
      if (!t.querySelector('[data-at]') || t.querySelector('[data-ka]')) return;
      const b = document.createElement('button'); b.className = 'btn ' + (S.view === 'karta' ? '' : 'ghost'); b.setAttribute('data-ka', '1'); b.textContent = '✉️ Karta';
      b.onclick = () => { render(); scrollTo(0, 0); };
      const ref = t.querySelector('[data-rf]') || t.querySelector('[data-at="res"]'); ref && ref.nextSibling ? t.insertBefore(b, ref.nextSibling) : t.appendChild(b);
    });
  }
  async function render(force, quiet) {
    S.view = 'karta'; if (typeof hideBar === 'function') hideBar();
    const app = document.getElementById('app'), tabs = typeof roleTabs === 'function' ? roleTabs('karta') : '';
    if (force || !K.d || Date.now() - K.at > 120000) {
      if (!quiet || !K.d) { app.innerHTML = tabs + '<div class="card center"><div class="spin"></div>Karrega karta…</div>'; if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn(); }
      try {
        const [d, h] = await Promise.all([api('getKartaList'), api('getKartaHub').catch(e => ({ err: (e && e.message) || String(e) }))]);
        K.d = d; K.h = h; K.at = Date.now();
      } catch (e) { app.innerHTML = tabs + '<div class="card hint">' + E((e && e.message) || e) + '</div>'; if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn(); return; }
      if (S.view !== 'karta') return;
    }
    draw();
  }
  window.lmsmKartaRender = render;
  window.lmsmKartaMake = make;   // 📦 Download hili

  // ───── pedasu ekran ─────
  function tblMembers(s) {
    return `<table class="kaTbl"><tr><th>No</th><th>Naran Kompletu</th><th>Seksu</th><th>Pozisaun</th><th>${s.uni ? 'Semestre' : 'Klase'}</th></tr>` +
      s.topics.map((t, i) => `<tr class="tp"><td colspan="5">Tópiku ${i + 1}: ${E(t.title)} <span style="font-weight:500">· ${E(t.disc)} · ${E(t.level)}</span></td></tr>` +
        (t.members.filter(m => !s.uni || m.pos !== 'Manorin').length ? t.members.filter(m => !s.uni || m.pos !== 'Manorin').map((m, j) => `<tr class="${m.pos === 'Manorin' ? 'mn' : ''}"><td>${j + 1}</td><td>${E(m.name)}</td><td>${E(m.sex || '–')}</td><td>${m.pos === 'Manorin' ? 'Manorin akompañante' : 'Kanorin'}</td><td>${E(m.pos === 'Manorin' ? '–' : m.klase || '–')}</td></tr>`).join('')
          : '<tr><td colspan="5" class="hint">Dadus kanorin la hetan iha Formuláriu Rejistrasaun.</td></tr>')).join('') + '</table>';
  }
  function editDir(s, isSch) {
    const d = s.dir || {}, id = 'ke' + Math.abs([...s.school].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7));
    return `<details class="kaEd" style="margin-top:8px"><summary style="cursor:pointer;font-weight:600;color:var(--brand)">✏️ Dadus karta (naran diretór, Ref., parágrafu adisionál)${d.rai ? ' <span style="font-weight:500;color:#1F7A3D">· rai ona</span>' : ''}</summary>
      <div class="filters" style="margin-top:8px" data-ked="${E(s.school)}">
        ${isSch ? `<div><label for="${id}n">Naran Diretór(a)</label><input id="${id}n" data-f="naran" value="${E(d.naran || '')}" placeholder="Ezemplu: Silvina Soares"></div>
        <div><label for="${id}s">Seksu (tratamentu iha karta)</label><select id="${id}s" data-f="seksu"><option value=""${!d.seksu ? ' selected' : ''}>– (Exmo/a. Sr./Sra.)</option><option value="M"${/^m/i.test(d.seksu || '') ? ' selected' : ''}>M – Exmo. Sr. / Diretór</option><option value="F"${/^f/i.test(d.seksu || '') ? ' selected' : ''}>F – Exma. Sra. / Diretora</option></select></div>
        <div><label for="${id}k">Nú. Kontaktu Diretór(a) (rai de’it – la tama iha karta)</label><input id="${id}k" data-f="kontaktu" value="${E(d.kontaktu || '')}"></div>`
        : `<div><label for="${id}k">Kontaktu iha karta (se troka Sra. Francisca da Silva)</label><input id="${id}k" data-f="kontaktu" value="${E(d.kontaktu || '')}" placeholder="Sra. Francisca da Silva, liuhusi númeru telefone (+670) 77062222"></div>`}
        <div><label for="${id}r">Ref. No. (karta ne’e de’it – mamuk = ${E(K.d.cfg.refEskola || K.d.cfg.ref || '')})</label><input id="${id}r" data-f="ref" value="${E(d.ref || '')}"></div>
        <div style="grid-column:1/-1"><label for="${id}t">Parágrafu adisionál (opsionál – tama iha karta molok parágrafu ikus)</label><textarea id="${id}t" data-f="nota" rows="3" style="width:100%">${E(d.nota || '')}</textarea></div>
        <div><button class="btn sm" data-ksv="${E(s.school)}">💾 Rai</button>${d.lista ? ` <span class="muted" style="font-size:12px">Lista Admin: ${E(d.lista)}</span>` : ''}</div></div></details>`;
  }
  const schCard = s => `<div class="card kaSch"><div class="top"><div><h3>🏫 ${E(s.school)}</h3>
        <div class="meta">${E([s.mun, s.postu].filter(Boolean).join(' / '))} · Hato’o ba: ${s.dir && s.dir.naran ? (/^f/i.test(s.dir.seksu || '') ? 'Exma. Sra. ' : /^m/i.test(s.dir.seksu || '') ? 'Exmo. Sr. ' : '') + '<b>' + E(s.dir.naran) + '</b>' : '<span style="color:#b3261e">Diretór(a) – naran seidauk iha</span>'}</div>
        <div class="kaNum"><span>Tópiku PASA ${s.n.topics}</span><span>Kanorin ${s.n.kanorin}</span><span>Manorin autoriza ${s.n.topics <= 3 ? 1 : 2}${s.n.manorin ? ' (rejistadu ' + s.n.manorin + ')' : ''}</span></div></div>
      ${btns({ kind: 'eskola', school: s.school })}</div>${editDir(s, true)}
      <details style="margin-top:8px"><summary style="cursor:pointer;font-weight:600;color:var(--brand)">👁 Haree lista kanorin</summary>${tblMembers(s)}</details></div>`;
  const uniCard = (u, q) => `<div class="card kaSch"><div class="top"><div><h3>🎓 ${E(u.school)}</h3>
        <div class="meta">${E([u.mun, u.postu].filter(Boolean).join(' / '))} · Karta ida ba inan-aman kanorin ida-idak</div>
        <div class="kaNum"><span>Tópiku PASA ${u.n.topics}</span><span>kanorin ${(u.students || []).length}</span></div></div>
      ${btns({ kind: 'inanaman', school: u.school, student: '*' }, ' (hotu)')}</div>
      <table class="kaTbl" style="margin-top:8px"><tr><th>No</th><th>Naran kanorin</th><th>Semestre</th><th>Tópiku</th><th>Karta inan-aman</th></tr>
      ${(u.students || []).filter(x => !q || (x.name + ' ' + u.school).toLowerCase().indexOf(q) > -1).map((x, i) => `<tr><td>${i + 1}</td><td>${E(x.name)}</td><td>${E(x.klase || '–')}</td><td>${x.topics}</td>
        <td>${btns({ kind: 'inanaman', school: u.school, student: x.name })}</td></tr>`).join('')}</table>
      ${editDir(u, false)}
      <details style="margin-top:8px"><summary style="cursor:pointer;font-weight:600;color:var(--brand)">👁 Haree tópiku</summary>${tblMembers(u)}</details></div>`;
  function ocSection(q) {
    const h = K.h || {}, oc = h.oc;
    if (!oc) return `<div class="card hint">⚠️ Karta Inan-aman KO presiza script file <b>zz_KartaHub.gs</b> (Apps Script ▸ ＋ ▸ Script, depois Deploy ▸ New version).${h.err ? '<br>' + E(h.err) : ''}</div>`;
    const P = oc.people.filter(p => (!K.ocCat || p.cat === K.ocCat) && (!q || (p.name + ' ' + p.unit + ' ' + p.cat).toLowerCase().indexOf(q) > -1));
    const cnt = c => oc.people.filter(p => p.cat === c).length, c = oc.cfg;
    return `<div class="card kaSch" style="border-left-color:#8a5a00"><div class="top"><div><h3>👪 Karta Koñesimentu ba Inan-aman – Membru Komisaun Organizadora (KO)</h3>
        <div class="meta">Karta ida ba ema ida: informa inan-aman / enkarregadu edukasaun katak sira-nia oan sei serbí nu’udar KO / Voluntáriu iha LMSM, no husu autorizasaun. Aneksu 1 = detallu + formuláriu konfirmasaun · Aneksu 2 = ajenda.</div>
        <div class="kaNum"><span>KO ${cnt('OC')}</span><span>Voluntáriu ${cnt('Voluntáriu')}</span><span>Staff TLNCU ${cnt('Staff TLNCU')}</span></div></div>
        ${btns({ kind: 'oc', name: '*', cats: K.ocCat ? [K.ocCat] : ['OC', 'Voluntáriu'] }, ' (hotu iha file ida)')}</div>
      <details style="margin-top:8px"><summary style="cursor:pointer;font-weight:600;color:var(--brand)">✏️ Dadus karta KO (Ref., data, kontaktu, parágrafu adisionál)</summary>
        <div class="kaOcCfg"><div><label for="kocR">Ref. No.</label><input id="kocR" value="${E(c.ref)}"></div><div><label for="kocD">Data karta</label><input id="kocD" value="${E(c.data)}"></div>
          <div style="grid-column:1/-1"><label for="kocK">Kontaktu iha karta</label><input id="kocK" value="${E(c.kontaktu)}" style="width:100%"></div>
          <div style="grid-column:1/-1"><label for="kocN">Parágrafu adisionál (opsionál)</label><textarea id="kocN" rows="3">${E(c.nota)}</textarea></div>
          <div><button class="btn sm" id="kocSv">💾 Rai</button></div></div></details>
      <details style="margin-top:8px"><summary style="cursor:pointer;font-weight:600;color:var(--brand)">➕ Aumenta naran (ema ne’ebé la iha lista KO)</summary>
        <div class="kaOcCfg"><div><label for="kopN">Naran Kompletu</label><input id="kopN"></div>
          <div><label for="kopC">Kategoria</label><select id="kopC"><option value="OC">KO</option><option>Voluntáriu</option><option>Staff TLNCU</option></select></div>
          <div><label for="kopU">Komisaun / Funsaun</label><input id="kopU" list="kopUL" placeholder="Logistika, Protokolu…"><datalist id="kopUL">${(oc.units || []).map(u => `<option value="${E(u)}">`).join('')}</datalist></div>
          <div><label for="kopS">Seksu</label><select id="kopS"><option value="">–</option><option>Feto</option><option>Mane</option></select></div>
          <div style="align-self:end"><button class="btn sm" id="kopAdd">➕ Aumenta</button></div></div></details>
      <div class="kaCats" style="margin-top:8px">${['', 'OC', 'Voluntáriu', 'Staff TLNCU'].map(x => `<button data-occ="${x}" class="${K.ocCat === x ? 'on' : ''}">${x || 'Hotu'}<b>${x ? cnt(x) : oc.people.length}</b></button>`).join('')}</div>
      <table class="kaTbl"><tr><th>No</th><th>Naran</th><th>Kategoria</th><th>Komisaun / Funsaun</th><th>Karta inan-aman</th></tr>
      ${P.map((p, i) => `<tr><td>${i + 1}</td><td>${E(p.name)}${p.extra ? ` <button class="btn ghost sm" data-kop-del="${E(p.name)}" title="Hamoos husi lista karta KO">✕</button>` : ''}</td><td>${E(p.cat)}</td><td>${E(p.unit || '–')}</td>
        <td>${btns({ kind: 'oc', name: p.name })}</td></tr>`).join('') || '<tr><td colspan="5" class="hint">Laiha naran. Aumenta naran KO iha 🧭 Field Visit ▸ Staff ka iha ➕ leten.</td></tr>'}</table>
      <p class="muted" style="font-size:12px;margin:6px 0 0">Naran KO / Voluntáriu mai husi lista Field Visit – Staff (hanesan Sertifikadu KO). Naran ne’ebé hadi’a iha ne'ebá, karta atualiza rasik.</p></div>`;
  }
  function juriSection(q) {
    const h = K.h || {};
    if (!h.juriOk) return `<div class="card hint">⚠️ Karta Juri presiza script file <b>zz_KartaJuri.gs</b> no <b>zz_KartaHub.gs</b>.</div>`;
    const L = (h.juri || []).filter(j => !q || (j.name + ' ' + j.disc + ' ' + j.prof).toLowerCase().indexOf(q) > -1);
    return `<div class="card kaSch" style="border-left-color:#1F3864"><div class="top"><div><h3>⚖️ Karta ba Juri</h3>
        <div class="meta">Karta rua ba juri ida-idak: (1) Konvite ba Avaliasaun Finál – Loron 3 dadeer · (2) Konvite ba Eventu Prinsipál – Loron 3 lokraik. Aneksu: lista tópiku PASA ne’ebé juri avalia + ajenda.</div>
        <div class="kaNum"><span>Juri ${(h.juri || []).length}</span></div></div>
        <div class="kaBtns" style="flex-direction:column;align-items:stretch"><b style="font-size:13px">Juri hotu (file ida):</b>${btns({ kind: 'juri', jk: 'avalia', email: '*' }, ' – Avaliasaun')}${btns({ kind: 'juri', jk: 'konvite', email: '*' }, ' – Konvite')}</div></div>
      <table class="kaTbl" style="margin-top:8px"><tr><th>No</th><th>Juri</th><th>Dixiplina</th><th>Avalia / PASA</th><th>1. Avaliasaun Finál</th><th>2. Konvite Eventu</th></tr>
      ${L.map((j, i) => `<tr><td>${i + 1}</td><td><b>${E(j.name)}</b><br><span class="muted" style="font-size:12px">${E(j.prof || '')}</span></td><td>${E(j.disc || '–')}</td><td>${j.n} / ${j.pasa}</td>
        <td>${btns({ kind: 'juri', jk: 'avalia', email: j.email })}</td><td>${btns({ kind: 'juri', jk: 'konvite', email: j.email })}</td></tr>`).join('') || '<tr><td colspan="6" class="hint">Laiha juri.</td></tr>'}</table></div>`;
  }
  const pntlCard = (d, T) => `<div class="card kaSch"><div class="top"><div><h3>🚓 Karta ba Komandante PNTL ${E(d.cfg.mun || 'Lautém')}</h3>
      <div class="meta">${E(d.cfg.pntl || '')} · husu prezensa seguransa no jestaun tráfiku · Aneksu: ajenda</div>
      <div class="kaNum"><span>Partisipante ±${E(d.cfg.pntlPart || '')}</span><span>Eskola ${T.eskola ?? '–'}</span><span>Munisípiu ${T.mun ?? '–'}</span></div></div>${btns({ kind: 'pntl' })}</div></div>`;
  const espoCard = d => `<div class="card kaSch"><div class="top"><div><h3>🏛️ Karta Konvite Espozisaun ba Instituisaun</h3>
      <div class="meta">Karta ida ho fatin mamuk ba naran instituisaun (bele hakerek naran iha ✏️ hadi’a) · konvida instituisaun atu partisipa iha Espozisaun LMSM ${E(d.cfg.tinan || '')}</div>
      <div class="kaNum"><span>Aneksu 1: Formuláriu Rejistrasaun Stand</span><span>Aneksu 2: Ajenda</span></div></div>${btns({ kind: 'espozisaun' })}</div></div>`;
  const formCard = () => `<div class="card kaSch"><div class="top"><div><h3>📋 Formuláriu Substituisaun Partisipante / Aumenta Membru Grupu (mamuk)</h3>
      <div class="meta">Formuláriu ida ba membru ida · no mós iha Aneksu 1 karta Diretór Eskola</div></div></div>
      <div class="kaBtns" style="margin-top:8px"><b>Substituisaun:</b>${btns({ kind: 'formulariu', which: 'substituisaun' })}<b style="margin-left:8px">Aumenta membru:</b>${btns({ kind: 'formulariu', which: 'aumenta' })}</div></div>`;
  function arkSection(q) {
    const A = K.ark;
    if (!A) return `<div class="card"><h3 style="margin:0">📁 Arkivu karta (Google Drive)</h3><p class="muted">Karta hotu ne’ebé Grava ona iha Google Drive ▸ LMSM 2026 ▸ Karta Koñesimentu LMSM 2026.</p><button class="btn" id="kaArkLoad">📁 Loke arkivu</button></div>`;
    const F = A.files.filter(f => !q || (f.name + ' ' + f.folder).toLowerCase().indexOf(q) > -1), groups = {};
    F.forEach(f => (groups[f.folder || 'Folder prinsipál'] = groups[f.folder || 'Folder prinsipál'] || []).push(f));
    const ic = m => /pdf/.test(m) ? '📕' : /word|document/.test(m) ? '📝' : /image/.test(m) ? '🖼' : '📄';
    return `<div class="card"><div class="top" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><h3 style="margin:0">📁 Arkivu karta – file ${F.length}</h3>
        <div class="kaBtns"><button class="btn ghost sm" id="kaArkLoad">↻ Atualiza arkivu</button><a class="btn ghost sm" href="${E(A.url)}" target="_blank" rel="noopener">🔗 Loke folder Drive</a></div></div>
      ${Object.keys(groups).map(g => `<div class="kaFolder">📂 ${E(g)} (${groups[g].length})</div><table class="kaTbl">${groups[g].map(f => `<tr><td style="width:28px">${ic(f.mime)}</td><td>${E(f.name)}</td><td class="muted" style="font-size:12px;white-space:nowrap">${E(f.at)}</td>
        <td style="white-space:nowrap"><button class="btn sm" data-kark="${E(f.id)}">👁 Haree</button> <a class="btn ghost sm" href="${E(f.url)}" target="_blank" rel="noopener">🔗</a></td></tr>`).join('')}</table>`).join('') || '<p class="muted">Laiha file.</p>'}</div>`;
  }

  function draw() {
    const d = K.d, app = document.getElementById('app'), q = K.q.toLowerCase().trim();
    const hit = s => !q || (s.school + ' ' + s.mun + ' ' + (s.students || []).map(x => x.name).join(' ')).toLowerCase().indexOf(q) > -1;
    const sch = d.schools.filter(s => !s.uni), uni = d.schools.filter(s => s.uni), T = d.totals || {}, h = K.h || {};
    const nSt = uni.reduce((a, u) => a + (u.students || []).length, 0), nOc = h.oc ? h.oc.people.length : 0, nJ = (h.juri || []).length;
    const CATS = [['', 'Hotu', ''], ['eskola', '🏫 Diretór Eskola', sch.length], ['uni', '🎓 Inan-aman Universidade', nSt], ['oc', '👪 Inan-aman KO', nOc], ['juri', '⚖️ Juri', nJ],
      ['pntl', '🚓 PNTL', 1], ['espo', '🏛️ Espozisaun', 1], ['form', '📋 Formuláriu', 2], ['ark', '📁 Arkivu', K.ark ? K.ark.files.length : '']];
    const on = k => !K.cat || K.cat === k;
    const ls = sch.filter(hit), lu = uni.filter(hit);
    let body = '';
    if (!K.cat) body += `<div class="card"><b>Hili karta:</b><div class="kaGrid">${CATS.slice(1).map(c => `<div class="kaTile" data-kc="${c[0]}"><i>${c[1].split(' ')[0]}</i><b>${E(c[1].replace(/^\S+\s/, ''))}</b><span>${c[2] !== '' ? c[2] + ' karta' : 'Google Drive'}</span></div>`).join('')}</div></div>`;
    if (on('eskola')) body += `<h2 style="margin:18px 4px 6px">🏫 Karta ba Diretór Eskola (${ls.length})</h2>` + (ls.map(schCard).join('') || '<div class="card muted">Laiha eskola.</div>');
    if (on('uni')) body += `<h2 style="margin:18px 4px 6px">🎓 Karta ba Inan-aman – Universidade (${lu.length})</h2>` + (lu.map(u => uniCard(u, q)).join('') || '<div class="card muted">Laiha universidade.</div>');
    if (on('oc')) body += `<h2 style="margin:18px 4px 6px">👪 Karta ba Inan-aman – KO</h2>` + ocSection(q);
    if (on('juri')) body += `<h2 style="margin:18px 4px 6px">⚖️ Karta ba Juri</h2>` + juriSection(q);
    if (on('pntl')) body += `<h2 style="margin:18px 4px 6px">🚓 Karta PNTL</h2>` + pntlCard(d, T);
    if (on('espo')) body += `<h2 style="margin:18px 4px 6px">🏛️ Konvite Espozisaun</h2>` + espoCard(d);
    if (on('form')) body += `<h2 style="margin:18px 4px 6px">📋 Formuláriu</h2>` + formCard();
    if (K.cat === 'ark') body += arkSection(q);
    app.innerHTML = (typeof roleTabs === 'function' ? roleTabs('karta') : '') + `
      <div class="card top kaHead"><h1>✉️ Karta LMSM ${E(d.cfg.tinan || '')}</h1>
        <p>Karta hotu iha fatin ida. Dadus mai automátiku husi rezultadu avaliasaun, Formuláriu Rejistrasaun no lista KO / Juri – atualiza rasik bainhira dadus foun tama.</p>
        <p style="font-size:13px;opacity:.85">Eskola ${sch.length} · estudante universidade ${nSt} · KO ${nOc} · juri ${nJ} · kanorin ${T.kanorin ?? '–'} · manorin ${T.manorin ?? '–'} · dadus to'o ${E(d.asof)}</p></div>
      <div class="card"><div class="kaCats">${CATS.map(c => `<button data-kc="${c[0]}" class="${K.cat === c[0] ? 'on' : ''}">${E(c[1])}${c[2] !== '' ? `<b>${c[2]}</b>` : ''}</button>`).join('')}</div>
        <div class="filters"><div><label for="kaQ">🔎 Buka eskola / munisípiu / estudante / KO / juri / file</label><input id="kaQ" type="text" value="${E(K.q)}" placeholder="Hakerek naran…"></div></div>
        <div class="kaBar"><button class="btn ghost sm" id="kaRef">↻ Atualiza dadus</button><button class="btn sm" id="kaZipW">📦 Word hotu (ZIP)</button><button class="btn sm" id="kaZipP">📦 PDF hotu ho ajenda (ZIP)</button>
          <button class="btn ghost sm" id="kaAllW">📝 Word ida ho eskola hotu</button><button class="btn sm" id="kaDrive">💾 Rai karta hotu iha Google Drive (troka tuan)</button></div>
        <div class="kaHelp">👁 <b>Haree / Hadi’a</b> loke karta iha janela haree: lee pájina hotu, klik <b>✏️ Hadi’a testu</b> atu hadi’a, <b>🖨 Imprime</b> direta, ka <b>⬇ Download</b> Word / <b>📕 Halo PDF</b>. Ref. Nú., data, kontaktu, asinatura: ⚙️ Ferramenta ▸ Konfigurasaun (liña “Karta”).</div>
        <div id="kaMsg" class="muted" style="margin-top:6px"></div></div>
      ${body}`;
    if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn();
    const qi = document.getElementById('kaQ'); qi.oninput = e => { K.q = e.target.value; const p = e.target.selectionStart; draw(); const n = document.getElementById('kaQ'); n.focus(); n.setSelectionRange(p, p); };
    app.querySelectorAll('[data-kc]').forEach(b => b.onclick = () => { K.cat = b.dataset.kc; try { sessionStorage.setItem('lmsmKaCat', K.cat); } catch (e) { } draw(); if (K.cat === 'ark' && !K.ark) loadArk(); });
    app.querySelectorAll('[data-occ]').forEach(b => b.onclick = () => { K.ocCat = b.dataset.occ; draw(); });
    document.getElementById('kaRef').onclick = () => render(true);
    const la = document.getElementById('kaArkLoad'); if (la) la.onclick = () => loadArk();
    app.querySelectorAll('[data-kark]').forEach(b => b.onclick = () => busy(b, async () => { const r = await api('kartaArkivuFile', b.dataset.kark); show({ name: r.name, mime: r.mime, u8: b64u8(r.b64) }); }));
    document.getElementById('kaDrive').onclick = e => busy(e.target, async () => {
      if (!confirm('Rai karta foun hotu (Word + PDF) iha Google Drive ▸ LMSM 2026 ▸ Karta Koñesimentu LMSM 2026 (inklui Juri no Inan-aman KO), no haruka karta tuan ba lixu (Trash)?')) return;
      const fn = K.h && !K.h.err ? 'kartaHubDrive' : 'kartaDrive', Jb = await api(fn + 'Jobs'); let i = 0;
      for (const j of Jb.jobs) { i++; msg('💾 Rai ' + i + ' / ' + Jb.jobs.length + ': ' + j.lbl + ' (Word + PDF)…'); await api(fn + 'Save', j); }
      msg('Hamoos karta tuan…'); const r = await api(fn + 'Limpa', Jb.start);
      const m = document.getElementById('kaMsg'); if (m) m.innerHTML = '✅ Karta ' + Jb.jobs.length + ' (Word + PDF) rai ona · karta tuan ' + r.lixu + ' ba lixu · <a href="' + E(r.url) + '" target="_blank" rel="noopener">Loke folder</a>';
      K.ark = null;
    });
    app.querySelectorAll('[data-ksv]').forEach(b => b.onclick = () => busy(b, async () => {
      const box = b.closest('[data-ked]'), o = {}; box.querySelectorAll('[data-f]').forEach(x => o[x.dataset.f] = x.value);
      const r = await api('saveKartaDiretor', b.dataset.ksv, o), sc = K.d.schools.find(x => x.school === b.dataset.ksv);
      if (sc) sc.dir = Object.assign({}, sc.dir || {}, r); draw(); msg('✅ Rai ona: ' + b.dataset.ksv + ' – karta sei uza dadus foun.');
    }));
    const sv = document.getElementById('kocSv');
    if (sv) sv.onclick = () => busy(sv, async () => {
      K.h.oc.cfg = await api('saveKartaOcCfg', { ref: document.getElementById('kocR').value, data: document.getElementById('kocD').value, kontaktu: document.getElementById('kocK').value, nota: document.getElementById('kocN').value });
      draw(); msg('✅ Dadus karta KO rai ona.');
    });
    const ad = document.getElementById('kopAdd');
    if (ad) ad.onclick = () => busy(ad, async () => {
      const p = { name: document.getElementById('kopN').value, cat: document.getElementById('kopC').value, unit: document.getElementById('kopU').value, sex: document.getElementById('kopS').value };
      if (!p.name.trim()) { msg('Hakerek naran uluk.'); return; }
      K.h.oc.people = await api('saveKartaOcPerson', p, false); draw(); msg('✅ Aumenta ona: ' + p.name);
    });
    app.querySelectorAll('[data-kop-del]').forEach(b => b.onclick = () => busy(b, async () => {
      if (!confirm('Hamoos ' + b.dataset.kopDel + ' husi lista karta KO?')) return;
      K.h.oc.people = await api('saveKartaOcPerson', { name: b.dataset.kopDel }, true); draw();
    }));
    app.querySelectorAll('[data-ko]').forEach(b => b.onclick = () => busy(b, async () => {
      const fmt = b.dataset.kf; msg(fmt === 'pdf' ? 'Kria PDF… (bele to’o segundu 30)' : 'Kria karta…');
      const f = await make(JSON.parse(b.dataset.ko), fmt); show(f); msg('✅ ' + f.name);
    }));
    document.getElementById('kaAllW').onclick = e => busy(e.target, async () => { msg('Kria Word ho eskola hotu…'); const f = await make({ kind: 'eskola', school: '*' }, 'docx'); show(f); msg('✅ ' + f.name); });
    const zipAll = fmt => async () => {
      if (typeof JSZip === 'undefined') await loadScript(JSZIP);
      const jobs = [{ o: { kind: 'pntl' }, dir: '3. PNTL', lbl: 'Karta PNTL' }, { o: { kind: 'espozisaun' }, dir: '4. Konvite Espozisaun', lbl: 'Karta Konvite Espozisaun' }];
      sch.forEach(s => jobs.push({ o: { kind: 'eskola', school: s.school }, dir: '1. Diretor Eskola', lbl: s.school }));
      uni.forEach(u => (u.students || []).forEach(x => jobs.push({ o: { kind: 'inanaman', school: u.school, student: x.name }, dir: '2. Inan-aman Universidade', lbl: x.name })));
      ((K.h && K.h.juri) || []).forEach(j => ['avalia', 'konvite'].forEach(k => jobs.push({ o: { kind: 'juri', jk: k, email: j.email }, dir: '5. Juri', lbl: j.name + (k === 'avalia' ? ' - Avaliasaun' : ' - Konvite') })));
      ((K.h && K.h.oc && K.h.oc.people) || []).forEach(p => jobs.push({ o: { kind: 'oc', name: p.name }, dir: '6. Inan-aman KO', lbl: p.name }));
      const z = new JSZip(), bad = [], cnt = {};
      for (let i = 0; i < jobs.length; i++) {
        const j = jobs[i]; msg('Kria karta ' + (i + 1) + ' / ' + jobs.length + ' – ' + j.lbl);
        try { const f = await make(j.o, fmt); cnt[j.dir] = (cnt[j.dir] || 0) + 1; z.file(j.dir + '/' + zipName(cnt[j.dir] - 1, j.lbl, fmt === 'pdf' ? 'pdf' : 'docx'), f.u8, { binary: true }); } catch (e) { bad.push(j.lbl); }
      }
      msg('Halo ZIP…');
      const blob = await z.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 }, platform: 'DOS', mimeType: 'application/zip' });
      dl(blob, 'application/zip', 'LMSM2026_Karta_' + (fmt === 'pdf' ? 'PDF' : 'Word') + '_' + (jobs.length - bad.length) + '.zip');
      msg(bad.length ? '⚠️ La konsege: ' + bad.join(' | ') : '✅ ZIP prontu (' + jobs.length + ' karta).');
    };
    document.getElementById('kaZipW').onclick = e => busy(e.target, zipAll('docx'));
    document.getElementById('kaZipP').onclick = e => busy(e.target, zipAll('pdf'));
    if (window.lmsmTrAll) setTimeout(window.lmsmTrAll, 0);
  }
  async function loadArk() {
    msg('Karrega arkivu…');
    try { K.ark = await api('kartaArkivu'); msg(''); } catch (e) { msg('⚠️ ' + ((e && e.message) || e)); return; }
    if (S.view === 'karta') draw();
  }
  // dadus foun (blokú Interface ▸ atualiza automátiku) → karrega fali iha kotuk
  window.addEventListener('lmsm:data', () => { K.at = 0; K.ark = null; });
  const ls = document.getElementById('langSel'); if (ls) ls.addEventListener('change', () => { if (S.view === 'karta' && K.d) setTimeout(draw, 0); });
  function run() { try { addTabBtn(); } catch (e) { console.warn('LMSM karta', e); } }
  const app = document.getElementById('app');
  if (app) new MutationObserver(run).observe(app, { childList: true });
  run();
})();
