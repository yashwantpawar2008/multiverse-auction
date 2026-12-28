import { ARENAS, AVATAR_COLORS, AVATAR_GLYPHS, CARD_MAP, RELIC_MAP } from './cards';
import {
  DEFAULT_SETTINGS,
  applyPass,
  autoBuildLineup,
  buildDeckOrder,
  buildTournamentMatchups,
  calculateAIDecision,
  computeFinalStandings,
  createActiveLot,
  createRoomCode,
  finalizeLotSale,
  validateAndApplyBid
} from './engine';
import type { GameSettings, PlayerProfile, PlayerState, RoomState, TransportMode } from './types';
import { PeerTransport } from '../net/peerTransport';
import { SocketTransport } from '../net/socketTransport';

const AI_ROSTER = [
  { name: 'JARVIS-AI', glyph: '⚡', color: '#38bdf8', style: 'SYNERGY' as const },
  { name: 'DOOM-BOT', glyph: '👑', color: '#10b981', style: 'AGGRESSIVE' as const },
  { name: 'LOKI-BOT', glyph: '🔥', color: '#f59e0b', style: 'SNIPER' as const },
  { name: 'FURY-AI', glyph: '🛡️', color: '#f43f5e', style: 'BALANCED' as const },
  { name: 'ULTRON-X', glyph: '💀', color: '#94a3b8', style: 'AGGRESSIVE' as const }
];

export type RoomEventCallback = (type: string, data: Record<string, unknown>) => void;

export class RoomController {
  public state: RoomState | null = null;
  public myPlayerId = '';
  public activePassTurnId = '';

  private onState: (state: RoomState | null) => void;
  private onEvent: RoomEventCallback;
  private onToast: (msg: string, tone?: 'info' | 'warn' | 'good') => void;
  private profileGetter: () => PlayerProfile;

  private peer: PeerTransport;
  private socket: SocketTransport;
  private tickHandle: number | null = null;
  private phaseTimerHandle: number | null = null;
  private aiCooldowns: Record<string, number> = {};

  constructor(opts: {
    onState: (state: RoomState | null) => void;
    onEvent: RoomEventCallback;
    onToast: (msg: string, tone?: 'info' | 'warn' | 'good') => void;
    profileGetter: () => PlayerProfile;
  }) {
    this.onState = opts.onState;
    this.onEvent = opts.onEvent;
    this.onToast = opts.onToast;
    this.profileGetter = opts.profileGetter;

    this.peer = new PeerTransport({
      onState: (st) => {
        this.state = st;
        this.onState(st);
      },
      onEvent: (t, d) => this.onEvent(t, d),
      onError: (msg) => this.onToast(msg, 'warn'),
      onPlayerJoined: (pl) => this.handlePeerJoin(pl),
      onRemoteAction: (sid, action, payload) => this.handleRemoteAction(sid, action, payload)
    });

    this.socket = new SocketTransport({
      onState: (st) => {
        this.state = st;
        this.onState(st);
      },
      onEvent: (t, d) => this.onEvent(t, d),
      onError: (msg) => this.onToast(msg, 'warn'),
      onDisconnect: () => this.onToast('Disconnected from game server.', 'warn')
    });
  }

  private get isAuthority(): boolean {
    if (!this.state) return false;
    if (this.state.mode === 'SOCKET') return false;
    if (this.state.mode === 'PEER') return this.peer.hosting;
    return true;
  }

  private emitState() {
    if (!this.state) return;
    this.onState(this.state);
    if (this.state.mode === 'PEER' && this.peer.hosting) {
      this.peer.broadcastState(this.state);
    }
  }

  private fireEvent(type: string, data: Record<string, unknown> = {}) {
    this.onEvent(type, data);
    if (this.state?.mode === 'PEER' && this.peer.hosting) {
      this.peer.broadcastEvent(type, data);
    }
  }

  private pushSystemChat(text: string) {
    if (!this.state) return;
    this.state.chat.unshift({
      id: `sys-${Date.now()}-${Math.random()}`,
      sender: 'VAULT',
      color: '#fbbf24',
      text,
      isSystem: true,
      timestamp: Date.now()
    });
    this.state.chat = this.state.chat.slice(0, 30);
  }

