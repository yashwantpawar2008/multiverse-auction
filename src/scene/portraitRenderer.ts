import { drawCape, drawEnvBackdrop, drawFierceEyes, drawLightningBolt, drawSculptedHead, drawVolumetricBust, glow, PH, PW } from './portraitHelpers';
import { paintPortraitA } from './heroPortraitsA';
import { paintPortraitB } from './heroPortraitsB';

const cache = new Map<string, string>();
const CX = PW / 2;

function paintExtraHeroOrVillain(ctx: CanvasRenderingContext2D, id: string, accent: string, secondary: string): boolean {
  // Custom sculpted realistic 3D-shaded portraits for every Secret Wars, Time Runs Out & Budget hero + all 23 Villains!
  switch (id) {
    // --- EXTRA HEROES ---
    case 'mantis':
      drawEnvBackdrop(ctx, '#052e16', '#166534', '#020617', '#4ade80', 'COSMOS');
      drawVolumetricBust(ctx, CX, 405, { suitTop: '#22c55e', suitMid: '#14532d', suitDark: '#052e16', rimLeft: '#86efac', rimRight: '#fde047', shoulderW: 220, neckColor: '#f3d0b8' });
      ctx.fillStyle = '#09090b';
      ctx.beginPath(); ctx.ellipse(CX, 320, 128, 162, 0, 0, Math.PI * 2); ctx.fill();
      // Iconic glowing empath antennae!
      for (const s of [-1, 1]) {
        ctx.strokeStyle = '#86efac'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(CX + s * 32, 225); ctx.quadraticCurveTo(CX + s * 78, 130, CX + s * 54, 88); ctx.stroke();
        glow(ctx, CX + s * 54, 88, 28, '#4ade80', 0.9);
      }
      drawSculptedHead(ctx, CX, 322, { top: '#fde6d6', mid: '#e2b091', dark: '#8c5a3d', rimLeft: '#86efac', rimRight: '#4ade80', jawWidth: 80, height: 120 });
      drawFierceEyes(ctx, CX, 308, '#4ade80', 34, 0.95, 24);
      return true;

    case 'kate_bishop':
    case 'hawkeye':
      drawEnvBackdrop(ctx, '#1e1b4b', '#4c1d95', '#020617', '#a855f7', 'CITY');
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#9333ea', suitMid: '#3b0764', suitDark: '#0f172a', rimLeft: '#c084fc', rimRight: '#38bdf8', shoulderW: 235, neckColor: '#e2b091' });
      // Quiver & glowing trick arrows behind shoulder
      ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 7;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(CX + 135 + i * 16, 460); ctx.lineTo(CX + 215 + i * 18, 200); ctx.stroke();
        glow(ctx, CX + 215 + i * 18, 200, 26, '#a855f7', 0.8);
      }
      ctx.fillStyle = id === 'kate_bishop' ? '#18181b' : '#78350f';
      ctx.beginPath(); ctx.ellipse(CX, 295, 118, id === 'kate_bishop' ? 158 : 112, 0, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 318, { top: '#fde6d6', mid: '#d4956e', dark: '#7c4a2d', rimLeft: '#c084fc', rimRight: '#38bdf8', jawWidth: id === 'kate_bishop' ? 80 : 90, height: 126 });
      if (id === 'hawkeye') {
        // Purple comic visor sunglasses
        ctx.fillStyle = '#6d28d9'; ctx.fillRect(CX - 76, 286, 152, 28);
      } else {
        drawFierceEyes(ctx, CX, 302, '#d8b4fe', 32, 0.72, 20);
      }
      return true;

    case 'nebula':
      drawEnvBackdrop(ctx, '#020617', '#1e3a8a', '#020617', '#38bdf8', 'COSMOS');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#334155', suitMid: '#0f172a', suitDark: '#020617', rimLeft: '#38bdf8', rimRight: '#a855f7', shoulderW: 230, neckColor: '#38bdf8' });
      drawSculptedHead(ctx, CX, 316, { top: '#60a5fa', mid: '#2563eb', dark: '#1e3a8a', rimLeft: '#38bdf8', rimRight: '#c084fc', jawWidth: 84, height: 126 });
      // Metallic cybernetic face plate half!
      ctx.fillStyle = '#64748b';
      ctx.beginPath(); ctx.moveTo(CX - 8, 192); ctx.lineTo(CX + 90, 240); ctx.lineTo(CX + 78, 365); ctx.lineTo(CX - 10, 345); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4; ctx.stroke();
      drawFierceEyes(ctx, CX, 298, '#38bdf8', 34, 0.8, 34);
      return true;

    case 'drax':
      drawEnvBackdrop(ctx, '#052e16', '#450a0a', '#020617', '#ef4444', 'COSMOS');
      drawVolumetricBust(ctx, CX, 380, { suitTop: '#4ade80', suitMid: '#15803d', suitDark: '#052e16', rimLeft: '#ef4444', rimRight: '#86efac', shoulderW: 295, neckColor: '#166534' });
      drawSculptedHead(ctx, CX, 310, { top: '#4ade80', mid: '#15803d', dark: '#052e16', rimLeft: '#ef4444', rimRight: '#4ade80', jawWidth: 108, height: 134 });
      // Iconic crimson Drax warrior tattoos!
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(CX - 65, 220); ctx.lineTo(CX - 25, 310); ctx.lineTo(CX - 85, 580);
      ctx.moveTo(CX + 65, 220); ctx.lineTo(CX + 25, 310); ctx.lineTo(CX + 85, 580);
      ctx.stroke();
      drawFierceEyes(ctx, CX, 295, '#fef08a', 40, 0.78, 22);
      return true;

    case 'moon_knight':
      drawEnvBackdrop(ctx, '#020617', '#1e293b', '#020617', '#f8fafc', 'MYSTIC');
      drawCape(ctx, CX, 355, '#f8fafc', '#94a3b8');
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.ellipse(CX, 312, 134, 168, 0, 0, Math.PI * 2); ctx.fill();
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#f8fafc', suitMid: '#cbd5e1', suitDark: '#334155', rimLeft: '#38bdf8', rimRight: '#f8fafc', shoulderW: 245 });
      // Dark shadowy inside hood + glowing crescent moon crest!
      ctx.fillStyle = '#090d16';
      ctx.beginPath(); ctx.ellipse(CX, 318, 86, 114, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(CX, 225, 22, 0.4, Math.PI * 1.85); ctx.fill();
      ctx.fillStyle = '#090d16';
      ctx.beginPath(); ctx.arc(CX + 7, 222, 18, 0, Math.PI * 2); ctx.fill();
      drawFierceEyes(ctx, CX, 304, '#e0f2fe', 36, 0.85, 54);
      // Giant white crescent chest emblem
      glow(ctx, CX, 565, 92, '#e2e8f0', 0.45);
      return true;

    case 'daredevil':
      drawEnvBackdrop(ctx, '#450a0a', '#7f1d1d', '#020617', '#ef4444', 'CITY');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#ef4444', suitMid: '#991b1b', suitDark: '#450a0a', rimLeft: '#f87171', rimRight: '#38bdf8', shoulderW: 245 });
      drawSculptedHead(ctx, CX, 315, { top: '#dc2626', mid: '#991b1b', dark: '#450a0a', rimLeft: '#f87171', rimRight: '#38bdf8', jawWidth: 92, height: 134 });
      // Little devil horns!
      ctx.fillStyle = '#ef4444';
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(CX + s * 42, 200); ctx.lineTo(CX + s * 64, 152); ctx.lineTo(CX + s * 68, 212); ctx.closePath(); ctx.fill();
      }
      // Visible determined jaw
      ctx.fillStyle = '#e2b091';
      ctx.beginPath(); ctx.ellipse(CX, 392, 62, 48, 0, 0, Math.PI); ctx.fill();
      drawFierceEyes(ctx, CX, 296, '#ef4444', 36, 0.78, 30);
      return true;

    case 'x23':
      drawEnvBackdrop(ctx, '#0f172a', '#422006', '#020617', '#facc15', 'LAB');
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#facc15', suitMid: '#1e293b', suitDark: '#020617', rimLeft: '#38bdf8', rimRight: '#facc15', shoulderW: 230, neckColor: '#e2b091' });
      ctx.fillStyle = '#09090b'; ctx.beginPath(); ctx.ellipse(CX, 315, 130, 170, 0, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 320, { top: '#fde6d6', mid: '#d4956e', dark: '#7c4a2d', rimLeft: '#facc15', rimRight: '#38bdf8', jawWidth: 80, height: 122 });
      drawFierceEyes(ctx, CX, 302, '#fef08a', 32, 0.78, 24);
      // Twin gleaming adamantium claws!
      for (const s of [-1, 1]) {
        for (const off of [-18, 18]) {
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath(); ctx.moveTo(CX + s * 175 + off, 700); ctx.lineTo(CX + s * 195 + off, 380); ctx.lineTo(CX + s * 184 + off, 700); ctx.closePath(); ctx.fill();
        }
      }
      return true;

    case 'gamora':
      drawEnvBackdrop(ctx, '#022c22', '#065f46', '#020617', '#10b981', 'COSMOS');
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#334155', suitMid: '#0f172a', suitDark: '#020617', rimLeft: '#10b981', rimRight: '#f43f5e', shoulderW: 230, neckColor: '#22c55e' });
      ctx.fillStyle = '#4c0519'; ctx.beginPath(); ctx.ellipse(CX, 318, 132, 168, 0, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 318, { top: '#4ade80', mid: '#16a34a', dark: '#052e16', rimLeft: '#f43f5e', rimRight: '#4ade80', jawWidth: 80, height: 122 });
      drawFierceEyes(ctx, CX, 302, '#fef08a', 32, 0.76, 22);
      // Godslayer silver sword behind shoulder
      ctx.save(); ctx.translate(CX + 145, 420); ctx.rotate(0.42);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-10, -240, 20, 420); ctx.restore();
      return true;

    case 'shang_chi':
      drawEnvBackdrop(ctx, '#450a0a', '#7c2d12', '#020617', '#f59e0b', 'MYSTIC');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#dc2626', suitMid: '#7f1d1d', suitDark: '#09090b', rimLeft: '#fbbf24', rimRight: '#38bdf8', shoulderW: 245, neckColor: '#d4956e' });
      drawSculptedHead(ctx, CX, 315, { top: '#f3d0b8', mid: '#c68a5e', dark: '#6e4226', rimLeft: '#fbbf24', rimRight: '#38bdf8', jawWidth: 88, height: 130 });
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.moveTo(CX - 90, 275); ctx.quadraticCurveTo(CX, 150, CX + 90, 275); ctx.closePath(); ctx.fill();
      drawFierceEyes(ctx, CX, 298, '#fbbf24', 34, 0.72, 24);
      // Orbiting glowing Golden Ten Rings!
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 10;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const rx = CX + Math.cos(a) * 195;
        const ry = 495 + Math.sin(a) * 85;
        glow(ctx, rx, ry, 42, '#f59e0b', 0.8);
        ctx.beginPath(); ctx.arc(rx, ry, 28, 0, Math.PI * 2); ctx.stroke();
      }
      return true;

    case 'ms_marvel':
      drawEnvBackdrop(ctx, '#1e1b4b', '#701a75', '#020617', '#38bdf8', 'CITY');
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#2563eb', suitMid: '#b91c1c', suitDark: '#0f172a', rimLeft: '#e879f9', rimRight: '#38bdf8', shoulderW: 225, neckColor: '#c68a5e' });
      // Golden lightning bolt emblem!
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.moveTo(CX + 22, 495); ctx.lineTo(CX - 28, 565); ctx.lineTo(CX + 6, 565); ctx.lineTo(CX - 18, 635); ctx.lineTo(CX + 38, 550); ctx.lineTo(CX + 4, 550); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1c1917'; ctx.beginPath(); ctx.ellipse(CX, 312, 128, 162, 0, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 318, { top: '#e2b091', mid: '#b07b54', dark: '#5e3c23', rimLeft: '#e879f9', rimRight: '#38bdf8', jawWidth: 80, height: 120 });
      ctx.fillStyle = '#1d4ed8'; ctx.fillRect(CX - 82, 275, 164, 42);
      drawFierceEyes(ctx, CX, 298, '#ffffff', 32, 0.78, 22);
      // Glowing purple-cyan hard-light crystal fist!
      glow(ctx, 145, 575, 108, '#e879f9', 0.85, '#38bdf8');
      return true;

    case 'sue_storm':
      drawEnvBackdrop(ctx, '#0c4a6e', '#0369a1', '#020617', '#bae6fd', 'COSMOS');
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#38bdf8', suitMid: '#0284c7', suitDark: '#0f172a', rimLeft: '#e0f2fe', rimRight: '#38bdf8', shoulderW: 230, neckColor: '#fde6d6' });
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.ellipse(CX, 312, 134, 166, 0, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 318, { top: '#fde6d6', mid: '#e2b091', dark: '#8c5a3d', rimLeft: '#e0f2fe', rimRight: '#38bdf8', jawWidth: 80, height: 122 });
      drawFierceEyes(ctx, CX, 300, '#bae6fd', 32, 0.8, 34);
      // Translucent spherical force field dome!
      ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 8; ctx.globalAlpha = 0.78;
      ctx.beginPath(); ctx.arc(CX, 405, 290, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
      glow(ctx, CX, 405, 310, '#38bdf8', 0.25);
      return true;

    case 'mr_fantastic':
      drawEnvBackdrop(ctx, '#082f49', '#1e3a8a', '#020617', '#38bdf8', 'LAB');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#3b82f6', suitMid: '#1e3a8a', suitDark: '#0f172a', rimLeft: '#bae6fd', rimRight: '#38bdf8', shoulderW: 250, neckColor: '#e2b091' });
      // White '4' crest!
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(CX, 575, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e3a8a'; ctx.font = '900 58px "Bangers",sans-serif'; ctx.textAlign = 'center'; ctx.fillText('4', CX, 595);
      drawSculptedHead(ctx, CX, 315, { top: '#fde6d6', mid: '#d4956e', dark: '#7c4a2d', rimLeft: '#38bdf8', rimRight: '#e0f2fe', jawWidth: 88, height: 132 });
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.moveTo(CX - 90, 275); ctx.quadraticCurveTo(CX, 150, CX + 90, 275); ctx.closePath(); ctx.fill();
      // Iconic white silver temples!
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(CX - 92, 245, 22, 48); ctx.fillRect(CX + 70, 245, 22, 48);
      drawFierceEyes(ctx, CX, 298, '#bae6fd', 34, 0.72, 24);
      return true;

    case 'adam_warlock':
      drawEnvBackdrop(ctx, '#451a03', '#7f1d1d', '#020617', '#facc15', 'COSMOS');
      drawCape(ctx, CX, 360, '#e11d48', '#4c0519');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#fbbf24', suitMid: '#b45309', suitDark: '#451a03', rimLeft: '#fde047', rimRight: '#f43f5e', shoulderW: 255, neckColor: '#fbbf24' });
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.ellipse(CX, 312, 134, 165, 0, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 315, { top: '#fef08a', mid: '#eab308', dark: '#a16207', rimLeft: '#fde047', rimRight: '#f43f5e', jawWidth: 88, height: 130 });
      // Glowing Soul Gem embedded on forehead!
      glow(ctx, CX, 232, 54, '#f97316', 0.95, '#ffffff');
      drawFierceEyes(ctx, CX, 298, '#fef08a', 36, 0.85, 42);
      return true;

    case 'ancient_one':
      drawEnvBackdrop(ctx, '#042f2e', '#78350f', '#020617', '#fbbf24', 'MYSTIC');
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#fbbf24', suitMid: '#d97706', suitDark: '#451a03', rimLeft: '#fef08a', rimRight: '#2dd4bf', shoulderW: 240, neckColor: '#f3d0b8' });
      drawSculptedHead(ctx, CX, 315, { top: '#fde6d6', mid: '#d4956e', dark: '#7c4a2d', rimLeft: '#fde047', rimRight: '#2dd4bf', jawWidth: 84, height: 124 });
      drawFierceEyes(ctx, CX, 298, '#fef08a', 34, 0.78, 30);
      // Mirror dimension geometric fan blades!
      for (const s of [-1, 1]) {
        glow(ctx, CX + s * 205, 470, 88, '#fbbf24', 0.75);
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(CX + s * 205, 470, 62, 0, Math.PI * 2); ctx.stroke();
      }
      return true;

    case 'sentry':
      drawEnvBackdrop(ctx, '#1e3a8a', '#78350f', '#020617', '#fde047', 'COSMOS');
      glow(ctx, CX, 290, 260, '#facc15', 0.75, '#ffffff');
      drawCape(ctx, CX, 360, '#1e3a8a', '#0f172a');
      drawVolumetricBust(ctx, CX, 385, { suitTop: '#fde047', suitMid: '#eab308', suitDark: '#854d0e', rimLeft: '#fef08a', rimRight: '#38bdf8', shoulderW: 270, neckColor: '#e2b091' });
      // Giant 'S' belt buckle sheen
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(CX, 590, 44, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047'; ctx.font = '900 58px "Bangers",sans-serif'; ctx.textAlign = 'center'; ctx.fillText('S', CX, 608);
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.ellipse(CX, 305, 134, 158, 0, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 315, { top: '#fde6d6', mid: '#d4956e', dark: '#7c4a2d', rimLeft: '#fef08a', rimRight: '#ffffff', jawWidth: 92, height: 132 });
      drawFierceEyes(ctx, CX, 296, '#fef08a', 36, 0.92, 58);
      return true;

    case 'hyperion':
      drawEnvBackdrop(ctx, '#450a0a', '#7c2d12', '#020617', '#f97316', 'COSMOS');
      drawCape(ctx, CX, 360, '#facc15', '#92400e');
      drawVolumetricBust(ctx, CX, 385, { suitTop: '#18181b', suitMid: '#09090b', suitDark: '#000000', rimLeft: '#facc15', rimRight: '#f97316', shoulderW: 275, neckColor: '#d4956e' });
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(CX, 565, 58, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 312, { top: '#fde6d6', mid: '#d4956e', dark: '#7c4a2d', rimLeft: '#f97316', rimRight: '#fde047', jawWidth: 96, height: 134 });
      ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.moveTo(CX - 94, 270); ctx.quadraticCurveTo(CX, 150, CX + 94, 270); ctx.closePath(); ctx.fill();
      // Atomic vision beams blasting from both eyes!
      drawFierceEyes(ctx, CX, 294, '#f97316', 38, 1.05, 84);
      drawLightningBolt(ctx, CX - 38, 294, 0, 520, '#fef08a', '#f97316', 8);
      drawLightningBolt(ctx, CX + 38, 294, PW, 520, '#fef08a', '#f97316', 8);
      return true;

    case 'rune_king_thor':
      drawEnvBackdrop(ctx, '#082f49', '#312e81', '#020617', '#fde047', 'STORM');
      glow(ctx, CX, 280, 265, '#38bdf8', 0.65, '#fef08a');
      drawCape(ctx, CX, 360, '#b91c1c', '#1e1b4b');
      drawVolumetricBust(ctx, CX, 385, { suitTop: '#cbd5e1', suitMid: '#1e3a8a', suitDark: '#020617', rimLeft: '#fde047', rimRight: '#38bdf8', shoulderW: 278, neckColor: '#e2b091' });
      // Floating glowing Elder Futhark rune ring!
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(CX, 340, 265, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
      ['ᚠ','ᚢ','ᚦ','ᚨ','ᚱ','ᚲ','ᚷ','ᚹ','ᚺ','ᚾ','ᛁ','ᛃ'].forEach((r, i) => {
        const a = (i / 12) * Math.PI * 2;
        ctx.fillText(r, CX + Math.cos(a) * 265, 352 + Math.sin(a) * 265);
      });
      drawSculptedHead(ctx, CX, 315, { top: '#fde0c4', mid: '#d4956e', dark: '#7c4a2d', rimLeft: '#fde047', rimRight: '#38bdf8', jawWidth: 96, height: 134 });
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.ellipse(CX, 280, 125, 130, 0, Math.PI, Math.PI * 2); ctx.fill();
      drawFierceEyes(ctx, CX, 296, '#e0f2fe', 38, 1.0, 72);
      return true;

    case 'black_swan':
      drawEnvBackdrop(ctx, '#09090b', '#4a044e', '#020617', '#e879f9', 'COSMOS');
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#1e1b4b', suitMid: '#020617', suitDark: '#000000', rimLeft: '#e879f9', rimRight: '#38bdf8', shoulderW: 230, neckColor: '#f8fafc' });
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.ellipse(CX, 312, 136, 168, 0, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 318, { top: '#ffffff', mid: '#e2e8f0', dark: '#64748b', rimLeft: '#e879f9', rimRight: '#f43f5e', jawWidth: 80, height: 122 });
      drawFierceEyes(ctx, CX, 300, '#e879f9', 32, 0.9, 52);
      // Colliding blue/red Incursion Earths!
      glow(ctx, 135, 220, 75, '#38bdf8', 0.85, '#e0f2fe');
      glow(ctx, PW - 135, 220, 75, '#ef4444', 0.85, '#fef08a');
      return true;

    case 'franklin_richards':
      drawEnvBackdrop(ctx, '#0c4a6e', '#1e1b4b', '#020617', '#38bdf8', 'COSMOS');
      glow(ctx, CX, 310, 260, '#38bdf8', 0.72, '#fde047');
      // Orbiting miniature glowing pocket universes!
      for (const [ux, uy, uc] of [[155, 260, '#fde047'], [615, 280, '#e879f9'], [175, 550, '#38bdf8'], [595, 540, '#4ade80']] as [number, number, string][]) {
        glow(ctx, ux, uy, 68, uc, 0.9, '#ffffff');
      }
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#38bdf8', suitMid: '#0f172a', suitDark: '#020617', rimLeft: '#fde047', rimRight: '#38bdf8', shoulderW: 238, neckColor: '#fde6d6' });
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(CX, 575, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8'; ctx.font = '900 58px "Bangers",sans-serif'; ctx.textAlign = 'center'; ctx.fillText('4', CX, 595);
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.ellipse(CX, 285, 118, 128, 0, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 318, { top: '#fde6d6', mid: '#e2b091', dark: '#8c5a3d', rimLeft: '#38bdf8', rimRight: '#fde047', jawWidth: 84, height: 124 });
      drawFierceEyes(ctx, CX, 300, '#e0f2fe', 34, 0.98, 66);
      return true;

    case 'molecule_man':
      drawEnvBackdrop(ctx, '#022c22', '#083344', '#020617', '#10b981', 'COSMOS');
      glow(ctx, CX, 380, 275, '#10b981', 0.65, '#38bdf8');
      // Orbiting atomic energy shells!
      for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.translate(CX, 380); ctx.rotate((i * Math.PI) / 3);
        ctx.strokeStyle = i === 1 ? '#38bdf8' : '#4ade80'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(0, 0, 275, 92, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#10b981', suitMid: '#065f46', suitDark: '#022c22', rimLeft: '#4ade80', rimRight: '#38bdf8', shoulderW: 245, neckColor: '#e2b091' });
      drawSculptedHead(ctx, CX, 315, { top: '#fde6d6', mid: '#d4956e', dark: '#7c4a2d', rimLeft: '#4ade80', rimRight: '#38bdf8', jawWidth: 88, height: 130 });
      // Lightning-bolt Molecule Man forehead scars!
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(CX - 34, 215); ctx.lineTo(CX - 18, 255); ctx.moveTo(CX + 34, 215); ctx.lineTo(CX + 18, 255); ctx.stroke();
      drawFierceEyes(ctx, CX, 298, '#4ade80', 34, 0.92, 58);
      return true;

    case 'living_tribunal':
      drawEnvBackdrop(ctx, '#1e1b4b', '#78350f', '#020617', '#fbbf24', 'COSMOS');
      glow(ctx, CX, 315, 290, '#fbbf24', 0.85, '#e879f9');
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#fef08a', suitMid: '#d97706', suitDark: '#451a03', rimLeft: '#fde047', rimRight: '#e879f9', shoulderW: 270, neckColor: '#fbbf24' });
      // Iconic THREE floating golden cosmic tribunal faces!
      for (const s of [-1, 1]) {
        drawSculptedHead(ctx, CX + s * 112, 315, { top: '#fef08a', mid: '#d97706', dark: '#78350f', jawWidth: 52, height: 92 });
      }
      drawSculptedHead(ctx, CX, 310, { top: '#ffffff', mid: '#facc15', dark: '#92400e', rimLeft: '#fde047', rimRight: '#e879f9', jawWidth: 84, height: 134 });
      drawFierceEyes(ctx, CX, 294, '#ffffff', 32, 0.95, 58);
      return true;

    // --- VILLAINS ---
    case 'god_doom':
      drawEnvBackdrop(ctx, '#0f172a', '#065f46', '#020617', '#f8fafc', 'MYSTIC');
      glow(ctx, CX, 310, 295, '#fef08a', 0.72, '#ffffff');
      // Pure ivory white & gold GOD EMPEROR DOOM cloak & hood!
      drawCape(ctx, CX, 355, '#f8fafc', '#94a3b8');
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(CX, 305, 152, 182, 0, 0, Math.PI * 2); ctx.fill();
      drawVolumetricBust(ctx, CX, 395, { suitTop: '#f8fafc', suitMid: '#cbd5e1', suitDark: '#475569', rimLeft: '#fbbf24', rimRight: '#10b981', shoulderW: 275 });
      for (const s of [-1, 1]) {
        ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(CX + s * 108, 495, 28, 0, Math.PI * 2); ctx.fill();
      }
      drawSculptedHead(ctx, CX, 315, { top: '#ffffff', mid: '#cbd5e1', dark: '#334155', rimLeft: '#fbbf24', rimRight: '#4ade80', jawWidth: 98, height: 138 });
      ctx.fillStyle = '#0f172a'; ctx.fillRect(CX - 54, 366, 108, 44);
      ctx.fillStyle = '#e2e8f0'; for (let i = 0; i < 6; i++) ctx.fillRect(CX - 46 + i * 16, 371, 9, 34);
      drawFierceEyes(ctx, CX, 292, '#ffffff', 38, 1.0, 66);
      return true;

    case 'beyonder':
      drawEnvBackdrop(ctx, '#0f172a', '#1e1b4b', '#020617', '#fde047', 'COSMOS');
      glow(ctx, CX, 320, 310, '#fde047', 0.85, '#ffffff');
      drawVolumetricBust(ctx, CX, 388, { suitTop: '#f8fafc', suitMid: '#cbd5e1', suitDark: '#1e293b', rimLeft: '#38bdf8', rimRight: '#fde047', shoulderW: 270, neckColor: '#f8fafc' });
      drawSculptedHead(ctx, CX, 310, { top: '#ffffff', mid: '#e0f2fe', dark: '#64748b', rimLeft: '#fde047', rimRight: '#38bdf8', jawWidth: 96, height: 134 });
      ctx.fillStyle = '#020617'; ctx.fillRect(CX - 64, 282, 128, 28);
      drawFierceEyes(ctx, CX, 296, '#fde047', 34, 0.92, 62);
      return true;

    case 'knull':
      drawEnvBackdrop(ctx, '#09090b', '#450a0a', '#020617', '#ef4444', 'FIRE');
      drawVolumetricBust(ctx, CX, 385, { suitTop: '#27272a', suitMid: '#09090b', suitDark: '#000000', rimLeft: '#ef4444', rimRight: '#f43f5e', shoulderW: 280 });
      // Crimson dragon chest spiral!
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(CX, 565, 42, 0, Math.PI * 1.75); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(CX, 305, 134, 165, 0, 0, Math.PI * 2); ctx.fill();
      drawSculptedHead(ctx, CX, 315, { top: '#e2e8f0', mid: '#94a3b8', dark: '#18181b', rimLeft: '#ef4444', rimRight: '#dc2626', jawWidth: 92, height: 134 });
      drawFierceEyes(ctx, CX, 294, '#ef4444', 36, 0.95, 62);
      // Giant red fanged grin
      ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.ellipse(CX, 378, 66, 26, 0, 0, Math.PI * 2); ctx.fill();
      return true;

    case 'the_maker':
      drawEnvBackdrop(ctx, '#020617', '#0c4a6e', '#020617', '#38bdf8', 'LAB');
      drawVolumetricBust(ctx, CX, 390, { suitTop: '#334155', suitMid: '#0f172a', suitDark: '#020617', rimLeft: '#38bdf8', rimRight: '#e0f2fe', shoulderW: 250 });
      // Sleek stretched metallic dome Maker helmet!
      const mk = ctx.createRadialGradient(CX - 25, 220, 14, CX, 290, 165);
      mk.addColorStop(0, '#f8fafc'); mk.addColorStop(0.55, '#64748b'); mk.addColorStop(1, '#0f172a');
      ctx.fillStyle = mk;
      ctx.beginPath(); ctx.ellipse(CX, 285, 108, 162, 0, 0, Math.PI * 2); ctx.fill();
      // Glowing cyan single-slit visor + visible menacing smile
      glow(ctx, CX, 312, 85, '#38bdf8', 0.85);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(CX - 76, 304, 152, 16);
      ctx.fillStyle = '#e2b091'; ctx.beginPath(); ctx.ellipse(CX, 396, 62, 42, 0, 0, Math.PI); ctx.fill();
      return true;

    case 'galactus':
      drawEnvBackdrop(ctx, '#1e1b4b', '#581c87', '#020617', '#d946ef', 'COSMOS');
      glow(ctx, CX, 315, 260, '#d946ef', 0.65, '#38bdf8');
      drawVolumetricBust(ctx, CX, 385, { suitTop: '#d946ef', suitMid: '#4c1d95', suitDark: '#1e1b4b', rimLeft: '#38bdf8', rimRight: '#f0abfc', shoulderW: 300 });
      drawSculptedHead(ctx, CX, 315, { top: '#e879f9', mid: '#9333ea', dark: '#3b0764', rimLeft: '#38bdf8', rimRight: '#f0abfc', jawWidth: 96, height: 132 });
      // Iconic giant twin tuning-fork Galactus helmet!
      ctx.fillStyle = '#c026d3'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(CX + s * 62, 230); ctx.lineTo(CX + s * 175, 115); ctx.lineTo(CX + s * 195, 290); ctx.lineTo(CX + s * 78, 325); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      drawFierceEyes(ctx, CX, 296, '#ffffff', 38, 0.92, 54);
      return true;

    case 'surtur':
      drawEnvBackdrop(ctx, '#450a0a', '#9a3412', '#020617', '#f97316', 'FIRE');
      glow(ctx, CX, 280, 290, '#f97316', 0.85, '#fde047');
      drawVolumetricBust(ctx, CX, 385, { suitTop: '#f97316', suitMid: '#7c2d12', suitDark: '#1c1917', rimLeft: '#fde047', rimRight: '#ef4444', shoulderW: 295 });
      // Giant curved demon crown horns
      ctx.fillStyle = '#451a03';
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(CX + s * 54, 240); ctx.lineTo(CX + s * 165, 95); ctx.lineTo(CX + s * 98, 280); ctx.closePath(); ctx.fill();
      }
      drawSculptedHead(ctx, CX, 315, { top: '#fb923c', mid: '#9a3412', dark: '#1c1917', rimLeft: '#fde047', rimRight: '#f97316', jawWidth: 102, height: 136 });
      drawFierceEyes(ctx, CX, 295, '#fef08a', 40, 1.0, 68);
      return true;

    case 'dormammu':
      drawEnvBackdrop(ctx, '#2e1065', '#701a75', '#020617', '#e879f9', 'MYSTIC');
      glow(ctx, CX, 290, 285, '#e879f9', 0.85, '#f97316');
      drawVolumetricBust(ctx, CX, 385, { suitTop: '#c026d3', suitMid: '#3b0764', suitDark: '#09090b', rimLeft: '#f97316', rimRight: '#e879f9', shoulderW: 285 });
      drawSculptedHead(ctx, CX, 310, { top: '#f0abfc', mid: '#a21caf', dark: '#3b0764', rimLeft: '#fb923c', rimRight: '#f43f5e', jawWidth: 104, height: 138 });
      drawFierceEyes(ctx, CX, 295, '#fef08a', 42, 1.0, 64);
      return true;

    default: {
      // High-detail sculpted armored villain/hero portrait keyed by each character's exact palette!
      drawEnvBackdrop(ctx, '#09090b', secondary, '#020617', accent, 'COSMOS');
      drawCape(ctx, CX, 360, accent, '#09090b');
      drawVolumetricBust(ctx, CX, 388, {
        suitTop: accent,
        suitMid: secondary,
        suitDark: '#020617',
        rimLeft: accent,
        rimRight: '#ffffff',
        shoulderW: 268
      });
      // Distinctive crown/helm geometry per villain
      ctx.fillStyle = accent;
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 4;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(CX + s * 46, 225);
        ctx.lineTo(CX + s * 112, 148);
        ctx.lineTo(CX + s * 98, 255);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      drawSculptedHead(ctx, CX, 315, {
        top: accent,
        mid: secondary,
        dark: '#09090b',
        rimLeft: accent,
        rimRight: '#ffffff',
        jawWidth: 96,
        height: 134
      });
      drawFierceEyes(ctx, CX, 296, '#ffffff', 38, 0.92, 54);
      return true;
    }
  }
}

export function getPortraitUrl(id: string, accent = '#38bdf8', secondary = '#0f172a', hasGeneratedArt = false): string {
  if (hasGeneratedArt) return `./cards/${id}.webp`;
  const existing = cache.get(id);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = PW;
  canvas.height = PH;
  const ctx = canvas.getContext('2d')!;

  const painted = paintPortraitA(ctx, id) || paintPortraitB(ctx, id) || paintExtraHeroOrVillain(ctx, id, accent, secondary);
  if (!painted) {
    paintExtraHeroOrVillain(ctx, id, accent, secondary);
  }

  // Subtle bottom fade vignette so card text & cost pills pop crisply
  const vig = ctx.createLinearGradient(0, 620, 0, PH);
  vig.addColorStop(0, 'rgba(2,6,23,0)');
  vig.addColorStop(1, 'rgba(2,6,23,0.92)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 620, PW, PH - 620);

  const url = canvas.toDataURL('image/webp', 0.82);
  cache.set(id, url);
  return url;
}
