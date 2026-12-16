/* LMSM – Poster Anúnsiu Rezultadu (12-12-2026).
   1) Poster finál ofisiál (imajen, tinan ne'ebé iha) – públiku, hatudu iha aplikasaun no Sentru Dadus.
   2) Jera automátiku: poster rezultadu + lista tópiku pasa (pájina barak) husi dadus Sentru Dadus, ho dezeñu hanesan poster ofisiál.
   Uza iha index.html (tab 🏆 Poster, Admin / KO) no dadus.html (⚡ Jera Automátiku).
   API: window.LMSM_PR.open({ api, lang, year }) · window.LMSM_PR.openFinal(year, lang)
   Dadus: dadusDashboard, dadusLista('Edisaun' | 'Projetu' | 'Partisipante') – Admin no KO de'it (servidór kontrola).
   KO: haree de'it – oc-haree-deit.js subar no bloke download / imprime. */
(function () {
  'use strict';
  if (window.LMSM_PR) return;

  // ── poster finál ofisiál (imajen fixu) ──
  const FINAL = {
    2026: { data: '23 Novembru 2026', img: [1, 2, 3, 4, 5].map(i => 'img/rezultadu-2026/anunsiu-rezultadu-2026-' + i + '.jpg'),
      // poster ofisiál (rekapitulasaun eventu, A3) – iha naran no foto kanorin → servidór fó de'it ba Admin / KO (getPosterOfisial)
      ofisial: ['tet', 'en', 'pt'] }
  };
  const LOGOS = ['img/moe.png', 'img/tlncu.png', 'img/santos.png', 'img/bayu-undan.png'], WM = 'img/lmsm.png';
  const W = 1080, H = 1350, K = 2;                       // unidade dezeñu 1080 × 1350 (4:5); rai ho rezolusaun dala 2

  // ── lian (UI de'it; poster rasik iha Tetun – dokumentu ofisiál) ──
  const TX = {
    title: ['📢 Poster Anúnsiu Rezultadu', '📢 Results announcement poster', '📢 Cartaz de anúncio de resultados'],
    btnPs: ['🏁 Poster finál · Jera automátiku', '🏁 Final posters · Auto-generate', '🏁 Cartazes finais · Gerar'],
    tabFinal: ['🏁 Poster finál ofisiál', '🏁 Official final poster', '🏁 Cartaz final oficial'],
    tabGen: ['⚡ Jera automátiku', '⚡ Auto-generate', '⚡ Gerar automaticamente'],
    year: ['Tinan', 'Year', 'Ano'], close: ['✕ Taka', '✕ Close', '✕ Fechar'],
    finalHint: ['Poster no lista ofisiál ne\'ebé Komisaun Organizadora publika. Klik imajen atu haree boot.', 'The official poster and list published by the Organizing Committee. Tap an image to view it large.', 'O cartaz e a lista oficiais publicados pela Comissão Organizadora. Toque numa imagem para a ver em grande.'],
    noFinal: ['Seidauk iha poster finál ofisiál ba tinan ne\'e. Uza ⚡ Jera automátiku.', 'There is no official final poster for this year yet. Use ⚡ Auto-generate.', 'Ainda não há cartaz final oficial para este ano. Use ⚡ Gerar automaticamente.'],
    genHint: ['Númeru hotu mai husi Sentru Dadus: tópiku avalia ona = PASA, TOP 10 ka La pasa. Testu iha kaixa sira bele hadi’a, depois klik 🔄.', 'All figures come from the Data Centre: evaluated topics = PASA, TOP 10 or Did not pass. You can edit the text boxes, then tap 🔄.', 'Todos os números vêm do Centro de Dados: tópicos avaliados = PASA, TOP 10 ou Não aprovado. Pode editar as caixas de texto e tocar em 🔄.'],
    lugar: ['Fatin iha títulu (munisípiu)', 'Place in the heading (municipality)', 'Local no título (município)'],
    tema: ['Tema', 'Theme', 'Tema'], data: ['Data eventu', 'Event date', 'Data do evento'], fatin: ['Fatin eventu', 'Venue', 'Local do evento'],
    kampo: ['Estudu kampo (opsionál)', 'Field study (optional)', 'Estudo de campo (opcional)'], msg: ['Mensajen', 'Message', 'Mensagem'],
    foot: ['Rodapé', 'Footer', 'Rodapé'], regen: ['🔄 Kria fali', '🔄 Regenerate', '🔄 Gerar de novo'],
    pdf: ['⬇ PDF (pájina hotu)', '⬇ PDF (all pages)', '⬇ PDF (todas as páginas)'], print: ['🖨 Imprime', '🖨 Print', '🖨 Imprimir'],
    png: ['⬇ PNG', '⬇ PNG', '⬇ PNG'], loading: ['Foti dadus…', 'Loading data…', 'A carregar dados…'], making: ['Kria poster…', 'Creating posters…', 'A criar cartazes…'],
    none: ['Laiha tópiku avalia ona ba tinan ne\'e iha Sentru Dadus.', 'There are no evaluated topics for this year in the Data Centre.', 'Não há tópicos avaliados para este ano no Centro de Dados.'],
    page: ['Pájina', 'Page', 'Página'],
    syncT: ['🔄 Sentru Dadus = dadus ofisiál', '🔄 Data Centre = official data', '🔄 Centro de Dados = dados oficiais'],
    syncH: ['Troka grava tinan ne\'e iha Sentru Dadus tuir lista ofisiál: kanorin no manorin (Lista Partisipante ofisiál husi formuláriu rejistrasaun), rezultadu juri no Top 10. Ema ne\'ebé la iha lista ka rejista dala rua ba Lixu. Haree mudansa hotu uluk molok rai.', 'Replaces this year\'s Data Centre records with the official list: students and teachers (official participant list from the registration form), jury results and the Top 10. People not on the list or registered twice go to Lixu. You see every change before saving.', 'Substitui os registos deste ano pela lista oficial: alunos e professores, resultados do júri e Top 10. Quem não está na lista ou está duplicado vai para o Lixo. Vê todas as alterações antes de guardar.'],
    syncB: ['🔄 Haree no troka ba dadus ofisiál', '🔄 Preview and replace with official data', '🔄 Pré-visualizar e substituir'], icia: ['Hatudu logo ICIA (parseiru internasionál)', 'Show the ICIA logo (international partner)', 'Mostrar o logótipo ICIA (parceiro internacional)'],
    src: ['Fonte dadus', 'Data source', 'Fonte dos dados'], srcOf: ['✅ Ofisiál finál', '✅ Official final', '✅ Oficial final'], srcDb: ['🗂️ Sentru Dadus agora', '🗂️ Data Centre now', '🗂️ Centro de Dados agora'],
    cmpT: ['🔍 Kompara Sentru Dadus ho dadus ofisiál', '🔍 Compare the Data Centre with official data', '🔍 Comparar o Centro de Dados com os dados oficiais'],
    cmpOk: ['✅ Sentru Dadus hanesan ho dadus ofisiál.', '✅ The Data Centre matches the official data.', '✅ O Centro de Dados coincide com os dados oficiais.'],
    cmpFix: ['🔧 Hadi’a ekipa Top 10 iha Sentru Dadus tuir ofisiál', '🔧 Fix the Top 10 teams in the Data Centre to match', '🔧 Corrigir as equipas do Top 10 no Centro de Dados'],
    cmpExtra: ['la iha formuláriu rejistrasaun', 'not in the registration form', 'não está no formulário de inscrição'], cmpMiss: ['falta iha Sentru Dadus', 'missing from the Data Centre', 'falta no Centro de Dados'],
    edT: ['✏️ Haree no hadi’a dadus poster (molok imprime)', '✏️ Review and edit poster data (before printing)', '✏️ Rever e editar os dados do cartaz (antes de imprimir)'],
    edH: ['Dadus mai husi Sentru Dadus. Se iha buat sala, hadi’a iha ne\'e → 🔄 Aplika. Mudansa ne\'e ba poster de\'it; atu hadi’a mós iha dokumentu hotu (aplikasaun, website, Drive), klik 💾 Rai iha Sentru Dadus.', 'Data comes from the Data Centre. If something is wrong, fix it here → 🔄 Apply. These changes affect the poster only; to fix it in every document (app, website, Drive), tap 💾 Save to the Data Centre.', 'Os dados vêm do Centro de Dados. Se algo estiver errado, corrija aqui → 🔄 Aplicar. As alterações afetam só o cartaz; para corrigir em todos os documentos (aplicação, site, Drive), toque em 💾 Guardar no Centro de Dados.'],
    edNum: ['Númeru', 'Figures', 'Números'], edT10: ['Top 10', 'Top 10', 'Top 10'], edLis: ['Lista tópiku pasa', 'List of passed topics', 'Lista de tópicos aprovados'],
    edApl: ['🔄 Aplika ba poster', '🔄 Apply to poster', '🔄 Aplicar ao cartaz'], edRes: ['↺ Fila ba dadus Sentru Dadus', '↺ Back to Data Centre data', '↺ Voltar aos dados do Centro'],
    edSave: ['💾 Rai iha Sentru Dadus (atualiza dokumentu hotu)', '💾 Save to the Data Centre (updates every document)', '💾 Guardar no Centro de Dados (atualiza todos os documentos)'],
    edSaving: ['💾 Rai hela…', '💾 Saving…', '💾 A guardar…'], edSaved: ['✅ Rai ona iha Sentru Dadus. Poster, lista no dokumentu sira atualiza ona.', '✅ Saved to the Data Centre. Posters, lists and documents are updated.', '✅ Guardado no Centro de Dados. Cartazes, listas e documentos atualizados.'],
    edNone: ['Laiha mudansa atu rai.', 'No changes to save.', 'Sem alterações para guardar.'], edOv: ['✏️ Poster uza mudansa ne\'ebé seidauk rai iha Sentru Dadus', '✏️ This poster uses changes not yet saved to the Data Centre', '✏️ Este cartaz usa alterações ainda não guardadas no Centro de Dados'],
    edNm: ['Naran kanorin (ida kada liña)', 'Student names (one per line)', 'Nomes dos alunos (um por linha)'], edPostu: ['Postu: ba poster de\'it', 'Post: poster only', 'Posto: só no cartaz'],
    pvT: ['👁 Haree uluk molok imprime', '👁 Preview before printing', '👁 Pré-visualizar antes de imprimir'], pvEd: ['✏️ Hadi’a', '✏️ Edit', '✏️ Editar'],
    pvOk: ['🖨 Imprime agora', '🖨 Print now', '🖨 Imprimir agora'], pvPdf: ['⬇ Rai PDF agora', '⬇ Save PDF now', '⬇ Guardar PDF agora'],
    drvAuto: ['☁️ Kópia iha Drive atualiza automátiku', '☁️ Drive copy updated automatically', '☁️ Cópia no Drive atualizada automaticamente'],
    tabSaved: ['🗂️ Poster rai ona', '🗂️ Saved posters', '🗂️ Cartazes guardados'],
    savedAt: ['💾 Poster ikus ne\'ebé jera iha aparellu ne\'e', '💾 Last poster generated on this device', '💾 Último cartaz gerado neste dispositivo'],
    savedHint: ['Klik 🔄 atu kria fali ho dadus foun.', 'Tap 🔄 to regenerate with the latest data.', 'Toque em 🔄 para gerar de novo com os dados mais recentes.'],
    autoSaved: ['💾 Rai automátiku iha aparellu ne\'e (testu, foto no poster).', '💾 Saved automatically on this device (text, photos and poster).', '💾 Guardado automaticamente neste dispositivo (texto, fotos e cartaz).'],
    drive: ['☁️ Rai iha Drive', '☁️ Save to Drive', '☁️ Guardar no Drive'], driving: ['☁️ Rai hela…', '☁️ Saving…', '☁️ A guardar…'],
    driveOk: ['✅ Rai ona iha Drive (folder "Poster Jeradu LMSM"). Haree iha 🗂️ Poster rai ona.', '✅ Saved to Drive (folder "Poster Jeradu LMSM"). See 🗂️ Saved posters.', '✅ Guardado no Drive (pasta "Poster Jeradu LMSM"). Veja 🗂️ Cartazes guardados.'],
    clrPh: ['🗑️ Hamoos foto', '🗑️ Remove photos', '🗑️ Remover fotos'],
    svNone: ['Seidauk iha poster rai iha Drive. Jera poster ida, depois klik ☁️ Rai iha Drive.', 'No posters saved to Drive yet. Generate a poster, then tap ☁️ Save to Drive.', 'Ainda não há cartazes guardados no Drive. Gere um cartaz e toque em ☁️ Guardar no Drive.'],
    svHint: ['Poster ne\'ebé rai iha Google Drive – bele haree no download fali husi aplikasaun ka Sentru Dadus, iha komputadór ka telefone saida de\'it.', 'Posters saved to Google Drive – view and download them again from the app or the Data Centre, on any computer or phone.', 'Cartazes guardados no Google Drive – veja e transfira-os de novo a partir da aplicação ou do Centro de Dados, em qualquer computador ou telemóvel.'],
    view: ['👁 Haree', '👁 View', '👁 Ver'], del: ['🗑️', '🗑️', '🗑️'], delQ: ['Hamoos poster ne\'e husi Drive?', 'Delete this poster from Drive?', 'Eliminar este cartaz do Drive?'], plang: ['Lian poster', 'Poster language', 'Língua do cartaz'],
    kind: ['Tipu poster', 'Poster type', 'Tipo de cartaz'],
    kAn: ['📢 Anúnsiu rezultadu', '📢 Results announcement', '📢 Anúncio de resultados'],
    kRe: ['🏅 Poster finál – rekapitulasaun', '🏅 Final poster – recap', '🏅 Cartaz final – resumo'],
    kKa: ['🗓️ Poster finál – kalendáriu no fatin', '🗓️ Final poster – calendar and venue', '🗓️ Cartaz final – calendário e local'],
    kReH: ['Hanesan poster ofisiál: númeru, dalan ba manán-na\'in, loron eventu, impaktu no Top 10 (ho naran kanorin).', 'Like the official poster: figures, road to the winners, event days, impact and the Top 10 (with students\' names).', 'Como o cartaz oficial: números, caminho até aos vencedores, dias do evento, impacto e Top 10 (com nomes dos alunos).'],
    kKaH: ['Kalendáriu ho data no fatin eventu (hanesan poster "National Selection Calendar").', 'A calendar with the event dates and venue (like a "National Selection Calendar" poster).', 'Calendário com as datas e o local do evento (como um cartaz "National Selection Calendar").'],
    ed: ['Edisaun ba- (númeru)', 'Edition number', 'N.º da edição'], nota: ['Liña destaka (★)', 'Highlight line (★)', 'Linha de destaque (★)'],
    kampoN: ['Partisipante estudu kampu (númeru)', 'Field study participants (number)', 'Participantes no estudo de campo (n.º)'],
    kontaktu: ['Kontaktu (email · website · telefone)', 'Contact (email · website · phone)', 'Contacto (email · website · telefone)'],
    titulu: ['Títulu', 'Title', 'Título'], banner: ['Testu banner', 'Banner text', 'Texto da faixa'],
    tl: ['Kalendáriu – liña ida kada atividade: data | títulu | detalle', 'Calendar – one line per activity: date | title | details', 'Calendário – uma linha por atividade: data | título | detalhes'],
    fotos: ['Foto (opsionál, to\'o 8, husi komputadór/telefone; ida uluk = foto boot)', 'Photos (optional, up to 8, from this device; first = main photo)', 'Fotos (opcional, até 8, deste dispositivo; a primeira = foto principal)'],
    fotosN: ['foto hili ona', 'photos selected', 'fotos escolhidas'], ofH: ['🏅 Tópiku 10 Klasifikasaun Di\'ak', '🏅 Top 10 best-ranked topics', '🏅 Os 10 tópicos mais bem classificados'], anH: ['📢 Anúnsiu rezultadu', '📢 Results announcement', '📢 Anúncio de resultados'],
    ofHint: ['Poster rekapitulasaun eventu (A3). 🔒 Iha naran no foto kanorin – Admin no KO de\'it mak haree. PDF ba imprime (Admin).', 'Event recap poster (A3). 🔒 It shows students\' names and photos – visible to Admins and the OC only. PDF for printing (Admin).', 'Cartaz de resumo do evento (A3). 🔒 Mostra nomes e fotos de alunos – visível só para Administradores e CO. PDF para imprimir (Admin).'],
    ofLock: ['🔒 Poster "Tópiku 10 Klasifikasaun Di\'ak" iha naran no foto kanorin, ne\'e duni hatudu de\'it ba Admin no Komisaun Organizadora. Tama ho login atu haree.', '🔒 The "Top 10 best-ranked topics" poster shows students\' names and photos, so it is shown only to Admins and the Organizing Committee. Log in to view it.', '🔒 O cartaz "Os 10 tópicos mais bem classificados" mostra nomes e fotos de alunos, por isso só é mostrado a Administradores e à Comissão Organizadora. Inicie sessão para o ver.'],
    LN: ['Tetun|English|Português', 'Tetun|English|Portuguese', 'Tétum|Inglês|Português'], pub: ['📢 Rezultadu LMSM', '📢 LMSM results', '📢 Resultados do LMSM']
  };
  let LI = 0; const t = k => (TX[k] || [k])[LI] || TX[k][0];
  const setLang = l => { LI = l === 'en' ? 1 : l === 'pt' ? 2 : 0; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nk = v => String(v == null ? '' : v).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  // ── regra rezultadu (hanesan analiza.js) ──
  const PASA = ['PASA', 'TOP 10', "MANÁN-NA'IN"];
  const isPasa = p => PASA.indexOf(String(p.rezultadu || '')) > -1;
  const isEval = p => isPasa(p) || (String(p.rezultadu || '') === 'LA PASA' && !/la.?kualifika|rejistu de.it/i.test(String(p.nota || '')));
  const dixN = v => /fizik|fisic/.test(nk(v)) ? 'Fízika' : (String(v || '').trim() || 'Seluk');
  const NIV = [['Ensinu Báziku', 'Ensinu Báziku'], ['Ensinu Sekundáriu', 'Ensinu Sekundáriu'], ['Universitáriu', 'Ensinu Superiór']];
  // Lian poster (Tetun / English). PE = true bainhira poster iha inglés.
  let PE = false; const P = (t, e) => PE ? e : t;
  const NIV_EN = { 'Ensinu Báziku': 'Basic Education', 'Ensinu Sekundáriu': 'Secondary Education', 'Universitáriu': 'Higher Education' };
  const DIX_EN = { 'Biolojia': 'Biology', 'Fízika': 'Physics', 'Jeolojia': 'Geology', 'Kímika': 'Chemistry', 'Matemátika': 'Mathematics', 'Teknolojia': 'Technology', 'Seluk': 'Other' };
  const dixL = v => PE ? (DIX_EN[v] || v) : v;
  const nivL = v => PE && NIV_EN[v] ? NIV_EN[v] : (NIV.find(x => x[0] === v) || [0, String(v || '–')])[1];
  const ordEN = n => { const k = Number(n); if (!k) return String(n); const t = k % 100, u = k % 10; return k + ((t > 10 && t < 14) ? 'th' : u === 1 ? 'st' : u === 2 ? 'nd' : u === 3 ? 'rd' : 'th'); };
  const MTE = [['Janeiru', 'January'], ['Fevereiru', 'February'], ['Marsu', 'March'], ['Abríl', 'April'], ['Maiu', 'May'], ['Juñu', 'June'], ['Jullu', 'July'], ['Agostu', 'August'], ['Setembru', 'September'], ['Outubru', 'October'], ['Novembru', 'November'], ['Dezembru', 'December'],
    ['Fev', 'Feb'], ['Abr', 'Apr'], ['Mai', 'May'], ['Ago', 'Aug'], ['Set', 'Sep'], ['Out', 'Oct'], ['Dez', 'Dec']];
  const dEN = v => MTE.reduce((a, m) => a.replace(new RegExp('(^|[^A-Za-zÀ-ÿ])' + m[0] + '(?![A-Za-zÀ-ÿ])', 'g'), '$1' + m[1]), String(v || ''));
  const placeEN = v => dEN(v).replace(/Postu Administrativu ([^,]+)/g, '$1 Administrative Post').replace(/Munisípiu ([^,]+)/g, '$1 Municipality').replace(/Parke Nasionál ([^,:|]+)/g, '$1 National Park');
  const nivO = v => { const i = NIV.findIndex(x => x[0] === v); return i < 0 ? 9 : i; };
  const pc = (a, b) => b ? Math.round(1000 * a / b) / 10 : 0;

  // ── kálkulu ──
  function compute(year, P0, A0, ed) {
    const P = P0.filter(p => String(p.tinan) === String(year)), A = A0.filter(a => String(a.tinan) === String(year));
    const Ev = P.filter(isEval), Pa = Ev.filter(isPasa);
    const evKey = new Set(Ev.map(p => nk(p.titulu)));
    const lig = A.filter(a => String(a.projetu || '').split(';').some(x => evKey.has(nk(x))));
    const base = lig.length ? lig : A;                                  // la iha ligasaun → partisipante tinan ne'e hotu
    const postu = {};                                                   // postu administrativu husi partisipante projetu nian
    base.forEach(a => { if (!a.postu) return; String(a.projetu || '').split(';').forEach(x => { const k = nk(x); if (!k) return; (postu[k] = postu[k] || {})[a.postu] = (postu[k][a.postu] || 0) + 1; }); });
    const postuOf = p => { const m = postu[nk(p.titulu)]; return m ? Object.keys(m).sort((a, b) => m[b] - m[a])[0] : ''; };
    const lv = {}; Ev.forEach(p => { const k = p.nivel || '–'; lv[k] = lv[k] || { e: 0, p: 0 }; lv[k].e++; if (isPasa(p)) lv[k].p++; });
    const dx = {}; Pa.forEach(p => { const d = dixN(p.dixiplina); dx[d] = (dx[d] || 0) + 1; });
    const lista = Pa.map(p => ({ pid: p.id, mun: p.munisipiu || '', postu: postuOf(p), niv: p.nivel || '', nivO: nivO(p.nivel), esk: p.eskola || '', tit: p.titulu || '', rez: String(p.rezultadu) === 'TOP 10' ? 'TOP 10' : 'PASA' }))
      .sort((a, b) => a.mun.localeCompare(b.mun) || a.postu.localeCompare(b.postu) || a.nivO - b.nivO || a.esk.localeCompare(b.esk) || a.tit.localeCompare(b.tit));
    // kanorin ida = naran ida (hasai liña repete)
    const kanAll = []; { const seen = new Set(); A.filter(a => a.kategoria === 'Kanorin').forEach(a => { const k = nk(a.naran) + '|' + nk(a.eskola); if (!nk(a.naran) || seen.has(k)) return; seen.add(k); kanAll.push(a); }); }
    const lk = (a, set) => String(a.projetu || '').split(';').some(x => set.has(nk(x)));
    const eskOk = (a, p) => { const x = nk(a.eskola), y = nk(p.eskola); return !x || !y || x === y || x.indexOf(y) > -1 || y.indexOf(x) > -1; };
    // kanorin husi projetu ida: títulu hanesan + eskola hanesan (títulu hanesan iha eskola rua la kahur)
    const teamOf = p => { const ks = new Set([nk(p.titulu)]), L = kanAll.filter(a => lk(a, ks)), M = L.filter(a => eskOk(a, p)); return M.length ? M : L; };
    const win = []; { const seen = new Set(); Pa.forEach(p => teamOf(p).forEach(a => { const k = nk(a.naran) + '|' + nk(a.eskola); if (!seen.has(k)) { seen.add(k); win.push(a); } })); }
    const nivPass = {}; Pa.forEach(p => { const k = /b[aá]ziku/i.test(p.nivel || '') ? 'B' : /sekund/i.test(p.nivel || '') ? 'S' : /univ/i.test(p.nivel || '') ? 'U' : '?'; nivPass[k] = (nivPass[k] || 0) + 1; });
    const t10 = P.filter(p => String(p.rezultadu) === 'TOP 10').sort((a, b) => (Number(b.pontu) || 0) - (Number(a.pontu) || 0)).slice(0, 10)
      .map(p => { const tm = teamOf(p); return { pid: p.id, tit: p.titulu || '', esk: p.eskola || '', pontu: p.pontu, naran: tm.map(a => String(a.naran).trim()).filter(Boolean), tids: tm.filter(a => String(a.naran).trim()).map(a => a.id) }; });
    return {
      reg: P.length, kanReg: kanAll.length, femReg: kanAll.filter(a => a.seksu === 'Feto').length, munAll: new Set(P.map(p => nk(p.munisipiu)).filter(String)).size,
      win: win.length, winFem: win.filter(a => a.seksu === 'Feto').length, munWin: new Set(Pa.map(p => nk(p.munisipiu)).filter(String)).size, nivPass, t10,
      year: String(year), ev: Ev.length, pa: Pa.length, la: Ev.length - Pa.length,
      esk: new Set(Ev.map(p => nk(p.eskola)).filter(String)).size,
      mun: new Set(Ev.map(p => nk(p.munisipiu)).filter(String)).size,
      dix: new Set(Ev.map(p => dixN(p.dixiplina))).size,
      kan: base.filter(a => a.kategoria === 'Kanorin').length, man: base.filter(a => a.kategoria === 'Manorin').length,
      niveis: Object.keys(lv).sort((a, b) => nivO(a) - nivO(b)).map(k => ({ l: k, e: lv[k].e, p: lv[k].p })),
      dixs: Object.keys(dx).sort((a, b) => a.localeCompare(b)).map(k => ({ l: k, n: dx[k] })),
      lista, ed: ed || {}
    };
  }

  // ── font no imajen ──
  let fontsP = null;
  function fonts() {
    if (fontsP) return fontsP;
    if (!document.getElementById('lmsmPrFont')) {
      const l = document.createElement('link'); l.id = 'lmsmPrFont'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,700;0,9..144,800;1,9..144,700&family=Montserrat:wght@500;600;700;800&display=swap';
      document.head.appendChild(l);
    }
    const want = ['800 60px Fraunces', 'italic 700 34px Fraunces', '500 18px Montserrat', '600 18px Montserrat', '700 18px Montserrat', '800 18px Montserrat'];
    fontsP = Promise.race([Promise.all(want.map(f => document.fonts.load(f))).catch(e => { self.lmsmErr && lmsmErr(e, 'poster-rezultadu:158'); }), new Promise(r => setTimeout(r, 6000))]);
    return fontsP;
  }
  const imgs = {};
  const img = src => imgs[src] || (imgs[src] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));

  // ── dezeñu: helper ──
  const C = { bg1: '#617337', bg2: '#45571f', gold: '#e8cf7c', goldD: '#c9a13a', cream: '#fbf6e4', card1: '#7b8d4b', card2: '#64773a', shadow: '#33421a', red: '#bf3a2b' };
  const FR = (w, s, it) => (it ? 'italic ' : '') + w + ' ' + s + 'px Fraunces, Georgia, serif';
  const MO = (w, s) => w + ' ' + s + 'px Montserrat, "Segoe UI", Arial, sans-serif';
  function rr(x, c, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function box(c, x, y, w, h, r, fill, stroke, lw) { rr(x, c, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1.5; c.stroke(); } }
  function txt(c, s, x, y, font, color, align, ls) {
    c.font = font; c.fillStyle = color; c.textAlign = align || 'left'; c.textBaseline = 'alphabetic';
    if ('letterSpacing' in c) { c.letterSpacing = (ls || 0) + 'px'; c.fillText(s, x + (align === 'center' ? (ls || 0) / 2 : 0), y); c.letterSpacing = '0px'; }
    else c.fillText(s, x, y);
  }
  function fit(c, s, font, size, maxW, min) { let z = size; c.font = font(z); while (z > (min || 8) && c.measureText(s).width > maxW) { z -= 1; c.font = font(z); } return z; }
  function wrap(c, s, maxW) {
    const out = []; String(s || '').split(/\n/).forEach(par => {
      let line = ''; par.split(/\s+/).filter(String).forEach(w => {
        const tst = line ? line + ' ' + w : w;
        if (c.measureText(tst).width <= maxW || !line) line = tst; else { out.push(line); line = w; }
      }); out.push(line);
    }); return out;
  }
  function goldGrad(c, y1, y2) { const g = c.createLinearGradient(0, y1, 0, y2); g.addColorStop(0, '#f6e3a0'); g.addColorStop(0.55, '#e2c066'); g.addColorStop(1, '#bd9530'); return g; }

  async function frame(c, im) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.bg1); g.addColorStop(1, C.bg2); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const rg = c.createRadialGradient(W / 2, H * 0.45, 50, W / 2, H * 0.45, W * 0.8); rg.addColorStop(0, 'rgba(255,255,255,.07)'); rg.addColorStop(1, 'rgba(0,0,0,.12)'); c.fillStyle = rg; c.fillRect(0, 0, W, H);
    if (im.wm) { const h = 640, w = h * im.wm.width / im.wm.height; c.globalAlpha = 0.07; c.drawImage(im.wm, (W - w) / 2, 520, w, h); c.globalAlpha = 1; }
    box(c, 18, 18, W - 36, H - 36, 36, null, C.gold, 3); box(c, 30, 30, W - 60, H - 60, 28, null, 'rgba(232,207,124,.45)', 1.5);
    // kartaun logo
    c.save(); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 14; c.shadowOffsetY = 4; box(c, 58, 46, W - 116, 108, 18, '#fff'); c.restore();
    const L = im.logos.filter(Boolean), hgt = 78, gap = 34;
    const ws = L.map(i => Math.min(hgt * i.width / i.height, 190)), tot = ws.reduce((a, b) => a + b, 0) + gap * 2 * (L.length - 1);
    let x = (W - Math.min(tot, W - 160)) / 2; const sc = Math.min(1, (W - 160) / tot);
    L.forEach((i, k) => {
      const w = ws[k] * sc, h = Math.min(hgt, ws[k] * i.height / i.width) * sc; c.drawImage(i, x, 100 - h / 2, w, h); x += w;
      if (k < L.length - 1) { c.fillStyle = '#d6d6d6'; c.fillRect(x + gap * sc - 1, 72, 2, 56); x += gap * 2 * sc; }
    });
  }
  function headLine(c, d, y, bold) {
    const a = P('Komemorasaun ', 'Celebration of '), b = P('Loron Mundiál Siénsia no Matemátika (LMSM)', 'World Science and Mathematics Day (LMSM)'), e = ' – ' + (d.f.lugar ? d.f.lugar + ' ' : '') + d.year;
    const f = MO(bold ? 700 : 500, 20); c.font = f; const wa = c.measureText(a).width, wb = c.measureText(b).width, we = c.measureText(e).width;
    let x = (W - wa - wb - we) / 2;
    txt(c, a, x, y, f, '#fff'); x += wa; txt(c, b, x, y, f, bold ? '#fff' : C.gold); x += wb; txt(c, e, x, y, f, '#fff');
  }
  function footer(c, s) { txt(c, s, W / 2, 1300, MO(500, 15), 'rgba(251,246,228,.85)', 'center'); }

  // ── poster prinsipál ──
  async function drawMain(d, im) {
    const cv = document.createElement('canvas'); cv.width = W * K; cv.height = H * K; const c = cv.getContext('2d'); c.scale(K, K);
    await frame(c, im); headLine(c, d, 188, false);
    // tema
    box(c, 58, 210, W - 116, 96, 16, 'rgba(255,255,255,.07)', 'rgba(232,207,124,.55)');
    const pill = P('TEMA LORON MUNDIÁL SIÉNSIA ' + d.year, 'WORLD SCIENCE DAY ' + d.year + ' THEME'); c.font = MO(800, 13); const pw = c.measureText(pill).width + 2.5 * pill.length + 44;
    box(c, (W - pw) / 2, 220, pw, 26, 13, C.gold); txt(c, pill, W / 2, 238, MO(800, 13), '#3a4415', 'center', 2.5);
    const tema = '“' + (d.f.tema || '').replace(/^["“”]+|["“”]+$/g, '') + '”', tz = fit(c, tema, z => FR(700, z, true), 34, W - 180, 18);
    txt(c, tema, W / 2, 286, FR(700, tz, true), C.cream, 'center');
    // títulu
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowOffsetY = 4; c.shadowBlur = 6;
    txt(c, P('ANÚNSIU REZULTADU', 'RESULTS ANNOUNCEMENT'), W / 2, 384, FR(800, 66), goldGrad(c, 330, 390), 'center', 1); c.restore();
    txt(c, P('AVALIASAUN TÓPIKU', 'TOPIC EVALUATION') + ' · LMSM ' + d.year, W / 2, 422, MO(700, 19), C.cream, 'center', 6);
    // kartaun númeru
    const S = [[d.ev, P('Tópiku avalia ona', 'Topics evaluated')], [d.la, P('Tópiku la pasa', 'Topics not passed')], [d.esk, P('Eskola / instituisaun', 'Schools / institutions')], [d.pa, P('Tópiku PASA', 'Topics PASSED'), 1],
      [d.kan, P('Kanorin partisipa', 'Participating students')], [d.man, P('Manorin akompañante', 'Accompanying teachers')], [d.mun, P('Munisípiu', 'Municipalities')], [d.dix, P('Dixiplina', 'Disciplines')]];
    const cw = (W - 116 - 48) / 4;
    S.forEach((s, i) => {
      const x = 58 + (i % 4) * (cw + 16), y = 444 + Math.floor(i / 4) * 130, h = 106;
      box(c, x, y + 7, cw, h, 16, C.shadow);
      const g = c.createLinearGradient(0, y, 0, y + h);
      if (s[2]) { g.addColorStop(0, '#f6e3a0'); g.addColorStop(1, '#d4ad45'); } else { g.addColorStop(0, C.card1); g.addColorStop(1, C.card2); }
      box(c, x, y, cw, h, 16, g, s[2] ? '#f6e3a0' : 'rgba(255,255,255,.18)');
      txt(c, String(s[0]), x + cw / 2, y + 62, FR(800, 52), s[2] ? '#3a4415' : C.cream, 'center');
      const lz = fit(c, s[1], z => MO(700, z), 16, cw - 16, 11); txt(c, s[1], x + cw / 2, y + 91, MO(700, lz), s[2] ? '#3a4415' : '#fff', 'center');
    });
    // taxa pasa
    const py = 712, ph = 282; box(c, 58, py, 330, ph, 16, 'rgba(25,38,8,.32)', 'rgba(232,207,124,.3)');
    const tx = pc(d.pa, d.ev).toFixed(1) + '%'; const tzz = fit(c, tx, z => FR(800, z), 46, 170, 24);
    c.font = FR(800, tzz); const tw = c.measureText(tx).width, gx = 58 + (330 - tw - 14 - 96) / 2;
    txt(c, tx, gx, py + 50, FR(800, tzz), C.gold); txt(c, P('TAXA PASA', 'PASS RATE'), gx + tw + 14, py + 44, MO(800, 13), C.cream, 'left', 3);
    const cx = 223, cy = py + 150, R = 84, r0 = 50, fr = d.ev ? d.pa / d.ev : 0;
    const ring = (dy, cp, cl) => { const a0 = -Math.PI / 2, a1 = a0 + 2 * Math.PI * fr;
      [[a0, a1, cp], [a1, a0 + 2 * Math.PI, cl]].forEach(s => { if (s[1] - s[0] < 0.001) return; c.beginPath(); c.arc(cx, cy + dy, R, s[0], s[1]); c.arc(cx, cy + dy, r0, s[1], s[0], true); c.closePath(); c.fillStyle = s[2]; c.fill(); }); };
    ring(12, '#a88a3c', '#7d261c'); ring(0, '#ecd8a0', C.red);
    const lg = [['#ecd8a0', P('Pasa ', 'Passed ') + d.pa], [C.red, P('La pasa ', 'Not passed ') + d.la]]; c.font = MO(700, 15);
    const lw = lg.reduce((a, x) => a + 22 + c.measureText(x[1]).width + 18, -18); let lx = 223 - lw / 2;
    lg.forEach(x => { c.fillStyle = x[0]; c.fillRect(lx, py + 252, 14, 14); txt(c, x[1], lx + 20, py + 264, MO(700, 15), '#fff'); c.font = MO(700, 15); lx += 22 + c.measureText(x[1]).width + 18; });
    // nivel
    const nx = 406, nw = W - 58 - nx; box(c, nx, py, nw, ph, 16, 'rgba(25,38,8,.32)', 'rgba(232,207,124,.3)');
    txt(c, P('PASA TUIR NIVEL ENSINU', 'PASSED BY EDUCATION LEVEL'), nx + 24, py + 36, MO(800, 15), C.gold, 'left', 1);
    const nv = d.niveis.slice(0, 4), mxE = Math.max(1, ...nv.map(x => x.e)), step = nv.length > 3 ? 48 : 66, bw = nw - 48;
    nv.forEach((x, i) => {
      const y = py + 74 + i * step; txt(c, nivL(x.l), nx + 24, y, MO(700, 17), '#fff');
      txt(c, P(x.p + ' pasa husi ' + x.e, x.p + ' of ' + x.e + ' passed') + ' (' + pc(x.p, x.e).toFixed(1) + '%)', nx + nw - 24, y, MO(700, 16), C.gold, 'right');
      box(c, nx + 24, y + 10, bw, 20, 10, 'rgba(0,0,0,.28)');
      const we = bw * x.e / mxE; if (we > 2) box(c, nx + 24, y + 10, we, 20, 10, '#e4dfcb');
      const wp = bw * x.p / mxE; if (wp > 2) box(c, nx + 24, y + 10, wp, 20, 10, goldGrad(c, y + 10, y + 30));
    });
    c.fillStyle = C.gold; c.fillRect(nx + 24, py + 252, 14, 14); txt(c, P('Pasa', 'Passed'), nx + 44, py + 264, MO(700, 15), '#fff');
    c.fillStyle = '#e4dfcb'; c.fillRect(nx + 104, py + 252, 14, 14); txt(c, P('Avalia ona', 'Evaluated'), nx + 124, py + 264, MO(700, 15), '#fff');
    // dixiplina
    txt(c, P('TÓPIKU PASA TUIR DIXIPLINA', 'PASSED TOPICS BY DISCIPLINE'), W / 2, 1024, MO(800, 15), C.gold, 'center', 4);
    const dl = d.dixs.slice(0, 7), dw = dl.length ? (W - 116 - 14 * (dl.length - 1)) / dl.length : 0;
    dl.forEach((x, i) => { const bx = 58 + i * (dw + 14); box(c, bx, 1038, dw, 74, 14, 'rgba(25,38,8,.38)', 'rgba(232,207,124,.28)');
      txt(c, String(x.n), bx + dw / 2, 1076, FR(800, 34), C.cream, 'center'); const xl = dixL(x.l), z = fit(c, xl, q => MO(700, q), 15, dw - 10, 10); txt(c, xl, bx + dw / 2, 1101, MO(700, z), '#fff', 'center'); });
    // info
    const inf = [[P('DATA', 'DATE'), d.f.data, 1], [P('FATIN', 'VENUE'), d.f.fatin, 2.4], [P('ESTUDU KAMPO', 'FIELD STUDY'), d.f.kampo, 1.25]].filter(x => String(x[1] || '').trim());
    const tw2 = inf.reduce((a, x) => a + x[2], 0), avail = W - 116 - 14 * (inf.length - 1); let ix = 58;
    inf.forEach(x => { const w = avail * x[2] / tw2; box(c, ix, 1126, w, 76, 14, 'rgba(25,38,8,.38)', 'rgba(232,207,124,.28)');
      txt(c, x[0], ix + w / 2, 1146, MO(800, 12), C.gold, 'center', 3); c.font = MO(600, 15);
      let ls = wrap(c, x[1], w - 24), z = 15; if (ls.length > 2) { z = 13; c.font = MO(600, z); ls = wrap(c, x[1], w - 24).slice(0, 2); }
      ls.forEach((l, k) => txt(c, l, ix + w / 2, 1170 + k * 19 - (ls.length === 1 ? 0 : 6), MO(600, z), C.cream, 'center')); ix += w + 14; });
    // mensajen + rodapé
    if (d.f.msg) { rr(58, c, 1216, W - 116, 44, 12); c.fillStyle = 'rgba(255,255,255,.06)'; c.fill(); c.setLineDash([6, 5]); c.strokeStyle = 'rgba(232,207,124,.6)'; c.lineWidth = 1.5; c.stroke(); c.setLineDash([]);
      const mz = fit(c, d.f.msg, z => MO(700, z), 17, W - 150, 11); txt(c, d.f.msg, W / 2, 1244, MO(700, mz), C.cream, 'center'); }
    footer(c, d.f.foot);
    return cv;
  }

  // ── lista tópiku pasa (pájina barak) ──
  function listPages(d, im) {
    const hasPostu = d.lista.some(r => r.postu);
    const cols = [[P('No', 'No.'), 40, 'no'], [P('Munisípiu', 'Municipality'), 108, 'mun']].concat(hasPostu ? [[P('Postu\nAdministrativu', 'Administrative\nPost'), 128, 'postu']] : [])
      .concat([[P('Nivel Eskola', 'School Level'), 120, 'niv'], [P('Naran Eskola', 'School Name'), 190, 'esk'], [P('Títulu / Tópiku Atividade', 'Project Title / Topic'), hasPostu ? 290 : 418, 'tit'], [P('Rezultadu\nAvaliasaun', 'Evaluation\nResult'), 88, 'rez']]);
    const m = document.createElement('canvas').getContext('2d'); m.font = MO(700, 14);
    const rows = d.lista.map((r, i) => { const o = Object.assign({ no: String(i + 1) }, r, { niv: nivL(r.niv), rez: r.rez === 'TOP 10' ? 'TOP 10' : P('PASA', 'PASSED') });
      const lines = cols.map(cl => cl[2] === 'rez' ? [''] : wrap(m, o[cl[2]], cl[1] - 16)); return { o, lines, h: Math.max(48, Math.max(...lines.map(l => l.length)) * 17 + 22) }; });
    const top = 376, bottom = 1250, pages = []; let cur = [], y = top;
    rows.forEach(r => { if (y + r.h > bottom && cur.length) { pages.push(cur); cur = []; y = top; } cur.push(r); y += r.h; });
    if (cur.length) pages.push(cur);
    return { cols, pages };
  }
  async function drawList(d, im, cols, rows, pi, pn) {
    const cv = document.createElement('canvas'); cv.width = W * K; cv.height = H * K; const c = cv.getContext('2d'); c.scale(K, K);
    await frame(c, im); headLine(c, d, 188, true);
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowOffsetY = 4; c.shadowBlur = 6;
    txt(c, P('LISTA TÓPIKU PASA', 'LIST OF PASSED TOPICS'), W / 2, 262, FR(800, 60), goldGrad(c, 212, 266), 'center', 1); c.restore();
    txt(c, P('AVALIASAUN TÓPIKU · LMSM ' + d.year + ' · TÓPIKU PASA ' + d.pa, 'TOPIC EVALUATION · LMSM ' + d.year + ' · ' + d.pa + ' TOPICS PASSED'), W / 2, 306, MO(700, 18), C.cream, 'center', 4);
    // kabesa tabela
    const x0 = 58, tw = W - 116; let y = 330; box(c, x0, y, tw, 46, 12, goldGrad(c, y, y + 46));
    let x = x0; cols.forEach(cl => { const ls = cl[0].split('\n'); ls.forEach((l, k) => txt(c, l, x + 8, y + (ls.length > 1 ? 20 + k * 15 : 28), MO(700, 13), '#3a4415')); x += cl[1]; });
    y += 46;
    rows.forEach((r, i) => {
      c.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(20,32,6,.30)'; c.fillRect(x0, y, tw, r.h);
      let xx = x0; cols.forEach((cl, ci) => {
        if (ci) { c.fillStyle = 'rgba(232,207,124,.15)'; c.fillRect(xx, y, 1, r.h); }
        if (cl[2] === 'rez') { const s = r.o.rez; c.font = MO(800, 12); const pw = c.measureText(s).width + 24; box(c, xx + (cl[1] - pw) / 2, y + 12, pw, 22, 11, C.gold); txt(c, s, xx + cl[1] / 2, y + 28, MO(800, 12), '#3a4415', 'center'); }
        else r.lines[ci].forEach((l, k) => txt(c, l, xx + 8, y + 26 + k * 17, MO(700, 14), '#fff'));
        xx += cl[1];
      });
      y += r.h;
    });
    box(c, x0, 376, tw, y - 376, 0, null, 'rgba(232,207,124,.35)', 1);
    footer(c, P('Pájina ', 'Page ') + pi + ' / ' + pn + ' · ' + d.f.foot);
    return cv;
  }
  // ═════════ Poster finál: opsaun 2 – Rekapitulasaun (hanesan poster ofisiál) no Kalendáriu (data no fatin) ═════════
  const NV = { navy: '#13294b', navy2: '#1d3d6e', gold: '#f2b431', cream: '#f6f1e3', ink: '#1d2b3a', grey: '#5d6878' };
  const DEF = {   // dadus padraun ne'ebé Sentru Dadus la rai (bele hadia iha formuláriu)
    2026: { ed: '15', nota: 'Selesaun Nasionál ofisiál ba ICIA (International Creativity and Innovation Award)', kampo: 'Parke Nasionál Nino Konis Santana', kampoN: '217',
      tl: ['23 Nov 2026 | Anúnsiu rezultadu | Tópiku pasa no lista manán-na\'in publika', '2 Dez 2026 | Viajen ba Fuiloro | Bis husi Dili, Manatuto no Baucau; to\'o iha Lospalos',
        '3 Dez 2026 | Estudu kampu | Parke Nasionál Nino Konis Santana: Lene Cece, Ili Kere-Kere no Lene Hara', '4 Dez 2026 | Eventu prinsipál | Aprezentasaun no espozisaun projetu, prémiu manán-na\'in no Top 10',
        '5 Dez 2026 | Fila ba munisípiu | Partisipante fila ho esperiénsia foun'].join('\n'),
      tlEN: ['23 Nov 2026 | Results announcement | The passed topics and the list of winners were published', '2 Dec 2026 | Journey to Fuiloro | Buses from Dili, Manatuto and Baucau; arrival in Lospalos',
        '3 Dec 2026 | Field study | Nino Konis Santana National Park: Lene Cece, Ili Kere-Kere and Lene Hara', '4 Dec 2026 | Main event | Project presentations and exhibition; awards for the winners and the Top 10',
        '5 Dec 2026 | Return home | Participants returned to their municipalities with new experiences'].join('\n') }
  };
  const OF = {
    2026: {
      fonte: 'Númeru: Anúnsiu Rezultadu (23 Nov 2026) no Poster Ofisiál (8 Dez 2026) · Naran ekipa Top 10: Formuláriu Rejistrasaun-LMSM 2026 (Responses), atualiza automátiku',
      num: { reg: 156, kanReg: 351, femReg: 220, munAll: 12, ev: 86, pa: 45, la: 41, esk: 21, kan: 192, man: 38, mun: 10, dix: 5, win: 118, winFem: 65, munWin: 10 },
      nivPass: { B: 16, S: 19, U: 10 },
      niveis: [{ l: 'Ensinu Báziku', e: 26, p: 16 }, { l: 'Ensinu Sekundáriu', e: 28, p: 19 }, { l: 'Universitáriu', e: 32, p: 10 }],
      dixs: [{ l: 'Biolojia', n: 16 }, { l: 'Fízika', n: 12 }, { l: 'Jeolojia', n: 1 }, { l: 'Kímika', n: 6 }, { l: 'Matemátika', n: 10 }],
      t10: [
        ['Agromusgu Ekosolar', 'ESGP Hu Iso Lara Iso Nú. 1 de Liquiça', 88.0, ['Mu\'Afa Bin Ibrahim', 'Claúdia Pinto Quintão', 'Natercia Adericia Dos Santos Gonçalves']],
        ['Sabaun Husi Ahu-Mama No Soda Kue', 'ESGP Hu Iso Lara Iso Nú. 1 de Liquiça', 85.0, ['Florência Verónica Santos', 'Antonio Sampaio De Jesus', 'Lolita Alves De Jesus']],
        ['Inovasaun Filtrasaun no Bomba Bee Uza Sasán Resikladu', 'ESSA Teulale Baucau', 84.6, ['Angel Grace Costa de La Rosa', 'Jeninho Geovanio Maria Álves Xavier']],
        ['Kombustivel Husi Sereja Fuan', 'ESGP Hu Iso Lara Iso Nú. 1 de Liquiça', 84.3, ['Maria Felia Dos Santos', 'Rigo Alves Da Silva', 'Januarita Clara Manuela Nope Freitas']],
        ['Modelu Simples 3D Ekosistema Ai-Horis', 'ESC Dominicano São Tomas Aquinas Hera, Dili', 82.9, ['Ilonia Da Silva', 'Endino Eduardo Ruas Guterres', 'Sefriandi Alexandre Luis']],
        ['Sistema Rai Udan Been Iha Rai Okos', 'ESSA Teulale Baucau', 81.0, ['Geovánia Bruno Sarmento', 'Yinei Doena Maria Da Costa Belo']],
        ['Planu Kartézianu Iha Rak Manutolun', 'CEBC ST. Antonio Teulale Baucau', 81.0, ['Leonardo Ricardo Da Costa', 'Messi Do Rosario Pereira Xavier', 'Joãojinho Jose De Sousa Freitas Guterres']],
        ['Antiséptiku Husi Ai-Matan Dukur (Samanea Saman) Nia Fuan', 'ESGP Hu Iso Lara Iso Nú. 1 de Liquiça', 79.0, ['Julito Maria Gonçalves', 'Jacinta Bene', 'Gelcia Tilo']],
        ['Produsaun Papel Arte Husi Papel Lixu', 'EBC 3 01 Ba\'i - Metak Viqueque', 78.9, ['Rainha S. S. Mendonça', 'Fernanda Tavares Guterres', 'Vibra Raema Da Silva']],
        ['Produs Adubu Orgánika Husi Ai-Fuan Ne\'ebé Dodok (POC)', 'CEBC ST. Antonio Teulale Baucau', 78.6, ['Nabila C. W. Nicolau', 'Serena De Fatima Freitas', 'Ridho Bernadino Ximenes']]
      ]
    }
  };
  const ofWords = t => nk(t).split(' ').filter(w => w.length > 2);
  const ofSim = (a, b) => { const A = ofWords(a), B = ofWords(b); if (!A.length || !B.length) return 0; const n = A.filter(w => B.indexOf(w) > -1).length; return n / Math.min(A.length, B.length); };
  // liga Top 10 ofisiál ba projetu iha Sentru Dadus (títulu besik + eskola)
  function ofMatch(o, d) {
    const cands = (st.raw && st.raw.P || []).filter(p => String(p.tinan) === String(d.year));
    let best = null, bs = 0; cands.forEach(p => { const sc = ofSim(o[0], p.titulu) + (nk(p.eskola) === nk(o[1]) ? 0.3 : 0) + (String(p.rezultadu) === 'TOP 10' ? 0.1 : 0); if (sc > bs) { bs = sc; best = p; } });
    return bs >= 0.6 ? best : null;
  }
  const regNames = o => { const r = st.reg && st.reg[nk(o[0])]; return r && r.length ? r : o[3]; };
  // dadus poster: fonte "ofisiál" (2026) ka "Sentru Dadus"
  function baseOf(d) {
    const O = OF[d.year]; if (!O || st.src === 'db') return d;
    const x = Object.assign({}, d, O.num, { nivPass: O.nivPass, niveis: O.niveis, dixs: O.dixs });
    x.t10 = O.t10.map(o => { const p = ofMatch(o, d), dt = p ? d.t10.find(z => String(z.pid) === String(p.id)) : null;
      return { pid: p ? p.id : 'of:' + nk(o[0]), tit: o[0], esk: o[1], pontu: o[2], naran: regNames(o).slice(), tids: dt ? dt.tids : [], dbNaran: dt ? dt.naran : null, dbPid: p ? p.id : null }; });
    return x;
  }
  const ICIA_LOGO = 'img/icia.png';
  // logo ICIA iha kaixa mutin (kór orijinál, la deforma)
  function iciaBox(c, im, x, y, h, pad, r) { if (!im.icia) return 0; const w = h * im.icia.width / im.icia.height; box(c, x, y, w + 2 * pad, h + 2 * pad, r == null ? 10 : r, '#fff'); c.drawImage(im.icia, x + pad, y + pad, w, h); return w + 2 * pad; }
  const ICIA_TXT = () => P('Selesaun Nasionál ofisiál ba ICIA 2027', 'Official National Selection for ICIA 2027');
  const ICIA_PARS = () => P('Parseiru internasionál: ICIA – International Creativity and Innovation Award', 'International partner: ICIA – International Creativity and Innovation Award');
  const KONTAKTU = 'siensia@natcomunesco.gov.tl · natcomunesco.gov.tl · +670 7706 2222';
  const tlItems = s => String(s || '').split('\n').map(l => l.split('|').map(x => x.trim())).filter(x => x[0] || x[1]).map(x => ({ d: x[0] || '', t: x[1] || '', x: x[2] || '' }));

  // kabesa branku: ME + TLNCU (karuk) · Doadór prinsipál SANTOS + Bayu-Undan (loos). LMSM = marka-bee iha laran.
  function header2(c, im, h) {
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, h);
    const [moe, tl, santos, bayu] = im.logos, dr = (i, x, y, hh) => { if (!i) return 0; const w = hh * i.width / i.height; c.drawImage(i, x, y, w, hh); return w; };
    let x = 40; x += dr(moe, x, (h - 74) / 2, 74) + 12; x += dr(tl, x, (h - 70) / 2, 70) + 18;
    c.fillStyle = '#d3d8de'; c.fillRect(x, 26, 2, h - 52); x += 18;
    txt(c, P('Komisaun Nasionál Timor-Leste ba UNESCO', 'Timor-Leste National Commission for UNESCO'), x, h / 2 - 4, MO(700, 15), NV.navy); txt(c, P('Divizaun Siénsia (SESIM)', 'Science Division (SESIM)'), x, h / 2 + 18, MO(700, 15), NV.navy);
    let r = W - 40; if (bayu) { const w = 66 * bayu.width / bayu.height; c.drawImage(bayu, r - w, (h - 66) / 2, w, 66); r -= w + 14; }
    if (santos) { const w = 40 * santos.width / santos.height; c.drawImage(santos, r - w, (h - 40) / 2, w, 40); r -= w + 14; }
    txt(c, P('DOADÓR', 'PRINCIPAL'), r, h / 2 - 3, MO(800, 11), '#7b8594', 'right', 2.5); txt(c, P('PRINSIPÁL', 'DONORS'), r, h / 2 + 13, MO(800, 11), '#7b8594', 'right', 2.5);
    c.fillStyle = NV.gold; c.fillRect(0, h, W, 5);
  }
  function wmark(c, im, y, size, a) { if (!im.wm) return; const w = size * im.wm.width / im.wm.height; c.globalAlpha = a || 0.06; c.drawImage(im.wm, (W - w) / 2, y, w, size); c.globalAlpha = 1; }
  function cover(c, i, x, y, w, h, r, fy) {
    c.save(); rr(x, c, y, w, h, r || 0); c.clip();
    const s = Math.max(w / i.width, h / i.height), iw = i.width * s, ih = i.height * s;
    c.drawImage(i, x + (w - iw) / 2, y + (h - ih) * (fy == null ? 0.35 : fy), iw, ih); c.restore();
  }
  function sec(c, s, y) { txt(c, s, 44, y, MO(800, 24), NV.navy); c.font = MO(800, 24); const w = c.measureText(s).width; c.fillStyle = NV.gold; c.fillRect(44 + w + 16, y - 9, W - 88 - w - 16, 2); }
  function lines(c, s, x, y, maxW, font, color, lh, max, align) {
    c.font = font; let L = wrap(c, s, maxW); if (max && L.length > max) { L = L.slice(0, max); L[max - 1] = L[max - 1].replace(/\s*\S*$/, '') + '…'; }
    L.forEach((l, k) => txt(c, l, x, y + k * lh, font, color, align)); return L.length;
  }

  // ── Opsaun 1: Rekapitulasaun ──
  async function drawRekap(d, im) {
    const HM = 2700, cv = document.createElement('canvas'); cv.width = W * K; cv.height = HM * K; const c = cv.getContext('2d'); c.scale(K, K);
    const f = d.f, ph = (st.photos || []).filter(Boolean), y = d.year;
    c.fillStyle = NV.cream; c.fillRect(0, 0, W, HM);
    header2(c, im, 110);
    // hero
    const hy = 115, hh = im.icia ? 470 : 410, g = c.createLinearGradient(0, hy, W, hy + hh); g.addColorStop(0, NV.navy); g.addColorStop(1, NV.navy2); c.fillStyle = g; c.fillRect(0, hy, W, hh);
    if (ph[0]) { cover(c, ph[0], 420, hy, W - 420, hh, 0, 0.25); const gg = c.createLinearGradient(420, 0, 760, 0); gg.addColorStop(0, NV.navy); gg.addColorStop(1, 'rgba(19,41,75,.25)'); c.fillStyle = gg; c.fillRect(420, hy, W - 420, hh); }
    const bd = P('✔ REMATA HO SUSESU', '✔ SUCCESSFULLY CONCLUDED') + (f.data ? ' · ' + f.data.toUpperCase() : ''); c.font = MO(800, 19); const bw = c.measureText(bd).width + 2 * bd.length + 40;
    box(c, 44, hy + 32, bw, 42, 8, NV.gold); txt(c, bd, 64, hy + 60, MO(800, 19), NV.navy, 'left', 2);
    if (f.ed) { const e = P('EDISAUN BA-' + f.ed, ordEN(f.ed).toUpperCase() + ' EDITION'); c.font = MO(800, 16); const ew = c.measureText(e).width + 2.5 * e.length + 36; box(c, 44 + bw + 16, hy + 34, ew, 38, 19, 'rgba(255,255,255,.08)', 'rgba(255,255,255,.7)', 1.5); txt(c, e, 44 + bw + 34, hy + 59, MO(800, 16), '#fff', 'left', 2.5); }
    txt(c, 'LMSM', 44, hy + 190, MO(800, 118), '#fff'); c.font = MO(800, 118); txt(c, ' ' + y, 44 + c.measureText('LMSM').width, hy + 190, MO(800, 118), NV.gold);
    const sub0 = P('Komemorasaun Loron Mundiál Siénsia no Matemátika', 'World Science and Mathematics Day Celebration'), z = fit(c, sub0, q => MO(700, q), 30, W - 88, 18); txt(c, sub0, 44, hy + 238, MO(700, z), '#fff');
    const loc = ['◆ ' + (f.fatin || ''), f.kampo ? '◆ ' + f.kampo : ''].filter(s => s.length > 2).join('    '); const lz = fit(c, loc, q => MO(600, q), 19, W - 88, 12); txt(c, loc, 44, hy + 276, MO(600, lz), '#fff');
    if (f.tema) { const a = P('Tema Loron Mundiál Siénsia ' + y + ': ', 'World Science Day ' + y + ' theme: '), b = '"' + f.tema.replace(/^["“”]+|["“”]+$/g, '') + '"'; c.font = MO(500, 20); const wa = c.measureText(a).width; const bz = fit(c, b, q => MO(800, q), 20, W - 88 - wa, 12);
      txt(c, a, 44, hy + 314, MO(500, 20), '#dfe6f1'); txt(c, b, 44 + wa, hy + 314, MO(800, bz), '#fff'); }
    txt(c, P('Siénsia no matemátika prátiku ba kanorin husi Timor-Leste tomak', 'Hands-on science and mathematics for students across Timor-Leste'), 44, hy + 344, MO(500, 19), '#dfe6f1');
    if (f.nota && im.icia) {   // pill ho logo ICIA (troka ★)
      const lh = 80, lw = lh * im.icia.width / im.icia.height, nz = fit(c, f.nota, q => MO(700, q), 18, W - 88 - lw - 60, 12); c.font = MO(700, nz); const nw = lw + 40 + c.measureText(f.nota).width + 26;
      c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 10; c.shadowOffsetY = 3; box(c, 44, hy + 358, nw, lh + 12, 20, '#fff'); c.restore();
      c.drawImage(im.icia, 44 + 18, hy + 364, lw, lh); c.fillStyle = 'rgba(19,41,75,.18)'; c.fillRect(44 + 18 + lw + 12, hy + 374, 1.5, lh - 20);
      txt(c, f.nota, 44 + 18 + lw + 26, hy + 364 + lh / 2 + 6, MO(700, nz), NV.navy); }
    else if (f.nota) { const s = '★  ' + f.nota; const nz = fit(c, s, q => MO(700, q), 18, W - 140, 12); c.font = MO(700, nz); const nw = c.measureText(s).width + 44; box(c, 44, hy + 360, nw, 38, 19, '#fff'); txt(c, s, 66, hy + 385, MO(700, nz), NV.navy); }
    let cy = hy + hh + 50;
    wmark(c, im, 700, 820, 0.05);
    // foto
    const strip = ph.slice(1, 5);
    if (strip.length) {
      const thx = P('Obrigadu barak ba ita hotu!', 'Thank you, everyone!'); txt(c, thx, 44, cy, MO(800, 28), NV.navy); c.font = MO(800, 28); const tw = c.measureText(thx).width; c.fillStyle = NV.gold; c.fillRect(44 + tw + 16, cy - 10, W - 88 - tw - 16, 2);
      cy += 18; const gw = (W - 88 - 16 * (strip.length - 1)) / strip.length;
      strip.forEach((p, i) => { c.save(); c.shadowColor = 'rgba(0,0,0,.18)'; c.shadowBlur = 10; c.shadowOffsetY = 3; box(c, 44 + i * (gw + 16), cy, gw, 160, 14, '#ddd'); c.restore(); cover(c, p, 44 + i * (gw + 16), cy, gw, 160, 14); });
      cy += 160 + 50;
    }
    // dalan ba manán-na'in
    sec(c, P('DALAN BA MANÁN-NA\'IN', 'THE ROAD TO THE WINNERS'), cy); cy += 22;
    const nb = d.nivPass, ch = [[d.reg, P('Tópiku rejistu', 'Topics registered'), P(d.kanReg + ' kanorin · ' + d.munAll + ' munisípiu', d.kanReg + ' students · ' + d.munAll + ' municipalities'), NV.navy],
      [d.ev, P('Pasa verifikasaun', 'Passed verification'), P('Tama avaliasaun juri', 'Sent to jury evaluation'), '#1565c0'],
      [d.pa, P('Tópiku pasa', 'Topics passed'), [P('Báziku ', 'Basic ') + (nb.B || 0), P('Sek. ', 'Sec. ') + (nb.S || 0), 'Univ. ' + (nb.U || 0)].join(' · '), '#169b8f'],
      [d.win, P('Kanorin manán-na\'in', 'Winning students'), P('Husi munisípiu ' + d.munWin, 'From ' + d.munWin + ' municipalities'), '#ef8a2e'], [d.t10.length, P('Projetu Top 10', 'Top 10 projects'), P('Hetan prémiu', 'Received awards'), '#dc4450']];
    const cw = (W - 88) / ch.length, chh = 118;
    ch.forEach((s, i) => { const x = 44 + i * cw, a = 22; c.beginPath(); c.moveTo(x + (i ? a : 0), cy); c.lineTo(x + cw, cy); c.lineTo(x + cw + (i < ch.length - 1 ? a : 0), cy + chh / 2); c.lineTo(x + cw, cy + chh);
      c.lineTo(x + (i ? a : 0), cy + chh); if (i) c.lineTo(x + a + a, cy + chh / 2); c.closePath(); c.fillStyle = s[3]; c.fill();
      txt(c, String(s[0]), x + (i ? a + 26 : 22), cy + 52, MO(800, 46), '#fff'); { const lz = fit(c, s[1], q => MO(700, q), 16, cw - 52, 11); txt(c, s[1], x + (i ? a + 26 : 22), cy + 80, MO(700, lz), '#fff'); }
      const sz = fit(c, s[2], q => MO(500, q), 13, cw - 50, 9); txt(c, s[2], x + (i ? a + 26 : 22), cy + 100, MO(500, sz), 'rgba(255,255,255,.88)'); });
    cy += chh + 58;
    // loron
    const days = tlItems(f.tl).slice(-4);
    if (days.length) {
      sec(c, P('LORON ' + days.length + ' IHA ' + (f.lugar || ''), (['', 'ONE DAY', 'TWO DAYS', 'THREE DAYS', 'FOUR DAYS', 'FIVE DAYS', 'SIX DAYS'][days.length] || days.length + ' DAYS') + ' IN ' + (f.lugar || '')).toUpperCase().trim(), cy); cy += 20;
      const dw = (W - 88 - 16 * (days.length - 1)) / days.length;
      days.forEach((dd, i) => { const x = 44 + i * (dw + 16); c.save(); c.shadowColor = 'rgba(0,0,0,.08)'; c.shadowBlur = 10; c.shadowOffsetY = 3; box(c, x, cy, dw, 150, 14, '#fff'); c.restore();
        c.font = MO(800, 17); const pw = c.measureText(dd.d).width + 24; box(c, x + 16, cy + 16, pw, 32, 8, i === days.length - 2 ? NV.gold : NV.navy); txt(c, dd.d, x + 28, cy + 38, MO(800, 17), i === days.length - 2 ? NV.navy : '#fff');
        lines(c, dd.t, x + 16, cy + 74, dw - 32, MO(800, 17), NV.navy, 20, 1); lines(c, dd.x, x + 16, cy + 98, dw - 32, MO(500, 14), NV.grey, 18, 3); });
      cy += 150 + 56;
    }
    // impaktu
    sec(c, P('IMPAKTU', 'IMPACT'), cy); cy += 20;
    const im5 = [[d.kanReg ? Math.round(100 * d.femReg / d.kanReg) + '%' : '–', P('husi kanorin rejistu mak feto (' + d.femReg + ' husi ' + d.kanReg + ')', 'of registered students were girls (' + d.femReg + ' of ' + d.kanReg + ')'), '#ef8a2e', d.kanReg ? d.femReg / d.kanReg : 0],
      [d.win ? Math.round(100 * d.winFem / d.win) + '%' : '–', P('husi kanorin manán-na\'in mak feto (' + d.winFem + ' husi ' + d.win + ')', 'of winning students were girls (' + d.winFem + ' of ' + d.win + ')'), '#169b8f', d.win ? d.winFem / d.win : 0],
      [String(d.munWin), P('Munisípiu ho tópiku manán-na\'in', 'Municipalities with winning topics'), NV.navy2], [String(d.dixs.length), P('Dixiplina: ', 'Disciplines: ') + d.dixs.map(x => dixL(x.l)).join(', '), '#1565c0']];
    if (f.kampoN) im5.push([f.kampoN, P('Partisipante estudu kampu', 'Field study participants') + (f.kampo ? P(' iha ', ' at ') + f.kampo : ''), '#1b7f5a']);
    const iw = (W - 88 - 14 * (im5.length - 1)) / im5.length;
    im5.forEach((s, i) => { const x = 44 + i * (iw + 14); box(c, x, cy, iw, 150, 14, s[2]); txt(c, s[0], x + 16, cy + 50, MO(800, 40), '#fff'); lines(c, s[1], x + 16, cy + 76, iw - 30, MO(600, 13.5), '#fff', 16.5, 4);
      if (s[3] != null) { box(c, x + 16, cy + 134, iw - 32, 6, 3, 'rgba(255,255,255,.35)'); box(c, x + 16, cy + 134, Math.max(6, (iw - 32) * s[3]), 6, 3, '#fff'); } });
    cy += 150 + 30;
    // top 10
    const T = d.t10;
    if (T.length) {
      const rows = Math.ceil(T.length / 2), colW = (W - 88 - 60 - 30) / 2, tw2 = colW - 48 - 62;
      // mede kada projetu: títulu (to'o 3 liña), eskola (1), naran (hotu, to'o 4 liña)
      const meas = T.map(p => { c.font = MO(700, 14); const tl = wrap(c, p.tit, tw2).slice(0, 3); c.font = MO(500, 12); const el = wrap(c, p.esk, tw2).slice(0, 1); c.font = MO(600, 11.5); const nl = wrap(c, p.naran.join(' · '), tw2).slice(0, 4);
        return { tl, el, nl, h: Math.max(64, tl.length * 17 + el.length * 15 + nl.length * 14 + 18) }; });
      const rowH = Array.from({ length: rows }, (_, r) => Math.max(meas[r].h, meas[r + rows] ? meas[r + rows].h : 0));
      const hdr = im.icia ? 128 : 72, th = hdr - 2 + rowH.reduce((a, b) => a + b, 0) + 34; box(c, 44, cy, W - 88, th, 20, NV.navy);
      txt(c, '★  TOP 10 LMSM ' + y, 74, cy + 46, MO(800, 26), '#fff'); c.font = MO(800, 26); const tw = c.measureText('★  TOP 10 LMSM ' + y).width;
      if (im.icia) {   // logo ICIA iha sorin loos títulu Top 10
        const lh = 92, lw = lh * im.icia.width / im.icia.height, bx = W - 44 - 30 - lw - 16; iciaBox(c, im, bx, cy + 14, lh, 8, 12);
        c.font = MO(800, 14); const cap = ICIA_TXT(), cw2 = c.measureText(cap).width; txt(c, cap, bx - 18, cy + 74, MO(800, 14), NV.gold, 'right');
        c.fillStyle = NV.gold; c.fillRect(74 + tw + 16, cy + 37, Math.max(10, bx - 18 - (74 + tw + 16)), 2); void cw2;
      } else { c.fillStyle = NV.gold; c.fillRect(74 + tw + 16, cy + 37, W - 88 - 60 - tw - 16, 2); }
      T.forEach((p, i) => { const col = i < rows ? 0 : 1, row = i < rows ? i : i - rows, x = 74 + col * (colW + 30), yy = cy + hdr + rowH.slice(0, row).reduce((a, b) => a + b, 0), rhh = rowH[row], m = meas[i];
        if (row) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x, yy - 6, colW, 1); }
        const rc = ['#f2b431', '#c9ced6', '#d08a4e'][i] || '#2c4a78', my = yy + rhh / 2 - 6; c.beginPath(); c.arc(x + 18, my, 18, 0, 2 * Math.PI); c.fillStyle = rc; c.fill(); txt(c, String(i + 1), x + 18, my + 7, MO(800, 17), i < 3 ? NV.navy : '#fff', 'center');
        const tx = x + 48; let ly = yy + 14;
        m.tl.forEach(l => { txt(c, l, tx, ly, MO(700, 14), '#fff'); ly += 17; });
        m.el.forEach(l => { txt(c, l, tx, ly, MO(500, 12), '#c9d3e3'); ly += 15; });
        m.nl.forEach(l => { txt(c, l, tx, ly, MO(600, 11.5), NV.gold); ly += 14; });
        if (p.pontu) txt(c, Number(p.pontu).toFixed(1), x + colW, my + 7, MO(800, 19), NV.gold, 'right'); });
      txt(c, P('Rezultadu Top 10 tuir pontu média (0–100)', 'Top 10 ranked by average score (0–100)'), 74, cy + th - 16, MO(500, 12), '#c9d3e3');
      cy += th + 50;
    }
    // slogan + rodapé
    const s1 = '"SESIM - Kaer rasik, Koko rasik, Buka rasik, ', s2 = 'mak foin hatene LOOS!"'; c.font = 'italic ' + MO(800, 28); const w1 = c.measureText(s1).width, w2 = c.measureText(s2).width;
    txt(c, s1, (W - w1 - w2) / 2, cy, 'italic ' + MO(800, 28), NV.navy); txt(c, s2, (W - w1 - w2) / 2 + w1, cy, 'italic ' + MO(800, 28), '#d8343f');
    cy = Math.max(cy + 40, 1452);
    c.fillStyle = NV.navy; c.fillRect(0, cy, W, 4);
    txt(c, P('Divizaun Siénsia (SESIM) · ho apoiu husi Ministériu Edukasaun Timor-Leste, SANTOS (doadór prinsipál) no Bayu-Undan', 'Science Division (SESIM) · with support from the Ministry of Education of Timor-Leste, SANTOS (principal donor) and Bayu-Undan'), W / 2, cy + 30, MO(500, 13.5), NV.grey, 'center');
    txt(c, f.kontaktu || '', W / 2, cy + 54, MO(700, 14), NV.navy, 'center');
    if (im.icia) txt(c, ICIA_PARS(), W / 2, cy + 76, MO(500, 12.5), NV.grey, 'center');
    const Hf = cy + (im.icia ? 96 : 76), out = document.createElement('canvas'); out.width = W * K; out.height = Hf * K; out.getContext('2d').drawImage(cv, 0, 0); return out;
  }

  // ── Opsaun 2: Kalendáriu – dezeñu "Dalan LMSM" (estrada ho paragem kada atividade) ──
  async function drawKal(d, im) {
    const HK = 1528, cv = document.createElement('canvas'); cv.width = W * K; cv.height = HK * K; const c = cv.getContext('2d'); c.scale(K, K);
    const f = d.f, y = d.year, ph = (st.photos || []).filter(Boolean), EMO = '"Segoe UI Emoji","Noto Color Emoji",sans-serif';
    const bg = c.createLinearGradient(0, 0, 0, HK); bg.addColorStop(0, '#fbfcfe'); bg.addColorStop(1, '#eef3fa'); c.fillStyle = bg; c.fillRect(0, 0, W, HK);
    c.fillStyle = 'rgba(19,41,75,.05)'; for (let gx = 0; gx < 54; gx++) for (let gy = 0; gy < 30; gy++) if ((gx + gy) % 2 === 0) { c.beginPath(); c.arc(gx * 20 + 10, 420 + gy * 20, 1.6, 0, 2 * Math.PI); c.fill(); }
    wmark(c, im, 520, 700, 0.06);
    header2(c, im, 110);

    // ── HERO: navy ho faixa diagonál osan-mean ──
    const hy = 115, hh = 300, hg = c.createLinearGradient(0, hy, W, hy + hh); hg.addColorStop(0, '#0f2240'); hg.addColorStop(1, '#1d3d6e'); c.fillStyle = hg; c.fillRect(0, hy, W, hh);
    c.save(); c.beginPath(); c.rect(0, hy, W, hh); c.clip();
    c.fillStyle = 'rgba(242,180,49,.95)'; c.beginPath(); c.moveTo(W - 470, hy + hh); c.lineTo(W - 360, hy); c.lineTo(W - 330, hy); c.lineTo(W - 440, hy + hh); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.moveTo(W - 420, hy + hh); c.lineTo(W - 310, hy); c.lineTo(W - 250, hy); c.lineTo(W - 360, hy + hh); c.closePath(); c.fill();
    [['π', 60, hy + 270, 60], ['∑', 470, hy + 80, 44], ['√x', 520, hy + 270, 36], ['⚛', 380, hy + 290, 40]].forEach(q => txt(c, q[0], q[1], q[2], 'italic 700 ' + q[3] + 'px Georgia, serif', 'rgba(255,255,255,.07)'));
    c.restore();
    txt(c, ((f.titulu || P('KALENDÁRIU ATIVIDADE', 'ACTIVITY CALENDAR')) + (f.ed ? '  ·  ' + P('EDISAUN BA-' + f.ed, ordEN(f.ed) + ' EDITION') : '')).toUpperCase(), 44, hy + 52, MO(800, 16), NV.gold, 'left', 4);
    c.font = MO(800, 104); const lw = c.measureText('LMSM ').width; txt(c, 'LMSM ', 40, hy + 152, MO(800, 104), '#fff');
    const lg = c.createLinearGradient(0, hy + 70, 0, hy + 155); lg.addColorStop(0, '#ffd977'); lg.addColorStop(1, '#e79a0c'); txt(c, y, 40 + lw, hy + 152, MO(800, 104), lg);
    const st1 = P('Komemorasaun Loron Mundiál Siénsia no Matemátika', 'World Science and Mathematics Day Celebration'), sz1 = fit(c, st1, q => MO(700, q), 23, 600, 14); txt(c, st1, 44, hy + 190, MO(700, sz1), '#fff');
    // chips
    let cx = 44; [['🗓️', f.data], ['📍', f.lugar], ['🔭', f.kampo]].filter(x => String(x[1] || '').trim()).forEach(x => {
      const s = x[1]; c.font = MO(700, 15); const w = Math.min(c.measureText(s).width + 58, 600 - (cx - 44)); if (w < 90) return;
      box(c, cx, hy + 212, w, 36, 18, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.35)'); txt(c, x[0], cx + 20, hy + 236, '16px ' + EMO, '#fff', 'center');
      const z = fit(c, s, q => MO(700, q), 15, w - 50, 10); txt(c, s, cx + 36, hy + 236, MO(700, z), '#fff'); cx += w + 10; });
    if (false) {   // (uluk: pill ho logo ICIA – agora logo iha painél loos)
      const lh = 58, lw = lh * im.icia.width / im.icia.height, tx0 = ICIA_TXT(), nz = fit(c, tx0, q => MO(800, q), 16, 540 - lw - 50, 11); c.font = MO(800, nz); const nw = Math.min(600, lw + 46 + c.measureText(tx0).width + 24);
      box(c, 44, hy + 254, nw, lh + 8, 16, '#fff'); c.drawImage(im.icia, 44 + 14, hy + 258, lw, lh); c.fillStyle = 'rgba(19,41,75,.18)'; c.fillRect(44 + 14 + lw + 10, hy + 266, 1.5, lh - 16);
      txt(c, tx0, 44 + 14 + lw + 22, hy + 258 + lh / 2 + 6, MO(800, nz), NV.navy); }
    else if (f.banner) { const bz = fit(c, f.banner, q => 'italic ' + MO(600, q), 16, 555, 10); txt(c, f.banner, 44, hy + 278, 'italic ' + MO(600, bz), '#c9d6ea'); }
    if (im.icia) {   // painél mutin: logo LMSM | logo ICIA + legenda
      const pw = 300, ph0 = 236, px = W - 40 - pw, py = hy + (hh - ph0) / 2;
      c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 18; c.shadowOffsetY = 6; box(c, px, py, pw, ph0, 22, '#fff'); c.restore();
      box(c, px, py, pw, ph0, 22, null, NV.gold, 4);
      const lh = 150, ly = py + 18;
      const lw1 = im.wm ? lh * im.wm.width / im.wm.height : 0, lw2 = lh * 0.98 * im.icia.width / im.icia.height, gapL = 26;
      const sx = px + (pw - lw1 - lw2 - gapL) / 2;
      if (im.wm) c.drawImage(im.wm, sx, ly, lw1, lh);
      c.fillStyle = 'rgba(19,41,75,.2)'; c.fillRect(sx + lw1 + gapL / 2 - 1, ly + 18, 2, lh - 36);
      c.drawImage(im.icia, sx + lw1 + gapL, ly + lh * 0.01, lw2, lh * 0.98);
      c.fillStyle = NV.gold; c.fillRect(px + 30, py + ph0 - 56, pw - 60, 2);
      const cap = ICIA_TXT(), cz = fit(c, cap, q => MO(800, q), 14, pw - 36, 10); txt(c, cap, px + pw / 2, py + ph0 - 26, MO(800, cz), NV.navy, 'center');
    } else {
    // sírkulu: foto ka logo LMSM
    const ox = W - 175, oy = hy + hh / 2, R = 118;
    c.beginPath(); c.arc(ox, oy, R + 14, 0, 2 * Math.PI); c.fillStyle = NV.gold; c.fill(); c.beginPath(); c.arc(ox, oy, R + 6, 0, 2 * Math.PI); c.fillStyle = '#fff'; c.fill();
    c.save(); c.beginPath(); c.arc(ox, oy, R, 0, 2 * Math.PI); c.clip();
    if (ph[0]) { const s = Math.max(2 * R / ph[0].width, 2 * R / ph[0].height); c.drawImage(ph[0], ox - ph[0].width * s / 2, oy - ph[0].height * s * 0.4, ph[0].width * s, ph[0].height * s); }
    else { c.fillStyle = '#fff'; c.fillRect(ox - R, oy - R, 2 * R, 2 * R); if (im.wm) { const h = 170, w = h * im.wm.width / im.wm.height; c.drawImage(im.wm, ox - w / 2, oy - h / 2, w, h); } }
    c.restore(); }
    const phs = im.icia ? ph : ph.slice(1);   // foto: logo iha hero → foto hotu ba dalan; la'e → foto 1 iha sírkulu
    c.fillStyle = NV.gold; c.fillRect(0, hy + hh, W, 6);

    // ── DALAN LMSM: estrada ho paragem ──
    const it = tlItems(f.tl).slice(0, 6), top = 470, bot = 1066, n = Math.max(1, it.length), step = (bot - top) / n;
    txt(c, P('DALAN LMSM ' + y, 'THE LMSM ' + y + ' JOURNEY'), W / 2, 452, MO(800, 18), NV.navy, 'center', 6);
    const COL = ['#1565c0', '#f2b431', '#169b8f', '#d8343f', '#7b4bb7', '#ef8a2e'], ICO = ['📢', '🚌', '🔭', '🏆', '🏠', '⭐'];
    const pts = it.map((e, i) => ({ x: W / 2 + 0 * (i % 2 ? 70 : -70), y: top + step * (i + 0.5) }));
    // liña hahú iha sírkulu primeiru no remata iha sírkulu ikus (la tama ba títulu 'DALAN LMSM')
    const road = w => { if (!pts.length) return; c.beginPath(); c.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(q => c.lineTo(q.x, q.y)); c.lineWidth = w; c.lineCap = 'butt'; c.stroke(); };
    c.strokeStyle = '#c9d3e1'; road(34); c.strokeStyle = '#dfe6f0'; road(26); c.strokeStyle = '#fff'; c.setLineDash([12, 12]); road(3); c.setLineDash([]);
    const MI = { jan: 0, fev: 1, feb: 1, mar: 2, abr: 3, apr: 3, mai: 4, may: 4, jun: 5, jul: 6, ago: 7, aug: 7, set: 8, sep: 8, out: 9, oct: 9, nov: 10, dez: 11, dec: 11 };
    const MON = { jan: 'JAN', fev: 'FEV', feb: 'FEV', mar: 'MAR', abr: 'ABR', apr: 'ABR', mai: 'MAI', may: 'MAI', jun: 'JUN', jul: 'JUL', ago: 'AGO', aug: 'AGO', set: 'SET', sep: 'SET', out: 'OUT', oct: 'OUT', nov: 'NOV', dez: 'DEZ', dec: 'DEZ' };
    it.forEach((e, i) => {
      const q = pts[i], col = COL[i % COL.length], left = i % 2 === 0, m = String(e.d).match(/(\d{1,2})\s*([A-Za-zÀ-ÿ]+)?/);
      // marka data
      c.save(); c.shadowColor = 'rgba(19,41,75,.3)'; c.shadowBlur = 10; c.shadowOffsetY = 4; c.beginPath(); c.arc(q.x, q.y, 44, 0, 2 * Math.PI); c.fillStyle = col; c.fill(); c.restore();
      c.beginPath(); c.arc(q.x, q.y, 44, 0, 2 * Math.PI); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
      if (m) { txt(c, m[1], q.x, q.y + 6, MO(800, 34), '#fff', 'center'); const mo = MON[String(m[2] || '').slice(0, 3).toLowerCase()] || String(m[2] || '').slice(0, 3).toUpperCase(), MEN = { FEV: 'FEB', ABR: 'APR', MAI: 'MAY', AGO: 'AUG', SET: 'SEP', OUT: 'OCT', DEZ: 'DEC' };
        txt(c, PE ? (MEN[mo] || mo) : mo, q.x, q.y + 28, MO(800, 13), '#fff', 'center', 2); }
      else lines(c, e.d, q.x, q.y - 4, 76, MO(800, 13), '#fff', 15, 2, 'center');
      // kartaun
      const cxx2 = left ? q.x + 66 : 44, cw = left ? W - 44 - cxx2 : q.x - 66 - 44, ch = Math.min(96, step - 16), cy = q.y - ch / 2;
      c.save(); c.shadowColor = 'rgba(19,41,75,.13)'; c.shadowBlur = 14; c.shadowOffsetY = 4; box(c, cxx2, cy, cw, ch, 16, '#fff'); c.restore();
      box(c, left ? cxx2 : cxx2 + cw - 7, cy, 7, ch, 3, col);
      const ix = left ? cxx2 + 34 : cxx2 + 26; txt(c, ICO[i % ICO.length], ix, cy + 38, '24px ' + EMO, NV.navy, 'center');
      const lg = 0;   // logo ICIA iha hero (la repete iha kartaun)
      if (lg) { const lw = lg * im.icia.width / im.icia.height; c.drawImage(im.icia, cxx2 + cw - (left ? 14 : 20) - lw, cy + (ch - lg) / 2, lw, lg); }
      const tx = ix + 26, tw = cw - (tx - cxx2) - 18 - (lg ? lg + 14 : 0);
      const tn = lines(c, e.t, tx, cy + (e.x ? 32 : ch / 2 + 7), tw, MO(800, 19), NV.navy, 22, 1);
      if (e.x) lines(c, e.x, tx, cy + 56, tw, MO(500, 14.5), NV.grey, 18, ch > 84 ? 2 : 1);
      // sorin seluk: foto (se iha) ka númeru paragem + loron semana
      const ex0 = left ? 44 : q.x + 66, ew = left ? q.x - 66 - 44 : W - 44 - ex0, near = left ? ex0 + ew : ex0, al = left ? 'right' : 'left', sg = left ? -1 : 1;
      const pic = phs[1 + i];
      if (pic) { const fh = step - 18, gp = 26, pw = Math.min(ew - gp - 4, Math.round(fh * 2.2)), px = left ? near - gp - pw : near + gp;   // gp: dook husi sírkulu data no dalan   // foto boot: altura kompletu paragem
        c.save(); c.translate(px + pw / 2, q.y); c.rotate(sg * 0.012); c.shadowColor = 'rgba(0,0,0,.2)'; c.shadowBlur = 10; c.shadowOffsetY = 4; box(c, -pw / 2, -fh / 2, pw, fh, 8, '#fff'); c.restore();
        c.save(); c.translate(px + pw / 2, q.y); c.rotate(sg * 0.012); cover(c, pic, -pw / 2 + 6, -fh / 2 + 6, pw - 12, fh - 12, 5, 0.3); c.restore(); }
      else {
        const num = String(i + 1).padStart(2, '0'); c.save(); c.globalAlpha = 0.16; txt(c, num, left ? near - 6 : near + 6, q.y + 30, MO(800, 92), col, al); c.restore();
        c.font = MO(800, 92); const nw = c.measureText(num).width, tx2 = left ? near - nw - 22 : near + nw + 22;
        let wd = ''; const mi = m ? MI[String(m[2] || '').slice(0, 3).toLowerCase()] : null, yy = (String(e.d).match(/\d{4}/) || [y])[0];
        if (m && mi != null) { const dt = new Date(+yy, mi, +m[1]); if (!isNaN(dt)) wd = P(['Domingu', 'Segunda', 'Tersa', 'Kuarta', 'Kinta', 'Sesta', 'Sábadu'], ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'])[dt.getDay()]; }
        if (wd) txt(c, wd.toUpperCase(), tx2, q.y - 6, MO(800, 15), col, al, 2);
        txt(c, P('Paragem ', 'Stop ') + (i + 1) + P(' husi ', ' of ') + it.length, tx2, q.y + (wd ? 16 : 6), MO(600, 13), NV.grey, al);
      }
    });

    // ── númeru ──
    const sy = 1084; box(c, 44, sy, W - 88, 92, 22, NV.navy);
    const S5 = [[d.reg, P('Tópiku rejistu', 'Topics registered')], [d.ev, P('Tópiku avalia', 'Topics evaluated')], [d.pa, P('Tópiku pasa', 'Topics passed')], [d.t10.length, P('Projetu Top 10', 'Top 10 projects')], [d.munAll, P('Munisípiu', 'Municipalities')]], sw = (W - 88) / S5.length;
    S5.forEach((v, i) => { const x = 44 + i * sw; if (i) { c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(x, sy + 20, 1.5, 64); }
      txt(c, String(v[0]), x + sw / 2, sy + 50, MO(800, 38), NV.gold, 'center'); txt(c, v[1].toUpperCase(), x + sw / 2, sy + 74, MO(700, 12), '#dfe6f1', 'center', 1.5); });
    if (d.dixs.length) { const pills = d.dixs.map(x => dixL(x.l) + ' ' + x.n); c.font = MO(700, 13); const pw = pills.map(t2 => c.measureText(t2).width + 24), tot = pw.reduce((a, b) => a + b + 8, 0) - 8; let px = (W - tot) / 2;
      pills.forEach((t2, k) => { box(c, px, sy + 100, pw[k], 26, 13, '#fff', 'rgba(19,41,75,.25)'); txt(c, t2, px + pw[k] / 2, sy + 118, MO(700, 13), NV.navy, 'center'); px += pw[k] + 8; }); }

    // ── kartaun informasaun: tema · fatin · foto ka Top 10 ──
    const iy = 1218, ih = 104, gap = 16, w3 = (W - 88 - 2 * gap) / 3;
    const tg = c.createLinearGradient(44, iy, 44 + w3, iy + ih); tg.addColorStop(0, '#1565c0'); tg.addColorStop(1, '#0f2240'); box(c, 44, iy, w3, ih, 18, tg);
    txt(c, P('TEMA ', 'THEME ') + y + ' · UNESCO', 64, iy + 28, MO(800, 12), NV.gold, 'left', 2); txt(c, '“', 58, iy + 90, FR(800, 56), 'rgba(242,180,49,.55)');
    lines(c, (f.tema || '').replace(/^["“”]+|["“”]+$/g, ''), 92, iy + 56, w3 - 64, 'italic ' + MO(800, 17), '#fff', 21, 3);
    const x2 = 44 + w3 + gap; c.save(); c.shadowColor = 'rgba(19,41,75,.13)'; c.shadowBlur = 12; c.shadowOffsetY = 4; box(c, x2, iy, w3, ih, 18, '#fff'); c.restore(); box(c, x2, iy, w3, 6, 3, NV.gold);
    txt(c, '📍', x2 + 26, iy + 44, '22px ' + EMO, NV.navy, 'center'); txt(c, P('FATIN', 'VENUE'), x2 + 46, iy + 40, MO(800, 12), '#b07d0a', 'left', 2);
    lines(c, f.fatin || '', x2 + 22, iy + 60, w3 - 40, MO(700, 14), NV.navy, 17, 3);
    const x3 = x2 + w3 + gap;
    if (phs[0]) { c.save(); c.translate(x3 + w3 / 2, iy + ih / 2); c.rotate(-0.04); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 14; c.shadowOffsetY = 5; box(c, -w3 / 2, -ih / 2 - 6, w3, ih + 12, 6, '#fff'); c.restore();
      c.save(); c.translate(x3 + w3 / 2, iy + ih / 2); c.rotate(-0.04); cover(c, phs[0], -w3 / 2 + 8, -ih / 2 + 2, w3 - 16, ih - 4, 4); c.restore(); }
    else { const gg = c.createLinearGradient(x3, iy, x3, iy + ih); gg.addColorStop(0, '#ffd977'); gg.addColorStop(1, '#f2b431'); box(c, x3, iy, w3, ih, 18, gg);
      txt(c, '🏆', x3 + 44, iy + 48, '36px ' + EMO, NV.navy, 'center'); txt(c, String(d.t10.length), x3 + 84, iy + 52, MO(800, 42), NV.navy); txt(c, P('Projetu Top 10', 'Top 10 projects'), x3 + 84, iy + 72, MO(800, 14), NV.navy);
      lines(c, P(d.win + ' kanorin manán-na\'in husi munisípiu ' + d.munWin, d.win + ' winning students from ' + d.munWin + ' municipalities'), x3 + 22, iy + 90, w3 - 40, MO(600, 13), '#3b2a00', 15, 1); }

    // ── slogan SESIM ──
    const s1 = 'SESIM - Kaer rasik, Koko rasik, Buka rasik, ', s2 = 'mak foin hatene LOOS!'; let zz = 28; c.font = 'italic ' + MO(800, zz);
    while (zz > 16 && c.measureText(s1 + s2).width > W - 100) { zz--; c.font = 'italic ' + MO(800, zz); }
    const w1 = c.measureText(s1).width, w2 = c.measureText(s2).width, sgy = 1362; txt(c, s1, (W - w1 - w2) / 2, sgy, 'italic ' + MO(800, zz), NV.navy); txt(c, s2, (W - w1 - w2) / 2 + w1, sgy, 'italic ' + MO(800, zz), '#d8343f');

    // ── rodapé ──
    const fy = 1392; c.fillStyle = NV.navy; c.fillRect(0, fy, W, HK - fy); c.fillStyle = NV.gold; c.fillRect(0, fy, W, 5);
    txt(c, P('Organiza', 'Organized by'), 44, fy + 40, MO(600, 13), '#c9d3e3'); txt(c, P('Divizaun Siénsia (SESIM)', 'Science Division (SESIM)'), 44, fy + 62, MO(800, 17), '#fff'); txt(c, P('KNTLU · Ministériu Edukasaun', 'TLNCU · Ministry of Education'), 44, fy + 82, MO(500, 13), '#c9d3e3');
    const k = String(f.kontaktu || '').split('·').map(s => s.trim()).filter(String), web = k.find(s => /\.(tl|org|com|net)\b/.test(s) && !/@/.test(s)) || '', mail = k.find(s => /@/.test(s)) || '', tel = k.find(s => /\+?\d[\d\s]{6,}/.test(s)) || '';
    if (web) { c.font = MO(800, 16); const ww = c.measureText(web).width + 60; box(c, (W - ww) / 2, fy + 30, ww, 46, 23, NV.gold); txt(c, '🌐', (W - ww) / 2 + 24, fy + 59, '17px ' + EMO, NV.navy, 'center'); txt(c, web, (W - ww) / 2 + 42, fy + 59, MO(800, 16), NV.navy); }
    if (mail) txt(c, '✉  ' + mail, W - 44, fy + 48, MO(600, 14), '#fff', 'right'); if (tel) txt(c, '☎  ' + tel, W - 44, fy + 72, MO(600, 14), '#fff', 'right');
    txt(c, P('Doadór prinsipál: SANTOS no Bayu-Undan  ·  Ho apoiu husi Ministériu Edukasaun Timor-Leste', 'Principal donors: SANTOS and Bayu-Undan  ·  With support from the Ministry of Education of Timor-Leste'), W / 2, HK - (im.icia ? 34 : 20), MO(500, 12), '#9fb0c8', 'center');
    if (im.icia) txt(c, ICIA_PARS(), W / 2, HK - 14, MO(500, 12), '#9fb0c8', 'center');
    return cv;
  }

  async function render(d) {
    const im = { logos: await Promise.all(LOGOS.map(img)), wm: await img(WM), icia: st.icia === false ? null : await img(ICIA_LOGO) }; await fonts();
    PE = st.plang === 'en';
    if (st.kind === 're') return [await drawRekap(d, im)];
    if (st.kind === 'ka') return [await drawKal(d, im)];
    const out = [await drawMain(d, im)], L = listPages(d, im);
    for (let i = 0; i < L.pages.length; i++) out.push(await drawList(d, im, L.cols, L.pages[i], i + 1, L.pages.length));
    return out;
  }

  // ── UI ──
  const CSS = '#lmPR{position:fixed;inset:0;z-index:100000;background:rgba(10,20,15,.72);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:18px 10px;font:15px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '#lmPR *{box-sizing:border-box}#lmPR .pb{background:#fff;color:#1d2b28;border-radius:16px;max-width:1100px;width:100%;padding:16px 18px 22px;box-shadow:0 12px 40px rgba(0,0,0,.35)}' +
    '#lmPR .ph{display:flex;gap:10px;align-items:center;flex-wrap:wrap}#lmPR h2{margin:0;font-size:20px;color:#0b5d55;flex:1 1 auto}' +
    '#lmPR button,#lmPR select{font:600 14px inherit;font-family:inherit;border:1px solid #c9d8d4;background:#fff;color:#0b5d55;border-radius:10px;padding:8px 12px;cursor:pointer}' +
    '#lmPR button.pri{background:#0b5d55;color:#fff;border-color:#0b5d55}#lmPR .tabs{display:flex;gap:6px;margin:12px 0 8px;flex-wrap:wrap}#lmPR .tabs button.on{background:#e3f1ed;border-color:#0b5d55}' +
    '#lmPR .hint{color:#56645f;font-size:13.5px;margin:4px 0 10px}#lmPR .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}' +
    '#lmPR .grid figure{margin:0;background:#f3f6f5;border-radius:10px;padding:6px}#lmPR .grid img{width:100%;display:block;border-radius:6px;cursor:zoom-in}#lmPR figcaption{display:flex;gap:6px;justify-content:space-between;align-items:center;font-size:13px;margin-top:6px}' +
    '#lmPR .frm{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px 12px;margin-bottom:10px}#lmPR .frm label{display:flex;flex-direction:column;font-size:12.5px;color:#56645f;gap:3px}' +
    '#lmPR .frm input{font:14px inherit;font-family:inherit;padding:7px 9px;border:1px solid #c9d8d4;border-radius:8px}#lmPR .act{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px}' +
    '#lmPR .msg{padding:20px;text-align:center;color:#56645f}#lmPRbig{position:fixed;inset:0;z-index:100001;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;cursor:zoom-out}#lmPRbig img{max-width:96vw;max-height:96vh}';
  let st = null;
  function shell() {
    if (!document.getElementById('lmPRcss')) { const s = document.createElement('style'); s.id = 'lmPRcss'; s.textContent = CSS; document.head.appendChild(s); }
    let w = document.getElementById('lmPR'); if (w) w.remove();
    w = document.createElement('div'); w.id = 'lmPR'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.innerHTML = '<div class="pb"><div class="ph"><h2>' + esc(t('title')) + '</h2><label>' + esc(t('year')) + ' <select id="prY"></select></label><button id="prX">' + esc(t('close')) + '</button></div>' +
      '<div class="tabs"><button data-tb="fin">' + esc(t('tabFinal')) + '</button>' + (st.api ? '<button data-tb="gen">' + esc(t('tabGen')) + '</button><button data-tb="sv">' + esc(t('tabSaved')) + '</button>' : '') + '</div><div id="prB"></div></div>';
    document.body.appendChild(w);
    const close = () => { w.remove(); document.removeEventListener('keydown', onKey); }, onKey = e => { if (e.key === 'Escape' && !document.getElementById('lmPRbig')) close(); };
    document.addEventListener('keydown', onKey); w.querySelector('#prX').onclick = close; w.onclick = e => { if (e.target === w) close(); };
    w.querySelectorAll('[data-tb]').forEach(b => b.onclick = () => tab(b.dataset.tb));
    w.querySelector('#prY').onchange = e => { st.year = e.target.value; st.d = null; tab(st.tab); };
    return w;
  }
  function years(list) { const s = document.getElementById('prY'); s.innerHTML = list.map(y => '<option' + (String(y) === String(st.year) ? ' selected' : '') + '>' + esc(y) + '</option>').join(''); }
  function big(src) { const b = document.createElement('div'); b.id = 'lmPRbig'; b.innerHTML = '<img alt="" src="' + esc(src) + '">'; b.onclick = () => b.remove(); document.body.appendChild(b); }
  const kname = () => (st.plang === 'en' ? { re: 'Final_Poster_Recap_LMSM_', ka: 'Final_Poster_Calendar_LMSM_' }[st.kind] || 'Results_Announcement_LMSM_' : { re: 'Poster_Final_Rekapitulasaun_LMSM_', ka: 'Poster_Final_Kalendariu_LMSM_' }[st.kind] || 'Anunsiu_Rezultadu_LMSM_') + st.year;
  const fname = (i, n) => kname() + (n > 1 ? '_' + String(i + 1).padStart(2, '0') : '') + '.png';
  function gallery(srcs, dl, caps, pdfs) {
    return '<div class="grid">' + srcs.map((s, i) => '<figure><img src="' + esc(s) + '" alt="' + esc(caps ? caps[i] : t('page') + ' ' + (i + 1)) + '" data-big="' + esc(s) + '" loading="lazy"><figcaption><span>' + esc(caps ? caps[i] : t('page') + ' ' + (i + 1) + ' / ' + srcs.length) + '</span><span>' +
      (pdfs ? '<a download href="' + esc(pdfs[i]) + '"><button>⬇ PDF</button></a> ' : '') +
      (dl ? '<a download="' + esc(caps ? s.split('/').pop() : fname(i, srcs.length)) + '" href="' + esc(s) + '"><button>' + esc(caps ? '⬇ JPG' : t('png')) + '</button></a>' : '') + '</span></figcaption></figure>').join('') + '</div>';
  }
  function bindGallery(el) { el.querySelectorAll('[data-big]').forEach(i => i.onclick = () => big(i.dataset.big)); }
  async function tab(k) {
    st.tab = k; const w = document.getElementById('lmPR'); if (!w) return;
    w.querySelectorAll('[data-tb]').forEach(b => b.classList.toggle('on', b.dataset.tb === k));
    const B = w.querySelector('#prB');
    if (k === 'fin') {
      years(Object.keys(FINAL).concat(st.years || []).filter((v, i, a) => a.indexOf(v) === i).sort().reverse());
      const F = FINAL[st.year];
      if (!F) { B.innerHTML = '<p class="msg">' + esc(t('noFinal')) + '</p>'; return; }
      const O = F.ofisial || [];
      B.innerHTML = (O.length ? '<h3 style="margin:6px 0 2px;color:#0b5d55">' + esc(t('ofH') + ' ' + st.year) + '</h3>' +
          (st.api ? '<p class="hint">' + esc(t('ofHint')) + '</p><div id="prOf"><p class="msg">' + esc(t('loading')) + '</p></div>' : '<p class="hint" style="background:#fff8e1;border:1px solid #ecd49a;border-radius:10px;padding:10px 12px">' + esc(t('ofLock')) + '</p>') +
          '<h3 style="margin:18px 0 2px;color:#0b5d55">' + esc(t('anH') + ' ' + st.year) + '</h3>' : '') +
        '<p class="hint">' + esc(t('finalHint')) + ' · ' + esc(F.data) + '</p>' +
        '<div class="act"><button class="pri" id="prPrint">' + esc(t('print')) + '</button></div>' + gallery(F.img, true);
      bindGallery(B); B.querySelector('#prPrint').onclick = () => printImgs(F.img);
      if (O.length && st.api) loadOfisial(O);
      return;
    }
    if (k === 'sv') {
      B.innerHTML = '<p class="msg">' + esc(t('loading')) + '</p>';
      try {
        const L = await st.api('posterLista');
        if (!L.length) { B.innerHTML = '<p class="msg">' + esc(t('svNone')) + '</p>'; return; }
        const adm = !blocked();
        B.innerHTML = '<p class="hint">' + esc(t('svHint')) + '</p><div style="display:flex;flex-direction:column;gap:8px">' + L.map(x => '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#f3f6f5;border-radius:10px;padding:8px 10px">' +
          '<span style="flex:1 1 260px;min-width:0"><b style="overflow-wrap:anywhere">' + esc(x.naran) + '</b><br><small style="color:#56645f">' + esc(new Date(x.data).toLocaleString()) + ' · ' + (x.tamañu / 1048576).toFixed(1) + ' MB' + (x.nota ? ' · ' + esc(x.nota) : '') + '</small></span>' +
          '<button data-sv="v" data-id="' + esc(x.id) + '">' + esc(t('view')) + '</button>' + (adm ? (window.lmsmPubFonte ? '<button data-sv="w" data-id="' + esc(x.id) + '" title="Publika ba web">🌐 Web</button>' : '') + '<button data-sv="d" data-id="' + esc(x.id) + '">⬇ PNG</button><button data-sv="x" data-id="' + esc(x.id) + '" title="' + esc(t('delQ')) + '">' + t('del') + '</button>' : '') + '</div>').join('') + '</div>';
        const get = async id => { const r = await st.api('posterFile', id), bin = atob(r.data), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return { url: URL.createObjectURL(new Blob([u8], { type: 'image/png' })), naran: r.naran }; };
        B.querySelectorAll('[data-sv]').forEach(b => b.onclick = async () => {
          const o = b.textContent; b.disabled = true; b.textContent = '⏳';
          try {
            if (b.dataset.sv === 'x') { if (confirm(t('delQ'))) { await st.api('posterHamoos', b.dataset.id); return tab('sv'); } }
            else if (b.dataset.sv === 'w') { const x = L.find(y => y.id === b.dataset.id), r = await st.api('posterFile', x.id), yr = (String(x.naran + ' ' + x.nota).match(/20\d\d/) || [st.year])[0];
              window.lmsmPubFonte.open({ api: st.api, fileId: x.id, mime: 'image/png', naran: x.naran, preview: 'data:image/png;base64,' + r.data, tinan: yr, tipu: 'anunsiu', privasidade: true }); }
            else { const f2 = await get(b.dataset.id); if (b.dataset.sv === 'v') big(f2.url); else if (!blocked()) { const a = document.createElement('a'); a.href = f2.url; a.download = f2.naran; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 3000); } }
          } catch (e) { alert((e && e.message) || e); } finally { if (b.isConnected) { b.disabled = false; b.textContent = o; } }
        });
      } catch (e) { B.innerHTML = '<p class="msg">⚠ ' + esc((e && e.message) || e) + '</p>'; }
      return;
    }
    // jera automátiku
    B.innerHTML = '<p class="msg">' + esc(t('loading')) + '</p>';
    try {
      if (!st.years) {
        const all = await st.api('dadusDashboard', {}); st.years = (all.istoria || []).filter(r => r.projetu).map(r => String(r.tinan)); st.ist = all.istoria || [];
        if (st.years.indexOf(String(st.year)) < 0) st.year = st.years[st.years.length - 1] || st.year;
      }
      years(st.years.slice().reverse());
      if (!st.d) {
        const y = st.year, [E, P, A] = await Promise.all([st.api('dadusLista', 'Edisaun', { tinan: y }), st.api('dadusLista', 'Projetu', { tinan: y }), st.api('dadusLista', 'Partisipante', { tinan: y })]);
        const ed = (E.rows || [])[0] || {}, ist = (st.ist || []).find(r => String(r.tinan) === String(y)) || {};
        st.d = compute(y, P.rows || [], A.rows || [], ed); st.raw = { P: P.rows || [], A: A.rows || [] };
        st.ov = (await kvGet('ov:' + y)) || {};
        st.reg = null; { const ic0 = await kvGet('icia'); st.icia = ic0 === false ? false : true; }
        if (OF[y]) try { const R = await st.api('posterTimRej', OF[y].t10.map(o => ({ tit: o[0], esk: o[1] }))); st.reg = {}; R.forEach(r => { if (r.found && r.naran.length) st.reg[nk(r.tit)] = r.naran; }); } catch (e) { st.reg = null; }
        const F = FINAL[y];
        st.d.f = { lugar: ed.munisipiu || ist.munisipiu || '', tema: ed.tema || ist.tema || '', data: ed.data_eventu || '', fatin: [ed.fatin, ed.munisipiu ? 'Munisípiu ' + ed.munisipiu : ''].filter(Boolean).join(', '), kampo: '',
          msg: '', foot: 'Rezultadu finál · Komisaun Organizadór LMSM ' + y + ' · ' + (F ? F.data : new Date().toLocaleDateString('pt-PT')) };
        st.d.f.msg = 'Parabéns ba ekipa ' + st.d.pa + ' ne\'ebé pasa!  Lista kompletu tópiku pasa iha imajen tuirmai.';
        const D0 = DEF[y] || {};
        Object.assign(st.d.f, { ed: D0.ed || '', nota: D0.nota || '', kampoN: D0.kampoN || '', kontaktu: KONTAKTU, titulu: 'KALENDÁRIU ATIVIDADE',
          banner: 'Kanorin husi munisípiu ' + st.d.munAll + ' hasoru malu iha siénsia no matemátika', tl: D0.tl || ((ed.data_eventu || '') + ' | Eventu prinsipál LMSM | ' + (ed.fatin || '')) });
        if (D0.kampo && !st.d.f.kampo) st.d.f.kampo = D0.kampo;
        const ft = st.d.f, fe = Object.assign({}, ft, {
          data: dEN(ft.data), fatin: placeEN(ft.fatin), kampo: placeEN(ft.kampo), lugar: ft.lugar,
          msg: 'Congratulations to the ' + st.d.pa + ' teams that passed! The full list of passed topics is on the following pages.',
          foot: 'Final results · LMSM ' + y + ' Organizing Committee · ' + dEN(F ? F.data : new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })),
          nota: D0.notaEN || (D0.nota ? 'Official National Selection for ICIA (International Creativity and Innovation Award)' : ''),
          titulu: 'ACTIVITY CALENDAR', banner: 'Students from ' + st.d.munAll + ' municipalities come together through science and mathematics',
          tl: D0.tlEN || ((dEN(ed.data_eventu || '')) + ' | LMSM main event | ' + placeEN(ed.fatin || '')) });
        const sT = await kvGet('f:' + y + ':tet'), sE = await kvGet('f:' + y + ':en'); if (sT) { Object.keys(sT).forEach(k => { if (typeof sT[k] === 'string') sT[k] = sT[k].replace(/Seleksaun/g, 'Selesaun').replace(/seleksaun/g, 'selesaun'); }); Object.assign(ft, sT); } if (sE) Object.assign(fe, sE);
        st.d.fl = { tet: ft, en: fe }; st.d.f = st.d.fl[st.plang === 'en' ? 'en' : 'tet'];
      }
      if (!st.d.ev) { B.innerHTML = '<p class="msg">' + esc(t('none')) + '</p>'; return; }
      if (!st.photos) { const pb = await kvGet('ph'); st.photos = pb && pb.length ? await Promise.all(pb.map(b => img(URL.createObjectURL(b)))) : []; }
      const f = st.d.f, inp = (k2, lab) => '<label>' + esc(t(lab)) + '<input data-f="' + k2 + '" value="' + esc(f[k2]) + '"></label>';
      st.kind = st.kind || 'an';
      const KD = [['an', 'kAn'], ['re', 'kRe'], ['ka', 'kKa']], ks = st.kind;
      const flds = { an: ['lugar', 'tema', 'data', 'fatin', 'kampo', 'msg', 'foot'], re: ['lugar', 'tema', 'data', 'fatin', 'kampo', 'kampoN', 'ed', 'nota', 'kontaktu'], ka: ['titulu', 'lugar', 'tema', 'data', 'fatin', 'kampo', 'banner', 'kontaktu'] }[ks];
      const pl = st.plang === 'en' ? 'en' : 'tet', hasOf = !!OF[st.year]; if (!st.src) st.src = hasOf ? 'of' : 'db';
      B.innerHTML = (hasOf ? '<div class="act" role="radiogroup"><b style="align-self:center;font-size:13px;color:#56645f">' + esc(t('src')) + ':</b>' +
          [['of', t('srcOf')], ['db', t('srcDb')]].map(x2 => '<button data-src="' + x2[0] + '" class="' + (st.src === x2[0] ? 'pri' : '') + '" aria-pressed="' + (st.src === x2[0]) + '">' + esc(x2[1]) + '</button>').join('') + '</div>' + compareHtml() : '') +
        '<div class="act" role="radiogroup" aria-label="' + esc(t('plang')) + '"><b style="align-self:center;font-size:13px;color:#56645f">' + esc(t('plang')) + ':</b>' + [['tet', 'Tetun'], ['en', 'English']].map(x => '<button data-pl="' + x[0] + '" class="' + (pl === x[0] ? 'pri' : '') + '" aria-pressed="' + (pl === x[0]) + '">' + x[1] + '</button>').join('') + '</div>' +
        '<div class="act" role="radiogroup" aria-label="' + esc(t('kind')) + '">' + KD.map(k => '<button data-kind="' + k[0] + '" class="' + (ks === k[0] ? 'pri' : '') + '" aria-pressed="' + (ks === k[0]) + '">' + esc(t(k[1])) + '</button>').join('') + '</div>' +
        '<p class="hint">' + esc(ks === 're' ? t('kReH') : ks === 'ka' ? t('kKaH') : t('genHint')) + '</p><div class="frm">' + flds.map(k2 => inp(k2, k2)).join('') + '</div>' +
        (ks !== 'an' ? '<label style="display:inline-flex;gap:8px;align-items:center;margin:2px 0 8px;font-weight:600;color:#0b5d55"><input type="checkbox" id="prIcia" style="width:20px;height:20px;min-height:0;margin:0"' + (st.icia === false ? '' : ' checked') + '> ' + esc(t('icia')) + '</label>' : '') +
        (ks !== 'an' ? '<div class="frm" style="grid-template-columns:1fr"><label>' + esc(t('tl')) + '<textarea data-f="tl" rows="5" style="font:14px inherit;font-family:inherit;padding:7px 9px;border:1px solid #c9d8d4;border-radius:8px">' + esc(f.tl) + '</textarea></label>' +
          '<label>' + esc(t('fotos')) + '<input type="file" id="prFotos" accept="image/*" multiple><span class="hint" id="prFotosN">' + ((st.photos || []).length ? st.photos.length + ' ' + esc(t('fotosN')) + ' <button type="button" id="prFotosX" style="padding:3px 8px;font-size:12px">' + esc(t('clrPh')) + '</button>' : '') + '</span></label></div>' : '') +
        editorHtml(ks) +
        '<div class="act"><button id="prRe">' + esc(t('regen')) + '</button><button class="pri" id="prPdf">' + esc(t('pdf')) + '</button><button id="prPr">' + esc(t('print')) + '</button>' + (blocked() ? '' : '<button id="prDrive">' + esc(t('drive')) + '</button>') + '<span class="hint" id="prSv" style="align-self:center;margin:0"></span></div><div id="prOut"><p class="msg">' + esc(t('making')) + '</p></div>';
      const go = async () => {
        B.querySelectorAll('[data-f]').forEach(i => { f[i.dataset.f] = i.value.trim(); });
        const out = B.querySelector('#prOut'); out.innerHTML = '<p class="msg">' + esc(t('making')) + '</p>';
        const cvs = await render(applyOv(st.d));
        // blob: (la'ós data:) – imajen boot ho foto (MB barak) la bele download liuhusi link data: iha Chrome
        (st.srcs || []).forEach(u => { if (/^blob:/.test(u)) { try { URL.revokeObjectURL(u); } catch (e) { self.lmsmErr && lmsmErr(e, 'poster-rezultadu:778'); } delete imgs[u]; } });
        st.srcs = await Promise.all(cvs.map(cv => new Promise(r => cv.toBlob(b => r(b ? URL.createObjectURL(b) : cv.toDataURL('image/png')), 'image/png'))));
        out.innerHTML = gallery(st.srcs, true); bindGallery(out);
        try { const blobs = await Promise.all(st.srcs.map(u => fetch(u).then(r => r.blob()))); await kvPut(lastKey(), { blobs, time: Date.now(), fp: fpOf(st.d) + '|' + JSON.stringify(st.ov || {}).length + ':' + JSON.stringify(st.ov || {}).split('').reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 3) });
          driveSync().catch(e => { self.lmsmErr && lmsmErr(e, 'poster-rezultadu:781'); }); await kvPut('f:' + st.year + ':' + (st.plang === 'en' ? 'en' : 'tet'), Object.assign({}, f));
          const sv = B.querySelector('#prSv'); if (sv) sv.textContent = t('autoSaved'); } catch (e) { self.lmsmErr && lmsmErr(e, 'poster-rezultadu:785'); }
      };
      B.querySelector('#prRe').onclick = go;
      B.querySelector('#prPdf').onclick = () => preview('pdf'); B.querySelector('#prPr').onclick = () => preview('print');
      bindEditor(B, go);
      B.querySelectorAll('[data-src]').forEach(b => b.onclick = () => { B.querySelectorAll('[data-f]').forEach(i => { f[i.dataset.f] = i.value.trim(); }); st.src = b.dataset.src; st.ov = {}; kvPut('ov:' + st.year, {}); tab('gen'); });
      const ic = B.querySelector('#prIcia'); if (ic) ic.onchange = () => { st.icia = ic.checked; kvPut('icia', ic.checked); go(); };
      const syb = B.querySelector('#ofSync'); if (syb) syb.onclick = () => ofSyncDb(syb);
      const fxb = B.querySelector('#ofFix'); if (fxb) fxb.onclick = () => ofFixDb(fxb);
      B.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { B.querySelectorAll('[data-f]').forEach(i => { f[i.dataset.f] = i.value.trim(); }); st.plang = b.dataset.pl; st.d.f = st.d.fl[st.plang]; tab('gen'); });
      B.querySelectorAll('[data-kind]').forEach(b => b.onclick = () => { B.querySelectorAll('[data-f]').forEach(i => { f[i.dataset.f] = i.value.trim(); }); st.kind = b.dataset.kind; tab('gen'); });
      const fi = B.querySelector('#prFotos');
      const fx = B.querySelector('#prFotosX'); if (fx) fx.onclick = async () => { st.photos = []; await kvPut('ph', []); B.querySelectorAll('[data-f]').forEach(i => { f[i.dataset.f] = i.value.trim(); }); tab('gen'); };
      const dv = B.querySelector('#prDrive'); if (dv) dv.onclick = async () => { const o = dv.textContent; dv.disabled = true; dv.textContent = t('driving'); const sv = B.querySelector('#prSv');
        try { for (let i = 0; i < (st.srcs || []).length; i++) { const b = await fetch(st.srcs[i]).then(r => r.blob()); await st.api('posterRai', { naran: fname(i, st.srcs.length), data: await blobB64(b), tinan: st.year, tipu: st.kind, lian: st.plang || 'tet' }); }
          if (sv) sv.textContent = t('driveOk'); } catch (e) { if (sv) sv.textContent = '⚠ ' + ((e && e.message) || e); } finally { dv.disabled = false; dv.textContent = o; } };
      if (fi) fi.onchange = async () => { kvPut('ph', [...fi.files].slice(0, 8)); st.photos = await Promise.all([...fi.files].slice(0, 8).map(fl => new Promise(r => { const rd = new FileReader(); rd.onload = () => img(rd.result).then(r); rd.onerror = () => r(null); rd.readAsDataURL(fl); })));
        const n = B.querySelector('#prFotosN'); if (n) n.textContent = st.photos.filter(Boolean).length + ' ' + t('fotosN'); go(); };
      const last = await kvGet(lastKey());
      if (last && last.blobs && last.blobs.length && last.fp === fpOf(st.d) + '|' + JSON.stringify(st.ov || {}).length + ':' + JSON.stringify(st.ov || {}).split('').reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 3)) {   // dadus la muda → hatudu poster rai ona; muda → kria fali
        (st.srcs || []).forEach(u => { if (/^blob:/.test(u)) { try { URL.revokeObjectURL(u); } catch (e) { self.lmsmErr && lmsmErr(e, 'poster-rezultadu:803'); } } });
        st.srcs = last.blobs.map(b => URL.createObjectURL(b)); const out = B.querySelector('#prOut');
        out.innerHTML = '<p class="hint" style="background:#eef7f4;border:1px solid #cfe3dd;border-radius:10px;padding:8px 10px">' + esc(t('savedAt')) + ' · ' + esc(new Date(last.time).toLocaleString()) + '. ' + esc(t('savedHint')) + '</p>' + gallery(st.srcs, true); bindGallery(out);
      } else await go();
      staleSync().catch(e => { self.lmsmErr && lmsmErr(e, 'poster-rezultadu:806'); });
    } catch (e) { B.innerHTML = '<p class="msg">⚠ ' + esc((e && e.message) || e) + '</p>'; }
  }
  // poster ofisiál husi servidór (Admin / KO). PDF: Admin de'it.
  async function loadOfisial(O) {
    const box = document.getElementById('prOf'); if (!box) return;
    const ln = t('LN').split('|'), lnOf = l => ln[['tet', 'en', 'pt'].indexOf(l)] || l;
    try {
      st.of = st.of || {};
      for (const l of O) if (!st.of[l]) st.of[l] = (await st.api('getPosterOfisial', l)).img;
      if (!box.isConnected) return;
      box.innerHTML = '<div class="grid">' + O.map(l => '<figure><img src="' + st.of[l] + '" alt="' + esc(lnOf(l)) + '" data-big="' + esc(st.of[l]) + '"><figcaption><span>' + esc(lnOf(l)) + '</span>' +
        (blocked() ? '' : '<span>' + (window.lmsmPubFonte ? '<button data-ofweb="' + l + '" title="Publika ba web">🌐 Web</button> ' : '') + '<button data-ofpdf="' + l + '">⬇ PDF</button></span>') + '</figcaption></figure>').join('') + '</div>';
      bindGallery(box);
      box.querySelectorAll('[data-ofweb]').forEach(b => b.onclick = async () => { b.disabled = true; try { await window.lmsmPubFonte.ofisial(st.api, b.dataset.ofweb); } catch (e) { alert((e && e.message) || e); } finally { b.disabled = false; } });
      box.querySelectorAll('[data-ofpdf]').forEach(b => b.onclick = async () => {
        if (blocked()) return; const old = b.textContent; b.disabled = true; b.textContent = '…';
        try { const r = await st.api('getPosterOfisialPdf', b.dataset.ofpdf), bin = atob(r.data), u8 = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
          const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u8], { type: 'application/pdf' })); a.download = r.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
        } catch (e) { alert((e && e.message) || e); } finally { b.disabled = false; b.textContent = old; }
      });
    } catch (e) { if (box.isConnected) box.innerHTML = '<p class="msg">⚠ ' + esc((e && e.message) || e) + '</p>'; }
  }
  // Rai iha aparellu (IndexedDB): testu kada tinan/lian, foto, no poster ikus kada tipu/tinan/lian
  let dbP = null;
  function idb() { if (dbP) return dbP; dbP = new Promise((ok, no) => { try { const r = indexedDB.open('lmsmPoster', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }); return dbP; }
  async function kvGet(k) { try { const db = await idb(); return await new Promise(ok => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); }); } catch (e) { return null; } }
  async function kvPut(k, v) { try { const db = await idb(); await new Promise(ok => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = ok; tx.onerror = ok; }); } catch (e) { self.lmsmErr && lmsmErr(e, 'poster-rezultadu:836'); } }
  const LAYOUT_V = '20261213e';   // troka bainhira dezeñu poster muda → poster rai iha aparellu / Drive kria fali
  const fpOf = d => { const x = Object.assign({ lay: LAYOUT_V, src: st.src || '', reg: st.reg || null, icia: st.icia !== false, ik: st.kind }, d); delete x.f; delete x.fl; delete x.ed; return JSON.stringify(x).length + ':' + JSON.stringify(x).split('').reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7); };
  const NUMK = [['ev', 'Tópiku avalia ona'], ['pa', 'Tópiku pasa'], ['la', 'Tópiku la pasa'], ['esk', 'Eskola / instituisaun'], ['kan', 'Kanorin partisipa'], ['man', 'Manorin akompañante'], ['mun', 'Munisípiu'], ['dix', 'Dixiplina'],
    ['reg', 'Tópiku rejistu'], ['kanReg', 'Kanorin rejistu'], ['femReg', 'Kanorin feto rejistu'], ['munAll', 'Munisípiu (rejistu)'], ['win', 'Kanorin manán-na\'in'], ['winFem', 'Manán-na\'in feto'], ['munWin', 'Munisípiu manán-na\'in']];
  // override ida aplika de'it se dadus orijinál sei hanesan (bainhira Sentru Dadus atualiza, dadus foun mak manán)
  function applyOv(d0) {
    const d = baseOf(d0), ov = st.ov || {}, x = Object.assign({}, d); let n = 0;
    Object.keys(ov.num || {}).forEach(k => { const o = ov.num[k]; if (String(d[k]) === String(o.was) && String(o.v) !== '') { x[k] = Number(o.v); n++; } });
    x.t10 = d.t10.map(p => { const o = (ov.t10 || {})[p.pid]; if (!o) return p; const q = Object.assign({}, p);
      ['tit', 'esk', 'pontu'].forEach(k => { if (o[k] && String(p[k]) === String(o[k].was)) { q[k] = o[k].v; n++; } });
      if (o.naran && p.naran.join('\n') === o.naran.was) { q.naran = o.naran.v.split('\n').map(z => z.trim()).filter(Boolean); n++; } return q; });
    x.lista = d.lista.map(r => { const o = (ov.lista || {})[r.pid]; if (!o) return r; const q = Object.assign({}, r);
      ['mun', 'postu', 'niv', 'esk', 'tit'].forEach(k => { if (o[k] && String(r[k]) === String(o[k].was)) { q[k] = o[k].v; n++; } }); return q; });
    x.ovN = n; return x;
  }
  const lastKey = () => 'last:' + st.year + ':' + (st.kind || 'an') + ':' + (st.plang === 'en' ? 'en' : 'tet');
  const blobB64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(b); });
  // ── komparasaun Sentru Dadus ↔ ofisiál ──
  function ofDiff() {
    const O = OF[st.year], d = st.d; if (!O || !d) return null;
    const LBL = { reg: 'Tópiku rejistu', kanReg: 'Kanorin rejistu', femReg: 'Kanorin feto rejistu', munAll: 'Munisípiu (rejistu)', ev: 'Tópiku avalia ona', pa: 'Tópiku pasa', la: 'Tópiku la pasa', esk: 'Eskola / instituisaun', kan: 'Kanorin partisipa (avalia)', man: 'Manorin akompañante', mun: 'Munisípiu (avalia)', dix: 'Dixiplina', win: 'Kanorin manán-na\'in', winFem: 'Manán-na\'in feto', munWin: 'Munisípiu manán-na\'in' };
    const nums = Object.keys(O.num).filter(k => String(d[k]) !== String(O.num[k])).map(k => [LBL[k] || k, d[k], O.num[k]]);
    const teams = O.t10.map((o, i) => { const p = ofMatch(o, d), dt = p ? d.t10.find(z => String(z.pid) === String(p.id)) : null, db = dt ? dt.naran : [];
      const nm = regNames(o), extra = db.filter(n => !nm.some(m => nk(m) === nk(n))), miss = nm.filter(m => !db.some(n => nk(n) === nk(m)));
      return { i: i + 1, o, p, dt, extra, miss, score: p && String(Number(p.pontu)) !== String(o[2]) ? p.pontu : null, top: p && String(p.rezultadu) !== 'TOP 10' }; })
      .filter(x => !x.p || x.extra.length || x.miss.length || x.score != null || x.top);
    return { nums, teams };
  }
  function compareHtml() {
    const D = ofDiff(); if (!D) return '';
    const n = D.nums.length + D.teams.length;
    let h = '<details style="margin:0 0 10px;border:1px solid ' + (n ? '#ecd49a' : '#cfe3dd') + ';border-radius:12px;padding:8px 12px;background:' + (n ? '#fffaf0' : '#f2faf7') + '"' + (st.cmpOpen ? ' open' : '') + ' ontoggle="this.dataset.o=this.open"><summary style="cursor:pointer;font-weight:700;color:#0b5d55">' + esc(t('cmpT')) + ' · ' + (n ? '<span style="color:#b26a00">' + n + ' diferensa</span>' : '✅') + '</summary>' +
      '<p class="hint">' + esc(OF[st.year].fonte) + '</p>';
    const syncB = blocked() ? '' : '<div style="margin:10px 0 2px;padding:10px;border:1px solid #cfe3dd;border-radius:10px;background:#fff"><b>' + esc(t('syncT')) + '</b><p class="hint" style="margin:4px 0 8px">' + esc(t('syncH')) + '</p><button type="button" id="ofSync" class="pri">' + esc(t('syncB')) + '</button> <span class="hint" id="ofSyncM"></span></div>';
    if (!n) return h + '<p>' + esc(t('cmpOk')) + '</p>' + syncB + '</details>';
    if (D.nums.length) h += '<table style="border-collapse:collapse;margin:4px 0 8px;font-size:13px"><tr><th style="text-align:left;padding:3px 8px">Dadus</th><th style="padding:3px 8px">Sentru Dadus</th><th style="padding:3px 8px">Ofisiál</th></tr>' +
      D.nums.map(r => '<tr><td style="padding:3px 8px">' + esc(r[0]) + '</td><td style="padding:3px 8px;text-align:center;color:#b3261e"><b>' + esc(r[1]) + '</b></td><td style="padding:3px 8px;text-align:center;color:#1f7a3d"><b>' + esc(r[2]) + '</b></td></tr>').join('') + '</table>';
    if (D.teams.length) h += '<div style="font-size:13px">' + D.teams.map(x => '<div style="padding:6px 0;border-top:1px solid #eee"><b>Top 10 #' + x.i + ' · ' + esc(x.o[0]) + '</b>' +
      (!x.p ? ' – <span style="color:#b3261e">projetu la hetan iha Sentru Dadus</span>' : '') +
      (x.top ? '<br>· rezultadu iha Sentru Dadus la\'ós TOP 10' : '') + (x.score != null ? '<br>· pontu: <span style="color:#b3261e">' + esc(x.score) + '</span> → <span style="color:#1f7a3d">' + x.o[2] + '</span>' : '') +
      (x.extra.length ? '<br>· <span style="color:#b3261e">' + esc(x.extra.join(', ')) + '</span> – ' + esc(t('cmpExtra')) : '') +
      (x.miss.length ? '<br>· <span style="color:#1f7a3d">' + esc(x.miss.join(', ')) + '</span> – ' + esc(t('cmpMiss')) : '') + '</div>').join('') + '</div>';
    h += '<p class="hint">Númeru seluk (kanorin, feto, manán-na\'in) mai husi lista partisipante: hadi’a iha Sentru Dadus ▸ Lista (kanorin la iha, rejistu dala rua, ka projetu / eskola la hanesan).</p>';
    if (D.teams.length && !blocked()) h += '<button type="button" id="ofFix">' + esc(t('cmpFix')) + '</button> <span class="hint" id="ofFixM"></span>';
    return h + syncB + '</details>';
  }
  // Sentru Dadus tomak = dadus ofisiál (partisipante + rezultadu + Top 10). Haree uluk, depois rai.
  async function ofSyncDb(btn) {
    const msg = m => { const e = document.getElementById('ofSyncM'); if (e) e.textContent = m; };
    const O = OF[st.year], t10 = O ? O.t10.map(o => ({ tit: o[0], esk: o[1], pontu: o[2] })) : [];
    const o0 = btn.textContent; btn.disabled = true; btn.textContent = '⏳ ' + t('loading');
    try {
      const r = await st.api('dadusSinkOfisial', st.year, t10, false);
      const L = (a, n) => a.slice(0, n).map(x => '  · ' + x).join('\n') + (a.length > n ? '\n  · … (+' + (a.length - n) + ')' : '');
      const sum = 'Lista ofisiál: ' + r.kanorin + ' kanorin · ' + r.manorin + ' manorin · ' + r.pasa + ' projetu pasa · ' + r.top10 + ' Top 10\n\n' +
        '➕ Aumenta (' + r.aumenta.length + '):\n' + L(r.aumenta, 12) + '\n\n' +
        '🗑️ Ba Lixu (' + r.hamoos.length + '):\n' + L(r.hamoos, 12) + '\n\n' +
        '✏️ Hadi’a (' + r.hadia + '):\n' + L(r.hadiaEz, 8) + '\n\n' +
        '📁 Projetu (' + r.projetu.length + '):\n' + L(r.projetu, 12) + '\n\nVersaun tuan hotu ba Lixu (bele restaura loron 30). Kontinua?';
      if (!r.aumenta.length && !r.hamoos.length && !r.hadia && !r.projetu.length) { msg(t('cmpOk')); return; }
      if (!confirm(sum)) { msg(''); return; }
      btn.textContent = '⏳ ' + t('edSaving');
      const a = await st.api('dadusSinkOfisial', st.year, t10, true);
      st.d = null; st.cmpOpen = true; st.savedMsg = '';
      await tab('gen');
      const m2 = document.getElementById('ofSyncM'); if (m2) m2.textContent = '✅ ' + a.aumenta.length + ' aumenta · ' + a.hamoos.length + ' ba Lixu · ' + a.hadia + ' hadi’a · ' + a.projetu.length + ' projetu';
    } catch (e) { msg('⚠ ' + ((e && e.message) || e)); }
    finally { if (btn.isConnected) { btn.disabled = false; btn.textContent = o0; } }
  }
  async function ofFixDb(btn) {
    const D = ofDiff(); if (!D || !D.teams.length) return;
    const A = (st.raw.A || []).filter(a => String(a.tinan) === String(st.year)), byId = {}; A.forEach(a => { byId[a.id] = a; });
    const upA = {}, newA = [], upP = {}, plan = [];
    const setA = (a, k, v) => { upA[a.id] = Object.assign(upA[a.id] || Object.assign({}, a), { [k]: v }); };
    D.teams.forEach(x => { if (!x.p) return; const tit = x.p.titulu;
      x.extra.forEach(nm => { const i = x.dt.naran.indexOf(nm), a = byId[x.dt.tids[i]]; if (!a) return; const cur = (upA[a.id] || a).projetu;
        setA(a, 'projetu', String(cur || '').split(';').map(z => z.trim()).filter(z => z && nk(z) !== nk(tit)).join('; ')); plan.push('− ' + nm + ' (' + tit + ')'); });
      x.miss.forEach(nm => { const a = A.find(z => z.kategoria === 'Kanorin' && nk(z.naran) === nk(nm));
        if (a) { const cur = String((upA[a.id] || a).projetu || ''); setA(a, 'projetu', cur.split(';').map(z => z.trim()).filter(Boolean).concat([tit]).join('; ')); if (!a.eskola) setA(a, 'eskola', x.p.eskola); plan.push('+ ' + nm + ' → ' + tit); }
        else { newA.push({ tinan: Number(st.year), naran: nm, kategoria: 'Kanorin', eskola: x.p.eskola, munisipiu: x.p.munisipiu || '', nivel: x.p.nivel || '', projetu: tit }); plan.push('+ ' + nm + ' (foun) → ' + tit); } });
      if (x.score != null || x.top) { upP[x.p.id] = Object.assign({}, x.p, { pontu: x.o[2], rezultadu: 'TOP 10' }); plan.push('★ ' + tit + ': pontu ' + x.o[2] + ', TOP 10'); } });
    if (!plan.length) return;
    if (!confirm('Hadi’a Sentru Dadus tuir formuláriu rejistrasaun (versaun tuan ba Lixu):\n\n' + plan.join('\n'))) return;
    const o = btn.textContent; btn.disabled = true; btn.textContent = '⏳';
    try {
      const ra = Object.values(upA).concat(newA); if (ra.length) await st.api('dadusRaiBarak', 'Partisipante', ra);
      const rp = Object.values(upP); if (rp.length) await st.api('dadusRaiBarak', 'Projetu', rp);
      st.d = null; st.cmpOpen = true; await tab('gen');
    } catch (e) { const m = document.getElementById('ofFixM'); if (m) m.textContent = '⚠ ' + ((e && e.message) || e); btn.disabled = false; btn.textContent = o; }
  }
  // ── editór dadus poster ──
  const ie = (a, v, w, ph) => '<input ' + a + ' value="' + esc(v == null ? '' : v) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + ' style="width:' + (w || '100%') + ';font:13px inherit;font-family:inherit;padding:5px 7px;border:1px solid #c9d8d4;border-radius:7px;box-sizing:border-box">';
  function editorHtml(ks) {
    const d = baseOf(st.d), x = applyOv(st.d), nums = ks === 'an' ? NUMK.slice(0, 8) : ks === 're' ? NUMK.slice(8).concat([['ev', 'Tópiku avalia ona'], ['pa', 'Tópiku pasa']]) : [['reg', 'Tópiku rejistu'], ['ev', 'Tópiku avalia ona'], ['pa', 'Tópiku pasa'], ['munAll', 'Munisípiu (rejistu)'], ['win', 'Kanorin manán-na\'in'], ['munWin', 'Munisípiu manán-na\'in']];
    const th = 'style="text-align:left;font-size:12px;color:#56645f;padding:4px"', td = 'style="padding:3px;vertical-align:top"';
    let h = '<details id="prEdW" style="margin:4px 0 10px;border:1px solid #cfe0db;border-radius:12px;padding:8px 12px;background:#fbfdfc"' + (st.edOpen ? ' open' : '') + '><summary style="cursor:pointer;font-weight:700;color:#0b5d55">' + esc(t('edT')) + (x.ovN ? ' · <span style="color:#b26a00">' + esc(t('edOv')) + '</span>' : '') + '</summary>' +
      '<p class="hint">' + esc(t('edH')) + '</p><h4 style="margin:8px 0 4px">' + esc(t('edNum')) + '</h4><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px">' +
      nums.map(n => '<label style="font-size:12px;color:#56645f">' + esc(n[1]) + ie('data-num="' + n[0] + '"', x[n[0]], '100%', String(d[n[0]])) + '</label>').join('') + '</div>';
    if (ks !== 'an' && d.t10.length) h += '<h4 style="margin:12px 0 4px">' + esc(t('edT10')) + '</h4><div style="overflow:auto"><table style="width:100%;border-collapse:collapse;min-width:640px"><tr><th ' + th + '>#</th><th ' + th + '>Títulu</th><th ' + th + '>Eskola</th><th ' + th + '>Pontu</th><th ' + th + '>' + esc(t('edNm')) + '</th></tr>' +
      x.t10.map((p, i) => '<tr data-t10="' + esc(p.pid) + '"><td ' + td + '><b>' + (i + 1) + '</b></td><td ' + td + '>' + ie('data-k="tit"', p.tit) + '</td><td ' + td + '>' + ie('data-k="esk"', p.esk) + '</td><td ' + td + '>' + ie('data-k="pontu"', p.pontu, '70px') + '</td><td ' + td + '><textarea data-k="naran" rows="' + Math.max(2, p.naran.length) + '" style="width:100%;font:12px inherit;font-family:inherit;padding:5px 7px;border:1px solid #c9d8d4;border-radius:7px;box-sizing:border-box">' + esc(p.naran.join('\n')) + '</textarea></td></tr>').join('') + '</table></div>';
    if (ks === 'an' && d.lista.length) h += '<h4 style="margin:12px 0 4px">' + esc(t('edLis')) + ' (' + d.lista.length + ')</h4><div style="overflow:auto;max-height:420px"><table style="width:100%;border-collapse:collapse;min-width:760px"><tr><th ' + th + '>#</th><th ' + th + '>Munisípiu</th><th ' + th + '>Postu <small>(' + esc(t('edPostu')) + ')</small></th><th ' + th + '>Nivel</th><th ' + th + '>Eskola</th><th ' + th + '>Títulu</th></tr>' +
      x.lista.map((r, i) => '<tr data-lis="' + esc(r.pid) + '"><td ' + td + '>' + (i + 1) + '</td><td ' + td + '>' + ie('data-k="mun"', r.mun) + '</td><td ' + td + '>' + ie('data-k="postu"', r.postu) + '</td><td ' + td + '><select data-k="niv" style="font:13px inherit;font-family:inherit;padding:4px;border:1px solid #c9d8d4;border-radius:7px">' + ['Ensinu Báziku', 'Ensinu Sekundáriu', 'Universitáriu'].map(v => '<option' + (v === r.niv ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></td><td ' + td + '>' + ie('data-k="esk"', r.esk) + '</td><td ' + td + '>' + ie('data-k="tit"', r.tit) + '</td></tr>').join('') + '</table></div>';
    h += '<div class="act" style="margin-top:10px"><button type="button" id="edApl" class="pri">' + esc(t('edApl')) + '</button><button type="button" id="edRes">' + esc(t('edRes')) + '</button>' +
      (blocked() ? '' : '<button type="button" id="edSave">' + esc(t('edSave')) + '</button>') + '<span class="hint" id="edMsg" style="align-self:center;margin:0"></span></div></details>';
    return h;
  }
  function readEditor(B) {   // lee formuláriu → st.ov (rai valór orijinál atu override la manán dadus foun)
    const d = baseOf(st.d), ov = { num: Object.assign({}, (st.ov || {}).num), t10: Object.assign({}, (st.ov || {}).t10), lista: Object.assign({}, (st.ov || {}).lista) };
    B.querySelectorAll('[data-num]').forEach(i => { const k = i.dataset.num; if (i.value.trim() === '' || String(i.value.trim()) === String(d[k])) delete ov.num[k]; else ov.num[k] = { was: d[k], v: i.value.trim() }; });
    B.querySelectorAll('[data-t10]').forEach(tr => { const p = d.t10.find(z => String(z.pid) === tr.dataset.t10); if (!p) return; const o = {};
      ['tit', 'esk', 'pontu'].forEach(k => { const v = tr.querySelector('[data-k="' + k + '"]').value.trim(); if (v !== String(p[k] == null ? '' : p[k])) o[k] = { was: p[k], v }; });
      const nv = tr.querySelector('[data-k="naran"]').value.split('\n').map(z => z.trim()).filter(Boolean).join('\n'); if (nv !== p.naran.join('\n')) o.naran = { was: p.naran.join('\n'), v: nv };
      if (Object.keys(o).length) ov.t10[p.pid] = o; else delete ov.t10[p.pid]; });
    B.querySelectorAll('[data-lis]').forEach(tr => { const r = d.lista.find(z => String(z.pid) === tr.dataset.lis); if (!r) return; const o = {};
      ['mun', 'postu', 'niv', 'esk', 'tit'].forEach(k => { const v = tr.querySelector('[data-k="' + k + '"]').value.trim(); if (v !== String(r[k] || '')) o[k] = { was: r[k], v }; });
      if (Object.keys(o).length) ov.lista[r.pid] = o; else delete ov.lista[r.pid]; });
    st.ov = ov; return kvPut('ov:' + st.year, ov);
  }
  function bindEditor(B, go) {
    const w = B.querySelector('#prEdW'); if (!w) return; w.ontoggle = () => { st.edOpen = w.open; };
    const msg = m => { const e = B.querySelector('#edMsg'); if (e) e.textContent = m; };
    B.querySelector('#edApl').onclick = async () => { await readEditor(B); st.edOpen = true; const f = st.d.f; B.querySelectorAll('[data-f]').forEach(i => { f[i.dataset.f] = i.value.trim(); }); tab('gen'); };
    B.querySelector('#edRes').onclick = async () => { st.ov = {}; await kvPut('ov:' + st.year, {}); st.edOpen = true; tab('gen'); };
    const sv = B.querySelector('#edSave'); if (sv) sv.onclick = async () => {
      await readEditor(B); const o = sv.textContent; sv.disabled = true; sv.textContent = t('edSaving');
      try {
        const P = {}, A = {}; (st.raw.P || []).forEach(r => { P[r.id] = r; }); (st.raw.A || []).forEach(r => { A[r.id] = r; });
        const upP = {}, upA = {}, put = (m, id, k, v) => { if (!id || !m[id]) return; (m === P ? upP : upA)[id] = Object.assign((m === P ? upP : upA)[id] || Object.assign({}, m[id]), { [k]: v }); };
        const unlink = [], extra = [];
        const NIVK = { 'Ensinu Báziku': 'Ensinu Báziku', 'Ensinu Sekundáriu': 'Ensinu Sekundáriu', 'Universitáriu': 'Universitáriu' };
        Object.keys(st.ov.t10 || {}).forEach(pid => { const o = st.ov.t10[pid], p = baseOf(st.d).t10.find(z => String(z.pid) === String(pid)); if (!p) return;
          if (o.tit) put(P, pid, 'titulu', o.tit.v); if (o.esk) put(P, pid, 'eskola', o.esk.v); if (o.pontu) put(P, pid, 'pontu', o.pontu.v);
          if (o.naran && st.src !== 'of') {   // (fonte ofisiál: uza butaun 🔧 hadia ekipa) kompara tuir naran: naran foun → troka naran; naran hasai → hasai ligasaun ho projetu ne'e (kanorin ne'e la'ós husi ekipa ne'e)
            const nv = o.naran.v.split('\n').map(z => z.trim()).filter(Boolean), old = p.tids.map((id, i) => ({ id, nm: p.naran[i] }));
            const gone = old.filter(x => nv.indexOf(x.nm) < 0), add = nv.filter(n => !old.some(x => x.nm === n));
            gone.forEach((x, k) => { if (!A[x.id]) return;
              if (k < add.length) put(A, x.id, 'naran', add[k]);
              else { const pr = String(A[x.id].projetu || '').split(';').map(z => z.trim()).filter(z => z && nk(z) !== nk(p.tit)).join('; '); unlink.push(x.nm + ' (' + p.tit + ')'); put(A, x.id, 'projetu', pr); } });
            if (add.length > gone.length) extra.push(p.tit);
          } });
        Object.keys(st.ov.lista || {}).forEach(pid => { const o = st.ov.lista[pid];
          if (o.tit) put(P, pid, 'titulu', o.tit.v); if (o.esk) put(P, pid, 'eskola', o.esk.v); if (o.mun) put(P, pid, 'munisipiu', o.mun.v); if (o.niv) put(P, pid, 'nivel', NIVK[o.niv.v] || o.niv.v); });
        if (unlink.length && !confirm((st.lang === 'en' ? 'These students will be removed from the project (their record stays; the old version goes to Lixu):\n\n' : 'Kanorin sira ne\'e sei hasai husi projetu (grava la lakon; versaun tuan ba Lixu):\n\n') + unlink.join('\n'))) return;
        const rp = Object.values(upP), ra = Object.values(upA);
        if (!rp.length && !ra.length) { msg(t('edNone')); return; }
        // kanorin uluk, depois projetu: troka títulu projetu atualiza mós ligasaun kanorin (kaskada iha servidór)
        if (ra.length) await st.api('dadusRaiBarak', 'Partisipante', ra);
        if (rp.length) await st.api('dadusRaiBarak', 'Projetu', rp);
        // poster-only (postu, númeru) fika; seluk ne'ebé rai ona hasai husi override
        const keep = { num: st.ov.num || {}, t10: {}, lista: {} }; Object.keys(st.ov.lista || {}).forEach(pid => { if (st.ov.lista[pid].postu) keep.lista[pid] = { postu: st.ov.lista[pid].postu }; });
        Object.keys(st.ov.t10 || {}).forEach(pid => { const n = st.ov.t10[pid].naran, p = baseOf(st.d).t10.find(z => String(z.pid) === String(pid)); if (n && p && n.v.split('\n').length !== p.tids.length) keep.t10[pid] = { naran: n }; });
        st.ov = keep; await kvPut('ov:' + st.year, keep);
        st.d = null; st.edOpen = true; st.savedMsg = t('edSaved'); await tab('gen');
      } catch (e) { msg('⚠ ' + ((e && e.message) || e)); } finally { if (sv.isConnected) { sv.disabled = false; sv.textContent = o; } }
    };
    if (st.savedMsg) { msg(st.savedMsg); st.savedMsg = ''; }
  }
  // ── preview molok imprime / PDF ──
  function preview(kind) {
    if (blocked()) return; const srcs = st.srcs || []; if (!srcs.length) return;
    const b = document.createElement('div'); b.id = 'lmPRpv'; b.style.cssText = 'position:fixed;inset:0;z-index:100002;background:rgba(10,20,15,.9);overflow:auto;padding:14px 10px;font:15px system-ui,sans-serif';
    b.innerHTML = '<div style="max-width:900px;margin:0 auto"><div style="position:sticky;top:0;display:flex;gap:8px;flex-wrap:wrap;align-items:center;background:#fff;border-radius:12px;padding:10px 12px;box-shadow:0 6px 20px rgba(0,0,0,.3)"><b style="flex:1 1 200px;color:#0b5d55">' + esc(t('pvT')) + ' · ' + srcs.length + ' ' + esc(t('page').toLowerCase()) + '</b>' +
      '<button type="button" data-pv="ed" style="padding:8px 12px;border-radius:10px;border:1px solid #c9d8d4;background:#fff;color:#0b5d55;font-weight:700;cursor:pointer">' + esc(t('pvEd')) + '</button>' +
      '<button type="button" data-pv="go" style="padding:8px 12px;border-radius:10px;border:0;background:#0b5d55;color:#fff;font-weight:700;cursor:pointer">' + esc(kind === 'pdf' ? t('pvPdf') : t('pvOk')) + '</button>' +
      '<button type="button" data-pv="x" style="padding:8px 12px;border-radius:10px;border:1px solid #c9d8d4;background:#fff;color:#0b5d55;cursor:pointer">' + esc(t('close')) + '</button></div>' +
      srcs.map((u, i) => '<img src="' + u + '" alt="' + esc(t('page') + ' ' + (i + 1)) + '" style="display:block;width:100%;margin:14px 0;border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,.4)">').join('') + '</div>';
    document.body.appendChild(b); const close = () => b.remove();
    b.querySelector('[data-pv="x"]').onclick = close;
    b.querySelector('[data-pv="ed"]').onclick = () => { close(); const w = document.getElementById('prEdW'); if (w) { w.open = true; st.edOpen = true; w.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
    b.querySelector('[data-pv="go"]').onclick = async e => { const x = e.currentTarget; x.disabled = true; x.textContent = '⏳';
      try { if (kind === 'pdf') await pdf(srcs); else printImgs(srcs); close(); } catch (er) { alert('PDF: ' + ((er && er.message) || er)); x.disabled = false; } };
  }
  // ── Drive: se poster ne'e rai ona iha Drive, troka ho versaun foun automátiku (Admin) ──
  async function driveSync() {
    if (blocked() || !st.api || !(st.srcs || []).length) return;
    let L; try { L = await st.api('posterLista'); } catch (e) { return; }
    const names = st.srcs.map((u, i) => fname(i, st.srcs.length)); if (!names.some(n => L.some(x => x.naran === n))) return;
    for (let i = 0; i < st.srcs.length; i++) { const b = await fetch(st.srcs[i]).then(r => r.blob()); await st.api('posterRai', { naran: names[i], data: await blobB64(b), tinan: st.year, tipu: st.kind, lian: st.plang || 'tet' }); }
    const sv = document.getElementById('prSv'); if (sv) sv.textContent = t('drvAuto');
  }
  // ── Poster hotu iha Drive ho dadus foun: kria fali poster ne'ebé uza dadus tuan (tipu / lian seluk mós) no troka file iha Drive ──
  let staleBusy = false;
  async function staleSync() {
    if (staleBusy || blocked() || !st.api || !st.d) return; staleBusy = true;
    const sv = () => document.getElementById('prSv');
    try {
      let todo = [];
      const layOld = (await kvGet('lay')) !== LAYOUT_V;   // dezeñu foun: poster hotu iha Drive kria fali
      try { todo = (await st.api('docAutoLista')).filter(x => x.fn === 'posterRai' && (layOld || !x.atual)).map(x => { let m = {}; try { m = JSON.parse(x.par || '{}'); } catch (e) { self.lmsmErr && lmsmErr(e, 'poster-rezultadu:1025'); } return m; })
        .filter(m => String(m.tinan) === String(st.year)); }
      catch (e) {   // servidór seidauk iha rejistu dokumentu: poster ne'e de'it, se kópia Drive tuan liu poster agora
        const L = await st.api('posterLista'), n0 = fname(0, (st.srcs || []).length || 1), f0 = L.find(x => x.naran === n0), last = await kvGet(lastKey());
        if (f0 && last && new Date(f0.data).getTime() < last.time - 60000) todo = [{ tinan: st.year, tipu: st.kind, lian: st.plang || 'tet' }];
      }
      const seen = {}; todo = todo.filter(m => { const k = (m.tipu || 'an') + (m.lian || 'tet'); if (seen[k]) return false; seen[k] = 1; return true; });
      if (!todo.length) { kvPut('lay', LAYOUT_V); return; }
      const keep = { kind: st.kind, plang: st.plang, f: st.d.f }; let n = 0;
      for (const m of todo) {
        st.kind = m.tipu || 'an'; st.plang = m.lian === 'en' ? 'en' : 'tet'; st.d.f = st.d.fl[st.plang];
        const cvs = await render(applyOv(st.d));
        for (let i = 0; i < cvs.length; i++) { const b = await new Promise(r => cvs[i].toBlob(r, 'image/png')); await st.api('posterRai', { naran: fname(i, cvs.length), data: await blobB64(b), tinan: st.year, tipu: st.kind, lian: st.plang }); }
        n++;
      }
      st.kind = keep.kind; st.plang = keep.plang; st.d.f = keep.f; kvPut('lay', LAYOUT_V);
      if (sv()) sv().textContent = t('drvAuto') + ' (' + n + ')';
    } finally { staleBusy = false; }
  }
  function blocked() { return typeof window.lmsmIsOC === 'function' && window.lmsmIsOC(); }
  function printImgs(srcs) {
    if (blocked() || !srcs.length) return; const w = window.open('', '_blank'); if (!w) return;
    w.document.write('<html><head><meta charset="utf-8"><title>Anúnsiu Rezultadu LMSM ' + esc(st.year) + '</title><style>@page{size:A4;margin:8mm}body{margin:0}img{display:block;width:100%;max-height:277mm;object-fit:contain;page-break-after:always}img:last-child{page-break-after:auto}</style></head><body>' +
      srcs.map(s => '<img alt="" src="' + s + '">').join('') + '</body></html>');
    w.document.close(); setTimeout(() => { w.focus(); w.print(); }, 800);
  }
  function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('La konsege karrega ' + src)); document.head.appendChild(s); }); }
  async function pdf(srcs) {
    if (blocked() || !srcs.length) return;
    if (!window.jspdf) await loadScript('vendor/jspdf@2.5.1/jspdf.umd.min.js');
    let doc = null;
    for (let i = 0; i < srcs.length; i++) {
      const im = await img(srcs[i]), pw = 297, phh = Math.round(297 * im.height / im.width), sz = [pw, phh];
      if (!doc) doc = new window.jspdf.jsPDF({ unit: 'mm', format: sz, orientation: 'portrait' }); else doc.addPage(sz, 'portrait');
      const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; cv.getContext('2d').drawImage(im, 0, 0);
      doc.addImage(cv.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, pw, phh);
    }
    doc.save((st.tab === 'gen' ? kname() : 'Anunsiu_Rezultadu_LMSM_' + st.year) + '.pdf');
  }

  function open(o) {
    o = o || {}; setLang(o.lang || 'tet');
    st = { api: o.api || null, year: String(o.year || Object.keys(FINAL).sort().pop()), tab: o.tab || (o.api ? 'gen' : 'fin'), years: null, d: null, plang: o.lang === 'en' ? 'en' : 'tet' };   // lian poster tuir lian aplikasaun (bele troka)
    shell(); tab(st.tab);
  }
  function openFinal(year, lang, api) { open({ year: year || Object.keys(FINAL).sort().pop(), lang, tab: 'fin', api }); }
  window.LMSM_PR = { open, openFinal, compute, render, FINAL };

  // ── integrasaun ──
  const curLang = () => { try { return (typeof LANG !== 'undefined' && LANG) || localStorage.getItem('lmsm_lang') || 'tet'; } catch (e) { return 'tet'; } };
  setInterval(() => {
    // aplikasaun (index.html): butaun iha tab 🏆 Poster (Admin / KO)
    const z = document.getElementById('psZip');
    if (z && !document.getElementById('psRez') && typeof window.api === 'function') {
      setLang(curLang()); const b = document.createElement('button'); b.id = 'psRez'; b.className = z.className; b.type = 'button'; b.textContent = t('btnPs');
      b.onclick = () => open({ api: (fn, ...a) => window.api(fn, ...a), lang: curLang() }); z.after(b);
    }
    // Sentru Dadus (dadus.html): kartaun ⚡ Jera Automátiku
    const j = document.getElementById('prJera');
    if (j && !j.dataset.ok && window.LMSM_D) {
      j.dataset.ok = '1';
      j.querySelector('[data-pr="gen"]').onclick = () => open({ api: window.LMSM_D.api, lang: (document.getElementById('jLang') || {}).value || 'tet', year: (document.getElementById('jTinan') || {}).value });
      j.querySelector('[data-pr="fin"]').onclick = () => openFinal((document.getElementById('jTinan') || {}).value in FINAL ? document.getElementById('jTinan').value : undefined, (document.getElementById('jLang') || {}).value, window.LMSM_D.api);
    }
    // ekran login (públiku): link ba poster finál
    const box = document.getElementById('lmLinks');
    if (box && !box.querySelector('[data-prf]')) {
      setLang(curLang()); const d = box.querySelector('div'); if (!d) return;
      const a = document.createElement('a'); a.href = '#'; a.setAttribute('data-prf', '1'); a.style.gridColumn = '1 / -1'; a.textContent = t('pub') + ' ' + Object.keys(FINAL).sort().pop();
      a.onclick = e => { e.preventDefault(); openFinal(undefined, curLang()); }; d.appendChild(a);
    }
  }, 800);
})();
