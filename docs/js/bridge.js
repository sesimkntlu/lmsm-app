/* LMSM – ponte entre ekran (GitHub Pages) no servidór (Google Apps Script Web App).
 * Troka google.script.run: kada pedidu sai POST { fn, args } ba API_URL iha config.js. */
(function () {
  const cfg = window.LMSM_CONFIG || {};
  const TIMEOUT_MS = 180000;

  async function call(fn, args) {
    const url = cfg.API_URL || '';
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url))
      throw new Error('API_URL seidauk loos iha config.js (tenke link Web App …/exec).');
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    let r;
    try {
      r = await fetch(url, {
        method: 'POST', redirect: 'follow', signal: ctl.signal,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },     // "simple request": la presiza CORS preflight
        body: JSON.stringify({ fn: fn, args: args || [] })
      });
    } catch (e) {
      throw new Error(e && e.name === 'AbortError' ? 'Servidór naruk liu. Koko fali.' : 'La konsege liga ba servidór. Haree internet.');
    } finally { clearTimeout(t); }
    if (!r.ok) throw new Error('Servidór la responde (' + r.status + ').');
    let j;
    try { j = await r.json(); } catch (e) { throw new Error('Resposta servidór la loos. Haree se Web App deploy ho "Anyone".'); }
    if (!j.ok) {
      const m = String(j.error || 'Erru');
      // servidór tuan: funsaun foun seidauk iha Web App (esquese Deploy ▸ New version)
      if (m === fn + ' is not a function') throw new Error(m + ' – servidór seidauk atualiza. Admin: Apps Script ▸ Deploy ▸ Manage deployments ▸ Edit ▸ New version ▸ Deploy.');
      throw new Error(m);
    }
    return j.data;
  }

  window.LMSM_API = { call: call };

  // google.script.url.getLocation → parámetru husi URL rasik (ex. ?t10view=xave)
  window.google = window.google || {};
  window.google.script = window.google.script || {};
  window.google.script.url = {
    getLocation: function (cb) {
      const p = {}; new URLSearchParams(location.search).forEach((v, k) => { p[k] = v; });
      cb({ parameter: p, hash: location.hash.replace(/^#/, '') });
    }
  };
})();
