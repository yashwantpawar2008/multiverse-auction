import { ARENAS, AUCTION_EVENTS, CARD_MAP, FACTION_META, HERO_CARDS, RELIC_MAP } from './cards';
import type {
  AIPersonality,
  ActiveLot,
  Faction,
  FinalStanding,
  GameSettings,
  LaneClashBreakdown,
  MatchupResult,
  PlayerState,
  RoomState
} from './types';

export const DEFAULT_SETTINGS: GameSettings = {
  totalRounds: 10,
  startingCredits: 100,
  bidTimerSeconds: 12,
  mysteryLots: true,
  multiverseEvents: true,
  maxPlayers: 6
};

export function createRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildDeckOrder(totalRounds: number): string[] {
  const mythicAndLeg = shuffle(HERO_CARDS.filter((c) => c.rarity === 'MYTHIC' || c.rarity === 'LEGENDARY'));
  const epics = shuffle(HERO_CARDS.filter((c) => c.rarity === 'EPIC'));
  const rest = shuffle(HERO_CARDS.filter((c) => c.rarity === 'RARE' || c.rarity === 'COMMON'));

  // Guarantee exciting high-tier cards spaced nicely through the match with a grand finale
  const picked: string[] = [];
  const opener = epics.shift() || rest.shift()!;
  const finale = mythicAndLeg.shift() || epics.shift()!;

  const pool = shuffle([
    ...mythicAndLeg.slice(0, Math.max(2, Math.floor(totalRounds * 0.35))),
    ...epics.slice(0, Math.max(2, Math.floor(totalRounds * 0.35))),
    ...rest
  ]);

  picked.push(opener.id);
  for (const c of pool) {
    if (picked.length >= totalRounds - 1) break;
    if (!picked.includes(c.id) && c.id !== finale.id) {
      picked.push(c.id);
    }
  }
  if (!picked.includes(finale.id) && picked.length < totalRounds) {
    picked.push(finale.id);
  }
  return picked.slice(0, totalRounds);
}

export function computeFactionCounts(cardIds: (string | null | undefined)[]): Record<Faction, number> {
  const counts: Record<Faction, number> = {
    AVENGERS: 0,
    COSMIC: 0,
    MYSTIC: 0,
    MUTANTS: 0,
    STREET: 0,
    VILLAIN: 0
  };
  for (const id of cardIds) {
    if (!id) continue;
    const card = CARD_MAP[id];
    if (card) counts[card.faction]++;
  }
  return counts;
}

export function computeSynergySummary(cardIds: string[]): { totalBonus: number; activeBadges: { faction: Faction; count: number; bonus: number; label: string }[] } {
  const counts = computeFactionCounts(cardIds);
  let totalBonus = 0;
  const activeBadges: { faction: Faction; count: number; bonus: number; label: string }[] = [];
  (Object.keys(counts) as Faction[]).forEach((faction) => {
    const count = counts[faction];
    if (count >= 3) {
      const bonus = faction === 'COSMIC' || faction === 'VILLAIN' ? 34 : faction === 'AVENGERS' ? 32 : 28;
      totalBonus += bonus;
      activeBadges.push({ faction, count, bonus, label: `${FACTION_META[faction].label} x${count}` });
    } else if (count === 2) {
      const bonus = faction === 'COSMIC' ? 16 : faction === 'AVENGERS' || faction === 'VILLAIN' ? 14 : faction === 'MYSTIC' || faction === 'MUTANTS' ? 12 : 10;
      totalBonus += bonus;
      activeBadges.push({ faction, count, bonus, label: `${FACTION_META[faction].label} x2` });
    }
  });
  return { totalBonus, activeBadges };
}

