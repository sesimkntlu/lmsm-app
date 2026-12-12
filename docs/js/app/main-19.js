/* ═════════ LMSM 2026 – Tambahan: POSTER FOUN A4 Manán Na’in ═════════
   Poster "Parabéns" tuan (kuadradu) LA MUDA – butaun tuan hotu kontinua hanesan.
   Bloku ne'e aumenta poster foun ida, tamañu A4 (vertikál), ba Admin no Komisaun:
     • iha janela poster:  "⬇ Download poster A4 (PNG)"
     • iha tab Poster:     "⬇ Download poster A4 hotu (ZIP)"
   Poster A4: la iha "Parabéns", etiketa PROJETU MANÁN NA’IN + dixiplina, naran eskola boot iha kartaun,
   naran kanorin klaru, foto kanorin ho background hasai (transparente) no hatama iha sírkulu.
   Naran no foto mai husi fatin hanesan poster tuan (Formuláriu Rejistrasaun / foto ne'ebé aumenta iha janela poster).
   Paste this whole block INSIDE Index.html, right BEFORE the last line </body>, after the other added blocks. */
(function(){
  if (typeof D === 'undefined' || typeof openPoster !== 'function' || typeof renderPosters !== 'function' || typeof ensureStudents !== 'function') {
    console.warn('LMSM Poster A4: paste this block in Index.html right before </body>.'); return;
  }
  Object.assign(D, {
    a4One:  ['⬇ Download poster A4 (PNG)', '⬇ Download A4 poster (PNG)', '⬇ Transferir cartaz A4 (PNG)'],
    a4All:  ['⬇ Download poster A4 hotu (ZIP)', '⬇ Download all A4 posters (ZIP)', '⬇ Transferir todos os cartazes A4 (ZIP)'],
    a4Making: ['Kria poster A4…', 'Creating A4 poster…', 'A criar cartaz A4…']
  });

  const PW=1754,PH=2480;   // A4 portrait (210 × 297 mm, 150 dpi) – lokál ba poster foun de'it

  /* ── Foto estudante: hasai background (transparente) ho MediaPipe Selfie Segmenter (iha browser, la haruka foto ba fatin seluk) ── */
  const CUT={},CUTCFG={on:true,seg:null,fail:false};
  async function cutSegmenter(){
    if(CUTCFG.seg||CUTCFG.fail) return CUTCFG.seg;
    try{
      const base=['https:','','cdn.jsdelivr.net','npm','@mediapipe','tasks-vision@0.10.14'].join('/');
      const V=await import(base+'/vision_bundle.mjs');
      const fs=await V.FilesetResolver.forVisionTasks(base+'/wasm');
      CUTCFG.seg=await V.ImageSegmenter.createFromOptions(fs,{baseOptions:{modelAssetPath:CUTCFG.model||['https:','','storage.googleapis.com','mediapipe-models','image_segmenter','selfie_segmenter','float16','latest','selfie_segmenter.tflite'].join('/'),delegate:'CPU'},
        runningMode:'IMAGE',outputCategoryMask:false,outputConfidenceMasks:true});
    }catch(e){console.warn('Hasai background falla:',e);CUTCFG.fail=true;CUTCFG.seg=null;}
    return CUTCFG.seg;
  }
  /** Imajen → {img: canvas ho background transparente, box:{x,y,w,h} parte ne'ebé iha ema} ka null */
  function cutout(im){
    if(!im) return Promise.resolve(null);
    const k=im.src||'';if(k&&CUT[k]) return CUT[k];
    const job=(async()=>{
      const seg=await cutSegmenter();if(!seg) return null;
      const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height;if(!W||!H) return null;
      const src=document.createElement('canvas');src.width=W;src.height=H;src.getContext('2d').drawImage(im,0,0);
      let conf;
      try{const r=seg.segment(src);const m=r.confidenceMasks[r.confidenceMasks.length-1];
        if(m.width!==W||m.height!==H){r.close&&r.close();return null;}
        conf=m.getAsFloat32Array().slice();r.close&&r.close();}catch(e){console.warn(e);return null;}
      // ema iha klaran / okos; se kantu sira 'ema' liu klaran, inverte
      const at=(x,y)=>conf[Math.min(H-1,Math.max(0,y|0))*W+Math.min(W-1,Math.max(0,x|0))];
      const mid=(at(W*.5,H*.55)+at(W*.5,H*.75)+at(W*.4,H*.65)+at(W*.6,H*.65))/4,cor=(at(2,2)+at(W-3,2)+at(W*.08,H*.3)+at(W*.92,H*.3))/4;
      if(cor>mid) for(let i=0;i<conf.length;i++)conf[i]=1-conf[i];
      const mk=document.createElement('canvas');mk.width=W;mk.height=H;const mc=mk.getContext('2d'),md=mc.createImageData(W,H);
      let x0=W,y0=H,x1=-1,y1=-1,n=0;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;let a=(conf[i]-.25)/.5;a=a<0?0:a>1?1:a;a=a*a*(3-2*a);
        md.data[i*4+3]=Math.round(a*255);if(a>.3){n++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}
      if(n<W*H*.04) return null;                       // la hetan ema → uza foto orijinál
      mc.putImageData(md,0,0);
      const out=document.createElement('canvas');out.width=W;out.height=H;const oc=out.getContext('2d');
      oc.drawImage(src,0,0);oc.globalCompositeOperation='destination-in';
      try{oc.filter='blur(0.8px)';}catch(e){}
      oc.drawImage(mk,0,0);oc.filter='none';oc.globalCompositeOperation='source-over';
      return {img:out,box:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}};
    })().catch(()=>null);
    if(k) CUT[k]=job;
    return job;
  }

  function hexPattern(c,x,y,w,h,r,col){
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.strokeStyle=col;c.lineWidth=2;
    const dx=r*Math.sqrt(3),dy=r*1.5;
    for(let j=0,yy=y-r;yy<y+h+r;j++,yy+=dy)for(let xx=x-dx+(j%2?dx/2:0);xx<x+w+dx;xx+=dx){
      c.beginPath();for(let k=0;k<6;k++){const a=Math.PI/3*k+Math.PI/6;c[k?'lineTo':'moveTo'](xx+r*Math.cos(a),yy+r*Math.sin(a));}c.closePath();c.stroke();}
    c.restore();
  }
  function pill(c,text,cx,y,font,padX,h,fill,stroke,ink){
    c.font=font;const w=c.measureText(text).width+padX*2;
    c.fillStyle=fill;rrect(c,cx-w/2,y,w,h,h/2);c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=2;rrect(c,cx-w/2+1,y+1,w-2,h-2,h/2-1);c.stroke();}
    c.fillStyle=ink;c.textBaseline='middle';c.fillText(text,cx,y+h/2+1);c.textBaseline='alphabetic';
    return w;
  }
  function silhouette(c,mx,bottom,w,h){
    c.save();c.fillStyle='rgba(255,248,231,0.18)';
    const hr=w*.2;c.beginPath();c.arc(mx,bottom-h*.62,hr,0,7);c.fill();
    c.beginPath();c.ellipse(mx,bottom,w*.42,h*.36,0,Math.PI,0);c.fill();c.restore();
  }

  window.lmsmPosterA4 = (c, p) => drawPosterA4(c, p);   // 📦 Download hili
  async function drawPosterA4(canvas,p){
    await Promise.all([posterFonts(),ensureStudents(p)]);
    const {banner,wm}=await posterImages(),stu=(PST[p.id]||[]).filter(s=>s.name||s.img).slice(0,3);
    const cuts=CUTCFG.on?await Promise.all(stu.map(s=>s.img?cutout(s.img):null)):stu.map(()=>null);
    canvas.width=PW;canvas.height=PH;
    const c=canvas.getContext('2d'),cx=PW/2;
    c.textAlign='center';c.textBaseline='alphabetic';

    // ── fundu ──
    let g=c.createLinearGradient(0,0,0,PH);g.addColorStop(0,'#5E7633');g.addColorStop(.55,P_BG);g.addColorStop(1,'#34431A');c.fillStyle=g;c.fillRect(0,0,PW,PH);
    hexPattern(c,0,0,PW,PH,70,'rgba(226,200,117,0.07)');
    g=c.createRadialGradient(cx,1000,0,cx,1000,900);g.addColorStop(0,'rgba(255,248,231,0.13)');g.addColorStop(1,'rgba(255,248,231,0)');c.fillStyle=g;c.fillRect(0,0,PW,PH);
    if(wm){const s=Math.min(1000/wm.width,1400/wm.height),w=wm.width*s,h=wm.height*s;c.globalAlpha=.13;c.drawImage(wm,cx-w/2,560+(1400-h)/2,w,h);c.globalAlpha=1;}
    // kantu dekorasaun (fatin kuandu)
    c.save();c.globalAlpha=.9;c.fillStyle=P_ACC;
    [[0,0,1,1],[PW,0,-1,1],[0,PH,1,-1],[PW,PH,-1,-1]].forEach(([x,y,sx,sy])=>{c.beginPath();c.moveTo(x,y);c.lineTo(x+sx*190,y);c.lineTo(x,y+sy*190);c.closePath();c.fill();});
    c.restore();
    c.strokeStyle=P_ACC;c.lineWidth=4;rrect(c,40,40,PW-80,PH-80,30);c.stroke();
    c.strokeStyle='rgba(226,200,117,0.45)';c.lineWidth=2;rrect(c,56,56,PW-112,PH-112,22);c.stroke();

    // ── logo ──
    c.save();c.shadowColor='rgba(0,0,0,0.28)';c.shadowBlur=26;c.shadowOffsetY=8;c.fillStyle='#FFFFFF';rrect(c,120,100,PW-240,230,26);c.fill();c.restore();
    if(banner){const s=Math.min((PW-300)/banner.width,200/banner.height),w=banner.width*s,h=banner.height*s;c.drawImage(banner,cx-w/2,115+(200-h)/2,w,h);}

    // ── eventu ──
    let y=410;
    c.font=`500 34px ${PFM}`;c.fillStyle=P_CREAM;c.fillText('Komemorasaun',cx,y);
    y+=62;c.font=`700 46px ${PFM}`;const ev='Loron Mundiál Siénsia no Matemátika',ew=c.measureText(ev).width;
    c.fillStyle=P_ACC;c.fillText(ev,cx,y);
    y+=56;c.font=`600 34px ${PFM}`;c.fillStyle=P_CREAM;spaced(c,'LMSM  •  LAUTÉM 2026',cx,y,6);
    c.fillStyle=P_ACC;c.fillRect(cx-ew/2-150,y-58,110,3);c.fillRect(cx+ew/2+40,y-58,110,3);

    // ── etiketa manán na'in + dixiplina ──
    y+=48;
    const disc=String(p.discipline||'').toUpperCase(),badge='★  PROJETU MANÁN NA’IN  ★';
    if(disc){
      c.font=`700 30px ${PFM}`;const w1=c.measureText(badge).width+80;c.font=`700 30px ${PFM}`;const w2=c.measureText(disc).width+80,gap=24,tot=w1+gap+w2;
      pill(c,badge,cx-tot/2+w1/2,y,`700 30px ${PFM}`,40,66,P_ACC,null,'#2E3A12');
      pill(c,disc,cx+tot/2-w2/2,y,`700 30px ${PFM}`,40,66,'rgba(43,54,18,0.75)',P_ACC,P_CREAM);
    }else pill(c,badge,cx,y,`700 30px ${PFM}`,40,66,P_ACC,null,'#2E3A12');
    y+=66;

    // ── layout: títulu + eskola + estudante fahe espasu ne'ebé iha ──
    const n=stu.length,footTop=PH-150,yTop=y+30,yBot=footTop-30;
    const colW=n===1?820:n===2?660:510,gapX=n===2?70:n===3?30:0;
    c.font=`700 40px ${PFM}`;
    const nameL=stu.map(s=>wrapLines(c,s.name||'',colW-60).slice(0,3));
    const plateH=n?Math.max(...nameL.map(l=>Math.max(1,l.length)))*50+50:0;
    const minPh=n===1?760:n===2?660:560,maxPh=n===1?960:n===2?820:650;
    const stuExtra=n?60+20+plateH-40:0;                     // etiketa KANORIN + plate (taka foto 40 px)
    c.font=`700 36px ${PFM}`;
    const lvl=(posterLevel(p)+(p.municipality?'  •  Munisípiu '+p.municipality:'')).toUpperCase();
    const lvlL=wrapLines(c,lvl,1300).slice(0,2);
    const sch=fitText(c,p.school,1300,2,66,44,s=>`800 ${s}px ${PFM}`,1.18);
    const schH=40+52+sch.lines.length*sch.size*1.18+18+lvlL.length*46+40;
    const avail=yBot-yTop;
    const titleMax=avail-(n?minPh+stuExtra:0)-70-50-schH-120;
    const tt=fitText(c,p.title,1440,4,112,56,s=>`700 ${s}px ${PFS}`,1.16,Math.max(130,titleMax));
    const titleH=tt.lines.length*tt.size*1.16,blockH=70+titleH+50+schH;
    const photoH=n?Math.max(minPh-60,Math.min(maxPh,avail-blockH-stuExtra-120)):0;
    // altura foto ne'ebé uza duni (foto kuadradu / badak la presiza fatin tomak)
    let effH=0;
    const haloR=()=>Math.min(colW*.46,(photoH-76)/2);           // sírkulu tomak iha leten plate naran
    if(n) effH=Math.min(photoH,2*haloR()+76);
    // estudante hamrik iha okos (besik rodapé); títulu + eskola iha klaran espasu ne'ebé hela
    const stuBottom=footTop-20-plateH+40,stuTop=stuBottom-20-photoH;
    const regionBot=n?stuBottom-effH-90:yBot;
    y=yTop+Math.max(0,(regionBot-yTop-blockH)/2);
    c.fillStyle=P_ACC;c.font=`700 30px ${PFM}`;spaced(c,'TÍTULU PROJETU',cx,y+28,10);
    y+=70;
    c.save();c.fillStyle=P_CREAM;c.font=`700 ${tt.size}px ${PFS}`;c.shadowColor='rgba(0,0,0,0.55)';c.shadowBlur=10;c.shadowOffsetY=4;
    tt.lines.forEach(l=>{y+=tt.size*1.16;c.fillText(l,cx,y-tt.size*.24);});c.restore();
    y+=50;

    // kartaun eskola
    const cardW=1460,cardX=cx-cardW/2;
    c.save();c.shadowColor='rgba(0,0,0,0.3)';c.shadowBlur=30;c.shadowOffsetY=10;c.fillStyle='rgba(255,248,231,0.96)';rrect(c,cardX,y,cardW,schH,28);c.fill();c.restore();
    c.fillStyle=P_ACC;rrect(c,cardX,y,22,schH,11);c.fill();c.fillRect(cardX+11,y,11,schH);
    let yy=y+40;
    c.fillStyle='#8A6D1E';c.font=`700 26px ${PFM}`;spaced(c,'ESKOLA PARTISIPANTE',cx,yy+22,6);yy+=30+22;
    c.fillStyle='#2E3A12';c.font=`800 ${sch.size}px ${PFM}`;sch.lines.forEach(l=>{yy+=sch.size*1.18;c.fillText(l,cx,yy-sch.size*.2);});
    yy+=18;c.fillStyle='#5E7633';c.font=`700 30px ${PFM}`;lvlL.forEach(l=>{yy+=46;spaced(c,l,cx,yy-10,2);});

    // ── estudante ──
    if(n){
      const totW=n*colW+(n-1)*gapX,x0=cx-totW/2;
      // etiketa KANORIN besik foto (foto bele badak liu fatin ne'ebé iha)
      let topMost=stuTop+20+photoH;
      topMost=Math.min(topMost,stuTop+20+photoH-2*haloR()-76);
      c.fillStyle=P_ACC;c.font=`700 30px ${PFM}`;spaced(c,n>1?'KANORIN SIRA':'KANORIN',cx,topMost-36,10);
      stu.forEach((s,i)=>{
        const left=x0+i*(colW+gapX),mx=left+colW/2,top=stuTop+20,bottom=top+photoH;
        // halo (sírkulu) iha kotuk
        const R=haloR(),hy=bottom-R-52;
        c.save();c.shadowColor='rgba(0,0,0,0.35)';c.shadowBlur=30;c.shadowOffsetY=10;
        let hg=c.createRadialGradient(mx,hy-R*.3,R*.1,mx,hy,R);hg.addColorStop(0,'#F3E2A6');hg.addColorStop(1,'#C9A94E');
        c.fillStyle=hg;c.beginPath();c.arc(mx,hy,R,0,7);c.fill();c.restore();
        c.strokeStyle='rgba(255,248,231,0.6)';c.lineWidth=3;c.beginPath();c.arc(mx,hy,R+12,0,7);c.stroke();
        const cut=cuts[i];
        if(cut){
          // foto transparente: hatama iha laran sírkulu (fit) – ulun iha laran, okos tuir sírkulu nia okos
          const r=R-8,b=cut.box,sc=Math.min(2*r*.9/b.h,2*r*1.1/b.w),w=b.w*sc,h=b.h*sc;
          c.save();c.beginPath();c.arc(mx,hy,r,0,7);c.clip();
          c.drawImage(cut.img,b.x,b.y,b.w,b.h,mx-w/2,hy+r-h,w,h);c.restore();
        }else if(s.img){
          // foto orijinál (la konsege hasai background): hatama tomak iha sírkulu
          const im=s.img,iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,sc=Math.max(2*(R-8)/iw,2*(R-8)/ih);
          c.save();c.beginPath();c.arc(mx,hy,R-8,0,7);c.clip();c.drawImage(im,mx-iw*sc/2,hy-ih*sc/2,iw*sc,ih*sc);c.restore();
        }else{c.save();c.beginPath();c.arc(mx,hy,R-8,0,7);c.clip();silhouette(c,mx,hy+R*.95,R*1.6,R*1.6);c.restore();}
        // plate naran
        const nl=nameL[i].length?nameL[i]:[''],pw=colW-10,py=bottom-40;
        c.save();c.shadowColor='rgba(0,0,0,0.35)';c.shadowBlur=20;c.shadowOffsetY=8;
        let pg=c.createLinearGradient(0,py,0,py+plateH);pg.addColorStop(0,'#3B4A1B');pg.addColorStop(1,'#26310F');c.fillStyle=pg;rrect(c,mx-pw/2,py,pw,plateH,22);c.fill();c.restore();
        c.strokeStyle=P_ACC;c.lineWidth=3;rrect(c,mx-pw/2+1.5,py+1.5,pw-3,plateH-3,21);c.stroke();
        c.fillStyle=P_CREAM;c.font=`700 40px ${PFM}`;
        const ty=py+(plateH-nl.length*50)/2+38;nl.forEach((l,k)=>c.fillText(l,mx,ty+k*50));
      });
    }

    // ── rodapé ──
    c.fillStyle=P_ACC;c.fillRect(cx-380,footTop+30,760,2);
    c.fillStyle=P_CREAM;c.font=`600 28px ${PFM}`;c.fillText('Komisaun Nasionál Timor-Leste ba UNESCO  •  LMSM 2026',cx,footTop+78);
    return canvas;
  }


  const a4Name = p => 'Poster A4 Manan Nain - ' + String(p.school + ' - ' + p.title).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9 ().-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100) + '.png';
  function save(blob, name) {
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  // janela poster: butaun download poster A4 ba tópiku ida ne'e
  const baseOpen = openPoster;
  openPoster = async function (p) {
    await baseOpen(p);
    if (!$('#pDl') || $('#pA4')) return;
    const b = document.createElement('button');
    b.className = 'btn full'; b.id = 'pA4'; b.style.marginTop = '8px'; b.textContent = t('a4One');
    $('#pDl').after(b);
    b.onclick = async () => {
      const old = b.textContent; b.disabled = true; b.textContent = t('a4Making');
      try { const cv = await drawPosterA4(document.createElement('canvas'), p); save(await canvasBlob(cv), a4Name(p)); }
      catch (e) { toast(msgOf(e)); }
      b.disabled = false; b.textContent = old;
    };
  };

  // tab Poster: poster A4 hotu (tuir filtru) iha ZIP ida
  const baseRender = renderPosters;
  renderPosters = function (quiet) {
    baseRender(quiet);
    if (!$('#psZip') || $('#psA4')) return;
    const list = posterList(), b = document.createElement('button');
    b.className = 'btn sm'; b.id = 'psA4'; b.disabled = !list.length; b.textContent = t('a4All') + ' (' + list.length + ')';
    $('#psZip').after(b);
    b.onclick = () => zipA4(list, b);
  };
  async function zipA4(list, b) {
    b.disabled = true;
    try {
      if (typeof JSZip === 'undefined') await loadScript(['https:', '', 'cdnjs.cloudflare.com', 'ajax', 'libs', 'jszip', '3.10.1', 'jszip.min.js'].join('/'));
      const zip = new JSZip(), cv = document.createElement('canvas');
      for (let i = 0; i < list.length; i++) {
        if ($('#psMsg')) $('#psMsg').textContent = t('a4Making') + ' ' + (i + 1) + ' / ' + list.length;
        await drawPosterA4(cv, list[i]);
        zip.file(zipName(i, list[i].school + ' - ' + list[i].title, 'png'), await canvasBlob(cv), { binary: true });
      }
      if ($('#psMsg')) $('#psMsg').textContent = t('posterZipping');
      const url = URL.createObjectURL(await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 }, platform: 'DOS', mimeType: 'application/zip' }));
      const nm = 'LMSM2026_Poster_A4_Manan_Nain_' + list.length + '.zip';
      if ($('#psMsg')) $('#psMsg').textContent = '';
      $('#modal').innerHTML = `<div class="modal"><div class="box"><h2>✅ ${t('docReady')}</h2><p class="muted">${esc(nm)}</p>
        <a class="btn full" href="${url}" download="${esc(nm)}">${t('docDownload')}</a>
        <div class="row2"><button class="btn ghost" id="mNo">${t('back')}</button></div></div></div>`;
      $('#mNo').onclick = () => $('#modal').innerHTML = '';
    } catch (e) { if ($('#psMsg')) $('#psMsg').textContent = msgOf(e); }
    b.disabled = false;
  }

  if (S.view === 'poster') renderPosters(true);
})();
