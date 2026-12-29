/* ==========================================================================
   FOCUSGRID — CRISP DARK-THEME SVG CHARTS
   Matches exact reference palette: blue, orange, green, cyan, amber, coral
   ========================================================================== */

function renderActivityBarChart(labels, values, secondaryValues, unitLabel) {
  const width = 620;
  const height = 240;
  const pad = { top: 24, right: 16, bottom: 34, left: 38 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const maxVal = Math.max(...values, 1) * 1.18;
  const step = innerW / labels.length;
  const barW = Math.min(34, step * 0.42);

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map(ratio => {
    const y = pad.top + innerH * (1 - ratio);
    const val = (maxVal * ratio).toFixed(maxVal > 10 ? 0 : 1);
    return `
      <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="rgba(148,163,184,0.11)" stroke-dasharray="3 4"/>
      <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#6c7f99">${val}</text>
    `;
  }).join('');

  const bars = labels.map((label, i) => {
    const cx = pad.left + step * i + step / 2;
    const h = (values[i] / maxVal) * innerH;
    const y = pad.top + innerH - h;
    const isPeak = values[i] === Math.max(...values);
    const gradId = isPeak ? 'barOrange' : 'barBlue';
    return `
      <g>
        <rect x="${cx - barW / 2}" y="${pad.top}" width="${barW}" height="${innerH}" rx="6" fill="rgba(148,163,184,0.04)"/>
        <rect x="${cx - barW / 2}" y="${y}" width="${barW}" height="${Math.max(4, h)}" rx="6" fill="url(#${gradId})"/>
        <text x="${cx}" y="${Math.max(14, y - 6)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600" fill="${isPeak ? '#fb923c' : '#93c5fd'}">${values[i]}${unitLabel}</text>
        <text x="${cx}" y="${height - 11}" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.5" font-weight="600" fill="#94a3b8">${escapeHtml(label)}</text>
        ${secondaryValues ? `<title>${label}: ${values[i]}${unitLabel} · ${secondaryValues[i]} tasks completed</title>` : ''}
      </g>
    `;
  }).join('');

  return `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Study activity bar chart">
      <defs>
        <linearGradient id="barBlue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#60a5fa"/>
          <stop offset="100%" stop-color="#2563eb" stop-opacity="0.72"/>
        </linearGradient>
        <linearGradient id="barOrange" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fb923c"/>
          <stop offset="100%" stop-color="#ea580c" stop-opacity="0.78"/>
        </linearGradient>
      </defs>
      ${gridLines}
      ${bars}
    </svg>
  `;
}

function renderDonutChart(segments, centerValue, centerLabel) {
  const size = 186;
  const r = 68;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;

  let offset = 0;
  const rings = segments.map(seg => {
    const frac = seg.value / total;
    const dash = frac * circ;
    const el = `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none"
        stroke="${seg.color}" stroke-width="18"
        stroke-dasharray="${Math.max(0, dash - 3)} ${circ}"
        stroke-dashoffset="${-offset}"
        stroke-linecap="butt"
        transform="rotate(-90 ${cx} ${cy})">
        <title>${escapeHtml(seg.label)}: ${seg.value}%</title>
      </circle>
    `;
    offset += dash;
    return el;
  }).join('');

  const legend = segments.map(seg => `
    <div class="legend-item">
      <span style="display:flex;align-items:center;color:#cbd5e1;font-weight:500;">
        <span class="legend-dot" style="background:${seg.color};box-shadow:0 0 8px ${seg.color}55;"></span>
        ${escapeHtml(seg.label)}
      </span>
      <span class="mono" style="color:#f8fafc;font-weight:700;">${seg.value}%</span>
    </div>
  `).join('');

  return `
    <div class="donut-wrap">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Time allocation donut chart" style="width:${size}px;flex-shrink:0;">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(148,163,184,0.10)" stroke-width="18"/>
        ${rings}
        <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="20" font-weight="700" fill="#ffffff">${escapeHtml(centerValue)}</text>
        <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="600" fill="#94a3b8">${escapeHtml(centerLabel)}</text>
      </svg>
      <div class="legend-list">${legend}</div>
    </div>
  `;
}

function renderTrendLineChart(labels, values) {
  const width = 580;
  const height = 210;
  const pad = { top: 24, right: 26, bottom: 32, left: 52 };
  const innerPadX = 18;
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const minVal = Math.max(0, Math.min(...values) - 10);
  const maxVal = Math.min(100, Math.max(...values) + 6);
  const span = Math.max(10, maxVal - minVal);

  const pts = values.map((v, i) => {
    const usableW = innerW - innerPadX * 2;
    const x = pad.left + innerPadX + (labels.length === 1 ? usableW / 2 : (usableW / (labels.length - 1)) * i);
    const y = pad.top + innerH - ((v - minVal) / span) * innerH;
    return { x, y, v, label: labels[i] };
  });

  const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${(pad.top + innerH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(pad.top + innerH).toFixed(1)} Z`;

  const grid = [0, 0.5, 1].map(r => {
    const y = pad.top + innerH * (1 - r);
    const val = Math.round(minVal + span * r);
    return `
      <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="rgba(148,163,184,0.11)" stroke-dasharray="3 4"/>
      <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#6c7f99">${val}%</text>
    `;
  }).join('');

  const nodes = pts.map(p => `
    <g>
      <circle cx="${p.x}" cy="${p.y}" r="5" fill="#0b1220" stroke="#34d399" stroke-width="2.5"/>
      <text x="${p.x}" y="${p.y - 10}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600" fill="#34d399">${p.v}%</text>
      <text x="${p.x}" y="${height - 10}" text-anchor="middle" font-family="Inter, sans-serif" font-size="11.5" font-weight="600" fill="#94a3b8">${escapeHtml(p.label)}</text>
    </g>
  `).join('');

  return `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Focus score trend line chart">
      <defs>
        <linearGradient id="areaGreen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#34d399" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#34d399" stop-opacity="0.01"/>
        </linearGradient>
      </defs>
      ${grid}
      <path d="${areaD}" fill="url(#areaGreen)"/>
      <path d="${lineD}" fill="none" stroke="#34d399" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
      ${nodes}
    </svg>
  `;
}

function renderConsistencyHeatmap() {
  // Deterministic 12x5 realistic study consistency matrix
  const pattern = [
    [1,2,3,2,1], [2,3,4,3,2], [1,1,2,3,2], [3,4,3,2,3],
    [2,2,4,3,1], [3,3,4,4,2], [2,3,2,3,3], [4,3,4,3,2],
    [2,3,3,4,3], [3,4,2,3,4], [3,4,4,3,2], [4,3,4,4,3]
  ];
  const cols = pattern.map((col, ci) => `
    <div class="heatmap-col">
      ${col.map((lvl, ri) => `<div class="heatmap-cell lvl-${lvl}" title="Week ${ci + 1}, Day ${ri + 1}: ${lvl * 1.1}h focused"></div>`).join('')}
    </div>
  `).join('');

  return `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div class="heatmap-grid">${cols}</div>
      <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.74rem;color:#6c7f99;">
        <span>12 weeks ago</span>
        <div style="display:flex;align-items:center;gap:5px;">
          <span>Less</span>
          <span class="heatmap-cell" style="width:12px;height:12px;"></span>
          <span class="heatmap-cell lvl-1" style="width:12px;height:12px;"></span>
          <span class="heatmap-cell lvl-2" style="width:12px;height:12px;"></span>
          <span class="heatmap-cell lvl-3" style="width:12px;height:12px;"></span>
          <span class="heatmap-cell lvl-4" style="width:12px;height:12px;"></span>
          <span>More</span>
        </div>
        <span>Today</span>
      </div>
    </div>
  `;
}