export function createActiveLot(room: RoomState, roundIndex: number, now = Date.now()): ActiveLot {
  const cardId = room.deckOrder[roundIndex];
  const card = CARD_MAP[cardId];
  const isMystery =
    room.settings.mysteryLots &&
    roundIndex >= 2 &&
    roundIndex < room.deckOrder.length - 1 &&
    (roundIndex === 4 || (card.rarity === 'MYTHIC' && Math.random() < 0.35) || Math.random() < 0.22);

  const event =
    room.settings.multiverseEvents && roundIndex > 0 && roundIndex % 3 === 2
      ? AUCTION_EVENTS[(roundIndex + Math.floor(Math.random() * AUCTION_EVENTS.length)) % AUCTION_EVENTS.length]
      : null;

  const durationMs = room.settings.bidTimerSeconds * 1000;
  return {
    round: roundIndex + 1,
    totalRounds: room.deckOrder.length,
    cardId,
    isMystery,
    revealed: !isMystery,
    event,
    currentBid: Math.max(4, Math.floor(card.baseBid * 0.6)),
    highestBidderId: null,
    highestBidderName: null,
    minIncrement: 1,
    timerEndsAt: now + durationMs,
    timerDurationMs: durationMs,
    passedPlayerIds: [],
    bidHistory: [],
    soldToId: null,
    soldPrice: 0,
    goingStage: 0
  };
}

export function validateAndApplyBid(
  room: RoomState,
  playerId: string,
  amount: number,
  now = Date.now()
): { ok: boolean; reason?: string; sniped?: boolean } {
  const lot = room.activeLot;
  if (!lot || room.phase !== 'AUCTION_BID') return { ok: false, reason: 'Auction not active' };
  const player = room.players.find((p) => p.id === playerId);
  if (!player) return { ok: false, reason: 'Player not found' };
  if (lot.passedPlayerIds.includes(playerId)) return { ok: false, reason: 'Already passed' };
  if (lot.highestBidderId === playerId) return { ok: false, reason: 'You already lead' };

  const cleanAmount = Math.floor(amount);
  const minAllowed = lot.highestBidderId ? lot.currentBid + lot.minIncrement : lot.currentBid;
  if (cleanAmount < minAllowed) return { ok: false, reason: `Minimum bid is ${minAllowed}M` };
  if (cleanAmount > player.credits) return { ok: false, reason: 'Not enough credits' };

  lot.currentBid = cleanAmount;
  lot.highestBidderId = player.id;
  lot.highestBidderName = player.name;
  lot.minIncrement = cleanAmount >= 35 ? 3 : cleanAmount >= 20 ? 2 : 1;
  lot.bidHistory.unshift({
    playerId: player.id,
    playerName: player.name,
    amount: cleanAmount,
    timestamp: now
  });
  lot.bidHistory = lot.bidHistory.slice(0, 8);
  lot.goingStage = 0;

  // Anti-snipe extension when bid hits under 4s remaining
  let sniped = false;
  if (lot.timerEndsAt - now < 4000) {
    lot.timerEndsAt = now + 4500;
    lot.timerDurationMs = Math.max(lot.timerDurationMs, 4500);
    sniped = true;
  }

  return { ok: true, sniped };
}

export function applyPass(room: RoomState, playerId: string): { ok: boolean; allPassed: boolean } {
  const lot = room.activeLot;
  if (!lot || room.phase !== 'AUCTION_BID') return { ok: false, allPassed: false };
  const player = room.players.find((p) => p.id === playerId);
  if (!player) return { ok: false, allPassed: false };
  if (lot.highestBidderId === playerId) return { ok: false, allPassed: false };
  if (!lot.passedPlayerIds.includes(playerId)) {
    lot.passedPlayerIds.push(playerId);
    player.passedCount++;
  }

  const remainingActive = room.players.filter(
    (p) => !lot.passedPlayerIds.includes(p.id) && p.id !== lot.highestBidderId
  );
  const allPassed = remainingActive.length === 0;
  return { ok: true, allPassed };
}

