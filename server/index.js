import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { Server } from 'socket.io';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, rooms: rooms.size, uptime: Math.round(process.uptime()) });
});

app.use(express.static(DIST_DIR));
app.get('/{*splat}', (_req, res) => {
  res.sendFile(path.join(DIST_DIR, 'index.html'));
});

// Authoritative minimal card table matching src/game/cards.ts
const CARDS = {
  iron_man: { id: 'iron_man', name: 'IRON MAN', faction: 'AVENGERS', rarity: 'LEGENDARY', power: 94, atk: 96, def: 88, tec: 98, baseBid: 18 },
  captain_america: { id: 'captain_america', name: 'CAPTAIN AMERICA', faction: 'AVENGERS', rarity: 'EPIC', power: 86, atk: 80, def: 95, tec: 82, baseBid: 14 },
  hulk: { id: 'hulk', name: 'HULK', faction: 'AVENGERS', rarity: 'LEGENDARY', power: 93, atk: 99, def: 94, tec: 42, baseBid: 17 },
  black_widow: { id: 'black_widow', name: 'BLACK WIDOW', faction: 'AVENGERS', rarity: 'RARE', power: 76, atk: 78, def: 70, tec: 84, baseBid: 9 },
  war_machine: { id: 'war_machine', name: 'WAR MACHINE', faction: 'AVENGERS', rarity: 'RARE', power: 79, atk: 85, def: 82, tec: 78, baseBid: 10 },
  thor: { id: 'thor', name: 'THOR', faction: 'COSMIC', rarity: 'LEGENDARY', power: 95, atk: 97, def: 92, tec: 85, baseBid: 19 },
  captain_marvel: { id: 'captain_marvel', name: 'CAPTAIN MARVEL', faction: 'COSMIC', rarity: 'LEGENDARY', power: 92, atk: 94, def: 88, tec: 90, baseBid: 16 },
  silver_surfer: { id: 'silver_surfer', name: 'SILVER SURFER', faction: 'COSMIC', rarity: 'EPIC', power: 89, atk: 84, def: 90, tec: 95, baseBid: 15 },
  star_lord: { id: 'star_lord', name: 'STAR-LORD', faction: 'COSMIC', rarity: 'COMMON', power: 70, atk: 72, def: 64, tec: 78, baseBid: 7 },
  rocket: { id: 'rocket', name: 'ROCKET', faction: 'COSMIC', rarity: 'COMMON', power: 68, atk: 76, def: 56, tec: 88, baseBid: 7 },
  doctor_strange: { id: 'doctor_strange', name: 'DOCTOR STRANGE', faction: 'MYSTIC', rarity: 'LEGENDARY', power: 91, atk: 84, def: 88, tec: 99, baseBid: 17 },
  scarlet_witch: { id: 'scarlet_witch', name: 'SCARLET WITCH', faction: 'MYSTIC', rarity: 'MYTHIC', power: 97, atk: 98, def: 80, tec: 99, baseBid: 22 },
  ghost_rider: { id: 'ghost_rider', name: 'GHOST RIDER', faction: 'MYSTIC', rarity: 'EPIC', power: 84, atk: 90, def: 82, tec: 72, baseBid: 13 },
  wong: { id: 'wong', name: 'WONG', faction: 'MYSTIC', rarity: 'COMMON', power: 71, atk: 64, def: 76, tec: 84, baseBid: 7 },
  wolverine: { id: 'wolverine', name: 'WOLVERINE', faction: 'MUTANTS', rarity: 'EPIC', power: 87, atk: 93, def: 88, tec: 58, baseBid: 14 },
  magneto: { id: 'magneto', name: 'MAGNETO', faction: 'MUTANTS', rarity: 'LEGENDARY', power: 90, atk: 92, def: 89, tec: 91, baseBid: 16 },
  storm: { id: 'storm', name: 'STORM', faction: 'MUTANTS', rarity: 'RARE', power: 80, atk: 82, def: 74, tec: 86, baseBid: 10 },
  deadpool: { id: 'deadpool', name: 'DEADPOOL', faction: 'MUTANTS', rarity: 'RARE', power: 78, atk: 84, def: 76, tec: 65, baseBid: 9 },
  spider_man: { id: 'spider_man', name: 'SPIDER-MAN', faction: 'STREET', rarity: 'EPIC', power: 88, atk: 84, def: 84, tec: 92, baseBid: 15 },
  black_panther: { id: 'black_panther', name: 'BLACK PANTHER', faction: 'STREET', rarity: 'EPIC', power: 85, atk: 86, def: 90, tec: 86, baseBid: 14 },
  venom: { id: 'venom', name: 'VENOM', faction: 'STREET', rarity: 'RARE', power: 83, atk: 90, def: 82, tec: 60, baseBid: 11 },
  thanos: { id: 'thanos', name: 'THANOS', faction: 'VILLAIN', rarity: 'MYTHIC', power: 98, atk: 99, def: 96, tec: 92, baseBid: 24 },
  doctor_doom: { id: 'doctor_doom', name: 'DOCTOR DOOM', faction: 'VILLAIN', rarity: 'MYTHIC', power: 96, atk: 94, def: 95, tec: 99, baseBid: 22 },
  loki: { id: 'loki', name: 'LOKI', faction: 'VILLAIN', rarity: 'EPIC', power: 84, atk: 78, def: 74, tec: 96, baseBid: 13 }
};

