// Hearth & Ledger — the charts, drawn as plain SVG by hand. No chart
// library: a donut is a circle with a dash pattern, and the bars on the
// site are plain HTML. Small first load, nothing to fetch.

function polarPoint(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

// A donut of spending by category. segments: [{label, value, color}].
// The ring is one stroked circle per segment, each dash covering its share
// of the circumference, with a small gap so the slices read apart.
export function donutSVG(segments, size) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.36;
  const stroke = size * 0.13;
  const circumference = 2 * Math.PI * r;
  const total = segments.reduce((t, s) => t + s.value, 0);
  let offset = 0;
  const gap = total === 0 ? 0 : 0.012 * circumference;
  const rings = segments
    .filter((s) => s.value > 0)
    .map((s) => {
      const frac = s.value / total;
      const len = Math.max(0, frac * circumference - gap);
      const dash = `${len.toFixed(2)} ${(circumference - len).toFixed(2)}`;
      const dashOffset = (-offset * circumference).toFixed(2);
      offset += frac;
      const [x, y] = polarPoint(cx, cy, r, 0);
      return `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(2)}" fill="none" stroke="${s.color}" stroke-width="${stroke}" stroke-dasharray="${dash}" stroke-dashoffset="${dashOffset}" data-label="${escapeHtml(s.label)}"><title>${escapeHtml(s.label)}: ${s.value}</title></circle>`;
    })
    .join("\n      ");
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category, November 2026">
      <circle cx="${cx}" cy="${cy}" r="${r.toFixed(2)}" fill="none" stroke="#e6e8dd" stroke-width="${stroke}" />
      ${rings}
    </svg>`;
}

// The little legend that sits beside the donut: a colour chip, the name,
// and the dollars — in spending order, largest first.
export function donutLegend(segments) {
  const total = segments.reduce((t, s) => t + s.value, 0);
  return segments
    .slice()
    .sort((a, b) => b.value - a.value)
    .map(
      (s) => `<li><span class="chip" style="background:${s.color}"></span><span class="leg-label">${escapeHtml(s.label)}</span><span class="leg-value">$${s.value.toLocaleString("en-US")}</span><span class="leg-share">${total === 0 ? "0" : ((s.value / total) * 100).toFixed(1)}%</span></li>`
    )
    .join("\n");
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