export function finalizeLotSale(room: RoomState): { winner: PlayerState | null; cardId: string; price: number; bonusText: string } {
  const lot = room.activeLot!;
  lot.revealed = true;
  const card = CARD_MAP[lot.cardId];
  let winner: PlayerState | null = null;
  let bonusText = '';

  if (lot.highestBidderId) {
    winner = room.players.find((p) => p.id === lot.highestBidderId) || null;
  }

  if (winner) {
    let price = Math.min(winner.credits, lot.currentBid);
    winner.credits -= price;
    winner.spent += price;
    winner.cards.push({ cardId: lot.cardId, paid: price, roundWon: lot.round });
    winner.bargainValue += Math.max(-10, card.baseBid * 1.4 - price);

    // Card on-win economy abilities
    if (card.id === 'star_lord') {
      winner.credits += 5;
      bonusText = '+5M Bluff Refund!';
    }
    if (lot.event?.id === 'discount') {
      const refund = Math.floor(price * 0.3);
      winner.credits += refund;
      bonusText = `${bonusText} +${refund}M Rebate!`.trim();
    } else if (lot.event?.id === 'cosmic_cash') {
      winner.credits += 8;
      bonusText = `${bonusText} +8M Vibranium Drop!`.trim();
    } else if (lot.event?.id === 'double_value') {
      winner.battleScore += 8;
      bonusText = `${bonusText} +8 Surge Score!`.trim();
    }

    lot.soldToId = winner.id;
    lot.soldPrice = price;
  } else {
    lot.soldToId = null;
    lot.soldPrice = 0;
  }

  return { winner, cardId: lot.cardId, price: lot.soldPrice, bonusText };
}

export function autoBuildLineup(player: PlayerState): (string | null)[] {
  const owned = [...player.cards].sort((a, b) => CARD_MAP[b.cardId].power - CARD_MAP[a.cardId].power);
  const picks: (string | null)[] = [null, null, null];
  const used = new Set<string>();

  // Greedy match strongest card per arena bonus
  for (let lane = 0; lane < 3; lane++) {
    const arena = ARENAS[lane];
    let bestId: string | null = null;
    let bestScore = -1;
    for (const oc of owned) {
      if (used.has(oc.cardId)) continue;
      const card = CARD_MAP[oc.cardId];
      let score = card.power;
      if (arena.bonusFaction.includes(card.faction)) score += arena.bonusAmount;
      if (card.id === 'thor' && arena.id === 'asgard_bridge') score += 16;
      if (card.id === 'war_machine' && arena.id === 'stark_tower') score += 12;
      if (card.id === 'doctor_strange' && arena.id === 'sanctum') score += 12;
      if (card.id === 'storm' && arena.id === 'asgard_bridge') score += 12;
      if (score > bestScore) {
        bestScore = score;
        bestId = oc.cardId;
      }
    }
    if (bestId) {
      picks[lane] = bestId;
      used.add(bestId);
    }
  }
  return picks;
}