const CARD_LIST = Object.values(CARDS);

const ARENAS = [
  { id: 'stark_tower', name: 'STARK TOWER', shortName: 'STARK TOWER', subtitle: 'Avengers & Street +10 PWR', bonusFaction: ['AVENGERS', 'STREET'], bonusStat: 'ATK', bonusAmount: 10, accentHex: '#38bdf8' },
  { id: 'asgard_bridge', name: 'ASGARD BRIDGE', shortName: 'ASGARD BRIDGE', subtitle: 'Cosmic & Mutants +10 PWR', bonusFaction: ['COSMIC', 'MUTANTS'], bonusStat: 'DEF', bonusAmount: 10, accentHex: '#f59e0b' },
  { id: 'sanctum', name: 'SANCTUM SANCTORUM', shortName: 'SANCTUM', subtitle: 'Mystic & Villain +10 PWR', bonusFaction: ['MYSTIC', 'VILLAIN'], bonusStat: 'TEC', bonusAmount: 10, accentHex: '#f43f5e' }
];

const RELICS = {
  power_stone: { cost: 10, bonus: 18 },
  space_stone: { cost: 8, bonus: 10 },
  time_stone: { cost: 9, bonus: 14 },
  soul_stone: { cost: 7, bonus: 11 }
};

const EVENTS = [
  { id: 'discount', name: 'SHIELD SUBSIDY', badge: '30% REBATE', description: 'Winner gets 30% of final bid refunded!', colorHex: '#38bdf8' },
  { id: 'double_value', name: 'MULTIVERSE SURGE', badge: 'BONUS PWR', description: 'Winner earns +8 bonus Clash score!', colorHex: '#fbbf24' },
  { id: 'high_stakes', name: 'COLLECTOR TAX', badge: 'TAX FREE', description: 'Quick sniping enabled!', colorHex: '#f43f5e' },
  { id: 'cosmic_cash', name: 'VIBRANIUM DROP', badge: '+8M BONUS', description: 'Winner gets +8M bonus Credits!', colorHex: '#10b981' }
];

const AI_ROSTER = [
  { name: 'JARVIS-AI', glyph: '⚡', color: '#38bdf8', style: 'SYNERGY' },
  { name: 'DOOM-BOT', glyph: '👑', color: '#10b981', style: 'AGGRESSIVE' },
  { name: 'LOKI-BOT', glyph: '🔥', color: '#f59e0b', style: 'SNIPER' },
  { name: 'FURY-AI', glyph: '🛡️', color: '#f43f5e', style: 'BALANCED' },
  { name: 'ULTRON-X', glyph: '💀', color: '#94a3b8', style: 'AGGRESSIVE' }
];

const rooms = new Map();
const socketToRoom = new Map();
const aiTimers = new Map();

const shuffle = (arr) => {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
};

function buildDeck(total) {
  const hi = shuffle(CARD_LIST.filter((c) => c.rarity === 'MYTHIC' || c.rarity === 'LEGENDARY'));
  const ep = shuffle(CARD_LIST.filter((c) => c.rarity === 'EPIC'));
  const lo = shuffle(CARD_LIST.filter((c) => c.rarity === 'RARE' || c.rarity === 'COMMON'));
  const finale = hi.shift();
  const opener = ep.shift();
  const pool = shuffle([...hi.slice(0, Math.max(2, Math.floor(total * 0.35))), ...ep.slice(0, Math.max(2, Math.floor(total * 0.35))), ...lo]);
  const out = [opener.id];
  for (const c of pool) {
    if (out.length >= total - 1) break;
    if (!out.includes(c.id) && c.id !== finale.id) out.push(c.id);
  }
  if (out.length < total && finale) out.push(finale.id);
  return out.slice(0, total);
}