  private makeLocalPlayer(id: string, name: string, glyph: string, color: string, isHost: boolean, seatIndex: number): PlayerState {
    return {
      id,
      name,
      avatarColor: color,
      avatarGlyph: glyph,
      isAI: false,
      isHost,
      ready: true,
      connected: true,
      credits: DEFAULT_SETTINGS.startingCredits,
      spent: 0,
      passedCount: 0,
      cards: [],
      lineup: [null, null, null],
      battleScore: 0,
      wins: 0,
      bargainValue: 0,
      relicsBought: [],
      seatIndex
    };
  }

  public stopLoops() {
    if (this.tickHandle !== null) {
      window.clearInterval(this.tickHandle);
      this.tickHandle = null;
    }
    if (this.phaseTimerHandle !== null) {
      window.clearTimeout(this.phaseTimerHandle);
      this.phaseTimerHandle = null;
    }
  }

  public leaveRoom() {
    this.stopLoops();
    this.peer.destroy();
    this.socket.disconnect();
    this.state = null;
    this.activePassTurnId = '';
    this.onState(null);
  }

  public startQuickSolo() {
    this.leaveRoom();
    const prof = this.profileGetter();
    const myId = 'local-me';
    this.myPlayerId = myId;
    this.activePassTurnId = myId;
    const roomCode = createRoomCode();

    const players: PlayerState[] = [
      this.makeLocalPlayer(myId, prof.name, prof.avatarGlyph, prof.avatarColor, true, 0)
    ];

    for (let i = 0; i < 3; i++) {
      const bot = AI_ROSTER[i];
      players.push({
        id: `ai-${i}`,
        name: bot.name,
        avatarColor: bot.color,
        avatarGlyph: bot.glyph,
        isAI: true,
        aiStyle: bot.style,
        isHost: false,
        ready: true,
        connected: true,
        credits: DEFAULT_SETTINGS.startingCredits,
        spent: 0,
        passedCount: 0,
        cards: [],
        lineup: [null, null, null],
        battleScore: 0,
        wins: 0,
        bargainValue: 0,
        relicsBought: [],
        seatIndex: i + 1
      });
    }

    this.state = {
      roomCode,
      mode: 'LOCAL',
      phase: 'LOBBY',
      settings: { ...DEFAULT_SETTINGS, totalRounds: 9 },
      players,
      deckOrder: [],
      activeLot: null,
      arenas: ARENAS,
      formationEndsAt: 0,
      formationReadyIds: [],
      matchups: [],
      activeMatchupIndex: 0,
      activeLaneIndex: 0,
      standings: [],
      chat: [],
      lastEmote: null,
      hostId: myId,
      phaseToken: 1
    };

    this.pushSystemChat('Quick Solo arena ready! Tap START MATCH to begin.');
    this.startGame();
  }

  public startPassAndPlay(count = 2) {
    this.leaveRoom();
    const prof = this.profileGetter();
    const safeCount = Math.min(4, Math.max(2, count));
    const players: PlayerState[] = [];
    for (let i = 0; i < safeCount; i++) {
      players.push(
        this.makeLocalPlayer(
          `pnp-${i}`,
          i === 0 ? prof.name : `PLAYER ${i + 1}`,
          AVATAR_GLYPHS[i % AVATAR_GLYPHS.length],
          AVATAR_COLORS[i % AVATAR_COLORS.length],
          i === 0,
          i
        )
      );
    }
    this.myPlayerId = players[0].id;
    this.activePassTurnId = players[0].id;

    this.state = {
      roomCode: 'LOCAL',
      mode: 'PASS_AND_PLAY',
      phase: 'LOBBY',
      settings: { ...DEFAULT_SETTINGS, totalRounds: 8 },
      players,
      deckOrder: [],
      activeLot: null,
      arenas: ARENAS,
      formationEndsAt: 0,
      formationReadyIds: [],
      matchups: [],
      activeMatchupIndex: 0,
      activeLaneIndex: 0,
      standings: [],
      chat: [],
      lastEmote: null,
      hostId: players[0].id,
      phaseToken: 1
    };
    this.pushSystemChat(`Pass & Play started for ${safeCount} players! Switch bidder seat at top.`);
    this.startGame();
  }