export function calculateAIDecision(room: RoomState, ai: PlayerState): { action: 'BID' | 'PASS' | 'WAIT'; amount?: number } {
  const lot = room.activeLot;
  if (!lot || room.phase !== 'AUCTION_BID') return { action: 'WAIT' };
  if (lot.highestBidderId === ai.id || lot.passedPlayerIds.includes(ai.id)) return { action: 'WAIT' };

  const minBid = lot.highestBidderId ? lot.currentBid + lot.minIncrement : lot.currentBid;
  if (minBid > ai.credits) return { action: 'PASS' };

  const card = CARD_MAP[lot.cardId];
  const style: AIPersonality = ai.aiStyle || 'BALANCED';
  const remainingLots = Math.max(1, lot.totalRounds - lot.round + 1);
  const ownedFactions = computeFactionCounts(ai.cards.map((c) => c.cardId));

  // Perceived valuation (mystery lots use estimated average)
  let valuation = lot.isMystery ? 16 + Math.random() * 14 : card.baseBid * 1.45;

  if (!lot.isMystery) {
    // Synergy hunger
    if (ownedFactions[card.faction] === 1) valuation += style === 'SYNERGY' ? 11 : 7;
    if (ownedFactions[card.faction] === 2) valuation += style === 'SYNERGY' ? 14 : 9;
    // Rarity excitement
    if (card.rarity === 'MYTHIC') valuation += 10;
    else if (card.rarity === 'LEGENDARY') valuation += 6;
  }

  // Event valuation boost
  if (lot.event?.id === 'discount') valuation *= 1.25;
  if (lot.event?.id === 'cosmic_cash') valuation += 6;
  if (lot.event?.id === 'double_value') valuation += 5;

  // Need cards badly if < 3 owned!
  if (ai.cards.length < 3 && remainingLots <= 4) {
    valuation += 14;
  }

  // Budget pacing
  const avgBudgetLeft = ai.credits / Math.max(1, Math.min(remainingLots, 4));
  const styleMult =
    style === 'AGGRESSIVE' ? 1.18 : style === 'SNIPER' ? 0.96 : style === 'SYNERGY' ? 1.05 : 1.0;

  let maxWilling = Math.min(ai.credits, Math.floor(valuation * styleMult));
  if (ai.cards.length >= 4 && !lot.isMystery && card.power < 82) {
    maxWilling = Math.min(maxWilling, Math.floor(avgBudgetLeft * 0.65));
  }

  // If AI already holds strong team, save cash for final cards
  if (remainingLots >= 3 && minBid > ai.credits * 0.72 && ai.cards.length >= 2) {
    return { action: 'PASS' };
  }

  if (minBid > maxWilling) {
    return { action: 'PASS' };
  }

  // Sniper waits until lower clock sometimes
  const timeLeft = lot.timerEndsAt - Date.now();
  if (style === 'SNIPER' && timeLeft > 5500 && Math.random() < 0.72) {
    return { action: 'WAIT' };
  }

  // Slight organic jump occasionally
  let bidAmt = minBid;
  if (style === 'AGGRESSIVE' && minBid + 3 <= maxWilling && Math.random() < 0.35) {
    bidAmt = minBid + (Math.random() < 0.5 ? 2 : 3);
  }
  return { action: 'BID', amount: Math.min(ai.credits, bidAmt) };
}