function broadcast(room) {
  io.to(room.roomCode).emit('room:state', room);
}

function fireEvent(room, type, data = {}) {
  io.to(room.roomCode).emit('room:event', { type, data });
}

function pushChat(room, text, sender = 'VAULT', color = '#fbbf24', isSystem = true) {
  room.chat.unshift({ id: `s-${Date.now()}-${Math.random()}`, sender, color, text, isSystem, timestamp: Date.now() });
  room.chat = room.chat.slice(0, 30);
}

function factionCounts(ids) {
  const map = { AVENGERS: 0, COSMIC: 0, MYSTIC: 0, MUTANTS: 0, STREET: 0, VILLAIN: 0 };
  for (const id of ids) {
    if (id && CARDS[id]) map[CARDS[id].faction]++;
  }
  return map;
}

function autoLineup(player) {
  const sorted = [...player.cards].sort((a, b) => CARDS[b.cardId].power - CARDS[a.cardId].power);
  const picks = [null, null, null];
  const used = new Set();
  for (let i = 0; i < 3; i++) {
    const arena = ARENAS[i];
    let best = null;
    let bestScore = -1;
    for (const oc of sorted) {
      if (used.has(oc.cardId)) continue;
      const card = CARDS[oc.cardId];
      const sc = card.power + (arena.bonusFaction.includes(card.faction) ? arena.bonusAmount : 0);
      if (sc > bestScore) { bestScore = sc; best = oc.cardId; }
    }
    if (best) { picks[i] = best; used.add(best); }
  }
  return picks;
}

function startLot(room, idx) {
  const cardId = room.deckOrder[idx];
  const card = CARDS[cardId];
  const isMystery = room.settings.mysteryLots && idx >= 2 && idx < room.deckOrder.length - 1 && (idx === 4 || Math.random() < 0.22);
  const event = room.settings.multiverseEvents && idx > 0 && idx % 3 === 2 ? EVENTS[idx % EVENTS.length] : null;
  const dur = room.settings.bidTimerSeconds * 1000;
  room.phase = 'AUCTION_INTRO';
  room.activeLot = {
    round: idx + 1,
    totalRounds: room.deckOrder.length,
    cardId,
    isMystery,
    revealed: !isMystery,
    event,
    currentBid: Math.max(4, Math.floor(card.baseBid * 0.6)),
    highestBidderId: null,
    highestBidderName: null,
    minIncrement: 1,
    timerEndsAt: Date.now() + dur,
    timerDurationMs: dur,
    passedPlayerIds: [],
    bidHistory: [],
    soldToId: null,
    soldPrice: 0,
    goingStage: 0
  };
  fireEvent(room, 'LOT_INTRO', { round: idx + 1, cardId, isMystery });
  broadcast(room);
  const token = room.phaseToken;
  setTimeout(() => {
    const r = rooms.get(room.roomCode);
    if (!r || r.phaseToken !== token || !r.activeLot) return;
    r.phase = 'AUCTION_BID';
    r.activeLot.timerEndsAt = Date.now() + dur;
    broadcast(r);
  }, 1600);
}

function concludeLot(room) {
  if (!room.activeLot || room.phase !== 'AUCTION_BID') return;
  const lot = room.activeLot;
  lot.revealed = true;
  const card = CARDS[lot.cardId];
  const winner = lot.highestBidderId ? room.players.find((p) => p.id === lot.highestBidderId) : null;
  let bonusText = '';
  if (winner) {
    const price = Math.min(winner.credits, lot.currentBid);
    winner.credits -= price;
    winner.spent += price;
    winner.cards.push({ cardId: lot.cardId, paid: price, roundWon: lot.round });
    winner.bargainValue += Math.max(-10, card.baseBid * 1.4 - price);
    if (card.id === 'star_lord') { winner.credits += 5; bonusText = '+5M Bluff Refund!'; }
    if (lot.event?.id === 'discount') { const ref = Math.floor(price * 0.3); winner.credits += ref; bonusText += ` +${ref}M Rebate!`; }
    else if (lot.event?.id === 'cosmic_cash') { winner.credits += 8; bonusText += ' +8M Drop!'; }
    else if (lot.event?.id === 'double_value') { winner.battleScore += 8; bonusText += ' +8 Surge!'; }
    lot.soldToId = winner.id;
    lot.soldPrice = price;
    pushChat(room, `${winner.name} WON ${card.name} for ${price}M! ${bonusText}`.trim());
  } else {
    pushChat(room, `${card.name} went UNSOLD to the Vault.`);
  }
  room.phase = 'AUCTION_SOLD';
  fireEvent(room, 'LOT_SOLD', { winnerId: winner?.id || null, winnerName: winner?.name || null, cardId: lot.cardId, price: lot.soldPrice, bonusText });
  broadcast(room);

  const token = room.phaseToken;
  const nextIdx = lot.round;
  setTimeout(() => {
    const r = rooms.get(room.roomCode);
    if (!r || r.phaseToken !== token) return;
    if (nextIdx < r.deckOrder.length) startLot(r, nextIdx);
    else startFormation(r);
  }, 2700);
}

