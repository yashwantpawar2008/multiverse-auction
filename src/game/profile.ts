import { AVATAR_COLORS, AVATAR_GLYPHS } from './cards';
import type { FoilSkin, PlayerProfile } from './types';

const STORAGE_KEY = 'multiverse_auction_profile_v1';

export const RANK_TITLES = [
  { minXp: 0, title: 'ROOKIE', color: '#94a3b8' },
  { minXp: 150, title: 'AGENT', color: '#38bdf8' },
  { minXp: 400, title: 'AVENGER', color: '#f59e0b' },
  { minXp: 800, title: 'SORCERER', color: '#e879f9' },
  { minXp: 1400, title: 'CELESTIAL', color: '#fde047' }
];

export const FOIL_SKINS: { id: FoilSkin; name: string; unlockXp: number; desc: string; swatch: string }[] = [
  { id: 'CLASSIC', name: 'Classic Gold', unlockXp: 0, desc: 'Iconic comic rainbow foil', swatch: 'linear-gradient(135deg,#f59e0b,#38bdf8,#f43f5e)' },
  { id: 'PRISM', name: 'Cosmic Prism', unlockXp: 100, desc: 'Deep nebula refraction sheen', swatch: 'linear-gradient(135deg,#22d3ee,#a855f7,#ec4899)' },
  { id: 'VIBRANIUM', name: 'Vibranium Chrome', unlockXp: 300, desc: 'Electric cyan kinetic armor', swatch: 'linear-gradient(135deg,#0ea5e9,#e2e8f0,#6366f1)' },
  { id: 'NOIR', name: 'Noir Ink', unlockXp: 550, desc: 'High-contrast silver collector ink', swatch: 'linear-gradient(135deg,#0f172a,#f8fafc,#ef4444)' }
];

export function getRankForXp(xp: number) {
  let current = RANK_TITLES[0];
  for (const r of RANK_TITLES) {
    if (xp >= r.minXp) current = r;
  }
  return current;
}

export function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
      return {
        name: parsed.name || 'HERO-' + Math.floor(100 + Math.random() * 899),
        avatarColor: parsed.avatarColor || AVATAR_COLORS[1],
        avatarGlyph: parsed.avatarGlyph || AVATAR_GLYPHS[0],
        xp: parsed.xp ?? 0,
        matchesPlayed: parsed.matchesPlayed ?? 0,
        wins: parsed.wins ?? 0,
        totalSpent: parsed.totalSpent ?? 0,
        highestBid: parsed.highestBid ?? 0,
        bestScore: parsed.bestScore ?? 0,
        foilSkin: parsed.foilSkin || 'CLASSIC',
        unlockedFoils: parsed.unlockedFoils || ['CLASSIC'],
        achievements: parsed.achievements || [],
        history: parsed.history || [],
        soundEnabled: parsed.soundEnabled ?? true,
        volume: parsed.volume ?? 0.65
      };
    }
  } catch {
    // ignore storage errors
  }

  return {
    name: 'HERO-' + Math.floor(100 + Math.random() * 899),
    avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    avatarGlyph: AVATAR_GLYPHS[0],
    xp: 0,
    matchesPlayed: 0,
    wins: 0,
    totalSpent: 0,
    highestBid: 0,
    bestScore: 0,
    foilSkin: 'CLASSIC',
    unlockedFoils: ['CLASSIC'],
    achievements: [],
    history: [],
    soundEnabled: true,
    volume: 0.65
  };
}

export function saveProfile(profile: PlayerProfile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore quota errors
  }
}

export function recordMatchResult(
  profile: PlayerProfile,
  opts: {
    mode: string;
    rank: number;
    players: number;
    score: number;
    spent: number;
    highestBid: number;
    mvpCard: string;
  }
): { profile: PlayerProfile; xpGained: number; newlyUnlocked: string[] } {
  const xpGained = opts.rank === 1 ? 140 : opts.rank === 2 ? 90 : 55;
  const newlyUnlocked: string[] = [];

  profile.matchesPlayed++;
  if (opts.rank === 1) profile.wins++;
  profile.xp += xpGained;
  profile.totalSpent += opts.spent;
  profile.highestBid = Math.max(profile.highestBid, opts.highestBid);
  profile.bestScore = Math.max(profile.bestScore, opts.score);

  for (const skin of FOIL_SKINS) {
    if (profile.xp >= skin.unlockXp && !profile.unlockedFoils.includes(skin.id)) {
      profile.unlockedFoils.push(skin.id);
      newlyUnlocked.push(`Foil: ${skin.name}`);
    }
  }

  const checkAch = (id: string, cond: boolean, label: string) => {
    if (cond && !profile.achievements.includes(id)) {
      profile.achievements.push(id);
      newlyUnlocked.push(label);
    }
  };
  checkAch('first_match', profile.matchesPlayed >= 1, 'Badge: First Auction');
  checkAch('first_win', profile.wins >= 1, 'Badge: Champion');
  checkAch('high_roller', opts.highestBid >= 35, 'Badge: High Roller');
  checkAch('veteran', profile.matchesPlayed >= 5, 'Badge: Vault Veteran');

  profile.history.unshift({
    date: new Date().toLocaleDateString(),
    mode: opts.mode,
    rank: opts.rank,
    players: opts.players,
    score: opts.score,
    mvpCard: opts.mvpCard
  });
  profile.history = profile.history.slice(0, 10);

  saveProfile(profile);
  return { profile, xpGained, newlyUnlocked };
}
