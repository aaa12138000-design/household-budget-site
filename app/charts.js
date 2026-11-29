// Hearth Ledger: charts, drawn on canvas with no library, so the first
// load stays small. Every chart handles the empty case instead of drawing
// nothing: an empty month still shows a labelled placeholder.

function fitCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const box = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(box.width * dpr));
  const h = Math.max(1, Math.round(box.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: box.width, h: box.height };
}

// Donut of spending by category. slices: [{label, value, color}]
function drawDonut(canvas, slices) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const outer = Math.min(w, h) / 2 - 6;
  const inner = outer * 0.62;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.arc(cx, cy, inner, 0, Math.PI * 2, true);
    ctx.fillStyle = '#e6ddcc';
    ctx.fill('evenodd');
    ctx.fillStyle = '#6b7a6b';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('No spending yet', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.arc(cx, cy, inner, angle + sweep, angle, true);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.fillStyle = '#22301f';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Spent', cx, cy - 10);
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText(money(total), cx, cy + 11);
}

// Horizontal bars: spent against budget. rows: [{label, spent, budget, color}]
// The value column is measured first, so its text never sits on the bar.
function drawBudgetBars(canvas, rows) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const labelW = 108;
  const rowH = 30;
  const barH = 12;
  ctx.font = '13px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  let valueW = 0;
  for (const row of rows) {
    valueW = Math.max(valueW, ctx.measureText(money(row.spent) + ' / ' + money(row.budget)).width);
  }
  const barX = labelW + 8;
  const barW = Math.max(40, w - barX - valueW - 10);
  rows.forEach((row, i) => {
    const y = i * rowH + 8;
    const ratio = row.budget > 0 ? row.spent / row.budget : 0;
    ctx.fillStyle = '#22301f';
    ctx.textAlign = 'left';
    ctx.fillText(row.label, 0, y + barH / 2);
    // Budget track.
    ctx.fillStyle = '#ece5d3';
    roundRect(ctx, barX, y, barW, barH, 6);
    ctx.fill();
    // Spent fill; over budget fills the track and turns red.
    const fillW = Math.min(1, ratio) * barW;
    ctx.fillStyle = ratio > 1 ? '#b3402e' : row.color;
    if (fillW > 0) {
      roundRect(ctx, barX, y, Math.max(fillW, 3), barH, 6);
      ctx.fill();
    }
    ctx.fillStyle = ratio > 1 ? '#b3402e' : '#5b6b5b';
    ctx.textAlign = 'right';
    ctx.fillText(money(row.spent) + ' / ' + money(row.budget), w, y + barH / 2);
    ctx.textAlign = 'left';
  });
  if (rows.length === 0) {
    ctx.fillStyle = '#6b7a6b';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Set a budget per category to see it here.', w / 2, h / 2);
  }
}

// Stacked bar for the 50/30/20 split. parts: [{label, amount, color}]
function drawSplitBar(canvas, parts) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const total = parts.reduce((sum, p) => sum + p.amount, 0);
  const barY = 6;
  const barH = 26;
  if (total <= 0) {
    ctx.fillStyle = '#ece5d3';
    roundRect(ctx, 0, barY, w, barH, 6);
    ctx.fill();
    return;
  }
  let x = 0;
  for (const p of parts) {
    const segW = (p.amount / total) * w;
    ctx.fillStyle = p.color;
    ctx.fillRect(x, barY, Math.max(segW - 2, 0), barH);
    x += segW;
  }
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  x = 0;
  for (const p of parts) {
    const segW = (p.amount / total) * w;
    // Label inside a segment only when it fits; the amounts are listed
    // in full below the bar, so a narrow segment stays clean.
    const label = p.label + ' ' + money(p.amount);
    if (segW > ctx.measureText(label).width + 12) {
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(label, x + segW / 2, barY + barH / 2);
    }
    x += segW;
  }
  ctx.textAlign = 'left';
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
