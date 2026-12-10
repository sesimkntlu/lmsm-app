/* LMSM – link ba Istória (mapa) no Kuis iha ekran login. Públiku: la presiza login. */
(function () {
  'use strict';
  function li() {
    var l = 'tet';
    try { l = (typeof LANG !== 'undefined' && LANG) || localStorage.getItem('lmsm_lang') || 'tet'; } catch (e) { }
    return l === 'en' ? 1 : l === 'pt' ? 2 : 0;
  }
  var T = {
    h: ['Ba Utilizadór hotu (la presiza login):', 'For everyone (no login needed):', 'Para todos (sem necessidade de login):'],
    map: ['🗺️ Istória LMSM', '🗺️ LMSM history', '🗺️ História do LMSM'],
    quiz: ['🧠 Kuíz Siénsia & Mat.', '🧠 Science & Math quiz', '🧠 Quiz de Ciência e Mat.']
  };
  var css = document.createElement('style');
  css.textContent = '#lmLinks{margin-top:14px;padding-top:12px;border-top:1px solid var(--line,#d9e1de)}' +
    '#lmLinks p{margin:0 0 8px;font-size:13.5px;color:var(--muted,#56645f);text-align:center}' +
    '#lmLinks div{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '#lmLinks a{display:block;text-align:center;text-decoration:none;border:1.5px solid #9fc2b9;background:#fff;color:#0b5d55;border-radius:12px;padding:11px 6px;font:700 15px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 3px 0 #b7d1cb}' +
    '#lmLinks a:active{transform:translateY(2px);box-shadow:0 1px 0 #b7d1cb}';
  document.head.appendChild(css);
  function paint(box) {
    var i = li(), k = box.getAttribute('data-l');
    if (k === String(i)) return;
    box.setAttribute('data-l', String(i));
    box.innerHTML = '<p>' + T.h[i] + '</p><div><a href="istoria.html">' + T.map[i] + '</a><a href="kuis.html">' + T.quiz[i] + '</a></div>';
  }
  setInterval(function () {
    var go = document.getElementById('lGo');
    var box = document.getElementById('lmLinks');
    if (!go) { if (box) box.remove(); return; }
    if (!box) {
      var card = go.closest('.card') || go.parentNode; if (!card) return;
      box = document.createElement('div'); box.id = 'lmLinks'; card.appendChild(box);
    }
    paint(box);
  }, 700);
})();
