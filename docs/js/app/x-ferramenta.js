/* Moved out of index.html (inline <script>) so it can load with defer, in the same order. */
/* ═════════ LMSM 2026 – Tambahan: ferramenta interativa ═════════
   • Kontajen ba prazu revizaun no loron LMSM 2026 (Admin / Komisaun)
   • Gráfiku interativu iha Rezultadu: klik gráfiku → filtru nivel / dixiplina
   • Download lista tópiku (Excel/CSV) tuir filtru
   • Ferramenta: download Lista Partisipante (kanorin + manorin)
   • Númeru anima (count-up) no botaun "⬆" atu sa'e lalais
   Júri nia formuláriu no botaun la muda. */
(function(){
  if (typeof S === 'undefined') return;
  const C = () => (S.boot && S.boot.cfg) || {};
  const dt = (v, def) => { const m = String(v || '').match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/); return new Date(m ? m[1] + 'T' + m[2] + ':00+09:00' : def); };
  const staff = () => S.boot && (S.boot.role === 'ADMIN' || S.boot.role === 'OC');
  const adm = () => S.boot && S.boot.role === 'ADMIN';
  const esc2 = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const days = d => Math.ceil((d - Date.now()) / 86400000);
  let chOpen = false;

  // 1. kontajen
  function countdown() {
    if (!staff() || ['oc', 'poster', 'people', 'tools', 'part'].indexOf(S.view) < 0) return;
    const tabs = document.querySelector('#app .tabs');
    if (!tabs || document.getElementById('cdBar')) return;
    const c = C(), r = days(dt(c.prazu_revizaun_data, '2026-11-30T23:59:00+09:00')), e = days(dt(c.data_eventu_hahu, '2026-12-02T06:30:00+09:00'));
    const box = document.createElement('div'); box.className = 'cdBar' + (r < 0 && e <= -4 ? ' done' : ''); box.id = 'cdBar';   // remata hotu: liña ki'ik
    box.innerHTML = `<div class="dl"><small>📝 Prazu revizaun dokumentu (${esc2(c.prazu_revizaun_testu || '30 Novembru 2026')})</small><b>${r > 0 ? 'Loron ' + r : r === 0 ? 'Ohin!' : 'Remata ona'}</b></div>` +
      `<div class="ev"><small>🎉 LMSM ${esc2(c.tinan || '2026')} · ${esc2(c.munisipiu_eventu || 'Lautém')} (${esc2(c.data_eventu_testu || '2 – 5 Dezembru 2026')})</small><b>${e > 0 ? 'Loron ' + e : e > -4 ? 'Hahú ona!' : 'Remata ona'}</b></div>`;
    tabs.after(box);
  }

  // 2. gráfiku interativu
  function charts() {
    if (!staff() || S.view !== 'oc' || typeof ocFiltered !== 'function' || document.getElementById('chBox')) return;
    const top = document.querySelector('#app .card.top'); if (!top) return;
    const F = S.boot.forms, P0 = S.boot.final[0], list = ocFiltered();
    const grp = (key, lab) => { const m = {}; list.forEach(p => { const k = p[key] || '—'; const g = m[k] || (m[k] = { k, l: lab(k), t: 0, e: 0, p: 0 }); g.t++; if (p.n) g.e++; if (p.result === P0) g.p++; }); return Object.values(m); };
    const lv = grp('level', k => (F[k] && F[k].label) || k).sort((a, b) => ({ SK3: 1, SEK: 2, UNI: 3 }[a.k] || 9) - ({ SK3: 1, SEK: 2, UNI: 3 }[b.k] || 9));
    const ds = grp('discipline', k => typeof discT === 'function' ? discT(k) : k).sort((a, b) => b.t - a.t);
    const mx = Math.max(1, ...lv.map(g => g.t), ...ds.map(g => g.t));
    const row = (g, kind, on) => `<div class="chRow ${on ? 'on' : ''}" data-ch="${kind}" data-k="${esc2(g.k)}" title="Klik atu filtra">
      <span>${esc2(g.l)}</span><div class="chTrack"><i class="e" style="width:${g.e / mx * 100}%"></i><i class="p" style="width:${g.p / mx * 100}%"></i></div>
      <span class="chNum">${g.p} / ${g.e} / ${g.t}</span></div>`;
    const d = document.createElement('details'); d.className = 'card chBox'; d.id = 'chBox'; d.open = chOpen;
    d.innerHTML = `<summary style="cursor:pointer;font-weight:700">📊 Gráfiku interativu – klik gráfiku atu filtra</summary>
      <h3>Tuir nivel ensinu</h3>${lv.map(g => row(g, 'level', OC.level === g.k)).join('')}
      <h3>Tuir dixiplina</h3>${ds.map(g => row(g, 'disc', OC.disc === g.k)).join('')}
      <div class="chLg"><span><i style="background:#c9a227"></i>Pasa</span><span><i style="background:#5aa898"></i>Avalia ona</span><span><i style="background:#e6eeeb;border:1px solid #ccc"></i>Totál</span><span class="muted">Númeru: Pasa / Avalia ona / Totál · klik fali atu hamoos filtru</span></div>`;
    top.after(d);
    d.addEventListener('toggle', () => { chOpen = d.open; });
    d.querySelectorAll('[data-ch]').forEach(el => el.onclick = () => {
      const k = el.dataset.k;
      if (el.dataset.ch === 'level') OC.level = OC.level === k ? '' : k; else OC.disc = OC.disc === k ? '' : k;
      chOpen = true; renderOC(); });
  }

  // 3. download lista tópiku (CSV ne'ebé Excel loke)
  const csv = rows => '﻿' + rows.map(r => r.map(v => { v = String(v == null ? '' : v).replace(/\r?\n/g, ' '); return /[",;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(',')).join('\r\n');
  const save = (name, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 500); };
  const noE = s => String(s || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}️]/gu, '').trim();
  function exportBtn() {
    if (!adm() || S.view !== 'oc' || document.getElementById('xCsv')) return;
    const f = document.querySelector('#app .filters'); if (!f) return;
    const b = document.createElement('button'); b.className = 'btn ghost sm'; b.id = 'xCsv'; b.style.marginTop = '12px';
    b.textContent = '⬇ Download lista tópiku (Excel / CSV) tuir filtru';
    b.onclick = () => {
      const F = S.boot.forms, list = ocFiltered();
      const rows = [['No', 'Títulu/Tópiku Atividade', 'Naran Eskola', 'Nivel Eskola', 'Dixiplina', 'Munisípiu', 'Totál avaliasaun', 'Pasa', 'La pasa', 'Rezultadu', 'Júri']]
        .concat(list.map((p, i) => [i + 1, p.title, p.school, (F[p.level] && F[p.level].label) || p.level, p.discipline, p.municipality || '', p.n, p.pasa, p.lapasa,
          noE(p.result), p.evals.map(e => e.name + ' (' + noE(e.final) + ')').join('; ')]));
      save('Lista tópiku LMSM 2026 (' + list.length + ').csv', csv(rows));
    };
    f.after(b);
  }

  // 4. Ferramenta: lista partisipante
  function partBox() {
    if (!adm() || S.view !== 'tools' || document.getElementById('partBox')) return;
    const top = document.querySelector('#app .card.top'); if (!top) return;
    const d = document.createElement('div'); d.className = 'q'; d.id = 'partBox';
    d.innerHTML = `<b>👥 Lista partisipante (kanorin + manorin)</b><p class="muted">Koluna: Munisípiu, Postu Administrativu, Nivel Eskola, Naran Eskola, Naran Kompletu, Seksu, Pozisaun (Kanorin / Manorin), Klase, Títulu, Kontaktu, Email, Rezultadu. Tab "Lista Partisipante" iha Google Sheet atualiza rasik kada minutu 15.</p>
      <button class="btn" id="partDl">⬇ Download lista partisipante (Excel / CSV)</button> <span id="partMsg" class="muted"></span>`;
    const h = top.querySelector('h1'); (h ? h.nextSibling : null) ? top.insertBefore(d, h.nextSibling) : top.appendChild(d);
    document.getElementById('partDl').onclick = async e => {
      const b = e.target, m = document.getElementById('partMsg'); b.disabled = true; m.textContent = 'Hein…';
      try {
        const r = await api('getListaPartisipante');
        const uS = new Set(r.rows.filter(x => x[6] === 'Kanorin').map(x => String(x[4]).normalize('NFD').replace(/[^\w]/g, '').toLowerCase()));
        const uT = new Set(r.rows.filter(x => x[6] === 'Manorin').map(x => String(x[4]).normalize('NFD').replace(/[^\w]/g, '').toLowerCase()));
        save('Lista Partisipante LMSM 2026.csv', csv([r.head].concat(r.rows)));
        m.textContent = 'Liña ' + r.rows.length + ' · kanorin úniku ' + uS.size + ' · manorin úniku ' + uT.size + ' (dadus to’o ' + r.asof + ')';
      } catch (err) { m.textContent = String((err && err.message) || err); }
      b.disabled = false;
    };
  }

  // 5. númeru anima
  function countUp() {
    document.querySelectorAll('#app .stat b:not([data-cu])').forEach(b => {
      const t = b.textContent.trim(), m = t.match(/^(\d+)(%?)$/);
      b.setAttribute('data-cu', '1'); if (!m) return;
      const v = Number(m[1]); b.dataset.v = v; if (v < 2 || !b.firstChild) return;
      const node = b.firstChild, t0 = performance.now(), dur = 650;
      const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); node.nodeValue = Math.round(v * e) + m[2]; if (k < 1) requestAnimationFrame(step); };
      node.nodeValue = '0' + m[2]; requestAnimationFrame(step);
    });
  }

  // 6. botaun sa'e
  const tt = document.createElement('button'); tt.className = 'toTop'; tt.title = 'Fila ba leten'; tt.textContent = '⬆';
  tt.onclick = () => scrollTo({ top: 0, behavior: 'smooth' }); document.body.appendChild(tt);
  addEventListener('scroll', () => tt.classList.toggle('show', scrollY > 600), { passive: true });

  function run() { try { countdown(); charts(); exportBtn(); partBox(); countUp(); } catch (e) { console.warn('LMSM tools', e); } }
  const app = document.getElementById('app');
  // dala ida kada frame (uluk kada mudansa ki'ik iha ekran – lista naruk iha telefone sai neineik)
  let rq = 0; const runQ = () => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; run(); }); };
  if (app) new MutationObserver(runQ).observe(app, { childList: true, subtree: true });
  run();
})();