function startFormation(room) {
  room.phase = 'FORMATION';
  room.formationEndsAt = Date.now() + 45000;
  room.formationReadyIds = [];
  for (const p of room.players) {
    p.lineup = autoLineup(p);
    if (p.isAI) {
      if (p.credits >= 10 && p.lineup[0]) {
        const oc = p.cards.find((c) => c.cardId === p.lineup[0]);
        if (oc) { oc.relicId = 'power_stone'; p.credits -= 10; p.relicsBought.push('power_stone'); }
      }
      room.formationReadyIds.push(p.id);
    }
  }
  fireEvent(room, 'FORMATION_START', {});
  broadcast(room);
}

function resolveLane(pA, pB, laneIdx, seed) {
  const arena = ARENAS[laneIdx];
  const cardAId = pA.lineup[laneIdx] || null;
  const cardBId = pB.lineup[laneIdx] || null;
  const cA = cardAId ? CARDS[cardAId] : null;
  const cB = cardBId ? CARDS[cardBId] : null;
  const rA = pA.cards.find((c) => c.cardId === cardAId)?.relicId;
  const rB = pB.cards.find((c) => c.cardId === cardBId)?.relicId;

  const side = (selfC, foeC, selfP, relicId, foeImm, notes) => {
    if (!selfC) return { ds: 0, df: 0, steal: 0 };
    let ds = 0, df = 0, steal = 0;
    if (arena.bonusFaction.includes(selfC.faction)) { ds += arena.bonusAmount; notes.push(`Arena +${arena.bonusAmount}`); }
    if (relicId && RELICS[relicId]) { ds += RELICS[relicId].bonus; notes.push(`Relic +${RELICS[relicId].bonus}`); }
    const fc = factionCounts(selfP.lineup);
    if (fc[selfC.faction] >= 2) { const b = fc[selfC.faction] >= 3 ? 12 : 6; ds += b; notes.push(`Synergy +${b}`); }
    if (selfC.id === 'captain_america') { ds += 14; notes.push('Wall +14'); }
    if (selfC.id === 'thor' && arena.id === 'asgard_bridge') { ds += 16; notes.push('Bifrost +16'); }
    if (selfC.id === 'doctor_strange') { const b = arena.id === 'sanctum' ? 12 : 6; ds += b; notes.push(`Time +${b}`); }
    if (selfC.id === 'scarlet_witch' && foeC && !foeImm) { df -= 14; notes.push('Chaos -14'); }
    if (selfC.id === 'thanos' && foeC && !foeImm) { const s = Math.round(foeC.power * 0.12); df -= s; notes.push(`SNAP -${s}`); }
    if (selfC.id === 'hulk') { const b = Math.min(20, selfP.passedCount * 5); if (b) { ds += b; notes.push(`Rage +${b}`); } }
    if (selfC.id === 'wolverine') { ds += 11; notes.push('Heal +11'); }
    if (selfC.id === 'doctor_doom') { ds += 10; steal = 5; notes.push('Doom +10'); }
    if (selfC.id === 'loki' && foeC && !foeImm) { df -= 12; notes.push('Illusion -12'); }
    if (selfC.id === 'spider_man' && foeC && !foeImm) { ds += 5; df -= 5; notes.push('Web ±5'); }
    if (selfC.id === 'black_panther' && foeC) { const k = Math.round(foeC.atk * 0.16); ds += k; notes.push(`Kinetic +${k}`); }
    if (selfC.id === 'deadpool') { const w = 6 + ((seed + selfP.credits) % 13); ds += w; notes.push(`Chaos +${w}`); }
    if (selfC.id === 'black_widow') steal = 6;
    if (selfC.id === 'captain_marvel' && foeC?.faction === 'VILLAIN') { ds += 15; notes.push('Binary +15'); }
    return { ds, df, steal };
  };

  const immA = cA?.id === 'captain_america' || cA?.id === 'silver_surfer' || rA === 'space_stone' || factionCounts(pA.lineup).MYSTIC >= 2;
  const immB = cB?.id === 'captain_america' || cB?.id === 'silver_surfer' || rB === 'space_stone' || factionCounts(pB.lineup).MYSTIC >= 2;
  const notesA = [];
  const notesB = [];
  const sA = side(cA, cB, pA, rA, immB, notesA);
  const sB = side(cB, cA, pB, rB, immA, notesB);
  const powerA = Math.max(0, (cA?.power || 0) + sA.ds + sB.df);
  const powerB = Math.max(0, (cB?.power || 0) + sB.ds + sA.df);
  const winnerId = powerA > powerB ? pA.id : powerB > powerA ? pB.id : 'DRAW';
  return {
    laneIndex: laneIdx, arenaId: arena.id, playerAId: pA.id, playerBId: pB.id,
    cardAId, cardBId, powerA, powerB, bonusNotesA: notesA, bonusNotesB: notesB,
    winnerId, creditStealA: winnerId === pA.id ? sA.steal : 0, creditStealB: winnerId === pB.id ? sB.steal : 0,
    vfxTag: (winnerId === pA.id ? cA?.faction : cB?.faction) || 'COSMIC'
  };
}

