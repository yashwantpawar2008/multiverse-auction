import { DIFFICULTY_PRESETS, HERO_ROSTER, SYNERGIES, VILLAIN_ROSTER } from './roster';
import type {
  BattleBreakdown,
  Difficulty,
  GameMode,
  HeroDef,
  OrganizerMessage,
  PlayerDraft,
  RoomMatchState,
  VillainDef
} from './types';

export const PLAYER_COLORS = ['#38bdf8', '#f59e0b', '#f43f5e', '#10b981'];
export const PLAYER_GLYPHS = ['⚡', '🛡️', '🔥', '👑'];

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function generateBossSquad(difficulty: Difficulty): { bosses: VillainDef[]; threatLevel: number } {
  const preset = DIFFICULTY_PRESETS[difficulty];
  let pool: VillainDef[];
  if (difficulty === 'SECRET_WARS') {
    const omega = shuffle(VILLAIN_ROSTER.filter((v) => v.arc === 'SECRET WARS' || v.arc === 'TIME RUNS OUT' || v.threat >= 35));
    const mid = shuffle(VILLAIN_ROSTER.filter((v) => v.threat >= 27 && v.threat < 35));
    pool = [...omega.slice(0, 3), ...mid.slice(0, 2)];
    if (!pool.some((v) => v.id === 'god_doom' || v.id === 'beyonder')) {
      const top = VILLAIN_ROSTER.find((v) => v.id === 'god_doom')!;
      pool[0] = top;
    }
  } else if (difficulty === 'INCURSION') {
    const hard = shuffle(VILLAIN_ROSTER.filter((v) => v.threat >= 25 && v.threat <= 40));
    pool = hard.slice(0, preset.bossCount);
  } else {
    const std = shuffle(VILLAIN_ROSTER.filter((v) => v.threat >= 14 && v.threat <= 33));
    pool = std.slice(0, preset.bossCount);
  }

  const bosses = shuffle(pool).slice(0, preset.bossCount);
  const rawThreat = bosses.reduce((s, b) => s + b.threat, 0);
  // Display exciting threat rating (e.g., 68–99)
  const scaled = Math.min(99, Math.max(preset.threatMin, Math.round((rawThreat / (preset.bossCount * 37)) * 100)));
  return { bosses, threatLevel: scaled };
}

export function rollHeroChoices(
  ownedIds: Set<string>,
  budget: number,
  slotsLeft: number,
  difficulty: Difficulty,
  avoidIds: Set<string> = new Set()
): HeroDef[] {
  const available = HERO_ROSTER.filter((h) => !ownedIds.has(h.id) && !avoidIds.has(h.id));
  const pool = available.length >= 6 ? available : HERO_ROSTER.filter((h) => !ownedIds.has(h.id));

  // Keep enough cash hint: ensure at least 1 affordable hero appears!
  const affordable = pool.filter((h) => h.cost <= Math.max(budget, 5));
  const picked: HeroDef[] = [];
  const used = new Set<string>();

  if (affordable.length > 0) {
    // Prefer a sensible price point when tight on budget for final slots
    const reserveBias = slotsLeft > 1 ? Math.max(6, Math.floor(budget * 0.7)) : budget;
    const comfy = affordable.filter((h) => h.cost <= reserveBias);
    const firstPool = comfy.length > 0 ? comfy : affordable;
    const cheap = shuffle(firstPool)[0];
    picked.push(cheap);
    used.add(cheap.id);
  }

  // Mix exciting heavy hitters & Secret Wars gods so players face thrilling choices!
  const highPool = shuffle(
    pool.filter((h) => !used.has(h.id) && (difficulty === 'SECRET_WARS' ? h.cost >= 32 : h.cost >= 22))
  );
  if (picked.length < 3 && highPool.length > 0) {
    picked.push(highPool[0]);
    used.add(highPool[0].id);
  }

  for (const h of shuffle(pool)) {
    if (picked.length >= 3) break;
    if (!used.has(h.id)) {
      picked.push(h);
      used.add(h.id);
    }
  }

  return shuffle(picked);
}

