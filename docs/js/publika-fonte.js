/* ═════════ LMSM – 🌐 PUBLIKA HUSI BUAT NE'EBÉ APLIKASAUN JERA ONA ═════════
 * Admin la presiza hakerek post hotu ho mão. Hili fonte (poster rai ona, relatóriu PDF, infografiku, dashboard
 * ka file husi komputador) → aplikasaun prienxe imajen/file, títulu, tipu no tinan → Admin hakerek deskrisaun de'it
 * → 🔤 tradus automátiku (verifika) → 🌐 Publika agora ka 💾 Rai rascunho.
 * Uza iha aplikasaun (index.html) no Sentru Dadus (dadus.html). Server: zz_PublikaFonte.gs.
 *   lmsmPubFonte.open({ api, blob | fileId, mime, naran, tipu, tinan, titulu, privasidade, onDone })
 *   lmsmPubFonte.pick({ api, onDone, onManual })
 */
(function () {
  if (window.lmsmPubFonte) return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TIPU = [['anunsiu', '📢 Anúnsiu'], ['relatoriu', '📑 Relatóriu'], ['atividade', '🔬 Atividade'], ['jogu', '🎮 Jogu'], ['story', '📱 Story'], ['reel', '🎬 Reel']];
  const LI = [['en', 'English'], ['tet', 'Tetun'], ['pt', 'Português']];
  const LN = { en: 'English', tet: 'Tetun', pt: 'Português' };
  const css = `.pfBg{position:fixed;inset:0;background:rgba(10,30,27,.55);z-index:2147483000;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 10px}
.pfBox{background:#fff;color:#16302b;border-radius:16px;max-width:720px;width:100%;padding:18px 18px 14px;box-shadow:0 18px 50px rgba(0,0,0,.3);font:15px/1.45 system-ui,-apple-system,Segoe UI,sans-serif}
.pfBox h2{margin:0 0 4px;font-size:20px;color:#0b5d55}.pfBox .mut{color:#56645f;font-size:13px}
.pfBox label{display:block;font-weight:700;font-size:13px;margin:10px 0 4px;color:#2c4a44}
.pfBox input[type=text],.pfBox input[type=number],.pfBox select,.pfBox textarea{width:100%;box-sizing:border-box;border:1.5px solid #c9dad5;border-radius:10px;padding:9px 10px;font:15px system-ui;background:#fff;color:#16302b}
.pfBox textarea{min-height:110px;resize:vertical}.pfRow{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.pfPrev{display:flex;gap:12px;align-items:center;background:#f3f6f5;border-radius:12px;padding:10px;margin:10px 0}.pfPrev img{max-width:150px;max-height:150px;border-radius:8px;object-fit:contain;background:#fff}
.pfPrev .doc{font-size:42px}.pfBtns{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;margin-top:14px}
.pfBtns button,.pfBox .pfB{border:0;border-radius:10px;padding:10px 14px;font:700 14px system-ui;cursor:pointer;background:#e3f1ee;color:#0b5d55}
.pfBtns .pri{background:#0b5d55;color:#fff}.pfBtns button:disabled,.pfBox .pfB:disabled{opacity:.55;cursor:wait}
.pfTr{border:1.5px dashed #c9dad5;border-radius:12px;padding:4px 12px 12px;margin-top:10px}.pfTr h4{margin:8px 0 0;font-size:14px;color:#0b5d55}
.pfOk{background:#fff8e1;border:1px solid #ecd49a;border-radius:10px;padding:8px 10px;margin-top:10px;font-size:13px;display:flex;gap:8px;align-items:flex-start}.pfOk input{margin-top:3px;width:18px;height:18px;flex:none}
.pfVis{display:flex;gap:8px;flex-wrap:wrap}.pfVis label{font-weight:600;margin:0;display:flex;gap:6px;align-items:center;border:1.5px solid #c9dad5;border-radius:10px;padding:8px 10px;cursor:pointer}
.pfTabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.pfTabs button{border:1.5px solid #9fc2b9;background:#fff;color:#0b5d55;border-radius:999px;padding:7px 12px;font:600 13px system-ui;cursor:pointer}.pfTabs button.on{background:#0b5d55;color:#fff}
.pfList{display:flex;flex-direction:column;gap:6px;max-height:52vh;overflow:auto}.pfList button{display:flex;gap:10px;align-items:center;text-align:left;border:1.5px solid #e1ebe8;background:#f8fbfa;border-radius:10px;padding:9px 10px;cursor:pointer;font:14px system-ui;color:#16302b}
.pfList button:hover{border-color:#0b5d55}.pfList b{overflow-wrap:anywhere}.pfMsg{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#0b5d55;color:#fff;padding:10px 16px;border-radius:10px;z-index:2147483001;font:600 14px system-ui;box-shadow:0 6px 20px rgba(0,0,0,.25)}.pfMsg.e{background:#9b2c2c}
@media (max-width:560px){.pfBg{padding:0}.pfBox{border-radius:0;min-height:100%}}`;
  function addCss() { if (document.getElementById('pfCss')) return; const s = document.createElement('style'); s.id = 'pfCss'; s.textContent = css; document.head.appendChild(s); }
  function msg(t, err) { const d = document.createElement('div'); d.className = 'pfMsg' + (err ? ' e' : ''); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), err ? 7000 : 3500); }
  const errOf = e => String((e && e.message) || e || 'Erru');
  function modal(html) {
    addCss();
    const bg = document.createElement('div'); bg.className = 'pfBg'; bg.innerHTML = '<div class="pfBox" role="dialog" aria-modal="true">' + html + '</div>';
    document.body.appendChild(bg);
    const close = () => { bg.remove(); document.removeEventListener('keydown', esc); };
    const esc = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    bg.addEventListener('click', e => { if (e.target === bg) close(); });
    return { el: bg.firstChild, close };
  }
  const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
  // naran file → títulu: "Poster A4 - Eskola X - Projetu Y.png" → "Poster A4 – Eskola X – Projetu Y"
  const titOf = n => String(n || '').replace(/\.(png|jpe?g|webp|pdf)$/i, '').replace(/^poster( A\d)?\s*-\s*/i, '').replace(/_/g, ' ').replace(/\s+-\s+/g, ' – ').trim();

  /** Formuláriu publika: imajen/file prienxe ona, Admin hakerek deskrisaun de'it. */
  function open(o) {
    o = o || {};
    if (!o.api) return msg('API la iha.', true);
    const yr = Number(o.tinan) || new Date().getFullYear();
    const isPdf = /pdf/i.test(o.mime || '') || /\.pdf$/i.test(o.naran || '');
    const url = o.blob ? URL.createObjectURL(o.blob) : o.preview || '';
    const m = modal(`<h2>🌐 Publika ba web</h2>
      <p class="mut" style="margin:0">Imajen, títulu, tipu no tinan prienxe ona. Ita hakerek deskrisaun de'it.</p>
      <div class="pfPrev">${url && !isPdf ? `<img alt="" src="${E(url)}">` : `<span class="doc">${isPdf ? '📄' : '🖼️'}</span>`}<div><b>${E(o.naran || '')}</b><div class="mut">${isPdf ? 'PDF – web hatudu kapa no link atu loke.' : 'Imajen sei mosu iha web.'}</div></div></div>
      <div class="pfRow"><div><label for="pfTipu">Tipu</label><select id="pfTipu">${TIPU.map(t => `<option value="${t[0]}"${t[0] === (o.tipu || 'anunsiu') ? ' selected' : ''}>${E(t[1])}</option>`).join('')}</select></div>
        <div><label for="pfTinan">Tinan</label><input type="number" id="pfTinan" inputmode="numeric" value="${E(yr)}"></div>
        <div><label for="pfLian">Lian ne'ebé Ita hakerek</label><select id="pfLian">${LI.map(l => `<option value="${l[0]}"${l[0] === (o.lian || 'en') ? ' selected' : ''}>${l[1]}</option>`).join('')}</select></div></div>
      <label>Se mak bele haree?</label>
      <div class="pfVis"><label><input type="radio" name="pfVis" value="publiku"${o.vis !== 'rekere' ? ' checked' : ''}> 🌍 Ema hotu haree no download</label><label><input type="radio" name="pfVis" value="rekere"${o.vis === 'rekere' ? ' checked' : ''}> 🔐 Download ho pedidu email</label></div>
      <label class="pfOk" id="pfHaW" for="pfHa" style="font-weight:600;background:#eef6f4;border-color:#c9dad5"><input type="checkbox" id="pfHa"${o.privasidade ? '' : ' checked'}><span>Hatudu imajen iha web (kópia preview). File orijinál sei taka – ema husu ho email atu download.${o.privasidade ? ' Labele hili se imajen hatudu estudante la ho autorizasaun.' : ''}</span></label>
      <label for="pfTit">Títulu</label><input type="text" id="pfTit" maxlength="200" value="${E(o.titulu || titOf(o.naran))}">
      <label for="pfTx">Deskrisaun</label><textarea id="pfTx" maxlength="5000" placeholder="Hakerek deskrisaun badak ba ema ne'ebé haree web…">${E(o.testu || '')}</textarea>
      <div style="margin-top:8px"><button type="button" class="pfB" id="pfTrB">🔤 Tradus ba lian seluk</button> <span class="mut">Opsionál. Verifika molok publika.</span></div>
      <div id="pfTrW"></div>
      ${o.privasidade ? `<label class="pfOk" for="pfOkC" style="font-weight:600"><input type="checkbox" id="pfOkC"><span>Se imajen ne'e hatudu naran ka foto estudante (menór), hau konfirma katak iha autorizasaun inan-aman atu publika iha web.</span></label>` : ''}
      <div class="pfBtns"><button type="button" id="pfX">Kansela</button><button type="button" id="pfRas">💾 Rai rascunho</button><button type="button" class="pri" id="pfPub">🌐 Publika agora</button></div>`);
    const $ = s => m.el.querySelector(s);
    let tr = null;   // { tet:{titulu,testu}, pt:{…} }
    const visNow = () => (m.el.querySelector('input[name=pfVis]:checked') || {}).value || 'publiku';
    const haSync = () => { $('#pfHaW').style.display = visNow() === 'rekere' ? '' : 'none'; };
    m.el.querySelectorAll('input[name=pfVis]').forEach(r => r.onchange = haSync); haSync();
    const drawTr = (falla) => {
      const h = $('#pfLian').value, others = LI.filter(l => l[0] !== h);
      $('#pfTrW').innerHTML = tr ? '<div class="pfTr">' + others.map(l => `<h4>${l[1]}</h4>
        ${(falla || []).indexOf(l[0]) > -1 ? `<p class="mut" style="margin:4px 0">Google la tradus ${l[1]}. Hakerek rasik ka husik mamuk (web hatudu ${LN[h]}).</p>` : ''}
        <label for="pfT_${l[0]}">Títulu (${l[1]})</label><input type="text" id="pfT_${l[0]}" maxlength="200" value="${E(tr[l[0]].titulu)}">
        <label for="pfD_${l[0]}">Deskrisaun (${l[1]})</label><textarea id="pfD_${l[0]}" maxlength="5000">${E(tr[l[0]].testu)}</textarea>`).join('') + '</div>' : '';
    };
    const grabTr = () => { if (!tr) return; Object.keys(tr).forEach(l => { const a = $('#pfT_' + l), b = $('#pfD_' + l); if (a) tr[l].titulu = a.value; if (b) tr[l].testu = b.value; }); };
    $('#pfLian').onchange = () => { tr = null; drawTr(); };
    $('#pfTrB').onclick = async () => {
      const bt = $('#pfTrB'), tit = $('#pfTit').value.trim(), tx = $('#pfTx').value.trim();
      if (!tit && !tx) return msg('Hakerek títulu ka deskrisaun uluk.', true);
      bt.disabled = true; bt.textContent = '⏳ Tradus…';
      try {
        const r = await o.api('pubTradus', { husi: $('#pfLian').value, testu: { titulu: tit, testu: tx } });
        tr = {}; Object.keys(r.tradus).forEach(l => tr[l] = { titulu: r.tradus[l].titulu || '', testu: r.tradus[l].testu || '' });
        drawTr(r.falla);
      } catch (e) { msg(errOf(e), true); } finally { bt.disabled = false; bt.textContent = '🔤 Tradus fali'; }
    };
    const fin = () => { if (url && o.blob) URL.revokeObjectURL(url); m.close(); };
    $('#pfX').onclick = fin;
    const send = async publika => {
      const tit = $('#pfTit').value.trim();
      if (!tit) return msg('Hakerek títulu.', true);
      const vis = (m.el.querySelector('input[name=pfVis]:checked') || {}).value || 'publiku';
      if (publika && o.privasidade && vis === 'publiku' && !$('#pfOkC').checked) return msg('Konfirma autorizasaun uluk (kaixa kór-mean).', true);
      grabTr();
      const hatudu = vis === 'rekere' && $('#pfHa').checked;
      if (publika && o.privasidade && hatudu && !($('#pfOkC') || {}).checked) return msg('Konfirma autorizasaun uluk (kaixa kór-mean), ka hasai "Hatudu imajen".', true);
      if (publika && !$('#pfTx').value.trim() && !confirm('Seidauk iha deskrisaun. Publika nafatin?')) return;
      const h = $('#pfLian').value, it = { tipu: $('#pfTipu').value, tinan: $('#pfTinan').value, visibilidade: vis, hatudu: hatudu, publika: !!publika };
      it['titulu_' + h] = tit; it['testu_' + h] = $('#pfTx').value.trim();
      if (tr) Object.keys(tr).forEach(l => { it['titulu_' + l] = tr[l].titulu.trim(); it['testu_' + l] = tr[l].testu.trim(); });
      const bs = m.el.querySelectorAll('.pfBtns button'); bs.forEach(b => b.disabled = true);
      const pb = $(publika ? '#pfPub' : '#pfRas'), lbl = pb.textContent; pb.textContent = '⏳…';
      try {
        let fid = o.fileId;
        if (!fid && o.blob) {
          if (o.blob.size > 8 * 1024 * 1024) throw new Error('File boot liu (maks. 8 MB).');
          const r = await o.api('pubImajen', { naran: o.naran || 'imajen.png', mime: o.blob.type || o.mime || 'image/png', data: await b64(o.blob) });
          fid = o.fileId = r.id;
        }
        it.file_id = fid;
        const r = await o.api('pubHusiFile', it);
        msg(r.publika ? 'Publika ona iha web ✅' : 'Rai ona nu\'udar rascunho 💾');
        fin();
        try { if (o.onDone) o.onDone(r); } catch (e) { }
        try { if (window.lmsmPublika && window.lmsmPublika.reload) window.lmsmPublika.reload(); } catch (e) { }
      } catch (e) { msg(errOf(e), true); bs.forEach(b => b.disabled = false); pb.textContent = lbl; }
    };
    $('#pfPub').onclick = () => send(true);
    $('#pfRas').onclick = () => send(false);
    setTimeout(() => { const t = $('#pfTx'); if (t) t.focus(); }, 50);
  }

  // ── Katálogu: dadus hotu iha aplikasaun, klasifika ba publikasaun ──
  //   ok = seguru (númeru de'it, la iha naran ema) · kons = presiza konsentimentu (naran/foto ema, liuliu menór) · priv = privadu (nunka publika)
  const KAT = [
    ['ok', '🟢 Seguru atu publika', "Númeru ka informasaun jerál. La iha naran ka foto ema.", [
      ['dash', '📊', 'Dashboard: númeru prinsipál no gráfiku', 'Projetu, partisipante, dixiplina, munisípiu (total de\'it).', 'dadus:dash'],
      ['info', '📈', 'Infografiku "LMSM iha Númeru"', 'Rezumu tinan ida iha imajen ida.', 'dadus:info'],
      ['rel', '📑', 'Relatóriu no poster anúnsiu rezultadu (PDF)', "Eskola no títulu projetu ne'ebé pasa. La iha naran estudante.", 'tab:relatoriu'],
      ['txt', '📢', "Anúnsiu, atividade, ajenda (Ita hakerek rasik)", 'Testu ho imajen opsionál.', 'manual'],
      ['ist', '🗺️', 'Istória LMSM 2014–2026 no Kuis', "Iha ona iha web (🎮 Jogu no esplora).", 'iha']]],
    ['kons', '🟡 Presiza konsentimentu', "Hatudu naran ka foto ema. Ba estudante (menór) presiza autorizasaun inan-aman. Se la iha, uza 🔐 Download ho pedidu email.", [
      ['of', '🏅', 'Poster ofisiál LMSM (A3)', 'Naran no foto estudante Top 10.', 'ofisial'],
      ['pos', '🖼️', "Poster rezultadu ne'ebé jera no rai ona", 'Bele iha naran ka foto estudante.', 'tab:poster'],
      ['fot', '📷', 'Foto eventu', 'Labarik mosu iha foto. Hili foto ne\'ebé seguru.', 'tab:up'],
      ['jur', '👩‍⚖️', 'Naran júri no Komisaun', 'Adultu: husu sira-nia autorizasaun uluk.', 'manual']]],
    ['priv', '🔴 Privadu – nunka publika', "Dadus pesoál. Aplikasaun la fó dalan atu publika ida-ne'e.", [
      ['lis', '👥', 'Lista partisipante', 'Naran kompletu, seksu, klase, telefone, email.'],
      ['rej', '📝', 'Formuláriu rejistu no autorizasaun inan-aman', 'Dadus pesoál estudante no família.'],
      ['pre', '✅', 'Prezensa (asisténsia)', 'Naran no oras kada ema.'],
      ['ava', '🧮', 'Valór no komentáriu júri ida-idak', 'Avaliasaun individuál.'],
      ['ser', '🎓', 'Sertifikadu', 'Pesoál: haruka ba ema ida-idak de\'it.'],
      ['fv', '🚌', 'Grupu field visit', 'Naran estudante no grupu.'],
      ['kar', '✉️', 'Karta ba diretór no email', 'Korespondénsia ofisiál.'],
      ['log', '🔐', 'Log asesu, lista email, log download, konfigurasaun, backup, lixu', 'Seguransa sistema.']]]
  ];
  const CLR = { ok: '#1F7A3D', kons: '#8a6410', priv: '#9b2c2c' };
  function katHtml() {
    return KAT.map(g => `<h3 style="margin:14px 0 2px;font-size:16px;color:${CLR[g[0]]}">${E(g[1])}</h3><p class="mut" style="margin:0 0 6px">${E(g[2])}</p>
      <div class="pfList" style="max-height:none">${g[3].map(x => `<div style="display:flex;gap:10px;align-items:center;border:1.5px solid #e1ebe8;background:${g[0] === 'priv' ? '#fbf4f4' : '#f8fbfa'};border-radius:10px;padding:9px 10px">
        <span style="font-size:22px">${x[1]}</span><span style="flex:1;min-width:0"><b>${E(x[2])}</b><br><small class="mut">${E(x[3])}</small></span>
        ${g[0] === 'priv' ? '<span title="Privadu" style="font-size:18px">🔒</span>' : x[4] === 'iha' ? '<span class="mut" style="font-size:13px">✓ iha web</span>'
          : x[4] === 'ofisial' ? ['en', 'tet', 'pt'].map(l => `<button type="button" class="pfB" data-of="${l}">${l.toUpperCase()}</button>`).join('')
          : `<button type="button" class="pfB" data-ka="${E(x[4])}">🌐 Hili</button>`}</div>`).join('')}</div>`).join('');
  }
  async function ofisial(api, l, onDone) {
    const r = await api('getPosterOfisial', l), blob = await (await fetch(r.img)).blob(), yr = new Date().getFullYear();
    const nm = { en: 'English', tet: 'Tetun', pt: 'Português' }[l];
    open({ api, blob, mime: blob.type || 'image/png', naran: 'Poster ofisial LMSM ' + yr + ' (' + nm + ').png', preview: r.img, lian: l, tinan: yr, tipu: 'anunsiu', vis: 'rekere', privasidade: true,
      titulu: { en: 'LMSM ' + yr + ' official poster', tet: 'Poster ofisiál LMSM ' + yr, pt: 'Cartaz oficial LMSM ' + yr }[l], onDone });
  }

  /** Hili fonte: poster rai ona, relatóriu, imajen rai ona, husi komputador, ka hakerek de'it. */
  function pick(o) {
    o = o || {};
    const m = modal(`<h2>🌐 Saida mak Ita hakarak publika?</h2>
      <p class="mut" style="margin:0">Hili buat ne'ebé aplikasaun jera ona. Ita hakerek deskrisaun de'it.</p>
      <div class="pfTabs" role="tablist"><button data-k="kat" class="on">📋 Hotu (klasifika)</button><button data-k="poster">🖼️ Poster</button><button data-k="relatoriu">📑 Relatóriu / PDF</button><button data-k="dadus">📊 Dashboard / Infografiku</button><button data-k="imajen">🗂️ Imajen rai ona</button><button data-k="up">⬆️ Husi komputador</button></div>
      <div id="pfBody"><p class="mut">Karrega…</p></div>
      <div class="pfBtns">${o.onManual ? '<button type="button" id="pfMan">✍️ Hakerek de\'it (la ho file)</button>' : ''}<button type="button" id="pfX">Taka</button></div>`);
    const $ = s => m.el.querySelector(s);
    $('#pfX').onclick = m.close;
    if ($('#pfMan')) $('#pfMan').onclick = () => { m.close(); o.onManual(); };
    let F = null, k = o.tab || 'kat';
    const yrOf = s => { const x = String(s || '').match(/20\d\d/); return x ? Number(x[0]) : new Date().getFullYear(); };
    const row = (x, ic) => `<button type="button" data-id="${E(x.id)}"><span style="font-size:22px">${ic}</span><span><b>${E(x.naran)}</b><br><small class="mut">${E(new Date(x.data).toLocaleString())}</small></span></button>`;
    const draw = () => {
      m.el.querySelectorAll('.pfTabs button').forEach(b => b.classList.toggle('on', b.dataset.k === k));
      const B = $('#pfBody');
      if (k === 'kat') {
        B.innerHTML = '<p class="mut" style="margin:0">Dadus hotu iha aplikasaun, tuir saida mak bele ba web. Ita mak hili.</p>' + katHtml();
        B.querySelectorAll('[data-of]').forEach(b => b.onclick = async () => { b.disabled = true; try { await ofisial(o.api, b.dataset.of, o.onDone); m.close(); } catch (e) { msg(errOf(e), true); b.disabled = false; } });
        B.querySelectorAll('[data-ka]').forEach(b => b.onclick = () => { const a = b.dataset.ka;
          if (a === 'manual') { if (o.onManual) { m.close(); o.onManual(); } else msg('Loke Studio ▸ Publika ba web.', true); }
          else if (a.indexOf('dadus:') === 0) { m.close(); goDadus(a.slice(6)); }
          else if (a.indexOf('tab:') === 0) { k = a.slice(4); draw(); } });
        return;
      }
      if (k === 'up') {
        B.innerHTML = `<p class="mut">PNG, JPG, WEBP ka PDF (maks. 8 MB).</p><input type="file" id="pfFile" accept="image/png,image/jpeg,image/webp,application/pdf">`;
        $('#pfFile').onchange = e => { const f = e.target.files[0]; if (!f) return; m.close(); open({ api: o.api, blob: f, mime: f.type, naran: f.name, tipu: /pdf/.test(f.type) ? 'relatoriu' : 'atividade', tinan: yrOf(f.name), privasidade: true, onDone: o.onDone }); };
        return;
      }
      if (k === 'dadus') {
        B.innerHTML = `<p>Dashboard no infografiku hatudu númeru de'it (la iha naran ema).</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="pfB" data-go="info">📈 Infografiku "LMSM iha Númeru"</button><button type="button" class="pfB" data-go="dash">📊 Dashboard</button></div>
          <p class="mut">Loke ekran ne'e, depois klik <b>🌐 Publika ba web</b> iha ne'ebá. Sistema foti imajen ekran nian ho automátiku.</p>`;
        B.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { m.close(); goDadus(b.dataset.go); });
        return;
      }
      if (!F) { B.innerHTML = '<p class="mut">Karrega…</p>'; return; }
      const L = F[k] || [];
      const none = { poster: 'Seidauk iha poster rai ona. Jera poster (🖼️ Poster rezultadu) no klik "Rai iha Drive".', relatoriu: 'Seidauk iha relatóriu iha Drive. Iha Sentru Dadus ▸ Relatóriu klik "☁ Rai PDF iha Drive".', imajen: 'Seidauk iha imajen.' }[k];
      B.innerHTML = L.length ? '<div class="pfList">' + L.map(x => row(x, /pdf/.test(x.mime) ? '📄' : '🖼️')).join('') + '</div>' : `<p class="mut">${E(none)}</p>`;
      B.querySelectorAll('[data-id]').forEach(b => b.onclick = async () => {
        const x = L.find(y => y.id === b.dataset.id); if (!x) return;
        let prev = '';
        if (k === 'poster') { b.disabled = true; try { const r = await o.api('posterFile', x.id); prev = 'data:image/png;base64,' + r.data; } catch (e) { } }
        m.close();
        open({ api: o.api, fileId: x.id, mime: x.mime, naran: x.naran, preview: prev, tinan: yrOf(x.naran), tipu: k === 'relatoriu' ? 'relatoriu' : 'anunsiu', privasidade: k !== 'relatoriu', onDone: o.onDone });
      });
    };
    m.el.querySelectorAll('.pfTabs button').forEach(b => b.onclick = () => { k = b.dataset.k; draw(); });
    draw();
    o.api('pubFonte').then(r => { F = r; draw(); }).catch(e => { $('#pfBody').innerHTML = '<p class="mut">⚠️ ' + E(errOf(e)) + '</p>'; });
  }

  // Loke ekran Sentru Dadus (iha Studio: iframe; seluk: dadus.html)
  function goDadus(v) {
    if (window.lmsmStudio && window.lmsmStudio.dadus) return window.lmsmStudio.dadus(v);
    location.href = 'dadus.html#' + encodeURIComponent(v);
  }

  window.lmsmPubFonte = { open, pick, msg, ofisial };
})();
