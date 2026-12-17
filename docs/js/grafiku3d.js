/* LMSM – gráfiku 3D (ECharts + ECharts-GL): kolúna 3D no pie / doughnut 3D. Bele roda ho rato / liman; klik atu filtra. */
(function () {
  'use strict';
  const ok = () => typeof window.echarts !== 'undefined' && !!window['echarts-gl'];
  const fmt = n => (Number(n) || 0).toLocaleString('pt-PT');
  // tooltip ECharts = HTML: naran husi dadus tenke liu husi E()
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inst = el => echarts.getInstanceByDom(el) || echarts.init(el, null, { renderer: 'canvas' });
  const light = { main: { intensity: 1.25, shadow: true, shadowQuality: 'high', alpha: 40, beta: 35 }, ambient: { intensity: 0.35 } };
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    r = Math.min(255, Math.round(r + (255 - r) * f)); g = Math.min(255, Math.round(g + (255 - g) * f)); b = Math.min(255, Math.round(b + (255 - b) * f));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); };
  const nice = mx => { const raw = mx / 4, p = Math.pow(10, Math.floor(Math.log10(raw || 1))), f = raw / p, st = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; return { step: st, max: Math.ceil(mx * 1.12 / st) * st }; };
  const wrap = (v, n) => { const w = String(v).split(/\s+/), L = ['']; w.forEach(x => { const c = L[L.length - 1]; if (c && (c + ' ' + x).length > n && L.length < 2) L.push(x); else L[L.length - 1] = c ? c + ' ' + x : x; }); return L.map(l => l.length > n + 2 ? l.slice(0, n) + '…' : l).join('\n'); };
  function bind(c, fn) { c.off('click'); if (fn) c.on('click', p => { const n = p.data && p.data.cat != null ? p.data.cat : p.seriesName; if (n != null) setTimeout(() => fn(n), 0); }); }

  /** Kolúna 3D. series: [{ name, values, color }] ; labels: kategoria (eixu X). */
  function bars(el, labels, series, o) {
    o = o || {}; const c = inst(el), sel = o.sel || '', many = labels.length > 6;
    const data = [];
    series.forEach((s, si) => labels.forEach((lb, li) => {
      const dim = sel && sel !== String(lb);
      data.push({ value: [li, si, s.values[li] || 0], cat: lb, itemStyle: { color: dim ? shade(s.colors ? s.colors[li % s.colors.length] : s.color, 0.3) : (s.colors ? s.colors[li % s.colors.length] : s.color), opacity: dim ? 0.8 : 1 } });
    }));
    const mx = Math.max(1, ...data.map(d => d.value[2])), nz = nice(mx), multi = series.length > 1, n = labels.length;
    c.setOption({
      tooltip: { formatter: p => '<b>' + E(p.data.cat) + '</b><br>' + (series.length > 1 ? E(series[p.value[1]].name) + ': ' : '') + fmt(p.value[2]) },
      legend: series.length > 1 ? { data: series.map(s => s.name), bottom: 0, textStyle: { color: '#3b4a46' } } : undefined,
      xAxis3D: { type: 'category', data: labels.map(String), name: '', axisTick: { show: false }, axisLabel: { interval: 0, margin: 10, color: '#2b3a36', fontSize: n > 8 ? 10 : 11, lineHeight: 13, formatter: v => wrap(v, n > 8 ? 8 : 11) } },
      yAxis3D: { type: 'category', data: series.map(s => s.name), name: '', axisLabel: { show: false }, axisTick: { show: false } },
      zAxis3D: { type: 'value', name: '', min: 0, max: nz.max, interval: nz.step, axisLabel: { color: '#7a8a86', fontSize: 10, margin: 6, formatter: v => fmt(v) } },
      grid3D: { boxWidth: Math.max(110, Math.min(240, n * 34)), boxDepth: multi ? 34 : 14, boxHeight: 64,
        environment: 'none', light, axisPointer: { show: false },
        axisLine: { lineStyle: { color: '#b9c7c3' } }, splitLine: { lineStyle: { color: '#e3ebe8' } },
        viewControl: { alpha: 10, beta: multi ? 14 : 6, distance: n > 8 ? 255 : 215, minAlpha: 0, maxAlpha: 40, minBeta: -35, maxBeta: 35, zoomSensitivity: 0, panSensitivity: 0, autoRotate: false, animationDurationUpdate: 900 },
        top: -18, bottom: multi ? 30 : 4 },
      series: series.map((s, si) => ({ type: 'bar3D', name: s.name, itemStyle: { color: s.color || (s.colors && s.colors[0]) }, shading: 'lambert', bevelSize: 0.35, bevelSmoothness: 4,
        data: data.filter(d => d.value[1] === si), barSize: multi ? 9 : Math.max(9, Math.min(18, 150 / n)),
        label: { show: true, distance: 3, formatter: p => fmt(p.value[2]), textStyle: { fontSize: n > 10 ? 10 : 12, fontWeight: 700, color: '#1d2b28', backgroundColor: 'rgba(255,255,255,.85)', padding: [2, 4], borderRadius: 3 } },
        emphasis: { label: { show: true }, itemStyle: { color: '#f3c14b' } },
        animationDurationUpdate: 700 }))
    }, true);
    bind(c, o.onClick);
    return c;
  }

  /** Bar orizontál ho efeitu 3D (ba kategoria barak – naran sira klaru, la sobrepoin). */
  function hbars(el, labels, values, colors, o) {
    o = o || {}; const c = inst(el), sel = o.sel || '';
    c.setOption({
      tooltip: { trigger: 'item', formatter: p => '<b>' + E(p.name) + '</b><br>' + fmt(p.value) },
      grid: { left: 8, right: 48, top: 8, bottom: 8, containLabel: true },
      xAxis: { type: 'value', splitLine: { lineStyle: { color: '#eef2f0' } }, axisLabel: { color: '#7a8a86', fontSize: 10 } },
      yAxis: { type: 'category', inverse: true, data: labels.map(String), axisTick: { show: false }, axisLine: { show: false }, axisLabel: { color: '#2b3a36', fontSize: 12, width: 110, overflow: 'truncate' } },
      series: [{ type: 'bar', barMaxWidth: 22, data: values.map((v, i) => { const col = colors[i % colors.length], dim = sel && sel !== String(labels[i]);
        return { value: v, cat: labels[i], itemStyle: { opacity: dim ? 0.45 : 1, borderRadius: [0, 6, 6, 0], shadowBlur: 6, shadowOffsetX: 3, shadowOffsetY: 3, shadowColor: 'rgba(0,0,0,.25)',
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: shade(col, 0.35) }, { offset: 0.5, color: col }, { offset: 1, color: shade(col, -0.25 > 0 ? 0 : 0) }]) } }; }),
        label: { show: true, position: 'right', fontWeight: 700, color: '#1d2b28', fontSize: 12, formatter: p => fmt(p.value) }, animationDuration: 700 }]
    }, true);
    bind(c, o.onClick);
    return c;
  }

  // Pie / doughnut 3D (superfísie paramétrika)
  function eq(s, e, selected, k, h) {
    const mid = (s + e) / 2 * Math.PI * 2, sR = s * Math.PI * 2, eR = e * Math.PI * 2;
    if (s === 0 && e === 1) selected = false;
    const ox = selected ? Math.cos(mid) * 0.12 : 0, oy = selected ? Math.sin(mid) * 0.12 : 0;
    const X = (u, v, f) => { const a = u < sR ? sR : u > eR ? eR : u; return f(a) * (1 + Math.cos(v) * k); };
    return {
      u: { min: -Math.PI, max: Math.PI * 3, step: Math.PI / 40 }, v: { min: 0, max: Math.PI * 2, step: Math.PI / 20 },
      x: (u, v) => ox + X(u, v, Math.cos), y: (u, v) => oy + X(u, v, Math.sin),
      z: (u, v) => u < -Math.PI * 0.5 ? Math.sin(u) : u > Math.PI * 2.5 ? Math.sin(u) * h : (Math.sin(v) > 0 ? h : -1)
    };
  }
  /** entries: [[label, valor], …] ; colors ; o.sel = label hili (sai ba li'ur) */
  function pie(el, entries, colors, o) {
    o = o || {}; const c = inst(el), tot = entries.reduce((a, x) => a + x[1], 0) || 1, mx = Math.max(1, ...entries.map(x => x[1]));
    const k = 0.42;   // doughnut: kuak iha klaran
    let acc = 0; const pts = [];
    const series = entries.map((x, i) => { const s = acc / tot, e = (acc + x[1]) / tot; acc += x[1];
      { const md = (s + e) * Math.PI, sl = o.sel === x[0] && !(s === 0 && e === 1), pc = 100 * x[1] / tot, hh = (0.25 + 0.75 * x[1] / mx) * 1.6;
        if (pc >= 3) pts.push({ value: [Math.cos(md) * (1 + (sl ? 0.12 : 0)), Math.sin(md) * (1 + (sl ? 0.12 : 0)), hh + 0.05], txt: fmt(x[1]) + '\n' + pc.toFixed(pc < 10 ? 1 : 0) + '%' }); }
      const h = 0.25 + 0.75 * x[1] / mx, dim = o.sel && o.sel !== x[0];
      return { name: x[0], type: 'surface', parametric: true, wireframe: { show: false }, shading: 'realistic', realisticMaterial: { roughness: 0.55, metalness: 0.05 },
        itemStyle: { color: dim ? shade(colors[i % colors.length], 0.6) : colors[i % colors.length], opacity: dim ? 0.6 : 1 },
        parametricEquation: eq(s, e, o.sel === x[0], k, h * 1.6), pieVal: x[1] }; });
    c.setOption({
      tooltip: { formatter: p => { const v = (entries.find(x => x[0] === p.seriesName) || [0, 0])[1]; return '<b>' + E(p.seriesName) + '</b><br>' + fmt(v) + ' (' + (100 * v / tot).toFixed(1) + '%)'; } },
      legend: { bottom: 0, icon: 'circle', itemGap: 12, textStyle: { color: '#1d2b28', fontSize: 12, rich: { b: { fontWeight: 700 } } },
        data: entries.map(x => x[0]), selectedMode: false },
      xAxis3D: { min: -1.3, max: 1.3 }, yAxis3D: { min: -1.3, max: 1.3 }, zAxis3D: { min: -1, max: 3 },
      grid3D: { show: false, boxHeight: 22, top: -30, bottom: 40, environment: 'none',
        light: { main: { intensity: 1.3, shadow: true, alpha: 55, beta: 40 }, ambient: { intensity: 0.4 } },
        postEffect: { enable: false }, viewControl: { alpha: 38, beta: 30, distance: 175, rotateSensitivity: 1, zoomSensitivity: 0, panSensitivity: 0, autoRotate: !!o.spin, autoRotateSpeed: 6 } },
      series: series.concat([{ type: 'scatter3D', name: '_lbl', silent: true, symbol: 'circle', symbolSize: 2, itemStyle: { color: 'rgba(255,255,255,0.01)', opacity: 1 }, data: pts, blendMode: 'source-over', depthTest: false,
        label: { show: true, position: 'top', distance: 0, formatter: p => p.data.txt,
          textStyle: { fontSize: 13, fontWeight: 700, color: '#ffffff', lineHeight: 15, backgroundColor: 'rgba(23,32,30,.55)', padding: [3, 6], borderRadius: 4 } } }])
    }, true);
    bind(c, o.onClick);
    return c;
  }
  /** Kolúna grupu ho efeitu 3D – label iha laran kolúna (ba istória). */
  function cols(el, labels, series, o) {
    o = o || {}; const c = inst(el), sel = o.sel || '', mx = Math.max(1, ...series.flatMap(s => s.values));
    c.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { bottom: 0, data: series.map(s => s.name), textStyle: { color: '#1d2b28', fontSize: 12 } },
      grid: { left: 8, right: 12, top: o.dual ? 30 : 16, bottom: 36, containLabel: true },
      xAxis: { type: 'category', data: labels.map(String), axisTick: { show: false }, axisLabel: { color: '#2b3a36', fontSize: 13, fontWeight: 600, interval: 0, lineHeight: 15 } },
      yAxis: o.dual ? series.slice(0, 2).map((sr, i) => ({ type: 'value', name: sr.name, position: i ? 'right' : 'left', nameTextStyle: { color: sr.color, fontWeight: 600 }, splitLine: { show: !i, lineStyle: { color: '#eef2f0' } }, axisLabel: { color: sr.color, fontSize: 10 } }))
        : { type: 'value', splitLine: { lineStyle: { color: '#eef2f0' } }, axisLabel: { color: '#7a8a86', fontSize: 10 } },
      series: series.map((sr, si) => ({ type: 'bar', name: sr.name, yAxisIndex: o.dual ? Math.min(si, 1) : 0, barGap: '18%', barMaxWidth: 46, itemStyle: { color: sr.color },
        data: sr.values.map((v, i) => { const dim = sel && sel !== String(labels[i]).slice(0, 4), inside = v >= (o.dual ? Math.max(1, ...sr.values) : mx) * 0.14;
          return { value: v, cat: labels[i], itemStyle: { opacity: dim ? 0.6 : 1, borderRadius: [6, 6, 0, 0], shadowBlur: 8, shadowOffsetX: 4, shadowOffsetY: 2, shadowColor: 'rgba(0,0,0,.25)',
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: shade(sr.color, 0.3) }, { offset: 0.55, color: sr.color }, { offset: 1, color: sr.color }]) },
            label: { show: v > 0, position: inside ? 'insideTop' : 'top', distance: 6, color: inside && !dim ? '#fff' : '#1d2b28', fontWeight: 700, fontSize: 12, formatter: p => fmt(p.value) } }; }),
        animationDuration: 700 }))
    }, true);
    bind(c, o.onClick);
    return c;
  }
  function resizeAll() { document.querySelectorAll('.e3').forEach(el => { const c = window.echarts && echarts.getInstanceByDom(el); if (c) c.resize(); }); }
  window.addEventListener('resize', () => { clearTimeout(resizeAll.t); resizeAll.t = setTimeout(resizeAll, 150); });
  window.LMSM_3D = { ok, bars, hbars, cols, pie, resizeAll };
})();