function startBattle(room) {
  const players = room.players;
  const pairs = [];
  if (players.length <= 4) {
    for (let i = 0; i < players.length; i++) for (let j = i + 1; j < players.length; j++) pairs.push([players[i], players[j]]);
  } else {
    for (let i = 0; i < players.length; i++) pairs.push([players[i], players[(i + 1) % players.length]]);
  }
  room.matchups = pairs.map(([pA, pB], roundIndex) => {
    const lanes = [0, 1, 2].map((l) => resolveLane(pA, pB, l, roundIndex * 7 + l));
    const laneWinsA = lanes.filter((x) => x.winnerId === pA.id).length;
    const laneWinsB = lanes.filter((x) => x.winnerId === pB.id).length;
    return { roundIndex, playerAId: pA.id, playerBId: pB.id, lanes, laneWinsA, laneWinsB, matchWinnerId: laneWinsA > laneWinsB ? pA.id : laneWinsB > laneWinsA ? pB.id : 'DRAW' };
  });
  room.phase = 'BATTLE_INTRO';
  room.activeMatchupIndex = 0;
  room.activeLaneIndex = -1;
  fireEvent(room, 'BATTLE_INTRO', {});
  broadcast(room);
  const token = room.phaseToken;
  setTimeout(() => advanceLane(room, token, 0, 0), 1700);
}

function advanceLane(room, token, mIdx, lIdx) {
  const r = rooms.get(room.roomCode);
  if (!r || r.phaseToken !== token) return;
  if (mIdx >= r.matchups.length) return finishRoom(r);
  r.phase = 'BATTLE_ROUND';
  r.activeMatchupIndex = mIdx;
  r.activeLaneIndex = lIdx;
  fireEvent(r, 'LANE_CLASH', { matchIdx: mIdx, laneIdx: lIdx, lane: r.matchups[mIdx].lanes[lIdx] });
  broadcast(r);
  setTimeout(() => {
    if (lIdx + 1 < 3) advanceLane(r, token, mIdx, lIdx + 1);
    else advanceLane(r, token, mIdx + 1, 0);
  }, 2300);
}

