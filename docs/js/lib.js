/* LMSM – karrega biblioteka boot (Excel, Word, PDF, PowerPoint, imajen, 3D) bainhira presiza de'it.
 * Uluk Sentru Dadus karrega ~4 MB biblioteka kada loke (3D ~1.6 MB hein molok ekran hahú).
 * Agora: ekran hahú kedas; biblioteka karrega iha kotuk bainhira ekran hakmatek, ka kedas bainhira ema klik. */
(function () {
  'use strict';
  if (window.lmsmLib) return;
  const SRC = {
    papa: ['https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js'],
    xlsx: ['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'],
    h2c: ['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'],
    jspdf: ['https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js'],
    docx: ['https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js'],
    pptx: ['https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js'],
    echarts: ['https://cdn.jsdelivr.net/npm/echarts@5.5.0/dist/echarts.min.js', 'https://cdn.jsdelivr.net/npm/echarts-gl@2.0.9/dist/echarts-gl.min.js']
  };
  const HAS = {
    papa: () => typeof window.Papa !== 'undefined', xlsx: () => typeof window.XLSX !== 'undefined', h2c: () => typeof window.html2canvas !== 'undefined',
    jspdf: () => !!(window.jspdf && window.jspdf.jsPDF), docx: () => !!window.docx, pptx: () => typeof window.PptxGenJS !== 'undefined',
    echarts: () => typeof window.echarts !== 'undefined' && !!window['echarts-gl']
  };
  const P = {};
  function one(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = src; s.async = false;
      s.onload = res; s.onerror = () => { s.remove(); rej(new Error('Biblioteka la karrega. Haree internet, depois koko fali.')); };
      document.head.appendChild(s);
    });
  }
  /** lmsmLib('xlsx') → Promise; karrega dala ida de'it. */
  function lib(name) {
    if (!SRC[name]) return Promise.reject(new Error('Biblioteka la koñesidu: ' + name));
    if (HAS[name]()) return Promise.resolve();
    if (!P[name]) P[name] = SRC[name].reduce((p, u) => p.then(() => one(u)), Promise.resolve()).catch(e => { delete P[name]; throw e; });
    return P[name];
  }
  /** Ba funsaun la'ós async: se biblioteka seidauk iha, hahú karrega no fó mensajen "koko fali". */
  lib.need = function (name, label) {
    if (HAS[name] && HAS[name]()) return true;
    lib(name).catch(() => { });
    throw new Error('Biblioteka ' + (label || name) + ' hela karrega… Koko fali iha segundu balun.');
  };
  lib.has = name => !!(HAS[name] && HAS[name]());
  window.lmsmLib = lib;

  // Karrega iha kotuk, ida-ida, bainhira ekran hakmatek (la kompete ho dadus husi servidór)
  const IDLE = ['papa', 'xlsx', 'h2c', 'jspdf', 'docx', 'pptx'];
  function idle(fn) { (window.requestIdleCallback || (f => setTimeout(f, 1)))(fn, { timeout: 4000 }); }
  window.addEventListener('load', () => setTimeout(function next() {
    const n = IDLE.shift(); if (!n) return;
    if (navigator.connection && navigator.connection.saveData) return;
    idle(() => lib(n).catch(() => { }).then(() => setTimeout(next, 300)));
  }, 6000));
})();
