/* LMSM – Soundtrack automátiku ba vídeo (12-12-2026).
   Múzika foun kria iha browser (Web Audio) – la uza múzika ema seluk nian, ne'e duni laiha problema direitu autór.
   • "Automátiku": analiza foto sira (naroman, kór manas/malirin, saturasaun) no eventu (selebrasaun LMSM) → hili estilu, tempu no tom.
   • Estilu "trend" (jéneru popular iha vídeo badak): pop alegre, lo-fi, sinematiku, tropical – kompozisaun foun, la'ós kópia.
   • Múzika tuir vídeo: intro iha sena títulu, aumenta iha númeru, grupu tomak iha foto, "whoosh" ki'ik iha kada troka foto, remata ho akorde no fade.
   API: LMSM_ST.render({ style, images, cuts, total, seed }) → { buffer, info } · LMSM_ST.wav(buffer) → Blob · LMSM_ST.STYLES */
(function () {
  'use strict';
  if (window.LMSM_ST) return;
  const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
  // akorde (semitón husi tónika): I, ii, iii, IV, V, vi, bVII, bVI, bIII
  const DEG = { I: [0, 4, 7], Imaj7: [0, 4, 7, 11], ii7: [2, 5, 9, 12], iii: [4, 7, 11], IV: [5, 9, 12], IVmaj7: [5, 9, 12, 16], V: [7, 11, 14], V7: [7, 11, 14, 17], vi: [9, 12, 16], vi7: [9, 12, 16, 19],
    i: [0, 3, 7], i7: [0, 3, 7, 10], bVII: [10, 14, 17], bVI: [8, 12, 15], bIII: [3, 7, 10], iv: [5, 8, 12] };
  const STYLES = {
    selebrasaun: { lbl: ['Selebrasaun alegre', 'Joyful celebration'], bpm: 120, prog: ['I', 'V', 'vi', 'IV'], lead: 'pluck', drums: 'pop', swing: 0, bright: 1 },
    esplora: { lbl: ['Esplora siénsia', 'Science discovery'], bpm: 100, prog: ['i', 'bVII', 'bVI', 'bVII'], lead: 'marimba', drums: 'soft', swing: 0, bright: 0.7 },
    inspira: { lbl: ['Inspira', 'Inspiring'], bpm: 88, prog: ['Imaj7', 'vi7', 'IVmaj7', 'V'], lead: 'piano', drums: 'light', swing: 0, bright: 0.8 },
    pop: { lbl: ['Trend: pop alegre', 'Trend: upbeat pop'], bpm: 124, prog: ['vi', 'IV', 'I', 'V'], lead: 'pluck', drums: 'four', swing: 0, bright: 1 },
    lofi: { lbl: ['Trend: lo-fi chill', 'Trend: lo-fi chill'], bpm: 82, prog: ['ii7', 'V7', 'Imaj7', 'vi7'], lead: 'piano', drums: 'lofi', swing: 0.16, bright: 0.45, vinyl: 1 },
    sinema: { lbl: ['Trend: sinematiku épiku', 'Trend: epic cinematic'], bpm: 90, prog: ['i', 'bVI', 'bIII', 'bVII'], lead: 'strings', drums: 'epic', swing: 0, bright: 0.6 },
    tropical: { lbl: ['Trend: tropical', 'Trend: tropical'], bpm: 108, prog: ['vi', 'IV', 'I', 'V'], lead: 'marimba', drums: 'tropical', swing: 0.08, bright: 0.9 }
  };
  const KEYS = [['C', 60], ['D', 62], ['E♭', 63], ['F', 65], ['G', 67], ['A', 57]];

  // ── analiza foto ──
  function analyze(images) {
    const c = document.createElement('canvas'); c.width = 48; c.height = 48; const g = c.getContext('2d', { willReadFrequently: true });
    let n = 0, L = 0, S = 0, warm = 0, green = 0;
    (images || []).slice(0, 24).forEach(im => {
      try { g.drawImage(im, 0, 0, 48, 48); const d = g.getImageData(0, 0, 48, 48).data;
        for (let i = 0; i < d.length; i += 16) { const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
          L += (mx + mn) / 2; S += mx ? (mx - mn) / mx : 0; warm += r - b; green += gg - (r + b) / 2; n++; } } catch (e) { self.lmsmErr && lmsmErr(e, 'soundtrack:32'); }
    });
    if (!n) return { L: 0.55, S: 0.45, warm: 0.05, green: 0, n: 0 };
    return { L: L / n, S: S / n, warm: warm / n, green: green / n, n: (images || []).length };
  }
  function pickStyle(m) {
    if (m.green > 0.05 && m.L < 0.55) return 'esplora';               // natureza / estudu kampu
    if (m.L > 0.55 && m.S > 0.35) return m.warm > 0.04 ? 'selebrasaun' : 'tropical';
    if (m.S < 0.25 || m.L < 0.4) return 'inspira';
    return 'selebrasaun';                                              // eventu LMSM = selebrasaun
  }
  function rng(seed) { let s = 0; String(seed || 'lmsm').split('').forEach(ch => { s = (s * 31 + ch.charCodeAt(0)) >>> 0; }); return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // ── síntese ──
  async function render(o) {
    o = o || {};
    const total = Math.max(6, o.total || 30), m = analyze(o.images), auto = !o.style || o.style === 'auto';
    const key0 = auto ? pickStyle(m) : o.style, S = STYLES[key0] || STYLES.selebrasaun, R = rng((o.seed || '') + key0 + Math.round(m.L * 100));
    const ki = auto ? (m.warm > 0.08 ? 1 : m.warm < -0.02 ? 5 : m.L > 0.6 ? 4 : 0) : Math.floor(R() * KEYS.length);
    const root = KEYS[ki][1], bpm = S.bpm + (auto ? Math.round((m.S - 0.4) * 10) : 0), beat = 60 / bpm, bar = beat * 4;
    const sr = 44100, ctx = new OfflineAudioContext(2, Math.ceil(sr * total), sr);
    // master: kompresór + reverb
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = 0.01; comp.release.value = 0.2;
    const master = ctx.createGain(); master.gain.value = 0.85; comp.connect(master).connect(ctx.destination);
    master.gain.setValueAtTime(0.85, Math.max(0, total - 2.5)); master.gain.linearRampToValueAtTime(0.0001, total);
    const rev = ctx.createConvolver(), ir = ctx.createBuffer(2, sr * 2, sr);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); }
    rev.buffer = ir; const wet = ctx.createGain(); wet.gain.value = 0.22; rev.connect(wet).connect(comp);
    const bus = (v, verb) => { const gn = ctx.createGain(); gn.gain.value = v; gn.connect(comp); if (verb) gn.connect(rev); return gn; };
    const B = { pad: bus(0.16, 1), bass: bus(0.34), lead: bus(0.15, 1), drum: bus(0.5), fx: bus(0.12, 1) };
    const noiseBuf = ctx.createBuffer(1, sr, sr); { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }

    const osc = (type, f, t0, dur, out, vol, a, r, det) => { const o2 = ctx.createOscillator(), g = ctx.createGain(); o2.type = type; o2.frequency.value = f; if (det) o2.detune.value = det;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + (a || 0.01)); g.gain.setValueAtTime(vol, Math.max(t0 + (a || 0.01), t0 + dur - (r || 0.1)));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o2.connect(g).connect(out); o2.start(t0); o2.stop(t0 + dur + 0.05); };
    const noise = (t0, dur, out, vol, ftype, ff, q) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; f.type = ftype; f.frequency.value = ff; f.Q.value = q || 1;
      g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); s.connect(f).connect(g).connect(out); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.02); };
    const kick = t0 => { const o2 = ctx.createOscillator(), g = ctx.createGain(); o2.frequency.setValueAtTime(150, t0); o2.frequency.exponentialRampToValueAtTime(45, t0 + 0.18);
      g.gain.setValueAtTime(0.9, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32); o2.connect(g).connect(B.drum); o2.start(t0); o2.stop(t0 + 0.35); };
    const snare = (t0, v) => { noise(t0, 0.16, B.drum, 0.35 * (v || 1), 'bandpass', 1800, 0.8); osc('triangle', 190, t0, 0.08, B.drum, 0.2); };
    const hat = (t0, v) => noise(t0, 0.045, B.drum, 0.12 * (v || 1), 'highpass', 7500);
    const tom = (t0, f) => { const o2 = ctx.createOscillator(), g = ctx.createGain(); o2.frequency.setValueAtTime(f, t0); o2.frequency.exponentialRampToValueAtTime(f * 0.6, t0 + 0.3);
      g.gain.setValueAtTime(0.6, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.45); o2.connect(g).connect(B.drum); o2.start(t0); o2.stop(t0 + 0.5); };
    const lead = (f, t0, d) => {
      if (S.lead === 'marimba') { osc('sine', f, t0, Math.min(d, 0.5), B.lead, 0.5, 0.004, 0.4); osc('sine', f * 4, t0, 0.12, B.lead, 0.12, 0.002, 0.1); }
      else if (S.lead === 'piano') { osc('triangle', f, t0, Math.min(d, 1.2), B.lead, 0.42, 0.006, 0.9); osc('sine', f * 2, t0, 0.5, B.lead, 0.12, 0.004, 0.4); }
      else if (S.lead === 'strings') { osc('sawtooth', f, t0, d, B.lead, 0.16, 0.25, 0.4, -6); osc('sawtooth', f, t0, d, B.lead, 0.16, 0.25, 0.4, 6); }
      else { osc('square', f, t0, Math.min(d, 0.22), B.lead, 0.2, 0.003, 0.18); osc('triangle', f * 2, t0, 0.12, B.lead, 0.12, 0.003, 0.1); }
    };
    // filtru pad tuir naroman foto (foto naroman → son kla'an)
    const padF = ctx.createBiquadFilter(); padF.type = 'lowpass'; padF.frequency.value = 700 + 2600 * S.bright * (0.6 + m.L * 0.6); padF.connect(B.pad);

    // estrutura: intro → aumenta → grupu tomak → remata (tuir sena vídeo)
    const cuts = (o.cuts || []).filter(x => x > 0 && x < total).sort((a, b) => a - b);
    const introEnd = Math.min(cuts[0] || bar * 2, total * 0.2), buildEnd = Math.min(cuts[1] || introEnd + bar * 2, total * 0.35), outro = Math.max(buildEnd + bar, total - (o.outro || bar * 2));
    const motif = [0, 1, 2, 1, 2, 3, 2, 1].map(() => Math.floor(R() * 4));
    for (let t = 0, bi = 0; t < total; t += bar, bi++) {
      const ch = DEG[S.prog[bi % S.prog.length]].map(x => root + x), sec = t < introEnd ? 0 : t < buildEnd ? 1 : t < outro ? 2 : 3;
      // pad
      ch.forEach((n, k) => { osc('sawtooth', NOTE(n), t, bar + 0.05, padF, 0.07, 0.5, 0.4, k % 2 ? 7 : -7); });
      if (sec === 3 && t + bar >= total - 0.01) break;
      // baixu
      if (sec >= 1) { const bn = NOTE(ch[0] - 24); [0, 2].concat(S.drums === 'four' || S.drums === 'pop' ? [1.5, 3] : []).forEach(b => osc('triangle', bn, t + b * beat, beat * 0.9, B.bass, 0.55, 0.01, 0.2)); }
      // melodia / arpejiu
      const step = S.lead === 'strings' ? 2 : S.bpm > 110 ? 0.5 : 1;
      if (sec >= (S.lead === 'strings' ? 1 : 0)) for (let b = 0, k = 0; b < 4; b += step, k++) {
        if (sec === 0 && b % 2) continue; const sw = (k % 2 ? S.swing : 0) * beat;
        const n = ch[motif[(bi * 4 + k) % motif.length] % ch.length] + 12 + (R() < 0.15 ? 12 : 0); lead(NOTE(n), t + b * beat + sw, step * beat);
      }
      // bateria
      if (sec >= 1 && sec < 3) for (let b = 0; b < 4; b++) {
        const tb = t + b * beat, full = sec === 2;
        if (S.drums === 'four' || S.drums === 'pop') { if (full || b % 2 === 0) kick(tb); if (b % 2 === 1 && full) snare(tb); hat(tb + beat / 2, 0.9); if (full) hat(tb, 0.5); }
        else if (S.drums === 'lofi') { if (b === 0 || (b === 2 && R() < 0.6)) kick(tb); if (b % 2 === 1) snare(tb, 0.7); hat(tb + S.swing * beat, 0.6); hat(tb + beat / 2 + S.swing * beat, 0.4); }
        else if (S.drums === 'epic') { if (b === 0) tom(tb, 90); if (b === 2 && full) tom(tb, 70); if (full && b === 3) tom(tb + beat / 2, 110); }
        else if (S.drums === 'tropical') { if (b === 0 || b === 2) kick(tb); if (b === 1 || b === 3) snare(tb, 0.5); noise(tb + beat * 0.75, 0.05, B.drum, 0.08, 'bandpass', 4000, 2); }
        else { if (b === 0 || (full && b === 2)) kick(tb); if (full && b === 3) snare(tb, 0.5); if (full) hat(tb + beat / 2, 0.5); }
      }
    }
    // "whoosh" ki'ik iha kada troka sena (foto foun)
    cuts.forEach(c => { if (c > 0.6) noise(c - 0.35, 0.5, B.fx, 0.25, 'bandpass', 900 + R() * 1500, 0.7); });
    // akorde remata
    const fin = DEG[S.prog[0]].map(x => root + x); fin.forEach(n => osc('triangle', NOTE(n), Math.max(0, total - 2.4), 2.3, B.lead, 0.2, 0.02, 2));
    if (S.vinyl) for (let t = 0; t < total; t += 0.9) noise(t + Math.random() * 0.8, 0.02, B.fx, 0.05, 'highpass', 3000);
    const buffer = await ctx.startRendering();
    const kn = KEYS[ki][0] + (/^i7?$/.test(S.prog[0]) ? ' menor' : ' maior');
    return { buffer, info: { style: key0, label: S.lbl, bpm, key: kn, auto, mood: m } };
  }

  // WAV (16-bit) ba download
  function wav(buf) {
    const ch = buf.numberOfChannels, len = buf.length, out = new DataView(new ArrayBuffer(44 + len * ch * 2));
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); out.setUint32(4, 36 + len * ch * 2, true); ws(8, 'WAVE'); ws(12, 'fmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, ch, true);
    out.setUint32(24, buf.sampleRate, true); out.setUint32(28, buf.sampleRate * ch * 2, true); out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true); ws(36, 'data'); out.setUint32(40, len * ch * 2, true);
    const data = []; for (let c = 0; c < ch; c++) data.push(buf.getChannelData(c));
    let o = 44; for (let i = 0; i < len; i++) for (let c = 0; c < ch; c++) { const v = Math.max(-1, Math.min(1, data[c][i])); out.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2; }
    return new Blob([out], { type: 'audio/wav' });
  }
  window.LMSM_ST = { render, wav, analyze, STYLES };
})();
