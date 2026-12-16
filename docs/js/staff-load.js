/* LMSM – kódigu ba Admin no Komisaun Organizadora (KO) de'it: karrega bainhira ema ho papél ADMIN ka OC tama.
 * Júri no públiku la download (Studio, AI, Pájina públiku, Notísia). Orden hanesan uluk. */
(function () {
  'use strict';
  const FILES = ['js/ai.js?v=20261216menu','js/haree-admin.js?v=20261216menu','js/notisia-admin.js?v=20261216menu','js/studio.js?v=20261216menu'];
  let done = false, t = 0;
  function staff() { try { return typeof S !== 'undefined' && !!S.token && !!S.boot && (S.boot.role === 'ADMIN' || S.boot.role === 'OC'); } catch (e) { return false; } }
  function go() {
    if (done || !staff()) return;
    done = true; clearInterval(t);
    FILES.forEach(src => { const s = document.createElement('script'); s.src = src; s.async = false; document.head.appendChild(s); });
  }
  t = setInterval(go, 300); go();
})();