  public async createOnlineRoom() {
    this.leaveRoom();
    const prof = this.profileGetter();
    const code = createRoomCode();

    // Try authoritative Socket.IO server first; seamlessly fallback to PeerJS WebRTC for static hosts!
    try {
      const sid = await this.socket.connect();
      this.myPlayerId = sid;
      this.socket.emit('room:create', {
        roomCode: code,
        name: prof.name,
        avatarColor: prof.avatarColor,
        avatarGlyph: prof.avatarGlyph
      });
      this.onToast('Connected to live multiplayer server!', 'good');
      return;
    } catch {
      // Fallback to PeerJS P2P WebRTC so friends on different phones can play anywhere online!
    }

    try {
      const pid = await this.peer.hostRoom(code);
      this.myPlayerId = pid;
      this.state = {
        roomCode: code,
        mode: 'PEER',
        phase: 'LOBBY',
        settings: { ...DEFAULT_SETTINGS },
        players: [this.makeLocalPlayer(pid, prof.name, prof.avatarGlyph, prof.avatarColor, true, 0)],
        deckOrder: [],
        activeLot: null,
        arenas: ARENAS,
        formationEndsAt: 0,
        formationReadyIds: [],
        matchups: [],
        activeMatchupIndex: 0,
        activeLaneIndex: 0,
        standings: [],
        chat: [],
        lastEmote: null,
        hostId: pid,
        phaseToken: 1
      };
      this.pushSystemChat(`Online P2P Room ${code} created! Share code or QR with friends.`);
      this.emitState();
      this.onToast(`Live room ${code} ready!`, 'good');
    } catch (err) {
      this.onToast((err as Error)?.message || 'Failed to create online room.', 'warn');
    }
  }

  public async joinOnlineRoom(rawCode: string) {
    const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    if (code.length < 3) {
      this.onToast('Enter a valid 4-letter room code.', 'warn');
      return;
    }
    this.leaveRoom();
    const prof = this.profileGetter();

    // Try Socket.IO first
    try {
      const sid = await this.socket.connect();
      this.myPlayerId = sid;
      this.socket.emit('room:join', {
        roomCode: code,
        name: prof.name,
        avatarColor: prof.avatarColor,
        avatarGlyph: prof.avatarGlyph
      });
      return;
    } catch {
      // Fallback to PeerJS WebRTC
    }

    try {
      const pid = await this.peer.joinRoom(code, {
        id: 'pending',
        name: prof.name,
        avatarColor: prof.avatarColor,
        avatarGlyph: prof.avatarGlyph
      });
      this.myPlayerId = pid;
      this.onToast(`Joined live room ${code}!`, 'good');
    } catch (err) {
      this.onToast((err as Error)?.message || `Room ${code} not found.`, 'warn');
    }
  }

  private handlePeerJoin(player: { id: string; name: string; avatarColor: string; avatarGlyph: string }) {
    if (!this.state || !this.peer.hosting) return;
    if (this.state.players.length >= this.state.settings.maxPlayers) {
      this.peer.sendErrorTo(player.id, 'Room is full!');
      return;
    }
    const existing = this.state.players.find((p) => p.id === player.id);
    if (existing) {
      existing.connected = true;
    } else {
      this.state.players.push(
        this.makeLocalPlayer(player.id, player.name, player.avatarGlyph, player.avatarColor, false, this.state.players.length)
      );
      this.pushSystemChat(`${player.name} entered the Vault!`);
    }
    this.emitState();
  }

  private handleRemoteAction(senderId: string, action: string, payload: Record<string, unknown>) {
    if (!this.state || !this.isAuthority) return;
    switch (action) {
      case 'BID':
        this.applyBidInternal(senderId, Number(payload.amount));
        break;
      case 'PASS':
        this.applyPassInternal(senderId);
        break;
      case 'EMOTE':
        this.applyEmoteInternal(senderId, String(payload.text || '🔥'), String(payload.color || '#fbbf24'));
        break;
      case 'CHAT':
        this.applyChatInternal(senderId, String(payload.text || ''));
        break;
      case 'LINEUP':
        this.applyLineupInternal(senderId, (payload.lineup as (string | null)[]) || [null, null, null]);
        break;
      case 'BUY_RELIC':
        this.applyRelicInternal(senderId, String(payload.relicId || ''), String(payload.cardId || ''));
        break;
      case 'READY_FORMATION':
        this.applyFormationReadyInternal(senderId);
        break;
      case 'DISCONNECT': {
        const p = this.state.players.find((x) => x.id === senderId);
        if (p) {
          p.connected = false;
          this.pushSystemChat(`${p.name} disconnected.`);
          this.emitState();
        }
        break;
      }
    }
  }

