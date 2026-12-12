/* LMSM – butaun "Sign in with Google" ba Admin no Komisaun Organizadora (KO).
 * La'o de'it bainhira LMSM_CONFIG.GOOGLE_CLIENT_ID iha (config.js). Servidór (adminGoogleLogin) verifika token Google
 * no papél; júri kontinua tama ho email + kódigu.
 *   lmsmGoogleBtn(elemento, async function (idToken) { ... })  */
(function () {
  let loading = null;
  function loadGis() {
    if (window.google && google.accounts && google.accounts.id) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = () => ok(); s.onerror = () => { loading = null; fail(new Error('GIS')); };
      document.head.appendChild(s);
    });
    return loading;
  }
  let handler = null;
  window.lmsmGoogleErr = function (e) {
    const m = String(e && e.message || e || '');
    return m.indexOf('GOOGLE_ROLE') > -1 ? 'Tama ho Google ba Admin no KO de\'it. Júri uza email no kódigu.' :
      m.indexOf('NOT_REGISTERED') > -1 ? 'Email Google ne\'e la rejistu iha LMSM.' :
      m.indexOf('GOOGLE_OFF') > -1 ? 'Tama ho Google seidauk ativu iha servidór.' :
      m.indexOf('GOOGLE_BUSY') > -1 ? 'Servidór okupadu. Koko fali iha minutu ida.' :
      m.indexOf('GOOGLE_INVALID') > -1 ? 'Google la konfirma Ita-nia konta. Koko fali.' : m;
  };
  window.lmsmGoogleBtn = function (el, onCredential) {
    const cid = window.LMSM_CONFIG && window.LMSM_CONFIG.GOOGLE_CLIENT_ID;
    if (!el || !cid) return;
    handler = onCredential;
    loadGis().then(() => {
      google.accounts.id.initialize({ client_id: cid, callback: r => { if (r && r.credential && handler) handler(r.credential); }, ux_mode: 'popup', auto_select: false });
      el.hidden = false; el.style.display = 'flex';
      google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', width: Math.min(320, el.clientWidth || 320) });
    }).catch(() => { el.hidden = true; });
  };
})();
