import * as THREE from 'three';
import { CARD_MAP, FACTION_META, RARITY_META } from '../game/cards';
import type { HeroCard } from '../game/types';

const W = 768;
const H = 1024;

const frontTextureCache = new Map<string, THREE.CanvasTexture>();
const imageCache = new Map<string, HTMLImageElement>();
let backTextureCache: THREE.CanvasTexture | null = null;
let mysteryTextureCache: THREE.CanvasTexture | null = null;

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawHalftoneOverlay(ctx: CanvasRenderingContext2D, color: string, alpha: number, spacing = 18, maxR = 4.2) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  for (let y = 0; y < H; y += spacing) {
    const offset = ((y / spacing) % 2) * (spacing * 0.5);
    const edgeFactor = Math.min(1, Math.max(0.15, Math.abs(y / H - 0.42) * 1.9));
    for (let x = -spacing; x < W + spacing; x += spacing) {
      const dx = (x + offset - W / 2) / (W / 2);
      const r = Math.min(maxR, Math.max(0.8, (Math.abs(dx) * 0.5 + edgeFactor * 0.5) * maxR));
      ctx.beginPath();
      ctx.arc(x + offset, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawComicSpeedLines(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string, count = 44, alpha = 0.28) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (i % 3) * 0.03;
    const inner = 190 + (i % 5) * 28;
    const outer = 680;
    ctx.lineWidth = 2 + (i % 4) * 2.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHeroIllustration(ctx: CanvasRenderingContext2D, card: HeroCard) {
  const cx = W / 2;
  const cy = 415;

  // Dramatic atmospheric sky gradient
  const bg = ctx.createRadialGradient(cx, cy - 30, 30, cx, cy, 560);
  bg.addColorStop(0, card.accentHex);
  bg.addColorStop(0.55, '#0f172a');
  bg.addColorStop(1, '#030712');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  drawComicSpeedLines(ctx, cx, cy, card.secondaryHex, 52, 0.26);
  drawHalftoneOverlay(ctx, '#000000', 0.22, 16, 4.4);

  // Subtle geometric comic burst backdrop
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = card.secondaryHex;
  ctx.globalAlpha = 0.14;
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const r = i % 2 === 0 ? 290 : 185;
    const a = (i / 24) * Math.PI * 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Heavy comic ink stylized heroic emblem/bust per character
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const drawGlowCircle = (x: number, y: number, r: number, col: string, alpha = 0.85) => {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  switch (card.id) {
    case 'iron_man': {
      // Shoulder armor silhouette
      ctx.fillStyle = '#991b1b';
      ctx.strokeStyle = '#050505';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-250, 290);
      ctx.lineTo(-190, 90);
      ctx.lineTo(-90, 50);
      ctx.lineTo(90, 50);
      ctx.lineTo(190, 90);
      ctx.lineTo(250, 290);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Iconic gold faceplate helmet
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.moveTo(0, -210);
      ctx.lineTo(125, -135);
      ctx.lineTo(138, 15);
      ctx.lineTo(92, 130);
      ctx.lineTo(0, 170);
      ctx.lineTo(-92, 130);
      ctx.lineTo(-138, 15);
      ctx.lineTo(-125, -135);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gold mask plate
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-58, -170);
      ctx.lineTo(58, -170);
      ctx.lineTo(98, -70);
      ctx.lineTo(84, 58);
      ctx.lineTo(42, 130);
      ctx.lineTo(-42, 130);
      ctx.lineTo(-84, 58);
      ctx.lineTo(-98, -70);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing cyan eyes
      drawGlowCircle(-48, -22, 46, '#38bdf8');
      drawGlowCircle(48, -22, 46, '#38bdf8');
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 5;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 16, -18);
        ctx.lineTo(s * 76, -34);
        ctx.lineTo(s * 68, -6);
        ctx.lineTo(s * 18, -4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Jaw slit
      ctx.beginPath();
      ctx.moveTo(-42, 74);
      ctx.lineTo(42, 74);
      ctx.stroke();

      // Chest Arc Reactor triangle/circle
      drawGlowCircle(0, 195, 95, '#38bdf8');
      ctx.fillStyle = '#0f172a';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, 195, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(0, 195, 28, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'thor': {
      // Storm lightning arcs behind
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 8;
      for (const sx of [-220, 210]) {
        ctx.beginPath();
        ctx.moveTo(sx, -290);
        ctx.lineTo(sx * 0.65, -130);
        ctx.lineTo(sx * 0.85, -70);
        ctx.lineTo(sx * 0.35, 110);
        ctx.stroke();
      }
      // Flowing crimson cape
      ctx.fillStyle = '#b91c1c';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-260, 290);
      ctx.quadraticCurveTo(-220, -20, -100, -30);
      ctx.lineTo(100, -30);
      ctx.quadraticCurveTo(220, -20, 260, 290);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Mjolnir Hammer Silhouette raised center
      drawGlowCircle(0, -85, 150, '#38bdf8', 0.9);
      ctx.fillStyle = '#475569';
      ctx.fillRect(-16, 40, 32, 230);
      ctx.strokeRect(-16, 40, 32, 230);
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(-148, -165);
      ctx.lineTo(148, -165);
      ctx.lineTo(164, -105);
      ctx.lineTo(148, -20);
      ctx.lineTo(-148, -20);
      ctx.lineTo(-164, -105);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Facet lines
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-142, -96, 284, 72);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-75, -138);
      ctx.lineTo(0, -90);
      ctx.lineTo(75, -138);
      ctx.stroke();

      // Winged Nordic accents
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 7;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 95, -170);
        ctx.lineTo(s * 210, -265);
        ctx.lineTo(s * 185, -195);
        ctx.lineTo(s * 235, -175);
        ctx.lineTo(s * 110, -110);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      break;
    }

    case 'thanos': {
      // Cosmic golden gauntlet raising 6 Infinity Gems!
      drawGlowCircle(0, -60, 210, '#a855f7', 0.72);
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-110, 280);
      ctx.lineTo(-135, 35);
      ctx.lineTo(-185, -60);
      ctx.lineTo(-135, -110);
      ctx.lineTo(-85, -20);
      ctx.lineTo(-80, -175);
      ctx.lineTo(-30, -185);
      ctx.lineTo(-15, -75);
      ctx.lineTo(15, -195);
      ctx.lineTo(65, -190);
      ctx.lineTo(75, -65);
      ctx.lineTo(118, -165);
      ctx.lineTo(160, -140);
      ctx.lineTo(135, 25);
      ctx.lineTo(110, 280);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gold armor shine
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.roundRect(-98, -20, 196, 175, 24);
      ctx.fill();
      ctx.stroke();

      // Six blazing Infinity Gems!
      const gems = [
        { x: 0, y: 65, r: 28, c: '#facc15' },      // Mind
        { x: -64, y: -15, r: 19, c: '#a855f7' },   // Power
        { x: -22, y: -22, r: 19, c: '#38bdf8' },   // Space
        { x: 22, y: -22, r: 19, c: '#ef4444' },    // Reality
        { x: 64, y: -15, r: 19, c: '#f97316' },    // Soul
        { x: -115, y: 40, r: 17, c: '#22c55e' }    // Time
      ];
      for (const g of gems) {
        drawGlowCircle(g.x, g.y, g.r * 2.4, g.c, 0.95);
        ctx.fillStyle = g.c;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(g.x, g.y, g.r * 0.8, g.r, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.ellipse(g.x - g.r * 0.25, g.y - g.r * 0.3, g.r * 0.22, g.r * 0.32, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      break;
    }

    case 'captain_america': {
      // Concentric iconic star-spangled vibranium shield
      const radii = [225, 178, 130, 82];
      const colors = ['#dc2626', '#f8fafc', '#dc2626', '#1d4ed8'];
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 10;
      radii.forEach((r, idx) => {
        ctx.fillStyle = colors[idx];
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      // Specular metallic sheen
      const sheen = ctx.createLinearGradient(-180, -180, 180, 180);
      sheen.addColorStop(0, 'rgba(255,255,255,0.45)');
      sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
      sheen.addColorStop(1, 'rgba(15,23,42,0.28)');
      ctx.fillStyle = sheen;
      ctx.beginPath();
      ctx.arc(0, 0, 225, 0, Math.PI * 2);
      ctx.fill();
      // Center 5-point star
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 74 : 30;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'scarlet_witch': {
      // Reality-cracking chaos rings + crimson crown
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 1 ? '#fda4af' : '#f43f5e';
        ctx.lineWidth = 9 - i * 2;
        ctx.beginPath();
        ctx.arc(0, 0, 175 + i * 38, i * 0.6, i * 0.6 + Math.PI * 1.45);
        ctx.stroke();
      }
      drawGlowCircle(-155, 80, 95, '#f43f5e', 0.9);
      drawGlowCircle(155, 80, 95, '#f43f5e', 0.9);
      // Iconic hooded scarlet silhouette + M-shaped crown
      ctx.fillStyle = '#881337';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, -195);
      ctx.lineTo(135, -75);
      ctx.lineTo(165, 220);
      ctx.lineTo(-165, 220);
      ctx.lineTo(-135, -75);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Face shadow
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(0, -30, 82, 108, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glowing scarlet crown
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.moveTo(-98, -62);
      ctx.lineTo(-70, -210);
      ctx.lineTo(-22, -110);
      ctx.lineTo(0, -155);
      ctx.lineTo(22, -110);
      ctx.lineTo(70, -210);
      ctx.lineTo(98, -62);
      ctx.lineTo(48, -90);
      ctx.lineTo(0, -68);
      ctx.lineTo(-48, -90);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawGlowCircle(-30, -22, 32, '#f43f5e');
      drawGlowCircle(30, -22, 32, '#f43f5e');
      break;
    }

    case 'doctor_strange': {
      // Twin golden Eldritch mandalas!
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 7;
      for (const r of [235, 195, 120]) {
        ctx.beginPath();
        ctx.arc(0, -10, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(0, -10);
      for (let i = 0; i < 2; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 4);
        ctx.strokeRect(-135, -135, 270, 270);
        ctx.restore();
      }
      ctx.restore();
      // High collar cloak of levitation
      ctx.fillStyle = '#b91c1c';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-225, 275);
      ctx.lineTo(-165, -40);
      ctx.lineTo(-72, -110);
      ctx.lineTo(-45, 50);
      ctx.lineTo(45, 50);
      ctx.lineTo(72, -110);
      ctx.lineTo(165, -40);
      ctx.lineTo(225, 275);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Eye of Agamotto
      drawGlowCircle(0, 75, 90, '#22c55e', 0.95);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(-58, 75);
      ctx.quadraticCurveTo(0, 22, 58, 75);
      ctx.quadraticCurveTo(0, 128, -58, 75);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(0, 75, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'wolverine': {
      // Mask silhouette + triple slashing adamantium claws!
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-185, -165);
      ctx.lineTo(-80, -35);
      ctx.lineTo(-55, -110);
      ctx.lineTo(55, -110);
      ctx.lineTo(80, -35);
      ctx.lineTo(185, -165);
      ctx.lineTo(145, 70);
      ctx.lineTo(0, 145);
      ctx.lineTo(-145, 70);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Black mask fins
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-185, -165);
      ctx.lineTo(-35, -15);
      ctx.lineTo(-115, 65);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(185, -165);
      ctx.lineTo(35, -15);
      ctx.lineTo(115, 65);
      ctx.closePath();
      ctx.fill();
      // White fierce eyes
      ctx.fillStyle = '#ffffff';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 22, -2);
        ctx.lineTo(s * 86, -24);
        ctx.lineTo(s * 72, 12);
        ctx.closePath();
        ctx.fill();
      }
      // 3 Diagonal metallic slash claws!
      for (const off of [-60, 0, 60]) {
        ctx.save();
        ctx.translate(off, 45);
        ctx.rotate(-0.42);
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(-16, 250);
        ctx.lineTo(0, -240);
        ctx.lineTo(18, 250);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-3, 210);
        ctx.lineTo(0, -210);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'hulk': {
      drawGlowCircle(0, 20, 240, '#22c55e', 0.65);
      // Giant emerald fist smashing forward with radial cracks
      ctx.fillStyle = '#15803d';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.roundRect(-165, -110, 330, 265, 52);
      ctx.fill();
      ctx.stroke();
      // Knuckle ridges
      const kn = [-115, -38, 38, 115];
      kn.forEach((kx) => {
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.roundRect(kx - 36, -135, 72, 120, 28);
        ctx.fill();
        ctx.stroke();
      });
      // Thumb
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.roundRect(-195, 35, 195, 78, 34);
      ctx.fill();
      ctx.stroke();
      // Impact comic starburst lines
      ctx.strokeStyle = '#d9f99d';
      ctx.lineWidth = 7;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 185, Math.sin(a) * 185);
        ctx.lineTo(Math.cos(a) * 265, Math.sin(a) * 265);
        ctx.stroke();
      }
      break;
    }

    default: {
      // Bespoke high-impact comic crest silhouette for remaining heroes using faction geometry
      drawGlowCircle(0, -10, 205, card.accentHex, 0.72);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 12;

      // Heroic hexagonal/crest shield frame
      ctx.beginPath();
      ctx.moveTo(0, -210);
      ctx.lineTo(175, -110);
      ctx.lineTo(160, 105);
      ctx.lineTo(0, 225);
      ctx.lineTo(-160, 105);
      ctx.lineTo(-175, -110);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner metallic sheen
      const innerGrad = ctx.createLinearGradient(-150, -180, 150, 210);
      innerGrad.addColorStop(0, card.accentHex);
      innerGrad.addColorStop(0.5, '#1e293b');
      innerGrad.addColorStop(1, card.secondaryHex);
      ctx.fillStyle = innerGrad;
      ctx.beginPath();
      ctx.moveTo(0, -172);
      ctx.lineTo(140, -88);
      ctx.lineTo(128, 84);
      ctx.lineTo(0, 182);
      ctx.lineTo(-128, 84);
      ctx.lineTo(-140, -88);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 5;
      ctx.stroke();

      // Special horned crown / eyes for Doom, Loki, Panther, Venom, Magneto
      if (card.id === 'loki' || card.id === 'doctor_doom' || card.id === 'black_panther' || card.id === 'magneto') {
        ctx.fillStyle = card.secondaryHex;
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 8;
        if (card.id === 'loki') {
          for (const s of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(s * 45, -110);
            ctx.quadraticCurveTo(s * 185, -195, s * 130, -275);
            ctx.quadraticCurveTo(s * 105, -175, s * 22, -135);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        }
        ctx.fillStyle = card.id === 'doctor_doom' ? '#94a3b8' : '#0f172a';
        ctx.beginPath();
        ctx.ellipse(0, -5, 92, 118, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Glowing visor eyes
        ctx.fillStyle = card.id === 'black_panther' ? '#38bdf8' : card.id === 'doctor_doom' ? '#4ade80' : '#fef08a';
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(s * 16, -24);
          ctx.lineTo(s * 68, -42);
          ctx.lineTo(s * 58, -10);
          ctx.closePath();
          ctx.fill();
        }
      } else {
        // Bold hero emblem glyph in center with heavy drop outline
        ctx.font = 'bold 180px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 14;
        ctx.strokeStyle = '#020617';
        ctx.strokeText(card.iconGlyph, 0, 12);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(card.iconGlyph, 0, 12);
      }

      // Orbiting energy flare ring
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 10, 210, 62, -0.25, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

function drawCardFrameAndTypography(ctx: CanvasRenderingContext2D, card: HeroCard) {
  const rarity = RARITY_META[card.rarity];
  const faction = FACTION_META[card.faction];

  // Bottom vignette panel for crisp card title & stats
  const bottomGrad = ctx.createLinearGradient(0, 560, 0, H);
  bottomGrad.addColorStop(0, 'rgba(3, 7, 18, 0)');
  bottomGrad.addColorStop(0.32, 'rgba(3, 7, 18, 0.88)');
  bottomGrad.addColorStop(1, 'rgba(2, 6, 23, 0.98)');
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, 560, W, H - 560);

  // Bold metallic beveled outer frame
  ctx.save();
  roundRectPath(ctx, 18, 18, W - 36, H - 36, 42);
  ctx.lineWidth = 22;
  ctx.strokeStyle = '#020617';
  ctx.stroke();

  const frameGrad = ctx.createLinearGradient(0, 0, W, H);
  frameGrad.addColorStop(0, rarity.borderHex);
  frameGrad.addColorStop(0.5, '#f8fafc');
  frameGrad.addColorStop(1, card.accentHex);
  roundRectPath(ctx, 20, 20, W - 40, H - 40, 40);
  ctx.lineWidth = 12;
  ctx.strokeStyle = frameGrad;
  ctx.stroke();

  // Inner thin hairline border
  roundRectPath(ctx, 36, 36, W - 72, H - 72, 28);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.stroke();
  ctx.restore();

  // Top-left Power Badge (Giant comic starburst circle!)
  ctx.save();
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.arc(100, 102, 66, 0, Math.PI * 2);
  ctx.fill();
  const pwrGrad = ctx.createLinearGradient(50, 40, 150, 160);
  pwrGrad.addColorStop(0, rarity.color);
  pwrGrad.addColorStop(1, card.accentHex);
  ctx.fillStyle = pwrGrad;
  ctx.beginPath();
  ctx.arc(100, 102, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#020617';
  ctx.font = '900 54px "Bangers", "Impact", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(card.power), 100, 96);
  ctx.font = '800 18px "Chakra Petch", "Arial", sans-serif';
  ctx.fillText('PWR', 100, 134);
  ctx.restore();

  // Top-right Rarity + Faction ribbon
  ctx.save();
  roundRectPath(ctx, W - 266, 52, 214, 50, 14);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = rarity.color;
  ctx.stroke();
  ctx.fillStyle = rarity.color;
  ctx.font = '800 24px "Chakra Petch", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(rarity.label, W - 159, 78);

  roundRectPath(ctx, W - 246, 112, 194, 40, 12);
  ctx.fillStyle = faction.color;
  ctx.fill();
  ctx.fillStyle = '#020617';
  ctx.font = '900 20px "Chakra Petch", "Arial Black", sans-serif';
  ctx.fillText(faction.label, W - 149, 133);
  ctx.restore();

  // Hero Nameplate
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '900 72px "Bangers", "Impact", "Arial Black", sans-serif';
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#020617';
  ctx.strokeText(card.name, W / 2, 742);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(card.name, W / 2, 742);

  ctx.font = '700 26px "Chakra Petch", "Arial", sans-serif';
  ctx.fillStyle = card.secondaryHex;
  ctx.fillText(card.alias.toUpperCase(), W / 2, 788);

  // Ability Box
  roundRectPath(ctx, 58, 816, W - 116, 86, 18);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = faction.color;
  ctx.stroke();

  ctx.fillStyle = rarity.color;
  ctx.font = '800 24px "Chakra Petch", "Arial Black", sans-serif';
  ctx.fillText(`${card.ability.name.toUpperCase()}`, W / 2, 845);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 21px "Inter", "Arial", sans-serif';
  ctx.fillText(card.ability.shortDesc, W / 2, 878);

  // Bottom 3 stat pills (ATK / DEF / TEC)
  const stats = [
    { label: 'ATK', val: card.atk, color: '#ef4444' },
    { label: 'DEF', val: card.def, color: '#38bdf8' },
    { label: 'TEC', val: card.tec, color: '#f59e0b' }
  ];
  const bw = 200;
  const gap = 22;
  const startX = (W - (bw * 3 + gap * 2)) / 2;
  stats.forEach((st, i) => {
    const x = startX + i * (bw + gap);
    roundRectPath(ctx, x, 920, bw, 62, 16);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = st.color;
    ctx.stroke();
    ctx.fillStyle = st.color;
    ctx.font = '800 22px "Chakra Petch", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(st.label, x + 22, 956);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px "Chakra Petch", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(String(st.val), x + bw - 22, 957);
  });
  ctx.restore();
}

function renderCardCanvas(card: HeroCard, generatedImg?: HTMLImageElement): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  if (generatedImg) {
    // Draw full-bleed generated comic artwork with cover crop
    const scale = Math.max(W / generatedImg.width, H / generatedImg.height);
    const dw = generatedImg.width * scale;
    const dh = generatedImg.height * scale;
    ctx.drawImage(generatedImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
  } else {
    drawHeroIllustration(ctx, card);
  }

  drawCardFrameAndTypography(ctx, card);
  return canvas;
}

export function getCardFrontTexture(cardId: string): THREE.CanvasTexture {
  const existing = frontTextureCache.get(cardId);
  if (existing) return existing;

  const card = CARD_MAP[cardId];
  const canvas = renderCardCanvas(card);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  frontTextureCache.set(cardId, texture);

  // Asynchronously upgrade Spider-Man (or any future generated webp) once loaded
  if (card.hasGeneratedArt && !imageCache.has(cardId)) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(cardId, img);
      const upgraded = renderCardCanvas(card, img);
      texture.image = upgraded;
      texture.needsUpdate = true;
    };
    img.src = `./cards/${cardId}.webp`;
  }

  return texture;
}

export function getCardPreviewDataUrl(cardId: string): string {
  const card = CARD_MAP[cardId];
  if (card.hasGeneratedArt) {
    return `./cards/${cardId}.webp`;
  }
  const tex = getCardFrontTexture(cardId);
  return (tex.image as HTMLCanvasElement).toDataURL('image/webp', 0.84);
}

export function getCardBackTexture(): THREE.CanvasTexture {
  if (backTextureCache) return backTextureCache;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 620);
  grad.addColorStop(0, '#1e293b');
  grad.addColorStop(0.55, '#0b1120');
  grad.addColorStop(1, '#020617');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  drawHalftoneOverlay(ctx, '#38bdf8', 0.14, 20, 4.0);

  roundRectPath(ctx, 22, 22, W - 44, H - 44, 42);
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#f59e0b';
  ctx.stroke();

  roundRectPath(ctx, 48, 48, W - 96, H - 96, 28);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#38bdf8';
  ctx.stroke();

  // Concentric vault crest
  ctx.save();
  ctx.translate(W / 2, H / 2);
  for (const r of [240, 195, 130]) {
    ctx.strokeStyle = r === 195 ? '#f59e0b' : '#38bdf8';
    ctx.lineWidth = r === 195 ? 8 : 4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#e11d48';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, -140);
  ctx.lineTo(120, -45);
  ctx.lineTo(75, 130);
  ctx.lineTo(-75, 130);
  ctx.lineTo(-120, -45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 130px "Bangers", "Impact", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('M', 0, 10);

  ctx.font = '800 32px "Chakra Petch", sans-serif';
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('MULTIVERSE', 0, 300);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('AUCTION VAULT', 0, 342);
  ctx.restore();

  backTextureCache = new THREE.CanvasTexture(canvas);
  backTextureCache.colorSpace = THREE.SRGBColorSpace;
  return backTextureCache;
}

export function getMysteryCardTexture(): THREE.CanvasTexture {
  if (mysteryTextureCache) return mysteryTextureCache;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(W / 2, H / 2 - 40, 30, W / 2, H / 2, 600);
  grad.addColorStop(0, '#0ea5e9');
  grad.addColorStop(0.45, '#0f172a');
  grad.addColorStop(1, '#020617');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  drawComicSpeedLines(ctx, W / 2, H / 2 - 40, '#fbbf24', 40, 0.25);
  drawHalftoneOverlay(ctx, '#000000', 0.25, 18, 4.5);

  roundRectPath(ctx, 22, 22, W - 44, H - 44, 42);
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#fbbf24';
  ctx.stroke();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 320px "Bangers", "Impact", sans-serif';
  ctx.lineWidth = 18;
  ctx.strokeStyle = '#020617';
  ctx.strokeText('?', W / 2, 415);
  ctx.fillStyle = '#fde047';
  ctx.fillText('?', W / 2, 415);

  ctx.font = '900 62px "Bangers", "Impact", sans-serif';
  ctx.strokeText('CLASSIFIED LOT', W / 2, 735);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('CLASSIFIED LOT', W / 2, 735);

  ctx.font = '700 26px "Chakra Petch", sans-serif';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('REVEALS WHEN HAMMER FALLS', W / 2, 795);
  ctx.restore();

  mysteryTextureCache = new THREE.CanvasTexture(canvas);
  mysteryTextureCache.colorSpace = THREE.SRGBColorSpace;
  return mysteryTextureCache;
}