function finishRoom(room) {
  const scoreMap = {};
  for (const p of room.players) scoreMap[p.id] = p.battleScore;
  for (const m of room.matchups) {
    for (const l of m.lanes) {
      if (l.winnerId !== 'DRAW') scoreMap[l.winnerId] = (scoreMap[l.winnerId] || 0) + 25;
      else { scoreMap[m.playerAId] += 10; scoreMap[m.playerBId] += 10; }
      if (l.creditStealA) { const a = room.players.find((p) => p.id === m.playerAId); if (a) a.credits += l.creditStealA; }
      if (l.creditStealB) { const b = room.players.find((p) => p.id === m.playerBId); if (b) b.credits += l.creditStealB; }
    }
    if (m.matchWinnerId !== 'DRAW') scoreMap[m.matchWinnerId] = (scoreMap[m.matchWinnerId] || 0) + 45;
  }
  room.standings = room.players.map((p) => {
    const teamPower = p.lineup.reduce((s, id) => s + (id && CARDS[id] ? CARDS[id].power : 0), 0);
    const fc = factionCounts(p.cards.map((c) => c.cardId));
    const synBonus = Object.values(fc).reduce((s, n) => s + (n >= 3 ? 30 : n === 2 ? 12 : 0), 0);
    const bargainBonus = Math.max(0, Math.round(p.bargainValue * 1.4));
    const totalScore = Math.round(scoreMap[p.id] + teamPower * 0.5 + synBonus * 1.2 + bargainBonus + p.credits * 1.5);
    const awards = [];
    if (p.spent >= room.settings.startingCredits * 0.85) awards.push('HIGH ROLLER');
    if (synBonus >= 12) awards.push('SYNERGY MASTER');
    if (p.bargainValue >= 18) awards.push('BARGAIN HUNTER');
    return {
      playerId: p.id, name: p.name, avatarColor: p.avatarColor, avatarGlyph: p.avatarGlyph,
      isAI: p.isAI, battleScore: scoreMap[p.id], teamPower, creditsLeft: p.credits,
      synergyBonus: synBonus, bargainBonus, totalScore, awards, rank: 1
    };
  }).sort((a, b) => b.totalScore - a.totalScore);
  room.standings.forEach((s, i) => (s.rank = i + 1));
  if (room.standings[0]) room.standings[0].awards.unshift('CHAMPION');
  room.phase = 'VICTORY';
  fireEvent(room, 'VICTORY', { standings: room.standings });
  broadcast(room);
}

function applyBid(room, playerId, amount) {
  const lot = room.activeLot;
  if (!lot || room.phase !== 'AUCTION_BID') return;
  const p = room.players.find((x) => x.id === playerId);
  if (!p || lot.passedPlayerIds.includes(playerId) || lot.highestBidderId === playerId) return;
  const minAllowed = lot.highestBidderId ? lot.currentBid + lot.minIncrement : lot.currentBid;
  const clean = Math.floor(amount);
  if (clean < minAllowed || clean > p.credits) return;
  lot.currentBid = clean;
  lot.highestBidderId = p.id;
  lot.highestBidderName = p.name;
  lot.minIncrement = clean >= 35 ? 3 : clean >= 20 ? 2 : 1;
  lot.goingStage = 0;
  lot.bidHistory.unshift({ playerId: p.id, playerName: p.name, amount: clean, timestamp: Date.now() });
  lot.bidHistory = lot.bidHistory.slice(0, 8);
  let sniped = false;
  if (lot.timerEndsAt - Date.now() < 4000) {
    lot.timerEndsAt = Date.now() + 4500;
    lot.timerDurationMs = Math.max(lot.timerDurationMs, 4500);
    sniped = true;
  }
  fireEvent(room, 'BID_PLACED', { playerId: p.id, playerName: p.name, amount: clean, sniped });
  broadcast(room);
}

// Authoritative global tick loop
setInterval(() => {
  const now = Date.now();
  for (const room of rooms.values()) {
    if (room.phase === 'AUCTION_BID' && room.activeLot) {
      const lot = room.activeLot;
      const left = lot.timerEndsAt - now;
      const prev = lot.goingStage;
      lot.goingStage = left <= 1800 && left > 0 ? 2 : left <= 3800 && left > 1800 ? 1 : 0;
      if (lot.goingStage !== prev && lot.goingStage > 0) {
        fireEvent(room, 'GOING_CALL', { stage: lot.goingStage });
        broadcast(room);
      }

      // AI bidders
      for (const p of room.players) {
        if (!p.isAI || lot.highestBidderId === p.id || lot.passedPlayerIds.includes(p.id)) continue;
        const key = `${room.roomCode}:${p.id}`;
        if (now < (aiTimers.get(key) || 0)) continue;
        aiTimers.set(key, now + 1000 + Math.random() * 1400);
        const minBid = lot.highestBidderId ? lot.currentBid + lot.minIncrement : lot.currentBid;
        const card = CARDS[lot.cardId];
        const fc = factionCounts(p.cards.map((c) => c.cardId));
        let val = lot.isMystery ? 20 : card.baseBid * 1.45 + (fc[card.faction] ? 8 : 0);
        if (p.cards.length < 3) val += 10;
        if (minBid > p.credits || minBid > val) {
          lot.passedPlayerIds.push(p.id);
          p.passedCount++;
          const rem = room.players.filter((x) => !lot.passedPlayerIds.includes(x.id) && x.id !== lot.highestBidderId);
          broadcast(room);
          if (rem.length === 0) concludeLot(room);
        } else {
          applyBid(room, p.id, minBid);
          break;
        }
      }

      if (now >= lot.timerEndsAt) concludeLot(room);
    } else if (room.phase === 'FORMATION' && now >= room.formationEndsAt) {
      startBattle(room);
    }
  }
}, 220);