export function resolveLaneClash(
  playerA: PlayerState,
  playerB: PlayerState,
  laneIndex: number,
  seedOffset = 0
): LaneClashBreakdown {
  const arena = ARENAS[laneIndex];
  const cardAId = playerA.lineup[laneIndex] || null;
  const cardBId = playerB.lineup[laneIndex] || null;
  const cardA = cardAId ? CARD_MAP[cardAId] : null;
  const cardB = cardBId ? CARD_MAP[cardBId] : null;

  const ownedA = playerA.cards.find((c) => c.cardId === cardAId);
  const ownedB = playerB.cards.find((c) => c.cardId === cardBId);
  const relicA = ownedA?.relicId ? RELIC_MAP[ownedA.relicId] : null;
  const relicB = ownedB?.relicId ? RELIC_MAP[ownedB.relicId] : null;

  const notesA: string[] = [];
  const notesB: string[] = [];

  let pwrA = cardA ? cardA.power : 0;
  let pwrB = cardB ? cardB.power : 0;

  // Deterministic pseudo-random helper for Deadpool wildcard
  const pseudo = (seed: number) => {
    const x = Math.sin(seed * 91.345 + laneIndex * 17.7 + seedOffset) * 43758.5453;
    return x - Math.floor(x);
  };

  // Immunity checks
  const immuneA =
    cardA?.id === 'captain_america' ||
    cardA?.id === 'silver_surfer' ||
    relicA?.id === 'space_stone' ||
    computeFactionCounts(playerA.lineup).MYSTIC >= 2;
  const immuneB =
    cardB?.id === 'captain_america' ||
    cardB?.id === 'silver_surfer' ||
    relicB?.id === 'space_stone' ||
    computeFactionCounts(playerB.lineup).MYSTIC >= 2;

  const applySide = (
    selfCard: typeof cardA,
    foeCard: typeof cardB,
    selfPlayer: PlayerState,
    selfRelic: typeof relicA,
    foeImmune: boolean,
    notes: string[],
    isA: boolean
  ): { deltaSelf: number; deltaFoe: number; creditSteal: number } => {
    if (!selfCard) return { deltaSelf: 0, deltaFoe: 0, creditSteal: 0 };
    let deltaSelf = 0;
    let deltaFoe = 0;
    let creditSteal = 0;

    // Arena bonus
    if (arena.bonusFaction.includes(selfCard.faction)) {
      deltaSelf += arena.bonusAmount;
      notes.push(`Arena +${arena.bonusAmount}`);
    }

    // Relic bonus
    if (selfRelic?.id === 'power_stone') {
      deltaSelf += 18;
      notes.push('Power Stone +18');
    } else if (selfRelic?.id === 'space_stone') {
      deltaSelf += 10;
      notes.push('Space Stone +10');
    } else if (selfRelic?.id === 'time_stone') {
      deltaSelf += 14;
      notes.push('Time Stone +14');
    } else if (selfRelic?.id === 'soul_stone') {
      const b = selfCard.power < 85 ? 16 : 11;
      deltaSelf += b;
      notes.push(`Soul Stone +${b}`);
    }

    // Lineup faction synergy contribution (per lane share)
    const lineupCounts = computeFactionCounts(selfPlayer.lineup);
    if (lineupCounts[selfCard.faction] >= 2) {
      const s = lineupCounts[selfCard.faction] >= 3 ? 12 : 6;
      deltaSelf += s;
      notes.push(`Synergy +${s}`);
    }

    // Individual Hero Abilities
    switch (selfCard.id) {
      case 'iron_man': {
        const avCount = selfPlayer.lineup.filter((id) => id && CARD_MAP[id]?.faction === 'AVENGERS').length;
        if (avCount >= 2) {
          deltaSelf += 10;
          notes.push('Arc Overload +10');
        }
        break;
      }
      case 'captain_america':
        deltaSelf += 14;
        notes.push('Vibranium Wall +14');
        break;
      case 'hulk': {
        const rage = Math.min(20, selfPlayer.passedCount * 5);
        if (rage > 0) {
          deltaSelf += rage;
          notes.push(`Gamma Rage +${rage}`);
        }
        break;
      }
      case 'war_machine':
        if (arena.id === 'stark_tower') {
          deltaSelf += 12;
          notes.push('Barrage +12');
        }
        break;
      case 'thor':
        if (arena.id === 'asgard_bridge') {
          deltaSelf += 16;
          notes.push('Bifrost +16');
        }
        break;
      case 'captain_marvel':
        if (foeCard?.faction === 'VILLAIN') {
          deltaSelf += 15;
          notes.push('Binary Surge +15');
        }
        break;
      case 'silver_surfer':
        deltaSelf += 8;
        notes.push('Power Cosmic +8');
        break;
      case 'rocket':
        if (foeCard?.faction === 'MYSTIC') {
          deltaSelf += 14;
          notes.push('Ordnance +14');
        }
        break;
      case 'doctor_strange':
        if (arena.id === 'sanctum') {
          deltaSelf += 12;
          notes.push('Time Loop +12');
        } else {
          deltaSelf += 6;
          notes.push('Time Loop +6');
        }
        break;
      case 'scarlet_witch':
        if (foeCard && !foeImmune) {
          deltaFoe -= 14;
          notes.push('Chaos Hex -14');
        }
        break;
      case 'ghost_rider':
        if (foeCard) {
          const stare = Math.round(foeCard.atk / 6);
          deltaSelf += stare;
          notes.push(`Penance +${stare}`);
        }
        break;
      case 'wong':
        deltaSelf += 9;
        notes.push('Portal Guard +9');
        break;
      case 'wolverine':
        deltaSelf += 11;
        notes.push('Healing +11');
        break;
      case 'magneto':
        if (foeCard?.faction === 'AVENGERS' && !foeImmune) {
          deltaFoe -= 14;
          notes.push('Magnetic -14');
        }
        break;
      case 'storm':
        if (arena.id === 'asgard_bridge') {
          deltaSelf += 12;
          notes.push('Tempest +12');
        }
        break;
      case 'deadpool': {
        const wild = 6 + Math.floor(pseudo((isA ? 11 : 23) + selfPlayer.credits) * 13);
        deltaSelf += wild;
        notes.push(`4th Wall +${wild}`);
        break;
      }
      case 'spider_man':
        if (foeCard && !foeImmune) {
          deltaSelf += 5;
          deltaFoe -= 5;
          notes.push('Web Snare ±5');
        }
        break;
      case 'black_panther':
        if (foeCard) {
          const kinetic = Math.round(foeCard.atk * 0.16);
          deltaSelf += kinetic;
          notes.push(`Kinetic +${kinetic}`);
        }
        break;
      case 'venom': {
        const allies = selfPlayer.lineup.filter(
          (id) => id && id !== selfCard.id && (CARD_MAP[id]?.faction === 'VILLAIN' || CARD_MAP[id]?.faction === 'STREET')
        ).length;
        if (allies > 0) {
          deltaSelf += allies * 10;
          notes.push(`Symbiote +${allies * 10}`);
        }
        break;
      }
      case 'thanos':
        if (foeCard && !foeImmune) {
          const snap = Math.round(foeCard.power * 0.12);
          deltaFoe -= snap;
          notes.push(`SNAP -${snap}`);
        }
        break;
      case 'doctor_doom':
        deltaSelf += 10;
        creditSteal = 5;
        notes.push('Doom Reign +10');
        break;
      case 'loki':
        if (foeCard && !foeImmune) {
          deltaFoe -= 12;
          notes.push('Illusion -12');
        }
        break;
      case 'black_widow':
        creditSteal = 6;
        break;
    }

    return { deltaSelf, deltaFoe, creditSteal };
  };

  const resA = applySide(cardA, cardB, playerA, relicA, immuneB, notesA, true);
  const resB = applySide(cardB, cardA, playerB, relicB, immuneA, notesB, false);

  pwrA = Math.max(0, pwrA + resA.deltaSelf + resB.deltaFoe);
  pwrB = Math.max(0, pwrB + resB.deltaSelf + resA.deltaFoe);

  const winnerId: string | 'DRAW' =
    pwrA > pwrB ? playerA.id : pwrB > pwrA ? playerB.id : 'DRAW';

  const vfxCard = (winnerId === playerA.id ? cardA : cardB) || cardA || cardB;
  const vfxTag = vfxCard?.faction || 'COSMIC';

  return {
    laneIndex,
    arenaId: arena.id,
    playerAId: playerA.id,
    playerBId: playerB.id,
    cardAId,
    cardBId,
    powerA: pwrA,
    powerB: pwrB,
    bonusNotesA: notesA,
    bonusNotesB: notesB,
    winnerId,
    creditStealA: winnerId === playerA.id ? resA.creditSteal : 0,
    creditStealB: winnerId === playerB.id ? resB.creditSteal : 0,
    vfxTag
  };
}