  // Host lobby controls
  public updateSettings(patch: Partial<GameSettings>) {
    if (!this.state) return;
    if (this.state.mode === 'SOCKET') {
      this.socket.emit('room:settings', patch as Record<string, unknown>);
      return;
    }
    if (!this.isAuthority) return;
    this.state.settings = { ...this.state.settings, ...patch };
    this.emitState();
  }

  public addAIBot() {
    if (!this.state) return;
    if (this.state.mode === 'SOCKET') {
      this.socket.emit('room:add_ai', {});
      return;
    }
    if (!this.isAuthority || this.state.players.length >= this.state.settings.maxPlayers) return;
    const aiCount = this.state.players.filter((p) => p.isAI).length;
    const bot = AI_ROSTER[aiCount % AI_ROSTER.length];
    this.state.players.push({
      id: `ai-${Date.now()}-${aiCount}`,
      name: `${bot.name}${aiCount >= AI_ROSTER.length ? '-' + (aiCount + 1) : ''}`,
      avatarColor: bot.color,
      avatarGlyph: bot.glyph,
      isAI: true,
      aiStyle: bot.style,
      isHost: false,
      ready: true,
      connected: true,
      credits: this.state.settings.startingCredits,
      spent: 0,
      passedCount: 0,
      cards: [],
      lineup: [null, null, null],
      battleScore: 0,
      wins: 0,
      bargainValue: 0,
      relicsBought: [],
      seatIndex: this.state.players.length
    });
    this.pushSystemChat(`${bot.name} joined as AI bidder!`);
    this.emitState();
  }

  public removePlayer(playerId: string) {
    if (!this.state) return;
    if (this.state.mode === 'SOCKET') {
      this.socket.emit('room:kick', { playerId });
      return;
    }
    if (!this.isAuthority || playerId === this.state.hostId) return;
    this.state.players = this.state.players.filter((p) => p.id !== playerId);
    this.state.players.forEach((p, idx) => (p.seatIndex = idx));
    this.emitState();
  }

  public startGame() {
    if (!this.state) return;
    if (this.state.mode === 'SOCKET') {
      this.socket.emit('room:start', {});
      return;
    }
    if (!this.isAuthority) return;
    if (this.state.players.length < 2) {
      this.addAIBot();
    }

    this.stopLoops();
    this.state.phaseToken++;
    this.state.deckOrder = buildDeckOrder(this.state.settings.totalRounds);
    this.state.matchups = [];
    this.state.standings = [];
    this.state.formationReadyIds = [];

    for (const p of this.state.players) {
      p.credits = this.state.settings.startingCredits;
      p.spent = 0;
      p.passedCount = 0;
      p.cards = [];
      p.lineup = [null, null, null];
      p.battleScore = 0;
      p.wins = 0;
      p.bargainValue = 0;
      p.relicsBought = [];
    }

    this.startAuctionRound(0);
    this.startTickLoop();
  }

  private startAuctionRound(roundIndex: number) {
    if (!this.state) return;
    this.state.phase = 'AUCTION_INTRO';
    this.state.activeLot = createActiveLot(this.state, roundIndex, Date.now());
    this.aiCooldowns = {};
    const token = this.state.phaseToken;
    this.fireEvent('LOT_INTRO', { round: roundIndex + 1, cardId: this.state.activeLot.cardId, isMystery: this.state.activeLot.isMystery });
    this.emitState();

    this.phaseTimerHandle = window.setTimeout(() => {
      if (!this.state || this.state.phaseToken !== token || !this.state.activeLot) return;
      this.state.phase = 'AUCTION_BID';
      const dur = this.state.settings.bidTimerSeconds * 1000;
      this.state.activeLot.timerDurationMs = dur;
      this.state.activeLot.timerEndsAt = Date.now() + dur;
      this.emitState();
    }, 1700);
  }

