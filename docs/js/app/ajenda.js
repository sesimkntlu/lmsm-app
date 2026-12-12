/* ═════════ LMSM 2026 – Tambahan: 📅 Ajenda iha aplikasaun (Júri, Komisaun no Admin) ═════════
   Butaun "📅 Ajenda" iha header (hafoin login). Hatudu ajenda loron 4 (2–5 Dezembru 2026), hili rasik loron ohin
   no marka atividade "Agora" (oras Dili). Admin bele mós download PDF ajenda (Cetak.gs → getAgendaPdf).
   Atu troka ajenda: troka de'it lista AG iha kraik. Ekran avaliasaun júri la muda. */
(function () {
  if (typeof S === 'undefined') return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L3 = a => a[typeof LI === 'function' ? LI() : 0] || a[0];
  const TX = {
    btn: ['Ajenda', 'Agenda', 'Agenda'],
    title: ['📅 Ajenda Atividade LMSM 2026', '📅 LMSM 2026 Activity Agenda', '📅 Agenda de Atividades LMSM 2026'],
    close: ['✕ Taka', '✕ Close', '✕ Fechar'],
    resp: ['Responsavel / Oradór', 'In charge / Speaker', 'Responsável / Orador'],
    now: ['Agora', 'Now', 'Agora'],
    today: ['Ohin', 'Today', 'Hoje'],
    date: ['Data', 'Dates', 'Datas'],
    place: ['Fatin prinsipál', 'Main venue', 'Local principal'],
    field: ['Fatin field study', 'Field study site', 'Local do estudo de campo'],
    who: ['Partisipante', 'Participants', 'Participantes'],
    theme: ['Tema', 'Theme', 'Tema'],
    focus: ['Foku', 'Focus', 'Foco'],
    pdf: ['📕 Download PDF ajenda', '📕 Download agenda PDF', '📕 Transferir PDF da agenda'],
    pdfNo: ['Ajenda PDF la hetan iha Google Drive.', 'Agenda PDF not found in Google Drive.', 'PDF da agenda não encontrado no Google Drive.'],
    wait: ['Hein…', 'Please wait…', 'Aguarde…'],
    note: ['Ajenda iha Tetun (dokumentu ofisiál). Oras tuir oras Dili.', 'The agenda is in Tetun (official document). Times are Dili time.', 'A agenda está em tétum (documento oficial). Horas de Díli.']
  };

  // ── AJENDA (husi "AJENDA ATIVIDADE LMSM 2026", folder Ajenda LMSM 2026) ──
  // item: [hahú, remata, atividade, responsavel, importante(1)]
  const INFO = {
    date: '2 – 5 Dezembru 2026 (Loron 4)',
    place: 'Comunidade Académica Dom Bosco Fuiloro, Postu Administrativu Lospalos Vila, Munisípiu Lautém',
    field: 'Parke Nasionál Nino Konis Santana (MAB UNESCO)',
    who: 'Kanorin Sira, Manorin Sira (Mentór), Ekipa KNTLU/SESIM, Autoridade Lokál & Konvidadu Sira.',
    theme: '“Common ground through science diplomacy”'
  };
  const AG = [
    { d: '2026-12-02', n: 1, wd: 'Kuarta-feira, 2 Dezembru 2026', focus: 'Viajen Dili–Lospalos, Rejistrasaun, Semináriu Sira & Ahi-Belun', items: [
      ['06:30', '14:00', 'Viajen Dili – Lospalos (Inklui pauza badak no almosu iha dalan "Baucau").', 'Ekipa Lojístika (KNTLU)'],
      ['14:00', '14:30', 'To’o iha Lospalos, Rejistrasaun, no Haloot Akomodasaun.', 'Komisaun Lokál Lospalos & KNTLU'],
      ['14:30', '15:45', 'Deskansa Badak & Preparasaun Sesaun Akadémika.', 'Partisipante Hotu'],
      ['15:45', '16:00', 'Intervalu / Kafé Lokraik.', 'Partisipante Hotu'],
      ['16:00', '16:30', 'Benvindu: Liafuan badak hosi Autoridade Lokál/APA/PAM.', 'DS-KNTLU', 1],
      ['16:30', '17:15', 'SEMINÁRIU 1: Parke Nino Konis Santana – World Heritage & Biosphere Reserve (MAB UNESCO).', 'Oradór: KNTLU', 1],
      ['17:15', '18:00', 'SEMINÁRIU 2: Youth Leadership (Lideransa Foin-Sa’e) & Orientasaun Mentoria Manorin.', 'Oradór: KNTLU', 1],
      ['18:00', '19:00', 'Hariis & Deskansa.', 'Partisipante Hotu'],
      ['19:00', '20:00', 'Jantár.', 'Partisipante Hotu'],
      ['20:00', '21:00', 'Orientasaun Regulamentu ba Atividade LMSM 2026\n"Ahi Belun" (Friendship Fire): Briefing Tékniku ba Esplorasaun MAB & Formasaun Ekipa Lideransa.', 'KNTLU/SESIM & Mentór Manorin Sira', 1],
      ['21:00', '22:00', 'Observasaun Lalehan (Night Research / Astronomia).', 'KNTLU/SESIM'],
      ['22:00', '', 'Reza & Deskansa.', 'Partisipante Hotu']
    ] },
    { d: '2026-12-03', n: 2, wd: 'Kuinta-feira, 3 Dezembru 2026', focus: 'LORON TOMAK ESTUDU KAMPO MAB UNESCO INTEGRATED WITH YOUTH LEADERSHIP & MENTORSHIP', items: [
      ['05:30', '06:30', 'Hader, Reza, no Matabixu Dader.', 'Partisipante Hotu'],
      ['06:30', '08:00', 'Viajen husi Lospalos Vila ba Situ Parke Nasionál Nino Konis Santana (Tutuala).', 'Ekipa KNTLU/KO'],
      ['08:00', '12:00', 'SESAUN DADER – FIELD STUDY & PRÁTIKA LIDERANSA TERRENU:\n• Orientasaun hosi Jerente Parke Nino Konis Santana iha Terrenu.\n• Peskiza Field Study: Observasaun Ekosistema, Mapamentu Biodiversidade & Foti Dadus Siénsia/Matemátika.\n• Prátika Lideransa Ekipa: Kanorin sira hala’o papél (Lideransa Ekipa, Koleta Dadus, Observasaun Forma Matemátika sira, no Eco-Steward).\n• Mentoria Ativa: KO & Manorin sira orienta no motiva mentalidade lideransa.', 'KNTLU/SESIM, Guia Parke MAB, Mentór Manorin & Kanorin Hotu', 1],
      ['12:00', '13:30', 'Almosu iha Terrenu (Lunchbox / Picnic Style) & Deskansa.', 'Partisipante Hotu'],
      ['13:30', '15:00', 'Viajen Retornu husi Parke MAB fila mai Lospalos Vila.', 'Partisipante Hotu'],
      ['15:00', '15:30', 'Deskansa.', 'Partisipante Hotu'],
      ['15:30', '16:00', 'Preparasaun Aprezentasaun rezultadu esplorasaun hosi kada grupu.', 'Kanorin kada grupu (Kada Sítiu)'],
      ['16:00', '17:30', 'SESAUN LOKRAIK – WORKSHOP TERRENU & SOLUSAUN LIDERANSA:\n• Konsolidasaun Dadus Field Study husi ekipa kanorin no mentór sira.\n• Formulasaun Proposta Solusaun Ambientál no Aprezentasaun Badak iha Terrenu.', 'Mentór Manorin & Kanorin Hotu', 1],
      ['17:00', '18:30', 'Hariis & Deskansa.', 'Partisipante Hotu'],
      ['18:30', '19:30', 'Kuiz Matemátika & Siénsia (Math & Science Quiz).', 'KNTLU/SESIM', 1],
      ['19:30', '20:30', 'Jantár.', 'Partisipante Hotu'],
      ['20:30', '22:00', 'Preparasaun Finál ba Stand Espozisaun & Aprezentasaun Projetu Manán-na’in Sira.', 'Mentór Manorin & Kanorin Sira'],
      ['22:00', '', 'Reza & Deskansa.', 'Partisipante Hotu']
    ] },
    { d: '2026-12-04', n: 3, wd: 'Sesta-feira, 4 Dezembru 2026', focus: 'EVENTU PRINSIPÁL, Aprezentasaun Projetu, Avaliasaun Juri, Palestra Lider Sira, ALMOSU, Entrega Prémiu (Lokraik) & Kalan Amizade', items: [
      ['05:30', '06:30', 'Hader & Hariis.', 'Partisipante Hotu'],
      ['06:30', '07:30', 'Matabixu Dader.', 'Partisipante Hotu'],
      ['08:00', '10:15', 'EVENTU PRINSIPÁL 1: Aprezentasaun Projetu husi Kanorin Manán-na’in sira (Inklui Espozisaun & Rezultadu) & Avaliasaun Juri.', 'Kanorin Manán-na’in Sira', 1],
      ['10:15', '10:30', 'Intervalu / Kafé Dader.', 'Partisipante Hotu'],
      ['10:30', '12:00', 'Kontinua atividade Aprezentasaun ba juri, kanorin no komunidade akadémiku no públiku hotu.', 'Komunidade Akadémiku & Públiku', 1],
      ['12:00', '13:00', 'HAAN MEUDIA / ALMOSU (Konfraternizasaun).', 'Partisipante & Konvidadu Hotu'],
      ['13:00', '13:30', 'Konvidadu Sira nia Entrada Ofisiál, Inu Nasionál & Reza Abertura (Misa).', 'Komisaun Lokál & KNTLU'],
      ['13:30', '14:15', 'EVENTU PRINSIPÁL 2 (Diskursu Sira):\n• Introdusaun husi Sek. Ezekutivu kona-ba LMSM 2026\n• Diskursu badak no benvindu hosi PAM M. Lautém\n• Diskursu husi Doadór & UNESCO\n• Diskursu husi Kyra Global\n• Diskursu finál husi Ministra Edukasaun', 'PAM Lautém / Dir. Edukasaun Lautém / SANTOS-Bayu-Undan / Ministériu Edukasaun', 1],
      ['14:15', '15:15', 'EVENTU PRINSIPÁL 3 (LOKRAIK): Entrega Prémiu Ba Manán-na’in Sira no Top 10.', 'KNTLU, PAM, SANTOS-Bayu-Undan, Dir. Edukasaun & Entidade Sira', 1],
      ['15:15', '15:30', 'Istória badak hosi Alumni ICIA 2026 (Grand Award) (Delegasaun Timor-Leste) – Kanorin & Manorin.', 'Reprezentante Kanorin, Prof/a. Zélia & Prof/a. Camelia'],
      ['15:30', '16:00', 'EVENTU PRINSIPÁL 5: Remata / Enserramentu Ofisiál LMSM 2026.', 'Exelénsia Ministra Edukasaun/KNTLU & Autoridade Munisipál', 1],
      ['16:00', '16:45', 'EVENTU PRINSIPÁL 4: Sesaun Foto Hamutuk.', 'KNTLU & Fotógrafu Ofisiál', 1],
      ['16:45', '17:30', 'Deskansa, Animasaun Lokál & Despedida husi Konvidadu sira (Konvidadu balun sei viajen tuir sira-nia programa).', 'Partisipante & Konvidadu Sira'],
      ['17:30', '18:30', 'Hariis & Preparasaun Kalan Amizade.', 'Partisipante Hotu'],
      ['18:30', '19:30', 'Deskansa & Tempu Livre / Preparasaun Ikus Kalan Amizade.', 'Partisipante Hotu'],
      ['19:30', '20:30', 'Jantár Enserramentu.', 'Partisipante & Konvidadu Hotu'],
      ['20:30', '22:00', 'KALAN AMIZADE (Friendship Night): Animasaun kulturál Lautém, múzika, no fahe esperiénsia hamutuk.', 'KNTLU & Kanorin Hotu', 1],
      ['22:00', '', 'Reza & Deskansa.', 'Partisipante Hotu']
    ] },
    { d: '2026-12-05', n: 4, wd: 'Sábadu, 5 Dezembru 2026', focus: 'Haloot Sasán, Despedida & Fila ba Dili', items: [
      ['05:30', '06:30', 'Hader & Hariis.', 'Partisipante Hotu'],
      ['06:30', '07:30', 'Matabixu Dader.', 'Partisipante Hotu'],
      ['07:30', '08:30', 'Haloot Sasán & Limpeza Jerál Fatin Dormitóriu/Eskola.', 'Partisipante & Ekipa Hotu'],
      ['08:30', '09:00', 'Sesaun Despedida Ofisiál ho Komisaun Lokál Lospalos.', 'KNTLU & Komisaun Lokál', 1],
      ['09:00', '', 'PARTIDA FILA MAI DILI BA PARTISIPANTE NO EKIPA HOTU (Konvidadu sira livre tuir programa rasik).', 'Partisipante & Ekipa Hotu', 1]
    ] }
  ];

  const css = document.createElement('style');
  css.textContent = `
  #agWrap{position:fixed;inset:0;z-index:45;background:var(--bg,#eef3f1);overflow:auto;-webkit-overflow-scrolling:touch;animation:fade .15s}
  #agWrap .agIn{max-width:860px;margin:0 auto;padding:12px 12px 40px}
  #agWrap .agTop{position:sticky;top:0;z-index:2;background:var(--brand,#0b5d55);color:#fff;border-radius:0 0 14px 14px;padding:10px 14px;display:flex;gap:10px;align-items:center;margin:-12px -12px 12px}
  #agWrap .agTop h2{flex:1;margin:0;font-size:17px}
  #agWrap .agTop button{background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.4);border-radius:8px;padding:7px 12px;font:600 14px system-ui;cursor:pointer}
  #agWrap .agInfo{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:14px;margin:0}
  #agWrap .agInfo dt{font-weight:700;color:var(--brand,#0b5d55)} #agWrap .agInfo dd{margin:0}
  #agWrap .agDays{display:flex;gap:8px;overflow-x:auto;padding:2px 0 10px}
  #agWrap .agDays button{flex:1 0 auto;min-width:118px;border:1.5px solid var(--brand,#0b5d55);background:#fff;color:var(--brand,#0b5d55);border-radius:12px;padding:8px 10px;font:600 14px system-ui;cursor:pointer;text-align:center;line-height:1.25}
  #agWrap .agDays button small{display:block;font-weight:500;font-size:12px;opacity:.85}
  #agWrap .agDays button.on{background:var(--brand,#0b5d55);color:#fff}
  #agWrap .agDays .tg{display:inline-block;background:#E2C875;color:#2B3612;border-radius:6px;padding:0 6px;font-size:11px;margin-left:4px}
  #agWrap .agFoc{margin:0 0 10px;font-size:14px}
  #agWrap .agIt{display:flex;gap:12px;padding:10px 0;border-top:1px solid var(--line,#d9e1de)} #agWrap .agIt:first-child{border-top:0}
  #agWrap .agT{flex:0 0 92px;font-weight:700;color:var(--brand,#0b5d55);font-variant-numeric:tabular-nums;font-size:14px}
  #agWrap .agB{flex:1;min-width:0} #agWrap .agA{font-size:15px;line-height:1.4} #agWrap .agR{font-size:13px;color:var(--muted,#56645f);margin-top:3px}
  #agWrap .agIt.k .agA{font-weight:700}
  #agWrap .agIt.k{background:linear-gradient(90deg,#f5f0dc,transparent);border-radius:8px;padding-left:8px;margin-left:-8px}
  #agWrap .agIt.past{opacity:.5}
  #agWrap .agIt.now{background:#dcefd9;border-radius:8px;padding-left:8px;margin-left:-8px;box-shadow:inset 4px 0 0 #1F7A3D;opacity:1}
  #agWrap .agNow{display:inline-block;background:#1F7A3D;color:#fff;border-radius:6px;padding:1px 7px;font-size:12px;font-weight:700;margin-left:6px;vertical-align:middle}
  #btnAjenda .agL{margin-left:4px}
  @media (max-width:520px){#btnAjenda .agL{display:none}#agWrap .agT{flex-basis:74px;font-size:13px}#agWrap .agTop h2{font-size:15px}}
  @media print{#agWrap{position:static}#agWrap .agTop button{display:none}}`;
  document.head.appendChild(css);

  // ── oras Dili (UTC+9) ──
  const dili = () => { const x = new Date(Date.now() + 9 * 3600e3); return { d: x.toISOString().slice(0, 10), m: x.getUTCHours() * 60 + x.getUTCMinutes() }; };
  const mins = s => { const p = String(s || '').split(':'); return p.length === 2 ? (+p[0]) * 60 + (+p[1]) : null; };
  const state = (day, it, nw) => {
    if (day.d !== nw.d) return day.d < nw.d ? 'past' : '';
    const a = mins(it[0]), b = it[1] ? mins(it[1]) : a + 60;
    return nw.m >= a && nw.m < b ? 'now' : nw.m >= b ? 'past' : '';
  };
  let cur = null, tick = null;
  const isAdm = () => S.token && S.boot && S.boot.role === 'ADMIN';

  function draw() {
    const w = document.getElementById('agWrap'); if (!w) return;
    const nw = dili(), day = AG.find(x => x.n === cur) || AG[0];
    w.innerHTML = `<div class="agIn">
      <div class="agTop"><h2>${L3(TX.title)}</h2><button id="agClose">${L3(TX.close)}</button></div>
      <div class="card top"><dl class="agInfo">
        <dt>📅 ${L3(TX.date)}</dt><dd>${E(INFO.date)}</dd>
        <dt>📍 ${L3(TX.place)}</dt><dd>${E(INFO.place)}</dd>
        <dt>🌿 ${L3(TX.field)}</dt><dd>${E(INFO.field)}</dd>
        <dt>👥 ${L3(TX.who)}</dt><dd>${E(INFO.who)}</dd>
        <dt>🔬 ${L3(TX.theme)}</dt><dd>${E(INFO.theme)}</dd></dl>
        ${isAdm() ? `<div style="margin-top:12px"><button class="btn ghost sm" id="agPdf">${L3(TX.pdf)}</button></div>` : ''}</div>
      <div class="agDays">${AG.map(x => `<button data-agd="${x.n}" class="${x.n === day.n ? 'on' : ''}">LORON ${x.n}${x.d === nw.d ? `<span class="tg">${L3(TX.today)}</span>` : ''}<small>${E(x.wd.replace(/ 2026$/, ''))}</small></button>`).join('')}</div>
      <div class="card"><p class="agFoc"><b>${L3(TX.focus)}:</b> ${E(day.focus)}</p>
        ${day.items.map(it => { const st = state(day, it, nw);
          return `<div class="agIt ${it[4] ? 'k' : ''} ${st}"><div class="agT">${E(it[0])}${it[1] ? ' – ' + E(it[1]) : ''}</div>
            <div class="agB"><div class="agA">${E(it[2]).replace(/\n/g, '<br>')}${st === 'now' ? `<span class="agNow">● ${L3(TX.now)}</span>` : ''}</div>
            <div class="agR">👤 ${E(it[3])}</div></div></div>`; }).join('')}</div>
      <p class="muted" style="text-align:center;font-size:13px">${L3(TX.note)}<br>Komisaun Nasionál Timor-Leste ba UNESCO (KNTLU)</p></div>`;
    document.getElementById('agClose').onclick = close;
    w.querySelectorAll('[data-agd]').forEach(b => b.onclick = () => { cur = +b.dataset.agd; draw(); w.scrollTop = 0; });
    const pb = document.getElementById('agPdf'); if (pb) pb.onclick = pdf;
    const n = w.querySelector('.agIt.now'); if (n && !w.__scrolled) { w.__scrolled = true; setTimeout(() => n.scrollIntoView({ block: 'center' }), 50); }
  }
  function open() {
    const nw = dili(), td = AG.find(x => x.d === nw.d);
    cur = td ? td.n : (nw.d > AG[AG.length - 1].d ? AG[AG.length - 1].n : AG[0].n);
    let w = document.getElementById('agWrap');
    if (!w) { w = document.createElement('div'); w.id = 'agWrap'; document.body.appendChild(w); }
    w.__scrolled = false; document.body.style.overflow = 'hidden';
    draw(); clearInterval(tick); tick = setInterval(draw, 60000);
  }
  function close() {
    clearInterval(tick); const w = document.getElementById('agWrap'); if (w) w.remove(); document.body.style.overflow = '';
  }
  async function pdf() {
    const b = document.getElementById('agPdf'); if (!b) return; b.disabled = true; b.textContent = L3(TX.wait);
    try {
      const r = await api('getAgendaPdf');
      if (!r || !r.b64) { toast(L3(TX.pdfNo)); return; }
      const bin = atob(r.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u8], { type: 'application/pdf' }));
      a.download = /\.pdf$/i.test(r.name || '') ? r.name : (r.name || 'AJENDA ATIVIDADE LMSM 2026') + '.pdf';
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    } catch (e) { /* api() hatudu ona erru */ }
    finally { const x = document.getElementById('agPdf'); if (x) { x.disabled = false; x.textContent = L3(TX.pdf); } }
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('agWrap')) close(); });

  // ── butaun iha header (hatudu hanesan butaun ↻: hafoin login de'it) ──
  const ref = document.getElementById('btnRefresh');
  if (!ref || document.getElementById('btnAjenda')) return;
  ref.insertAdjacentHTML('beforebegin', `<button class="hbtn hide" id="btnAjenda" title="Ajenda LMSM 2026">📅<span class="agL"></span></button>`);
  const btn = document.getElementById('btnAjenda');
  const hdr = document.querySelector('header');
  const off = () => ref.classList.contains('hide') || (hdr && hdr.classList.contains('hide')) || !S.token;
  const sync = () => { btn.classList.toggle('hide', ref.classList.contains('hide')); btn.querySelector('.agL').textContent = L3(TX.btn); if (off()) close(); };
  btn.onclick = open;
  new MutationObserver(sync).observe(ref, { attributes: true, attributeFilter: ['class'] });
  if (hdr) new MutationObserver(sync).observe(hdr, { attributes: true, attributeFilter: ['class'] });   // logout / sesaun remata → taka ajenda
  const ls = document.getElementById('langSel'); if (ls) ls.addEventListener('change', () => setTimeout(() => { sync(); if (document.getElementById('agWrap')) draw(); }, 0));
  sync();
})();
