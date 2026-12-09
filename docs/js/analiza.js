/* LMSM – Interpretasaun no análize dadus automátiku (Tetun / English).
   Kalkula hotu husi dadus loos (Projetu, Partisipante, Edisaun) – la iha tekstu "inventa". Uza iha browser no Node. */
(function (root) {
  'use strict';
  const MUN14 = ['Aileu', 'Ainaro', 'Ataúro', 'Baucau', 'Bobonaro', 'Covalima', 'Dili', 'Ermera', 'Lautém', 'Liquiça', 'Manatuto', 'Manufahi', 'RAEOA', 'Viqueque'];
  const PASA = ['PASA', 'TOP 10', "MANÁN-NA'IN"];
  const nk = v => String(v == null ? '' : v).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const dixN = v => /fizik|fisic/.test(nk(v)) ? 'Fízika' : (v || '–');
  const munN = v => { const k = nk(v); return MUN14.find(m => nk(m) === k) || (k === 'oe cusse' || k === 'oecussi' ? 'RAEOA' : (v || '–')); };
  const cnt = (rows, fn) => rows.reduce((m, r) => { const k = fn(r); if (k != null && k !== '') m[k] = (m[k] || 0) + 1; return m; }, {});
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
  const pc = (a, b) => b ? Math.round(1000 * a / b) / 10 : 0;
  const isEval = p => PASA.indexOf(String(p.rezultadu)) > -1 || (String(p.rezultadu) === 'LA PASA' && !/la.?kualifika|rejistu de.it/i.test(String(p.nota || '')));
  const isPasa = p => PASA.indexOf(String(p.rezultadu)) > -1;
  const nf = (n, lang) => (Number(n) || 0).toLocaleString(lang === 'en' ? 'en-US' : 'pt-PT');
  const list = (arr, lang) => arr.length <= 1 ? arr.join('') : arr.slice(0, -1).join(', ') + (lang === 'en' ? ' and ' : ' no ') + arr[arr.length - 1];

  const EN = { 'Fízika': 'Physics', 'Matemátika': 'Mathematics', 'Kímika': 'Chemistry', 'Biolojia': 'Biology', 'Jeolojia': 'Geology', 'Teknolojia': 'Technology', 'Seluk': 'Other',
    'Ensinu Báziku': 'Basic Education', 'Ensinu Sekundáriu': 'Secondary Education', 'Universitáriu': 'University', 'Kanorin': 'Students', 'Manorin': 'Teachers', 'Júri': 'Jury',
    'OC': 'Organizing Committee', 'Konvidadu': 'Guests', 'Voluntáriu': 'Volunteers', 'Staff TLNCU': 'TLNCU staff', 'PASA': 'Passed', 'LA PASA': 'Not passed', 'TOP 10': 'TOP 10', "MANÁN-NA'IN": 'Winner', 'Feto': 'Female', 'Mane': 'Male' };
  const tr = (v, lang) => lang === 'en' && EN[v] ? EN[v] : v;
  function analyze(o) {
    const lang = o.lang === 'en' ? 'en' : 'tet', T = (tet, en) => lang === 'en' ? en : tet, N = n => nf(n, lang), W = v => tr(v, lang);
    const t = String(o.t || ''), P0 = o.P || [], A0 = o.A || [], E = o.E || [];
    const P = t ? P0.filter(p => String(p.tinan) === t) : P0, A = t ? A0.filter(a => String(a.tinan) === t) : A0;
    const Ev = P.filter(isEval), Pa = P.filter(isPasa), kan = A.filter(a => a.kategoria === 'Kanorin'), man = A.filter(a => a.kategoria === 'Manorin');
    const fem = kan.filter(a => a.seksu === 'Feto').length, mal = kan.filter(a => a.seksu === 'Mane').length;
    const esk = new Set(P.map(p => nk(p.eskola)).filter(String)), muns = new Set(P.map(p => munN(p.munisipiu)).filter(m => m !== '–'));
    const K = { tinan: t, projetu: P.length, avalia: Ev.length, pasa: Pa.length, top10: P.filter(p => p.rezultadu === 'TOP 10' || p.rezultadu === "MANÁN-NA'IN").length,
      laKualifika: P.length - Ev.length, partisipante: A.length, kanorin: kan.length, manorin: man.length, feto: fem, mane: mal, eskola: esk.size, munisipiu: muns.size,
      taxaPasa: pc(Pa.length, Ev.length), fetoPc: pc(fem, fem + mal) };
    const notes = {}, F = [], R = [];
    // ── Rezultadu ──
    if (P.length) {
      notes.rez = Ev.length < P.length
        ? T(`Husi projetu ${N(P.length)} ne'ebé rejistu, ${N(Ev.length)} (${pc(Ev.length, P.length)}%) tama avaliasaun júri. Husi sira ne'e, ${N(Pa.length)} pasa (${K.taxaPasa}%), inklui ${N(K.top10)} TOP 10. Projetu ${N(K.laKualifika)} la kualifika ba avaliasaun.`,
          `Of the ${N(P.length)} registered projects, ${N(Ev.length)} (${pc(Ev.length, P.length)}%) were evaluated by the jury. Of these, ${N(Pa.length)} passed (${K.taxaPasa}%), including ${N(K.top10)} in the TOP 10. ${N(K.laKualifika)} projects did not qualify for evaluation.`)
        : T(`Husi projetu ${N(P.length)} ne'ebé avalia, ${N(Pa.length)} pasa (${K.taxaPasa}%), inklui ${N(K.top10)} TOP 10; ${N(P.length - Pa.length)} la pasa.`,
          `Of the ${N(P.length)} evaluated projects, ${N(Pa.length)} passed (${K.taxaPasa}%), including ${N(K.top10)} in the TOP 10; ${N(P.length - Pa.length)} did not pass.`);
      F.push(notes.rez);
    }
    // ── Dixiplina ──
    const dx = top(cnt(P, p => W(dixN(p.dixiplina))));
    if (dx.length) {
      const evD = {}; Ev.forEach(p => { const d = W(dixN(p.dixiplina)); evD[d] = evD[d] || { e: 0, p: 0 }; evD[d].e++; if (isPasa(p)) evD[d].p++; });
      const rates = Object.entries(evD).filter(x => x[1].e >= 3).map(x => [x[0], pc(x[1].p, x[1].e), x[1].e]).sort((a, b) => b[1] - a[1]);
      notes.dix = T(`${dx[0][0]} mak dixiplina ho projetu barak liu (${N(dx[0][1])}; ${pc(dx[0][1], P.length)}%)`, `${dx[0][0]} has the most projects (${N(dx[0][1])}; ${pc(dx[0][1], P.length)}%)`) +
        (dx.length > 1 ? T(`, tuir mai ${dx[1][0]} (${N(dx[1][1])})`, `, followed by ${dx[1][0]} (${N(dx[1][1])})`) : '') +
        (dx.length > 2 ? T(`. ${dx[dx.length - 1][0]} mak ki'ik liu (${N(dx[dx.length - 1][1])}).`, `. ${dx[dx.length - 1][0]} has the fewest (${N(dx[dx.length - 1][1])}).`) : '.') +
        (rates.length > 1 ? T(` Taxa pasa aas liu iha ${rates[0][0]} (${rates[0][1]}%), ki'ik liu iha ${rates[rates.length - 1][0]} (${rates[rates.length - 1][1]}%).`,
          ` The highest pass rate is in ${rates[0][0]} (${rates[0][1]}%), the lowest in ${rates[rates.length - 1][0]} (${rates[rates.length - 1][1]}%).`) : '');
      F.push(notes.dix);
      const small = dx.filter(x => pc(x[1], P.length) < 10).map(x => x[0]);
      if (small.length) R.push(T(`Promove liu tan dixiplina ${list(small, lang)} (${small.length > 1 ? 'kada ida ' : ''}menus husi 10% husi projetu) liuhusi formasaun manorin no ezemplu tópiku.`,
        `Promote ${list(small, lang)} further (${small.length > 1 ? 'each ' : ''}under 10% of projects) through teacher training and example topics.`));
    }
    // ── Nivel ──
    const nv = top(cnt(P, p => p.nivel ? W(p.nivel) : null));
    if (nv.length) {
      const evN = {}; Ev.forEach(p => { const k = p.nivel ? W(p.nivel) : '–'; evN[k] = evN[k] || { e: 0, p: 0 }; evN[k].e++; if (isPasa(p)) evN[k].p++; });
      notes.niv = T('Projetu tuir nivel: ', 'Projects by level: ') + nv.map(x => `${x[0]} ${N(x[1])} (${pc(x[1], P.length)}%` + (evN[x[0]] && evN[x[0]].e ? T(`, taxa pasa ${pc(evN[x[0]].p, evN[x[0]].e)}%`, `, pass rate ${pc(evN[x[0]].p, evN[x[0]].e)}%`) : '') + ')').join('; ') + '.';
      F.push(notes.niv);
    }
    // ── Partisipante / seksu ──
    if (A.length) {
      const kt = top(cnt(A, a => a.kategoria ? W(a.kategoria) : null));
      notes.kat = T(`Partisipante hamutuk ${N(A.length)}: `, `${N(A.length)} participants in total: `) + kt.map(x => `${x[0]} ${N(x[1])} (${pc(x[1], A.length)}%)`).join(', ') + '.' +
        (man.length && kan.length ? T(` Ratio kanorin ba manorin mak ${(kan.length / man.length).toFixed(1)} : 1.`, ` The student-to-teacher ratio is ${(kan.length / man.length).toFixed(1)} : 1.`) : '');
      F.push(notes.kat);
    }
    if (fem + mal) {
      notes.sex = T(`Kanorin feto ${N(fem)} (${K.fetoPc}%) no mane ${N(mal)} (${pc(mal, fem + mal)}%).`, `Female students: ${N(fem)} (${K.fetoPc}%); male students: ${N(mal)} (${pc(mal, fem + mal)}%).`) +
        (K.fetoPc >= 50 ? T(' Partisipasaun feto boot liu mane – sinál pozitivu ba igualdade jéneru iha siénsia.', ' Female participation exceeds male – a positive sign for gender equality in science.')
          : T(' Partisipasaun feto sei ki\'ik liu mane.', ' Female participation is still lower than male.'));
      F.push(notes.sex);
      if (K.fetoPc < 45) R.push(T('Halo kampaña espesífiku ba kanorin feto (ex. mentora feto, kategoria espesiál).', 'Run targeted outreach for female students (e.g. women mentors, a special category).'));
    }
    // ── Munisípiu ──
    const mn = top(cnt(P, p => munN(p.munisipiu)));
    if (mn.length) {
      const miss = MUN14.filter(m => !muns.has(m));
      notes.mun = T(`Projetu mai husi munisípiu ${N(muns.size)} husi 14. ${mn[0][0]} mak barak liu (${N(mn[0][1])}; ${pc(mn[0][1], P.length)}%)`, `Projects came from ${N(muns.size)} of 14 municipalities. ${mn[0][0]} had the most (${N(mn[0][1])}; ${pc(mn[0][1], P.length)}%)`) +
        (mn.length > 2 ? T(`, tuir mai ${mn[1][0]} (${N(mn[1][1])}) no ${mn[2][0]} (${N(mn[2][1])}).`, `, followed by ${mn[1][0]} (${N(mn[1][1])}) and ${mn[2][0]} (${N(mn[2][1])}).`) : '.') +
        (miss.length ? T(` Munisípiu la partisipa: ${list(miss, lang)}.`, ` Municipalities not participating: ${list(miss, lang)}.`) : T(' Munisípiu hotu partisipa.', ' All municipalities took part.'));
      F.push(notes.mun);
      if (pc(mn[0][1], P.length) > 35) R.push(T(`Projetu ${pc(mn[0][1], P.length)}% mai husi ${mn[0][0]}: hasa'e sosializasaun iha munisípiu seluk atu ekilíbriu.`, `${pc(mn[0][1], P.length)}% of projects came from ${mn[0][0]}: increase outreach in other municipalities for balance.`));
      if (miss.length) R.push(T(`Halo sosializasaun direta ba eskola iha ${list(miss, lang)} antes rejistu LMSM tinan oin.`, `Visit schools in ${list(miss, lang)} directly before next year's registration.`));
    }
    // ── Eskola ──
    if (esk.size) {
      const es = top(cnt(P, p => p.eskola || null)), esP = top(cnt(Pa, p => p.eskola || null));
      notes.esk = T(`Eskola/instituisaun ${N(esk.size)} partisipa; média projetu ${(P.length / esk.size).toFixed(1)} kada eskola. Projetu barak liu: ${es[0][0]} (${N(es[0][1])}).`,
        `${N(esk.size)} schools/institutions took part, averaging ${(P.length / esk.size).toFixed(1)} projects each. Most projects: ${es[0][0]} (${N(es[0][1])}).`) +
        (esP.length ? T(` Projetu pasa barak liu: ${esP[0][0]} (${N(esP[0][1])}).`, ` Most passing projects: ${esP[0][0]} (${N(esP[0][1])}).`) : '');
      F.push(notes.esk);
    }
    // ── Istória / tendénsia ──
    const H = E.filter(r => (r.projetu || r.partisipante)).sort((a, b) => a.tinan - b.tinan);
    if (H.length > 1) {
      const cur = H.find(r => String(r.tinan) === t) || H[H.length - 1], prev = H.filter(r => r.tinan < cur.tinan).pop();
      const ch = (a, b) => b ? Math.round(100 * (a - b) / b) : null, fmtCh = c => (c > 0 ? '+' : '') + c + '%';
      notes.ist = T(`Iha dadus ba tinan ${list(H.map(r => String(r.tinan)), lang)}.`, `Data are available for ${list(H.map(r => String(r.tinan)), lang)}.`);
      if (prev) {
        const cp = ch(cur.projetu, prev.projetu), ca = ch(cur.partisipante, prev.partisipante);
        if (cp !== null && cur.projetu && prev.projetu) notes.ist += T(` Kompara ho ${prev.tinan}, projetu ${fmtCh(cp)} (${N(prev.projetu)} → ${N(cur.projetu)})`, ` Compared with ${prev.tinan}, projects changed ${fmtCh(cp)} (${N(prev.projetu)} → ${N(cur.projetu)})`);
        if (ca !== null && cur.partisipante && prev.partisipante) notes.ist += T(` no partisipante ${fmtCh(ca)} (${N(prev.partisipante)} → ${N(cur.partisipante)}).`, ` and participants ${fmtCh(ca)} (${N(prev.partisipante)} → ${N(cur.partisipante)}).`);
      }
      F.push(notes.ist);
    }
    if (K.taxaPasa && K.taxaPasa < 50) R.push(T('Taxa pasa menus husi 50%: fó workshop métodu sientífiku ba manorin antes rejistu.', 'Pass rate is below 50%: hold scientific-method workshops for teachers before registration.'));
    if (K.laKualifika && pc(K.laKualifika, P.length) > 25) R.push(T(`Projetu ${pc(K.laKualifika, P.length)}% la kualifika: publika kritériu kualifikasaun no ezemplu dokumentu iha formuláriu rejistu.`, `${pc(K.laKualifika, P.length)}% of projects did not qualify: publish the qualification criteria and a sample document in the registration form.`));
    const concl = P.length ? T(`LMSM ${t} hetan projetu ${N(P.length)} husi eskola ${N(esk.size)} iha munisípiu ${N(muns.size)}, ho partisipante ${N(A.length)}. Taxa pasa iha avaliasaun júri mak ${K.taxaPasa}% no kanorin feto ${K.fetoPc}%.`,
      `LMSM ${t} received ${N(P.length)} projects from ${N(esk.size)} schools in ${N(muns.size)} municipalities, with ${N(A.length)} participants. The jury pass rate was ${K.taxaPasa}% and ${K.fetoPc}% of students were female.`) : '';
    return { lang, kpi: K, notes, findings: F, recs: R, conclusion: concl };
  }
  const api = { analyze, tr, isEval, isPasa, dixN, munN, MUN14 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LMSM_A = api;
})(typeof window !== 'undefined' ? window : this);
