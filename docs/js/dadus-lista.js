/* LMSM – Sentru Dadus ▸ 👥 Lista partisipante (hanesan lista iha aplikasaun) + download Word / PDF / PowerPoint / Excel
   + download ba tab Dadus + hamoos projetu duplikadu.
   Admin: hadia / aumenta / sinkroniza. Ema seluk: haree de'it, kontaktu (telefone / email) subar. */
(function () {
  'use strict';
  const D = window.LMSM_D; if (!D) return;
  const { S, api, busy, toast, esc, isAdmin } = D;
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const kn = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const OK = /^(PASA|TOP 10|MAN)/;
  const L = { P: null, A: null, cat: '', sort: { k: '', dir: 1 } };

  /** Liña ida ba kada ema + projetu (ema ho projetu 2 → liña 2, marka ×2). */
  function rows(P, A) {
    const pm = {}; (P || []).forEach(p => { pm[String(p.tinan) + '|' + kn(p.titulu)] = p; });
    const out = [];
    (A || []).forEach(a => {
      const ts = String(a.projetu || '').split(';').map(t => t.trim()).filter(String);
      (ts.length ? ts : ['']).forEach(t => {
        const p = pm[String(a.tinan) + '|' + kn(t)] || {};
        out.push({ a, id: a.id, tinan: a.tinan, munisipiu: a.munisipiu || p.munisipiu || '', postu: a.postu || '', nivel: a.nivel || p.nivel || '',
          eskola: a.eskola || p.eskola || '', naran: a.naran || '', seksu: a.seksu || '', kategoria: a.kategoria || '', klase: a.klase || '',
          titulu: t ? (p.titulu || t) : '', dixiplina: p.dixiplina || '', rezultadu: p.rezultadu || '', telefone: a.telefone || '', email: a.email || '', n: ts.length });
      });
    });
    const KO = { Manorin: 0, Kanorin: 1 }, c = (x, y) => String(x || '').localeCompare(String(y || ''), 'pt', { numeric: true });
    const G = { Kanorin: 0, Manorin: 0, OC: 1, 'Staff TLNCU': 2, 'Júri': 3, 'Voluntáriu': 4, Konvidadu: 5 };
    out.sort((x, y) => (G[x.kategoria] ?? 6) - (G[y.kategoria] ?? 6) || c(x.munisipiu, y.munisipiu) || c(x.eskola, y.eskola) || c(x.titulu, y.titulu) || (KO[x.kategoria] ?? 2) - (KO[y.kategoria] ?? 2) || c(x.naran, y.naran));
    return out;
  }
  window.LMSM_L = { rows };

  const CATS = [['', 'Lista hotu', '📋'], ['manan', "Manán Na'in", '🏆'], ['Kanorin', 'Kanorin hotu', '🎓'], ['Manorin', 'Manorin Akompañante', '👩‍🏫'], ['OC', 'KO', '🗂️'],
    ['Staff TLNCU', 'Staff TLNCU', '🏛️'], ['Júri', 'Júri', '⚖️'], ['Voluntáriu', 'Voluntáriu', '🤝'], ['Konvidadu', 'Konvidadu', '🎟️']];
  const inCat = (r, c) => !c || (c === 'manan' ? r.kategoria === 'Kanorin' && OK.test(r.rezultadu) : r.kategoria === c);
  const priv = () => isAdmin() && L.priv;
  const COLS = () => [['munisipiu', 'Munisípiu'], ['postu', 'Postu Administrativu'], ['nivel', 'Nivel Eskola'], ['eskola', 'Naran Eskola'], ['naran', 'Naran Kompletu'], ['seksu', 'Seksu'],
    ['kategoria', 'Pozisaun'], ['klase', 'Klase'], ['titulu', 'Títulu / Tópiku Atividade'], ['dixiplina', 'Dixiplina']]
    .concat(priv() ? [['telefone', 'Númeru Kontaktu 🔒'], ['email', 'Email 🔒']] : []).concat([['rezultadu', 'Rezultadu Avaliasaun']]);

  async function load() {
    const [P, A] = await Promise.all([api('dadusLista', 'Projetu', {}), api('dadusLista', 'Partisipante', {})]);
    L.P = P.rows; L.A = A.rows; L.priv = !!A.priv; S.listaStale = false;
    const ys = Array.from(new Set(L.A.map(a => String(a.tinan)))).filter(String).sort().reverse(), sel = $('#lsTinan'), cur = sel.value;
    sel.innerHTML = ys.map(y => '<option>' + esc(y) + '</option>').join('');
    sel.value = ys.indexOf(cur) > -1 ? cur : (ys[0] || '');
    render();
  }
  function view() {
    const t = $('#lsTinan').value, q = $('#lsBusk').value.trim().toLowerCase();
    const all = rows(L.P.filter(p => String(p.tinan) === t), L.A.filter(a => String(a.tinan) === t));
    let R = all.filter(r => inCat(r, L.cat) && (!q || [r.naran, r.eskola, r.titulu, r.munisipiu, r.kategoria].join(' ').toLowerCase().indexOf(q) > -1));
    const s = L.sort; if (s.k) R = R.slice().sort((a, b) => String(a[s.k] || '').localeCompare(String(b[s.k] || ''), 'pt', { numeric: true }) * s.dir);
    return { t, all, R };
  }
  function render() {
    if (!L.A) return;
    const { t, all, R } = view(), cols = COLS(), ad = isAdmin();
    $('#lsCats').innerHTML = CATS.map(c => { const n = all.filter(r => inCat(r, c[0])).length; return (n || !c[0]) ? `<button data-c="${esc(c[0])}" class="${L.cat === c[0] ? 'on' : ''}">${c[2]} ${esc(c[1])} <b>${n}</b></button>` : ''; }).join('');
    $$('#lsCats button').forEach(b => b.onclick = () => { L.cat = b.dataset.c; render(); });
    $('#lsInfo').textContent = R.length + ' liña husi ' + all.length + ' · tinan ' + t + (ad ? ' · klik ✏️ atu hadia' : ' · haree de\'it') + (priv() ? ' · 🔒 kontaktu: Admin de\'it mak haree' : '');
    const s = L.sort;
    $('#lsTbl').innerHTML = '<table class="lsT"><thead><tr>' + (ad ? '<th>Hadia</th>' : '') + '<th>No</th>' + cols.map(c => `<th class="srt" data-k="${c[0]}">${esc(c[1])} <i>${s.k === c[0] ? (s.dir > 0 ? '▲' : '▼') : '↕'}</i></th>`).join('') + '</tr></thead><tbody>' +
      (R.length ? R.map((r, i) => '<tr>' + (ad ? `<td><button class="lsEd" data-id="${esc(r.id)}" title="Hadia">✏️</button></td>` : '') + '<td class="num">' + (i + 1) + '</td>' +
        cols.map(c => {
          if (c[0] === 'naran') return '<td><b>' + esc(r.naran) + '</b>' + (r.n > 1 ? ' <span class="lsX">×' + r.n + '</span>' : '') + '</td>';
          if (c[0] === 'kategoria') return '<td><span class="lsK lsK-' + esc(kn(r.kategoria)) + '">' + esc(r.kategoria) + '</span></td>';
          if (c[0] === 'rezultadu') return '<td>' + (r.rezultadu ? '<span class="lsR ' + (OK.test(r.rezultadu) ? 'ok' : 'no') + '">' + esc(D.rzL(r.rezultadu)) + '</span>' : '') + '</td>';
          return '<td>' + esc(r[c[0]]) + '</td>';
        }).join('') + '</tr>').join('') : '<tr><td colspan="99" class="muted">Laiha dadus.</td></tr>') + '</tbody></table>';
    $$('#lsTbl th.srt').forEach(th => th.onclick = () => { if (s.k === th.dataset.k) s.dir *= -1; else { s.k = th.dataset.k; s.dir = 1; } render(); });
    $$('#lsTbl .lsEd').forEach(b => b.onclick = () => edit(L.A.find(a => a.id === b.dataset.id)));
  }
  function edit(rec) {
    if (!isAdmin()) return;
    $('#kCol').value = 'Partisipante'; S.col = 'Partisipante';
    if (!rec) { const o = $('#kTinan'); if (![...o.options].some(x => x.value === $('#lsTinan').value)) o.insertAdjacentHTML('beforeend', '<option>' + esc($('#lsTinan').value) + '</option>'); o.value = $('#lsTinan').value; }
    D.openForm(rec || null);
  }
  const prevSaved = D.onSaved;
  D.onSaved = (col, rec) => {
    if (prevSaved) try { prevSaved(col, rec); } catch (e) { }
    if (!L.A || !rec) return;
    const arr = col === 'Partisipante' ? L.A : col === 'Projetu' ? L.P : null; if (!arr) return;
    const i = arr.findIndex(x => x.id === rec.id); if (i > -1) arr[i] = Object.assign({}, arr[i], rec); else arr.push(rec);
    if (col === 'Projetu') S.listaStale = true;   // títulu bele muda iha partisipante (kaskada)
    if (!$('#v-lis').hidden) render();
  };

  // ───────── download (Word / PDF / PowerPoint / Excel) ─────────
  const SUB = ['Selebrasaun Loron Mundiál Siénsia no Matemátika', 'Komisaun Nasionál Timor-Leste ba UNESCO – Divizaun Siénsia (SESIM)'];
  const catLbl = () => (CATS.find(c => c[0] === L.cat) || CATS[0])[1];
  const fname = () => 'Lista_' + (L.cat ? catLbl().replace(/[^A-Za-z0-9]+/g, '_') + '_' : '') + 'LMSM_' + $('#lsTinan').value;
  function docModel() {        // dokumentu: la iha kontaktu (konfidensiál)
    const { t, R } = view();
    return { title: 'LISTA PARTISIPANTE LMSM ' + t, sub: SUB.concat([catLbl() + ' · ' + R.length + ' liña']),
      blocks: [{ table: { head: ['Nú.', 'Munisípiu', 'Eskola', 'Naran kompletu', 'Seksu', 'Pozisaun', 'Klase', 'Títulu / Tópiku', 'Rezultadu'],
        rows: R.map((r, i) => [i + 1, r.munisipiu, r.eskola, r.naran, r.seksu, r.kategoria, r.klase, r.titulu, D.rzL(r.rezultadu)]), widths: [5, 10, 15, 16, 6, 8, 7, 21, 12] } }],
      foot: 'Sentru Dadus LMSM · ' + new Date().toLocaleDateString('pt-PT') };
  }
  function xlsx(head, data, name, sheet) {
    if (typeof XLSX === 'undefined') throw new Error('Biblioteka Excel seidauk karrega. Refresh pájina.');
    const ws = XLSX.utils.aoa_to_sheet([head].concat(data)); ws['!cols'] = head.map(h => ({ wch: Math.min(45, Math.max(8, String(h).length + 4)) }));
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, (sheet || 'Lista').slice(0, 30)); XLSX.writeFile(wb, name + '.xlsx');
  }
  /** Logo kiik (max 200 px) atu file PowerPoint la boot. */
  function small(src) {
    return new Promise(res => { const im = new Image(); im.onload = () => { const r = Math.min(1, 200 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * r); c.height = Math.round(im.height * r); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/png')); };
      im.onerror = () => res(src); im.src = src; });
  }
  async function pptx(title, sub, head, data, widths, name) {
    if (typeof PptxGenJS === 'undefined') throw new Error('Biblioteka PowerPoint seidauk karrega. Refresh pájina.');
    const X = window.LMSM_X, lg0 = X ? await X.logos() : {}, pp = new PptxGenJS(), lg = {};
    for (const k of ['moe', 'tlncu', 'lmsm']) lg[k] = lg0[k] ? await small(lg0[k]) : ''; pp.layout = 'LAYOUT_WIDE'; pp.title = title;
    const W = 13.33, obj = [];      // logo iha slide master (rai dala ida de'it → file kiik)
    if (lg.moe) obj.push({ image: { data: lg.moe, x: 0.3, y: 0.15, w: 0.55, h: 0.55 } }); if (lg.tlncu) obj.push({ image: { data: lg.tlncu, x: 0.95, y: 0.2, w: 1.0, h: 0.45 } }); if (lg.lmsm) obj.push({ image: { data: lg.lmsm, x: W - 0.9, y: 0.12, w: 0.6, h: 0.6 } });
    pp.defineSlideMaster({ title: 'LM', objects: obj }); pp.defineSlideMaster({ title: 'LT', background: { color: '0B5D55' }, objects: obj });
    const t0 = pp.addSlide({ masterName: 'LT' });
    t0.addText(title, { x: 0.6, y: 2.4, w: W - 1.2, h: 1.2, fontSize: 38, bold: true, color: 'FFFFFF', fontFace: 'Arial', align: 'center' });
    t0.addText(sub.join('\n'), { x: 0.6, y: 3.7, w: W - 1.2, h: 1.4, fontSize: 18, color: 'D6EEE8', fontFace: 'Arial', align: 'center' });
    const per = 12, tw = W - 0.6, cw = widths.map(x => tw * x / widths.reduce((a, b) => a + b, 0));
    for (let i = 0; i < data.length; i += per) {
      const s = pp.addSlide({ masterName: 'LM' });
      s.addText(title + (data.length > per ? '  (' + (i / per + 1) + '/' + Math.ceil(data.length / per) + ')' : ''), { x: 2.1, y: 0.15, w: W - 3.2, h: 0.6, fontSize: 20, bold: true, color: '0B5D55', fontFace: 'Arial' });
      const hdr = head.map(h => ({ text: h, options: { bold: true, color: 'FFFFFF', fill: { color: '0B5D55' } } }));
      s.addTable([hdr].concat(data.slice(i, i + per).map((r, j) => r.map(c => ({ text: String(c == null ? '' : c), options: { fill: { color: j % 2 ? 'F3F7F6' : 'FFFFFF' } } })))),
        { x: 0.3, y: 0.95, w: tw, colW: cw, fontSize: 11, fontFace: 'Arial', border: { type: 'solid', pt: 0.5, color: 'C9D6D2' }, valign: 'middle', autoPage: false });
    }
    await pp.writeFile({ fileName: name + '.pptx', compression: true });
  }
  const lsDoc = { word: async () => { await window.LMSM_X.docx(docModel(), fname()); toast('Word (.docx) download ona.'); },
    pdf: async () => { await window.LMSM_X.pdf(docModel(), fname()); toast('PDF download ona.'); },
    ppt: async () => { const { t, R } = view(); await pptx('Lista Partisipante LMSM ' + t, SUB.concat([catLbl() + ' · ' + R.length]), ['Nú.', 'Naran kompletu', 'Seksu', 'Pozisaun', 'Eskola', 'Títulu / Tópiku', 'Rezultadu'],
      R.map((r, i) => [i + 1, r.naran, r.seksu, r.kategoria, r.eskola, r.titulu, D.rzL(r.rezultadu)]), [5, 18, 6, 9, 20, 32, 10], fname()); toast('PowerPoint (.pptx) download ona.'); },
    xls: async () => { const { R } = view(), cols = COLS(); xlsx(['No'].concat(cols.map(c => c[1])), R.map((r, i) => [i + 1].concat(cols.map(c => c[0] === 'rezultadu' ? D.rzL(r[c[0]]) : r[c[0]]))), fname(), catLbl()); toast('Excel download ona' + (priv() ? ' (ho kontaktu 🔒 – rai iha fatin seguru).' : '.')); } };

  // tab Dadus: download lista ne'ebé hatudu agora (filtru + buka)
  function dView() {
    const v = S.view; if (!v || !v.rows) throw new Error('Karrega dadus uluk.');
    const cols = v.cols.filter(f => f.t !== 'url'), lab = S.skema[v.col].label + ($('#kTinan').value ? ' ' + $('#kTinan').value : ' (tinan hotu)');
    return { v, cols, lab, name: 'Dadus_' + v.col + '_' + ($('#kTinan').value || 'hotu') };
  }
  const dDoc = {
    word: async () => { const x = dView(), m = dModel(x); await window.LMSM_X.docx(m, x.name); toast('Word (.docx) download ona.'); },
    pdf: async () => { const x = dView(); await window.LMSM_X.pdf(dModel(x), x.name); toast('PDF download ona.'); },
    ppt: async () => { const x = dView(), c = x.cols.filter(f => !f.priv).slice(0, 7); await pptx('LMSM – ' + x.lab, SUB.concat([x.v.rows.length + ' grava']), ['Nú.'].concat(c.map(f => f.l)), x.v.rows.map((r, i) => [i + 1].concat(c.map(f => r[f.k]))), [4].concat(c.map(f => f.k === 'titulu' || f.k === 'naran' ? 26 : f.k === 'eskola' || f.k === 'projetu' ? 20 : 9)), x.name); toast('PowerPoint (.pptx) download ona.'); },
    xls: async () => { const x = dView(), c = x.v.cols; xlsx(c.map(f => f.l), x.v.rows.map(r => c.map(f => r[f.k])), x.name, x.v.col); toast('Excel download ona.'); }
  };
  function dModel(x) {         // dokumentu: kampu konfidensiál la inklui
    const c = x.cols.filter(f => !f.priv), wd = c.map(f => f.k === 'titulu' || f.k === 'naran' || f.k === 'projetu' ? 24 : f.k === 'eskola' ? 18 : f.k === 'tinan' || f.t === 'num' ? 6 : 10);
    return { title: 'DADUS LMSM – ' + x.lab.toUpperCase(), sub: SUB.concat([x.v.rows.length + ' grava']), blocks: [{ table: { head: ['Nú.'].concat(c.map(f => f.l)), rows: x.v.rows.map((r, i) => [i + 1].concat(c.map(f => r[f.k] == null ? '' : r[f.k]))), widths: [4].concat(wd) } }],
      foot: 'Sentru Dadus LMSM · ' + new Date().toLocaleDateString('pt-PT') };
  }

  // ───────── projetu duplikadu ─────────
  async function dupOpen() {
    const G = await api('dadusDuplikaduHaree');
    const dlg = $('#dlgDup');
    $('#dupBody').innerHTML = G.length ? '<p class="muted">Projetu ' + G.length + ' iha duplikadu (tinan + eskola hanesan, títulu hanesan ka besik). <b>✔ Mantein</b> = rezultadu di\'ak liu (MANÁN-NA\'IN › TOP 10 › PASA › LA PASA). Ida ne\'ebé marka sei tama Lixu (bele restaura). Hasai marka se la\'ós duplikadu. <b>Besik (la\'ós hanesan 100%) la marka automátiku</b> – haree no marka rasik.</p>' +
      G.map(g => '<div class="dupG"><div class="dupK">✔ <b>' + esc(g.keep.titulu) + '</b> <span class="lsR ' + (OK.test(g.keep.rezultadu) ? 'ok' : 'no') + '">' + esc(g.keep.rezultadu || '–') + '</span><br><small class="muted">' + esc(g.keep.tinan + ' · ' + g.keep.eskola) + '</small></div>' +
        g.remove.map(r => { const ig = r.tituluPc == null || (r.tituluPc >= 100 && r.eskolaPc >= 100);
          return '<label class="dupR"><input type="checkbox" class="dupSel" value="' + esc(r.id) + '"' + (ig ? ' checked' : '') + '> 🗑 ' + esc(r.titulu) + ' <span class="lsR ' + (OK.test(r.rezultadu) ? 'ok' : 'no') + '">' + esc(r.rezultadu || '–') + '</span><br><small class="muted">' + esc(r.eskola) +
            (r.tituluPc == null ? '' : ' · <b' + (ig ? '' : ' style="color:#b3261e"') + '>Títulu ' + r.tituluPc + '% · Eskola ' + r.eskolaPc + '% hanesan</b>') + '</small></label>'; }).join('') + '</div>').join('')
      : '<p>✔ Laiha projetu duplikadu.</p>';
    $('#dupGo').hidden = !G.length; dlg.showModal();
  }
  async function dupGo() {
    const ids = $$('.dupSel:checked').map(c => c.value); if (!ids.length) return toast('Hili duplikadu uluk.', true);
    const r = await api('dadusDuplikaduHamoos', ids); $('#dlgDup').close();
    toast('Hamoos ' + r.hamoos + ' duplikadu (iha Lixu)' + (r.hadia ? ' · prienxe ' + r.hadia + ' projetu' : '') + (r.partisipante ? ' · partisipante ' + r.partisipante + ' liga fali' : '') + '.');
    S.dash = null; S.raw = null; S.listaStale = true; await D.loadDadus();
  }
  async function sink() {
    const t = $('#lsTinan').value || new Date().getFullYear();
    if (!confirm('Foti lista kanorin no manorin husi aplikasaun LMSM (formuláriu rejistu) ba tinan ' + t + '?\nSei prienxe postu, klase, seksu no kontaktu (🔒), no aumenta ema ne\'ebé seidauk iha. La hamoos buat ida.')) return;
    const r = await api('dadusSinkApp', t); toast('Lista aplikasaun: ' + r.lista + ' · atualiza ' + r.hadia + ' · foun ' + r.foun + '.'); S.raw = null; await load();
  }

  // ───────── Dashboard → Word / PDF / PowerPoint (tuir filtru agora) ─────────
  const DT = { ist: ['Istória LMSM – projetu no partisipante kada tinan', 'LMSM history – projects and participants per year'], rez: ['Projetu tuir rezultadu', 'Projects by result'],
    dix: ['Projetu tuir dixiplina', 'Projects by discipline'], kat: ['Partisipante tuir kategoria', 'Participants by category'], sex: ['Partisipante tuir seksu (kanorin no manorin)', 'Participants by sex (students and teachers)'], mun: ['Projetu tuir munisípiu', 'Projects by municipality'] };
  const KEN = [[/^Edisaun ho dadus/, 'Editions with data'], [/^Projetu PASA/, 'Passed projects'], [/^Projetu pasa \(PASA \+ TOP 10\)/, 'Passed projects (PASA + TOP 10)'], [/^Projetu avalia husi júri/, 'Projects evaluated by the jury'], [/^Projetu/, 'Projects'], [/^Partisipante/, 'Participants'], [/^Kanorin/, 'Students'],
    [/^Eskola no universidade/, 'Schools and universities'], [/^Eskola/, 'Schools'], [/^Munisípiu/, 'Municipalities'], [/^Suksesu internasionál/, 'International achievements'], [/^Tópiku avalia ona/, 'Topics evaluated']];
  function dashModel() {
    const V = S.dashView, An = S.dashAna; if (!V || !An) throw new Error('Karrega dashboard uluk.');
    const en = An.lang === 'en', Lg = (t, e) => en ? e : t, tr = v => en && window.LMSM_A ? window.LMSM_A.tr(v, 'en') : v, X = window.LMSM_X;
    const kl = l => { if (!en) return l; const m = KEN.find(k => k[0].test(l)); return m ? l.replace(m[0], m[1]).replace('(tinan hotu)', '(all years)') : l; };
    const fil = V.filtru.length ? V.filtru.map(x => tr(x[0]) + ': ' + tr(x[1])).join(' · ') : Lg('Dadus hotu (laiha filtru)', 'All data (no filter)');
    const B = [{ p: Lg('Filtru: ', 'Filter: ') + fil + ' · ' + Lg('Data: ', 'Date: ') + new Date().toLocaleDateString('pt-PT') },
      { h2: Lg('1. Indikadór prinsipál', '1. Key indicators') }, { table: { head: [Lg('Indikadór', 'Indicator'), Lg('Totál', 'Total')], rows: V.kpi.map(k => [kl(k[0]), k[1]]), widths: [70, 30] } },
      { h2: Lg('2. Gráfiku no interpretasaun', '2. Charts and interpretation') }];
    let n = 0;
    Object.keys(DT).forEach(k => { const c = V.ch[k]; if (!c || !c.e.length || !c.e.some(x => x[1])) return; n++;
      const e = c.e.map(x => [tr(x[0]), x[1]]), o = c.series ? { series: c.series.map(sr => Object.assign({}, sr, { name: tr(sr.name) })) } : {};
      B.push({ h3: Lg('Gráfiku ', 'Figure ') + n + '. ' + DT[k][en ? 1 : 0] }, { img: Object.assign(X.chartPng(c.kind, e, o), { wcm: c.kind === 'pie' ? 12 : 15 }) });
      if (An.map[k]) B.push({ p: An.map[k] }); });
    B.push({ h2: Lg('3. Análize dadus', '3. Data analysis') }); An.r.findings.forEach(x => B.push({ p: '• ' + x })); if (An.r.conclusion) B.push({ p: An.r.conclusion });
    B.push({ h2: Lg('4. Rekomendasaun', '4. Recommendations') }); (An.r.recs.length ? An.r.recs : [Lg('Laiha rekomendasaun espesífiku ba filtru ne\'e.', 'No specific recommendation for this selection.')]).forEach((x, i) => B.push({ p: (i + 1) + '. ' + x }));
    const LR = S.listRows || [];
    if (LR.length) B.push({ pagebreak: true }, { h2: Lg('Aneksu. Lista projetu (tuir filtru)', 'Annex. Project list (current filter)') },
      { table: { head: [Lg('Nú.', 'No.'), Lg('Tinan', 'Year'), Lg('Títulu', 'Title'), Lg('Eskola', 'School'), Lg('Munisípiu', 'Municipality'), Lg('Dixiplina', 'Discipline'), Lg('Rezultadu', 'Result')],
        rows: LR.map((r, i) => [i + 1, r[0], r[1], r[2], r[3], tr(r[5]), tr(r[6])]), widths: [5, 7, 36, 24, 10, 9, 9] } });
    return { title: 'DASHBOARD LMSM ' + (V.yr || Lg('(tinan hotu)', '(all years)')), sub: en ? ['Celebration of World Science and Mathematics Day', 'Timor-Leste National Commission for UNESCO – Science Division (SESIM)'] : SUB, blocks: B, foot: '', lang: An.lang };
  }
  const dashName = () => 'Dashboard_LMSM_' + ((S.dashView && S.dashView.yr) || 'hotu');
  async function dashPptx() {
    if (typeof PptxGenJS === 'undefined') throw new Error('Biblioteka PowerPoint seidauk karrega. Refresh pájina.');
    const m = dashModel(), en = m.lang === 'en', X = window.LMSM_X, lg0 = await X.logos(), lg = {}, pp = new PptxGenJS(), W = 13.33;
    for (const k of ['moe', 'tlncu', 'lmsm']) lg[k] = lg0[k] ? await small(lg0[k]) : '';
    const obj = []; if (lg.moe) obj.push({ image: { data: lg.moe, x: 0.3, y: 0.15, w: 0.55, h: 0.55 } }); if (lg.tlncu) obj.push({ image: { data: lg.tlncu, x: 0.95, y: 0.2, w: 1.0, h: 0.45 } }); if (lg.lmsm) obj.push({ image: { data: lg.lmsm, x: W - 0.9, y: 0.12, w: 0.6, h: 0.6 } });
    pp.layout = 'LAYOUT_WIDE'; pp.title = m.title; pp.defineSlideMaster({ title: 'LM', objects: obj }); pp.defineSlideMaster({ title: 'LT', background: { color: '0B5D55' }, objects: obj });
    const head = (sl, t) => sl.addText(t, { x: 2.1, y: 0.15, w: W - 3.2, h: 0.6, fontSize: 22, bold: true, color: '0B5D55', fontFace: 'Arial' });
    const t0 = pp.addSlide({ masterName: 'LT' }); t0.addText(m.title, { x: 0.6, y: 2.3, w: W - 1.2, h: 1.2, fontSize: 40, bold: true, color: 'FFFFFF', fontFace: 'Arial', align: 'center' });
    t0.addText(m.sub.concat([m.blocks[0].p]).join('\n'), { x: 0.6, y: 3.6, w: W - 1.2, h: 1.6, fontSize: 16, color: 'D6EEE8', fontFace: 'Arial', align: 'center' });
    const V = S.dashView, sk = pp.addSlide({ masterName: 'LM' }); head(sk, en ? 'Key indicators' : 'Indikadór prinsipál');
    const kp = m.blocks.find(b => b.table).table.rows;
    kp.forEach((k, i) => { const c = i % 4, r = Math.floor(i / 4), x = 0.4 + c * 3.15, y = 1.1 + r * 1.9;
      sk.addShape(pp.ShapeType.roundRect, { x, y, w: 2.95, h: 1.7, fill: { color: 'EAF4F1' }, line: { color: 'C9DED8' }, rectRadius: 0.12 });
      sk.addText(String(typeof k[1] === 'number' ? k[1].toLocaleString('pt-PT') : k[1]), { x, y: y + 0.15, w: 2.95, h: 0.8, fontSize: 32, bold: true, color: '0B5D55', align: 'center', fontFace: 'Arial' });
      sk.addText(String(k[0]), { x: x + 0.1, y: y + 0.95, w: 2.75, h: 0.65, fontSize: 13, color: '33423E', align: 'center', fontFace: 'Arial' }); });
    const B = m.blocks;
    B.forEach((b, i) => { if (!b.img) return; const sl = pp.addSlide({ masterName: 'LM' }); head(sl, B[i - 1].h3); const note = B[i + 1] && B[i + 1].p && !B[i + 1].p.startsWith('•') ? B[i + 1].p : '';
      const mw = note ? 8.2 : 12.3, mh = 6.2, r = Math.min(mw / b.img.w, mh / b.img.h); sl.addImage({ data: b.img.src, x: 0.4, y: 1.0, w: b.img.w * r, h: b.img.h * r });
      if (note) sl.addText(note, { x: 8.9, y: 1.1, w: 4.1, h: 5.8, fontSize: 14, color: '1D2B28', fontFace: 'Arial', valign: 'top', fill: { color: 'FFF8E6' }, margin: 10 }); });
    const txt = (title, lines) => { for (let i = 0; i < lines.length; i += 7) { const sl = pp.addSlide({ masterName: 'LM' }); head(sl, title);
      sl.addText(lines.slice(i, i + 7).map(t => ({ text: t, options: { breakLine: true, paraSpaceAfter: 8 } })), { x: 0.6, y: 1.0, w: W - 1.2, h: 6.2, fontSize: 16, color: '1D2B28', fontFace: 'Arial', valign: 'top' }); } };
    const an = S.dashAna; txt(en ? 'Data analysis' : 'Análize dadus', an.r.findings.map(x => '• ' + x).concat(an.r.conclusion ? [an.r.conclusion] : []));
    if (an.r.recs.length) txt(en ? 'Recommendations' : 'Rekomendasaun', an.r.recs.map((x, i) => (i + 1) + '. ' + x));
    await pp.writeFile({ fileName: dashName() + '.pptx', compression: true });
  }
  const dashDo = { word: async () => { await window.LMSM_X.docx(dashModel(), dashName()); toast('Dashboard Word (.docx) download ona.'); },
    pdf: async () => { await window.LMSM_X.pdf(dashModel(), dashName()); toast('Dashboard PDF download ona.'); },
    ppt: async () => { await dashPptx(); toast('Dashboard PowerPoint (.pptx) download ona.'); },
    print: async () => { const w = window.open('', '_blank'); if (!w) throw new Error('Browser blokeia janela foun – permite pop-up.'); await window.LMSM_X.logos();
      w.document.write('<html><head><meta charset="utf-8"><title>' + esc(dashName()) + '</title><link rel="stylesheet" href="css/dadus.css"><style>body{background:#fff;padding:10mm}.xdoc{max-width:190mm;margin:auto}</style></head><body>' + window.LMSM_X.html(dashModel()) + '</body></html>');
      w.document.close(); setTimeout(() => { w.focus(); w.print(); }, 700); } };
  $$('[data-dd]').forEach(b => b.onclick = e => busy(e.target, dashDo[b.dataset.dd]));

  // ───────── hadia barak (tabela Dadus) ─────────
  const pendN = () => Object.keys(S.pend || {}).length;
  D.onEdCount = () => { const n = pendN(); $('#kEN').textContent = n ? n + ' grava muda (seidauk rai)' : 'Laiha mudansa'; $('#kESave').disabled = !n; $('#kESave').textContent = '💾 Rai hotu' + (n ? ' (' + n + ')' : ''); };
  function edMode(on) {
    if (!on && pendN() && !confirm('Mudansa ' + pendN() + ' seidauk rai. Kansela hotu?')) return;
    S.edit = on; if (!on) { S.pend = {}; S.pendErr = {}; }
    $('#kEBar').hidden = !on; $('#kEdit').classList.toggle('on', on); $('#kEdit').textContent = on ? '✏️ Hadia barak: LOKE' : '✏️ Hadia barak';
    const F = (S.skema[S.col] || { fields: [] }).fields.filter(f => f.t !== 'check' && f.t !== 'textarea' && f.k !== 'tinan' && (!f.priv || isAdmin()));
    $('#kEF').innerHTML = F.map(f => '<option value="' + esc(f.k) + '">' + esc(f.l) + '</option>').join(''); kEFchg();
    D.renderDadus();
  }
  function kEFchg() {
    const f = (S.skema[S.col] || { fields: [] }).fields.find(x => x.k === $('#kEF').value); if (!f) return;
    $('#kEVw').innerHTML = f.t === 'select' ? '<select id="kEV"><option value=""></option>' + f.o.map(o => '<option value="' + esc(o) + '">' + esc(f.k === 'rezultadu' ? D.rzL(o) : o) + '</option>').join('') + '</select>' : '<input id="kEV" placeholder="Valór foun">';
  }
  function edApply() {
    const ids = $$('.kSel:checked').map(c => c.value); if (!ids.length) return toast('Marka liña (☑) ne\'ebé atu muda uluk.', true);
    const k = $('#kEF').value, v = $('#kEV').value; ids.forEach(id => D.edSet(id, k, v)); D.renderDadus();
    toast(ids.length + ' liña: ' + k + ' → ' + (v || '(mamuk)') + '. Klik "💾 Rai hotu" atu rai.');
  }
  async function edSave() {
    const ids = Object.keys(S.pend || {}).filter(id => S.rows.some(r => r.id === id)); if (!ids.length) return;
    const recs = ids.map(id => Object.assign({}, S.rows.find(r => r.id === id), S.pend[id]));
    const r = await api('dadusRaiBarak', S.col, recs);
    S.pendErr = {}; r.recs.forEach(x => { const i = S.rows.findIndex(y => y.id === x.id); if (i > -1) S.rows[i] = Object.assign({}, S.rows[i], x); delete S.pend[x.id]; });
    r.erru.forEach(e => { if (e.id) S.pendErr[e.id] = e.msg; });
    S.dash = null; S.raw = null; S.listaStale = true; D.renderDadus();
    if (r.erru.length) toast('Rai ' + r.rai + '. La rai ' + r.erru.length + ': ' + r.erru.map(e => (e.naran || e.id) + ' – ' + e.msg).slice(0, 3).join(' · '), true);
    else toast('✔ Rai ona ' + r.rai + ' grava' + (r.liga ? ' · partisipante ' + r.liga + ' atualiza' : '') + '.');
  }
  $('#kEdit').onclick = () => edMode(!S.edit); $('#kECan').onclick = () => edMode(false); $('#kEF').onchange = kEFchg;
  $('#kEApl').onclick = edApply; $('#kESave').onclick = e => busy(e.target, edSave);
  $('#kCol').addEventListener('change', () => { if (S.edit) { S.pend = {}; S.pendErr = {}; setTimeout(() => edMode(true), 0); } });
  window.addEventListener('beforeunload', e => { if (pendN()) { e.preventDefault(); e.returnValue = ''; } });

  // ───────── rezultadu husi lista PASA ─────────
  function rzTitulus() {
    const lines = $('#rzTxt').value.split(/\r?\n/).map(l => l.split('\t').map(c => c.trim())).filter(l => l.some(String));
    if (!lines.length) return [];
    const h = lines[0].map(c => kn(c)), ix = h.findIndex(c => /topiku|titulu|topic|title/.test(c));
    if (ix > -1) return lines.slice(1).map(l => l[ix] || '').filter(String);
    return lines.map(l => l.length > 1 ? l.slice().sort((a, b) => b.length - a.length)[0] : l[0]).filter(t => !/^\d+$/.test(t));
  }
  async function rz(aplika) {
    const T = rzTitulus(); if (!T.length) return toast('Cola lista uluk.', true);
    const r = await api('dadusRezultaduLista', $('#rzTinan').value, T, aplika, $('#rzSeluk').checked);
    const row = m => '<tr><td>' + esc(m.titulu) + '</td><td>' + esc(m.eskola) + '</td><td>' + esc(m.antes || '–') + '</td><td><b>' + esc(m.depois) + '</b></td></tr>';
    $('#rzOut').innerHTML = '<p><b>' + (aplika ? '✔ Aplika ona.' : 'Haree uluk (seidauk muda):') + '</b> Lista ' + r.lista + ' · hetan ' + r.hetan.length + ' husi projetu ' + r.projetu + ' (tinan ' + esc(r.tinan) + ') · sei muda ' + r.muda.length + ' · totál PASA ' + r.pasa + '</p>' +
      (r.laHetan.length ? '<p class="err">⚠ La hetan (' + r.laHetan.length + '): ' + r.laHetan.map(esc).join(' · ') + '</p>' : '') +
      (r.muda.length ? '<table><thead><tr><th>Projetu</th><th>Eskola</th><th>Antes</th><th>Depois</th></tr></thead><tbody>' + r.muda.map(row).join('') + '</tbody></table>' : '<p class="muted">Laiha buat atu muda – dadus loos ona.</p>') +
      (r.hetan.some(h => h.simil < 100) ? '<p class="muted">Títulu besik (hakerek la hanesan): ' + r.hetan.filter(h => h.simil < 100).map(h => esc(h.lista) + ' → ' + esc(h.titulu)).join(' · ') + '</p>' : '');
    $('#rzGo').hidden = aplika || !r.muda.length;
    if (aplika) { toast('Rezultadu atualiza ona: ' + r.muda.length + ' projetu. Totál PASA ' + r.tinan + ': ' + r.pasa + '.'); S.dash = null; S.raw = null; S.listaStale = true; await D.loadDadus(); }
  }
  $('#kRez').onclick = () => { $('#rzTinan').value = $('#kTinan').value || new Date().getFullYear() - 1; $('#rzOut').innerHTML = ''; $('#rzGo').hidden = true; $('#dlgRez').showModal(); };
  $('#rzHaree').onclick = e => busy(e.target, () => rz(false)); $('#rzGo').onclick = e => busy(e.target, () => rz(true));

  // ───────── liga ─────────
  const prevShow = D.onShow;
  D.onShow = v => { if (prevShow) prevShow(v); if (v === 'lis') { if (!L.A || S.listaStale) busy(null, load); else render(); } };
  $('#lsTinan').onchange = render; $('#lsBusk').oninput = render;
  $('#lsRef').onclick = e => busy(e.target, load); $('#lsFoun').onclick = () => edit(null); $('#lsSink').onclick = e => busy(e.target, sink);
  $$('[data-ls]').forEach(b => b.onclick = e => busy(e.target, lsDoc[b.dataset.ls]));
  $$('[data-kd]').forEach(b => b.onclick = e => busy(e.target, dDoc[b.dataset.kd]));
  $('#kDup').onclick = e => busy(e.target, dupOpen); $('#dupGo').onclick = e => busy(e.target, dupGo);
})();
