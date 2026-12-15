/* LMSM – testu fiksu iha lian 3. Uza: <span data-l3="Tetun|English|Português">Tetun</span>
 * Script ne'e troka testu tuir lian ne'ebé ema hili (LANG ka localStorage 'lmsm_lang'). */
(function () {
  'use strict';
  function li() {
    var l = 'tet';
    try { l = (typeof LANG !== 'undefined' && LANG) || localStorage.getItem('lmsm_lang') || 'tet'; } catch (e) { self.lmsmErr && lmsmErr(e, 'l3:7'); }
    return l === 'en' ? 1 : l === 'pt' ? 2 : 0;
  }
  function paint() {
    var i = li();
    document.querySelectorAll('[data-l3]').forEach(function (el) {
      var p = el.getAttribute('data-l3').split('|'), v = p[i] || p[0];
      if (el.textContent !== v) el.textContent = v;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
  document.addEventListener('change', function (e) { if (e.target && /lang/i.test(e.target.id || e.target.className || '')) setTimeout(paint, 50); }, true);
  setInterval(paint, 1000);
  window.LMSM_L3 = paint;
})();
