/* ═════════ LMSM – Studio ▸ 📰 Notísia divizaun siénsia (Admin de'it) ═════════
 * Admin hakerek notísia / anúnsiu ba atividade HOTU divizaun siénsia (LMSM no seluk) no publika iha pájina públiku
 * notisia.html (ema hotu bele haree, la presiza login). Notísia foun = RASKUNHU (públiku la haree) to'o Admin hili PÚBLIKU.
 * Foto: upload husi komputadór / telefone (website halo ki'ik uluk, máx 1600px). Públiku haree foto ho marka-bee LMSM.
 * Servidór: zz_Notisia.js (notisiaLista, notisiaRai, notisiaHamoos, notisiaFoto, notisiaFotoHamoos, notisiaThumb). */
(function () {
  if (window.lmsmNotisiaAdm) return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tok = () => { try { if (typeof S !== 'undefined' && S && S.token) return S.token; } catch (e) { self.lmsmErr && lmsmErr(e, 'notisia-admin:9'); } return ''; };
  const call = (fn, ...a) => window.LMSM_API.call(fn, [tok()].concat(a));
  const H1 = '<h1>📰 Notísia divizaun siénsia</h1>';
  let D = null, EL = null;

  const iha = () => typeof S === 'undefined' || S.view === 'not';   // sei iha ekran ne'e? (servidór neineik: la hakerek iha ekran seluk)
  async function render(el) {
    if (typeof S !== 'undefined') S.view = 'not';
    EL = el; el.innerHTML = '<div class="card top">' + H1 + '<p class="muted">Karrega…</p></div>';
    try { D = await call('notisiaLista'); } catch (e) { if (iha()) el.innerHTML = '<div class="card">' + H1 + '<p class="hint">⚠️ ' + E(e.message) + '</p></div>'; return; }
    if (iha()) lista();
  }
  const tag = x => x.estadu === 'PÚBLIKU' ? '<span style="background:#dcefd9;color:#1f7a3d;border-radius:99px;padding:2px 10px;font-weight:700;font-size:13px">🌐 Públiku</span>'
    : '<span style="background:#eef1f0;color:#56645f;border-radius:99px;padding:2px 10px;font-weight:700;font-size:13px">📝 Raskunhu</span>';

  function lista() {
    const el = EL;
    el.innerHTML = '<div class="card top">' + H1 +
      '<p class="muted" style="margin:0">Notísia no anúnsiu ba atividade hotu divizaun siénsia (LMSM no seluk). Ema hotu bele haree notísia <b>🌐 Públiku</b> iha pájina públiku, la presiza login no la iha rejistu. Notísia <b>📝 Raskunhu</b> Ita de\'it mak haree.</p>' +
      '<p style="margin:8px 0 0">🔗 Pájina públiku: <a href="' + E(D.link) + '" target="_blank" rel="noopener">' + E(D.link) + '</a></p>' +
      '<p style="margin:10px 0 0"><button class="btn" id="ntFoun">＋ Notísia foun</button></p></div>' +
      '<div class="card"><p class="muted" style="margin:0">⚠️ Partisipante barak mak labarik menór. Hakerek naran eskola / grupu de\'it; labele hakerek naran kompletu, telefone ka enderesu labarik. Hili foto ne\'ebé Ita kontente hatudu ba ema hotu iha internét.</p></div>' +
      (D.rows.length ? D.rows.map(x => '<div class="card" style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap">' +
        '<div style="flex:1;min-width:220px">' + tag(x) + ' <b style="color:#0b5d55">' + E(x.atividade) + '</b>' +
        '<h3 style="margin:6px 0 2px">' + E(x.titulu) + '</h3><div class="muted">🗓 ' + E(x.hahu) + (x.remata && x.remata !== x.hahu ? ' → ' + E(x.remata) : '') +
        (x.fatin ? ' · 📍 ' + E(x.fatin) : '') + ' · 🖼️ ' + x.foto.length + ' foto</div></div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
        '<button class="btn sm" data-ed="' + E(x.id) + '">✏️ Edita</button>' +
        '<button class="btn sm ghost" data-pub="' + E(x.id) + '">' + (x.estadu === 'PÚBLIKU' ? '🙈 Subar' : '🌐 Publika') + '</button>' +
        '<button class="btn sm ghost" data-del="' + E(x.id) + '" aria-label="Hamoos ' + E(x.titulu) + '">🗑️</button></div></div>').join('')
        : '<div class="card"><p class="muted" style="margin:0">Seidauk iha notísia. Klik “＋ Notísia foun”.</p></div>');
    el.querySelector('#ntFoun').onclick = () => form(null);
    el.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => form(D.rows.find(x => x.id === b.dataset.ed)));
    el.querySelectorAll('[data-pub]').forEach(b => b.onclick = async () => {
      const x = D.rows.find(r => r.id === b.dataset.pub), pub = x.estadu !== 'PÚBLIKU';
      if (pub && !confirm('Publika “' + x.titulu + '” ba ema hotu iha internét?' + (x.foto.length ? '\nFoto ' + x.foto.length + ' mós sei sai.' : ''))) return;
      b.disabled = true;
      try { const r = await call('notisiaRai', Object.assign({}, x, { estadu: pub ? 'PÚBLIKU' : 'RASKUNHU' })); D = r.lista; lista(); } catch (e) { alert(e.message); b.disabled = false; }
    });
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const x = D.rows.find(r => r.id === b.dataset.del);
      if (!confirm('Hamoos notísia “' + x.titulu + '”?' + (x.foto.length ? '\nFoto ' + x.foto.length + ' ba lixu Drive (bele restaura iha loron 30).' : ''))) return;
      b.disabled = true;
      try { D = await call('notisiaHamoos', x.id); lista(); } catch (e) { alert(e.message); b.disabled = false; }
    });
    scrollTo(0, 0);
  }

  function form(x) {
    const el = EL, v = x || { atividade: '', titulu: '', hahu: '', remata: '', oras: '', fatin: '', semak: '', testu: '', estadu: 'RASKUNHU', foto: [] };
    const fld = (id, lb, inp, help) => '<div><label for="' + id + '" style="display:block;font-weight:700;margin:12px 0 4px">' + lb + '</label>' + inp + (help ? '<div class="muted" style="font-size:13px">' + help + '</div>' : '') + '</div>';
    const st = 'width:100%;box-sizing:border-box;min-height:44px;padding:10px 12px;border:1.5px solid #c9d3cf;border-radius:10px;font:inherit';
    el.innerHTML = '<div class="card top">' + H1 + '<p style="margin:0"><button class="btn sm ghost" id="ntFila">← Fila ba lista</button></p></div>' +
      '<div class="card"><h2 style="margin:0">' + (x ? '✏️ Edita notísia' : '＋ Notísia foun') + '</h2>' +
      fld('ntA', 'Atividade *', '<input id="ntA" list="ntAL" maxlength="60" style="' + st + '" value="' + E(v.atividade) + '" placeholder="LMSM"><datalist id="ntAL">' + D.atividade.map(a => '<option value="' + E(a) + '">').join('') + '</datalist>', 'Naran atividade divizaun siénsia (LMSM ka seluk). Públiku bele filtra tuir atividade.') +
      fld('ntT', 'Títulu *', '<input id="ntT" maxlength="160" style="' + st + '" value="' + E(v.titulu) + '">') +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:0 12px">' +
      fld('ntH', 'Loron hahú *', '<input id="ntH" type="date" style="' + st + '" value="' + E(v.hahu) + '">') +
      fld('ntR', 'Loron remata', '<input id="ntR" type="date" style="' + st + '" value="' + E(v.remata) + '">', 'Mamuk = loron ida de\'it.') +
      fld('ntO', 'Oras', '<input id="ntO" maxlength="60" style="' + st + '" value="' + E(v.oras) + '" placeholder="08:00 – 12:00">') + '</div>' +
      fld('ntF', '📍 Fatin (iha ne\'ebé)', '<input id="ntF" maxlength="120" style="' + st + '" value="' + E(v.fatin) + '">') +
      fld('ntS', '👥 Se mak (partisipante / organiza)', '<input id="ntS" maxlength="300" style="' + st + '" value="' + E(v.semak) + '" placeholder="Ezemplu: eskola sekundária 12 husi Dili">', 'Hakerek grupu ka eskola. Labele hakerek naran labarik.') +
      fld('ntX', 'Testu', '<textarea id="ntX" maxlength="5000" rows="7" style="' + st + ';line-height:1.5">' + E(v.testu) + '</textarea>') +
      '<fieldset style="border:0;padding:0;margin:14px 0 0"><legend style="font-weight:700">Estadu</legend>' +
      '<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="radio" name="ntE" value="RASKUNHU"' + (v.estadu !== 'PÚBLIKU' ? ' checked' : '') + ' style="width:20px;height:20px"> 📝 Raskunhu (Ita de\'it haree)</label>' +
      '<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="radio" name="ntE" value="PÚBLIKU"' + (v.estadu === 'PÚBLIKU' ? ' checked' : '') + ' style="width:20px;height:20px"> 🌐 Públiku (ema hotu iha internét haree)</label></fieldset>' +
      '<p class="hint" id="ntErr" role="alert" style="min-height:1.2em"></p>' +
      '<button class="btn" id="ntSv">💾 Rai</button></div>' +
      '<div class="card"><h2 style="margin:0">🖼️ Foto</h2>' +
      (x ? '<p class="muted">Foto máximu 12. Públiku haree foto ho marka-bee logo LMSM no la bele download.</p><div id="ntFt" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px"></div>' +
        '<p style="margin:10px 0 0"><label class="btn sm" style="cursor:pointer">＋ Aumenta foto<input type="file" id="ntUp" accept="image/*" multiple hidden></label> <span id="ntUpS" class="muted" role="status"></span></p>'
        : '<p class="muted" style="margin:0">Rai notísia uluk, depois Ita bele aumenta foto.</p>') + '</div>';
    const q = s => el.querySelector(s);
    q('#ntFila').onclick = lista;
    q('#ntSv').onclick = async ev => {
      const o = { id: x ? x.id : '', atividade: q('#ntA').value, titulu: q('#ntT').value, hahu: q('#ntH').value, remata: q('#ntR').value, oras: q('#ntO').value,
        fatin: q('#ntF').value, semak: q('#ntS').value, testu: q('#ntX').value, estadu: (el.querySelector('[name=ntE]:checked') || {}).value };
      if (o.estadu === 'PÚBLIKU' && (!x || x.estadu !== 'PÚBLIKU') && !confirm('Publika notísia ne\'e ba ema hotu iha internét?')) return;
      ev.target.disabled = true; q('#ntErr').textContent = '';
      try { const r = await call('notisiaRai', o); D = r.lista; const n = D.rows.find(y => y.id === r.id); if (!x) form(n); else lista(); }
      catch (e) { q('#ntErr').textContent = '⚠️ ' + e.message; ev.target.disabled = false; }
    };
    if (x) { fotos(x); q('#ntUp').onchange = ev => upload(x, ev.target); }
    scrollTo(0, 0);
  }
  function fotos(x) {
    const box = EL.querySelector('#ntFt'); if (!box) return;
    box.innerHTML = x.foto.length ? x.foto.map(f => '<div style="position:relative;aspect-ratio:4/3;background:#dfe8e5;border-radius:10px;overflow:hidden" data-ft="' + E(f) + '">' +
      '<button class="btn sm" data-rm="' + E(f) + '" aria-label="Hasai foto" style="position:absolute;top:4px;right:4px;min-height:32px;padding:2px 8px;background:#b3261e">✕</button></div>').join('')
      : '<p class="muted" style="margin:0;grid-column:1/-1">Seidauk iha foto.</p>';
    box.querySelectorAll('[data-ft]').forEach(d => call('notisiaThumb', d.dataset.ft).then(r => {
      if (!r.src) return; const im = new Image(); im.src = r.src; im.alt = ''; im.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block'; d.insertBefore(im, d.firstChild);
    }).catch(e => { self.lmsmErr && lmsmErr(e, 'notisia-admin:99'); }));
    box.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => {
      if (!confirm('Hasai foto ne\'e husi notísia?')) return; b.disabled = true;
      try { const r = await call('notisiaFotoHamoos', x.id, b.dataset.rm); x.foto = r.foto; fotos(x); } catch (e) { alert(e.message); b.disabled = false; }
    });
  }
  /** Foto → JPEG ki'ik (máx 1600px) iha browser uluk, depois haruka. */
  function kiik(file) {
    return new Promise((ok, no) => {
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => { const s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.85)); };
      im.onerror = () => { URL.revokeObjectURL(u); no(new Error(file.name + ': la\'ós foto ne\'ebé browser bele loke.')); };
      im.src = u;
    });
  }
  async function upload(x, inp) {
    const fs = Array.from(inp.files || []), st = EL.querySelector('#ntUpS'); inp.value = '';
    for (let i = 0; i < fs.length; i++) {
      st.textContent = '⏳ Upload ' + (i + 1) + ' / ' + fs.length + '…';
      try { const b64 = await kiik(fs[i]); const r = await call('notisiaFoto', x.id, fs[i].name, b64, 'image/jpeg'); x.foto = r.foto; fotos(x); }
      catch (e) { st.textContent = '⚠️ ' + e.message; return; }
    }
    st.textContent = fs.length ? '✅ Foto ' + fs.length + ' tama ona.' : '';
    const n = D.rows.find(y => y.id === x.id); if (n) n.foto = x.foto;
  }
  window.lmsmNotisiaAdm = { render };
})();
