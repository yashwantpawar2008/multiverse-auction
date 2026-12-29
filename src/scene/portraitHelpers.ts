export const PW = 768;
export const PH = 1024;

export function glow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha = 0.85,
  coreColor = '#ffffff'
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, coreColor);
  g.addColorStop(0.28, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawLightningBolt(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  core = '#ffffff',
  outer = '#38bdf8',
  width = 5
) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const pts: [number, number][] = [];
  const segs = 10;
  for (let i = 0; i <= segs; i++) {
    const f = i / segs;
    const jx = i === 0 || i === segs ? 0 : Math.sin(i * 3.7 + x1) * 34;
    const jy = i === 0 || i === segs ? 0 : Math.cos(i * 2.3 + y1) * 12;
    pts.push([x1 + (x2 - x1) * f + jx, y1 + (y2 - y1) * f + jy]);
  }
  ctx.strokeStyle = outer;
  ctx.lineWidth = width * 3.2;
  ctx.globalAlpha = 0.4;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();

  ctx.strokeStyle = core;
  ctx.lineWidth = width;
  ctx.globalAlpha = 0.96;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  ctx.restore();
}

export function drawEnvBackdrop(
  ctx: CanvasRenderingContext2D,
  top: string,
  mid: string,
  bottom: string,
  accent: string,
  mode: 'CITY' | 'COSMOS' | 'STORM' | 'FIRE' | 'MYSTIC' | 'CANYON' | 'WAKANDA' | 'LAB'
) {
  const g = ctx.createLinearGradient(0, 0, 0, PH);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PW, PH);
  glow(ctx, PW / 2, 360, 440, accent, 0.48, accent);

  if (mode === 'CITY' || mode === 'WAKANDA') {
    const towers = [
      [0, 390, 95, 500], [85, 290, 110, 600], [190, 430, 80, 460],
      [510, 360, 95, 540], [590, 250, 115, 660], [690, 380, 90, 520]
    ];
    ctx.save();
    towers.forEach(([x, y, w, h], i) => {
      const tg = ctx.createLinearGradient(x, y, x + w, y + h);
      tg.addColorStop(0, mode === 'WAKANDA' ? '#1e1b4b' : '#0f172a');
      tg.addColorStop(1, '#020617');
      ctx.fillStyle = tg;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.25;
      ctx.fillRect(i < 3 ? x + w - 4 : x, y, 4, h);
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = mode === 'WAKANDA' ? '#a855f7' : '#fbbf24';
      for (let wy = y + 24; wy < y + h - 80; wy += 26) {
        for (let wx = x + 12; wx < x + w - 16; wx += 20) {
          if ((wx * 7 + wy * 13) % 5 === 0) ctx.fillRect(wx, wy, 7, 11);
        }
      }
      ctx.globalAlpha = 1;
    });
    ctx.restore();
  } else if (mode === 'COSMOS') {
    glow(ctx, 180, 220, 260, '#a855f7', 0.34, '#e879f9');
    glow(ctx, 590, 340, 290, '#0ea5e9', 0.32, '#38bdf8');
    glow(ctx, 380, 160, 220, '#f59e0b', 0.22, '#fef08a');
    ctx.save();
    for (let i = 0; i < 110; i++) {
      const sx = (i * 197 + 41) % PW;
      const sy = (i * 313 + 73) % 720;
      const sr = (i % 4 === 0 ? 2.4 : 1.1) + ((i * 13) % 10) * 0.08;
      ctx.fillStyle = i % 7 === 0 ? '#bae6fd' : '#ffffff';
      ctx.globalAlpha = 0.45 + ((i * 29) % 50) / 100;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (mode === 'STORM') {
    glow(ctx, 160, 130, 240, '#334155', 0.72, '#475569');
    glow(ctx, 610, 150, 260, '#1e293b', 0.75, '#64748b');
    drawLightningBolt(ctx, 120, 0, 250, 480, '#e0f2fe', '#38bdf8', 5);
    drawLightningBolt(ctx, 650, 0, 520, 510, '#e0f2fe', '#38bdf8', 5);
  } else if (mode === 'MYSTIC') {
    ctx.save();
    ctx.translate(PW / 2, 340);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.35;
    for (const r of [140, 210, 285]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 60, Math.sin(a) * 60);
      ctx.lineTo(Math.cos(a) * 285, Math.sin(a) * 285);
      ctx.stroke();
    }
    ctx.restore();
  } else if (mode === 'FIRE') {
    glow(ctx, PW / 2, 680, 460, '#f97316', 0.55, '#fde047');
    glow(ctx, 160, 580, 240, '#ef4444', 0.45, '#f97316');
    glow(ctx, 610, 560, 240, '#ef4444', 0.45, '#f97316');
  } else if (mode === 'CANYON') {
    ctx.fillStyle = '#052e16';
    ctx.beginPath();
    ctx.moveTo(0, 480); ctx.lineTo(140, 420); ctx.lineTo(240, 560);
    ctx.lineTo(540, 540); ctx.lineTo(640, 390); ctx.lineTo(PW, 460);
    ctx.lineTo(PW, PH); ctx.lineTo(0, PH); ctx.closePath();
    ctx.fill();
  } else {
    ctx.save();
    ctx.strokeStyle = accent; ctx.globalAlpha = 0.2; ctx.lineWidth = 3;
    for (let i = -2; i < 10; i++) {
      ctx.beginPath(); ctx.moveTo(i * 110, 0); ctx.lineTo(i * 110 - 180, 720); ctx.stroke();
    }
    ctx.restore();
  }

  for (let i = 0; i < 32; i++) {
    glow(ctx, (i * 173 + 91) % PW, (i * 229 + 55) % 720, (1.5 + (i % 5)) * 3.8, accent, 0.3, '#ffffff');
  }
}

