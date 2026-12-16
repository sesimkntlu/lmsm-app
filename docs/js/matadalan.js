/* LMSM – 📘 Matadalan (tutorial vídeo) – 12-12-2026.
   Tutorial ne'ebé la'o hanesan vídeo: foto ekran (dadus EZEMPLU de'it, laiha naran loos) + testu Tetun + múzika mamar.
   Kapítulu: Browser · Instala aplikasaun · Públiku · Júri · KO no Admin · Sentru Dadus.
   ⬇ MP4: grava tutorial (kapítulu ida ka hotu) hanesan vídeo ho múzika, atu fahe iha WhatsApp / YouTube.
   API: window.LMSM_MD.open(kapítulu?) */
(function () {
  'use strict';
  if (window.LMSM_MD) return;
  const IMG = n => 'img/matadalan/' + n + '.jpg';
  const URL_APP = 'sesimkntlu.github.io/lmsm-app', URL_DAD = 'sesimkntlu.github.io/lmsm-app/dadus.html';
  const C = { bg: '#eef3f1', brand: '#0b5d55', brand2: '#07443e', gold: '#e2b23a', ink: '#17201e', muted: '#56645f', red: '#d8343f' };

  const CH = [
    { k: 'br', l: '🌐 Uza iha browser' }, { k: 'in', l: '📲 Instala aplikasaun' }, { k: 'pu', l: '👋 Ekrán hahú (públiku)' },
    { k: 'ju', l: '⚖️ Juri – avaliasaun' }, { k: 'ad', l: '🛠️ KO no Admin' }, { k: 'sd', l: '📊 Sentru Dadus' }];

  // ───────── slide sira ─────────  hl = [x, y, w, h] (parte husi imajen, 0–1)
  const SL = [
    // ── Browser ──
    { c: 'br', d: 'intro', t: 'Matadalan Aplikasaun no Website LMSM', p: ['Tutorial ida-ne\'e hatudu pasu-pasu oinsá uza aplikasaun LMSM no Sentru Dadus: husi loke, tama (login), ferramenta hotu, to\'o sai.', 'Foto ekrán sira uza dadus EZEMPLU de\'it.', 'Klik ⏭ ka ⏮ atu muda, ka ⏸ atu para.'] },
    { c: 'br', d: 'browser', t: 'Loke iha browser (komputadór ka telefone)', p: ['Loke Google Chrome, Microsoft Edge ka Safari.', 'Hakerek iha leten: ' + URL_APP, 'Sentru Dadus (Admin no KO): ' + URL_DAD, 'Presiza internet. Laiha buat ruma atu instala.'] },
    { c: 'br', d: 'update', t: 'Versaun foun', p: ['Iha kraik pájina iha "Versaun website" (data no oras).', 'Bainhira iha versaun foun, barra mosu: klik "Atualiza agora".', 'Se ekrán la muda: refresh pájina (Ctrl + F5 iha komputadór, ka dada pájina ba kraik iha telefone).'] },
    // ── Instala ──
    { c: 'in', d: 'android', t: 'Android – Google Chrome', p: ['Loke ' + URL_APP + ' iha Chrome.', 'Klik barra matak "📲 Instala" ka menu ⋮ (leten-loos).', 'Hili "Install app" ka "Add to Home screen", depois "Install".', 'Ikon LMSM mosu iha ekrán telefone.'] },
    { c: 'in', d: 'iphone', t: 'iPhone / iPad – Safari', p: ['Loke ' + URL_APP + ' iha Safari.', 'Klik butaun Share ⬆️ (kraik).', 'Hili "Add to Home Screen", depois "Add".', 'iPhone la iha butaun Instala automátiku – uza Share.'] },
    { c: 'in', d: 'inapp', t: 'Link husi Facebook, Messenger ka WhatsApp', p: ['Aplikasaun sira-ne\'e loke link iha browser ki\'ik rasik – la bele instala husi ne\'ebá.', 'Klik ⋮ ka ••• , depois "Open in browser" / "Abrir no navegador".', 'iPhone + WhatsApp: klik ikon Safari 🧭.', 'Depois tuir pasu Android ka iPhone.'] },
    { c: 'in', d: 'app', t: 'Uza hanesan aplikasaun', p: ['Klik ikon LMSM iha ekrán telefone – loke ekrán tomak, la iha barra browser.', 'Email no Kódigu Asesu hanesan iha browser.', 'Aplikasaun atualiza rasik bainhira iha versaun foun.', 'Iha komputadór (Chrome / Edge) mós bele instala: ikon ⊕ iha barra enderesu.'] },
    // ── Públiku ──
    { c: 'pu', img: '01-login-leten', t: 'Ekrán hahú', p: ['Banner LMSM 2014 – 2026 ho slogan SESIM.', '"LMSM 2026 iha númeru": tópiku avalia, pasa, taxa pasa, kanorin no munisípiu.', 'Logo Ministériu Edukasaun no KNTLU, naran eventu, fatin no tinan.'], hl: [[.04, .25, .92, .17]] },
    { c: 'pu', img: '02-login-formulariu', t: 'Tama (login)', p: ['Hili lian: Tetun, Português ka English.', 'Email no Kódigu Asesu ne\'ebé organizadór fó (letra no númeru).', '👁 hatudu / subar kódigu. Avizu mosu se Caps Lock ativu.', 'Klik 🔑 Tama. Kódigu sala dala 3 → blokeia; kontaktu Admin.'], hl: [[.04, .07, .92, .21], [.04, .31, .92, .065]] },
    { c: 'pu', img: '04-husu-asesu', t: 'Rejista ba LMSM 2027', p: ['Seidauk iha kódigu? Klik "📝 Rejista ba LMSM 2027".', 'Loke formuláriu LMSM 2027 atu partisipa, ka haree informasaun iha pájina públiku (la presiza login).', 'Asesu ba dadus kompletu: ema ne\'ebé SESIM konvida liu husi email de\'it.'], hl: [[.04, .06, .92, .1]] },
    { c: 'pu', img: '03-login-esplora', t: 'Esplora – ba ema hotu', p: ['La presiza login.', '🗺️ Istória LMSM · 🧠 Kuíz · 📢 Rezultadu 2026 · 📊 Sentru Dadus.', '💡 "Ita hatene ka lae?": faktu siénsia muda rasik; klik ⟳ Seluk.', 'Tema 2026 husi UNESCO.'], hl: [[.04, .245, .92, .205], [.04, .49, .92, .08]] },
    { c: 'pu', img: '05-rezultadu', t: '📢 Rezultadu 2026', p: ['Poster no lista ofisiál tópiku pasa – públiku.', 'Klik imajen atu haree boot; 🖨 Imprime.', '🔒 Poster ofisiál (ho naran no foto kanorin) Admin no KO de\'it mak haree.'], hl: [[.07, .25, .86, .085]] },
    { c: 'pu', img: '06-istoria', t: '🗺️ Istória LMSM', p: ['Mapa edisaun LMSM 2014 – 2026.', 'Klik númeru iha mapa ka ▶️ atu haree istória kada tinan.', '← App atu fila ba aplikasaun.'], hl: [[.07, .22, .86, .18], [.07, .455, .86, .5]] },
    { c: 'pu', img: '07-kuis', t: '🧠 Kuíz Siénsia no Matemátika', p: ['Hili matéria (Matemátika, Siénsia, Mistura) no nivel.', 'Pergunta 10, segundu 20 kada pergunta; responde lalais hetan bónus.', 'Pontu di\'ak liu rai iha telefone.'], hl: [[.07, .25, .86, .23], [.07, .555, .86, .065]] },
    { c: 'pu', img: '08-aparensia', t: 'Aa – Aparénsia', p: ['Butaun "Aa" iha sorin karuk.', '🌞 Loron / 🌙 Kalan: kór ekrán.', 'A · A+ · A++: tamañu letra boot liu atu lee fasil.'], hl: [[.09, .38, .56, .2]] },
    // ── Júri ──
    { c: 'ju', img: '10-juri-hahu', t: 'Ekrán juri', p: ['Leten: naran no dixiplina · lian · 📅 Ajenda · ↻ Atualiza · "Sai".', 'Hili grupu: 🏫 Eskola ka 🎓 Universitáriu.', 'Kada grupu hatudu tópiku hira no hira mak submete ona (barra progresu).'], hl: [[0, .065, 1, .06], [.02, .29, .96, .29]] },
    { c: 'ju', img: '25-ajenda', t: '📅 Ajenda', p: ['Data, fatin, partisipante no tema.', 'Klik LORON 1, 2, 3… atu haree programa kada loron.', '✕ Taka atu fila.'], hl: [[.03, .09, .94, .3]] },
    { c: 'ju', img: '11-juri-eskola', t: 'Pasu 4 avaliasaun', p: ['Númeru: tópiku hotu · submete ona · sei falta.', '① Hili tópiku → ② Lee dokumentu → ③ Prienxe avaliasaun → ④ Submete.', '"‹ Troka" atu muda grupu.'], hl: [[.05, .28, .9, .1], [.05, .39, .9, .09]] },
    { c: 'ju', img: '12-juri-hili-topiku', t: '① Hili tópiku', p: ['Hili Nivel Eskola, depois Títulu tópiku.', '✓ = Ita submete ona (la bele avalia dala rua).'], hl: [[.05, .61, .9, .21]] },
    { c: 'ju', img: '13-juri-dokumentu', t: '② Lee dokumentu', p: ['📄 Loke Dokumentu: lee relatóriu projetu uluk.', '"Lista tópiku hotu no dokumentu" atu haree tópiku seluk.', 'Depois klik ✍ Hahú avaliasaun.'], hl: [[.05, .44, .47, .06], [.05, .605, .9, .06]] },
    { c: 'ju', img: '14-juri-sesaun1', t: '③ Sesaun 1 – Eskala no justifikasaun', p: ['Kada kritériu: hili valór husi lista, depois hakerek justifikasaun.', 'Resposta rai automátiku (rascunho) – se internét mohu ka Ita sai, kontinua fali depois.'], hl: [[.05, .3, .9, .06], [.05, .425, .9, .095]] },
    { c: 'ju', img: '15-juri-sesaun2', t: '④ Avaliasaun finál no submete', p: ['Sesaun 2: hili Pasa ka La pasa, hakerek komentáriu.', 'Sesaun 3: naran, profisaun no data (prenxe ona).', 'Kraik: "pergunta resposta ona" · 📨 Submete. Hafoin submete la bele troka.'], hl: [[.05, .32, .9, .06], [0, .925, 1, .075]] },
    // ── KO / Admin ──
    { c: 'ad', img: '16-admin-hahu', t: 'Ekrán KO no Admin', p: ['Kategoria: 📊 Avaliasaun · 👥 Partisipante & Atividade · 📄 Dokumentu · 📑 Relatóriu · 🎬 Media · ⚙️ Admin & Sistema.', '🔎 Buka ferramenta: hakerek naran tab.', 'Kartaun prazu no númeru avaliasaun.'], hl: [[.02, .13, .96, .055], [.02, .2, .96, .065], [.05, .51, .9, .2]] },
    { c: 'ad', d: 'cats', t: 'Kategoria no tab', p: [] },
    { c: 'ad', img: '24-ko-hahu', t: 'Komisaun Organizadora (KO): haree de\'it', p: ['KO haree dadus hotu, maibé la bele troka, download ka imprime.', 'Marka-bee "KONFIDENSIÁL" ho naran no email iha ekrán.'], hl: [[0, .47, 1, .055]] },
    { c: 'ad', img: '17-admin-filtru', t: 'Filtru no download', p: ['Buka tópiku; filtru juri, dixiplina, nivel, munisípiu, estatus, rezultadu, eskola.', '⬇ Lista tópiku (Excel / CSV) tuir filtru.', 'Formuláriu hotu no lista tópiku-júri – Word ka PDF.'], hl: [[.04, .22, .92, .45], [.04, .675, .6, .3]] },
    { c: 'ad', img: '19-admin-topiku', t: 'Kartaun tópiku', p: ['Rezultadu: Pasa ✅, La pasa, Seidauk avalia, Hanesan – presiza deside.', 'Juri ne\'ebé avalia no sira-nia desizaun.', 'Loke Dokumentu · Word / PDF fixa avaliasaun · 🏆 Poster · Haree detalle.'], hl: [[.04, .265, .84, .057], [.68, .6, .29, .03]] },
    { c: 'ad', img: '22-admin-poster', t: '🏆 Poster', p: ['Poster parabéns ba kada tópiku pasa (filtru hanesan).', '⬇ ZIP poster hotu · poster A4 · pakote poster + fixa + ajenda.', '📢 Poster Anúnsiu Rezultadu no 🏁 Poster finál · Jera automátiku.'], hl: [[.04, .63, .92, .3]] },
    { c: 'ad', img: '23-poster-jera', t: 'Jera poster automátiku', p: ['Lian poster: Tetun ka English.', 'Tipu: Anúnsiu rezultadu · Poster finál rekapitulasaun · Kalendáriu no fatin.', 'Hadi’a testu, aumenta foto, ⬇ PNG / PDF; ☁️ Rai iha Drive; 🗂️ Poster rai ona.'], hl: [[.06, .275, .88, .235]] },
    { c: 'ad', img: '18-admin-partisipante', t: '👥 Partisipante', p: ['Lista rejistu hotu, Manán Na\'in, Manorin, KO, Staff TLNCU, Juri, Voluntáriu.', 'Download lista; Field Visit no Prezensa iha tab sorin.'], hl: [[.02, .28, .85, .17]] },
    { c: 'ad', img: '20-admin-utilizador', t: '👥 Utilizadór (Admin)', p: ['➕ Aumenta utilizadór / troka dadus.', 'Kada ema: papél, Kódigu Asesu, estatus Ativu.', '🔁 Kódigu foun · ⛔ Blokeia · ✏️ Hadi’a.'], hl: [[.02, .58, .96, .057], [.02, .65, .96, .145]] },
    { c: 'ad', img: '21-admin-ferramenta', t: '⚙️ Ferramenta (Admin)', p: ['Download lista partisipante; tópiku tuir dixiplina.', '↻ Atualiza lista tópiku · 🔓 Fó asesu ba dokumentu · 📄 Google Sheet.', '🗑 Hamoos avaliasaun hotu – kuidadu, la bele fila fali.'], hl: [[.04, .845, .85, .057]] },
    { c: 'ad', img: '26-sai', t: '"Sai" (logout)', p: ['Klik "Sai" iha leten, depois konfirma "Sai".', 'Rascunho seidauk submete rai hela.', 'Seguransa: se la uza aplikasaun minutu barak, sei sai rasik (avizu mosu uluk).'], hl: [[.04, .395, .92, .21]] },
    // ── Sentru Dadus ──
    { c: 'sd', img: '30-dadus-login', t: 'Sentru Dadus – tama', p: ['Loke ' + URL_DAD + ' ka klik "📊 Sentru Dadus" iha aplikasaun.', 'Admin no KO de\'it: email no Kódigu Asesu hanesan.'], hl: [[.16, .18, .68, .15], [.01, .78, .98, .22]] },
    { c: 'sd', img: '31-dadus-dashboard', t: '📊 Dashboard', p: ['Hili Tinan no Lian; ↻ Atualiza.', '⬇ Word · PDF · PPT · 🖨 Imprime · ▶ Aprezenta · 2D / 3D.', 'Kartaun indikadór: klik ⓘ atu hatene definisaun.'], hl: [[.02, .37, .95, .17], [.02, .55, .95, .43]] },
    { c: 'sd', img: '32-dadus-grafiku', t: 'Gráfiku interativu', p: ['Klik parte gráfiku atu filtra dashboard tomak.', 'Kraik kada gráfiku: nota análize automátiku.'], hl: [[.02, .36, .47, .63], [.52, .37, .44, .6]] },
    { c: 'sd', img: '33-dadus-dadus', t: '🗂️ Dadus', p: ['Hili kolesaun (Edisaun, Projetu, Partisipante…), tinan, buka.', '➕ Aumenta · Importa CSV · ⬇ CSV / Word / PDF / PPT / Excel.', 'Duplikadu · Hadi’a barak · Rezultadu husi lista · ☁ Rai iha Drive · Hamoos (ba Lixu).'], hl: [[.02, .37, .8, .08], [.02, .46, .93, .16]] },
    { c: 'sd', img: '34-dadus-lista', t: '👥 Lista Partisipante', p: ['Tab: Lista hotu · Manán Na\'in · Kanorin · Manorin.', 'Buka; ✏️ hadi’a liña; ⬇ Word / PDF / PowerPoint / Excel.', '🔒 Kontaktu: Admin de\'it mak haree.'], hl: [[.02, .55, .72, .17], [.02, .78, .45, .085]] },
    { c: 'sd', img: '35-dadus-relatoriu', t: '📄 Relatóriu', p: ['Hili tinan no lian, klik Gera.', '⬇ Word (bele hadi’a) · PDF · 🖨 Imprime · ☁ Rai PDF iha Drive.'], hl: [[.02, .37, .92, .16]] },
    { c: 'sd', img: '36-dadus-infografiku', t: '📈 Infografiku', p: ['Hili formatu: vertikál A4, orizontál ka sosiál.', 'Gera, depois ⬇ PNG.'], hl: [[.02, .37, .75, .08]] },
    { c: 'sd', img: '37-dadus-galeria', t: '🖼️ Galeria', p: ['Foto no vídeo rai iha Google Drive – privadu.', '➕ Album foun · upload foto; hili ☑ foto atu uza iha aprezentasaun no vídeo.'], hl: [[.13, .37, .84, .08]] },
    { c: 'sd', img: '38-dadus-rejistu', t: '📝 Rejistu', p: ['Konfigurasaun formuláriu rejistrasaun: tinan, loke ba públiku, data taka, tema.', '📋 Kopia link públiku atu fahe ba eskola.', 'Lista pedidu: aprova ka rejeita; ⬇ Excel.'], hl: [[.02, .47, .95, .43]] },
    { c: 'sd', img: '39-dadus-jera', t: '⚡ Jera Automátiku', p: ['Hili tinan no lian, depois klik kartaun.', 'Poster Anúnsiu Rezultadu · Relatóriu · Dashboard · Infografiku.'], hl: [[.02, .58, .96, .42]] },
    { c: 'sd', img: '40-dadus-jera2', t: 'Aprezentasaun no vídeo', p: ['▶ Aprezenta (ekrán tomak) ka ⬇ PowerPoint.', '🎬 Vídeo: hili foto, orden foto (storyboard), soundtrack automátiku, ⬇ download.', 'Lista Tópiku (booklet) no Dadus Excel mós iha ne\'e.'], hl: [[.34, .41, .31, .5], [.66, .41, .31, .5]] },
    { c: 'sd', img: '41-dadus-lixu', t: '🗑️ Lixu', p: ['Dadus ne\'ebé hamoos tama iha ne\'e loron 14.', 'Hili, depois ↩ Restaura; ka ✖ Hamoos permanente.'], hl: [[.02, .37, .95, .16]] },
    { c: 'sd', img: '42-dadus-seguransa', t: '🔒 Seguransa Drive', p: ['🔎 Buka file ne\'ebé "ema hotu ho link" bele loke.', 'Hili, depois 🔒 Taka hili (privadu).', 'Sai: klik "Sai" iha leten-loos. "↩ Aplikasaun" fila ba aplikasaun.'], hl: [[.35, .37, .52, .08], [.9, .085, .08, .075]] },
    { c: 'sd', d: 'end', t: 'Obrigadu barak!', p: ['Presiza ajuda? Kontaktu Divizaun Siénsia (SESIM) – KNTLU.', 'siensia@natcomunesco.gov.tl · +670 7706 2222', 'SESIM – Kaer rasik, Koko rasik, Buka rasik, mak foin hatene LOOS!'] }
  ];
  const CATS = [['📊 Avaliasaun', 'Rezultadu, Top 10, Poster'], ['👥 Partisipante & Atividade', 'Partisipante, Field Visit, Prezensa'], ['📄 Dokumentu', 'Karta, Sertifikadu & ID, Sertifikadu KO, Revizaun email'],
    ['📑 Relatóriu', 'Relatóriu finál, Relatóriu automátiku'], ['🎬 Media', 'Foto no vídeo LMSM'], ['⚙️ Admin & Sistema', 'Utilizadór, Asesu, Ferramenta (Admin de\'it)']];

  // ───────── desenhu ─────────
  const W = 1280, H = 720, F = (w, s) => w + ' ' + s + 'px "Segoe UI", system-ui, Roboto, Arial, sans-serif', EMO = '"Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const imgs = {}; const load = src => imgs[src] || (imgs[src] = new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
  const dur = s => Math.max(7, Math.min(16, 3 + (s.t.length + s.p.join(' ').length) / 22));
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function wrap(g, s, mw) { const out = []; let l = ''; String(s).split(' ').forEach(w => { const t = l ? l + ' ' + w : w; if (g.measureText(t).width > mw && l) { out.push(l); l = w; } else l = t; }); out.push(l); return out; }
  function text(g, s, x, y, font, col, mw, lh) { g.font = font; g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const L = wrap(g, s, mw); L.forEach((l, i) => g.fillText(l, x, y + i * lh)); return L.length * lh; }
  const ease = p => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);

  function frame(g, s, idx, n) {
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#f4f8f6'); bg.addColorStop(1, '#e2eeea'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = C.brand; g.fillRect(0, 0, W, 64); g.fillStyle = C.gold; g.fillRect(0, 64, W, 4);
    g.font = F(800, 22); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText('📘 Matadalan LMSM', 28, 41);
    const ch = CH.find(c => c.k === s.c); g.font = F(600, 18); g.textAlign = 'right'; g.fillStyle = '#d9efe9'; g.fillText((ch ? ch.l : '') + '   ·   ' + (idx + 1) + ' / ' + n, W - 28, 41);
  }
  function panel(g, s, x, y, w, t) {
    let yy = y; g.fillStyle = C.gold; g.fillRect(x, yy, 60, 5); yy += 46;
    yy += text(g, s.t, x, yy, F(800, 34), C.brand2, w, 42) + 10;
    s.p.forEach((pt, i) => { const a = ease((t - 0.6 - i * 0.9) / 0.6); if (a <= 0) return; g.globalAlpha = a;
      g.fillStyle = C.brand; g.beginPath(); g.arc(x + 9, yy - 8, 6, 0, 2 * Math.PI); g.fill();
      yy += text(g, pt, x + 28, yy, F(500, 23), C.ink, w - 28, 31) + 14; g.globalAlpha = 1; });
  }
  function shot(g, im, s, t) {
    const phone = im.height > im.width, bh = phone ? 600 : 540, bw = bh * im.width / im.height, bx = phone ? 120 : 40, by = phone ? 90 : 100;
    const z = 1 + 0.025 * Math.min(1, t / 10);
    g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 30; g.shadowOffsetY = 10; rr(g, bx - 10, by - 10, bw + 20, bh + 20, phone ? 34 : 14); g.fillStyle = phone ? '#16211f' : '#fff'; g.fill(); g.restore();
    g.save(); rr(g, bx, by, bw, bh, phone ? 24 : 8); g.clip(); g.drawImage(im, bx - bw * (z - 1) / 2, by - bh * (z - 1) / 2, bw * z, bh * z);
    (s.hl || []).forEach((h, i) => { const a = ease((t - 0.8 - i * 1.2) / 0.5); if (a <= 0) return; const pulse = 0.5 + 0.5 * Math.sin(t * 4);
      const x = bx + h[0] * bw, y = by + h[1] * bh, w = h[2] * bw, hh = h[3] * bh;
      g.globalAlpha = a; g.fillStyle = 'rgba(226,178,58,.14)'; rr(g, x, y, w, hh, 8); g.fill(); g.lineWidth = 3 + 2 * pulse; g.strokeStyle = C.gold; g.stroke();
      g.fillStyle = C.red; g.beginPath(); g.arc(x + 4, y + 4, 13, 0, 2 * Math.PI); g.fill(); g.fillStyle = '#fff'; g.font = F(800, 15); g.textAlign = 'center'; g.fillText(String(i + 1), x + 4, y + 9); g.globalAlpha = 1; });
    g.restore();
    return bx + bw + (phone ? 70 : 40);
  }
  function phoneMock(g, x, y, w, h, fn) { g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 30; rr(g, x, y, w, h, 36); g.fillStyle = '#16211f'; g.fill(); g.restore();
    rr(g, x + 12, y + 14, w - 24, h - 28, 26); g.fillStyle = '#fff'; g.fill(); g.save(); rr(g, x + 12, y + 14, w - 24, h - 28, 26); g.clip(); fn(x + 12, y + 14, w - 24, h - 28); g.restore(); }
  function addrBar(g, x, y, w, url, menu) { g.fillStyle = '#f1f3f4'; g.fillRect(x, y, w, 64); rr(g, x + 14, y + 14, w - (menu ? 74 : 28), 36, 18); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#d5d9dc'; g.lineWidth = 1; g.stroke();
    g.font = F(500, 15); g.fillStyle = '#333'; g.textAlign = 'left'; g.fillText('🔒 ' + url, x + 26, y + 38); if (menu) { g.font = F(800, 26); g.fillText('⋮', x + w - 40, y + 42); } }
  function appBody(g, x, y, w, h) { g.fillStyle = C.brand; g.fillRect(x, y, w, 120); g.font = F(800, 22); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText('LMSM 2014 – 2026', x + 20, y + 60);
    g.font = F(500, 14); g.fillText('Selebrasaun Loron Mundiál Siénsia…', x + 20, y + 88); g.fillStyle = '#eef3f1'; g.fillRect(x, y + 120, w, h - 120);
    for (let i = 0; i < 4 && 145 + i * 70 + 52 < h; i++) { rr(g, x + 18, y + 145 + i * 70, w - 36, 52, 10); g.fillStyle = '#fff'; g.fill(); } }
  function callout(g, x, y, label, tx, ty) { g.strokeStyle = C.red; g.lineWidth = 4; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke();
    g.font = F(800, 17); const w = g.measureText(label).width + 26; rr(g, x - w / 2, y - 18, w, 36, 18); g.fillStyle = C.red; g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(label, x, y + 6); }
  const DRAW = {
    intro(g, t) { const lg = imgs['img/lmsm.png'], mo = imgs['img/moe.png'], tl = imgs['img/tlncu.png'];
      [mo, tl, lg].forEach((im, i) => { im = im && im.__v; if (im) { const h = 120, w = h * im.width / im.height; g.drawImage(im, 120 + i * 150, 140, w, h); } });
      g.font = '120px ' + EMO; g.textAlign = 'center'; g.fillText('📘', 330, 470); return 600; },
    browser(g, t) { rr(g, 60, 110, 520, 380, 14); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#ccd'; g.stroke(); addrBar(g, 60, 110, 520, URL_APP, false); appBody(g, 60, 174, 520, 316);
      callout(g, 320, 545, 'Hakerek enderesu iha ne\'e', 250, 152); return 640; },
    update(g, t) { rr(g, 60, 110, 520, 420, 14); g.fillStyle = '#fff'; g.fill(); appBody(g, 60, 110, 520, 420); rr(g, 80, 440, 480, 60, 12); g.fillStyle = C.brand2; g.fill();
      g.font = F(700, 17); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText('🔄 Versaun foun disponível', 100, 476); rr(g, 400, 452, 145, 36, 18); g.fillStyle = C.gold; g.fill(); g.fillStyle = C.ink; g.fillText('Atualiza agora', 412, 476);
      callout(g, 330, 590, 'Klik "Atualiza agora"', 470, 490); return 640; },
    android(g, t) { phoneMock(g, 150, 90, 320, 600, (x, y, w, h) => { addrBar(g, x, y + 20, w, URL_APP.slice(0, 18) + '…', true); appBody(g, x, y + 84, w, h - 84);
        const a = ease((t - 1.5) / 0.6); if (a > 0) { g.globalAlpha = a; rr(g, x + w - 210, y + 80, 200, 190, 10); g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 16; g.fill(); g.shadowBlur = 0;
          ['Tab foun', 'Bookmark', '📲 Install app', 'Add to Home screen'].forEach((m, i) => { if (i === 2) { g.fillStyle = 'rgba(226,178,58,.3)'; g.fillRect(x + w - 210, y + 92 + i * 42, 200, 40); } g.font = F(i >= 2 ? 700 : 500, 16); g.fillStyle = C.ink; g.textAlign = 'left'; g.fillText(m, x + w - 196, y + 118 + i * 42); }); g.globalAlpha = 1; } });
      callout(g, 310, 703, 'Klik menu ⋮', 442, 148); return 560; },
    iphone(g, t) { phoneMock(g, 150, 70, 320, 620, (x, y, w, h) => { appBody(g, x, y + 20, w, h - 110); g.fillStyle = '#f1f3f4'; g.fillRect(x, y + h - 90, w, 90); g.font = F(500, 14); g.fillStyle = '#333'; g.textAlign = 'center'; g.fillText(URL_APP, x + w / 2, y + h - 60);
        g.font = '28px ' + EMO; g.fillText('⬆️', x + w / 2, y + h - 20);
        const a = ease((t - 1.8) / 0.6); if (a > 0) { g.globalAlpha = a; rr(g, x + 14, y + 260, w - 28, 170, 14); g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 16; g.fill(); g.shadowBlur = 0;
          ['Copy', '➕ Add to Home Screen', 'Add Bookmark'].forEach((m, i) => { if (i === 1) { g.fillStyle = 'rgba(226,178,58,.3)'; g.fillRect(x + 14, y + 272 + i * 48, w - 28, 46); } g.font = F(i === 1 ? 700 : 500, 17); g.fillStyle = C.ink; g.textAlign = 'left'; g.fillText(m, x + 34, y + 302 + i * 48); }); g.globalAlpha = 1; } });
      callout(g, 460, 640, 'Share ⬆️', 330, 655); return 560; },
    inapp(g, t) { phoneMock(g, 150, 80, 320, 600, (x, y, w, h) => { g.fillStyle = '#1877f2'; g.fillRect(x, y + 20, w, 60); g.font = F(700, 17); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText('✕   ' + URL_APP.slice(0, 16) + '…', x + 14, y + 57); g.font = F(800, 24); g.fillText('•••', x + w - 50, y + 57);
        appBody(g, x, y + 80, w, h - 80); const a = ease((t - 1.5) / 0.6); if (a > 0) { g.globalAlpha = a; rr(g, x + 20, y + h - 170, w - 40, 120, 14); g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 16; g.fill(); g.shadowBlur = 0;
          g.fillStyle = 'rgba(226,178,58,.3)'; g.fillRect(x + 20, y + h - 160, w - 40, 46); g.font = F(700, 17); g.fillStyle = C.ink; g.fillText('🌐 Open in browser', x + 40, y + h - 130); g.font = F(500, 16); g.fillText('Copy link', x + 40, y + h - 80); g.globalAlpha = 1; } });
      callout(g, 310, 703, 'Klik ••• ka ⋮', 425, 138); return 560; },
    app(g, t) { phoneMock(g, 150, 80, 320, 600, (x, y, w, h) => { const sky = g.createLinearGradient(0, y, 0, y + h); sky.addColorStop(0, '#2b5876'); sky.addColorStop(1, '#4e4376'); g.fillStyle = sky; g.fillRect(x, y, w, h);
        const ic = ['📷', '💬', '🗺️', '📞', '🎵', '⚙️', '📧', '📅']; ic.forEach((e, i) => { const cx = x + 40 + (i % 4) * 66, cy = y + 80 + Math.floor(i / 4) * 90; rr(g, cx - 26, cy - 26, 52, 52, 12); g.fillStyle = 'rgba(255,255,255,.25)'; g.fill(); g.font = '28px ' + EMO; g.textAlign = 'center'; g.fillText(e, cx, cy + 10); });
        const lg = imgs['img/icon-192.png'] && imgs['img/icon-192.png'].__v, cx = x + 40, cy = y + 260, s2 = 1 + 0.08 * Math.sin(t * 3);
        g.save(); g.translate(cx, cy); g.scale(s2, s2); rr(g, -28, -28, 56, 56, 12); g.fillStyle = '#fff'; g.fill(); if (lg) g.drawImage(lg, -26, -26, 52, 52); g.restore();
        g.font = F(700, 13); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('LMSM', cx, cy + 46); });
      callout(g, 300, 720 - 30, 'Ikon LMSM', 205, 420); return 560; },
    cats(g, t) { CATS.forEach((c, i) => { const a = ease((t - 0.4 - i * 0.6) / 0.5); if (a <= 0) return; g.globalAlpha = a; const x = 60 + (i % 2) * 590, y = 190 + Math.floor(i / 2) * 160;
        rr(g, x, y, 560, 130, 16); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = 'rgba(11,93,85,.2)'; g.stroke(); g.fillStyle = C.brand; g.fillRect(x, y, 8, 130);
        g.font = F(800, 26); g.fillStyle = C.brand2; g.textAlign = 'left'; g.fillText(c[0], x + 30, y + 50); text(g, c[1], x + 30, y + 90, F(500, 21), C.muted, 500, 28); g.globalAlpha = 1; });
      g.font = F(800, 34); g.fillStyle = C.brand2; g.textAlign = 'left'; g.fillText('Kategoria no tab', 60, 140); return -1; },
    end(g, t) { g.font = '140px ' + EMO; g.textAlign = 'center'; g.fillText('🎉', 330, 420); return 600; }
  };

  async function prep() {
    await Promise.all(['img/lmsm.png', 'img/moe.png', 'img/tlncu.png', 'img/icon-192.png'].map(s => load(s).then(i => { imgs[s].__v = i; })));
    await Promise.all(SL.filter(s => s.img).map(s => load(IMG(s.img)).then(i => { s.__im = i; })));
  }
  function draw(g, s, t, idx, n, prog) {
    frame(g, s, idx, n);
    let px = 640;
    if (s.__im) px = shot(g, s.__im, s, t); else if (DRAW[s.d]) px = DRAW[s.d](g, t);
    if (px > 0) panel(g, s, px, 120, W - px - 50, t);
    g.fillStyle = 'rgba(11,93,85,.15)'; g.fillRect(0, H - 6, W, 6); g.fillStyle = C.gold; g.fillRect(0, H - 6, W * prog, 6);
    const a = Math.min(1, t / 0.4, (dur(s) - t) / 0.4); if (a < 1) { g.fillStyle = 'rgba(238,243,241,' + (1 - Math.max(0, a)) + ')'; g.fillRect(0, 68, W, H - 74); }
  }

  // ───────── múzika ─────────
  let music = null;
  async function track() {
    if (music) return music;
    if (!window.LMSM_ST) await new Promise(r => { const s = document.createElement('script'); s.src = 'js/soundtrack.js?v=20261212b'; s.onload = r; s.onerror = r; document.head.appendChild(s); });
    if (!window.LMSM_ST) return null;
    music = (await window.LMSM_ST.render({ style: 'inspira', total: 48, seed: 'matadalan', cuts: [0, 12, 24, 36], outro: 1 })).buffer; return music;
  }
  function playMusic(ac, dst) { if (!music) return null; const src = ac.createBufferSource(), gn = ac.createGain(); src.buffer = music; src.loop = true; src.loopEnd = music.duration - 1.2; gn.gain.value = 0.32; src.connect(gn).connect(dst); src.start(); return src; }

  // ───────── player ─────────
  const CSS = '#lmMD{position:fixed;inset:0;z-index:100002;background:#0d1715;display:flex;flex-direction:column;font:15px system-ui,"Segoe UI",sans-serif;color:#fff}' +
    '#lmMD .st{flex:1;display:flex;align-items:center;justify-content:center;min-height:0;padding:8px}#lmMD canvas{width:min(100%,calc((100vh - 200px)*16/9));height:auto;border-radius:10px;background:#eef3f1;box-shadow:0 8px 30px rgba(0,0,0,.5)}' +
    '#lmMD .bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 12px;background:#14231f}#lmMD button,#lmMD select{font:600 15px inherit;font-family:inherit;border:1px solid #2f4a43;background:#1c302b;color:#fff;border-radius:10px;padding:8px 12px;cursor:pointer;min-height:40px}' +
    '#lmMD button.pri{background:#0b5d55;border-color:#0b5d55}#lmMD .sp{flex:1}#lmMD .pg{flex:1 1 100%;height:6px;background:#27403a;border-radius:3px;cursor:pointer;order:-1}#lmMD .pg i{display:block;height:6px;background:#e2b23a;border-radius:3px;width:0}' +
    '#lmMD .msg{color:#cfe3dd;font-size:13px}';
  const P = { i: 0, t: 0, play: true, raf: 0, last: 0, ac: null, src: null, rec: false };
  function el() { return document.getElementById('lmMD'); }
  function totalIdx() { return SL.length; }
  function render() { const w = el(); if (!w) return; const cv = w.querySelector('canvas'), g = cv.getContext('2d'), s = SL[P.i];
    draw(g, s, P.t, P.i, SL.length, (P.i + Math.min(1, P.t / dur(s))) / SL.length);
    w.querySelector('.pg i').style.width = (100 * (P.i + Math.min(1, P.t / dur(s))) / SL.length) + '%'; w.querySelector('#mdCh').value = s.c; }
  function loop(now) { if (!el()) return; const dt = P.last ? (now - P.last) / 1000 : 0; P.last = now;
    if (P.play && !P.rec) { P.t += dt; if (P.t >= dur(SL[P.i])) { if (P.i < SL.length - 1) { P.i++; P.t = 0; } else { P.play = false; P.t = dur(SL[P.i]) - 0.01; btn(); } } }
    if (!P.rec) render(); P.raf = requestAnimationFrame(loop); }
  function go(i) { P.i = Math.max(0, Math.min(SL.length - 1, i)); P.t = 0; render(); }
  function btn() { const b = el() && el().querySelector('#mdPl'); if (b) b.textContent = P.play ? '⏸' : '▶'; }
  async function musicOn(on) { if (on) { await track(); if (!music) return; P.ac = P.ac || new AudioContext(); if (!P.src) P.src = playMusic(P.ac, P.ac.destination); }
    else if (P.src) { try { P.src.stop(); } catch (e) { self.lmsmErr && lmsmErr(e, 'matadalan:195'); } P.src = null; } }
  function close() { const w = el(); if (w) w.remove(); cancelAnimationFrame(P.raf); musicOn(false); if (P.ac) { P.ac.close(); P.ac = null; } document.removeEventListener('keydown', key); }
  function key(e) { if (P.rec) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(P.i + 1); else if (e.key === 'ArrowLeft') go(P.i - 1); else if (e.key === ' ') { e.preventDefault(); P.play = !P.play; btn(); } }

  async function mp4(all) {
    if (typeof window.lmsmIsOC === 'function' && window.lmsmIsOC()) return;
    const w = el(), msg = w.querySelector('.msg'), list = all ? SL.map((s, i) => i) : SL.map((s, i) => i).filter(i => SL[i].c === SL[P.i].c);
    const mime = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
    if (!mime) { msg.textContent = '⚠ Browser ne\'e la bele grava vídeo. Uza Chrome ka Edge.'; return; }
    P.rec = true; P.play = false; btn(); await musicOn(false); msg.textContent = '⏳ Prepara múzika…'; await track();
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), stream = cv.captureStream(30);
    const ac = new AudioContext(), dst = ac.createMediaStreamDestination(); const src = playMusic(ac, dst); dst.stream.getAudioTracks().forEach(tr => stream.addTrack(tr));
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5e6 }), ch = []; rec.ondataavailable = e => e.data.size && ch.push(e.data); const done = new Promise(r => rec.onstop = r);
    const show = w.querySelector('canvas').getContext('2d'); let stop = false; w.querySelector('#mdStop').hidden = false; w.querySelector('#mdStop').onclick = () => { stop = true; };
    const tot = list.reduce((a, i) => a + dur(SL[i]), 0); let base = 0; rec.start(500);
    for (const i of list) { const d = dur(SL[i]), t0 = performance.now();
      await new Promise(res => { (function f() { const t = (performance.now() - t0) / 1000; if (stop || t >= d) return res(); draw(g, SL[i], t, i, SL.length, (base + t) / tot); show.drawImage(cv, 0, 0);
        msg.textContent = '⏺ Grava vídeo… ' + Math.round(100 * (base + t) / tot) + '% (keta taka janela ne\'e)'; requestAnimationFrame(f); })(); });
      base += d; if (stop) break; }
    rec.stop(); await done; try { src && src.stop(); } catch (e) { self.lmsmErr && lmsmErr(e, 'matadalan:214'); } ac.close(); w.querySelector('#mdStop').hidden = true; P.rec = false;
    if (stop) { msg.textContent = 'Grava kansela ona.'; return; }
    const b = new Blob(ch, { type: mime.split(';')[0] }), a = document.createElement('a'), ext = /mp4/.test(mime) ? 'mp4' : 'webm';
    a.href = URL.createObjectURL(b); a.download = 'Matadalan_LMSM' + (all ? '' : '_' + SL[list[0]].c) + '.' + ext; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 4000);
    msg.textContent = '✅ Vídeo prontu (' + (b.size / 1048576).toFixed(1) + ' MB, ' + Math.round(tot) + ' s).' + (ext === 'webm' ? ' Formatu WebM – YouTube no WhatsApp web aseita.' : '');
  }

  async function open(chap) {
    if (el()) return;
    if (!document.getElementById('lmMDcss')) { const s = document.createElement('style'); s.id = 'lmMDcss'; s.textContent = CSS; document.head.appendChild(s); }
    const w = document.createElement('div'); w.id = 'lmMD'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Matadalan LMSM');
    const oc = typeof window.lmsmIsOC === 'function' && window.lmsmIsOC();
    w.innerHTML = '<div class="st"><canvas width="' + W + '" height="' + H + '"></canvas></div><div class="bar"><div class="pg" title="Muda ba parte ne\'e"><i></i></div>' +
      '<button id="mdPv" title="Uluk">⏮</button><button id="mdPl" class="pri" title="Hahú / para">⏸</button><button id="mdNx" title="Tuirmai">⏭</button>' +
      '<select id="mdCh" aria-label="Kapítulu">' + CH.map(c => '<option value="' + c.k + '">' + c.l + '</option>').join('') + '</select>' +
      '<button id="mdMu" title="Múzika">🔇 Múzika</button><span class="msg"></span><span class="sp"></span>' +
      (oc ? '' : '<button id="mdV1">⬇ MP4 kapítulu</button><button id="mdVA">⬇ MP4 hotu</button>') + '<button id="mdStop" hidden>⏹ Para grava</button><button id="mdX">✕ Taka</button></div>';
    document.body.appendChild(w);
    const cv = w.querySelector('canvas'), g = cv.getContext('2d'); g.fillStyle = '#eef3f1'; g.fillRect(0, 0, W, H); g.font = F(700, 28); g.fillStyle = C.brand; g.textAlign = 'center'; g.fillText('⏳ Karrega matadalan…', W / 2, H / 2);
    await prep();
    P.i = 0; P.t = 0; P.play = true; P.last = 0; if (chap) { const k = SL.findIndex(s => s.c === chap); if (k > -1) P.i = k; }
    w.querySelector('#mdPv').onclick = () => go(P.i - 1); w.querySelector('#mdNx').onclick = () => go(P.i + 1);
    w.querySelector('#mdPl').onclick = () => { if (P.i === SL.length - 1 && P.t >= dur(SL[P.i]) - 0.05) go(0); P.play = !P.play; btn(); };
    w.querySelector('#mdCh').onchange = e => go(SL.findIndex(s => s.c === e.target.value));
    w.querySelector('.pg').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); go(Math.floor(SL.length * (e.clientX - r.left) / r.width)); };
    w.querySelector('#mdX').onclick = close;
    const mu = w.querySelector('#mdMu'); mu.onclick = async () => { const on = !P.src; mu.textContent = on ? '⏳' : '🔇 Múzika'; await musicOn(on); mu.textContent = P.src ? '🎵 Múzika' : '🔇 Múzika'; };
    if (w.querySelector('#mdV1')) { w.querySelector('#mdV1').onclick = () => mp4(false).catch(e => { P.rec = false; w.querySelector('.msg').textContent = '⚠ ' + e.message; });
      w.querySelector('#mdVA').onclick = () => mp4(true).catch(e => { P.rec = false; w.querySelector('.msg').textContent = '⚠ ' + e.message; }); }
    document.addEventListener('keydown', key); btn(); P.raf = requestAnimationFrame(loop);
  }
  window.LMSM_MD = { open, slides: SL, still: async (i, t) => { await prep(); const c = document.createElement('canvas'); c.width = W; c.height = H; draw(c.getContext('2d'), SL[i], t == null ? dur(SL[i]) - 0.8 : t, i, SL.length, (i + 1) / SL.length); return c; } };

  // ───────── butaun "📘 Matadalan" ─────────
  setInterval(() => {
    // ekran login (aplikasaun no Sentru Dadus): kartaun iha Esplora
    const box = document.querySelector('#lmLinks .lpCards');
    if (box && !box.querySelector('[data-md]')) { const a = document.createElement('a'); a.href = '#'; a.setAttribute('data-md', '1'); a.setAttribute('role', 'button');
      a.onkeydown = e => { if (e.key === ' ') { e.preventDefault(); a.click(); } }; a.style.gridColumn = '1 / -1';
      a.innerHTML = '<i aria-hidden="true">📘</i><span><b>Matadalan (tutorial vídeo)</b><small>Oinsá uza aplikasaun no website · oinsá instala</small></span>'; a.onclick = e => { e.preventDefault(); open(); }; box.prepend(a); }
    // aplikasaun hafoin login: butaun iha header
    const hd = document.querySelector('header .hd2 .row'), out = document.getElementById('btnLogout');
    if (hd && out && !document.getElementById('btnMd')) { const b = document.createElement('button'); b.id = 'btnMd'; b.className = 'hbtn'; b.title = 'Matadalan (tutorial)'; b.setAttribute('aria-label', 'Matadalan'); b.textContent = '📘';
      b.onclick = () => { let r = ''; try { r = (typeof S !== 'undefined' && S.boot && S.boot.role) || ''; } catch (e) { self.lmsmErr && lmsmErr(e, 'matadalan:257'); } open(r === 'JURI' ? 'ju' : r ? 'ad' : 'pu'); }; out.before(b); }
    // Sentru Dadus hafoin login: link iha leten
    const ap = document.querySelector('.who a[href="index.html"]');
    if (ap && !document.getElementById('dMd')) { const b = document.createElement('a'); b.id = 'dMd'; b.href = '#'; b.setAttribute('role', 'button'); b.onkeydown = e => { if (e.key === ' ') { e.preventDefault(); b.click(); } }; b.textContent = '📘 Matadalan'; b.style.cssText = 'color:inherit;margin-right:10px';
      b.onclick = e => { e.preventDefault(); open('sd'); }; ap.before(b); }
  }, 800);
})();
