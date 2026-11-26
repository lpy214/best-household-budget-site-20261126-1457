/* Penny Jar charts: hand-drawn SVG, no libraries. donutChart, barChart and
   lineChart each take plain numbers and return an SVG string. */
'use strict';

function donutChart(parts, size, centreLabel) {
  const total = parts.reduce(function (s, p) { return s + p.value; }, 0);
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, thick = 34;
  if (!total) {
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" class="chart" role="img" aria-label="No spending yet">'
      + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#e6ddcb" stroke-width="' + thick + '"/>'
      + '<text x="' + cx + '" y="' + cy + '" text-anchor="middle" class="chart-centre">No spending</text></svg>';
  }
  let offset = 25; /* start at the top */
  const arcs = parts.filter(function (p) { return p.value > 0; }).map(function (p) {
    const frac = p.value / total;
    const len = frac * 100;
    const dash = Math.max(len - 1.2, 0.4) + ' ' + (100 - Math.max(len - 1.2, 0.4));
    const s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + p.color
      + '" stroke-width="' + thick + '" stroke-dasharray="' + dash + '" stroke-dashoffset="' + offset
      + '" pathLength="100"><title>' + p.label + '</title></circle>';
    offset -= len;
    return s;
  }).join('');
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" class="chart" role="img" aria-label="Spending by category">'
    + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#efe8d6" stroke-width="' + thick + '"/>'
    + arcs
    + '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="chart-centre-num">' + (centreLabel || '') + '</text>'
    + '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" class="chart-centre-sub">spent</text></svg>';
}

function barChart(bars, height) {
  const w = 560, h = height || 220, padL = 46, padB = 28, padT = 14;
  const max = Math.max.apply(null, bars.map(function (b) { return Math.max(b.a, b.b); }).concat([1]));
  const bw = (w - padL - 16) / bars.length;
  const barW = Math.min(26, bw * 0.32);
  let grid = '';
  for (let g = 0; g <= 4; g += 1) {
    const y = padT + ((h - padB - padT) * g) / 4;
    const val = max * (1 - g / 4);
    grid += '<line x1="' + padL + '" y1="' + y + '" x2="' + (w - 8) + '" y2="' + y + '" stroke="#e6ddcb"/>'
      + '<text x="' + (padL - 6) + '" y="' + (y + 4) + '" text-anchor="end" class="chart-axis">' + Math.round(val) + '</text>';
  }
  const rects = bars.map(function (b, i) {
    const x = padL + i * bw + bw / 2;
    const ha = ((h - padB - padT) * b.a) / max;
    const hb = ((h - padB - padT) * b.b) / max;
    return '<rect x="' + (x - barW - 3) + '" y="' + (h - padB - ha) + '" width="' + barW + '" height="' + ha
      + '" rx="3" fill="#1d5c43"><title>' + b.label + ' income ' + b.a + '</title></rect>'
      + '<rect x="' + (x + 3) + '" y="' + (h - padB - hb) + '" width="' + barW + '" height="' + hb
      + '" rx="3" fill="#e8a33d"><title>' + b.label + ' spent ' + b.b + '</title></rect>'
      + '<text x="' + x + '" y="' + (h - 8) + '" text-anchor="middle" class="chart-axis">' + b.label + '</text>';
  }).join('');
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="chart chart-wide" role="img" aria-label="Income and spending by month">'
    + grid + rects + '</svg>';
}

function sparkline(values, width, height) {
  const w = width || 260, h = height || 64, pad = 6;
  const max = Math.max.apply(null, values.concat([1]));
  const min = Math.min.apply(null, values.concat([0]));
  const span = (max - min) || 1;
  const pts = values.map(function (v, i) {
    const x = pad + (i * (w - pad * 2)) / Math.max(values.length - 1, 1);
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    return x.toFixed(1) + ',' + y.toFixed(1);
  }).join(' ');
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="spark" role="img" aria-label="Spending trend">'
    + '<polyline points="' + pts + '" fill="none" stroke="#1d5c43" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'
    + '</svg>';
}

function progressBar(pct, color) {
  const p = Math.max(0, Math.min(100, pct));
  return '<div class="bar" role="progressbar" aria-valuenow="' + Math.round(p) + '" aria-valuemin="0" aria-valuemax="100">'
    + '<span style="width:' + p.toFixed(1) + '%;background:' + (color || '#1d5c43') + '"></span></div>';
}