  private startTickLoop() {
    if (this.tickHandle !== null) window.clearInterval(this.tickHandle);
    this.tickHandle = window.setInterval(() => {
      if (!this.state || !this.isAuthority) return;
      const now = Date.now();

      if (this.state.phase === 'AUCTION_BID' && this.state.activeLot) {
        const lot = this.state.activeLot;
        const left = lot.timerEndsAt - now;

        // Going once / twice callouts
        const prevStage = lot.goingStage;
        if (left <= 1800 && left > 0) lot.goingStage = 2;
        else if (left <= 3800 && left > 1800) lot.goingStage = 1;
        else lot.goingStage = 0;
        if (lot.goingStage !== prevStage && lot.goingStage > 0) {
          this.fireEvent('GOING_CALL', { stage: lot.goingStage });
          this.emitState();
        }

        // AI Bidding ticks
        for (const p of this.state.players) {
          if (!p.isAI) continue;
          const cd = this.aiCooldowns[p.id] || 0;
          if (now < cd) continue;
          // Stagger AI reactions organically
          this.aiCooldowns[p.id] = now + 900 + Math.random() * 1400;
          const decision = calculateAIDecision(this.state, p);
          if (decision.action === 'BID' && decision.amount) {
            this.applyBidInternal(p.id, decision.amount);
            break;
          } else if (decision.action === 'PASS') {
            this.applyPassInternal(p.id);
          }
        }

        if (now >= lot.timerEndsAt) {
          this.concludeActiveLot();
        }
      } else if (this.state.phase === 'FORMATION') {
        if (now >= this.state.formationEndsAt) {
          this.startBattleShowcase();
        }
      }
    }, 180);
  }

  private concludeActiveLot() {
    if (!this.state || !this.state.activeLot || this.state.phase !== 'AUCTION_BID') return;
    const token = this.state.phaseToken;
    const result = finalizeLotSale(this.state);
    this.state.phase = 'AUCTION_SOLD';
    const card = CARD_MAP[result.cardId];
    if (result.winner) {
      this.pushSystemChat(
        `${result.winner.name} WON ${card.name} for ${result.price}M! ${result.bonusText}`
      );
    } else {
      this.pushSystemChat(`${card.name} went UNSOLD to the Vault.`);
    }
    this.fireEvent('LOT_SOLD', {
      winnerId: result.winner?.id || null,
      winnerName: result.winner?.name || null,
      cardId: result.cardId,
      price: result.price,
      bonusText: result.bonusText
    });
    this.emitState();

    const nextRound = this.state.activeLot.round;
    this.phaseTimerHandle = window.setTimeout(() => {
      if (!this.state || this.state.phaseToken !== token) return;
      if (nextRound < this.state.deckOrder.length) {
        this.startAuctionRound(nextRound);
      } else {
        this.startFormationPhase();
      }
    }, 2800);
  }

  private startFormationPhase() {
    if (!this.state) return;
    this.state.phase = 'FORMATION';
    this.state.formationEndsAt = Date.now() + 45000;
    this.state.formationReadyIds = [];
    for (const p of this.state.players) {
      p.lineup = autoBuildLineup(p);
      if (p.isAI) {
        // AI smartly buys a relic if affordable
        if (p.credits >= 10 && p.lineup[0]) {
          const target = p.cards.find((c) => c.cardId === p.lineup[0]);
          if (target && !target.relicId) {
            target.relicId = 'power_stone';
            p.credits -= 10;
            p.relicsBought.push('power_stone');
          }
        }
        this.state.formationReadyIds.push(p.id);
      }
    }
    this.fireEvent('FORMATION_START', {});
    this.emitState();
  }

  private startBattleShowcase() {
    if (!this.state) return;
    if (this.phaseTimerHandle !== null) {
      window.clearTimeout(this.phaseTimerHandle);
      this.phaseTimerHandle = null;
    }
    const token = this.state.phaseToken;
    for (const p of this.state.players) {
      if (p.lineup.every((x) => !x) && p.cards.length > 0) {
        p.lineup = autoBuildLineup(p);
      }
    }
    this.state.matchups = buildTournamentMatchups(this.state);
    this.state.activeMatchupIndex = 0;
    this.state.activeLaneIndex = -1;
    this.state.phase = 'BATTLE_INTRO';
    this.fireEvent('BATTLE_INTRO', {});
    this.emitState();

    this.phaseTimerHandle = window.setTimeout(() => {
      if (!this.state || this.state.phaseToken !== token) return;
      this.advanceBattleStep(0, 0);
    }, 1800);
  }

