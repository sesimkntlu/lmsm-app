/* Moved out of index.html (inline <script>) so it can load with defer, in the same order. */
/* ═════════ LMSM 2026 – Tambahan: Poster + Fixa Avaliasaun iha file ida (Admin de'it) ═════════
   Paste this whole block INSIDE Index.html, right BEFORE the line </body> (after everything else).
   Nothing else in Index.html changes. Needs the new Cetak.gs (function exportPackage).
   Adds, for the admin only:
     • in the poster window:  "📦 Poster + Fixa Avaliasaun (PDF)"   – one PDF: poster on page 1, then the evaluation
     • in the Poster tab:     "📦 Download poster + fixa avaliasaun hotu (ZIP)" – one such PDF per topic, all in a ZIP
   v2: the "Ajenda LMSM 2026" PDF is added at the END of every file (poster → fixa avaliasaun → ajenda).
       The agenda is read from the Drive folder "Ajenda LMSM 2026" (newest PDF named AJENDA ATIVIDADE LMSM 2026…). */
(function(){
  if (typeof D === 'undefined' || typeof openPoster !== 'function' || typeof renderPosters !== 'function') {
    console.warn('LMSM Tambahan Paket: paste this block in Index.html right before </body>.'); return;
  }
  Object.assign(D, {
    pkgOne:  ['📦 Poster + Fixa Avaliasaun + Ajenda (PDF)', '📦 Poster + evaluation + agenda (PDF)', '📦 Cartaz + avaliação + agenda (PDF)'],
    pkgAll:  ['📦 Download poster + fixa avaliasaun + ajenda hotu (ZIP)', '📦 Download all posters + evaluations + agenda (ZIP)', '📦 Transferir cartazes + avaliações + agenda (ZIP)'],
    pkgMaking: ['Kria poster + fixa avaliasaun…', 'Creating poster + evaluation…', 'A criar cartaz + avaliação…'],
    pkgFailed: ['La konsege ba tópiku sira:', 'Failed for topics:', 'Falhou para os tópicos:'],
    pkgNoAgenda: ['Ajenda PDF la hetan iha folder "Ajenda LMSM 2026" (Google Drive) – file la iha ajenda.', 'Agenda PDF not found in Google Drive – files made without agenda.', 'PDF da agenda não encontrado no Google Drive – ficheiros sem agenda.']
  });
  const isAdm = () => S.boot && S.boot.role === 'ADMIN';

  async function posterJpeg(p) {
    const cv = await drawPoster(document.createElement('canvas'), p);
    return cv.toDataURL('image/jpeg', 0.92).split(',')[1];
  }
  // agenda PDF (read once from Drive) is added at the end of each file with pdf-lib
  let agenda = null, agendaWarned = false;
  async function agendaBytes() {
    if (agenda === null) {
      try { const r = await api('getAgendaPdf'); agenda = r && r.b64 ? r.b64 : ''; } catch (e) { agenda = ''; }
      if (!agenda && !agendaWarned) { agendaWarned = true; toast(t('pkgNoAgenda')); }
    }
    return agenda;
  }
  async function withAgenda(r) {
    const ag = await agendaBytes();
    if (!ag) return r;
    if (typeof PDFLib === 'undefined') await loadScript('vendor/pdf-lib@1.17.1/pdf-lib.min.js');
    const out = await PDFLib.PDFDocument.load(r.b64), extra = await PDFLib.PDFDocument.load(ag);
    (await out.copyPages(extra, extra.getPageIndices())).forEach(pg => out.addPage(pg));
    return Object.assign({}, r, { name: r.name.replace(/^Poster no Fixa Avaliasaun/, 'Poster, Fixa Avaliasaun no Ajenda'), b64: await out.saveAsBase64() });
  }
  // poster (pájina 1) + fixa avaliasaun ho watermark (Word → PDF iha servidór) + ajenda, iha PDF ida
  async function makePkg(p) {
    const fx = await api('exportDocs', { kind: 'forms', ids: [p.id], fmt: 'pdf' });
    if (typeof PDFLib === 'undefined') await loadScript('vendor/pdf-lib@1.17.1/pdf-lib.min.js');
    const out = await PDFLib.PDFDocument.create(), jpg = await out.embedJpg(Uint8Array.from(atob(await posterJpeg(p)), c => c.charCodeAt(0)));
    const pg = out.addPage([595.28, 841.89]), sz = 520; pg.drawImage(jpg, { x: (595.28 - sz) / 2, y: (841.89 - sz) / 2, width: sz, height: sz });
    const f = await PDFLib.PDFDocument.load(fx.b64); (await out.copyPages(f, f.getPageIndices())).forEach(x => out.addPage(x));
    const nm = ('Poster no Fixa Avaliasaun – ' + p.school + ' – ' + p.title).replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').slice(0, 120) + '.pdf';
    return withAgenda({ name: nm, mime: 'application/pdf', b64: await out.saveAsBase64() });
  }

  window.lmsmPkg = makePkg;   // 📦 Download hili
  // poster window: one combined PDF for this topic
  const baseOpen = openPoster;
  openPoster = async function (p) {
    await baseOpen(p);
    if (!isAdm() || !$('#pDl') || $('#pPkg')) return;
    const b = document.createElement('button');
    b.className = 'btn ghost full'; b.id = 'pPkg'; b.style.marginTop = '8px'; b.textContent = t('pkgOne');
    $('#pDl').after(b);
    b.onclick = async () => {
      const old = b.textContent; b.disabled = true; b.textContent = t('pkgMaking');
      try { showFiles([await makePkg(p)]); }
      catch (e) { toast(msgOf(e)); b.disabled = false; b.textContent = old; }
    };
  };

  // Poster tab: every topic in the list as its own combined PDF, all in one ZIP
  const baseRender = renderPosters;
  renderPosters = function (quiet) {
    baseRender(quiet);
    if (!isAdm() || !$('#psZip') || $('#psPkg')) return;
    const list = posterList(), b = document.createElement('button');
    b.className = 'btn sm'; b.id = 'psPkg'; b.disabled = !list.length; b.textContent = t('pkgAll') + ' (' + list.length + ')';
    $('#psZip').after(b);
    b.onclick = () => pkgZip(list, b);
  };

  async function pkgZip(list, b) {
    const msg = $('#psMsg'); b.disabled = true;
    try {
      if (typeof JSZip === 'undefined') await loadScript('vendor/jszip@3.10.1/jszip.min.js');
      const zip = new JSZip(), used = {}, bad = [];
      for (let i = 0; i < list.length; i++) {
        if ($('#psMsg')) $('#psMsg').textContent = t('pkgMaking') + ' ' + (i + 1) + ' / ' + list.length;
        try {
          const r = await makePkg(list[i]);
          const raw = String(r.b64 || '').replace(/^data:[^,]*,/, '');
          if (!raw || atob(raw.slice(0, 8)).indexOf('%PDF') !== 0) throw new Error('PDF la kompletu');
          zip.file(zipName(i, list[i].school + ' - ' + list[i].title, 'pdf'), raw, { base64: true });
        } catch (e) { bad.push(list[i].title); }
      }
      if ($('#psMsg')) $('#psMsg').textContent = t('posterZipping');
      const url = URL.createObjectURL(await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 }, platform: 'DOS', mimeType: 'application/zip' }));
      const nm = 'LMSM2026_Paket_' + (list.length - bad.length) + '.zip';
      if ($('#psMsg')) $('#psMsg').textContent = bad.length ? t('pkgFailed') + ' ' + bad.join(' | ') : '';
      $('#modal').innerHTML = `<div class="modal"><div class="box"><h2>✅ ${t('docReady')}</h2><p class="muted">${esc(nm)}</p>
        ${bad.length ? `<p class="hint">${t('pkgFailed')} ${esc(bad.join(' | '))}</p>` : ''}
        <a class="btn full" href="${url}" download="${esc(nm)}">${t('docDownload')}</a>
        <div class="row2"><button class="btn ghost" id="mNo">${t('back')}</button></div></div></div>`;
      $('#mNo').onclick = () => $('#modal').innerHTML = '';
    } catch (e) { if ($('#psMsg')) $('#psMsg').textContent = msgOf(e); }
    b.disabled = false;
  }

  if (S.view === 'poster') renderPosters(true);
})();
