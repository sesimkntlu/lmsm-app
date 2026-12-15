/* LMSM – rejistu erru (error log). Kódigu sira ne'ebé uluk "nonok" (catch {} mamuk) agora rai erru iha ne'e.
 * • La hatudu buat ida ba utilizadór. Rai erru 100 ikus iha telefone/komputadór ne'e (localStorage, loron 7).
 * • Atu haree: aumenta #erru iha link (ex. …/lmsm-app/#erru) → kaixa ho lista no butaun "Kopia".
 * • Iha kódigu: lmsmErr(e, 'fatin') — la soe erru foun, maske localStorage la iha. */
(function () {
  'use strict';
  if (self.lmsmErr) return;
  const KEY = 'lmsmErrLog', MAX = 100, AGE = 7 * 864e5;
  let mem = null, lastSig = '', lastAt = 0;
  function load() { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(KEY) || '[]').filter(x => Date.now() - x.t < AGE); } catch (e) { mem = []; } return mem; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem.slice(-MAX))); } catch (e) { /* localStorage la iha: rai iha memória de'it */ } }
  function msgOf(e) { try { return String((e && (e.message || e.reason && e.reason.message)) || e).slice(0, 300); } catch (x) { return '?'; } }
  function lmsmErr(e, where) {
    try {
      const m = msgOf(e), sig = where + '|' + m, now = Date.now();
      if (sig === lastSig && now - lastAt < 5000) return;            // la rai erru hanesan dala barak (ex. iha setInterval)
      lastSig = sig; lastAt = now;
      load().push({ t: now, p: location.pathname.split('/').pop() || 'index.html', w: String(where || ''), m: m });
      if (mem.length > MAX) mem.splice(0, mem.length - MAX);
      save();
      if (self.console && console.debug) console.debug('[LMSM]', where, e);
    } catch (x) { /* rejistu rasik la bele soe erru */ }
  }
  lmsmErr.list = () => load().slice();
  lmsmErr.clear = () => { mem = []; save(); };
  self.lmsmErr = lmsmErr;
  addEventListener('error', ev => lmsmErr(ev.error || ev.message, 'window ' + String(ev.filename || '').split('/').pop() + ':' + (ev.lineno || '')));
  addEventListener('unhandledrejection', ev => lmsmErr(ev.reason, 'promise'));

  // #erru → hatudu lista (ba Admin / suporte)
  function show() {
    if (location.hash !== '#erru' || document.getElementById('lmsmErrBox')) return;
    const L = load().slice().reverse(), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const txt = L.map(x => new Date(x.t).toLocaleString('pt') + ' · ' + x.p + ' · ' + x.w + ' · ' + x.m).join('\n');
    const d = document.createElement('div'); d.id = 'lmsmErrBox'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Rejistu erru');
    d.style.cssText = 'position:fixed;inset:5vh 4vw;z-index:2147483647;background:#fff;color:#17201e;border:2px solid #0b5d55;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.4);display:flex;flex-direction:column;font:13px/1.4 system-ui,sans-serif';
    d.innerHTML = '<div style="display:flex;gap:8px;align-items:center;padding:10px 12px;background:#0b5d55;color:#fff;border-radius:10px 10px 0 0"><b style="flex:1">Rejistu erru · ' + L.length + '</b>' +
      '<button type="button" data-a="c">📋 Kopia</button><button type="button" data-a="x">🗑 Hamoos</button><button type="button" data-a="q" aria-label="Taka">✕</button></div>' +
      '<pre style="flex:1;overflow:auto;margin:0;padding:10px 12px;white-space:pre-wrap;word-break:break-word">' + (L.length ? esc(txt) : 'Laiha erru. 👍') + '</pre>';
    d.onclick = ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'c') { try { navigator.clipboard.writeText(txt).then(() => { ev.target.textContent = '✔ Kopia ona'; }); } catch (e) { } }
      if (a === 'x') { lmsmErr.clear(); d.remove(); show(); }
      if (a === 'q') { d.remove(); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } } };
    document.body.appendChild(d);
  }
  addEventListener('hashchange', show);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
})();