  private advanceBattleStep(matchIdx: number, laneIdx: number) {
    if (!this.state) return;
    const token = this.state.phaseToken;
    if (matchIdx >= this.state.matchups.length) {
      this.finishMatch();
      return;
    }
    this.state.phase = 'BATTLE_ROUND';
    this.state.activeMatchupIndex = matchIdx;
    this.state.activeLaneIndex = laneIdx;
    const matchup = this.state.matchups[matchIdx];
    const lane = matchup.lanes[laneIdx];
    this.fireEvent('LANE_CLASH', { matchIdx, laneIdx, lane });
    this.emitState();

    this.phaseTimerHandle = window.setTimeout(() => {
      if (!this.state || this.state.phaseToken !== token) return;
      if (laneIdx + 1 < 3) {
        this.advanceBattleStep(matchIdx, laneIdx + 1);
      } else {
        this.advanceBattleStep(matchIdx + 1, 0);
      }
    }, 2400);
  }

  private finishMatch() {
    if (!this.state) return;
    this.state.standings = computeFinalStandings(this.state);
    this.state.phase = 'VICTORY';
    const champ = this.state.standings[0];
    this.pushSystemChat(`CHAMPION: ${champ?.name || 'HERO'} (${champ?.totalScore || 0} PTS)!`);
    this.fireEvent('VICTORY', { standings: this.state.standings });
    this.emitState();
  }

  // Player actions
  private effectiveActorId(explicitId?: string): string {
    if (explicitId) return explicitId;
    if (this.state?.mode === 'PASS_AND_PLAY' && this.activePassTurnId) return this.activePassTurnId;
    return this.myPlayerId;
  }

  public placeBid(amount: number, explicitPlayerId?: string) {
    if (!this.state) return;
    const actor = this.effectiveActorId(explicitPlayerId);
    if (this.state.mode === 'SOCKET') {
      this.socket.emit('auction:bid', { amount });
      return;
    }
    if (this.state.mode === 'PEER' && !this.peer.hosting) {
      this.peer.sendAction('BID', { amount });
      return;
    }
    this.applyBidInternal(actor, amount);
  }

  private applyBidInternal(playerId: string, amount: number) {
    if (!this.state) return;
    const res = validateAndApplyBid(this.state, playerId, amount, Date.now());
    if (!res.ok) {
      if (playerId === this.myPlayerId) this.onToast(res.reason || 'Bid rejected', 'warn');
      return;
    }
    const bidder = this.state.players.find((p) => p.id === playerId);
    this.fireEvent('BID_PLACED', { playerId, playerName: bidder?.name || '', amount, sniped: Boolean(res.sniped) });
    this.emitState();
  }

  public passLot(explicitPlayerId?: string) {
    if (!this.state) return;
    const actor = this.effectiveActorId(explicitPlayerId);
    if (this.state.mode === 'SOCKET') {
      this.socket.emit('auction:pass', {});
      return;
    }
    if (this.state.mode === 'PEER' && !this.peer.hosting) {
      this.peer.sendAction('PASS', {});
      return;
    }
    this.applyPassInternal(actor);
  }

  private applyPassInternal(playerId: string) {
    if (!this.state) return;
    const res = applyPass(this.state, playerId);
    if (!res.ok) return;
    this.emitState();
    if (res.allPassed && this.state.phase === 'AUCTION_BID') {
      this.concludeActiveLot();
    }
  }

  public setLineup(lineup: (string | null)[]) {
    if (!this.state) return;
    const actor = this.effectiveActorId();
    if (this.state.mode === 'SOCKET') {
      this.socket.emit('formation:lineup', { lineup });
      return;
    }
    if (this.state.mode === 'PEER' && !this.peer.hosting) {
      this.peer.sendAction('LINEUP', { lineup });
      return;
    }
    this.applyLineupInternal(actor, lineup);
  }

  private applyLineupInternal(playerId: string, lineup: (string | null)[]) {
    if (!this.state || this.state.phase !== 'FORMATION') return;
    const p = this.state.players.find((x) => x.id === playerId);
    if (!p) return;
    const ownedIds = new Set(p.cards.map((c) => c.cardId));
    p.lineup = [0, 1, 2].map((i) => {
      const id = lineup[i];
      return id && ownedIds.has(id) ? id : null;
    });
    this.emitState();
  }

