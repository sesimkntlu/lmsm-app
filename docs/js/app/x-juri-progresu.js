/* Moved out of index.html (inline <script>) so it can load with defer, in the same order. */
/* ═════════ LMSM 2026 – Tambahan: progresu júri ho tópiku espesífiku (Admin) – v2 ═════════
   Tópiku ne'ebé iha tab "Júri Espesífiku" konta ba júri ne'e de'it (ezemplu tópiku adisional ba Caetano).
   Needs zz_JuriEspesifiku.gs (getJespMap). Jury screens are not touched. */
(function(){
  if (typeof juriStats !== 'function' || typeof OC === 'undefined') return;
  let JM = {}, last = 0, busy = false;
  const jespOf = p => JM[p.id] || p.jesp || '';
  const base = juriStats;
  juriStats = function () {
    const F0 = S.boot.final;
    return base().map(x => {
      const mineE = p => p.evals.find(e => lc(e.email) === x.em);
      const mine = OC.rows.filter(p => (jespOf(p) ? jespOf(p) === x.em : x.mine.indexOf(p) > -1) || mineE(p));
      const evs = mine.map(mineE).filter(Boolean);
      return Object.assign(x, { mine, done: evs.length, total: mine.length,
        pasa: evs.filter(e => e.final === F0[0]).length, lapasa: evs.filter(e => e.final === F0[1]).length });
    });
  };
  let note = '⏳ Juri espesífiku: karrega…';
  function showNote() {
    if (S.view !== 'oc') return;
    const top = document.querySelector('#app .card.top');
    if (!top) return;
    let el = document.getElementById('jespNote');
    if (!el) { el = document.createElement('p'); el.id = 'jespNote'; el.className = 'muted'; el.style.margin = '6px 0 0'; top.querySelector('h1') && top.querySelector('h1').after(el); }
    if (el.textContent !== note) el.textContent = note;
  }
  async function refresh() {
    showNote();
    if (busy || !S.token || !S.boot || S.boot.role === 'JURI' || last) return;
    busy = true;
    try {
      const m = await api('getJespMap'), changed = JSON.stringify(m || {}) !== JSON.stringify(JM);
      JM = m || {}; last = Date.now();
      note = '👤 Tópiku ho juri espesífiku: ' + Object.keys(JM).length + ' (v20-11)';
      if (changed && S.view === 'oc' && !$('#modal').innerHTML) renderOC(true);
    } catch (e) { last = Date.now(); note = '⚠️ Juri espesífiku la karrega: ' + msgOf(e); }
    busy = false;
    showNote();
  }
  setInterval(refresh, 1500);
})();
