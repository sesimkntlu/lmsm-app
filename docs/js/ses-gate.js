/* LMSM – Sentru Dadus: se sesaun iha ona (tab ne'e), subar kaixa login molok pájina hatudu buat ruma.
 * Lee de'it sessionStorage; logout() iha dadus.js hasai klase 'ses' atu kaixa login mosu fali. */
(function () {
  try {
    if (!JSON.parse(sessionStorage.getItem('lmsmDadus') || 'null')) return;
    document.documentElement.classList.add('ses');
    var s = document.createElement('style');
    s.textContent = 'html.ses #v-login{display:none!important}';
    document.head.appendChild(s);
  } catch (e) { self.lmsmErr && lmsmErr(e, 'ses-gate:10'); }
})();
