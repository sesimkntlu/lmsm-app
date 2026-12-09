/* LMSM – Sentru Dadus: dashboard, dadus (aumenta / hadia / preview / importa / esporta / Drive), relatóriu, infografiku, lixu. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^https:\/\//i.test(String(u || '')) ? String(u) : '';
  const fmt = n => (Number(n) || 0).toLocaleString('pt-PT');
  const S = { token: '', role: '', email: '', skema: null, lixuLoron: 14, rows: [], col: 'Edisaun', dash: null, charts: {} };
  // Tema LMSM = tema Loron Mundiál Siénsia ba Pás no Dezenvolvimentu (UNESCO) iha tinan ne'e.
  const TEMA_UNESCO = {
    2014: 'Quality Science Education: Ensuring a Sustainable Future for All', 2015: 'Science for a Sustainable Future',
    2016: 'Celebrating Science Centres and Science Museums', 2017: 'Science for Global Understanding', 2018: 'Science, a Human Right',
    2019: 'Open Science, Leaving No One Behind', 2020: 'Science for and with Society', 2021: 'Building Climate-Ready Communities',
    2022: 'Basic Sciences for Sustainable Development', 2023: 'Building Trust in Science',
    2024: 'Why Science Matters: Engaging Minds and Empowering Futures', 2025: 'Trust, Transformation, and Tomorrow: The Science We Need for 2050',
    2026: 'Common Ground through Science Diplomacy'
  };
  const PALETTE = ['#0b5d55', '#808000', '#c99a2e', '#0a5ea8', '#b3261e', '#6b4fa0', '#2f8f6b', '#d07a2a', '#5a6b67', '#9c3d6e'];

  // ───────── ajuda ─────────
  function toast(m, err) { const d = document.createElement('div'); d.textContent = m; if (err) d.className = 'e'; $('#toast').appendChild(d); setTimeout(() => d.remove(), err ? 7000 : 3500); }
  async function api(fn, ...args) {
    try { return await window.LMSM_API.call(fn, [S.token].concat(args)); }
    catch (e) { const m = String((e && e.message) || e); if (m.indexOf('SESAUN_REMATA') > -1) { logout(); throw new Error('Sesaun remata. Tama fali.'); } throw e; }
  }
  async function busy(btn, fn) { if (btn) btn.disabled = true; try { return await fn(); } catch (e) { toast(e.message || String(e), true); } finally { if (btn) btn.disabled = false; } }
  const isAdmin = () => S.role === 'ADMIN';
  function download(name, text, mime) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
  function fillYears(sel, years, withAll) {
    const cur = sel.value; sel.innerHTML = (withAll ? '<option value="">Hotu</option>' : '') + years.slice().reverse().map(y => '<option>' + esc(y) + '</option>').join('');
    if (cur && years.map(String).indexOf(cur) > -1) sel.value = cur;
  }

  // verifika: "tipu:kampu:mensajen ¦ ..." (prienxe = presiza hakerek; konfirma = presiza konfirma)
  function ver(r) {
    return String((r && r.verifika) || '').split(' ¦ ').map(x => x.trim()).filter(String).map(x => {
      const a = x.indexOf(':'), b = x.indexOf(':', a + 1); return { tipu: x.slice(0, a), k: x.slice(a + 1, b), msg: x.slice(b + 1) };
    }).filter(x => x.tipu && x.k);
  }

  // ───────── login ─────────
  async function login() {
    const email = $('#lEmail').value.trim(), code = $('#lCode').value.trim();
    $('#lMsg').textContent = '';
    await busy($('#lBtn'), async () => {
      try {
        const r = await window.LMSM_API.call('login', [email, code]);
        if (!r || !r.boot || ['ADMIN', 'OC'].indexOf(r.boot.role) < 0) { $('#lMsg').textContent = 'Sentru Dadus ba Admin no OC de\'it.'; return; }
        S.token = r.token; S.role = r.boot.role; S.email = r.boot.email;
        try { sessionStorage.setItem('lmsmDadus', JSON.stringify({ t: S.token, r: S.role, e: S.email })); } catch (e) { }
        await start();
      } catch (e) {
        const m = String(e.message || e);
        $('#lMsg').textContent = m.indexOf('BAD_CODE') > -1 ? 'Kódigu sala. Tentativa hela: ' + m.split(':')[1] :
          m.indexOf('LOCKED') > -1 ? 'Kódigu blokeia. Kontaktu Admin.' : m.indexOf('NOT_REGISTERED') > -1 ? 'Email la rejistu.' : m;
      }
    });
  }
  function logout() {
    if (S.token) window.LMSM_API.call('logoutSession', [S.token]).catch(() => { });
    S.token = ''; try { sessionStorage.removeItem('lmsmDadus'); } catch (e) { }
    $('#nav').hidden = true; $('#sai').hidden = true; $('#who').textContent = ''; show('login');
  }
  async function start() {
    $('#nav').hidden = false; $('#sai').hidden = false;
    $('#who').textContent = S.email + ' · ' + (isAdmin() ? 'Admin' : 'OC (haree de\'it)');
    $$('[data-admin]').forEach(b => { b.hidden = !isAdmin(); });
    const sk = await api('dadusSkema'); S.skema = sk.skema; S.lixuLoron = sk.lixuLoron;
    $('#kCol').innerHTML = Object.keys(S.skema).map(k => '<option value="' + esc(k) + '">' + esc(S.skema[k].label) + '</option>').join('');
    show('dash'); await loadDash();
  }
  function show(v) {
    $$('main > section').forEach(s => { s.hidden = s.id !== 'v-' + v; });
    $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    if (v === 'dadus' && S.skema) loadDadus();
    if (v === 'lixu') loadLixu();
    if ((v === 'rel' || v === 'info') && !S.dash) loadDash();
    if (window.LMSM_D && window.LMSM_D.onShow) window.LMSM_D.onShow(v);
  }

  // ───────── dashboard ─────────
  async function loadDash(tinan) {
    const d = await api('dadusDashboard', tinan ? { tinan } : {}); S.dash = d;
    d.istoria.forEach(r => { if (!r.tema) r.tema = TEMA_UNESCO[r.tinan] || ''; });
    ['#dTinan', '#rTinan', '#iTinan', '#jTinan'].forEach(s => { if ($(s)) fillYears($(s), d.tinanHotu, false); });
    fillYears($('#kTinan'), d.tinanHotu, true);
    if (d.tinan) $('#dTinan').value = d.tinan;
    const tot = d.istoria.reduce((a, r) => ({ p: a.p + r.projetu, a: a.a + r.partisipante }), { p: 0, a: 0 });
    const kpi = [['Edisaun LMSM', d.istoria.length], ['Projetu (hotu)', tot.p], ['Partisipante (hotu)', tot.a], ['Suksesu internasionál', d.suksesu.length],
      ['Projetu ' + (d.tinan || ''), d.detallu.projetu], ['Partisipante ' + (d.tinan || ''), d.detallu.partisipante]];
    if (d.avaliasaun) kpi.push(['Tópiku avalia ona', d.avaliasaun.avalia + ' / ' + d.avaliasaun.topiku], ['Tópiku PASA', d.avaliasaun.pasa]);
    const nv = d.verifika ? (d.verifika.Projetu || 0) + (d.verifika.Partisipante || 0) : 0;
    $('#dKpi').innerHTML = kpi.map(k => '<div class="kpi"><b>' + esc(typeof k[1] === 'number' ? fmt(k[1]) : k[1]) + '</b><span>' + esc(k[0]) + '</span></div>').join('') +
      (nv ? '<div class="kpi warn" id="kpiVer" title="Klik atu prienxe"><b>⚠ ' + fmt(nv) + '</b><span>Grava atu prienxe / konfirma (Projetu ' + fmt(d.verifika.Projetu || 0) + ' · Partisipante ' + fmt(d.verifika.Partisipante || 0) + ')</span></div>' : '');
    const kv = $('#kpiVer'); if (kv) kv.onclick = () => { $('#kCol').value = d.verifika.Projetu ? 'Projetu' : 'Partisipante'; $('#kTinan').value = ''; $('#kVer').checked = true; show('dadus'); };
    chart('cIst', 'bar', d.istoria.map(r => r.tinan), [{ label: 'Projetu', data: d.istoria.map(r => r.projetu) }, { label: 'Partisipante', data: d.istoria.map(r => r.partisipante) }]);
    pie('cRez', d.detallu.rezultadu); bars('cDix', d.detallu.dixiplina); pie('cKat', d.detallu.kategoria); pie('cSex', d.detallu.seksu); bars('cMun', d.detallu.munisipiu);
    $('#dIst').innerHTML = table(['Tinan', 'Fatin', 'Munisípiu', 'Tema', 'Projetu', 'PASA', 'Partisipante', 'Eskola', 'Suksesu int.'],
      d.istoria.slice().reverse().map(r => [r.tinan, r.fatin, r.munisipiu, r.tema, r.projetu, r.pasa, r.partisipante, r.eskola, r.suksesu]));
  }
  // Label númeru iha gráfiku: valór iha bar nia rohan; valór + % iha doughnut nia pedasu.
  const LABEL = {
    id: 'lmsmLabel',
    afterDatasetsDraw(c) {
      const x = c.ctx, tipu = c.config.type, horiz = c.options.indexAxis === 'y';
      x.save(); x.font = '600 11px system-ui, sans-serif'; x.textBaseline = 'middle';
      c.data.datasets.forEach((ds, di) => {
        const meta = c.getDatasetMeta(di); if (meta.hidden) return;
        const tot = ds.data.reduce((a, b) => a + (Number(b) || 0), 0);
        meta.data.forEach((el, i) => {
          const v = Number(ds.data[i]) || 0; if (!v) return;
          if (tipu === 'doughnut' || tipu === 'pie') {
            const pct = tot ? v / tot * 100 : 0; if (pct < 4) return;
            const p = el.tooltipPosition(); x.fillStyle = '#fff'; x.textAlign = 'center';
            x.fillText(fmt(v), p.x, p.y - 7); x.fillText(pct.toFixed(pct < 10 ? 1 : 0) + '%', p.x, p.y + 7);
          } else {
            x.fillStyle = '#1d2b28';
            if (horiz) { x.textAlign = 'left'; x.fillText(fmt(v), el.x + 4, el.y); }
            else { x.textAlign = 'center'; x.fillText(fmt(v), el.x, el.y - 8); }
          }
        });
      });
      x.restore();
    }
  };
  function chart(id, type, labels, sets, opt) {
    if (S.charts[id]) S.charts[id].destroy();
    const horiz = opt && opt.indexAxis === 'y';
    S.charts[id] = new Chart(document.getElementById(id), { type, plugins: [LABEL], data: { labels, datasets: sets.map((s, i) => Object.assign({ backgroundColor: type === 'bar' && sets.length > 1 ? PALETTE[i] : PALETTE, borderWidth: 0 }, s)) },
      options: Object.assign({ responsive: true, layout: { padding: type === 'bar' ? (horiz ? { right: 34 } : { top: 18 }) : 4 },
        plugins: { legend: { display: sets.length > 1 || type !== 'bar' } } }, opt || {}) });
  }
  const sorted = o => Object.entries(o || {}).sort((a, b) => b[1] - a[1]);
  function pie(id, o) { const e = sorted(o); chart(id, 'doughnut', e.map(x => x[0]), [{ data: e.map(x => x[1]) }]); }
  function bars(id, o) { const e = sorted(o).slice(0, 15); chart(id, 'bar', e.map(x => x[0]), [{ label: 'Totál', data: e.map(x => x[1]) }], { indexAxis: 'y' }); }
  function table(head, rows) {
    return '<table><thead><tr>' + head.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
      (rows.length ? rows.map(r => '<tr>' + r.map(c => '<td' + (typeof c === 'number' ? ' class="num"' : '') + '>' + esc(c) + '</td>').join('') + '</tr>').join('') : '<tr><td colspan="' + head.length + '" class="muted">Seidauk iha dadus.</td></tr>') + '</tbody></table>';
  }

  // ───────── dadus ─────────
  async function loadDadus() {
    S.col = $('#kCol').value || S.col;
    const r = await api('dadusLista', S.col, $('#kTinan').value ? { tinan: $('#kTinan').value } : {});
    S.rows = r.rows;
    if (S.col === 'Edisaun') S.rows.forEach(x => { if (!x.tema) x.tema = TEMA_UNESCO[x.tinan] || ''; });
    renderDadus();
  }
  function renderDadus() {
    const sk = S.skema[S.col], q = $('#kBusk').value.trim().toLowerCase();
    const soVer = $('#kVer').checked, nVer = S.rows.filter(r => ver(r).length).length;
    $('#kVerN').textContent = nVer ? '(' + nVer + ')' : ''; $('#kVerBox').hidden = !sk.fields.some(f => f.t === 'check');
    const rows = S.rows.filter(r => (!q || sk.fields.some(f => String(r[f.k] || '').toLowerCase().indexOf(q) > -1)) && (!soVer || ver(r).length));
    const cols = sk.fields.filter(f => f.t !== 'textarea' && f.t !== 'check');
    $('#kInfo').textContent = rows.length + ' grava · ' + sk.label + (isAdmin() ? ' · klik liña atu haree / hadia' : '') + (nVer ? ' · ⚠ ' + nVer + ' atu prienxe / konfirma' : '');
    $('#kTbl').innerHTML = '<table><thead><tr>' + (isAdmin() ? '<th><input type="checkbox" id="kAll"></th>' : '') + cols.map(f => '<th>' + esc(f.l) + '</th>').join('') + '<th>Atualiza</th></tr></thead><tbody>' +
      (rows.length ? rows.map(r => { const v = ver(r), cls = k => { const x = v.find(i => i.k === k); return x ? (x.tipu === 'prienxe' ? ' need' : ' chk') : ''; };
        return '<tr data-id="' + esc(r.id) + '"' + (v.length ? ' class="hasver" title="' + esc(v.map(i => '⚠ ' + i.msg).join('\n')) + '"' : '') + '>' + (isAdmin() ? '<td><input type="checkbox" class="kSel" value="' + esc(r.id) + '"></td>' : '') +
        cols.map(f => '<td class="' + (f.t === 'num' ? 'num' : '') + cls(f.k) + '">' + (f.t === 'url' && safeUrl(r[f.k]) ? '<a href="' + esc(safeUrl(r[f.k])) + '" target="_blank" rel="noopener">Loke</a>' : esc(r[f.k])) + '</td>').join('') +
        '<td class="muted">' + esc(r._atualiza) + '</td></tr>'; }).join('') : '<tr><td colspan="99" class="muted">Seidauk iha dadus. Klik "＋ Aumenta" ka "⬆ Importa CSV".</td></tr>') + '</tbody></table>';
    const all = $('#kAll'); if (all) all.onchange = () => $$('.kSel').forEach(c => { c.checked = all.checked; });
    $$('#kTbl tbody tr[data-id]').forEach(tr => tr.addEventListener('click', ev => { if (ev.target.closest('input,a')) return; if (isAdmin()) openForm(S.rows.find(r => r.id === tr.dataset.id)); }));
  }
  function openForm(rec) {
    const sk = S.skema[S.col], r = rec || { tinan: $('#kTinan').value || new Date().getFullYear() };
    $('#fTitle').textContent = (rec ? 'Hadia – ' : 'Aumenta – ') + sk.label;
    const v = ver(rec), need = k => v.some(i => i.k === k && i.tipu === 'prienxe');
    $('#fVer').hidden = !v.length;
    $('#fVer').innerHTML = v.length ? '<b>⚠ Informasaun atu prienxe / konfirma</b><ul>' + v.map(i => '<li>' +
      (i.tipu === 'konfirma' ? '<label class="ck"><input type="checkbox" class="fKonf" value="' + esc(i.k) + '"> ✔ Konfirma ona – ' : '<span class="tag">Prienxe</span> ') +
      esc(i.msg) + (i.tipu === 'konfirma' ? '</label>' : '') + '</li>').join('') + '</ul>' : '';
    $('#fFields').innerHTML = sk.fields.filter(f => f.t !== 'check').map(f => {
      const v = r[f.k] == null ? '' : r[f.k], lab = '<span class="' + (f.req ? 'req' : '') + '">' + esc(f.l) + (need(f.k) ? ' ⚠' : '') + '</span>';
      const L = need(f.k) ? '<label class="need">' : '<label>';
      if (f.t === 'select') return L + lab + '<select name="' + esc(f.k) + '"' + (f.req ? ' required' : '') + '><option value=""></option>' + f.o.map(o => '<option' + (String(v) === o ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select></label>';
      if (f.t === 'textarea') return '<label class="wide' + (need(f.k) ? ' need' : '') + '">' + lab + '<textarea name="' + esc(f.k) + '">' + esc(v) + '</textarea></label>';
      return L + lab + '<input name="' + esc(f.k) + '" type="' + (f.t === 'num' ? 'number' : f.t === 'url' ? 'url' : 'text') + '" value="' + esc(v) + '"' + (f.req ? ' required' : '') + (f.t === 'num' ? ' step="any"' : '') + '></label>';
    }).join('');
    const form = $('#fForm');
    if (S.col === 'Edisaun') {   // prienxe tema automátiku tuirmai tinan (bele hadia)
      const iT = form.querySelector('[name="tinan"]'), iM = form.querySelector('[name="tema"]');
      if (iT && iM) {
        const auto = () => { const t = TEMA_UNESCO[parseInt(iT.value, 10)]; if (t && (!iM.value || Object.values(TEMA_UNESCO).indexOf(iM.value) > -1)) iM.value = t; };
        iM.placeholder = 'Tema UNESCO – Loron Mundiál Siénsia'; iT.addEventListener('input', auto); auto();
      }
    }
    const prev = () => {
      const o = formData();
      $('#fPrev').innerHTML = '<dl>' + sk.fields.filter(f => f.t !== 'check' && o[f.k] !== undefined && o[f.k] !== '').map(f => '<dt>' + esc(f.l) + '</dt><dd>' + esc(o[f.k]) + '</dd>').join('') + '</dl>' +
        (rec ? '<p class="muted">Versaun tuan sei tama Lixu (loron ' + S.lixuLoron + ') bainhira Ita rai.' + (S.col === 'Projetu' ? ' Partisipante sira husi projetu ne\'e no totál iha Edisaun sei atualiza automátiku.' : (S.col === 'Partisipante' ? ' Totál iha Edisaun sei atualiza automátiku.' : '')) + '</p>' : '');
    };
    form.oninput = prev; prev();
    form.dataset.id = rec ? rec.id : '';
    $('#fNext').hidden = !(rec && v.length);
    $('#dlgForm').showModal();
  }
  function formData() { const o = {}; new FormData($('#fForm')).forEach((v, k) => { o[k] = String(v).trim(); }); return o; }
  async function saveForm(ev, next) {
    if (ev) ev.preventDefault();
    if (!$('#fForm').reportValidity()) return;
    const o = formData(); if ($('#fForm').dataset.id) o.id = $('#fForm').dataset.id;
    o._konfirma = $$('.fKonf:checked').map(c => c.value);
    const curId = o.id;
    await busy(next ? $('#fNext') : $('#fSave'), async () => {
      const r = await api('dadusRai', S.col, o);
      $('#dlgForm').close();
      toast((r.atualiza ? 'Hadia ona. Versaun tuan iha Lixu.' : 'Rai ona.') + (r.liga ? ' Partisipante ' + r.liga + ' atualiza automátiku.' : '') +
        (S.col === 'Projetu' || S.col === 'Partisipante' ? ' Totál Edisaun atualiza ona.' : '') + (r.verifika ? ' ⚠ Sei iha buat atu prienxe.' : ''));
      const order = S.rows.filter(x => ver(x).length).map(x => x.id), at = order.indexOf(curId);
      await loadDadus(); S.dash = null;
      if (next) {
        const pend = S.rows.filter(x => ver(x).length);
        const nx = pend.find(x => order.indexOf(x.id) > at && x.id !== curId) || pend.find(x => x.id !== curId);
        if (nx) openForm(nx); else toast('✔ Hotu ona – laiha tan grava atu prienxe iha lista ne\'e.');
      }
    });
  }
  async function delSel() {
    const ids = $$('.kSel:checked').map(c => c.value); if (!ids.length) return toast('Hili liña uluk.', true);
    if (!confirm('Hamoos grava ' + ids.length + '? Sira tama Lixu no bele restaura iha loron ' + S.lixuLoron + '.')) return;
    await busy($('#kDel'), async () => { const r = await api('dadusHamoos', S.col, ids); toast(r.hamoos + ' tama Lixu.'); await loadDadus(); S.dash = null; });
  }
  function csvOf(col, rows) {
    const f = S.skema[col].fields.map(x => x.k);
    return Papa.unparse({ fields: f, data: rows.map(r => f.map(k => { const v = r[k] == null ? '' : String(r[k]); return /^[=+\-@]/.test(v) ? "'" + v : v; })) });
  }
  function expCsv() { download('LMSM_' + S.col + ($('#kTinan').value ? '_' + $('#kTinan').value : '') + '.csv', '﻿' + csvOf(S.col, S.rows), 'text/csv'); }
  async function toDrive() {
    await busy($('#kDrive'), async () => {
      const priv = confirm('Partilla ho Komisaun Organizadora (OC)?\nOK = Admin + OC · Kansela = Ita de\'it (privadu)') ? 'Komisaun' : 'Privadu';
      const r = await api('dadusRaiDrive', { nome: 'LMSM ' + S.skema[S.col].label + ($('#kTinan').value ? ' ' + $('#kTinan').value : ' (hotu)'), tipu: 'csv', konteudu: csvOf(S.col, S.rows), privasidade: priv });
      toast('Rai ona iha Drive: ' + r.nome); window.open(r.url, '_blank', 'noopener');
    });
  }
  let IMP = [];
  function openImp() { IMP = []; $('#impFile').value = ''; $('#impPrev').innerHTML = ''; $('#impTinan').value = $('#kTinan').value || ''; $('#dlgImp').showModal(); }
  function readImp() {
    const f = $('#impFile').files[0]; if (!f) return;
    Papa.parse(f, { header: true, skipEmptyLines: true, complete: res => {
      const keys = S.skema[S.col].fields.map(x => x.k), byLabel = {}; S.skema[S.col].fields.forEach(x => { byLabel[x.l.toLowerCase()] = x.k; });
      IMP = res.data.map(r => { const o = {}; Object.keys(r).forEach(h => { const k = keys.indexOf(h.trim()) > -1 ? h.trim() : byLabel[h.trim().toLowerCase()]; if (k) o[k] = String(r[h]).replace(/^'/, ''); }); return o; });
      $('#impPrev').innerHTML = '<p class="muted">' + IMP.length + ' liña · preview 10 dahuluk</p>' + table(keys, IMP.slice(0, 10).map(o => keys.map(k => o[k] || '')));
    } });
  }
  async function doImp(ev) {
    ev.preventDefault();
    if (!IMP.length) return toast('Hili file CSV uluk.', true);
    const modu = $('#impModu').value, tinan = $('#impTinan').value;
    if (modu === 'troka' && !confirm('Dadus tuan ' + (tinan ? 'tinan ' + tinan : 'HOTU') + ' iha "' + S.skema[S.col].label + '" sei tama Lixu no troka ho liña ' + IMP.length + '. Kontinua?')) return;
    await busy($('#impGo'), async () => {
      const r = await api('dadusImporta', S.col, IMP, modu, tinan || '');
      $('#dlgImp').close(); toast('Rai ' + r.rai + ' · ba Lixu ' + r.baLixu + (r.duplikadu ? ' · duplikadu ' + r.duplikadu : '')); await loadDadus(); S.dash = null;
    });
  }
  function tplCsv(ev) { ev.preventDefault(); download('Template_' + S.col + '.csv', '﻿' + Papa.unparse({ fields: S.skema[S.col].fields.map(x => x.k), data: [] }), 'text/csv'); }

  // ───────── lixu ─────────
  async function loadLixu() {
    if (!isAdmin()) return;
    const L = await api('dadusLixu');
    $('#xInfo').textContent = L.length + ' item · hamoos permanente automátiku depois loron ' + S.lixuLoron;
    $('#xTbl').innerHTML = '<table><thead><tr><th><input type="checkbox" id="xAll"></th><th>Kolesaun</th><th>Dadus</th><th>Razaun</th><th>Husi</th><th>Data</th><th>Loron hela</th></tr></thead><tbody>' +
      (L.length ? L.map(x => {
        const d = x.dadus || {}, sum = ['tinan', 'naran', 'titulu', 'fatin', 'kompetisaun', 'kategoria', 'eskola'].filter(k => d[k]).map(k => d[k]).join(' · ');
        return '<tr><td><input type="checkbox" class="xSel" value="' + esc(x.lid) + '"></td><td>' + esc((S.skema[x.col] || {}).label || x.col) + '</td><td>' + esc(sum) + '</td><td>' + esc(x.razaun) + '</td><td>' + esc(x.husi) + '</td><td>' + esc(x.data) +
          '</td><td><span class="tag ' + (x.loronHela <= 2 ? 'bad' : x.loronHela <= 5 ? 'warn' : '') + '">' + esc(x.loronHela) + '</span></td></tr>';
      }).join('') : '<tr><td colspan="7" class="muted">Lixu mamuk.</td></tr>') + '</tbody></table>';
    const a = $('#xAll'); if (a) a.onchange = () => $$('.xSel').forEach(c => { c.checked = a.checked; });
  }
  async function lixuAct(kind, btn) {
    const ids = $$('.xSel:checked').map(c => c.value); if (!ids.length) return toast('Hili item uluk.', true);
    if (kind === 'del' && !confirm('Hamoos PERMANENTE item ' + ids.length + '? La bele restaura tan.')) return;
    await busy(btn, async () => { const r = await api(kind === 'del' ? 'dadusHamoosPermanente' : 'dadusRestaura', ids);
      toast(kind === 'del' ? r.hamoos + ' hamoos permanente.' : r.restaura + ' restaura ona.'); await loadLixu(); S.dash = null; });
  }

  // ───────── relatóriu ─────────
  async function geraRel() {
    const t = $('#rTinan').value; if (!S.dash || String(S.dash.tinan) !== String(t)) await loadDash(t);
    const d = S.dash, ist = d.istoria.find(r => String(r.tinan) === String(d.tinan)) || {}, dt = d.detallu;
    const list = o => sorted(o).map(e => [e[0], e[1]]);
    $('#rDoc').innerHTML = '<div class="wm"><h1>RELATÓRIU LMSM ' + esc(d.tinan || '') + '</h1>' +
      '<div class="sub">Komemorasaun Loron Mundiál Siénsia no Matemátika · Komisaun Nasionál Timor-Leste ba UNESCO – Divizaun Siénsia (SESIM)<br>' + esc([ist.fatin, ist.munisipiu].filter(Boolean).join(', ')) + (ist.tema ? ' · Tema: ' + esc(ist.tema) : '') + '</div>' +
      '<h2>1. Rezumu</h2><table><tr><th>Projetu</th><th>Projetu PASA</th><th>Partisipante</th><th>Eskola</th><th>Suksesu internasionál</th></tr><tr><td>' +
      [ist.projetu, ist.pasa, ist.partisipante, ist.eskola, ist.suksesu].map(v => esc(fmt(v))).join('</td><td>') + '</td></tr></table>' +
      (d.avaliasaun ? '<p>Avaliasaun júri: tópiku ' + esc(d.avaliasaun.avalia) + ' husi ' + esc(d.avaliasaun.topiku) + ' avalia ona; ' + esc(d.avaliasaun.pasa) + ' PASA.</p>' : '') +
      '<h2>2. Projetu</h2>' + table(['Rezultadu', 'Totál'], list(dt.rezultadu)) + table(['Dixiplina', 'Totál'], list(dt.dixiplina)) + table(['Nivel', 'Totál'], list(dt.nivel)) +
      '<h2>3. Partisipante</h2>' + table(['Kategoria', 'Totál'], list(dt.kategoria)) + table(['Kanorin – seksu', 'Totál'], list(dt.seksu)) + table(['Munisípiu (projetu)', 'Totál'], list(dt.munisipiu)) +
      '<h2>4. Suksesu internasionál</h2>' + table(['Tinan', 'Kompetisaun', 'Fatin', 'Partisipante', 'Prémiu'], d.suksesu.map(s => [s.tinan, s.kompetisaun, s.fatin, s.partisipante, s.premiu])) +
      '<h2>5. Istória LMSM</h2>' + table(['Tinan', 'Fatin', 'Munisípiu', 'Projetu', 'Partisipante'], d.istoria.map(r => [r.tinan, r.fatin, r.munisipiu, r.projetu, r.partisipante])) +
      '<p class="muted" style="margin-top:24px;font-size:9pt">Gera automátiku husi Sentru Dadus LMSM · ' + esc(d.atualiza) + '</p></div>';
  }
  async function relDrive() {
    if (!$('#rDoc').innerHTML.trim()) await geraRel();
    await busy($('#rDrive'), async () => {
      const css = '<style>body{font:11pt/1.5 "Times New Roman",serif;color:#111}h1{font-size:17pt;text-align:center;color:#0b5d55;margin:0}.sub{text-align:center;color:#555;margin-bottom:14px}h2{font-size:12.5pt;color:#0b5d55;border-bottom:2px solid #0b5d55}table{border-collapse:collapse;width:100%;margin:6px 0 10px;font-size:10pt}th,td{border:1px solid #999;padding:4px 6px;text-align:left}th{background:#e3f1ee}</style>';
      const r = await api('dadusRaiDrive', { nome: 'Relatoriu LMSM ' + $('#rTinan').value, tipu: 'pdf', konteudu: '<html><head><meta charset="utf-8">' + css + '</head><body>' + $('#rDoc').innerHTML + '</body></html>', privasidade: 'Komisaun' });
      toast('PDF rai ona (Admin + OC de\'it).'); window.open(r.url, '_blank', 'noopener');
    });
  }

  // ───────── infografiku ─────────
  async function geraInfo() {
    const t = $('#iTinan').value; if (!S.dash || String(S.dash.tinan) !== String(t)) await loadDash(t);
    const d = S.dash, ist = d.istoria.find(r => String(r.tinan) === String(d.tinan)) || {}, dt = d.detallu, el = $('#iCanvas');
    el.className = 'info ' + $('#iFmt').value;
    const hb = (o, n) => { const e = sorted(o).slice(0, n || 6), mx = Math.max(1, ...e.map(x => x[1]));
      return e.map(x => '<div class="hbar"><span>' + esc(x[0]) + '</span><i style="width:' + Math.round(100 * x[1] / mx) + '%"></i><b>' + esc(x[1]) + '</b></div>').join('') || '<p class="muted">Seidauk iha dadus.</p>'; };
    const fem = dt.seksu.Feto || 0, mas = dt.seksu.Mane || 0;
    el.innerHTML = '<div class="hd"><h1>LMSM ' + esc(d.tinan || '') + ' – Iha Númeru</h1><p>' + esc([ist.fatin, ist.munisipiu].filter(Boolean).join(' · ')) + (ist.tema ? ' · ' + esc(ist.tema) : '') + '</p></div>' +
      '<div class="big"><div><b>' + esc(fmt(ist.projetu)) + '</b><span>Projetu</span></div><div><b>' + esc(fmt(ist.pasa)) + '</b><span>Projetu PASA</span></div><div><b>' + esc(fmt(ist.partisipante)) + '</b><span>Partisipante</span></div><div><b>' + esc(fmt(ist.eskola)) + '</b><span>Eskola</span></div></div>' +
      '<div class="row"><div class="panel"><h3>Dixiplina</h3>' + hb(dt.dixiplina) + '</div><div class="panel"><h3>Partisipante</h3>' + hb(dt.kategoria) +
      (fem + mas ? '<p style="margin:8px 0 0;font-size:13px">Kanorin: <b>' + esc(fem) + '</b> feto · <b>' + esc(mas) + '</b> mane</p>' : '') + '</div></div>' +
      '<div class="row"><div class="panel"><h3>Munisípiu</h3>' + hb(dt.munisipiu, 7) + '</div><div class="panel"><h3>Suksesu internasionál</h3>' +
      (d.suksesu.length ? d.suksesu.slice(0, 6).map(s => '<div style="font-size:13px;margin:4px 0">🏅 <b>' + esc(s.kompetisaun) + '</b> ' + esc(s.tinan) + (s.premiu ? ' – ' + esc(s.premiu) : '') + '</div>').join('') : '<p class="muted">Seidauk iha dadus.</p>') + '</div></div>' +
      '<div class="panel"><h3>Dalan LMSM</h3><div class="tl">' + d.istoria.map(r => '<div><b>' + esc(r.tinan) + '</b>' + esc(r.munisipiu || r.fatin || '') + '</div>').join('') + '</div></div>' +
      '<div class="ft"><span>KNTLU · Divizaun Siénsia (SESIM)</span><span>SESIM — Kaer rasik, Koko rasik mak foin hatene!</span></div>';
  }
  async function infoPng() {
    if (!$('#iCanvas').innerHTML.trim()) await geraInfo();
    await busy($('#iPng'), async () => { const c = await html2canvas($('#iCanvas'), { scale: 2, backgroundColor: null });
      const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'Infografiku_LMSM_' + $('#iTinan').value + '.png'; a.click(); });
  }

  // ───────── seguransa Drive ─────────
  let SEG = [];
  async function segCek() {
    await busy($('#sCek'), async () => {
      toast('Buka… (bele to\'o minutu 4)');
      const r = await api('dadusSeguransaDrive', {}); SEG = r.loke;
      $('#sTbl').innerHTML = '<p class="muted">Haree ' + esc(r.haree) + ' item' + (r.kompletu ? '' : ' (seidauk kompletu – klik fali atu kontinua)') + ' · loke ba públiku: <b>' + esc(SEG.length) + '</b></p>' +
        '<table><thead><tr><th><input type="checkbox" id="sAll"></th><th>Tipu</th><th>Naran</th><th></th></tr></thead><tbody>' +
        SEG.map(x => '<tr><td><input type="checkbox" class="sSel" value="' + esc(x.id) + '"></td><td>' + esc(x.tipu) + '</td><td>' + esc(x.nome) + '</td><td><a href="' + esc(safeUrl(x.url)) + '" target="_blank" rel="noopener">Loke</a></td></tr>').join('') + '</tbody></table>';
      const a = $('#sAll'); if (a) a.onchange = () => $$('.sSel').forEach(c => { c.checked = a.checked; });
    });
  }
  async function segTaka() {
    const sel = $$('.sSel:checked').map(c => c.value); if (!sel.length) return toast('Hili file ne\'ebé atu taka.', true);
    if (!confirm('Taka (privadu) item ' + sel.length + '? Ema ho link sei la bele loke tan.')) return;
    await busy($('#sTaka'), async () => { const keep = SEG.map(x => x.id).filter(id => sel.indexOf(id) < 0);
      const r = await api('dadusSeguransaDrive', { hadia: true, rai: keep }); toast(r.taka + ' taka ona.'); await segCek(); });
  }

  // ───────── eventu ─────────
  $('#lBtn').onclick = login; $('#lCode').onkeydown = e => { if (e.key === 'Enter') login(); };
  $('#sai').onclick = logout;
  $$('#nav button').forEach(b => { b.onclick = () => show(b.dataset.v); });
  $('#dTinan').onchange = () => busy(null, () => loadDash($('#dTinan').value)); $('#dReload').onclick = e => busy(e.target, () => loadDash($('#dTinan').value));
  $('#kCol').onchange = () => busy(null, loadDadus); $('#kTinan').onchange = () => busy(null, loadDadus); $('#kBusk').oninput = renderDadus;
  $('#kFoun').onclick = () => openForm(null); $('#fNext').onclick = e => { e.preventDefault(); saveForm(null, true); };
  $('#kVer').onchange = renderDadus; $('#fForm').onsubmit = saveForm; $('#fForm').querySelector('[value=cancel]').onclick = () => $('#dlgForm').close();
  $('#kDel').onclick = delSel; $('#kExp').onclick = expCsv; $('#kDrive').onclick = toDrive;
  $('#kImp').onclick = openImp; $('#impFile').onchange = readImp; $('#impGo').onclick = doImp; $('#impTpl').onclick = tplCsv;
  $('#xRest').onclick = e => lixuAct('rest', e.target); $('#xDel').onclick = e => lixuAct('del', e.target);
  $('#rGera').onclick = e => busy(e.target, geraRel); $('#rPrint').onclick = async () => { if (!$('#rDoc').innerHTML.trim()) await geraRel(); window.print(); }; $('#rDrive').onclick = relDrive;
  $('#iGera').onclick = e => busy(e.target, geraInfo); $('#iPng').onclick = infoPng;
  $('#sCek').onclick = segCek; $('#sTaka').onclick = segTaka;

  // ba módulu Galeria / Jera Automátiku (js/dadus-media.js)
  window.LMSM_D = { S, api, busy, toast, esc, fmt, show, loadDash, geraRel, geraInfo, infoPng, download, sorted, isAdmin, TEMA_UNESCO, PALETTE, fillYears };

  // sesaun anterior (tab ne'e de'it)
  try { const p = JSON.parse(sessionStorage.getItem('lmsmDadus') || 'null'); if (p && p.t) { S.token = p.t; S.role = p.r; S.email = p.e; start().catch(() => logout()); } } catch (e) { }
})();
