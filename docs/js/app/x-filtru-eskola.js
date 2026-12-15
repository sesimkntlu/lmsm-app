/* Moved out of index.html (inline <script>) so it can load with defer, in the same order. */
/* ═════════ LMSM 2026 – Tambahan: filtru "Naran Eskola" (Rezultadu no Poster) – v2 ═════════
   Paste this whole block INSIDE Index.html, right BEFORE the last line </body>, after the other added blocks.
   (If you pasted the first version of this block, delete it and keep only this one.)
   Nothing else in Index.html changes. Only the Results and Poster tabs (Admin and Organizing Committee) use it;
   the jury screens are not touched. */
(function(){
  if (typeof D === 'undefined' || typeof OC === 'undefined' || typeof PS === 'undefined') {
    console.warn('LMSM Tambahan Eskola: paste this block in Index.html right before </body>.'); return;
  }
  D.schoolF = ['Naran Eskola', 'School name', 'Nome da escola'];
  if (OC.school === undefined) OC.school = '';
  if (PS.school === undefined) PS.school = '';

  const schoolSelect = (id, rows, cur) => {
    const ss = [...new Set(rows.map(p => p.school).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    if (cur && ss.indexOf(cur) < 0) ss.unshift(cur);
    return `<div><label for="${id}">🏫 ${t('schoolF')}</label><select id="${id}" class="${cur ? 'filled' : ''}"><option value="">${t('all')}</option>` +
      ss.map(s => `<option value="${esc(s)}" ${cur === s ? 'selected' : ''}>${esc(s)}</option>`).join('') + `</select></div>`;
  };
  const without = (st, fn) => { const k = st.school; st.school = ''; try { return fn(); } finally { st.school = k; } };

  function addSelect() {
    const box = document.querySelector('#app .filters');
    if (!box) return;
    if (S.view === 'oc' && !document.getElementById('ocSchool')) {
      box.insertAdjacentHTML('beforeend', schoolSelect('ocSchool', without(OC, () => ocFiltered()), OC.school));
      document.getElementById('ocSchool').onchange = e => { OC.school = e.target.value; renderOC(); };
    }
    if (S.view === 'poster' && !document.getElementById('psSchool')) {
      box.insertAdjacentHTML('beforeend', schoolSelect('psSchool', without(PS, () => posterList()), PS.school));
      document.getElementById('psSchool').onchange = e => { PS.school = e.target.value; renderPosters(); };
    }
  }

  // wraps the list functions and the two screens; done again if another block replaces them later
  function install() {
    let changed = false;
    if (typeof ocFiltered === 'function' && !ocFiltered.__esk) {
      const f = ocFiltered; ocFiltered = function (JS) { return f(JS).filter(p => !OC.school || p.school === OC.school); };
      ocFiltered.__esk = true; changed = true;
    }
    if (typeof filterLabel === 'function' && !filterLabel.__esk) {
      const f = filterLabel; filterLabel = function () { const l = f(); return OC.school ? (l ? l + ' · ' : '') + OC.school : l; };
      filterLabel.__esk = true;
    }
    if (typeof posterList === 'function' && !posterList.__esk) {
      const f = posterList; posterList = function () { return f().filter(p => !PS.school || p.school === PS.school); };
      posterList.__esk = true; changed = true;
    }
    if (typeof renderOC === 'function' && !renderOC.__esk) {
      const f = renderOC; renderOC = function (q) { f(q); addSelect(); }; renderOC.__esk = true; changed = true;
    }
    if (typeof renderPosters === 'function' && !renderPosters.__esk) {
      const f = renderPosters; renderPosters = function (q) { f(q); addSelect(); }; renderPosters.__esk = true; changed = true;
    }
    if (changed && (S.view === 'oc' || S.view === 'poster')) S.view === 'oc' ? renderOC(true) : renderPosters(true);
  }
  install();
  window.addEventListener('DOMContentLoaded', () => setTimeout(install, 0));
  window.addEventListener('load', () => setTimeout(install, 0));
  // safety net: whenever the Results / Poster screen is drawn without the dropdown, add it
  new MutationObserver(() => { install(); addSelect(); }).observe(document.getElementById('app'), { childList: true });
})();
