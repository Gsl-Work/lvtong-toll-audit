/* 轻量 SVG 图表助手 —— 零依赖，返回 SVG 字符串，可直接插入 innerHTML。 */
(function (global) {
  const PALETTE = ['#18a058', '#2080f0', '#f0a020', '#e34d59', '#7c3aed', '#0ea5e9', '#36ad6a', '#9a6500'];
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const fmt = (n) => (Math.abs(n) >= 10000 ? (n / 10000).toFixed(1) + '万' : n);

  /* 归一化入参：兼容 (labels, values, opts) 与 ({labels, values, ...}) 两种调用 */
  function norm(lbl, val, opt) {
    let labels, values, opts;
    if (Array.isArray(lbl)) { labels = lbl; values = Array.isArray(val) ? val : []; opts = opt || {}; }
    else { opts = Object.assign({}, lbl || {}, val || {}); labels = (lbl && lbl.labels) || []; values = (lbl && lbl.values) || []; }
    return { labels, values: Array.isArray(values) ? values : [], opts };
  }

  /* 纵向柱状图 */
  function barChart(lbl, val, opt) {
    const { labels, values, opts } = norm(lbl, val, opt);
    const { height = 200, color = PALETTE[0], unit = '' } = opts;
    const w = 560, h = height, pad = 36, bw = values.length ? (w - pad * 2) / values.length : w - pad * 2;
    const max = Math.max(...values, 1);
    const svg = ['<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">'];
    svg.push(`<line x1="${pad}" y1="${h - 28}" x2="${w - pad}" y2="${h - 28}" stroke="#e6e9f0"/>`);
    values.forEach((v, i) => {
      const bh = (v / max) * (h - pad - 36);
      const x = pad + i * bw + bw * 0.18, bwid = bw * 0.64;
      const y = h - 28 - bh;
      svg.push(`<rect x="${x}" y="${y}" width="${bwid}" height="${bh}" rx="4" fill="${Array.isArray(color) ? color[i % color.length] : color}"><title>${esc(labels[i])}: ${v}${unit}</title></rect>`);
      svg.push(`<text x="${x + bwid / 2}" y="${h - 12}" font-size="11" fill="#98a2b3" text-anchor="middle">${esc(labels[i])}</text>`);
      svg.push(`<text x="${x + bwid / 2}" y="${y - 5}" font-size="11" fill="#5b6573" text-anchor="middle" font-weight="600">${fmt(v)}</text>`);
    });
    svg.push('</svg>');
    return svg.join('');
  }

  /* 横向条形图（排名类） */
  function hbarChart(lbl, val, opt) {
    const { labels, values, opts } = norm(lbl, val, opt);
    const { height = 200, color = PALETTE[0], unit = '' } = opts;
    const w = 560, rowH = 30, padL = 96, padR = 56;
    const h = Math.max(height, labels.length * rowH + 10);
    const max = Math.max(...values, 1);
    const svg = ['<svg viewBox="0 0 ' + w + ' ' + h + '">'];
    labels.forEach((lb, i) => {
      const y = i * rowH + 8, bh = 16;
      const bw = (values[i] / max) * (w - padL - padR);
      svg.push(`<text x="${padL - 8}" y="${y + bh - 3}" font-size="12" fill="#5b6573" text-anchor="end">${esc(lb)}</text>`);
      svg.push(`<rect x="${padL}" y="${y}" width="${w - padL - padR}" height="${bh}" rx="4" fill="#eef1f5"/>`);
      svg.push(`<rect x="${padL}" y="${y}" width="${bw}" height="${bh}" rx="4" fill="${Array.isArray(color) ? color[i % color.length] : color}"/>`);
      svg.push(`<text x="${padL + bw + 6}" y="${y + bh - 3}" font-size="11" fill="#5b6573" font-weight="600">${fmt(values[i])}${unit}</text>`);
    });
    svg.push('</svg>');
    return svg.join('');
  }

  /* 环形图 */
  function donutChart(segments, opts = {}) {
    const { size = 200, thickness = 26, center = '' } = opts;
    const total = segments.reduce((s, x) => s + x.value, 0) || 1;
    const r = (size - thickness) / 2, cx = size / 2, cy = size / 2, C = 2 * Math.PI * r;
    let acc = 0;
    const svg = [`<svg viewBox="0 0 ${size} ${size}">`];
    svg.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#eef1f5" stroke-width="${thickness}"/>`);
    segments.forEach((s, i) => {
      const frac = s.value / total, len = frac * C, off = -acc * C;
      svg.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color || PALETTE[i % PALETTE.length]}" stroke-width="${thickness}" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${off}" transform="rotate(-90 ${cx} ${cy})"><title>${esc(s.label)}: ${s.value}</title></circle>`);
      acc += frac;
    });
    if (center) svg.push(`<text x="${cx}" y="${cy - 2}" font-size="20" font-weight="700" fill="#1f2733" text-anchor="middle">${esc(center)}</text>`);
    svg.push('</svg>');
    return svg.join('');
  }

  /* 折线 / 面积图 */
  function lineChart(points, opts = {}) {
    const { width = 560, height = 220, color = PALETTE[1], labels = [], area = true, unit = '' } = opts;
    const pad = 34, max = Math.max(...points, 1) * 1.1, min = Math.min(...points, 0);
    const n = points.length;
    const X = (i) => pad + (i / (n - 1)) * (width - pad * 2);
    const Y = (v) => height - pad - ((v - min) / (max - min)) * (height - pad * 2);
    const pts = points.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    const svg = [`<svg viewBox="0 0 ${width} ${height}">`];
    svg.push(`<line x1="${pad}" y1="${height - pad}" x2="${width - pad}" y2="${height - pad}" stroke="#e6e9f0"/>`);
    if (area) {
      const areaPts = `${pad},${height - pad} ${pts} ${width - pad},${height - pad}`;
      svg.push(`<polygon points="${areaPts}" fill="${color}" opacity="0.10"/>`);
    }
    svg.push(`<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`);
    points.forEach((v, i) => {
      svg.push(`<circle cx="${X(i)}" cy="${Y(v)}" r="2.6" fill="#fff" stroke="${color}" stroke-width="2"/>`);
      if (labels[i] && i % Math.ceil(n / 7) === 0)
        svg.push(`<text x="${X(i)}" y="${height - 12}" font-size="10" fill="#98a2b3" text-anchor="middle">${esc(labels[i])}</text>`);
    });
    svg.push('</svg>');
    return svg.join('');
  }

  /* 半圆仪表盘 */
  function gauge(percent, opts = {}) {
    const { size = 200, label = '' } = opts;
    const cx = size / 2, cy = size * 0.62, r = size * 0.4;
    const a0 = Math.PI, a1 = Math.PI * (1 + percent / 100);
    const arc = (a, rr = r) => `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`;
    const polar = (a, rr) => `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`;
    const col = percent >= 80 ? PALETTE[3] : percent >= 50 ? PALETTE[2] : PALETTE[0];
    const svg = [`<svg viewBox="0 0 ${size} ${size * 0.72}">`];
    svg.push(`<path d="M ${arc(a0)} A ${r} ${r} 0 0 1 ${arc(0)}" fill="none" stroke="#eef1f5" stroke-width="14" stroke-linecap="round"/>`);
    svg.push(`<path d="M ${polar(a0)} A ${r} ${r} 0 0 1 ${polar(a1)}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round"/>`);
    svg.push(`<text x="${cx}" y="${cy - 6}" font-size="26" font-weight="700" fill="#1f2733" text-anchor="middle">${percent}%</text>`);
    if (label) svg.push(`<text x="${cx}" y="${cy + 14}" font-size="11" fill="#98a2b3" text-anchor="middle">${esc(label)}</text>`);
    svg.push('</svg>');
    return svg.join('');
  }

  /* 迷你 Sparkline */
  function sparkline(points, opts = {}) {
    const { width = 120, height = 32, color = PALETTE[0] } = opts;
    const max = Math.max(...points, 1), min = Math.min(...points, 0);
    const X = (i) => (i / (points.length - 1)) * width;
    const Y = (v) => height - 2 - ((v - min) / (max - min)) * (height - 4);
    const pts = points.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 ${width} ${height}" class="spark"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  global.Charts = { barChart, hbarChart, donutChart, lineChart, gauge, sparkline, PALETTE };
})(window);
