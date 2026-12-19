/* ═════════ LMSM 2026 – Tambahan: HAREE (preview) + EDITA molok DOWNLOAD – dokumentu hotu ═════════
   Paste this whole block INSIDE Index.html, right BEFORE the last line </body>, AFTER all the other added blocks.
   Needs the new script file zz_PreviewEdita.gs (only for "Halo PDF husi Word ne'e"). Nothing else changes.

   Every download in the app (Word, PDF, PowerPoint, Excel, poster/karta images, CSV lists, ZIP files) now opens
   this window first:
     • Word (.docx)  – haree hanesan pájina · ✏️ hadia testu direta iha pájina · 📕 halo PDF husi Word ne'ebé hadia ona
     • PDF           – haree pájina hotu · 🔤 troka tekstu (klik iha testu) · ➕ aumenta tekstu · ▭ taka área ·
                       ⟳ rota / 🗑 hamoos pájina · muda tamañu, bold, font, kór
     • Imajen (PNG/JPG) – hanesan PDF (➕ tekstu, ▭ taka área, ⟳ rota)
     • PowerPoint (.pptx) – hadia testu slide ida-idak · Excel (.xlsx) – hadia selula · CSV – hadia tabela, ➕/✕ liña
     • ZIP           – lista file sira; haree no hadia file ida-idak iha ZIP laran
   ⬇ Download = file ho mudansa. ↩ Fila ba orijinál = hamoos mudansa hotu. Zoom: − / + iha leten. */
