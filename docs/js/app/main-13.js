/* ═════════ LMSM – Tambahan: tab "📑 Relatóriu" ═════════
   Relatóriu finál formál (PowerPoint, Word, PDF, Excel – hotu ho watermark LMSM) husi folder Google Drive
   "Relatóriu no Anúnsiu Rezultadu LMSM 2026" + infográfiku rezultadu. Admin: download. Komisaun: haree de'it.
   Needs Relatoriu.gs (getRelatoriuFinal, downloadRelatoriu). Júri la haree tab ne'e. */
(function () {
  if (typeof S === 'undefined' || typeof api !== 'function') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const staff = () => S.token && S.boot && (S.boot.role === 'ADMIN' || S.boot.role === 'OC');
  const adm = () => S.boot && S.boot.role === 'ADMIN';
  const R = { d: null, at: 0, wm: '' };
  const f1 = x => String(Math.round((x || 0) * 10) / 10).replace('.', ',');
  const ICON = { pptx: '📊', docx: '📝', pdf: '📕', xlsx: '📗' };
  if (window.lmsmTrDict) Object.assign(window.lmsmTrDict, {
    "📑 Relatóriu": ["📑 Report", "📑 Relatório"], "📑 Relatóriu Finál LMSM #": ["📑 LMSM # Final Report", "📑 Relatório Final LMSM #"],
    "Relatóriu formál rezultadu avaliasaun tópiku iha formatu infográfiku. Dokumentu hotu iha watermark LMSM.": ["Formal report of the topic evaluation results in infographic format. All documents carry the LMSM watermark.", "Relatório formal dos resultados da avaliação dos tópicos em formato infográfico. Todos os documentos têm a marca de água LMSM."],
    "⬇ Download dokumentu relatóriu": ["⬇ Download report documents", "⬇ Transferir documentos do relatório"],
    "PowerPoint (bele hadi’a)": ["PowerPoint (editable)", "PowerPoint (editável)"], "Word (bele hadi’a)": ["Word (editable)", "Word (editável)"],
    "PDF relatóriu": ["PDF report", "Relatório PDF"], "PDF aprezentasaun": ["PDF presentation", "Apresentação PDF"], "Excel dashboard": ["Excel dashboard", "Dashboard Excel"],
    "⬇ Download": ["⬇ Download", "⬇ Transferir"], "📁 Loke folder Google Drive": ["📁 Open Google Drive folder", "📁 Abrir pasta do Google Drive"],
    "File seidauk iha folder.": ["File not in the folder yet.", "Ficheiro ainda não está na pasta."],
    "👁 Haree de'it – download la permite ba Komisaun.": ["👁 View only – download not allowed for the Committee.", "👁 Só visualização – transferência não permitida à Comissão."],
    "📊 Infográfiku rezultadu": ["📊 Results infographic", "📊 Infográfico dos resultados"],
    "Tópiku rejistu": ["Topics registered", "Tópicos registados"], "Tópiku avalia": ["Topics evaluated", "Tópicos avaliados"], "Tópiku PASA": ["Topics PASSED", "Tópicos APROVADOS"],
    "Tópiku la pasa": ["Topics not passed", "Tópicos não aprovados"], "Kanorin partisipa": ["Participating students", "Estudantes participantes"],
    "Manorin akompañante": ["Accompanying teachers", "Professores acompanhantes"], "Rezultadu jerál": ["Overall result", "Resultado geral"],
    "TAXA PASA": ["PASS RATE", "TAXA DE APROVAÇÃO"], "Tópiku PASA tuir nivel ensinu": ["Topics passed by school level", "Tópicos aprovados por nível de ensino"],
    "Tópiku PASA tuir dixiplina": ["Topics passed by discipline", "Tópicos aprovados por disciplina"], "Tópiku PASA tuir munisípiu": ["Topics passed by municipality", "Tópicos aprovados por município"],
    "# pasa husi #": ["# passed of #", "# aprovados de #"], "Konkluzaun": ["Conclusions", "Conclusões"], "Karrega relatóriu…": ["Loading report…", "A carregar relatório…"],
    "Dadus to'o # · Júri # · avaliasaun #": ["Data as of # · Jurors # · evaluations #", "Dados até # · Júris # · avaliações #"]
  });

  function addTabBtn() {
    if (!staff()) return;
    document.querySelectorAll('#app .tabs').forEach(t => {
      if (!t.querySelector('[data-at]') || t.querySelector('[data-rf]')) return;
      const b = document.createElement('button'); b.className = 'btn ' + (S.view === 'rel' ? '' : 'ghost'); b.setAttribute('data-rf', '1'); b.textContent = '📑 Relatóriu';
      b.onclick = () => { render(); scrollTo(0, 0); };
      const res = t.querySelector('[data-at="res"]'); res && res.nextSibling ? t.insertBefore(b, res.nextSibling) : t.appendChild(b);
    });
  }
  async function render() {
    S.view = 'rel'; if (typeof hideBar === 'function') hideBar();
    const app = document.getElementById('app'), tabs = typeof roleTabs === 'function' ? roleTabs('rel') : '';
    if (!R.d || Date.now() - R.at > 120000) {
      app.innerHTML = tabs + '<div class="card center"><div class="spin"></div>Karrega relatóriu…</div>';
      if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn();
      try {
        const [d, a] = await Promise.all([api('getRelatoriuFinal'), R.wm ? Promise.resolve(null) : api('getPosterAssets').catch(e => { self.lmsmErr && lmsmErr(e, 'main-13:48'); return null; })]);
        R.d = d; R.at = Date.now(); if (a && a.watermark) R.wm = a.watermark;
      } catch (e) { app.innerHTML = tabs + '<div class="card hint">' + E((e && e.message) || e) + '</div>'; if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn(); return; }
      if (S.view !== 'rel') return;
    }
    draw();
  }
  const bars = (rows, mx) => rows.map(r => `<div class="rfBar"><span>${E(r[0])}</span><div class="rfTr"><i class="e" style="width:${r[2] / mx * 100}%"></i><i class="p" style="width:${r[3] / mx * 100}%"></i></div><span>${r[3]} pasa husi ${r[2]}</span></div>`).join('');
  /* Júri: perfil + servisu + agradesimentu (3 lian) */
  const LIX = () => { try { return typeof LI === 'function' ? LI() : 0; } catch (e) { return 0; } };
  const JW = [[/Treinadór/g, 'Trainer', 'Formador'], [/Fízika no Siénsia/g, 'Physics and Science', 'Física e Ciências'], [/Siénsia/g, 'Science', 'Ciências'],
    [/Biolojia/g, 'Biology', 'Biologia'], [/Jeolojia/g, 'Geology', 'Geologia'], [/Kímika/g, 'Chemistry', 'Química'], [/Fízika/g, 'Physics', 'Física'],
    [/Matemátika/g, 'Mathematics', 'Matemática'], [/ no /g, ' and ', ' e ']];
  const jtr = t => { const l = LIX(); if (!l) return t; let x = String(t || ''); JW.forEach(w => { x = x.replace(w[0], w[l]); });
    return l === 1 ? x.replace(/Trainer ((?:[A-Z][a-z]+)(?: and [A-Z][a-z]+)?)/g, '$1 Trainer') : x.replace(/Formador (?=[A-ZÁ-Ú])/g, 'Formador de '); };
  function juryCard(d) {
    const J = d.jury || []; if (!J.length) return '';
    const l = LIX(), L = (a, b, c) => [a, b, c][l] || a;
    const parte = p => p === 'UNI' ? L('Universidade', 'University', 'Universidade') : p === 'ESK' ? L('Eskola', 'School', 'Escola') : '';
    const tot = J.reduce((s, j) => [s[0] + j.n, s[1] + j.pasa, s[2] + j.lapasa], [0, 0, 0]);
    const names = J.map(j => j.name), nm = names.length > 1 ? names.slice(0, -1).join(', ') + L(' no ', ' and ', ' e ') + names[names.length - 1] : names[0];
    const thanks = L(`Komisaun Organizadora (KO) LMSM ${E(d.tin || '')} hato’o agradesimentu barak ba juri sira – ${E(nm)} – ba sira-nia tempu, dedikasaun no profisionalizmu iha avaliasaun ${tot[0]}. Sira-nia avaliasaun tuir kritériu ho justifikasaun klaru mak baze ba rezultadu ne’ebé justu no transparente, no feedback ne’ebé sira fó sei ajuda kanorin, manorin no eskola sira atu hadi’a kualidade tópiku prátika iha LMSM tinan oin.`,
      `The LMSM Organizing Committee (OC) sincerely thanks the jurors – ${E(nm)} – for their time, dedication and professionalism in carrying out ${tot[0]} evaluations. Their criteria-based assessments with clear justifications are the basis of fair and transparent results, and their feedback will help students, teachers and schools improve the quality of practical topics at future LMSM editions.`,
      `A Comissão Organizadora (CO) do LMSM agradece sinceramente aos júris – ${E(nm)} – pelo seu tempo, dedicação e profissionalismo na realização de ${tot[0]} avaliações. As suas avaliações, baseadas em critérios e com justificações claras, são a base de resultados justos e transparentes, e o seu feedback ajudará estudantes, professores e escolas a melhorar a qualidade dos tópicos práticos nas próximas edições do LMSM.`);
    const rows = J.map(j => `<tr><td><b>${E(j.name)}</b></td><td>${E(jtr(j.prof))}</td><td>${E(jtr(j.disc))}</td><td>${E(parte(j.parte))}</td>
      <td class="c">${j.n}</td><td class="c">${j.pasa}</td><td class="c">${j.lapasa}</td><td class="c">${f1(j.rate)}%</td></tr>`).join('');
    return `<div class="card rfJuri" translate="no" style="margin:14px 0 0;position:relative"><h3>⚖️ ${L('Júri LMSM – perfil no servisu', 'LMSM jury – profile and work', 'Júri do LMSM – perfil e trabalho')}</h3>
      <p class="muted" style="margin:0 0 8px">${L(`Júri na’in ${J.length} halo avaliasaun ${tot[0]}.`, `${J.length} jurors carried out ${tot[0]} evaluations.`, `${J.length} júris realizaram ${tot[0]} avaliações.`)}
        ${L('Eskola = Ensinu Báziku Siklu 3 no Ensinu Sekundáriu · Universidade = Ensinu Superiór.', 'School = Basic Education Cycle 3 and Secondary Education · University = Higher Education.', 'Escola = Ensino Básico 3.º Ciclo e Ensino Secundário · Universidade = Ensino Superior.')}</p>
      <div style="overflow-x:auto"><table class="rfJt"><thead><tr><th>${L('Juri', 'Juror', 'Júri')}</th><th>${L('Profisaun', 'Profession', 'Profissão')}</th><th>${L('Dixiplina', 'Discipline', 'Disciplina')}</th>
        <th>${L('Parte', 'Part', 'Parte')}</th><th class="c">${L('Avaliasaun', 'Evaluations', 'Avaliações')}</th><th class="c">${L('Pasa', 'Passed', 'Aprovados')}</th>
        <th class="c">${L('La pasa', 'Not passed', 'Não aprovados')}</th><th class="c">${L('Taxa pasa', 'Pass rate', 'Taxa de aprovação')}</th></tr></thead>
        <tbody>${rows}<tr class="tot"><td colspan="4"><b>${L('Totál', 'Total', 'Total')}</b></td><td class="c">${tot[0]}</td><td class="c">${tot[1]}</td><td class="c">${tot[2]}</td>
        <td class="c">${f1(tot[0] ? tot[1] / tot[0] * 100 : 0)}%</td></tr></tbody></table></div>
      <div class="rfThanks"><b>🙏 ${L('Agradesimentu ba júri', 'Thanks to the jury', 'Agradecimento ao júri')}</b><p>${thanks}</p></div></div>`;
  }
  function draw() {
    const d = R.d, app = document.getElementById('app'), TIN = (((S.boot && S.boot.cfg) || {}).tinan || '2026');
    d.tin = TIN;
    const wm = R.wm ? `<img class="wm" src="${R.wm}" alt="">` : '', wmBg = R.wm ? `<img class="wmBg" src="${R.wm}" alt="">` : '';
    const pr = d.eval ? d.pasa / d.eval * 100 : 0, mxL = Math.max(1, ...d.level.map(r => r[2])), mxD = Math.max(1, ...d.disc.map(r => r[2])), mxM = Math.max(1, ...d.mun.map(r => r[2]));
    const files = d.files.map(f => `<div class="rfFile ${f.ext}"><span class="ic">${ICON[f.ext] || '📄'}</span><b>${E(f.label)}</b><small>${E(f.name)}</small>
        ${f.missing ? '<small class="hint">File seidauk iha iha folder.</small>' : `<small>${f.kb ? f.kb + ' KB · ' : ''}${E(f.updated || '')}</small>`}
        ${adm() && !f.missing ? `<button class="btn sm" data-rfdl="${E(f.id)}">⬇ Download</button>` : ''}</div>`).join('');
    app.innerHTML = (typeof roleTabs === 'function' ? roleTabs('rel') : '') + `
      <div class="card top rfHead">${wm}<h1>📑 Relatóriu Finál LMSM ${E(TIN)}</h1>
        <p>Relatóriu formál rezultadu avaliasaun tópiku iha formatu infográfiku. Dokumentu hotu iha watermark LMSM.</p>
        <p style="font-size:13px;opacity:.85">Dadus to'o ${E(d.asof)} · Júri ${d.juror} · avaliasaun ${d.nevals}</p></div>
      <div class="card"><h2 style="margin:0">⬇ Download dokumentu relatóriu</h2>
        ${adm() ? '' : `<p class="muted" style="margin:6px 0 0">👁 Haree de'it – download la permite ba Komisaun.</p>`}
        <div class="rfFiles">${files}</div>
        ${adm() && d.folderUrl ? `<div style="margin-top:12px"><a class="btn ghost sm" href="${E(d.folderUrl)}" target="_blank" rel="noopener">📁 Loke folder Google Drive</a></div>` : ''}
        <div id="rfMsg" class="muted" style="margin-top:8px"></div></div>
      <div class="card rfInfo">${wmBg}<h2 style="margin:0 0 12px;position:relative">📊 Infográfiku rezultadu</h2>
        <div class="rfKpi"><div><b>${d.total}</b>Tópiku rejistu</div><div><b>${d.eval}</b>Tópiku avalia</div><div class="g"><b>${d.pasa}</b>Tópiku PASA</div>
          <div class="r"><b>${d.lapasa}</b>Tópiku la pasa</div><div class="g"><b>${f1(d.rate)}%</b>TAXA PASA</div><div><b>${d.schools}</b>Eskola / instituisaun</div>
          <div><b>${d.muns}</b>Munisípiu</div><div><b>${d.students}</b>Kanorin partisipa</div><div><b>${d.teachers}</b>Manorin akompañante</div></div>
        <div class="rfGrid">
          <div class="card" style="margin:0"><h3>Rezultadu jerál</h3>
            <div class="rfDonut" style="background:conic-gradient(#C9A227 0 ${pr}%,#7A2B2B ${pr}% 100%)"><span>${f1(pr)}%<small>TAXA PASA</small></span></div>
            <div class="rfLg"><span><i style="background:#C9A227"></i>Pasa ${d.pasa}</span><span><i style="background:#7A2B2B"></i>La pasa ${d.lapasa}</span></div>
            <div class="rfInt">${E(d.texts.res)}</div></div>
          <div class="card" style="margin:0"><h3>Tópiku PASA tuir nivel ensinu</h3>${bars(d.level, mxL)}<div class="rfInt">${E(d.texts.level)}</div></div>
          <div class="card" style="margin:0"><h3>Tópiku PASA tuir dixiplina</h3>${bars(d.disc, mxD)}<div class="rfInt">${E(d.texts.disc)}</div></div>
          <div class="card" style="margin:0"><h3>Tópiku PASA tuir munisípiu</h3>${bars(d.mun, mxM)}<div class="rfInt">${E(d.texts.mun)}</div></div>
        </div>
        ${juryCard(d)}
        <div class="card" style="margin:14px 0 0;position:relative"><h3>Konkluzaun</h3><ol class="rfCon">${(d.concl || []).map(c => `<li>${E(c)}</li>`).join('')}</ol></div>
        <div class="chLg" style="margin-top:10px"><span><i style="background:#C9A227"></i>Pasa</span><span><i style="background:#bdb79f"></i>Avalia ona</span></div>
      </div>`;
    if (typeof bindAdminTabs === 'function') bindAdminTabs(); addTabBtn();
    app.querySelectorAll('[data-rfdl]').forEach(b => b.onclick = async () => {
      const old = b.textContent, m = document.getElementById('rfMsg'); b.disabled = true; b.textContent = 'Hein…';
      try {
        const r = await api('downloadRelatoriu', b.dataset.rfdl), s = atob(r.b64), u = new Uint8Array(s.length);
        for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u], { type: r.mime })); a.download = r.name; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 800);
        if (m) m.textContent = '✅ ' + r.name;
      } catch (e) { if (m) m.textContent = '⚠️ ' + ((e && e.message) || e); }
      b.disabled = false; b.textContent = old;
    });
    if (window.lmsmTrAll) setTimeout(window.lmsmTrAll, 0);
  }
  const ls = document.getElementById('langSel'); if (ls) ls.addEventListener('change', () => { if (S.view === 'rel' && R.d) setTimeout(draw, 0); });
  function run() { try { addTabBtn(); } catch (e) { console.warn('LMSM rel', e); } }
  const app = document.getElementById('app');
  if (app) new MutationObserver(run).observe(app, { childList: true });
  run();
})();