export function buildTournamentMatchups(room: RoomState): MatchupResult[] {
  const players = room.players;
  const results: MatchupResult[] = [];
  let idx = 0;

  // Every player faces a rival in a crisp round-robin (or capped for 5-6 players to keep pacing snappy!)
  const pairs: [PlayerState, PlayerState][] = [];
  if (players.length === 2) {
    pairs.push([players[0], players[1]]);
  } else if (players.length <= 4) {
    for (let i = 0; i < players.length; i++) {
      for (let j = i + 1; j < players.length; j++) {
        pairs.push([players[i], players[j]]);
      }
    }
  } else {
    // 5-6 players: each player plays 2 high-stakes clashes against neighbors
    for (let i = 0; i < players.length; i++) {
      const p1 = players[i];
      const p2 = players[(i + 1) % players.length];
      pairs.push([p1, p2]);
    }
  }

  for (const [pA, pB] of pairs) {
    const lanes: LaneClashBreakdown[] = [];
    let laneWinsA = 0;
    let laneWinsB = 0;
    for (let lane = 0; lane < 3; lane++) {
      const breakdown = resolveLaneClash(pA, pB, lane, idx * 7);
      lanes.push(breakdown);
      if (breakdown.winnerId === pA.id) laneWinsA++;
      else if (breakdown.winnerId === pB.id) laneWinsB++;
    }
    const matchWinnerId: string | 'DRAW' =
      laneWinsA > laneWinsB ? pA.id : laneWinsB > laneWinsA ? pB.id : 'DRAW';
    results.push({
      roundIndex: idx++,
      playerAId: pA.id,
      playerBId: pB.id,
      lanes,
      laneWinsA,
      laneWinsB,
      matchWinnerId
    });
  }

  return results;
}

