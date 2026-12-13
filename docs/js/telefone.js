/* LMSM – layout telefone (13-12-2026): tabela luan liu ekran → scroll horizontál iha kaixa rasik (koluna la kotu).
 * Uza iha index.html no dadus.html. La muda dadus ka asaun ruma. */
(function () {
  if (window.__lmsmTlf) return; window.__lmsmTlf = true;
  const st = document.createElement('style');
  st.textContent = '.tlfWrap{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}.tlfWrap>table{margin:0}';
  (document.head || document.documentElement).appendChild(st);
  // full = true (rezize): haree fali tabela hotu. Mudansa ekran: tabela foun ka liña muda de'it (uluk sukat tabela hotu kada mudansa → layout neineik).
  function scan(full) {
    document.querySelectorAll('table').forEach(t => {
      if (t.dataset.tlf) return;
      const n = String(t.rows.length);                                             // la sukat fali tabela ne'ebé la muda (la presiza layout)
      if (full !== true && t.dataset.tlfW === n) return;
      if (t.closest('.tlfWrap')) return;
      if (t.offsetWidth) t.dataset.tlfW = n;
      const p = t.parentElement; if (!p || !t.offsetWidth) return;
      const cs = getComputedStyle(p);
      if (/(auto|scroll)/.test(cs.overflowX)) { t.dataset.tlf = '1'; return; }   // iha ona scroll
      if (t.scrollWidth <= p.clientWidth + 2) return;                            // kabe – la presiza
      const w = document.createElement('div'); w.className = 'tlfWrap';
      p.insertBefore(w, t); w.appendChild(t); t.dataset.tlf = '1';
    });
  }
  let pend = false;
  const mo = new MutationObserver(() => { if (pend) return; pend = true; setTimeout(() => { pend = false; scan(); }, 120); });
  function start() { scan(); mo.observe(document.body, { childList: true, subtree: true }); addEventListener('resize', () => scan(true)); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
