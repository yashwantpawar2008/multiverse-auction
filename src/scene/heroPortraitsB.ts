import { PW, drawCape, drawEnvBackdrop, drawFierceEyes, drawLightningBolt, drawSculptedHead, drawVolumetricBust, glow } from './portraitHelpers';

const CX = PW / 2;

export function paintPortraitB(ctx: CanvasRenderingContext2D, id: string): boolean {
  switch (id) {
    case 'ghost_rider': {
      drawEnvBackdrop(ctx, '#1c1917', '#7c2d12', '#020617', '#f97316', 'FIRE');
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#292524', suitMid: '#0c0a09', suitDark: '#000000', rimLeft: '#fb923c', rimRight: '#facc15', shoulderW: 255 });
      glow(ctx, CX, 250, 195, '#f97316', 0.92, '#fef08a');
      drawSculptedHead(ctx, CX, 315, { top: '#fef3c7', mid: '#d6d3d1', dark: '#44403c', rimLeft: '#fb923c', rimRight: '#fde047', jawWidth: 94, height: 128 });
      glow(ctx, CX - 36, 300, 34, '#facc15', 0.95); glow(ctx, CX + 36, 300, 34, '#facc15', 0.95);
      return true;
    }
    case 'wong': {
      drawEnvBackdrop(ctx, '#451a03', '#7f1d1d', '#020617', '#fbbf24', 'MYSTIC');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#f59e0b', suitMid: '#92400e', suitDark: '#1c1917', rimLeft: '#fde047', rimRight: '#f43f5e', shoulderW: 255, neckColor: '#d4956e' });
      drawSculptedHead(ctx, CX, 315, { top: '#f3d0b8', mid: '#c68a5e', dark: '#6e4226', rimLeft: '#fde047', rimRight: '#f59e0b', jawWidth: 102, height: 132 });
      drawFierceEyes(ctx, CX, 298, '#fef08a', 36, 0.72, 24);
      for (const s of [-1, 1]) { glow(ctx, CX + s * 215, 515, 92, '#fbbf24', 0.78); ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(CX + s * 215, 515, 68, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    case 'wolverine': {
      drawEnvBackdrop(ctx, '#0f172a', '#422006', '#020617', '#facc15', 'LAB');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#facc15', suitMid: '#ca8a04', suitDark: '#1e3a8a', rimLeft: '#38bdf8', rimRight: '#fef08a', shoulderW: 268 });
      drawSculptedHead(ctx, CX, 315, { top: '#f1c29b', mid: '#c68a5e', dark: '#7c4a2d', rimLeft: '#38bdf8', rimRight: '#facc15', jawWidth: 102, height: 134 });
      ctx.fillStyle = '#020617';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(CX + s * 42, 265); ctx.lineTo(CX + s * 168, 128); ctx.lineTo(CX + s * 140, 325); ctx.lineTo(CX + s * 56, 338); ctx.closePath(); ctx.fill(); }
      drawFierceEyes(ctx, CX, 294, '#ffffff', 42, 0.85, 28);
      for (const off of [-48, 0, 48]) { ctx.save(); ctx.translate(CX + 150 + off * 0.72, 520 + off * 0.45); ctx.rotate(-0.48); ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.moveTo(-10, 195); ctx.lineTo(0, -210); ctx.lineTo(10, 195); ctx.closePath(); ctx.fill(); ctx.restore(); }
      return true;
    }
    case 'magneto': {
      drawEnvBackdrop(ctx, '#1e1b4b', '#881337', '#020617', '#e879f9', 'LAB');
      drawCape(ctx, CX, 360, '#9f1239', '#4c0519');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#e11d48', suitMid: '#881337', suitDark: '#1e1b4b', rimLeft: '#e879f9', rimRight: '#94a3b8', shoulderW: 255 });
      drawSculptedHead(ctx, CX, 315, { top: '#fde6d6', mid: '#d4956e', dark: '#7c4a2d', rimLeft: '#e879f9', rimRight: '#38bdf8', jawWidth: 92, height: 132 });
      ctx.fillStyle = '#be123c'; ctx.beginPath(); ctx.arc(CX, 275, 114, Math.PI, Math.PI * 2); ctx.fill();
      drawFierceEyes(ctx, CX, 300, '#e879f9', 38, 0.85, 42);
      return true;
    }
    case 'storm': {
      drawEnvBackdrop(ctx, '#0f172a', '#1e3a8a', '#020617', '#bae6fd', 'STORM');
      drawCape(ctx, CX, 370, '#e2e8f0', '#334155');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#475569', suitMid: '#0f172a', suitDark: '#020617', rimLeft: '#e0f2fe', rimRight: '#38bdf8', shoulderW: 235, neckColor: '#6b4226' });
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(CX, 295, 148, 175, 0, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 315, { top: '#8d5524', mid: '#5c3317', dark: '#2b160a', rimLeft: '#e0f2fe', rimRight: '#38bdf8', jawWidth: 84, height: 124 });
      drawFierceEyes(ctx, CX, 300, '#e0f2fe', 34, 0.92, 62);
      drawLightningBolt(ctx, CX - 190, 560, CX - 240, 250, '#ffffff', '#38bdf8', 5);
      drawLightningBolt(ctx, CX + 190, 560, CX + 240, 250, '#ffffff', '#38bdf8', 5);
      return true;
    }
    case 'deadpool': {
      drawEnvBackdrop(ctx, '#18181b', '#7f1d1d', '#020617', '#ef4444', 'CITY');
      for (const s of [-1, 1]) { ctx.save(); ctx.translate(CX, 390); ctx.rotate(s * 0.65); ctx.fillStyle = '#cbd5e1'; ctx.fillRect(-10, -295, 20, 420); ctx.fillStyle = '#0f172a'; ctx.fillRect(-14, -335, 28, 70); ctx.restore(); }
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#dc2626', suitMid: '#991b1b', suitDark: '#09090b', rimLeft: '#ef4444', rimRight: '#e2e8f0', shoulderW: 250 });
      drawSculptedHead(ctx, CX, 315, { top: '#ef4444', mid: '#b91c1c', dark: '#450a0a', rimLeft: '#f8fafc', rimRight: '#f87171', jawWidth: 94, height: 136 });
      ctx.fillStyle = '#09090b'; ctx.beginPath(); ctx.ellipse(CX - 42, 300, 38, 48, -0.18, 0, Math.PI * 2); ctx.ellipse(CX + 42, 300, 38, 48, 0.18, 0, Math.PI * 2); ctx.fill();
      drawFierceEyes(ctx, CX, 298, '#ffffff', 42, 0.85, 22);
      return true;
    }
    case 'black_panther': {
      drawEnvBackdrop(ctx, '#0f172a', '#2e1065', '#020617', '#a855f7', 'WAKANDA');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#334155', suitMid: '#0f172a', suitDark: '#020617', rimLeft: '#a855f7', rimRight: '#38bdf8', shoulderW: 258 });
      for (const s of [-1, 1]) { ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(CX + s * 46, 200); ctx.lineTo(CX + s * 102, 140); ctx.lineTo(CX + s * 98, 250); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      drawSculptedHead(ctx, CX, 315, { top: '#475569', mid: '#0f172a', dark: '#020617', rimLeft: '#a855f7', rimRight: '#38bdf8', jawWidth: 94, height: 136 });
      drawFierceEyes(ctx, CX, 298, '#e9d5ff', 40, 0.85, 36);
      return true;
    }
    case 'venom': {
      drawEnvBackdrop(ctx, '#020617', '#083344', '#020617', '#22d3ee', 'CITY');
      drawVolumetricBust(ctx, CX, 385, { suitTop: '#334155', suitMid: '#09090b', suitDark: '#000000', rimLeft: '#22d3ee', rimRight: '#f8fafc', shoulderW: 295 });
      drawSculptedHead(ctx, CX, 310, { top: '#475569', mid: '#09090b', dark: '#000000', rimLeft: '#22d3ee', rimRight: '#e2e8f0', jawWidth: 112, height: 142 });
      ctx.fillStyle = '#ffffff';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(CX + s * 14, 286); ctx.quadraticCurveTo(CX + s * 46, 205, CX + s * 102, 232); ctx.quadraticCurveTo(CX + s * 84, 305, CX + s * 14, 286); ctx.fill(); }
      ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.ellipse(CX, 378, 86, 48, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; for (let i = -4; i <= 4; i++) ctx.fillRect(CX + i * 18 - 4, 344, 8, 22);
      return true;
    }
    case 'thanos': {
      drawEnvBackdrop(ctx, '#09090b', '#3b0764', '#020617', '#fbbf24', 'COSMOS');
      drawVolumetricBust(ctx, CX, 380, { suitTop: '#f59e0b', suitMid: '#92400e', suitDark: '#1e1b4b', rimLeft: '#a855f7', rimRight: '#fde047', shoulderW: 300, neckColor: '#7e22ce' });
      drawSculptedHead(ctx, CX, 315, { top: '#c084fc', mid: '#7e22ce', dark: '#3b0764', rimLeft: '#fbbf24', rimRight: '#ec4899', jawWidth: 112, height: 142 });
      ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(CX, 255, 112, Math.PI, Math.PI * 2); ctx.fill();
      drawFierceEyes(ctx, CX, 294, '#38bdf8', 42, 0.85, 44);
      ['#a855f7', '#38bdf8', '#ef4444', '#f97316', '#22c55e', '#facc15'].forEach((gc, idx) => {
        const a = Math.PI * 0.9 + (idx / 5) * Math.PI * 1.2;
        glow(ctx, CX + Math.cos(a) * 245, 395 + Math.sin(a) * 145, 46, gc, 0.95);
      });
      return true;
    }
    case 'doctor_doom': {
      drawEnvBackdrop(ctx, '#022c22', '#064e3b', '#020617', '#10b981', 'MYSTIC');
      drawCape(ctx, CX, 355, '#10b981', '#022c22');
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#cbd5e1', suitMid: '#64748b', suitDark: '#1e293b', rimLeft: '#4ade80', rimRight: '#34d399', shoulderW: 268 });
      drawSculptedHead(ctx, CX, 315, { top: '#f8fafc', mid: '#94a3b8', dark: '#334155', rimLeft: '#4ade80', rimRight: '#4ade80', jawWidth: 96, height: 136 });
      drawFierceEyes(ctx, CX, 294, '#4ade80', 38, 0.88, 52);
      return true;
    }
    case 'loki': {
      drawEnvBackdrop(ctx, '#022c22', '#14532d', '#020617', '#facc15', 'MYSTIC');
      drawCape(ctx, CX, 370, '#16a34a', '#052e16');
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#166534', suitMid: '#052e16', suitDark: '#020617', rimLeft: '#fde047', rimRight: '#4ade80', shoulderW: 235, neckColor: '#e2b091' });
      ctx.fillStyle = '#09090b'; ctx.beginPath(); ctx.ellipse(CX, 325, 118, 155, 0, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 320, { top: '#fde6d6', mid: '#e2b091', dark: '#8c5a3d', rimLeft: '#4ade80', rimRight: '#fbbf24', jawWidth: 80, height: 126 });
      ctx.fillStyle = '#fde047';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(CX + s * 28, 250); ctx.bezierCurveTo(CX + s * 165, 195, CX + s * 210, 120, CX + s * 128, 62); ctx.bezierCurveTo(CX + s * 142, 130, CX + s * 105, 185, CX + s * 12, 224); ctx.closePath(); ctx.fill(); }
      drawFierceEyes(ctx, CX, 300, '#4ade80', 32, 0.82, 42);
      return true;
    }
    default:
      return false;
  }
}