io.on('connection', (socket) => {
  socket.on('room:create', ({ roomCode, name, avatarColor, avatarGlyph }) => {
    const code = String(roomCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || String(Math.floor(1000 + Math.random() * 8999));
    const room = {
      roomCode: code,
      mode: 'SOCKET',
      phase: 'LOBBY',
      settings: { totalRounds: 10, startingCredits: 100, bidTimerSeconds: 12, mysteryLots: true, multiverseEvents: true, maxPlayers: 6 },
      players: [{
        id: socket.id, name: String(name || 'HERO').slice(0, 16), avatarColor: avatarColor || '#38bdf8', avatarGlyph: avatarGlyph || '⚡',
        isAI: false, isHost: true, ready: true, connected: true, credits: 100, spent: 0, passedCount: 0,
        cards: [], lineup: [null, null, null], battleScore: 0, wins: 0, bargainValue: 0, relicsBought: [], seatIndex: 0
      }],
      deckOrder: [], activeLot: null, arenas: ARENAS, formationEndsAt: 0, formationReadyIds: [],
      matchups: [], activeMatchupIndex: 0, activeLaneIndex: -1, standings: [], chat: [], lastEmote: null,
      hostId: socket.id, phaseToken: 1
    };
    rooms.set(code, room);
    socketToRoom.set(socket.id, code);
    socket.join(code);
    pushChat(room, `Room ${code} created! Share code with friends on any phone.`);
    broadcast(room);
  });

  socket.on('room:join', ({ roomCode, name, avatarColor, avatarGlyph }) => {
    const code = String(roomCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const room = rooms.get(code);
    if (!room) return socket.emit('room:error', `Room ${code} not found!`);
    if (room.players.length >= room.settings.maxPlayers) return socket.emit('room:error', 'Room is full!');
    room.players.push({
      id: socket.id, name: String(name || 'HERO').slice(0, 16), avatarColor: avatarColor || '#f59e0b', avatarGlyph: avatarGlyph || '🛡️',
      isAI: false, isHost: false, ready: true, connected: true, credits: room.settings.startingCredits, spent: 0, passedCount: 0,
      cards: [], lineup: [null, null, null], battleScore: 0, wins: 0, bargainValue: 0, relicsBought: [], seatIndex: room.players.length
    });
    socketToRoom.set(socket.id, code);
    socket.join(code);
    pushChat(room, `${name || 'HERO'} entered the Vault!`);
    broadcast(room);
  });

  const withRoom = (fn) => {
    const code = socketToRoom.get(socket.id);
    if (!code) return;
    const room = rooms.get(code);
    if (room) fn(room);
  };

  socket.on('room:settings', (patch) => withRoom((r) => { if (r.hostId === socket.id) { r.settings = { ...r.settings, ...patch }; broadcast(r); } }));
  socket.on('room:add_ai', () => withRoom((r) => {
    if (r.hostId !== socket.id || r.players.length >= r.settings.maxPlayers) return;
    const bot = AI_ROSTER[r.players.filter((p) => p.isAI).length % AI_ROSTER.length];
    r.players.push({
      id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: bot.name, avatarColor: bot.color, avatarGlyph: bot.glyph, isAI: true, aiStyle: bot.style,
      isHost: false, ready: true, connected: true, credits: r.settings.startingCredits, spent: 0, passedCount: 0,
      cards: [], lineup: [null, null, null], battleScore: 0, wins: 0, bargainValue: 0, relicsBought: [], seatIndex: r.players.length
    });
    broadcast(r);
  }));
  socket.on('room:kick', ({ playerId }) => withRoom((r) => {
    if (r.hostId !== socket.id || playerId === r.hostId) return;
    r.players = r.players.filter((p) => p.id !== playerId);
    r.players.forEach((p, idx) => (p.seatIndex = idx));
    broadcast(r);
  }));
  socket.on('room:start', () => withRoom((r) => {
    if (r.hostId !== socket.id) return;
    if (r.players.length < 2) {
      const bot = AI_ROSTER[0];
      r.players.push({
        id: `ai-${Date.now()}`, name: bot.name, avatarColor: bot.color, avatarGlyph: bot.glyph, isAI: true, aiStyle: bot.style,
        isHost: false, ready: true, connected: true, credits: r.settings.startingCredits, spent: 0, passedCount: 0,
        cards: [], lineup: [null, null, null], battleScore: 0, wins: 0, bargainValue: 0, relicsBought: [], seatIndex: r.players.length
      });
    }
    r.phaseToken++;
    r.deckOrder = buildDeck(r.settings.totalRounds);
    r.matchups = []; r.standings = []; r.formationReadyIds = [];
    for (const p of r.players) { p.credits = r.settings.startingCredits; p.spent = 0; p.passedCount = 0; p.cards = []; p.lineup = [null, null, null]; p.battleScore = 0; p.bargainValue = 0; p.relicsBought = []; }
    startLot(r, 0);
  }));
  socket.on('auction:bid', ({ amount }) => withRoom((r) => applyBid(r, socket.id, amount)));
  socket.on('auction:pass', () => withRoom((r) => {
    const lot = r.activeLot;
    if (!lot || r.phase !== 'AUCTION_BID') return;
    if (lot.highestBidderId === socket.id) return;
    if (!lot.passedPlayerIds.includes(socket.id)) {
      lot.passedPlayerIds.push(socket.id);
      const p = r.players.find((x) => x.id === socket.id);
      if (p) p.passedCount++;
    }
    const rem = r.players.filter((x) => !lot.passedPlayerIds.includes(x.id) && x.id !== lot.highestBidderId);
    broadcast(r);
    if (rem.length === 0) concludeLot(r);
  }));
  socket.on('formation:lineup', ({ lineup }) => withRoom((r) => {
    const p = r.players.find((x) => x.id === socket.id);
    if (!p || !Array.isArray(lineup)) return;
    const owned = new Set(p.cards.map((c) => c.cardId));
    p.lineup = [0, 1, 2].map((i) => (owned.has(lineup[i]) ? lineup[i] : null));
    broadcast(r);
  }));
  socket.on('formation:relic', ({ relicId, cardId }) => withRoom((r) => {
    const p = r.players.find((x) => x.id === socket.id);
    const rel = RELICS[relicId];
    if (!p || !rel || p.credits < rel.cost) return;
    const oc = p.cards.find((c) => c.cardId === cardId);
    if (!oc || oc.relicId) return;
    p.credits -= rel.cost; oc.relicId = relicId; p.relicsBought.push(relicId);
    broadcast(r);
  }));
  socket.on('formation:ready', () => withRoom((r) => {
    if (!r.formationReadyIds.includes(socket.id)) r.formationReadyIds.push(socket.id);
    const ready = r.players.every((p) => p.isAI || !p.connected || r.formationReadyIds.includes(p.id));
    broadcast(r);
    if (ready) startBattle(r);
  }));
  socket.on('room:emote', ({ text, color }) => withRoom((r) => {
    const p = r.players.find((x) => x.id === socket.id);
    r.lastEmote = { id: `e-${Date.now()}`, playerId: socket.id, playerName: p?.name || 'HERO', text: String(text || '🔥').slice(0, 14), color: String(color || '#fbbf24'), timestamp: Date.now() };
    fireEvent(r, 'EMOTE', r.lastEmote);
    broadcast(r);
  }));
  socket.on('room:chat', ({ text }) => withRoom((r) => {
    const p = r.players.find((x) => x.id === socket.id);
    pushChat(r, String(text || '').slice(0, 120), p?.name || 'HERO', p?.avatarColor || '#38bdf8', false);
    broadcast(r);
  }));

  socket.on('disconnect', () => {
    const code = socketToRoom.get(socket.id);
    socketToRoom.delete(socket.id);
    if (!code) return;
    const room = rooms.get(code);
    if (!room) return;
    const p = room.players.find((x) => x.id === socket.id);
    if (p) p.connected = false;
    if (room.players.every((x) => x.isAI || !x.connected)) {
      rooms.delete(code);
    } else {
      if (room.hostId === socket.id) {
        const nextHost = room.players.find((x) => !x.isAI && x.connected);
        if (nextHost) { nextHost.isHost = true; room.hostId = nextHost.id; }
      }
      broadcast(room);
    }
  });
});

const PORT = Number(process.env.PORT || 3001);
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Multiverse Auction live server listening on http://localhost:${PORT}`);
});