export function computeFinalStandings(room: RoomState): FinalStanding[] {
  const winMap: Record<string, number> = {};
  const laneWinMap: Record<string, number> = {};
  const scoreMap: Record<string, number> = {};
  for (const p of room.players) {
    winMap[p.id] = 0;
    laneWinMap[p.id] = 0;
    scoreMap[p.id] = p.battleScore;
  }

  for (const m of room.matchups) {
    for (const l of m.lanes) {
      if (l.winnerId !== 'DRAW') {
        laneWinMap[l.winnerId] = (laneWinMap[l.winnerId] || 0) + 1;
        scoreMap[l.winnerId] = (scoreMap[l.winnerId] || 0) + 25;
      } else {
        scoreMap[m.playerAId] = (scoreMap[m.playerAId] || 0) + 10;
        scoreMap[m.playerBId] = (scoreMap[m.playerBId] || 0) + 10;
      }
      if (l.creditStealA > 0) {
        const a = room.players.find((p) => p.id === m.playerAId);
        if (a) a.credits += l.creditStealA;
      }
      if (l.creditStealB > 0) {
        const b = room.players.find((p) => p.id === m.playerBId);
        if (b) b.credits += l.creditStealB;
      }
    }
    if (m.matchWinnerId !== 'DRAW') {
      winMap[m.matchWinnerId] = (winMap[m.matchWinnerId] || 0) + 1;
      scoreMap[m.matchWinnerId] = (scoreMap[m.matchWinnerId] || 0) + 45;
    }
  }

  const standings: FinalStanding[] = room.players.map((p) => {
    const activeIds = p.lineup.filter((id): id is string => Boolean(id));
    const teamPower = activeIds.reduce((sum, id) => sum + (CARD_MAP[id]?.power || 0), 0);
    const syn = computeSynergySummary(p.cards.map((c) => c.cardId));
    const bargainBonus = Math.max(0, Math.round(p.bargainValue * 1.4));
    const creditBonus = Math.round(p.credits * 1.5);
    const totalScore = Math.round((scoreMap[p.id] || 0) + teamPower * 0.5 + syn.totalBonus * 1.2 + bargainBonus + creditBonus);

    const awards: string[] = [];
    if (p.spent >= room.settings.startingCredits * 0.85) awards.push('HIGH ROLLER');
    if (syn.activeBadges.length >= 1) awards.push('SYNERGY MASTER');
    if (p.bargainValue >= 18) awards.push('BARGAIN HUNTER');
    if (p.credits >= 25) awards.push('VAULT TYCOON');

    return {
      playerId: p.id,
      name: p.name,
      avatarColor: p.avatarColor,
      avatarGlyph: p.avatarGlyph,
      isAI: p.isAI,
      battleScore: scoreMap[p.id] || 0,
      teamPower,
      creditsLeft: p.credits,
      synergyBonus: syn.totalBonus,
      bargainBonus,
      totalScore,
      awards,
      rank: 1
    };
  });

  standings.sort((a, b) => b.totalScore - a.totalScore || b.battleScore - a.battleScore);
  standings.forEach((s, idx) => {
    s.rank = idx + 1;
  });
  if (standings[0]) {
    standings[0].awards.unshift('CHAMPION');
  }

  return standings;
}
