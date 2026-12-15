/* Moved out of index.html (inline <script>) so it can load with defer, in the same order. */
/* ═════════ LMSM – Tab tuir kategoria ═════════
   Tab hotu ne'ebé iha formatu no informasaun hanesan tama iha kategoria ida:
   📊 Avaliasaun (Rezultadu, Poster) · 👥 Partisipante (Partisipante, Field Visit, Prezensa) · 📄 Dokumentu (Karta, Sertifikadu & ID, Sertifikadu & ID OC)
   📑 Relatóriu (Relatóriu, Relatóriu Auto) · 🎬 Media · ⚙️ Admin (Utilizadór, Asesu, Ferramenta).
   Butaun tab orijinál la muda (funsaun hanesan) – ida-ne'e hatudu de'it tab husi kategoria ne'ebé hili. Paste right BEFORE </body>. */
(function () {
  if (typeof S === 'undefined') return;
  const CATS = [
    { k: 'aval', i: '📊', l: 'Avaliasaun', sel: ['[data-at="res"]', '[data-at="poster"]'] },
    { k: 'part', i: '👥', l: 'Partisipante & Atividade', sel: ['[data-pt]', '[data-fv]', '[data-pz]'] },
    { k: 'doc', i: '📄', l: 'Dokumentu', sel: ['[data-dh]', '[data-ka]', '[data-se]', '[data-sko]', '[data-rev]'] },
    { k: 'rel', i: '📑', l: 'Relatóriu', sel: ['[data-rf]', '[data-ra]'] },
    { k: 'med', i: '🎬', l: 'Media', sel: ['[data-md]'] },
    { k: 'adm', i: '⚙️', l: 'Admin & Sistema', sel: ['[data-at="people"]', '[data-ak]', '[data-at="tools"]'] }];
  const TG = { cur: null };
  const catOf = b => { for (const c of CATS) if (c.sel.some(s => b.matches(s))) return c; return null; };
  function apply() {
    document.querySelectorAll('#app .tabs').forEach(t => {
      if (!t.querySelector('[data-at]')) return;
      const btns = Array.from(t.children).filter(b => b.tagName === 'BUTTON');
      if (btns.length < 5) return;                       // júri / tab ki'ik: la presiza grupu
      t.classList.add('tgOn');
      const act = btns.find(b => !b.classList.contains('ghost') && catOf(b));
      if (act) TG.cur = catOf(act).k;
      const have = CATS.filter(c => btns.some(b => catOf(b) === c));
      if (!have.some(c => c.k === TG.cur)) TG.cur = have.length ? have[0].k : null;
      // orden butaun tuir kategoria (CSS order) + subar ida-ne'ebé la'ós kategoria ativu
      btns.forEach(b => { const c = catOf(b), ix = c ? CATS.indexOf(c) : 99, ib = c ? c.sel.findIndex(s => b.matches(s)) : 0;
        b.style.order = String(10 + ix * 10 + ib); b.classList.toggle('tgHide', !!c && c.k !== TG.cur); });
      const f = t.querySelector('.tfFind'); if (f) { f.style.order = '1'; if (!f.dataset.tg) { f.dataset.tg = '1'; f.addEventListener('input', () => t.classList.toggle('tgAll', !!f.value.trim())); } }
      let lb = t.querySelector('.tgLbl'); if (!lb) { lb = document.createElement('span'); lb.className = 'tgLbl'; t.insertBefore(lb, t.firstChild); }
      const cc = CATS.find(c => c.k === TG.cur); lb.style.order = '5'; lb.textContent = cc ? cc.l : '';
      let bar = t.previousElementSibling;
      if (!bar || !bar.classList.contains('tgBar')) { bar = document.createElement('div'); bar.className = 'tgBar'; t.parentNode.insertBefore(bar, t); }
      const html = have.map(c => `<button type="button" data-tg="${c.k}" class="${c.k === TG.cur ? 'on' : ''}">${c.i} ${c.l}${c.sel.length > 1 ? `<i>${btns.filter(b => catOf(b) === c).length}</i>` : ''}</button>`).join('');
      if (bar.dataset.h !== html) {
        bar.dataset.h = html; bar.innerHTML = html;
        bar.querySelectorAll('[data-tg]').forEach(x => x.onclick = () => {
          const c = CATS.find(z => z.k === x.dataset.tg), cur = btns.find(b => !b.classList.contains('ghost'));
          TG.cur = c.k;
          if (cur && catOf(cur) === c) { apply(); return; }
          const first = c.sel.map(s => t.querySelector(s)).find(Boolean);
          if (first) first.click(); else apply();
        });
      }
    });
  }
  let q = 0;
  const run = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; try { apply(); } catch (e) { console.warn('LMSM tab grupu', e); } }); };
  const app = document.getElementById('app');
  if (app) new MutationObserver(run).observe(app, { childList: true, subtree: true });
  run();
})();
