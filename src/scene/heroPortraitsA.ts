import { PW, drawCape, drawEnvBackdrop, drawFierceEyes, drawLightningBolt, drawSculptedHead, drawVolumetricBust, glow } from './portraitHelpers';

const CX = PW / 2;

export function paintPortraitA(ctx: CanvasRenderingContext2D, id: string): boolean {
  switch (id) {
    case 'iron_man': {
      drawEnvBackdrop(ctx, '#0f172a', '#450a0a', '#020617', '#38bdf8', 'CITY');
      drawVolumetricBust(ctx, CX, 380, { suitTop: '#ef4444', suitMid: '#991b1b', suitDark: '#450a0a', rimLeft: '#38bdf8', rimRight: '#facc15', shoulderW: 270 });
      glow(ctx, CX, 595, 115, '#38bdf8', 0.95);
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(CX, 595, 44, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.arc(CX, 595, 29, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 315, { top: '#ef4444', mid: '#b91c1c', dark: '#450a0a', rimLeft: '#38bdf8', rimRight: '#fde047', jawWidth: 108, height: 148 });
      const fg = ctx.createLinearGradient(CX - 85, 165, CX + 85, 440);
      fg.addColorStop(0, '#fef08a'); fg.addColorStop(0.45, '#eab308'); fg.addColorStop(1, '#854d0e');
      ctx.fillStyle = fg; ctx.strokeStyle = '#020617'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(CX - 54, 178); ctx.lineTo(CX + 54, 178); ctx.lineTo(CX + 92, 265); ctx.lineTo(CX + 78, 378); ctx.lineTo(CX + 38, 438); ctx.lineTo(CX - 38, 438); ctx.lineTo(CX - 78, 378); ctx.lineTo(CX - 92, 265); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#451a03'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(CX - 40, 212); ctx.lineTo(CX + 40, 212); ctx.moveTo(CX - 36, 392); ctx.lineTo(CX + 36, 392); ctx.stroke();
      drawFierceEyes(ctx, CX, 305, '#38bdf8', 42, 0.92, 54);
      return true;
    }
    case 'captain_america': {
      drawEnvBackdrop(ctx, '#0f172a', '#1e3a8a', '#020617', '#38bdf8', 'CITY');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#2563eb', suitMid: '#1e3a8a', suitDark: '#0f172a', rimLeft: '#60a5fa', rimRight: '#f87171', shoulderW: 265, neckColor: '#e2b494' });
      drawSculptedHead(ctx, CX, 315, { top: '#f1c29b', mid: '#d4956e', dark: '#7c4a2d', rimLeft: '#38bdf8', rimRight: '#ef4444', jawWidth: 96, height: 138 });
      const hg = ctx.createRadialGradient(CX - 25, 220, 15, CX, 280, 145);
      hg.addColorStop(0, '#3b82f6'); hg.addColorStop(0.55, '#1d4ed8'); hg.addColorStop(1, '#0f172a');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.moveTo(CX - 102, 330); ctx.bezierCurveTo(CX - 118, 225, CX - 80, 170, CX, 170); ctx.bezierCurveTo(CX + 80, 170, CX + 118, 225, CX + 102, 330); ctx.lineTo(CX + 68, 330); ctx.lineTo(CX + 58, 312); ctx.lineTo(CX - 58, 312); ctx.lineTo(CX - 68, 330); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.font = '900 54px "Bangers",sans-serif'; ctx.textAlign = 'center'; ctx.fillText('A', CX, 248);
      drawFierceEyes(ctx, CX, 294, '#bae6fd', 36, 0.72, 22);
      const sx = CX - 135, sy = 565;
      [125, 98, 72, 46].forEach((r, i) => { ctx.fillStyle = ['#dc2626', '#f8fafc', '#dc2626', '#1d4ed8'][i]; ctx.strokeStyle = '#020617'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
      ctx.fillStyle = '#f8fafc'; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const rr = i % 2 === 0 ? 40 : 16; const a = (i * Math.PI) / 5 - Math.PI / 2; i === 0 ? ctx.moveTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr) : ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill();
      return true;
    }
    case 'hulk': {
      drawEnvBackdrop(ctx, '#052e16', '#14532d', '#020617', '#4ade80', 'CANYON');
      drawVolumetricBust(ctx, CX, 355, { suitTop: '#4ade80', suitMid: '#16a34a', suitDark: '#052e16', rimLeft: '#86efac', rimRight: '#a3e635', shoulderW: 325, neckColor: '#16a34a' });
      drawSculptedHead(ctx, CX, 300, { top: '#4ade80', mid: '#16a34a', dark: '#052e16', rimLeft: '#a3e635', rimRight: '#86efac', jawWidth: 122, height: 138 });
      ctx.fillStyle = '#090d16'; ctx.beginPath(); ctx.moveTo(CX - 116, 250); ctx.lineTo(CX - 132, 185); ctx.lineTo(CX - 70, 145); ctx.lineTo(CX + 35, 138); ctx.lineTo(CX + 132, 210); ctx.lineTo(CX + 108, 260); ctx.quadraticCurveTo(CX, 215, CX - 116, 250); ctx.closePath(); ctx.fill();
      drawFierceEyes(ctx, CX, 282, '#bef264', 44, 0.88, 36);
      ctx.fillStyle = '#052e16'; ctx.beginPath(); ctx.roundRect(CX - 62, 348, 124, 52, 14); ctx.fill();
      ctx.fillStyle = '#f8fafc'; for (let i = 0; i < 6; i++) { ctx.fillRect(CX - 54 + i * 19, 352, 15, 18); ctx.fillRect(CX - 54 + i * 19, 378, 15, 16); }
      drawLightningBolt(ctx, 130, 620, 220, 320, '#ecfccb', '#22c55e', 4);
      drawLightningBolt(ctx, 640, 610, 540, 300, '#ecfccb', '#22c55e', 4);
      return true;
    }
    case 'black_widow': {
      drawEnvBackdrop(ctx, '#0f172a', '#4c0519', '#020617', '#fb7185', 'CITY');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#334155', suitMid: '#0f172a', suitDark: '#020617', rimLeft: '#fb7185', rimRight: '#38bdf8', shoulderW: 235, neckColor: '#f3d0b8' });
      ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.ellipse(CX, 315, 132, 168, 0, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 318, { top: '#fde6d6', mid: '#e2b091', dark: '#8c5a3d', rimLeft: '#fb7185', rimRight: '#38bdf8', jawWidth: 82, height: 124 });
      drawFierceEyes(ctx, CX, 302, '#6ee7b7', 32, 0.72, 20);
      return true;
    }
    case 'war_machine': {
      drawEnvBackdrop(ctx, '#020617', '#1e293b', '#020617', '#f97316', 'LAB');
      ctx.fillStyle = '#475569'; ctx.fillRect(CX + 120, 210, 145, 76); glow(ctx, CX + 275, 248, 70, '#f97316', 0.85);
      drawVolumetricBust(ctx, CX, 385, { suitTop: '#94a3b8', suitMid: '#334155', suitDark: '#0f172a', rimLeft: '#38bdf8', rimRight: '#f97316', shoulderW: 278 });
      drawSculptedHead(ctx, CX, 315, { top: '#cbd5e1', mid: '#475569', dark: '#0f172a', rimLeft: '#38bdf8', rimRight: '#f97316', jawWidth: 108, height: 146 });
      drawFierceEyes(ctx, CX, 305, '#ef4444', 42, 0.9, 50);
      return true;
    }
    case 'thor': {
      drawEnvBackdrop(ctx, '#082f49', '#1e3a8a', '#020617', '#38bdf8', 'STORM');
      drawCape(ctx, CX, 360, '#dc2626', '#7f1d1d');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#64748b', suitMid: '#1e293b', suitDark: '#020617', rimLeft: '#38bdf8', rimRight: '#bae6fd', shoulderW: 270, neckColor: '#e2b091' });
      ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.ellipse(CX, 325, 128, 155, 0, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 315, { top: '#fde0c4', mid: '#d4956e', dark: '#7c4a2d', rimLeft: '#38bdf8', rimRight: '#38bdf8', jawWidth: 94, height: 134 });
      ctx.fillStyle = '#e2e8f0';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(CX + s * 78, 250); ctx.lineTo(CX + s * 172, 138); ctx.lineTo(CX + s * 145, 215); ctx.lineTo(CX + s * 185, 232); ctx.lineTo(CX + s * 84, 295); ctx.closePath(); ctx.fill(); }
      drawFierceEyes(ctx, CX, 296, '#38bdf8', 38, 0.9, 55);
      return true;
    }
    case 'captain_marvel': {
      drawEnvBackdrop(ctx, '#020617', '#7f1d1d', '#020617', '#f59e0b', 'COSMOS');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#ef4444', suitMid: '#1d4ed8', suitDark: '#0f172a', rimLeft: '#fbbf24', rimRight: '#f43f5e', shoulderW: 245, neckColor: '#f1c29b' });
      glow(ctx, CX, 255, 195, '#f59e0b', 0.78, '#fef08a');
      drawSculptedHead(ctx, CX, 315, { top: '#fde6d6', mid: '#e2b091', dark: '#8c5a3d', rimLeft: '#fde047', rimRight: '#f97316', jawWidth: 84, height: 124 });
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.moveTo(CX - 90, 275); ctx.lineTo(CX - 48, 128); ctx.lineTo(CX, 165); ctx.lineTo(CX + 58, 118); ctx.lineTo(CX + 96, 265); ctx.closePath(); ctx.fill();
      drawFierceEyes(ctx, CX, 298, '#fef08a', 34, 0.88, 48);
      glow(ctx, 165, 580, 110, '#f59e0b', 0.9, '#ffffff');
      glow(ctx, PW - 165, 580, 110, '#f59e0b', 0.9, '#ffffff');
      return true;
    }
    case 'silver_surfer': {
      drawEnvBackdrop(ctx, '#020617', '#0c4a6e', '#020617', '#38bdf8', 'COSMOS');
      drawVolumetricBust(ctx, CX, 385, { suitTop: '#f8fafc', suitMid: '#94a3b8', suitDark: '#1e293b', rimLeft: '#e0f2fe', rimRight: '#38bdf8', shoulderW: 255, neckColor: '#cbd5e1' });
      drawSculptedHead(ctx, CX, 310, { top: '#ffffff', mid: '#94a3b8', dark: '#334155', rimLeft: '#ffffff', rimRight: '#38bdf8', jawWidth: 90, height: 132 });
      drawFierceEyes(ctx, CX, 296, '#ffffff', 36, 0.8, 38);
      ctx.save(); ctx.translate(CX, 540); ctx.rotate(-0.42);
      ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.ellipse(0, 0, 320, 42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return true;
    }
    case 'star_lord': {
      drawEnvBackdrop(ctx, '#0f172a', '#7c2d12', '#020617', '#f97316', 'COSMOS');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#991b1b', suitMid: '#450a0a', suitDark: '#0f172a', rimLeft: '#38bdf8', rimRight: '#f97316', shoulderW: 255 });
      drawSculptedHead(ctx, CX, 315, { top: '#cbd5e1', mid: '#475569', dark: '#0f172a', rimLeft: '#f97316', rimRight: '#38bdf8', jawWidth: 98, height: 140 });
      drawFierceEyes(ctx, CX, 294, '#ef4444', 42, 0.95, 58);
      return true;
    }
    case 'rocket': {
      drawEnvBackdrop(ctx, '#0f172a', '#451a03', '#020617', '#38bdf8', 'COSMOS');
      drawVolumetricBust(ctx, CX, 420, { suitTop: '#f97316', suitMid: '#c2410c', suitDark: '#431407', rimLeft: '#38bdf8', rimRight: '#fde047', shoulderW: 235 });
      for (const s of [-1, 1]) { ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.moveTo(CX + s * 46, 232); ctx.lineTo(CX + s * 116, 135); ctx.lineTo(CX + s * 114, 265); ctx.closePath(); ctx.fill(); }
      drawSculptedHead(ctx, CX, 325, { top: '#a16207', mid: '#57534e', dark: '#1c1917', rimLeft: '#38bdf8', rimRight: '#fbbf24', jawWidth: 108, height: 112 });
      drawFierceEyes(ctx, CX, 304, '#fde047', 46, 0.72, 28);
      return true;
    }
    case 'doctor_strange': {
      drawEnvBackdrop(ctx, '#0f172a', '#4c1d95', '#020617', '#f59e0b', 'MYSTIC');
      ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(CX - 245, 760); ctx.lineTo(CX - 165, 340); ctx.lineTo(CX - 88, 250); ctx.lineTo(CX - 54, 470); ctx.lineTo(CX + 54, 470); ctx.lineTo(CX + 88, 250); ctx.lineTo(CX + 165, 340); ctx.lineTo(CX + 245, 760); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#1d4ed8', suitMid: '#1e3a8a', suitDark: '#0f172a', rimLeft: '#fbbf24', rimRight: '#06b6d4', shoulderW: 235, neckColor: '#e2b091' });
      glow(ctx, CX, 555, 78, '#22c55e', 0.95);
      drawSculptedHead(ctx, CX, 315, { top: '#fde6d6', mid: '#d4956e', dark: '#7c4a2d', rimLeft: '#fbbf24', rimRight: '#06b6d4', jawWidth: 88, height: 132 });
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.moveTo(CX - 92, 275); ctx.quadraticCurveTo(CX, 145, CX + 92, 275); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(CX - 94, 248, 22, 46); ctx.fillRect(CX + 72, 248, 22, 46);
      drawFierceEyes(ctx, CX, 298, '#fbbf24', 34, 0.72, 26);
      for (const s of [-1, 1]) { glow(ctx, CX + s * 225, 490, 92, '#f59e0b', 0.65); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(CX + s * 225, 490, 68, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    case 'scarlet_witch': {
      drawEnvBackdrop(ctx, '#4c0519', '#881337', '#020617', '#f43f5e', 'MYSTIC');
      drawCape(ctx, CX, 370, '#e11d48', '#4c0519');
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#be123c', suitMid: '#881337', suitDark: '#1f030d', rimLeft: '#fb7185', rimRight: '#f43f5e', shoulderW: 235, neckColor: '#f3d0b8' });
      ctx.fillStyle = '#450a0a'; ctx.beginPath(); ctx.ellipse(CX, 325, 138, 175, 0, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 320, { top: '#fde6d6', mid: '#e2b091', dark: '#8c5a3d', rimLeft: '#fb7185', rimRight: '#f43f5e', jawWidth: 82, height: 124 });
      ctx.fillStyle = '#fb7185'; ctx.strokeStyle = '#020617'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(CX - 94, 290); ctx.lineTo(CX - 66, 152); ctx.lineTo(CX - 22, 232); ctx.lineTo(CX, 185); ctx.lineTo(CX + 22, 232); ctx.lineTo(CX + 66, 152); ctx.lineTo(CX + 94, 290); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawFierceEyes(ctx, CX, 304, '#f43f5e', 34, 0.9, 58);
      glow(ctx, 160, 560, 125, '#f43f5e', 0.95, '#ffffff');
      glow(ctx, PW - 160, 560, 125, '#f43f5e', 0.95, '#ffffff');
      return true;
    }
    default:
      return false;
  }
}