(function () {
  'use strict';
  if (window.__lmsmPv) return; window.__lmsmPv = 1;

  // ───── lian (Tetun · English · Português) ─────
  const L3 = {
    pvTitle: ['👁 Haree molok download', '👁 Preview before download', '👁 Ver antes de transferir'],
    pvLoading: ['Karrega…', 'Loading…', 'A carregar…'],
    pvDl: ['⬇ Download', '⬇ Download', '⬇ Transferir'],
    pvDlAll: ['⬇ Download hotu', '⬇ Download all', '⬇ Transferir todos'],
    pvClose: ['✕ Taka', '✕ Close', '✕ Fechar'],
    pvEdit: ['✏️ Hadi’a testu', '✏️ Edit text', '✏️ Editar texto'],
    pvView: ['👁 Haree de\'it', '👁 View only', '👁 Só ver'],
    pvEditHint: ['Klik iha testu iha pájina no hakerek. Enter = liña foun. Parágrafu ho kór kinzentu la bele hadi’a iha ne\'e.', 'Click any text on the page and type. Enter = new line. Grey paragraphs cannot be edited here.', 'Clique no texto da página e escreva. Enter = nova linha. Parágrafos cinzentos não podem ser editados aqui.'],
    pvToPdf: ['📕 Halo PDF husi Word ne\'e', '📕 Make PDF from this Word file', '📕 Criar PDF deste Word'],
    pvMakingPdf: ['Halo PDF…', 'Making PDF…', 'A criar PDF…'],
    pvRevert: ['↩ Fila ba orijinál', '↩ Back to original', '↩ Voltar ao original'],
    pvChanged: ['● Iha mudansa – sei tama iha download', '● Edited – included in the download', '● Editado – incluído na transferência'],
    pvSaved: ['✓ Download ona', '✓ Downloaded', '✓ Transferido'],
    pvUnsaved: ['Iha mudansa ne\'ebé seidauk download. Taka nafatin?', 'Some changes are not downloaded yet. Close anyway?', 'Há alterações ainda não transferidas. Fechar mesmo assim?'],
    pvNoPrev: ['Haree la iha ba tipu file ne\'e. Bele download kedas.', 'No preview for this file type. You can download it directly.', 'Sem pré-visualização para este tipo de ficheiro. Pode transferir diretamente.'],
    pvErr: ['Haree la konsege:', 'Preview failed:', 'Falha na pré-visualização:'],
    pvRepl: ['🔤 Troka tekstu', '🔤 Replace text', '🔤 Substituir texto'],
    pvAddT: ['➕ Tekstu', '➕ Text', '➕ Texto'],
    pvBox: ['▭ Taka área', '▭ Cover area', '▭ Tapar área'],
    pvHintView: ['Hili ferramenta ida atu hadi’a: 🔤 troka testu, ➕ aumenta testu ka ▭ taka área.', 'Choose a tool to edit: 🔤 replace text, ➕ add text or ▭ cover an area.', 'Escolha uma ferramenta: 🔤 substituir texto, ➕ adicionar texto ou ▭ tapar área.'],
    pvHintRepl: ['Klik iha testu ne\'ebé atu troka, depois hakerek testu foun. ✥ = muda fatin.', 'Click the text you want to change, then type the new text. ✥ = move.', 'Clique no texto a mudar e escreva o novo texto. ✥ = mover.'],
    pvHintText: ['Klik iha fatin ne\'ebé atu tau testu foun. ✥ = muda fatin.', 'Click where the new text should go. ✥ = move.', 'Clique onde quer pôr o novo texto. ✥ = mover.'],
    pvHintBox: ['Dada (drag) iha pájina atu taka área ida. Kór hanesan fundu.', 'Drag on the page to cover an area. Colour = background.', 'Arraste na página para tapar uma área. Cor = fundo.'],
    pvNoText: ['Pájina ne\'e imajen (laiha testu atu troka). Uza ▭ Taka área no ➕ Testu.', 'This page is an image (no text to replace). Use ▭ Cover area + ➕ Text.', 'Esta página é uma imagem (sem texto). Use ▭ Tapar área + ➕ Texto.'],
    pvPage: ['Pájina', 'Page', 'Página'],
    pvRot: ['⟳ Rota', '⟳ Rotate', '⟳ Rodar'],
    pvDelPg: ['🗑 Hamoos pájina', '🗑 Remove page', '🗑 Remover página'],
    pvKeepPg: ['↩ Mantein pájina', '↩ Keep page', '↩ Manter página'],
    pvRotBlock: ['Hamoos uluk mudansa iha pájina ne\'e molok rota.', 'Remove the edits on this page before rotating.', 'Remova as alterações desta página antes de rodar.'],
    pvAllDel: ['La bele hamoos pájina hotu.', 'You cannot remove every page.', 'Não pode remover todas as páginas.'],
    pvSize: ['Tamañu', 'Size', 'Tamanho'], pvFont: ['Font', 'Font', 'Fonte'], pvColor: ['Kór', 'Colour', 'Cor'],
    pvCover: ['Fundu', 'Background', 'Fundo'], pvDelOv: ['🗑', '🗑', '🗑'],
    pvAddRow: ['➕ Liña', '➕ Row', '➕ Linha'],
    pvSlide: ['Slide', 'Slide', 'Diapositivo'],
    pvPptNote: ['Hadia testu slide sira iha ne\'e. Dezeñu kompletu haree iha PowerPoint depois download.', 'Edit the slide text here. The full design shows in PowerPoint after download.', 'Edite o texto dos diapositivos aqui. O design completo vê-se no PowerPoint.'],
    pvXlsNote: ['Klik iha sélula atu hadi’a. Sélula ho fórmula ne\'ebé hadi’a sai valór.', 'Click a cell to edit it. An edited formula cell becomes a value.', 'Clique numa célula para editar. Uma fórmula editada passa a valor.'],
    pvCsvNote: ['Klik iha sélula atu hadi’a.', 'Click a cell to edit it.', 'Clique numa célula para editar.'],
    pvBack: ['← Fila ba lista ZIP', '← Back to ZIP list', '← Voltar à lista ZIP'],
    pvOpen: ['👁 Haree', '👁 Open', '👁 Abrir'],
    pvZipNote: ['Klik 👁 atu haree no hadi’a file ida. Mudansa tama iha ZIP bainhira download.', 'Click 👁 to view and edit a file. Changes go into the ZIP when downloaded.', 'Clique 👁 para ver e editar. As alterações entram no ZIP ao transferir.'],
    pvPrep: ['Prepara file…', 'Preparing file…', 'A preparar…'],
    pvMissing: ['Karakter balu la iha iha font PDF, la tama iha file:', 'Some characters are not in the PDF font and were left out:', 'Alguns caracteres não existem na fonte PDF e foram omitidos:'],
    pvPrint: ['🖨 Imprime', '🖨 Print', '🖨 Imprimir'],
    pvOcNo: ['🔒 Haree de\'it – download no imprime la permite ba Komisaun Organizadora.', '🔒 View only – downloading and printing are not allowed for the Organizing Committee.', '🔒 Só visualização – transferir e imprimir não é permitido para a Comissão Organizadora.'],
    pvPrinting: ['Prepara imprime…', 'Preparing to print…', 'A preparar impressão…'],
    pvNoPrint: ['Tipu file ne\'e la bele imprime direta – download uluk.', 'This file type cannot be printed directly – download it first.', 'Este tipo de ficheiro não pode ser impresso diretamente – transfira primeiro.'],
    pvMore: ['Hatudu liña # de\'it.', 'Showing # rows only.', 'Mostra só # linhas.']
  };
  try { if (typeof D !== 'undefined') Object.keys(L3).forEach(k => { if (!D[k]) D[k] = L3[k]; }); } catch (e) { self.lmsmErr && lmsmErr(e, 'main-21:68'); }
  const T = k => { try { return t(k); } catch (e) { return (L3[k] || [k])[0]; } };
  const H = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = m => { const x = document.createElement('div'); x.className = 'toast'; x.textContent = m; (W || document.body).appendChild(x); setTimeout(() => x.remove(), 3800); };
  const errOf = e => String((e && e.message) || e);

  // ───── libraria (karrega bainhira presiza de'it) ─────
  const LIBS = {      // docs/vendor/ (husi .github/vendor/libs.json)
    JSZip: ['vendor/jszip@3.10.1/jszip.min.js'],
    PDFLib: ['vendor/pdf-lib@1.17.1/pdf-lib.min.js'],
    pdfjsLib: ['vendor/pdf.js@3.11.174/pdf.min.js'],
    docx: ['vendor/docx-preview@0.4.1/docx-preview.min.js']
  };
  const libP = {};
  function addScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { s.remove(); rej(new Error('Script la karrega: ' + src)); }; document.head.appendChild(s); });
  }
  function lib(g) {
    if (window[g]) return Promise.resolve(window[g]);
    if (libP[g]) return libP[g];
    return libP[g] = (async () => {
      if (g === 'docx') await lib('JSZip');
      let err = null;
      for (const u of LIBS[g]) { try { await addScript(u); if (window[g]) break; } catch (e) { err = e; } }
      if (!window[g]) { libP[g] = null; throw err || new Error('Libraria ' + g + ' la karrega'); }
      if (g === 'pdfjsLib') window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.js@3.11.174/pdf.worker.min.js';
      return window[g];
    })();
  }

  // ───── tipu file ─────
  const DOCX_M = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const MIME = { pdf: 'application/pdf', docx: DOCX_M, pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
    csv: 'text/csv;charset=utf-8', zip: 'application/zip', txt: 'text/plain;charset=utf-8' };
  const extOf = n => ((String(n || '').match(/\.([a-z0-9]+)$/i) || [])[1] || '').toLowerCase();
  function kindOf(f) {
    const e = extOf(f.name), m = String(f.mime || '');
    if (e === 'pdf' || /pdf/.test(m)) return 'pdf';
    if (e === 'docx' || /wordprocessingml/.test(m)) return 'docx';
    if (e === 'pptx' || /presentationml/.test(m)) return 'pptx';
    if (e === 'xlsx' || /spreadsheetml/.test(m)) return 'xlsx';
    if (/^(png|jpe?g|webp|gif)$/.test(e) || /^image\//.test(m)) return 'img';
    if (e === 'csv' || /csv/.test(m)) return 'csv';
    if (e === 'zip' || /zip/.test(m)) return 'zip';
    if (/^(txt|json|md|xml)$/.test(e) || /^text\/plain/.test(m)) return 'txt';
    return 'other';
  }
  const ICON = { pdf: '📕', docx: '📝', pptx: '📊', xlsx: '📗', img: '🖼', csv: '📋', zip: '🗜', txt: '📄', other: '📄' };
  const b64u8 = b => { const s = atob(String(b || '').replace(/^data:[^,]*,/, '')), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  const u8b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const kb = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';

  // ───── kapta download hotu iha aplikasaun ─────
  const nativeClick = HTMLAnchorElement.prototype.click;
  const wants = a => !!(a && a.hasAttribute && a.hasAttribute('download') && !(a.dataset && a.dataset.pvOk) && /^(blob:|data:)/i.test(a.href || ''));
  function grab(a) {
    const href = a.href, name = a.getAttribute('download') || 'dokumentu';
    fetch(href).then(r => r.blob()).then(async b => add({ name, mime: b.type, u8: new Uint8Array(await b.arrayBuffer()) }))
      .catch(() => { if (window.lmsmIsOC && window.lmsmIsOC()) return; a.dataset.pvOk = '1'; nativeClick.call(a); });       // la konsege kapta → download normál (OC: la permite)
  }
  HTMLAnchorElement.prototype.click = function () { if (wants(this)) { grab(this); return; } return nativeClick.apply(this, arguments); };
  document.addEventListener('click', e => {
    const a = e.target && e.target.closest ? e.target.closest('a[download]') : null;
    if (!wants(a)) return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    grab(a);
  }, true);
  // "Dokumentu prontu" (exportDocs, poster + fixa avaliasaun, …) loke kedas iha janela haree
  try {
    if (typeof showFiles === 'function') showFiles = function (files) {
      try { if (typeof $ === 'function' && $('#modal')) $('#modal').innerHTML = ''; } catch (e) { self.lmsmErr && lmsmErr(e, 'main-21:139'); }
      (files || []).forEach(r => add({ name: r.name, mime: r.mime, u8: b64u8(r.b64) }));
    };
  } catch (e) { console.warn('LMSM Preview: showFiles', e); }

  function realDownload(u8, mime, name) {
    if (window.lmsmIsOC && window.lmsmIsOC()) { say(T('pvOcNo')); return; }   // OC: haree de'it
    const a = document.createElement('a');
    a.dataset.pvOk = '1'; a.href = URL.createObjectURL(new Blob([u8], { type: mime || 'application/octet-stream' })); a.download = name;
    document.body.appendChild(a); nativeClick.call(a);
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 60000);
  }

  // ───── janela haree ─────
  const PV = { files: [], cur: -1, zoom: 1, V: null, busy: false };
  let W = null;
  const q = s => W && W.querySelector(s);

  function add(f) {
    f.orig = f.u8; f.mime = f.mime || MIME[extOf(f.name)] || ''; f.kind = kindOf(f);
    PV.files.push(f);
    if (!W) openWin();
    tabs();
    if (PV.cur < 0) show(PV.files.length - 1);
    foot();
  }

  function openWin() {
    W = document.createElement('div'); W.id = 'pvW';
    W.innerHTML = `<div class="pvTop"><b id="pvName">${T('pvTitle')}</b>
      <button id="pvZo" title="Zoom −">−</button><button id="pvZr" title="Zoom">100%</button><button id="pvZi" title="Zoom +">+</button>
      <button id="pvX">${T('pvClose')}</button></div>
      <div class="pvTabs" id="pvTabs"></div><div class="pvTool" id="pvTool"></div>
      <div class="pvBody" id="pvBody"></div>
      <div class="pvFoot"><span class="pvSt" id="pvSt"></span><button id="pvRev">${T('pvRevert')}</button>
      <button id="pvAll" style="display:none"></button><button id="pvPr">${T('pvPrint')}</button><button class="pvDl" id="pvDl">${T('pvDl')}</button></div>`;
    document.body.appendChild(W);
    document.documentElement.style.overflow = 'hidden';
    q('#pvX').onclick = closeWin;
    q('#pvDl').onclick = () => dlFile(PV.cur);
    q('#pvAll').onclick = dlAll;
    q('#pvPr').onclick = printCur;
    q('#pvRev').onclick = revert;
    q('#pvZo').onclick = () => zoom(PV.zoom / 1.25);
    q('#pvZi').onclick = () => zoom(PV.zoom * 1.25);
    q('#pvZr').onclick = () => zoom(1);
  }
  function closeWin() {
    if (PV.files.some(f => (f.edited || f.pending) && !f.done) && !confirm(T('pvUnsaved'))) return;
    if (W) W.remove(); W = null; document.documentElement.style.overflow = '';
    PV.files = []; PV.cur = -1; PV.V = null; PV.zoom = 1;
  }
  function tabs() {
    const box = q('#pvTabs'); if (!box) return;
    box.innerHTML = PV.files.length < 2 ? '' : PV.files.map((f, i) =>
      `<button data-i="${i}" class="${i === PV.cur ? 'on' : ''}" title="${H(f.name)}">${ICON[f.kind]} ${(f.edited || f.pending) ? '● ' : ''}${H(f.name)}</button>`).join('');
    box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => show(+b.dataset.i));
    const all = q('#pvAll'); all.style.display = PV.files.length > 1 ? '' : 'none'; all.textContent = T('pvDlAll') + ' (' + PV.files.length + ')';
  }
  function foot() {
    if (!W) return;
    const f = PV.files[PV.cur];
    q('#pvSt').textContent = !f ? '' : (f.edited || f.pending) ? T('pvChanged') : f.done ? T('pvSaved') : '';
    q('#pvRev').style.display = f && (f.edited || f.pending) ? '' : 'none';
    q('#pvPr').style.display = f && /^(pdf|img|docx)$/.test(f.kind) ? '' : 'none';
    q('#pvZr').textContent = Math.round(PV.zoom * 100) + '%';
    tabs();
  }
  const busyHtml = m => `<div class="pvCenter"><div class="pvSpin"></div>${H(m || T('pvLoading'))}</div>`;

  async function commitCur() {
    const V = PV.V, f = PV.files[PV.cur];
    if (!V || !f || !V.commit || !f.pending) return;
    const u8 = await V.commit();
    f.pending = false;
    if (u8) { f.u8 = u8; f.edited = f.u8 !== f.orig; }
  }
  async function show(i) {
    if (PV.busy) return;
    PV.busy = true;
    try {
      try { await commitCur(); } catch (e) { say(T('pvErr') + ' ' + errOf(e)); }
      PV.cur = i; PV.V = null;
      const f = PV.files[i];
      q('#pvName').textContent = ICON[f.kind] + ' ' + f.name;
      q('#pvTool').innerHTML = ''; q('#pvBody').innerHTML = busyHtml(); foot();
      PV.V = await openViewer(f, q('#pvBody'), q('#pvTool'), foot);
    } finally { PV.busy = false; }
    if (W) foot();
  }
  async function openViewer(f, body, tool, onDirty) {
    const ctx = { f, body, tool, dirty: () => { f.pending = true; f.done = false; onDirty && onDirty(); } };
    try {
      const fn = VIEW[f.kind] || VIEW.other;
      const V = (await fn(ctx)) || {};
      if (V.zoom) V.zoom(PV.zoom);
      return V;
    } catch (e) {
      console.error(e);
      body.innerHTML = `<div class="pvCenter">⚠️ ${H(T('pvErr'))} ${H(errOf(e))}<br><br>${H(T('pvNoPrev'))}</div>`;
      return {};
    }
  }
  function zoom(z) {
    PV.zoom = Math.min(4, Math.max(0.3, z));
    if (PV.V && PV.V.zoom) PV.V.zoom(PV.zoom);
    foot();
  }
  async function dlFile(i) {
    if (window.lmsmIsOC && window.lmsmIsOC()) { say(T('pvOcNo')); return; }
    const f = PV.files[i]; if (!f) return;
    const btn = q('#pvDl'), old = btn.textContent; btn.disabled = true; btn.textContent = T('pvPrep');
    try {
      if (i === PV.cur) await commitCur();
      realDownload(f.u8, f.mime || MIME[extOf(f.name)], f.name);
      f.done = true;
    } catch (e) { say(T('pvErr') + ' ' + errOf(e)); }
    btn.disabled = false; btn.textContent = old; foot();
  }
  /** 🖨 Imprime: PDF no imajen direta; Word → PDF (servidór, watermark hanesan) → imprime. */
  async function printCur() {
    if (window.lmsmIsOC && window.lmsmIsOC()) { say(T('pvOcNo')); return; }
    const f = PV.files[PV.cur]; if (!f) return;
    const btn = q('#pvPr'), old = btn.textContent; btn.disabled = true; btn.textContent = T('pvPrinting');
    try {
      await commitCur();
      let u8 = f.u8, kind = f.kind, mime = f.mime;
      if (kind === 'docx') {
        if (typeof api !== 'function') throw new Error('api');
        const r = await api('pvDocxPdf', u8b64(u8), f.name); u8 = b64u8(r.b64); kind = 'pdf';
      }
      if (kind !== 'pdf' && kind !== 'img') { say(T('pvNoPrint')); return; }
      const url = URL.createObjectURL(new Blob([u8], { type: kind === 'pdf' ? 'application/pdf' : (mime || 'image/png') }));
      const fr = document.createElement('iframe');
      fr.style.cssText = 'position:fixed;right:0;bottom:0;width:2px;height:2px;border:0;opacity:0';
      const go = () => setTimeout(() => { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { window.open(url, '_blank'); } }, kind === 'pdf' ? 700 : 300);
      if (kind === 'img') fr.srcdoc = '<html><head><style>@page{margin:8mm}body{margin:0;text-align:center}img{max-width:100%;max-height:100vh}</style></head><body><img alt="" src="' + url + '"></body></html>';
      else fr.src = url;
      fr.onload = go;
      document.body.appendChild(fr);
      setTimeout(() => { fr.remove(); URL.revokeObjectURL(url); }, 300000);
    } catch (e) { say(T('pvErr') + ' ' + errOf(e)); }
    finally { btn.disabled = false; btn.textContent = old; foot(); }
  }
  async function dlAll() {
    for (let i = 0; i < PV.files.length; i++) { await dlFile(i); await new Promise(r => setTimeout(r, 700)); }
  }
  async function revert() {
    const f = PV.files[PV.cur]; if (!f) return;
    f.u8 = f.orig; f.st = null; f.zip = null; f.kids = null; f.pending = false; f.edited = false;
    PV.V = null; const i = PV.cur; PV.cur = -1; await show(i);
  }

  // ───── utilidade XML ─────
  const NS = { w: 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', a: 'http://schemas.openxmlformats.org/drawingml/2006/main',
    s: 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', r: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
    xml: 'http://www.w3.org/XML/1998/namespace' };
  const parseX = s => new DOMParser().parseFromString(s, 'application/xml');
  function serX(doc, orig) {
    let s = new XMLSerializer().serializeToString(doc);
    if (!/^<\?xml/.test(s)) { const m = String(orig || '').match(/^<\?xml[^>]*\?>/); s = (m ? m[0] : '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>') + '\n' + s; }
    return s;
  }
  const kids = (n, ns, ln) => Array.from(n.getElementsByTagNameNS(ns, ln));
  const child = (n, ln) => { for (let c = n && n.firstChild; c; c = c.nextSibling) if (c.nodeType === 1 && c.localName === ln) return c; return null; };
  const under = (n, re) => { for (let p = n.parentNode; p && p.nodeType === 1; p = p.parentNode) if (re.test(p.localName)) return true; return false; };

  /** Testu parágrafu (Word 'w' ka PowerPoint 'a') hanesan lista pedasu: t = testu, tab, br = liña foun, pb = page break. */
  function segsOf(p, mode) {
    const ns = p.namespaceURI, out = [];
    const SKIP = mode === 'w' ? /^(pPr|rPr|instrText|delText|drawing|pict|txbxContent|AlternateContent|object|del|moveFrom|p)$/ : /^(pPr|rPr|endParaRPr|p)$/;
    (function walk(n) {
      for (let c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType !== 1) continue;
        const ln = c.localName, mine = c.namespaceURI === ns;
        if (mine && ln === 't') { out.push({ k: 't', n: c, text: c.textContent }); continue; }
        if (SKIP.test(ln)) continue;
        if (mine && mode === 'w' && ln === 'tab' && n.localName === 'r') { out.push({ k: 'tab', n: c, text: '\t' }); continue; }
        if (mine && (ln === 'br' || (mode === 'w' && ln === 'cr'))) {
          const ty = mode === 'w' ? (c.getAttributeNS(ns, 'type') || '') : '';
          out.push(ty === 'page' || ty === 'column' ? { k: 'pb', n: c, text: '' } : { k: 'br', n: c, text: '\n' });
          continue;
        }
        walk(c);
      }
    })(p);
    return out;
  }
  const paraText = (p, mode) => segsOf(p, mode).map(s => s.text).join('');

  /** Diferensa entre testu tuan no foun, liafuan ba liafuan: [{a, de, ins}] (a..de = parte tuan ne'ebé troka ho ins). */
  function hunks(old, nt) {
    let a = 0; while (a < old.length && a < nt.length && old[a] === nt[a]) a++;
    let b = 0; while (b < old.length - a && b < nt.length - a && old[old.length - 1 - b] === nt[nt.length - 1 - b]) b++;
    const o = old.slice(a, old.length - b), n = nt.slice(a, nt.length - b);
    const tok = s => s.match(/[\p{L}\p{N}_]+|\s+|[^\p{L}\p{N}_\s]/gu) || [];
    const A = tok(o), B = tok(n), m = A.length, k = B.length;
    if (!m || !k || m * k > 250000) return [{ a, de: old.length - b, ins: n }];
    const Lc = Array.from({ length: m + 1 }, () => new Uint16Array(k + 1));
    for (let i = m - 1; i >= 0; i--) for (let j = k - 1; j >= 0; j--) Lc[i][j] = A[i] === B[j] ? Lc[i + 1][j + 1] + 1 : Math.max(Lc[i + 1][j], Lc[i][j + 1]);
    const out = []; let i = 0, j = 0, pa = a, cur = null;
    while (i < m || j < k) {
      if (i < m && j < k && A[i] === B[j]) { if (cur) { out.push(cur); cur = null; } pa += A[i].length; i++; j++; }
      else if (j < k && (i >= m || Lc[i][j + 1] >= Lc[i + 1][j])) { if (!cur) cur = { a: pa, de: pa, ins: '' }; cur.ins += B[j]; j++; }
      else { if (!cur) cur = { a: pa, de: pa, ins: '' }; cur.de += A[i].length; pa += A[i].length; i++; }
    }
    if (cur) out.push(cur);
    return out;
  }
  /** Troka testu parágrafu ida ho testu foun, hodi muda de'it liafuan ne'ebé diferente (formatu sira seluk la muda). */
  function patchPara(p, nt, mode) {
    const old = paraText(p, mode);
    if (nt === old) return false;
    hunks(old, nt).reverse().forEach(h => applyHunk(p, mode, h.a, h.de, h.ins));
    return true;
  }
  function applyHunk(p, mode, a, de, ins) {
    const doc = p.ownerDocument, ns = p.namespaceURI, pre = p.prefix ? p.prefix + ':' : '';
    const mk = ln => doc.createElementNS(ns, pre + ln);
    const keep = el => { if (mode === 'w') el.setAttributeNS(NS.xml, 'xml:space', 'preserve'); return el; };
    const mkT = s => { const x = keep(mk('t')); x.textContent = s; return x; };
    const sg = segsOf(p, mode); let pos = 0;
    sg.forEach(s => { s.st = pos; pos += s.text.length; s.en = pos; });
    // fatin atu hatama testu foun
    let host = sg.find(s => s.k === 't' && s.st < a && a <= s.en) || sg.find(s => s.k === 't' && s.st === a) || null;
    let off = host ? a - host.st : 0;
    // 1) hamoos
    sg.forEach(s => {
      if (s.en <= a || s.st >= de || s.st === s.en) return;
      if (s.k === 't') { const from = Math.max(a, s.st) - s.st, to = Math.min(de, s.en) - s.st; s.n.textContent = s.text.slice(0, from) + s.text.slice(to); keep(s.n); }
      else if (s.n.parentNode) s.n.parentNode.removeChild(s.n);
    });
    if (!ins) return true;
    // 2) se laiha testu iha fatin ne'e: kria <t> foun
    if (!host) {
      const live = sg.filter(s => s.n.parentNode);
      const prev = live.filter(s => s.en <= a).pop(), next = live.find(s => s.st >= a);
      let tn;
      if (mode === 'w') {
        tn = mkT('');
        if (prev) prev.n.parentNode.insertBefore(tn, prev.n.nextSibling);
        else if (next) next.n.parentNode.insertBefore(tn, next.n);
        else {
          const r = mk('r'), ppr = child(p, 'pPr'), mr = ppr && child(ppr, 'rPr');
          if (mr) { const rp = mk('rPr'); Array.from(mr.childNodes).forEach(c => { if (!/^(ins|del|rPrChange)$/.test(c.localName)) rp.appendChild(c.cloneNode(true)); }); r.appendChild(rp); }
          r.appendChild(tn); p.appendChild(r);
        }
      } else {
        const anyRun = kids(p, ns, 'r')[0];
        let r;
        if (anyRun) { r = anyRun.cloneNode(true); const tt = child(r, 't'); if (tt) tt.textContent = ''; else r.appendChild(mk('t')); }
        else {
          r = mk('r'); const epr = child(p, 'endParaRPr');
          const rp = mk('rPr'); if (epr) { Array.from(epr.attributes).forEach(x => rp.setAttribute(x.name, x.value)); Array.from(epr.childNodes).forEach(c => rp.appendChild(c.cloneNode(true))); }
          r.appendChild(rp); r.appendChild(mk('t'));
        }
        if (prev) prev.n.parentNode.insertBefore(r, prev.k === 'br' ? prev.n.nextSibling : prev.n.parentNode.nextSibling);
        else if (next) { const ref = next.k === 'br' ? next.n : next.n.parentNode; ref.parentNode.insertBefore(r, ref); }
        else { const epr = child(p, 'endParaRPr'); epr ? p.insertBefore(r, epr) : p.appendChild(r); }
        tn = child(r, 't');
      }
      host = { n: tn }; off = 0;
    }
    // 3) hatama
    const n0 = host.n, txt = n0.textContent, before = txt.slice(0, off), after = txt.slice(off);
    const parts = mode === 'w' ? ins.split(/(\t|\n)/) : ins.split(/(\n)/);
    if (parts.length === 1) { n0.textContent = before + ins + after; keep(n0); return true; }
    if (mode === 'w') {
      n0.textContent = before + parts[0]; keep(n0); let ref = n0;
      for (let k = 1; k < parts.length; k += 2) {
        const sep = mk(parts[k] === '\t' ? 'tab' : 'br'); ref.parentNode.insertBefore(sep, ref.nextSibling);
        const tt = mkT(parts[k + 1] + (k + 2 >= parts.length ? after : '')); sep.parentNode.insertBefore(tt, sep.nextSibling); ref = tt;
      }
    } else {
      const run = n0.parentNode; n0.textContent = before + parts[0]; let ref = run;
      for (let k = 1; k < parts.length; k += 2) {
        const br = mk('br'), rpr = child(run, 'rPr'); if (rpr) br.appendChild(rpr.cloneNode(true));
        ref.parentNode.insertBefore(br, ref.nextSibling);
        const r2 = mk('r'); if (rpr) r2.appendChild(rpr.cloneNode(true));
        const tt = mk('t'); tt.textContent = parts[k + 1] + (k + 2 >= parts.length ? after : ''); r2.appendChild(tt);
        br.parentNode.insertBefore(r2, br.nextSibling); ref = r2;
      }
    }
    return true;
  }
  // testu husi HTML ne'ebé hadia (docx-preview: tab =  )
  function htmlText(el) {
    let s = '';
    (function w(n) {
      for (let c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) s += c.data;
        else if (c.nodeType === 1) {
          if (c.tagName === 'BR') s += '\n';
          else if (/^(DIV|P)$/.test(c.tagName) && s && !s.endsWith('\n')) { s += '\n'; w(c); }
          else w(c);
        }
      }
    })(el);
    return s.replace(/ /g, '\t');
  }
  function plainInput(el, onChange) {
    el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); document.execCommand('insertLineBreak'); } });
    el.addEventListener('paste', e => { e.preventDefault(); const tx = (e.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, tx); });
    el.addEventListener('input', onChange);
  }
  const btn = (html, cls) => { const b = document.createElement('button'); b.innerHTML = html; if (cls) b.className = cls; return b; };

  const VIEW = {};

  // ═════════ WORD (.docx) ═════════
  VIEW.docx = async ctx => {
    const { f, body, tool } = ctx;
    const [JSZ, dx] = [await lib('JSZip'), await lib('docx')];
    const zip = await JSZ.loadAsync(f.u8), part = zip.file('word/document.xml');
    if (!part) throw new Error('word/document.xml la iha');
    const xmlStr = await part.async('string'), xd = parseX(xmlStr);
    body.innerHTML = '<div class="pvZ pvDocx"></div>';
    const host = body.firstChild;
    await dx.renderAsync(f.u8, host, host, { className: 'pvdx', inWrapper: true, breakPages: false, ignoreLastRenderedPageBreak: true,
      renderHeaders: true, renderFooters: true, experimental: true, useBase64URL: true, ignoreFonts: false });
    // liga parágrafu HTML ↔ parágrafu XML (tuir orden no testu)
    const xps = kids(xd, NS.w, 'p').filter(p => !under(p, /^(txbxContent|AlternateContent|Fallback|hdr|ftr)$/));
    const hps = Array.from(host.querySelectorAll('article p'));
    const map = new Map(); let j = 0;
    hps.forEach(hp => {
      const ht = htmlText(hp);
      for (let k = j; k < Math.min(xps.length, j + 8); k++) if (paraText(xps[k], 'w') === ht) { map.set(hp, xps[k]); hp.__old = ht; j = k + 1; return; }
    });
    let edit = false;
    const bE = btn(T('pvEdit')), bP = btn(T('pvToPdf')), hint = document.createElement('span');
    hint.className = 'pvHint';
    tool.append(bE, bP, hint);
    hps.forEach(hp => { if (map.has(hp)) plainInput(hp, () => { hp.__t = 1; ctx.dirty(); }); });
    bE.onclick = () => {
      edit = !edit; host.classList.toggle('ed', edit); bE.classList.toggle('on', edit); bE.innerHTML = edit ? T('pvView') : T('pvEdit');
      hint.textContent = edit ? T('pvEditHint') : '';
      hps.forEach(hp => { if (map.has(hp)) hp.contentEditable = edit ? 'true' : 'false'; else hp.classList.toggle('pvLock', edit); });
    };
    bP.onclick = async () => {
      const old = bP.innerHTML; bP.disabled = true; bP.innerHTML = T('pvMakingPdf');
      try {
        if (f.pending) { const u8 = await V.commit(); f.pending = false; if (u8) { f.u8 = u8; f.edited = true; } foot(); }
        if (typeof api !== 'function') throw new Error('api');
        const r = await api('pvDocxPdf', u8b64(f.u8), f.name);
        add({ name: r.name, mime: r.mime, u8: b64u8(r.b64) });
        show(PV.files.length - 1);
      } catch (e) { say(errOf(e)); }
      bP.disabled = false; bP.innerHTML = old;
    };
    let fitW = 0;
    const V = {
      zoom: z => { if (!fitW) { const s = host.querySelector('section.pvdx'); fitW = s ? s.offsetWidth : 800; }
        const fit = Math.min(1, (body.clientWidth - 24) / fitW); host.style.zoom = String(fit * z); },
      commit: async () => {
        let n = 0;
        map.forEach((xp, hp) => {
          if (!hp.__t) return; hp.__t = 0;
          let nt = htmlText(hp); const ot = paraText(xp, 'w');
          if (nt.endsWith('\n') && !ot.endsWith('\n')) nt = nt.slice(0, -1);
          if (patchPara(xp, nt, 'w')) n++;
        });
        if (!n) return null;
        zip.file('word/document.xml', serX(xd, xmlStr));
        return new Uint8Array(await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE', mimeType: DOCX_M }));
      }
    };
    return V;
  };

  // ═════════ PÁJINA (PDF no imajen): haree + troka tekstu + aumenta tekstu + taka área + rota ═════════
  function hex2rgb(h) { const m = String(h || '#000000').replace('#', ''); return [parseInt(m.slice(0, 2), 16) / 255, parseInt(m.slice(2, 4), 16) / 255, parseInt(m.slice(4, 6), 16) / 255]; }
  const rgb2hex = (r, g, b) => '#' + [r, g, b].map(x => ('0' + Math.round(x).toString(16)).slice(-2)).join('');
  const FONT_CSS = o => o.serif ? '"Times New Roman",Times,serif' : 'Arial,Helvetica,sans-serif';
  const BASE = 0.925, LH = 1.15;    // liña bázika no distánsia entre liña (hanesan iha haree no iha file)

  /** M: { n, dims(i,st)->{W,H}, draw(i,canvas,scale,st), items(i,st)->[...]|null, build(st)->u8, canDelete, defSize } */
  async function pagesView(ctx, M) {
    const { f, body, tool } = ctx;
    const st = f.st;
    let mode = 'view', sel = null, fit = 1;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const S = () => fit * PV.zoom;
    const wrap = document.createElement('div'); body.innerHTML = ''; body.appendChild(wrap);
    // ferramenta
    const modes = [['view', T('pvView')], ['repl', T('pvRepl')], ['text', T('pvAddT')], ['box', T('pvBox')]].filter(m => m[0] !== 'repl' || M.items);
    const mB = {};
    modes.forEach(([k, l]) => { const b = btn(l); b.onclick = () => setMode(k); mB[k] = b; tool.appendChild(b); });
    const props = document.createElement('span'); props.className = 'pvProps'; tool.appendChild(props);
    const hint = document.createElement('span'); hint.className = 'pvHint'; tool.appendChild(hint);
    const P = [];   // {el, cv, ov, drawn, scale}
    function setMode(k) {
      mode = k; Object.keys(mB).forEach(x => mB[x].classList.toggle('on', x === k));
      hint.textContent = T({ view: 'pvHintView', repl: 'pvHintRepl', text: 'pvHintText', box: 'pvHintBox' }[k]);
      P.forEach((p, i) => { p.ov.className = 'pvOv m-' + k; drawOv(i); });
    }
    function layout() {
      const maxW = Math.max(...Array.from({ length: M.n }, (_, i) => M.dims(i, st).W));
      fit = Math.min(1.6, Math.max(0.2, (body.clientWidth - 28) / maxW));
      wrap.innerHTML = '';
      for (let i = 0; i < M.n; i++) {
        const d = M.dims(i, st), s = S(), sp = st.pg[i];
        const bar = document.createElement('div'); bar.className = 'pvPgBar';
        bar.innerHTML = `<span>${T('pvPage')} ${i + 1} / ${M.n}</span>`;
        const bR = btn(T('pvRot')); bR.onclick = () => rotate(i); bar.appendChild(bR);
        if (M.canDelete && M.n > 1) { const bD = btn(sp.del ? T('pvKeepPg') : T('pvDelPg')); bD.onclick = () => delPage(i); bar.appendChild(bD); }
        const el = document.createElement('div'); el.className = 'pvPg' + (sp.del ? ' del' : '');
        el.style.width = d.W * s + 'px'; el.style.height = d.H * s + 'px';
        const cv = document.createElement('canvas'), ov = document.createElement('div'); ov.className = 'pvOv m-' + mode;
        el.append(cv, ov); wrap.append(bar, el);
        P[i] = { el, cv, ov, drawn: 0 };
        ov.addEventListener('pointerdown', e => down(i, e));
      }
      lazy();
    }
    let io = null;
    function lazy() {
      if (io) io.disconnect();
      io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) paint(+e.target.dataset.i); }), { root: body, rootMargin: '800px 0px' });
      P.forEach((p, i) => { p.el.dataset.i = i; io.observe(p.el); drawOv(i); });
    }
    async function paint(i) {
      const p = P[i], s = S();
      if (!p || p.drawn === s) return;
      p.drawn = s;
      try { await M.draw(i, p.cv, s * dpr, st); } catch (e) { console.warn(e); }
      if (mode === 'repl') drawOv(i);
    }
    // ── objetu (tekstu / kaixa) ──
    async function drawOv(i) {
      const p = P[i]; if (!p) return;
      const s = S(), sp = st.pg[i]; p.ov.innerHTML = '';
      if (mode === 'repl' && M.items) {
        const its = await M.items(i, st);
        if (its && !its.length && i === 0) hint.textContent = T('pvNoText');
        (its || []).forEach(it => {
          if (sp.ov.some(o => o.src === it.k)) return;
          const h = document.createElement('div'); h.className = 'pvHit'; h.title = it.str;
          Object.assign(h.style, { left: it.x * s + 'px', top: it.y * s + 'px', width: it.w * s + 'px', height: it.h * s + 'px' });
          h.onpointerdown = e => { e.stopPropagation(); };
          h.onclick = e => { e.stopPropagation(); replaceItem(i, it); };
          p.ov.appendChild(h);
        });
      }
      sp.ov.forEach(o => p.ov.appendChild(ovEl(i, o)));
    }
    function ovEl(i, o) {
      const s = S(), el = document.createElement('div');
      el.className = 'pvO' + (o === sel ? ' sel' : '');
      el.style.left = o.x * s + 'px'; el.style.top = o.y * s + 'px';
      el.onpointerdown = e => { e.stopPropagation(); if (sel !== o) select(i, o, el); };
      if (o.k === 'r') {
        Object.assign(el.style, { width: o.w * s + 'px', height: o.h * s + 'px', background: o.bg });
        const rs = document.createElement('div'); rs.className = 'pvRs'; el.appendChild(rs);
        drag(rs, (dx, dy) => { o.w = Math.max(2, o.w + dx / s); o.h = Math.max(2, o.h + dy / s); el.style.width = o.w * s + 'px'; el.style.height = o.h * s + 'px'; });
      } else {
        const tx = document.createElement('div'); tx.className = 'pvTx'; tx.contentEditable = 'true'; tx.spellcheck = false;
        Object.assign(tx.style, { fontSize: o.size * s + 'px', fontFamily: FONT_CSS(o), fontWeight: o.bold ? '700' : '400', color: o.color });
        tx.innerText = o.text;
        Object.assign(el.style, { background: o.cover ? o.bg : 'transparent', minWidth: o.cover ? o.w * s + 'px' : '', minHeight: o.cover ? o.h * s + 'px' : '' });
        plainInput(tx, () => { o.text = htmlText(tx); ctx.dirty(); });
        tx.addEventListener('focus', () => { if (sel !== o) select(i, o, el); });
        el.appendChild(tx); o._tx = tx;
      }
      const hd = document.createElement('div'); hd.className = 'pvH'; hd.textContent = '✥'; el.appendChild(hd);
      drag(hd, (dx, dy) => { o.x += dx / s; o.y += dy / s; el.style.left = o.x * s + 'px'; el.style.top = o.y * s + 'px'; });
      o._el = el;
      return el;
    }
    function drag(h, mv) {
      h.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation(); h.setPointerCapture(e.pointerId);
        let x = e.clientX, y = e.clientY;
        const m = ev => { mv(ev.clientX - x, ev.clientY - y); x = ev.clientX; y = ev.clientY; ctx.dirty(); };
        const u = () => { h.removeEventListener('pointermove', m); h.removeEventListener('pointerup', u); h.removeEventListener('pointercancel', u); };
        h.addEventListener('pointermove', m); h.addEventListener('pointerup', u); h.addEventListener('pointercancel', u);
      });
    }
    function select(i, o, el) {
      sel = o;
      P.forEach(p => p.ov.querySelectorAll('.pvO.sel').forEach(x => x.classList.remove('sel')));
      if (el) el.classList.add('sel');
      propsBar(i, o);
    }
    function refreshOv(i, o) {
      const p = P[i], old = o._el; if (!p || !old) return;
      const nw = ovEl(i, o); old.replaceWith(nw); nw.classList.add('sel');
    }
    function propsBar(i, o) {
      props.innerHTML = '';
      if (!o) return;
      const up = () => { refreshOv(i, o); ctx.dirty(); };
      if (o.k === 't') {
        const m = btn('A−'), sz = document.createElement('b'), pl = btn('A+'), bb = btn('<b>B</b>'), ff = btn(o.serif ? 'Times' : 'Arial');
        sz.textContent = Math.round(o.size * 10) / 10; bb.classList.toggle('on', !!o.bold);
        m.onclick = () => { o.size = Math.max(4, Math.round((o.size - 1) * 10) / 10); up(); propsBar(i, o); };
        pl.onclick = () => { o.size = Math.round((o.size + 1) * 10) / 10; up(); propsBar(i, o); };
        bb.onclick = () => { o.bold = !o.bold; up(); propsBar(i, o); };
        ff.onclick = () => { o.serif = !o.serif; up(); propsBar(i, o); };
        const cl = document.createElement('label'); cl.innerHTML = T('pvColor') + ' <input type="color">'; cl.querySelector('input').value = o.color;
        cl.querySelector('input').oninput = e => { o.color = e.target.value; up(); };
        const cv = document.createElement('label'); cv.innerHTML = `<input type="checkbox" ${o.cover ? 'checked' : ''}> ${T('pvCover')} <input type="color">`;
        const [ck, cc] = cv.querySelectorAll('input'); cc.value = o.bg || '#ffffff';
        ck.onchange = () => { o.cover = ck.checked; up(); };
        cc.oninput = e => { o.bg = e.target.value; up(); };
        props.append(m, sz, pl, bb, ff, cl, cv);
      } else {
        const cl = document.createElement('label'); cl.innerHTML = T('pvColor') + ' <input type="color">'; cl.querySelector('input').value = o.bg;
        cl.querySelector('input').oninput = e => { o.bg = e.target.value; up(); };
        props.append(cl);
      }
      const del = btn(T('pvDelOv')); del.title = 'Hamoos';
      del.onclick = () => { const sp = st.pg[i]; sp.ov.splice(sp.ov.indexOf(o), 1); sel = null; props.innerHTML = ''; drawOv(i); ctx.dirty(); };
      props.append(del);
    }
    // ── kór husi pájina (fundu no testu) ──
    function px(i, x, y) {
      const cv = P[i].cv, c = cv.getContext('2d'), k = cv.width / (M.dims(i, st).W);
      const X = Math.min(cv.width - 1, Math.max(0, Math.round(x * k))), Y = Math.min(cv.height - 1, Math.max(0, Math.round(y * k)));
      try { return c.getImageData(X, Y, 1, 1).data; } catch (e) { return [255, 255, 255, 255]; }
    }
    function bgAt(i, pts) {
      const v = pts.map(([x, y]) => px(i, x, y)), med = ch => v.map(a => a[ch]).sort((a, b) => a - b)[v.length >> 1];
      return rgb2hex(med(0), med(1), med(2));
    }
    function fgIn(i, it, bg) {
      let best = null, bl = 1e9; const B = hex2rgb(bg).map(x => x * 255);
      for (let a = 1; a < 12; a++) for (let b = 1; b < 4; b++) {
        const c = px(i, it.x + it.w * a / 12, it.y + it.h * (0.25 + b * 0.15));
        const d = -(Math.abs(c[0] - B[0]) + Math.abs(c[1] - B[1]) + Math.abs(c[2] - B[2]));
        if (d < bl) { bl = d; best = c; }
      }
      return best && -bl > 60 ? rgb2hex(best[0], best[1], best[2]) : '#000000';
    }
    function replaceItem(i, it) {
      const g = 2, bg = bgAt(i, [[it.x - g, it.y - g], [it.x + it.w + g, it.y - g], [it.x - g, it.y + it.h + g], [it.x + it.w + g, it.y + it.h + g], [it.x + it.w / 2, it.y - g], [it.x + it.w / 2, it.y + it.h + g]]);
      const o = { k: 't', x: it.x, y: it.y, w: it.w + it.size * 0.1, h: it.h, size: Math.round(it.size * 10) / 10, text: it.str, serif: it.serif, bold: it.bold,
        color: fgIn(i, it, bg), cover: true, bg, src: it.k };
      st.pg[i].ov.push(o); ctx.dirty(); drawOv(i).then(() => { select(i, o, o._el); focusEnd(o._tx); });
    }
    function focusEnd(el) {
      if (!el) return; el.focus();
      try { const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) { self.lmsmErr && lmsmErr(e, 'main-21:680'); }
    }
    function down(i, e) {
      if (st.pg[i].del) return;
      const r = P[i].ov.getBoundingClientRect(), s = S(), x = (e.clientX - r.left) / s, y = (e.clientY - r.top) / s;
      if (mode === 'text') {
        e.preventDefault();
        const sz = M.defSize(i, st), o = { k: 't', x, y: y - sz * 0.6, w: 0, h: 0, size: sz, text: '', serif: true, bold: false, color: '#000000', cover: false, bg: bgAt(i, [[x, y]]) };
        st.pg[i].ov.push(o); ctx.dirty(); drawOv(i).then(() => { select(i, o, o._el); focusEnd(o._tx); });
      } else if (mode === 'box') {
        e.preventDefault();
        const o = { k: 'r', x, y, w: 1, h: 1, bg: bgAt(i, [[x, y], [x - 2, y], [x, y - 2]]) };
        st.pg[i].ov.push(o); const el = ovEl(i, o); P[i].ov.appendChild(el); select(i, o, el);
        const ov = P[i].ov; ov.setPointerCapture(e.pointerId);
        const m = ev => { o.w = Math.max(1, (ev.clientX - r.left) / s - x); o.h = Math.max(1, (ev.clientY - r.top) / s - y); el.style.width = o.w * s + 'px'; el.style.height = o.h * s + 'px'; };
        const u = () => { ov.removeEventListener('pointermove', m); ov.removeEventListener('pointerup', u); if (o.w < 3 && o.h < 3) { o.w = 40; o.h = 14; refreshOv(i, o); } ctx.dirty(); };
        ov.addEventListener('pointermove', m); ov.addEventListener('pointerup', u);
      } else if (sel) { sel = null; props.innerHTML = ''; P.forEach(p => p.ov.querySelectorAll('.pvO.sel').forEach(x => x.classList.remove('sel'))); }
    }
    function rotate(i) {
      if (st.pg[i].ov.length) { say(T('pvRotBlock')); return; }
      st.pg[i].rot = (st.pg[i].rot + 90) % 360; ctx.dirty(); layout();
    }
    function delPage(i) {
      const sp = st.pg[i];
      if (!sp.del && st.pg.filter(x => !x.del).length < 2) { say(T('pvAllDel')); return; }
      sp.del = !sp.del; ctx.dirty(); layout();
    }
    layout(); setMode('view');
    return {
      zoom: () => { const top = body.scrollTop / Math.max(1, body.scrollHeight); layout(); body.scrollTop = top * body.scrollHeight; },
      commit: async () => {
        const empty = st.pg.every(p => !p.del && !p.rot && !p.ov.some(o => o.k === 'r' || o.cover || String(o.text).trim()));
        return empty ? st.base : await M.build(st);
      }
    };
  }
  const newState = (base, n) => ({ base, pg: Array.from({ length: n }, () => ({ ov: [], rot: 0, del: false })) });

  // ── PDF ──
  const encOk = new Map();
  function safeTxt(s, font, miss) {
    const ok = ch => { const k = font.name + '|' + ch; if (!encOk.has(k)) { try { font.encodeText(ch); encOk.set(k, true); } catch (e) { encOk.set(k, false); } } return encOk.get(k); };
    return Array.from(String(s).replace(/[\t\u2003]/g, '  ')).map(ch => {
      if (ok(ch)) return ch;
      const alt = { '\u2011': '-', '\u2212': '-', '\u00A0': ' ' }[ch];
      if (alt && ok(alt)) return alt;
      if (miss && !/[\uFE0F\u200D]/.test(ch)) miss.add(ch);
      return '';
    }).join('');
  }
  VIEW.pdf = async ctx => {
    const f = ctx.f, pdfjs = await lib('pdfjsLib');
    if (!f.st || f.st.kind !== 'pdf') f.st = null;
    const base = f.st ? f.st.base : f.u8;
    const doc = await pdfjs.getDocument({ data: base.slice(), isEvalSupported: false }).promise;   // seguransa: CVE-2024-4367 (auditoria 19-12-2026)
    const pgs = []; for (let i = 1; i <= doc.numPages; i++) pgs.push(await doc.getPage(i));
    if (!f.st) { f.st = newState(base, pgs.length); f.st.kind = 'pdf'; }
    const vp = (i, st, s) => pgs[i].getViewport({ scale: s || 1, rotation: (pgs[i].rotate + st.pg[i].rot) % 360 });
    const itemsC = {}, rendP = {};
    return pagesView(ctx, {
      n: pgs.length, canDelete: true,
      defSize: () => 12,
      dims: (i, st) => { const v = vp(i, st); return { W: v.width, H: v.height }; },
      draw: async (i, cv, s, st) => {
        const v = vp(i, st, s); cv.width = Math.ceil(v.width); cv.height = Math.ceil(v.height);
        const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
        if (cv._task) { try { cv._task.cancel(); } catch (e) { self.lmsmErr && lmsmErr(e, 'main-21:747'); } }
        cv._task = pgs[i].render({ canvasContext: c, viewport: v }); rendP[i] = cv._task.promise.catch(e => { self.lmsmErr && lmsmErr(e, 'main-21:748'); });
        try { await cv._task.promise; } catch (e) { if (!/cancel/i.test(errOf(e))) throw e; }
      },
      items: async (i, st) => {
        const key = i + ':' + st.pg[i].rot; if (itemsC[key]) return itemsC[key];
        const drawn = !!rendP[i]; if (drawn) await rendP[i];
        const tc = await pgs[i].getTextContent(), v = vp(i, st);
        const res = tc.items.map((it, k) => {
          if (!it.str || !it.str.trim()) return null;
          const tr = it.transform, fs = Math.hypot(tr[2], tr[3]) || it.height || 10;
          const r = v.convertToViewportRectangle([tr[4], tr[5] - fs * 0.27, tr[4] + it.width, tr[5] + fs * BASE]);
          let nm = ''; try { const fo = pgs[i].commonObjs.get(it.fontName); nm = (fo && (fo.name || '')) || ''; } catch (e) { self.lmsmErr && lmsmErr(e, 'main-21:760'); }
          const fam = nm || ((tc.styles[it.fontName] || {}).fontFamily || '');
          return { k, x: Math.min(r[0], r[2]), y: Math.min(r[1], r[3]), w: Math.abs(r[2] - r[0]), h: Math.abs(r[3] - r[1]), str: it.str, size: fs,
            serif: /times|tinos|roman|serif|georgia|cambria|caladea|garamond|book|palatino|century|minion|merriweather|lora|playfair|baskerville|bodoni|crimson/i.test(fam) && !/sans|arial|arimo|helvet|calibri|carlito|verdana|tahoma|roboto|lato|montserrat|tw ?cen|segoe|trebuchet|gill/i.test(fam), bold: /bold|black|heavy|semibold/i.test(nm) };
        }).filter(Boolean);
        if (drawn) itemsC[key] = res;
        return res;
      },
      build: async st => {
        const L = await lib('PDFLib'), out = await L.PDFDocument.load(st.base, { ignoreEncryption: true }), fonts = {}, miss = new Set();
        const font = async o => { const k = (o.serif ? 'TimesRoman' : 'Helvetica') + (o.bold ? 'Bold' : ''); return fonts[k] || (fonts[k] = await out.embedFont(L.StandardFonts[k])); };
        const col = h => { const c = hex2rgb(h); return L.rgb(c[0], c[1], c[2]); };
        for (let i = 0; i < pgs.length; i++) {
          const sp = st.pg[i], pp = out.getPage(i), v = vp(i, st), toP = (x, y) => v.convertToPdfPoint(x, y);
          const rect = (x, y, w, h, c) => {
            const q4 = [toP(x, y), toP(x + w, y), toP(x, y + h), toP(x + w, y + h)], xs = q4.map(a => a[0]), ys = q4.map(a => a[1]);
            pp.drawRectangle({ x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys), color: col(c) });
          };
          for (const o of sp.ov) {
            if (o.k === 'r') { rect(o.x, o.y, o.w, o.h, o.bg); continue; }
            const fn = await font(o), lines = String(o.text || '').split('\n').map(l => safeTxt(l, fn, miss));
            if (o.cover) {
              const tw = Math.max(0, ...lines.map(l => fn.widthOfTextAtSize(l, o.size)));
              rect(o.x, o.y, Math.max(o.w || 0, tw + o.size * 0.1), Math.max(o.h || 0, (lines.length - 1) * o.size * LH + o.size * 1.2), o.bg);
            }
            lines.forEach((l, k) => {
              if (!l) return;
              const by = o.y + o.size * (BASE + LH * k), a = toP(o.x, by), b = toP(o.x + 10, by);
              pp.drawText(l, { x: a[0], y: a[1], size: o.size, font: fn, color: col(o.color), rotate: L.degrees(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI) });
            });
          }
          if (sp.rot) pp.setRotation(L.degrees(((pp.getRotation().angle || 0) + sp.rot) % 360));
        }
        for (let i = pgs.length - 1; i >= 0; i--) if (st.pg[i].del) out.removePage(i);
        if (miss.size) say(T('pvMissing') + ' ' + Array.from(miss).join(' '));
        return await out.save();
      }
    });
  };

  // ── Imajen (poster, karta, sertifikadu PNG/JPG) ──
  VIEW.img = async ctx => {
    const f = ctx.f;
    if (!f.st || f.st.kind !== 'img') f.st = null;
    const base = f.st ? f.st.base : f.u8;
    const url = URL.createObjectURL(new Blob([base], { type: f.mime || 'image/png' }));
    const im = await new Promise((res, rej) => { const x = new Image(); x.onload = () => res(x); x.onerror = () => rej(new Error('Imajen la loke')); x.src = url; });
    if (!f.st) { f.st = newState(base, 1); f.st.kind = 'img'; }
    const dims = st => { const r = st.pg[0].rot % 180; return r ? { W: im.naturalHeight, H: im.naturalWidth } : { W: im.naturalWidth, H: im.naturalHeight }; };
    const paintTo = (cv, s, st) => {
      const d = dims(st); cv.width = Math.round(d.W * s); cv.height = Math.round(d.H * s);
      const c = cv.getContext('2d'); c.save(); c.translate(cv.width / 2, cv.height / 2); c.rotate(st.pg[0].rot * Math.PI / 180);
      c.drawImage(im, -im.naturalWidth * s / 2, -im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s); c.restore(); return c;
    };
    const jpg = /jpe?g/i.test(f.mime) || /\.jpe?g$/i.test(f.name);
    return pagesView(ctx, {
      n: 1, canDelete: false,
      defSize: (i, st) => Math.max(12, Math.round(dims(st).H / 40)),
      dims: (i, st) => dims(st),
      draw: async (i, cv, s, st) => { paintTo(cv, s, st); },
      items: null,
      build: async st => {
        const cv = document.createElement('canvas'), c = paintTo(cv, 1, st);
        for (const o of st.pg[0].ov) {
          if (o.k === 'r') { c.fillStyle = o.bg; c.fillRect(o.x, o.y, o.w, o.h); continue; }
          c.font = (o.bold ? 'bold ' : '') + o.size + 'px ' + FONT_CSS(o);
          const lines = String(o.text || '').split('\n');
          if (o.cover) { const tw = Math.max(0, ...lines.map(l => c.measureText(l).width)); c.fillStyle = o.bg; c.fillRect(o.x, o.y, Math.max(o.w || 0, tw + o.size * 0.1), Math.max(o.h || 0, (lines.length - 1) * o.size * LH + o.size * 1.2)); }
          c.fillStyle = o.color; c.textBaseline = 'alphabetic';
          lines.forEach((l, k) => c.fillText(l, o.x, o.y + o.size * (BASE + LH * k)));
        }
        const blob = await new Promise(r => cv.toBlob(r, jpg ? 'image/jpeg' : 'image/png', 0.95));
        return new Uint8Array(await blob.arrayBuffer());
      }
    });
  };

  // ═════════ POWERPOINT (.pptx): hadia testu slide ida-idak ═════════
  VIEW.pptx = async ctx => {
    const { f, body, tool } = ctx, JSZ = await lib('JSZip'), zip = await JSZ.loadAsync(f.u8);
    let order = [];
    try {
      const pres = parseX(await zip.file('ppt/presentation.xml').async('string')), rels = parseX(await zip.file('ppt/_rels/presentation.xml.rels').async('string'));
      const tgt = {}; Array.from(rels.getElementsByTagName('Relationship')).forEach(r => tgt[r.getAttribute('Id')] = r.getAttribute('Target'));
      order = Array.from(pres.getElementsByTagNameNS('*', 'sldId')).map(s => tgt[s.getAttributeNS(NS.r, 'id')]).filter(Boolean)
        .map(x => x.replace(/^\/?(ppt\/)?/, 'ppt/'));
    } catch (e) { self.lmsmErr && lmsmErr(e, 'main-21:846'); }
    if (!order.length) order = Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => parseInt(a.match(/\d+/)) - parseInt(b.match(/\d+/)));
    const slides = [];
    for (const path of order) { const z = zip.file(path); if (!z) continue; const s = await z.async('string'); slides.push({ path, src: s, doc: parseX(s), dirty: false }); }
    tool.innerHTML = `<span class="pvHint">${H(T('pvPptNote'))}</span>`;
    body.innerHTML = '<div class="pvZ"></div>'; const host = body.firstChild;
    slides.forEach((sl, n) => {
      const card = document.createElement('div'); card.className = 'pvCard'; card.innerHTML = `<h4>${T('pvSlide')} ${n + 1}</h4>`;
      kids(sl.doc, NS.a, 'p').forEach(p => {
        const tx = paraText(p, 'a'); if (!tx.trim()) return;
        const ta = document.createElement('textarea'); ta.value = tx; ta.rows = Math.min(8, tx.split('\n').length + (tx.length > 90 ? 1 : 0));
        ta.oninput = () => { p.__nt = ta.value; sl.dirty = true; ctx.dirty(); };
        card.appendChild(ta);
      });
      host.appendChild(card);
    });
    return {
      zoom: z => host.style.zoom = String(z),
      commit: async () => {
        let n = 0;
        slides.forEach(sl => {
          if (!sl.dirty) return; sl.dirty = false;
          kids(sl.doc, NS.a, 'p').forEach(p => { if (p.__nt != null) { if (patchPara(p, p.__nt, 'a')) n++; p.__nt = null; } });
          zip.file(sl.path, serX(sl.doc, sl.src));
        });
        return n ? new Uint8Array(await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' })) : null;
      }
    };
  };

  // ═════════ EXCEL (.xlsx): haree tabela + hadia selula ═════════
  const colName = n => { let s = ''; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  const refRC = r => { const m = String(r).match(/^([A-Z]+)(\d+)$/); if (!m) return null; let c = 0; for (const ch of m[1]) c = c * 26 + ch.charCodeAt(0) - 64; return [+m[2] - 1, c - 1]; };
  VIEW.xlsx = async ctx => {
    const { f, body, tool } = ctx, JSZ = await lib('JSZip'), zip = await JSZ.loadAsync(f.u8);
    const rd = async p => { const z = zip.file(p); return z ? z.async('string') : ''; };
    const wb = parseX(await rd('xl/workbook.xml')), rels = parseX(await rd('xl/_rels/workbook.xml.rels'));
    const tgt = {}; Array.from(rels.getElementsByTagName('Relationship')).forEach(r => tgt[r.getAttribute('Id')] = r.getAttribute('Target'));
    const sheets = kids(wb, NS.s, 'sheet').map(s => ({ name: s.getAttribute('name'), path: (t => t.startsWith('/') ? t.slice(1) : 'xl/' + t)(tgt[s.getAttributeNS(NS.r, 'id')] || '') }));
    const sstX = await rd('xl/sharedStrings.xml');
    const sst = sstX ? kids(parseX(sstX), NS.s, 'si').map(si => kids(si, NS.s, 't').filter(x => !under(x, /^rPh$/)).map(x => x.textContent).join('')) : [];
    const docs = {}, edits = {};
    let cur = 0;
    tool.innerHTML = '';
    sheets.forEach((s, i) => { const b = btn(H(s.name)); b.onclick = () => { cur = i; draw(); }; b.dataset.s = i; tool.appendChild(b); });
    const hint = document.createElement('span'); hint.className = 'pvHint'; hint.textContent = T('pvXlsNote'); tool.appendChild(hint);
    const shown = c => {
      const ty = c.getAttribute('t'), v = child(c, 'v');
      if (ty === 's') return sst[+(v && v.textContent)] || '';
      if (ty === 'inlineStr') { const is = child(c, 'is'); return is ? kids(is, NS.s, 't').map(x => x.textContent).join('') : ''; }
      if (ty === 'b') return v && v.textContent === '1' ? 'TRUE' : 'FALSE';
      return v ? v.textContent : '';
    };
    async function draw() {
      tool.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', +b.dataset.s === cur));
      const sh = sheets[cur];
      if (!docs[sh.path]) { const s = await rd(sh.path); docs[sh.path] = { src: s, doc: parseX(s) }; }
      const d = docs[sh.path].doc, cells = {}; let mr = 0, mc = 0;
      kids(d, NS.s, 'c').forEach(c => { const rc = refRC(c.getAttribute('r')); if (!rc) return; cells[rc[0] + ',' + rc[1]] = c; mr = Math.max(mr, rc[0]); mc = Math.max(mc, rc[1]); });
      const R = Math.min(mr, 499), C = Math.min(mc, 59);
      let h = '<table class="pvT"><tr><th></th>' + Array.from({ length: C + 1 }, (_, c) => `<th>${colName(c)}</th>`).join('') + '</tr>';
      for (let r = 0; r <= R; r++) {
        h += `<tr><th>${r + 1}</th>`;
        for (let c = 0; c <= C; c++) {
          const cell = cells[r + ',' + c], ref = colName(c) + (r + 1), e = (edits[sh.path] || {})[ref];
          h += cell ? `<td contenteditable="true" data-r="${ref}">${H(e != null ? e : shown(cell))}</td>` : '<td class="na"></td>';
        }
        h += '</tr>';
      }
      body.innerHTML = '<div class="pvZ">' + h + '</table>' + (mr > R ? `<p class="pvHint">${H(T('pvMore').replace('#', R + 1))}</p>` : '') + '</div>';
      body.querySelectorAll('td[data-r]').forEach(td => plainInput(td, () => { (edits[sh.path] = edits[sh.path] || {})[td.dataset.r] = htmlText(td); ctx.dirty(); }));
      if (PV.V && PV.V.zoom) PV.V.zoom(PV.zoom);
    }
    await draw();
    return {
      zoom: z => { const x = body.querySelector('.pvZ'); if (x) x.style.zoom = String(z); },
      commit: async () => {
        let n = 0, formula = false;
        for (const path of Object.keys(edits)) {
          const d = docs[path].doc, byRef = {};
          kids(d, NS.s, 'c').forEach(c => byRef[c.getAttribute('r')] = c);
          Object.keys(edits[path]).forEach(ref => {
            const c = byRef[ref], txt = edits[path][ref]; if (!c || txt === shown(c)) return;
            ['f', 'v', 'is'].forEach(ln => { const x = child(c, ln); if (x) { if (ln === 'f') formula = true; c.removeChild(x); } });
            if (/^-?\d+(\.\d+)?(E[+-]?\d+)?$/i.test(txt.trim()) && !/^(s|inlineStr|str)$/.test(c.getAttribute('t') || '')) {
              c.removeAttribute('t'); const v = d.createElementNS(NS.s, 'v'); v.textContent = txt.trim(); c.appendChild(v);
            } else {
              c.setAttribute('t', 'inlineStr'); const is = d.createElementNS(NS.s, 'is'), tt = d.createElementNS(NS.s, 't');
              tt.setAttributeNS(NS.xml, 'xml:space', 'preserve'); tt.textContent = txt; is.appendChild(tt); c.appendChild(is);
            }
            n++;
          });
          zip.file(path, serX(d, docs[path].src));
        }
        Object.keys(edits).forEach(k => delete edits[k]);
        if (!n) return null;
        if (formula && zip.file('xl/calcChain.xml')) {     // Excel kria fali calcChain
          zip.remove('xl/calcChain.xml');
          const ct = await rd('[Content_Types].xml'); zip.file('[Content_Types].xml', ct.replace(/<Override[^>]*calcChain[^>]*\/>/g, ''));
          const wr = await rd('xl/_rels/workbook.xml.rels'); zip.file('xl/_rels/workbook.xml.rels', wr.replace(/<Relationship[^>]*calcChain[^>]*\/>/g, ''));
        }
        return new Uint8Array(await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' }));
      }
    };
  };

  // ═════════ CSV ═════════
  function parseCsv(s, sep) {
    const rows = []; let row = [], cell = '', qq = false;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (qq) { if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else qq = false; } else cell += c; }
      else if (c === '"') qq = true;
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  VIEW.csv = async ctx => {
    const { f, body, tool } = ctx;
    let s = new TextDecoder('utf-8').decode(f.u8); const bom = s.charCodeAt(0) === 0xFEFF; if (bom) s = s.slice(1);
    const first = s.split(/\r?\n/)[0] || '', sep = (first.split(';').length > first.split(',').length) ? ';' : ',';
    const rows = parseCsv(s, sep);
    const bAdd = btn(T('pvAddRow')), hint = document.createElement('span'); hint.className = 'pvHint'; hint.textContent = T('pvCsvNote');
    tool.append(bAdd, hint);
    function draw() {
      const C = Math.max(1, ...rows.map(r => r.length));
      body.innerHTML = '<div class="pvZ"><table class="pvT">' + rows.map((r, i) =>
        `<tr><th>${i + 1}</th>` + Array.from({ length: C }, (_, c) => `<td contenteditable="true" data-r="${i}" data-c="${c}">${H(r[c] || '')}</td>`).join('') +
        `<td><button class="pvX" data-del="${i}" title="Hamoos liña">✕</button></td></tr>`).join('') + '</table></div>';
      body.querySelectorAll('td[data-r]').forEach(td => plainInput(td, () => { rows[+td.dataset.r][+td.dataset.c] = htmlText(td); ctx.dirty(); }));
      body.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { rows.splice(+b.dataset.del, 1); ctx.dirty(); draw(); });
      if (PV.V && PV.V.zoom) PV.V.zoom(PV.zoom);
    }
    bAdd.onclick = () => { rows.push(Array.from({ length: Math.max(1, ...rows.map(r => r.length)) }, () => '')); ctx.dirty(); draw(); body.scrollTop = body.scrollHeight; };
    draw();
    const qv = v => { v = String(v == null ? '' : v); return /["\n\r]/.test(v) || v.indexOf(sep) > -1 ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return {
      zoom: z => { const x = body.querySelector('.pvZ'); if (x) x.style.zoom = String(z); },
      commit: async () => new TextEncoder().encode((bom ? '﻿' : '') + rows.map(r => r.map(qv).join(sep)).join('\r\n'))
    };
  };

  // ═════════ Testu ═════════
  VIEW.txt = async ctx => {
    const { f, body } = ctx;
    body.innerHTML = '<textarea class="pvTa"></textarea>'; const ta = body.firstChild;
    ta.value = new TextDecoder('utf-8').decode(f.u8); ta.oninput = ctx.dirty;
    return { commit: async () => new TextEncoder().encode(ta.value) };
  };

  // ═════════ ZIP: lista + haree / hadia file ida-idak ═════════
  VIEW.zip = async ctx => {
    const { f, body, tool } = ctx, JSZ = await lib('JSZip');
    if (!f.zip) { f.zip = await JSZ.loadAsync(f.u8); f.kids = {}; }
    const zip = f.zip;
    let child = null, childV = null;
    const list = () => {
      child = null; childV = null; tool.innerHTML = `<span class="pvHint">${H(T('pvZipNote'))}</span>`;
      const ents = Object.keys(zip.files).filter(n => !zip.files[n].dir);
      body.innerHTML = '<div class="pvZ pvCard">' + ents.map((n, i) => {
        const k = f.kids[n], kd = kindOf({ name: n, mime: '' });
        return `<div class="pvRow">${ICON[kd]}<span>${(k && (k.edited || k.pending)) ? '● ' : ''}${H(n)}</span><small>${zip.files[n]._data && zip.files[n]._data.uncompressedSize ? kb(zip.files[n]._data.uncompressedSize) : ''}</small><button data-z="${i}">${T('pvOpen')}</button></div>`;
      }).join('') + '</div>';
      body.querySelectorAll('[data-z]').forEach(b => b.onclick = () => openKid(ents[+b.dataset.z]));
    };
    async function openKid(path) {
      body.innerHTML = busyHtml();
      let k = f.kids[path];
      if (!k) {
        const u8 = await zip.file(path).async('uint8array'), name = path.split('/').pop();
        k = f.kids[path] = { name, path, u8, orig: u8, mime: MIME[extOf(name)] || '' }; k.kind = kindOf(k);
      }
      child = k; tool.innerHTML = '';
      const back = btn(T('pvBack')); tool.appendChild(back);
      back.onclick = async () => { await saveKid(); list(); };
      const sub = document.createElement('span'); sub.style.display = 'contents'; tool.appendChild(sub);
      childV = await openViewer(k, body, sub, () => { ctx.dirty(); });
      if (childV && childV.zoom) childV.zoom(PV.zoom);
    }
    async function saveKid() {
      if (!child) return;
      if (childV && childV.commit && child.pending) { const u8 = await childV.commit(); child.pending = false; if (u8) { child.u8 = u8; child.edited = true; } }
      if (child.edited) zip.file(child.path, child.u8);
    }
    list();
    return {
      zoom: z => { if (childV && childV.zoom) childV.zoom(z); else { const x = body.querySelector('.pvZ'); if (x) x.style.zoom = String(z); } },
      commit: async () => {
        await saveKid();
        return new Uint8Array(await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE', platform: 'DOS', mimeType: 'application/zip' }));
      }
    };
  };

  VIEW.other = async ctx => {
    ctx.body.innerHTML = `<div class="pvCenter">📄 <b>${H(ctx.f.name)}</b> · ${kb(ctx.f.u8.length)}<br><br>${H(T('pvNoPrev'))}</div>`;
    return {};
  };

  window.lmsmPreview = add;     // uza husi kódigu seluk: lmsmPreview({name, mime, u8})
})();
