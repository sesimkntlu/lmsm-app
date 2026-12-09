/* LMSM – esporta dokumentu ba Microsoft Word (.docx, bele hadia) no PDF, ho gráfiku ne'ebé klaru ba imprime.
   Modelu: { title, sub:[…], blocks:[{h2}|{h3}|{p}|{table:{head,rows,widths?}}|{img:{src,w,h,caption}}|{pagebreak:true}], foot } */
(function () {
  'use strict';
  const BR = '0B5D55', PAL = ['#0b5d55', '#808000', '#c99a2e', '#0a5ea8', '#b3261e', '#6b4fa0', '#2f8f6b', '#d07a2a', '#5a6b67', '#9c3d6e'];
  const fmt = n => (Number(n) || 0).toLocaleString('pt-PT');
  async function dataUrl(url) {
    try { const r = await fetch(url, { cache: 'force-cache' }); if (!r.ok) return ''; const b = await r.blob(); if (!/^image\//.test(b.type)) return '';
      return await new Promise(res => { const f = new FileReader(); f.onload = () => res(f.result); f.onerror = () => res(''); f.readAsDataURL(b); }); } catch (e) { return ''; }
  }
  const LG = {};
  async function logos() { if (LG.ok) return LG; const [moe, tlncu, lmsm] = await Promise.all(['img/moe.png', 'img/tlncu.png', 'img/lmsm.png'].map(dataUrl)); Object.assign(LG, { moe, tlncu, lmsm, ok: true }); return LG; }
  const size = src => new Promise(r => { const i = new Image(); i.onload = () => r({ w: i.naturalWidth, h: i.naturalHeight }); i.onerror = () => r({ w: 1, h: 1 }); i.src = src; });
  const b64bytes = src => { const s = atob(String(src).split(',')[1] || ''); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };

  // ── Gráfiku 2D klaru (ba Word / PDF / imprime): label hotu la sobrepoin ──
  function chartPng(kind, entries, o) {
    o = o || {}; const W = o.w || 1000, H = o.h || (kind === 'hbar' ? Math.max(320, 70 + entries.length * 44) : 520);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(cv);
    const labels = entries.map(e => String(e[0])), vals = entries.map(e => e[1]), tot = vals.reduce((a, b) => a + b, 0) || 1;
    const lbl = {
      id: 'xLbl', afterDatasetsDraw(c) { const x = c.ctx; x.save(); x.textBaseline = 'middle';
        c.data.datasets.forEach((ds, di) => c.getDatasetMeta(di).data.forEach((el, i) => { const v = Number(ds.data[i]) || 0; if (!v) return;
          if (kind === 'pie') { const pc = 100 * v / tot; if (pc < 4) return; const p = el.tooltipPosition(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '700 22px Segoe UI, Arial'; x.fillText(fmt(v), p.x, p.y - 12); x.font = '600 18px Segoe UI, Arial'; x.fillText(pc.toFixed(pc < 10 ? 1 : 0) + '%', p.x, p.y + 12); }
          else if (kind === 'hbar') { x.fillStyle = '#1d2b28'; x.font = '700 20px Segoe UI, Arial'; x.textAlign = 'left'; x.fillText(fmt(v), el.x + 8, el.y); }
          else { x.fillStyle = '#1d2b28'; x.font = '700 18px Segoe UI, Arial'; x.textAlign = 'center'; x.fillText(fmt(v), el.x, el.y - 14); } })); x.restore(); } };
    const sets = o.series ? o.series.map((s, i) => ({ label: s.name, data: s.values, backgroundColor: s.color || PAL[i] })) : [{ data: vals, backgroundColor: labels.map((_, i) => PAL[i % PAL.length]), borderColor: '#fff', borderWidth: kind === 'pie' ? 3 : 0 }];
    const legendPie = { display: true, position: 'right', labels: { font: { size: 20 }, color: '#1d2b28', padding: 16, boxWidth: 22,
      generateLabels: c => labels.map((l, i) => ({ text: l, fillStyle: PAL[i % PAL.length], strokeStyle: '#fff', index: i })) } };
    const ch = new Chart(cv, { type: kind === 'pie' ? 'doughnut' : 'bar', plugins: [lbl], data: { labels, datasets: sets },
      options: { responsive: false, animation: false, devicePixelRatio: 1, indexAxis: kind === 'hbar' ? 'y' : 'x', cutout: kind === 'pie' ? '48%' : undefined,
        layout: { padding: kind === 'hbar' ? { right: 70, left: 10, top: 10, bottom: 10 } : kind === 'pie' ? 20 : { top: 36, left: 10, right: 10 } },
        plugins: { legend: kind === 'pie' ? legendPie : { display: !!o.series, position: 'bottom', labels: { font: { size: 18 }, color: '#1d2b28' } }, title: { display: false } },
        scales: kind === 'pie' ? {} : { x: { ticks: { font: { size: kind === 'hbar' ? 16 : 18 }, color: '#2b3a36', autoSkip: false, maxRotation: kind === 'hbar' ? 0 : 35 }, grid: { color: '#eef2f0' }, beginAtZero: true },
          y: { ticks: { font: { size: kind === 'hbar' ? 19 : 16 }, color: '#2b3a36', autoSkip: false }, grid: { color: kind === 'hbar' ? 'transparent' : '#eef2f0' }, beginAtZero: true } } } });
    const url = cv.toDataURL('image/png'); ch.destroy(); cv.remove();
    return { src: url, w: W, h: H };
  }

  // ── HTML (preview iha pájina no baze ba PDF) ──
  function html(m) {
    const e = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    let h = '<div class="xdoc"><table class="xhd"><tr><td class="l">' + (LG.moe ? '<img src="' + LG.moe + '">' : '') + (LG.tlncu ? '<img src="' + LG.tlncu + '">' : '') +
      '</td><td class="c"><h1>' + e(m.title) + '</h1>' + (m.sub || []).map(s => '<div class="sub">' + e(s) + '</div>').join('') + '</td><td class="r">' + (LG.lmsm ? '<img src="' + LG.lmsm + '">' : '') + '</td></tr></table>';
    (m.blocks || []).forEach(b => {
      if (b.h2) h += '<h2>' + e(b.h2) + '</h2>'; else if (b.h3) h += '<h3>' + e(b.h3) + '</h3>'; else if (b.p) h += '<p>' + e(b.p) + '</p>';
      else if (b.table) h += '<table class="xt"><thead><tr>' + b.table.head.map(x => '<th>' + e(x) + '</th>').join('') + '</tr></thead><tbody>' +
        (b.table.rows.length ? b.table.rows.map(r => '<tr>' + r.map(c => '<td' + (typeof c === 'number' ? ' class="n"' : '') + '>' + e(typeof c === 'number' ? fmt(c) : c) + '</td>').join('') + '</tr>').join('') : '<tr><td colspan="' + b.table.head.length + '">–</td></tr>') + '</tbody></table>';
      else if (b.img) h += '<figure class="xf"><img src="' + b.img.src + '" style="max-width:' + (b.img.wcm ? b.img.wcm * 38 : 600) + 'px">' + (b.img.caption ? '<figcaption>' + e(b.img.caption) + '</figcaption>' : '') + '</figure>';
      else if (b.pagebreak) h += '<div class="xpb"></div>';
    });
    return h + (m.foot ? '<p class="xft">' + e(m.foot) + '</p>' : '') + '</div>';
  }

  // ── Microsoft Word (.docx) ──
  async function docx(m, fname) {
    const X = window.docx; if (!X) throw new Error('Biblioteka Word seidauk karrega. Refresh pájina.');
    await logos();
    const { Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, AlignmentType, HeadingLevel, BorderStyle, ShadingType, Header, Footer, PageNumber, PageBreak, VerticalAlign } = X;
    const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }, noB = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none };
    const img = async (src, hpx) => { if (!src) return null; const z = await size(src); return new ImageRun({ data: b64bytes(src), transformation: { width: Math.round(hpx * z.w / z.h), height: hpx } }); };
    const [iMoe, iTl, iLm] = await Promise.all([img(LG.moe, 58), img(LG.tlncu, 52), img(LG.lmsm, 64)]);
    const head = new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: noB, rows: [new TableRow({ children: [
      new TableCell({ width: { size: 28, type: WidthType.PERCENTAGE }, borders: noB, verticalAlign: VerticalAlign.CENTER, children: [new Paragraph({ children: [iMoe, new TextRun('  '), iTl].filter(Boolean) })] }),
      new TableCell({ width: { size: 54, type: WidthType.PERCENTAGE }, borders: noB, verticalAlign: VerticalAlign.CENTER, children: [
        new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: m.title, bold: true, size: 30, color: BR })] }),
        ...(m.sub || []).map(s => new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: s, size: 18, color: '56645F' })] }))] }),
      new TableCell({ width: { size: 18, type: WidthType.PERCENTAGE }, borders: noB, verticalAlign: VerticalAlign.CENTER, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [iLm].filter(Boolean) })] })] })] });
    const kids = [head, new Paragraph({ border: { bottom: { color: BR, space: 4, style: BorderStyle.SINGLE, size: 12 } }, children: [] }), new Paragraph('')];
    const cellB = { style: BorderStyle.SINGLE, size: 4, color: 'C9D3D0' }, tB = { top: cellB, bottom: cellB, left: cellB, right: cellB, insideHorizontal: cellB, insideVertical: cellB };
    for (const b of m.blocks || []) {
      if (b.h2) kids.push(new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 240, after: 100 }, children: [new TextRun({ text: b.h2, bold: true, size: 26, color: BR })] }));
      else if (b.h3) kids.push(new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 160, after: 80 }, children: [new TextRun({ text: b.h3, bold: true, size: 22, color: BR })] }));
      else if (b.p) kids.push(new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text: b.p, size: 22 })] }));
      else if (b.table) {
        const n = b.table.head.length, wd = b.table.widths || b.table.head.map(() => Math.floor(100 / n));
        const row = (cells, hd) => new TableRow({ tableHeader: !!hd, cantSplit: true, children: cells.map((c, i) => new TableCell({ width: { size: wd[i], type: WidthType.PERCENTAGE },
          shading: hd ? { type: ShadingType.CLEAR, color: 'auto', fill: 'E3F1EE' } : undefined, margins: { top: 50, bottom: 50, left: 80, right: 80 },
          children: [new Paragraph({ alignment: typeof c === 'number' ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [new TextRun({ text: typeof c === 'number' ? fmt(c) : String(c == null ? '' : c), bold: !!hd, size: 19, color: hd ? BR : '1D2B28' })] })] })) });
        kids.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, borders: tB, rows: [row(b.table.head, true)].concat((b.table.rows.length ? b.table.rows : [b.table.head.map(() => '–')]).map(r => row(r))) }), new Paragraph(''));
      } else if (b.img) {
        const z = await size(b.img.src), wpx = Math.round((b.img.wcm || 15) * 37.8), hpx = Math.round(wpx * z.h / z.w);
        kids.push(new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, children: [new ImageRun({ data: b64bytes(b.img.src), transformation: { width: wpx, height: hpx } })] }));
        if (b.img.caption) kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [new TextRun({ text: b.img.caption, italics: true, size: 18, color: '56645F' })] }));
      } else if (b.pagebreak) kids.push(new Paragraph({ children: [new PageBreak()] }));
    }
    if (m.foot) kids.push(new Paragraph({ spacing: { before: 300 }, children: [new TextRun({ text: m.foot, size: 16, color: '56645F', italics: true })] }));
    const doc = new Document({ creator: 'Sentru Dadus LMSM – KNTLU', title: m.title, styles: { default: { document: { run: { font: 'Calibri', size: 22 } } } },
      sections: [{ properties: { page: { margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 } } },
        footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: m.lang === 'en' ? 'TLNCU – Science Division (SESIM) · LMSM · page ' : 'KNTLU – Divizaun Siénsia (SESIM) · LMSM · pájina ', size: 16, color: '56645F' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '56645F' })] })] }) },
        children: kids }] });
    const blob = await Packer.toBlob(doc); save(blob, fname + '.docx');
  }

  // ── PDF (A4, pájina barak) husi HTML ──
  async function pdf(m, fname) {
    const J = window.jspdf && window.jspdf.jsPDF; if (!J) throw new Error('Biblioteka PDF seidauk karrega. Refresh pájina.');
    await logos();
    const host = document.createElement('div'); host.className = 'xprint'; host.innerHTML = html(m); document.body.appendChild(host);
    await Promise.all(Array.from(host.querySelectorAll('img')).map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
    try {
      const doc = new J({ unit: 'mm', format: 'a4' }), PW = 210, PH = 297, M = 12, CW = PW - 2 * M, scale = CW / host.offsetWidth;
      // blokus la koko fahe: kada elementu (h2, tabela, figura) tama iha pájina ida se bele
      const parts = Array.from(host.querySelector('.xdoc').children); let y = M, page = 1;
      const foot = () => { doc.setFontSize(8); doc.setTextColor(90); doc.text((m.lang === 'en' ? 'TLNCU – Science Division (SESIM) · LMSM · page ' : 'KNTLU – Divizaun Siénsia (SESIM) · LMSM · pájina ') + page, PW / 2, PH - 6, { align: 'center' }); };
      // tabela boot (liña barak) → fahe ba pedasu liña 25 (kanvas boot liu sai metan)
      const expand = [];
      parts.forEach(el => {
        const tb = el.tagName === 'TABLE' && el.tBodies[0], trs = tb ? Array.from(tb.rows) : [];
        if (trs.length <= 30) return expand.push(el);
        for (let i = 0; i < trs.length; i += 25) { const t = el.cloneNode(false); if (el.tHead) t.appendChild(el.tHead.cloneNode(true)); const b = document.createElement('tbody'); trs.slice(i, i + 25).forEach(r => b.appendChild(r.cloneNode(true))); t.appendChild(b); t.dataset.chunk = '1'; expand.push(t); }
      });
      for (const el of expand) {
        if (el.classList.contains('xpb')) { foot(); doc.addPage(); page++; y = M; continue; }
        const tmp = el.dataset && el.dataset.chunk && !el.isConnected; if (tmp) host.querySelector('.xdoc').appendChild(el);
        let c; try { c = await html2canvas(el, { scale: 2, backgroundColor: '#ffffff' }); } finally { if (tmp) el.remove(); }
        const hmm = c.height / 2 * scale;
        const nx = /^H[23]$/.test(el.tagName) && el.nextElementSibling ? Math.min(60, el.nextElementSibling.offsetHeight * scale) : 0;   // títulu la mesak iha pájina nia rohan
        const LIM = PH - M - 6, big = hmm > LIM - M;
        if (!big && y + hmm + nx > LIM && y > M) { foot(); doc.addPage(); page++; y = M; }
        if (big && LIM - y < 40) { foot(); doc.addPage(); page++; y = M; }
        if (big) {   // boot liu pájina ida → fahe, hahú iha fatin mamuk ne'ebé iha
          let off = 0; const cuts = el.tagName === 'TABLE' ? Array.from(el.querySelectorAll('tr')).map(tr => (tr.offsetTop + tr.offsetHeight) * 2) : [];
          while (off < c.height) { const avail = (LIM - y) / scale * 2; let hpx = Math.min(avail, c.height - off);
            if (off + hpx < c.height && cuts.length) { const ok = cuts.filter(b => b > off + 10 && b <= off + avail); if (ok.length) hpx = ok[ok.length - 1] - off; } const sl = document.createElement('canvas'); sl.width = c.width; sl.height = hpx;
            sl.getContext('2d').drawImage(c, 0, -off); doc.addImage(sl.toDataURL('image/jpeg', 0.78), 'JPEG', M, y, CW, hpx / 2 * scale); off += hpx;
            if (off < c.height) { foot(); doc.addPage(); page++; y = M; } else y += hpx / 2 * scale + 2; }
        } else { doc.addImage(c.toDataURL('image/jpeg', 0.78), 'JPEG', M, y, CW, hmm); y += hmm + 2; }
      }
      foot(); doc.save(fname + '.pdf');
    } finally { host.remove(); }
  }
  function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
  window.LMSM_X = { chartPng, html, docx, pdf, logos };
})();