  public buyRelic(relicId: string, cardId: string) {
    if (!this.state) return;
    const actor = this.effectiveActorId();
    if (this.state.mode === 'SOCKET') {
      this.socket.emit('formation:relic', { relicId, cardId });
      return;
    }
    if (this.state.mode === 'PEER' && !this.peer.hosting) {
      this.peer.sendAction('BUY_RELIC', { relicId, cardId });
      return;
    }
    this.applyRelicInternal(actor, relicId, cardId);
  }

  private applyRelicInternal(playerId: string, relicId: string, cardId: string) {
    if (!this.state || this.state.phase !== 'FORMATION') return;
    const p = this.state.players.find((x) => x.id === playerId);
    const relic = RELIC_MAP[relicId];
    if (!p || !relic) return;
    const owned = p.cards.find((c) => c.cardId === cardId);
    if (!owned || owned.relicId || p.credits < relic.cost) return;
    p.credits -= relic.cost;
    owned.relicId = relicId;
    p.relicsBought.push(relicId);
    this.fireEvent('RELIC_EQUIPPED', { playerId, relicId, cardId });
    this.emitState();
  }

  public confirmFormationReady() {
    if (!this.state) return;
    const actor = this.effectiveActorId();
    if (this.state.mode === 'SOCKET') {
      this.socket.emit('formation:ready', {});
      return;
    }
    if (this.state.mode === 'PEER' && !this.peer.hosting) {
      this.peer.sendAction('READY_FORMATION', {});
      return;
    }
    this.applyFormationReadyInternal(actor);
  }

  private applyFormationReadyInternal(playerId: string) {
    if (!this.state || this.state.phase !== 'FORMATION') return;
    if (!this.state.formationReadyIds.includes(playerId)) {
      this.state.formationReadyIds.push(playerId);
    }
    const allHumansReady = this.state.players.every(
      (p) => p.isAI || !p.connected || this.state!.formationReadyIds.includes(p.id)
    );
    this.emitState();
    if (allHumansReady) {
      this.startBattleShowcase();
    }
  }

  public sendEmote(text: string, color: string) {
    if (!this.state) return;
    const actor = this.effectiveActorId();
    if (this.state.mode === 'SOCKET') {
      this.socket.emit('room:emote', { text, color });
      return;
    }
    if (this.state.mode === 'PEER' && !this.peer.hosting) {
      this.peer.sendAction('EMOTE', { text, color });
      return;
    }
    this.applyEmoteInternal(actor, text, color);
  }

  private applyEmoteInternal(playerId: string, text: string, color: string) {
    if (!this.state) return;
    const p = this.state.players.find((x) => x.id === playerId);
    this.state.lastEmote = {
      id: `em-${Date.now()}-${Math.random()}`,
      playerId,
      playerName: p?.name || 'HERO',
      text: text.slice(0, 14),
      color,
      timestamp: Date.now()
    };
    this.fireEvent('EMOTE', this.state.lastEmote as unknown as Record<string, unknown>);
    this.emitState();
  }

  public sendChat(text: string) {
    const clean = text.trim().slice(0, 120);
    if (!clean || !this.state) return;
    const actor = this.effectiveActorId();
    if (this.state.mode === 'SOCKET') {
      this.socket.emit('room:chat', { text: clean });
      return;
    }
    if (this.state.mode === 'PEER' && !this.peer.hosting) {
      this.peer.sendAction('CHAT', { text: clean });
      return;
    }
    this.applyChatInternal(actor, clean);
  }

  private applyChatInternal(playerId: string, text: string) {
    if (!this.state || !text.trim()) return;
    const p = this.state.players.find((x) => x.id === playerId);
    this.state.chat.unshift({
      id: `ch-${Date.now()}-${Math.random()}`,
      sender: p?.name || 'HERO',
      color: p?.avatarColor || '#38bdf8',
      text: text.trim().slice(0, 120),
      timestamp: Date.now()
    });
    this.state.chat = this.state.chat.slice(0, 30);
    this.emitState();
  }

  public rematch() {
    if (!this.state) return;
    if (this.state.mode === 'SOCKET') {
      this.socket.emit('room:start', {});
      return;
    }
    if (!this.isAuthority) {
      this.onToast('Waiting for host to start rematch.', 'info');
      return;
    }
    this.startGame();
  }

  public getModeLabel(): TransportMode | 'SOLO' {
    if (!this.state) return 'LOCAL';
    return this.state.mode;
  }
}
