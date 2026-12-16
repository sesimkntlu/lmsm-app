/* ═════════ LMSM – 🤖 AI pesoál (Admin de'it) ═════════
 * Chat ho Google Gemini (gratuitu) iha Studio. Server: zz_AI.gs (aiStatus, aiHusu). Xave API iha Script Properties, la'ós iha ne'e.
 * Konversa rai iha sessionStorage de'it (lakon bainhira taka tab).
 */
(function () {
  if (window.lmsmAI) return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tok = () => { try { if (typeof S !== 'undefined' && S && S.token) return S.token; } catch (e) { self.lmsmErr && lmsmErr(e, 'ai:8'); } return (window.LMSM_D && LMSM_D.S && LMSM_D.S.token) || ''; };
  const call = (fn, ...a) => window.LMSM_API.call(fn, [tok()].concat(a));
  const Lx = (t, e, p) => { try { return typeof L === 'function' ? L(t, e, p) : t; } catch (x) { return t; } };
  const KEY = 'lmsmAIchat';
  const A = { msgs: [], busy: false, st: null, el: null };
  try { A.msgs = JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch (e) { A.msgs = []; }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(A.msgs.slice(-40))); } catch (e) { self.lmsmErr && lmsmErr(e, 'ai:14'); } };

  const css = `.aiW{max-width:860px;margin:0 auto;display:flex;flex-direction:column;gap:10px}
.aiH{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.aiH h2{margin:0;color:#0b5d55}
.aiS{font-size:12.5px;color:#5e7a73}.aiLog{display:flex;flex-direction:column;gap:10px;min-height:180px}
.aiM{border-radius:14px;padding:10px 13px;line-height:1.5;font-size:15px;white-space:normal;word-wrap:break-word;max-width:92%}
.aiM.u{align-self:flex-end;background:#0b5d55;color:#fff}.aiM.a{align-self:flex-start;background:#f3f8f6;border:1px solid #d6e6e1;color:#16302b}
.aiM .cp{margin-top:6px;border:0;background:#e3f1ee;color:#0b5d55;border-radius:8px;padding:4px 9px;font:600 12px system-ui;cursor:pointer}
.aiIn{display:flex;gap:8px;align-items:flex-end}.aiIn textarea{flex:1;min-height:56px;max-height:220px;border:1.5px solid #c9dad5;border-radius:12px;padding:10px;font:15px system-ui;resize:vertical}
.aiIn button,.aiH button{border:0;border-radius:12px;padding:11px 16px;font:700 14px system-ui;cursor:pointer;background:#0b5d55;color:#fff}.aiH button{background:#e3f1ee;color:#0b5d55;padding:7px 12px}
.aiOp{font-size:13px;color:#3c5852;display:flex;gap:6px;align-items:center}.aiQ{display:flex;gap:6px;flex-wrap:wrap}
.aiQ button{border:1px solid #c9dad5;background:#fff;color:#0b5d55;border-radius:999px;padding:5px 11px;font:600 12.5px system-ui;cursor:pointer}
.aiWarn{background:#fbf0d3;color:#6b4e0a;border-radius:12px;padding:10px 12px;font-size:14px}`;
  function addCss() { if (document.getElementById('aiCss')) return; const s = document.createElement('style'); s.id = 'aiCss'; s.textContent = css; document.head.appendChild(s); }

  // markdown simples: **bold**, `code`, liña foun, lista
  function md(t) {
    return E(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/^#{1,3} (.+)$/gm, '<b>$1</b>').replace(/^[-*] /gm, '• ').replace(/\n/g, '<br>');
  }
  const SUJ = [
    ['📊', () => Lx('Halo sumáriu rezultadu LMSM ohin', 'Summarise today\'s LMSM results', 'Resume os resultados LMSM de hoje'), true],
    ['✉️', () => Lx('Hakerek karta konvite ba eskola ida', 'Draft an invitation letter to a school', 'Escreve uma carta-convite para uma escola'), false],
    ['🌐', () => Lx('Tradús testu ida ba Inglés no Portugés', 'Translate a text to English and Portuguese', 'Traduz um texto para inglês e português'), false],
    ['🖼', () => Lx('Fó ideia títulu ba poster LMSM 2027', 'Suggest titles for the LMSM 2027 poster', 'Sugere títulos para o poster LMSM 2027'), false]
  ];

  function paint() {
    const el = A.el; if (!el) return;
    const st = A.st;
    const log = A.msgs.map((m, i) => `<div class="aiM ${m.role === 'user' ? 'u' : 'a'}">${md(m.text)}${m.role === 'assistant' ? `<div><button class="cp" data-cp="${i}">📋 ${Lx('Kopia', 'Copy', 'Copiar')}</button></div>` : ''}</div>`).join('')
      + (A.busy ? `<div class="aiM a">⏳ ${Lx('AI hanoin hela…', 'AI is thinking…', 'A IA está a pensar…')}</div>` : '');
    el.innerHTML = `<div class="aiW">
  <div class="aiH"><h2>🤖 ${Lx('AI pesoál', 'Personal AI', 'IA pessoal')}</h2>
    <span class="aiS">${st ? (st.xave ? `${E(st.modelu)} · ${Lx('ohin', 'today', 'hoje')} ${st.uza}/${st.limite}` : '') : '…'}</span>
    <button data-novu>🧹 ${Lx('Konversa foun', 'New chat', 'Nova conversa')}</button></div>
  ${st && !st.xave ? `<div class="aiWarn">🔑 ${Lx('Seidauk iha xave AI. Iha Apps Script: Project Settings ▸ Script Properties ▸ aumenta <b>GEMINI_API_KEY</b>.', 'No AI key yet. In Apps Script: Project Settings ▸ Script Properties ▸ add <b>GEMINI_API_KEY</b>.', 'Ainda sem chave de IA. No Apps Script: Project Settings ▸ Script Properties ▸ adicione <b>GEMINI_API_KEY</b>.')}</div>` : ''}
  <div class="aiLog">${log || `<div class="aiS">${Lx('Husu buat ruma. AI haree de\'it númeru agregadu husi app (la iha naran ka foto). ⚠️ Google gratuitu bele uza testu ne\'ebé ita hakerek: keta hakerek naran ka dadus kanorin.', 'Ask anything. The AI only sees aggregated app numbers (no names or photos). ⚠️ Free Google AI may use what you type: never type students\' names or personal data.', 'Pergunte o que quiser. A IA só vê números agregados (sem nomes nem fotos). ⚠️ A IA gratuita da Google pode usar o que escreve: nunca escreva nomes ou dados de alunos.')}</div><div class="aiQ">${SUJ.map((s, i) => `<button data-q="${i}">${s[0]} ${E(s[1]())}</button>`).join('')}</div>`}</div>
  <label class="aiOp"><input type="checkbox" id="aiDadus" ${A.dadus ? 'checked' : ''}> 📊 ${Lx('Inklui sumáriu númeru LMSM (la iha dadus pesoál)', 'Include LMSM number summary (no personal data)', 'Incluir resumo numérico LMSM (sem dados pessoais)')}</label>
  <div class="aiIn"><textarea id="aiTx" placeholder="${E(Lx('Hakerek ita-nia pergunta…', 'Type your question…', 'Escreva a sua pergunta…'))}"></textarea><button aria-label="Haruka" data-hk ${A.busy ? 'disabled' : ''}>➤</button></div>
</div>`;
    const tx = el.querySelector('#aiTx');
    el.querySelector('[data-hk]').onclick = () => husu(tx.value);
    tx.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); husu(tx.value); } };
    el.querySelector('#aiDadus').onchange = e => { A.dadus = e.target.checked; };
    el.querySelector('[data-novu]').onclick = () => { A.msgs = []; save(); paint(); };
    el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const s = SUJ[+b.dataset.q]; if (s[2]) A.dadus = true; husu(s[1]()); });
    el.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => { try { navigator.clipboard.writeText(A.msgs[+b.dataset.cp].text); b.textContent = '✅'; } catch (e) { self.lmsmErr && lmsmErr(e, 'ai:61'); } });
    const lg = el.querySelector('.aiLog'); if (lg && lg.lastElementChild) lg.lastElementChild.scrollIntoView({ block: 'nearest' });
  }

  async function husu(t) {
    t = String(t || '').trim(); if (!t || A.busy) return;
    A.msgs.push({ role: 'user', text: t }); A.busy = true; save(); paint();
    try {
      const r = await call('aiHusu', { mensajen: A.msgs.filter(m => !m.err).map(m => ({ role: m.role, text: m.text })), dadus: !!A.dadus });
      A.msgs.push({ role: 'assistant', text: r.text + (r.korta ? '\n\n(…)' : '') });
      if (A.st) A.st.uza = r.uza;
    } catch (e) {
      A.msgs.pop();
      A.msgs.push({ role: 'assistant', text: '⚠️ ' + (e && e.message || e), err: true });
    }
    A.busy = false; save(); paint();
  }

  async function render(el) {
    addCss(); A.el = el;
    try { if (typeof S !== 'undefined' && S) S.view = 'ai'; } catch (e) { self.lmsmErr && lmsmErr(e, 'ai:81'); }
    paint();
    try { A.st = await call('aiStatus'); } catch (e) { A.st = { xave: true, modelu: '', uza: '?', limite: '?' }; }
    if (A.el === el && (typeof S === 'undefined' || !S || S.view === 'ai')) paint();
  }
  window.lmsmAI = { render };
})();