export function drawVolumetricBust(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  opts: { suitTop: string; suitMid: string; suitDark: string; rimLeft?: string; rimRight?: string; shoulderW?: number; neckColor?: string }
) {
  const sw = opts.shoulderW ?? 265;
  ctx.save();
  const torsoG = ctx.createLinearGradient(cx - sw, cy + 80, cx + sw, cy + 360);
  torsoG.addColorStop(0, opts.suitTop);
  torsoG.addColorStop(0.45, opts.suitMid);
  torsoG.addColorStop(1, opts.suitDark);
  ctx.fillStyle = torsoG;
  ctx.beginPath();
  ctx.moveTo(cx - sw, cy + 400);
  ctx.bezierCurveTo(cx - sw * 1.02, cy + 170, cx - sw * 0.72, cy + 95, cx - 78, cy + 75);
  ctx.lineTo(cx + 78, cy + 75);
  ctx.bezierCurveTo(cx + sw * 0.72, cy + 95, cx + sw * 1.02, cy + 170, cx + sw, cy + 400);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(0,0,0,0.48)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx - sw * 0.55, cy + 170); ctx.quadraticCurveTo(cx - 10, cy + 220, cx - 4, cy + 340);
  ctx.moveTo(cx + sw * 0.55, cy + 170); ctx.quadraticCurveTo(cx + 10, cy + 220, cx + 4, cy + 340);
  ctx.stroke();

  if (opts.rimLeft) {
    ctx.strokeStyle = opts.rimLeft; ctx.lineWidth = 7; ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.moveTo(cx - sw * 0.92, cy + 310); ctx.bezierCurveTo(cx - sw * 0.9, cy + 165, cx - sw * 0.65, cy + 102, cx - 78, cy + 78); ctx.stroke();
  }
  if (opts.rimRight) {
    ctx.strokeStyle = opts.rimRight; ctx.lineWidth = 7; ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.moveTo(cx + sw * 0.92, cy + 310); ctx.bezierCurveTo(cx + sw * 0.9, cy + 165, cx + sw * 0.65, cy + 102, cx + 78, cy + 78); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const neckG = ctx.createLinearGradient(cx - 58, cy, cx + 58, cy + 95);
  neckG.addColorStop(0, opts.suitDark);
  neckG.addColorStop(0.5, opts.neckColor ?? opts.suitMid);
  neckG.addColorStop(1, opts.suitDark);
  ctx.fillStyle = neckG;
  ctx.beginPath();
  ctx.moveTo(cx - 56, cy + 20); ctx.lineTo(cx + 56, cy + 20);
  ctx.lineTo(cx + 76, cy + 105); ctx.lineTo(cx - 76, cy + 105);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 56, 62, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSculptedHead(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  opts: { top: string; mid: string; dark: string; rimLeft?: string; rimRight?: string; jawWidth?: number; height?: number }
) {
  const jw = opts.jawWidth ?? 96;
  const h = opts.height ?? 138;
  ctx.save();
  const hg = ctx.createRadialGradient(cx - 26, cy - 38, 12, cx, cy, h * 1.15);
  hg.addColorStop(0, opts.top);
  hg.addColorStop(0.55, opts.mid);
  hg.addColorStop(1, opts.dark);
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(cx, cy - h);
  ctx.bezierCurveTo(cx + jw * 1.18, cy - h * 0.85, cx + jw * 1.24, cy + h * 0.05, cx + jw * 0.86, cy + h * 0.62);
  ctx.quadraticCurveTo(cx + jw * 0.35, cy + h * 0.98, cx, cy + h * 0.96);
  ctx.quadraticCurveTo(cx - jw * 0.35, cy + h * 0.98, cx - jw * 0.86, cy + h * 0.62);
  ctx.bezierCurveTo(cx - jw * 1.24, cy + h * 0.05, cx - jw * 1.18, cy - h * 0.85, cx, cy - h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(cx, cy - 16, jw * 0.82, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.moveTo(cx - 7, cy - 28); ctx.lineTo(cx + 4, cy - 28); ctx.lineTo(cx + 12, cy + 28); ctx.lineTo(cx - 6, cy + 32); ctx.closePath(); ctx.fill();

  if (opts.rimLeft) {
    ctx.strokeStyle = opts.rimLeft; ctx.lineWidth = 6; ctx.globalAlpha = 0.72;
    ctx.beginPath(); ctx.moveTo(cx - jw * 0.92, cy - h * 0.35); ctx.quadraticCurveTo(cx - jw * 1.05, cy + h * 0.15, cx - jw * 0.75, cy + h * 0.58); ctx.stroke();
  }
  if (opts.rimRight) {
    ctx.strokeStyle = opts.rimRight; ctx.lineWidth = 6; ctx.globalAlpha = 0.72;
    ctx.beginPath(); ctx.moveTo(cx + jw * 0.92, cy - h * 0.35); ctx.quadraticCurveTo(cx + jw * 1.05, cy + h * 0.15, cx + jw * 0.75, cy + h * 0.58); ctx.stroke();
  }
  ctx.restore();
}

export function drawFierceEyes(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  spread = 42,
  size = 1.0,
  glowRadius = 42
) {
  for (const s of [-1, 1]) {
    glow(ctx, cx + s * spread, cy, glowRadius * size, color, 0.75, '#ffffff');
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + s * (spread - 24 * size), cy + 4 * size);
    ctx.quadraticCurveTo(cx + s * (spread + 2 * size), cy - 16 * size, cx + s * (spread + 28 * size), cy - 12 * size);
    ctx.quadraticCurveTo(cx + s * (spread + 10 * size), cy + 12 * size, cx + s * (spread - 24 * size), cy + 4 * size);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

export function drawCape(ctx: CanvasRenderingContext2D, cx: number, cy: number, light: string, dark: string) {
  ctx.save();
  const g = ctx.createLinearGradient(cx - 260, cy, cx + 260, cy + 420);
  g.addColorStop(0, light); g.addColorStop(0.5, dark); g.addColorStop(1, '#020617');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - 125, cy + 40);
  ctx.bezierCurveTo(cx - 280, cy + 120, cx - 350, cy + 320, cx - 370, PH);
  ctx.lineTo(cx + 370, PH);
  ctx.bezierCurveTo(cx + 350, cy + 320, cx + 280, cy + 120, cx + 125, cy + 40);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