export function makePlayerDraft(
  id: string,
  name: string,
  idx: number,
  difficulty: Difficulty,
  isAI = false,
  isHost = false
): PlayerDraft {
  const preset = DIFFICULTY_PRESETS[difficulty];
  return {
    id,
    name: name.slice(0, 14).toUpperCase(),
    color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
    glyph: PLAYER_GLYPHS[idx % PLAYER_GLYPHS.length],
    isAI,
    isHost,
    connected: true,
    budget: preset.budget,
    startBudget: preset.budget,
    rerollsLeft: preset.rerolls,
    team: [],
    choices: [],
    pickCount: 0,
    done: false
  };
}

export function pushOrganizer(room: RoomMatchState, text: string, mood: OrganizerMessage['mood'] = 'INFO') {
  room.organizerLog.unshift({
    id: `org-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    text,
    mood,
    timestamp: Date.now()
  });
  room.organizerLog = room.organizerLog.slice(0, 10);
}

export function createMatchState(opts: {
  roomCode: string;
  mode: GameMode;
  difficulty: Difficulty;
  playerCountTarget: number;
  hostId: string;
  hostName: string;
}): RoomMatchState {
  const { bosses, threatLevel } = generateBossSquad(opts.difficulty);
  const preset = DIFFICULTY_PRESETS[opts.difficulty];
  const players: PlayerDraft[] = [
    makePlayerDraft(opts.hostId, opts.hostName || 'PLAYER 1', 0, opts.difficulty, false, true)
  ];

  if (opts.mode === 'PASS_PLAY') {
    for (let i = 1; i < opts.playerCountTarget; i++) {
      players.push(makePlayerDraft(`p-${i}`, `PLAYER ${i + 1}`, i, opts.difficulty, false, false));
    }
  } else if (opts.mode === 'SOLO') {
    // Optional AI rival comparison when playing solo or just boss raid
    if (opts.playerCountTarget > 1) {
      const botNames = ['JARVIS AI', 'WATCHER AI', 'FRIDAY AI'];
      for (let i = 1; i < opts.playerCountTarget; i++) {
        players.push(makePlayerDraft(`ai-${i}`, botNames[(i - 1) % botNames.length], i, opts.difficulty, true, false));
      }
    }
  }

  const state: RoomMatchState = {
    roomCode: opts.roomCode,
    mode: opts.mode,
    difficulty: opts.difficulty,
    playerCountTarget: opts.playerCountTarget,
    teamSize: 5,
    threatLevel,
    bosses,
    players,
    turnPlayerId: null,
    turnEndsAt: Date.now() + 25000,
    turnSeconds: 25,
    hostId: opts.hostId,
    phase: opts.mode === 'ONLINE' ? 'LOBBY' : 'DRAFT',
    organizerLog: [],
    results: [],
    roundSeq: 1
  };

  if (state.phase === 'DRAFT') {
    for (const p of state.players) {
      p.choices = rollHeroChoices(new Set(), p.budget, state.teamSize, state.difficulty);
    }
    state.turnPlayerId = state.mode === 'PASS_PLAY' ? state.players[0].id : null;
    state.turnEndsAt = Date.now() + state.turnSeconds * 1000;
    pushOrganizer(
      state,
      `⚠️ ${preset.label}! Threat Level ${threatLevel} — ${bosses.length} Bosses incoming! Draft 5 heroes on $${preset.budget}.`,
      'WARN'
    );
  } else {
    pushOrganizer(
      state,
      `🤖 AI Organizer online! Share room code ${opts.roomCode} or QR — ${opts.playerCountTarget} phones ready!`,
      'INFO'
    );
  }

  return state;
}

export function dealOpeningHands(room: RoomMatchState) {
  const preset = DIFFICULTY_PRESETS[room.difficulty];
  const { bosses, threatLevel } = generateBossSquad(room.difficulty);
  room.bosses = bosses;
  room.threatLevel = threatLevel;
  room.results = [];
  room.phase = 'DRAFT';

  for (const p of room.players) {
    p.budget = preset.budget;
    p.startBudget = preset.budget;
    p.rerollsLeft = preset.rerolls;
    p.team = [];
    p.pickCount = 0;
    p.done = false;
    p.lastPickNote = '';
    p.choices = rollHeroChoices(new Set(), p.budget, room.teamSize, room.difficulty);
  }
  room.turnPlayerId = room.mode === 'PASS_PLAY' ? room.players[0].id : null;
  room.turnEndsAt = Date.now() + room.turnSeconds * 1000;
}

export function applyHeroPick(room: RoomMatchState, playerId: string, heroId: string): { ok: boolean; reason?: string } {
  if (room.phase !== 'DRAFT') return { ok: false, reason: 'Draft not active' };
  const player = room.players.find((p) => p.id === playerId);
  if (!player || player.done) return { ok: false, reason: 'Already finished' };
  if (room.mode === 'PASS_PLAY' && room.turnPlayerId && room.turnPlayerId !== playerId) {
    return { ok: false, reason: 'Not your turn' };
  }

  const hero = player.choices.find((c) => c.id === heroId);
  if (!hero) return { ok: false, reason: 'Hero not available' };
  if (hero.cost > player.budget) return { ok: false, reason: `Need $${hero.cost} (have $${player.budget})` };

  player.budget -= hero.cost;
  player.team.push(hero);
  player.pickCount++;

  // Detect instant counter / synergy hype for AI Organizer!
  const matchedBoss = room.bosses.find((b) => hero.counterIds?.includes(b.id));
  if (matchedBoss) {
    player.lastPickNote = `COUNTER vs ${matchedBoss.name}!`;
    pushOrganizer(room, `🔥 CLUTCH! ${player.name} drafted ${hero.name} ($${hero.cost}) — ${hero.counterNote}`, 'CLUTCH');
  } else if (hero.tier === 'OMEGA' || hero.tier === 'GOD') {
    player.lastPickNote = `${hero.tier} DROP!`;
    pushOrganizer(room, `⚡ OMEGA PICK! ${player.name} locked in ${hero.name} for $${hero.cost}!`, 'HYPE');
  } else if (hero.cost <= 8) {
    player.lastPickNote = `Budget steal $${hero.cost}!`;
    pushOrganizer(room, `💡 Smart budget pick! ${player.name} snagged ${hero.name} ($${hero.cost}) saving $${player.budget}.`, 'INFO');
  } else {
    player.lastPickNote = `Drafted for $${hero.cost}`;
    pushOrganizer(room, `${player.name} drafted ${hero.name} ($${hero.cost}) — $${player.budget} left.`, 'INFO');
  }

  if (player.team.length >= room.teamSize) {
    player.done = true;
    player.choices = [];
    pushOrganizer(room, `✅ ${player.name}'s squad is LOCKED IN with $${player.budget} to spare!`, 'HYPE');
  } else {
    const owned = new Set(player.team.map((h) => h.id));
    player.choices = rollHeroChoices(owned, player.budget, room.teamSize - player.team.length, room.difficulty);
    if (player.budget <= 12 && room.teamSize - player.team.length >= 2) {
      pushOrganizer(room, `⚠️ Budget trap! ${player.name} only has $${player.budget} left!`, 'WARN');
    }
  }

  // Advance Pass & Play turn cleanly across players
  if (room.mode === 'PASS_PLAY') {
    const nextIncomplete = findNextTurnPlayer(room, playerId);
    room.turnPlayerId = nextIncomplete;
    room.turnEndsAt = Date.now() + room.turnSeconds * 1000;
  }

  // Check if all human players are done (let AI pick its remaining instantly if solo-vs-AI!)
  const allHumansDone = room.players.every((p) => p.isAI || p.done);
  if (allHumansDone) {
    for (const bot of room.players) {
      if (bot.isAI && !bot.done) finishAIDraft(room, bot);
    }
    room.results = evaluateAllPlayers(room);
    room.phase = 'BATTLE';
    pushOrganizer(room, `⚔️ ALL SQUADS READY! Initiating Multiverse Clash simulation...`, 'CLUTCH');
  }

  return { ok: true };
}

function findNextTurnPlayer(room: RoomMatchState, currentId: string): string | null {
  const idx = room.players.findIndex((p) => p.id === currentId);
  for (let i = 1; i <= room.players.length; i++) {
    const cand = room.players[(idx + i) % room.players.length];
    if (!cand.done && !cand.isAI) return cand.id;
  }
  return null;
}

export function applyReroll(room: RoomMatchState, playerId: string): { ok: boolean } {
  if (room.phase !== 'DRAFT') return { ok: false };
  const player = room.players.find((p) => p.id === playerId);
  if (!player || player.done || player.rerollsLeft <= 0) return { ok: false };
  if (room.mode === 'PASS_PLAY' && room.turnPlayerId && room.turnPlayerId !== playerId) return { ok: false };

  const avoid = new Set(player.choices.map((c) => c.id));
  const owned = new Set(player.team.map((h) => h.id));
  player.rerollsLeft--;
  player.choices = rollHeroChoices(owned, player.budget, room.teamSize - player.team.length, room.difficulty, avoid);
  pushOrganizer(room, `🎲 ${player.name} burned a REROLL! (${player.rerollsLeft} left)`, 'INFO');
  return { ok: true };
}

export function finishAIDraft(room: RoomMatchState, bot: PlayerDraft) {
  let safety = 0;
  while (!bot.done && safety < 12) {
    safety++;
    const affordable = bot.choices.filter((c) => c.cost <= bot.budget);
    if (affordable.length === 0) {
      bot.done = true;
      break;
    }
    const slotsLeft = room.teamSize - bot.team.length;
    // Smart value scoring with counter awareness & budget pacing
    let best = affordable[0];
    let bestScore = -1;
    for (const h of affordable) {
      const counters = room.bosses.some((b) => h.counterIds?.includes(b.id)) ? 18 : 0;
      const eff = h.power / Math.max(5, h.cost);
      const affordRatio = slotsLeft > 1 ? (bot.budget - h.cost) / Math.max(1, slotsLeft - 1) : 12;
      const paceBonus = affordRatio >= 14 ? 12 : affordRatio >= 8 ? 5 : -10;
      const score = h.power * 0.7 + counters + eff * 6 + paceBonus + Math.random() * 6;
      if (score > bestScore) {
        bestScore = score;
        best = h;
      }
    }
    bot.budget -= best.cost;
    bot.team.push(best);
    bot.pickCount++;
    if (bot.team.length >= room.teamSize) {
      bot.done = true;
      bot.choices = [];
    } else {
      bot.choices = rollHeroChoices(new Set(bot.team.map((x) => x.id)), bot.budget, room.teamSize - bot.team.length, room.difficulty);
    }
  }
}

export function autoPickBestAffordable(room: RoomMatchState, playerId: string) {
  const player = room.players.find((p) => p.id === playerId);
  if (!player || player.done) return;
  const affordable = player.choices.filter((c) => c.cost <= player.budget);
  if (affordable.length === 0) {
    player.done = true;
    return;
  }
  affordable.sort((a, b) => b.power - a.power);
  applyHeroPick(room, playerId, affordable[0].id);
}

export function evaluatePlayerBattle(player: PlayerDraft, bosses: VillainDef[]): BattleBreakdown {
  const heroIds = new Set(player.team.map((h) => h.id));
  const heroBasePower = player.team.reduce((s, h) => s + h.power, 0);

  // Active Synergies
  const activeSynergies: BattleBreakdown['activeSynergies'] = [];
  let synergyBonus = 0;
  for (const syn of SYNERGIES) {
    if (syn.heroIds) {
      const ok = syn.heroIds.every((id) => heroIds.has(id));
      if (ok) {
        synergyBonus += syn.bonus;
        activeSynergies.push({ name: syn.name, bonus: syn.bonus, desc: syn.desc, color: syn.color });
      }
    } else if (syn.tag && syn.minCount) {
      const count = player.team.filter((h) => h.tags.includes(syn.tag!)).length;
      if (count >= syn.minCount) {
        synergyBonus += syn.bonus;
        activeSynergies.push({ name: syn.name, bonus: syn.bonus, desc: syn.desc, color: syn.color });
      }
    }
  }

  // Active Hero vs Boss Counters
  const activeCounters: BattleBreakdown['activeCounters'] = [];
  let counterBonus = 0;
  for (const h of player.team) {
    if (!h.counterIds) continue;
    for (const b of bosses) {
      if (h.counterIds.includes(b.id)) {
        const bonus = h.counterBonus || 12;
        counterBonus += bonus;
        activeCounters.push({
          hero: h.name,
          villain: b.name,
          bonus,
          note: h.counterNote || 'Direct comic counter!'
        });
      }
    }
  }

  const budgetEfficiencyBonus = Math.min(10, Math.floor(player.budget * 0.4));
  const totalTeamPower = heroBasePower + synergyBonus + counterBonus + budgetEfficiencyBonus;
  const villainTotalThreat = bosses.reduce((s, b) => s + b.threat, 0);

  // Smooth sigmoid-ish probability curve centered around equal power
  const diff = totalTeamPower - villainTotalThreat;
  const rawProb = 50 + diff * 1.45;
  const winProbability = Math.max(5, Math.min(99, Math.round(rawProb)));
  const didWin = totalTeamPower >= villainTotalThreat;

  let verdict = 'WIPED OUT...';
  if (didWin) {
    if (diff >= 35) verdict = 'TOTAL STOMP!';
    else if (diff >= 15) verdict = 'VICTORY!';
    else verdict = 'BARELY SURVIVED!';
  } else {
    if (diff >= -12) verdict = 'HEARTBREAKING LOSS!';
    else verdict = 'UNIVERSE ERASED!';
  }

  // Sort heroes for duel simulation
  const sortedTeam = [...player.team].sort((a, b) => b.power - a.power);
  const mvpHero = sortedTeam[0] || null;
  const duelLogs = bosses.map((v, i) => {
    const fighter = sortedTeam[i % Math.max(1, sortedTeam.length)];
    const bonusHit = fighter?.counterIds?.includes(v.id) ? fighter.counterBonus || 12 : 0;
    const shareSyn = Math.round((synergyBonus + budgetEfficiencyBonus) / Math.max(1, bosses.length));
    const dmg = (fighter ? fighter.power : 0) + bonusHit + shareSyn;
    return {
      villainId: v.id,
      villainName: v.name,
      threat: v.threat,
      heroName: fighter ? fighter.name : 'NONE',
      dmg,
      defeated: dmg >= v.threat * 0.92
    };
  });

  return {
    playerId: player.id,
    playerName: player.name,
    playerColor: player.color,
    heroBasePower,
    synergyBonus,
    counterBonus,
    budgetEfficiencyBonus,
    totalTeamPower,
    villainTotalThreat,
    winProbability,
    didWin,
    verdict,
    mvpHero,
    activeSynergies,
    activeCounters,
    duelLogs
  };
}

export function evaluateAllPlayers(room: RoomMatchState): BattleBreakdown[] {
  const results = room.players.map((p) => evaluatePlayerBattle(p, room.bosses));
  results.sort((a, b) => b.totalTeamPower - a.totalTeamPower);
  return results;
}
