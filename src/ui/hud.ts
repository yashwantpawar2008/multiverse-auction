import { ARENAS, AVATAR_COLORS, AVATAR_GLYPHS, CARD_MAP, FACTION_META, HERO_CARDS, QUICK_EMOTES, RARITY_META, RELICS } from '../game/cards';
import { computeSynergySummary } from '../game/engine';
import { FOIL_SKINS, getRankForXp, recordMatchResult, saveProfile } from '../game/profile';
import type { RoomController } from '../game/roomController';
import type { Faction, PlayerProfile, PlayerState, RoomState } from '../game/types';
import type { SoundEngine } from '../audio/soundEngine';
import type { ArenaScene } from '../scene/arenaScene';
import { getCardPreviewDataUrl } from '../scene/comicCardArt';
import { generateJoinQR } from './qrcode';

export type ModalType = 'NONE' | 'ONLINE' | 'PROFILE' | 'RULES' | 'CHAT';

export class GameHUD {
  private root: HTMLElement;
  private room: RoomController;
  private arena: ArenaScene;
  private sound: SoundEngine;
  private getProfile: () => PlayerProfile;
  private onProfileChange: (p: PlayerProfile) => void;

  private state: RoomState | null = null;
  private modal: ModalType = 'NONE';
  private vaultMode = false;
  private vaultCardId = 'spider_man';
  private vaultFactionFilter: Faction | 'ALL' = 'ALL';
  private selectedLaneIdx = 0;
  private joinCodeInput = '';
  private qrDataUrl = '';
  private qrRoomCode = '';
  private recordedVictoryToken = -1;
  private lastTickSecond = -1;
  private soldOverlayText = '';
  private soldOverlaySub = '';
  private toasts: { id: number; msg: string; tone: 'info' | 'warn' | 'good' }[] = [];
  private toastSeq = 0;
  private timerLoopId = 0;

  constructor(opts: {
    root: HTMLElement;
    room: RoomController;
    arena: ArenaScene;
    sound: SoundEngine;
    getProfile: () => PlayerProfile;
    onProfileChange: (p: PlayerProfile) => void;
  }) {
    this.root = opts.root;
    this.room = opts.room;
    this.arena = opts.arena;
    this.sound = opts.sound;
    this.getProfile = opts.getProfile;
    this.onProfileChange = opts.onProfileChange;

    this.timerLoopId = window.setInterval(() => this.updateLiveTimers(), 100);
    this.render();
  }

  public destroy() {
    window.clearInterval(this.timerLoopId);
  }

  public toast(msg: string, tone: 'info' | 'warn' | 'good' = 'info') {
    const id = ++this.toastSeq;
    this.toasts.push({ id, msg, tone });
    this.renderToasts();
    window.setTimeout(() => {
      this.toasts = this.toasts.filter((t) => t.id !== id);
      this.renderToasts();
    }, 2800);
  }

  public setState(st: RoomState | null) {
    const prevPhase = this.state?.phase;
    this.state = st;

    if (!st) {
      this.vaultMode = false;
      this.arena.setPhase('TITLE');
      this.arena.setVaultMode(false);
      this.render();
      return;
    }

    this.arena.setPhase(st.phase);
    this.arena.syncPlayers(st.players, st.activeLot?.highestBidderId || null);

    if (st.phase === 'LOBBY' && st.roomCode !== 'LOCAL' && st.roomCode !== this.qrRoomCode) {
      this.qrRoomCode = st.roomCode;
      const url = `${window.location.origin}${window.location.pathname}?room=${st.roomCode}`;
      generateJoinQR(url).then((data) => {
        this.qrDataUrl = data;
        this.render();
      });
    }

    if ((st.phase === 'AUCTION_INTRO' || st.phase === 'AUCTION_BID' || st.phase === 'AUCTION_SOLD') && st.activeLot) {
      this.arena.showHeroCard(st.activeLot.cardId, st.activeLot.isMystery, st.activeLot.revealed);
    }

    if (st.phase === 'VICTORY' && prevPhase !== 'VICTORY' && this.recordedVictoryToken !== st.phaseToken) {
      this.recordedVictoryToken = st.phaseToken;
      const me = this.getActiveMe(st);
      const myRank = st.standings.find((s) => s.playerId === me?.id);
      if (me && myRank) {
        const mvp = me.cards[0] ? CARD_MAP[me.cards[0].cardId]?.name || 'HERO' : 'HERO';
        const res = recordMatchResult(this.getProfile(), {
          mode: st.mode,
          rank: myRank.rank,
          players: st.players.length,
          score: myRank.totalScore,
          spent: me.spent,
          highestBid: me.cards.reduce((m, c) => Math.max(m, c.paid), 0),
          mvpCard: mvp
        });
        this.onProfileChange(res.profile);
        this.toast(`+${res.xpGained} XP earned!`, 'good');
        if (res.newlyUnlocked.length > 0) {
          this.toast(`Unlocked: ${res.newlyUnlocked[0]}`, 'good');
        }
      }
      this.sound.playVictoryFanfare();
    }

    this.render();
  }

  public handleEvent(type: string, data: Record<string, unknown>) {
    if (type === 'LOT_INTRO') {
      const card = CARD_MAP[String(data.cardId)];
      this.sound.playReveal(card?.rarity === 'MYTHIC' || card?.rarity === 'LEGENDARY');
      this.soldOverlayText = '';
      this.lastTickSecond = -1;
    } else if (type === 'BID_PLACED') {
      const amt = Number(data.amount || 0);
      const sniped = Boolean(data.sniped);
      this.sound.playBid(amt, sniped);
      this.arena.triggerBidEffect(String(data.playerId), amt, sniped);
      if (navigator.vibrate) navigator.vibrate(sniped ? [25, 30, 25] : 18);
    } else if (type === 'LOT_SOLD') {
      const card = CARD_MAP[String(data.cardId)];
      const winnerName = data.winnerName ? String(data.winnerName) : null;
      const winnerId = data.winnerId ? String(data.winnerId) : null;
      this.sound.playGavelSlam();
      this.arena.triggerGavelSlam(String(data.cardId), winnerName, winnerId);
      if (navigator.vibrate) navigator.vibrate([40, 30, 60]);
      this.soldOverlayText = winnerName ? `${winnerName} WINS!` : 'UNSOLD!';
      this.soldOverlaySub = winnerName
        ? `${card?.name || ''} • ${data.price}M ${data.bonusText || ''}`
        : `${card?.name || ''} returned to the Vault`;
      this.render();
    } else if (type === 'EMOTE') {
      this.arena.triggerEmote(String(data.playerId || ''), String(data.text || '🔥'), String(data.color || '#fbbf24'));
    } else if (type === 'LANE_CLASH') {
      const lane = data.lane as Parameters<ArenaScene['playLaneClash']>[0];
      if (lane) {
        this.arena.playLaneClash(lane);
        window.setTimeout(() => {
          this.sound.playClashImpact();
          if (navigator.vibrate) navigator.vibrate([35, 25, 35]);
        }, 720);
      }
    } else if (type === 'RELIC_EQUIPPED') {
      this.sound.playBid(24, true);
      this.toast('Infinity Relic equipped!', 'good');
    }
  }

  private getActiveMe(st: RoomState | null = this.state): PlayerState | undefined {
    if (!st) return undefined;
    const id = st.mode === 'PASS_AND_PLAY' ? this.room.activePassTurnId || this.room.myPlayerId : this.room.myPlayerId;
    return st.players.find((p) => p.id === id) || st.players[0];
  }

  private updateLiveTimers() {
    if (!this.state) return;
    if (this.state.phase === 'AUCTION_BID' && this.state.activeLot) {
      const lot = this.state.activeLot;
      const leftMs = Math.max(0, lot.timerEndsAt - Date.now());
      const pct = Math.max(0, Math.min(100, (leftMs / lot.timerDurationMs) * 100));
      const fill = this.root.querySelector<HTMLElement>('#auction-timer-fill');
      const secEl = this.root.querySelector<HTMLElement>('#auction-timer-sec');
      if (fill) {
        fill.style.width = `${pct}%`;
        fill.classList.toggle('urgent', leftMs < 4000);
      }
      const sec = Math.ceil(leftMs / 1000);
      if (secEl) secEl.textContent = `${sec}s`;

      const urgency = leftMs < 4000 ? 1 - leftMs / 4000 : 0;
      this.arena.setTimerUrgency(urgency);

      if (sec <= 4 && sec >= 1 && sec !== this.lastTickSecond) {
        this.lastTickSecond = sec;
        this.sound.playTick(sec <= 2);
      }
    } else if (this.state.phase === 'FORMATION') {
      const el = this.root.querySelector<HTMLElement>('#formation-timer');
      if (el) {
        el.textContent = `${Math.max(0, Math.ceil((this.state.formationEndsAt - Date.now()) / 1000))}s`;
      }
    }
  }

  private renderToasts() {
    let box = this.root.querySelector('.toast-container');
    if (!box) {
      box = document.createElement('div');
      box.className = 'toast-container';
      this.root.appendChild(box);
    }
    box.innerHTML = this.toasts.map((t) => `<div class="toast ${t.tone}">${t.msg}</div>`).join('');
  }

  public render() {
    const prof = this.getProfile();
    const topStrip = `
      <div class="top-strip">
        <div class="brand-mini interactive" id="btn-home" style="cursor:pointer" title="Main Menu">
          <span>⚡</span>
          <span>MV AUCTION 3D</span>
        </div>
        <div class="icon-row interactive">
          ${this.state ? `<button class="icon-btn" id="btn-open-chat" title="Chat">💬</button>` : ''}
          <button class="icon-btn" id="btn-sound" title="Toggle Sound">${this.sound.enabled ? '🔊' : '🔇'}</button>
          <button class="icon-btn" id="btn-fullscreen" title="Fullscreen">⛶</button>
          <button class="icon-btn" id="btn-profile" title="Profile">${prof.avatarGlyph}</button>
        </div>
      </div>
    `;

    let body = '';
    if (this.vaultMode) {
      body = this.renderVaultScreen();
    } else if (!this.state || this.state.phase === 'TITLE') {
      body = this.renderTitleScreen(prof);
    } else if (this.state.phase === 'LOBBY') {
      body = this.renderLobbyScreen(this.state);
    } else if (
      this.state.phase === 'AUCTION_INTRO' ||
      this.state.phase === 'AUCTION_BID' ||
      this.state.phase === 'AUCTION_SOLD'
    ) {
      body = this.renderAuctionHud(this.state);
    } else if (this.state.phase === 'FORMATION') {
      body = this.renderFormationScreen(this.state);
    } else if (this.state.phase === 'BATTLE_INTRO' || this.state.phase === 'BATTLE_ROUND') {
      body = this.renderClashHud(this.state);
    } else if (this.state.phase === 'VICTORY') {
      body = this.renderVictoryScreen(this.state);
    }

    const modalHtml = this.renderModal(prof);
    this.root.innerHTML = `${topStrip}${body}${modalHtml}<div class="toast-container">${this.toasts
      .map((t) => `<div class="toast ${t.tone}">${t.msg}</div>`)
      .join('')}</div>`;
    this.bindHandlers();
  }

  private renderTitleScreen(prof: PlayerProfile): string {
    const rank = getRankForXp(prof.xp);
    return `
      <div class="title-overlay">
        <div class="hero-title-wrap">
          <div class="hero-kicker">3D Comic-Multiverse • Live Online Multiplayer</div>
          <h1 class="hero-title">MULTIVERSE <span>AUCTION</span></h1>
          <p class="hero-sub">Outbid friends live across phones • Build synergies • Crush 3D arena clashes</p>
        </div>

        <div class="title-actions interactive">
          <div class="btn-primary-grid">
            <button class="btn btn-gold" id="btn-play-online">🌐 Play Online</button>
            <button class="btn btn-red" id="btn-quick-solo">⚡ Quick Solo</button>
          </div>
          <div class="btn-secondary-row">
            <button class="btn btn-dark" id="btn-pass-play">📱 Pass &amp; Play</button>
            <button class="btn btn-dark" id="btn-vault">🃏 Card Vault (24)</button>
            <button class="btn btn-dark" id="btn-rules">❓ Rules</button>
          </div>
          <div style="font-family:var(--font-hud);font-size:0.78rem;color:#cbd5e1;background:rgba(8,13,26,0.72);padding:5px 14px;border-radius:999px;border:1px solid var(--border)">
            ${prof.avatarGlyph} ${prof.name} • <span style="color:${rank.color}">${rank.title}</span> (${prof.xp} XP) • ${prof.wins}W / ${prof.matchesPlayed}M
          </div>
        </div>
      </div>
    `;
  }

  private renderLobbyScreen(st: RoomState): string {
    const isHost = st.hostId === this.room.myPlayerId || st.mode === 'LOCAL';
    const shareUrl = `${window.location.origin}${window.location.pathname}?room=${st.roomCode}`;
    const modeTag = st.mode === 'SOCKET' ? 'LIVE SERVER' : st.mode === 'PEER' ? 'P2P ONLINE' : 'LOCAL';

    return `
      <div class="lobby-wrap">
        <div class="lobby-grid interactive">
          <div class="panel">
            <div class="room-code-banner">
              <div>
                <div style="font-family:var(--font-hud);font-size:0.72rem;color:#cbd5e1;letter-spacing:1.5px">${modeTag} • SHARE WITH FRIENDS</div>
                <div class="room-code-value">${st.roomCode}</div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                <button class="btn btn-cyan btn-sm" id="btn-copy-link">📋 Copy Invite</button>
                <button class="btn btn-dark btn-sm" id="btn-leave-room">Leave</button>
              </div>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;font-family:var(--font-hud);font-size:0.82rem;color:#cbd5e1">
              <span>PLAYERS (${st.players.length}/${st.settings.maxPlayers})</span>
              ${isHost && st.players.length < st.settings.maxPlayers ? `<button class="btn btn-dark btn-sm" id="btn-add-ai">+ Add AI Bot</button>` : ''}
            </div>

            <div class="player-seat-list">
              ${st.players
                .map(
                  (p) => `
                <div class="seat-item">
                  <div class="seat-left">
                    <div class="avatar-dot" style="background:${p.avatarColor}">${p.avatarGlyph}</div>
                    <div>
                      <div style="font-family:var(--font-hud);font-weight:700;font-size:0.95rem">
                        ${p.name} ${p.isHost ? '<span style="color:var(--gold);font-size:0.7rem">HOST</span>' : ''} ${p.isAI ? '<span style="color:var(--cyan);font-size:0.7rem">AI</span>' : ''}
                      </div>
                      <div style="font-size:0.72rem;color:var(--muted)">${p.connected ? '● Ready in Vault' : '○ Reconnecting...'}</div>
                    </div>
                  </div>
                  ${isHost && !p.isHost ? `<button class="btn btn-dark btn-sm" data-kick="${p.id}">✕</button>` : ''}
                </div>
              `
                )
                .join('')}
            </div>

            ${
              isHost
                ? `<button class="btn btn-gold btn-full" id="btn-start-match">🚀 START AUCTION</button>`
                : `<div style="text-align:center;font-family:var(--font-hud);color:var(--gold);padding:10px">Waiting for Host to start the auction...</div>`
            }
          </div>

          <div class="panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px">
            <div>
              <h3 style="font-family:var(--font-display);font-size:1.55rem;color:var(--gold);letter-spacing:1px;margin-bottom:6px">MATCH RULES</h3>
              <div class="setting-row">
                <span>Auction Cards</span>
                <div class="pill-select">
                  ${[6, 10, 14]
                    .map(
                      (n) => `<button class="pill-opt ${st.settings.totalRounds === n ? 'active' : ''}" data-set-rounds="${n}" ${!isHost ? 'disabled' : ''}>${n}</button>`
                    )
                    .join('')}
                </div>
              </div>
              <div class="setting-row">
                <span>Starting Credits</span>
                <div class="pill-select">
                  ${[80, 100, 150]
                    .map(
                      (n) => `<button class="pill-opt ${st.settings.startingCredits === n ? 'active' : ''}" data-set-cash="${n}" ${!isHost ? 'disabled' : ''}>${n}M</button>`
                    )
                    .join('')}
                </div>
              </div>
              <div class="setting-row">
                <span>Hammer Timer</span>
                <div class="pill-select">
                  ${[10, 12, 16]
                    .map(
                      (n) => `<button class="pill-opt ${st.settings.bidTimerSeconds === n ? 'active' : ''}" data-set-timer="${n}" ${!isHost ? 'disabled' : ''}>${n}s</button>`
                    )
                    .join('')}
                </div>
              </div>
              <div class="setting-row">
                <span>Mystery Lots</span>
                <button class="pill-opt ${st.settings.mysteryLots ? 'active' : ''}" id="btn-toggle-mystery" ${!isHost ? 'disabled' : ''}>${st.settings.mysteryLots ? 'ON' : 'OFF'}</button>
              </div>
              <div class="setting-row" style="border-bottom:none">
                <span>Multiverse Events</span>
                <button class="pill-opt ${st.settings.multiverseEvents ? 'active' : ''}" id="btn-toggle-events" ${!isHost ? 'disabled' : ''}>${st.settings.multiverseEvents ? 'ON' : 'OFF'}</button>
              </div>
            </div>

            <div style="text-align:center">
              <div style="font-family:var(--font-hud);font-size:0.74rem;color:var(--muted)">SCAN ON FRIEND'S PHONE TO JOIN LIVE</div>
              ${this.qrDataUrl ? `<div class="qr-box"><img src="${this.qrDataUrl}" alt="Join QR"/></div>` : `<div style="font-size:0.72rem;color:var(--muted);padding:16px">Link: ${shareUrl}</div>`}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderAuctionHud(st: RoomState): string {
    const lot = st.activeLot!;
    const card = CARD_MAP[lot.cardId];
    const me = this.getActiveMe(st)!;
    const minBid = lot.highestBidderId ? lot.currentBid + lot.minIncrement : lot.currentBid;
    const isLeading = lot.highestBidderId === me.id;
    const hasPassed = lot.passedPlayerIds.includes(me.id);
    const canBid = st.phase === 'AUCTION_BID' && !isLeading && !hasPassed && me.credits >= minBid;
    const mySyn = computeSynergySummary(me.cards.map((c) => c.cardId));

    const goingText =
      lot.goingStage === 2 ? 'GOING TWICE!' : lot.goingStage === 1 ? 'GOING ONCE!' : st.phase === 'AUCTION_INTRO' ? 'NEW LOT!' : '';

    return `
      <div class="auction-hud">
        <div>
          <div class="players-ribbon interactive">
            ${st.players
              .map((p) => {
                const isLead = lot.highestBidderId === p.id;
                const isPass = lot.passedPlayerIds.includes(p.id);
                const isSel = p.id === me.id;
                return `
                <div class="player-chip ${isLead ? 'leader' : ''} ${isPass ? 'passed' : ''} ${isSel ? 'is-me' : ''}" data-pnp-seat="${p.id}" style="${st.mode === 'PASS_AND_PLAY' ? 'cursor:pointer' : ''}">
                  <div class="avatar-dot" style="width:28px;height:28px;font-size:0.95rem;background:${p.avatarColor}">${p.avatarGlyph}</div>
                  <div>
                    <div class="chip-name">${p.name}</div>
                    <div class="chip-cash">${p.credits}M <span class="chip-cards">• ${p.cards.length}🃏</span></div>
                  </div>
                </div>`;
              })
              .join('')}
          </div>

          <div class="lot-header-bar">
            <div class="lot-badge">LOT ${lot.round}/${lot.totalRounds} • ${lot.isMystery && !lot.revealed ? 'CLASSIFIED' : `${RARITY_META[card.rarity].label} ${card.faction}`}</div>
            ${lot.event ? `<div class="event-banner">⚡ ${lot.event.name}: ${lot.event.badge}</div>` : ''}
            <button class="btn btn-dark btn-sm interactive" id="btn-flip-3d" title="Flip 3D card">↻ Flip</button>
          </div>
        </div>

        ${
          st.phase === 'AUCTION_SOLD' && this.soldOverlayText
            ? `<div class="sold-banner"><h2>${this.soldOverlayText}</h2><div style="font-family:var(--font-hud);font-size:0.95rem;color:#e2e8f0">${this.soldOverlaySub}</div></div>`
            : ''
        }

        <div>
          ${
            goingText
              ? `<div style="text-align:center;margin-bottom:6px"><span style="display:inline-block;background:rgba(2,6,23,0.88);border:1.5px solid #fbbf24;border-radius:999px;padding:3px 16px;font-family:var(--font-display);font-size:1.35rem;letter-spacing:2px;color:#fbbf24">${goingText}</span></div>`
              : ''
          }
          <div class="timer-track"><div class="timer-fill" id="auction-timer-fill" style="width:100%"></div></div>

          <div class="bid-dock interactive">
            <div class="bid-status-row">
              <div>
                <div style="font-family:var(--font-hud);font-size:0.72rem;color:var(--muted);letter-spacing:1px">
                  ${lot.highestBidderName ? `HIGHEST: <span style="color:${lot.highestBidderId === me.id ? 'var(--green)' : 'var(--text)'}">${lot.highestBidderName}</span>` : 'OPENING BID'}
                </div>
                <div class="current-bid-num">${lot.currentBid}M</div>
              </div>
              <div style="text-align:center">
                <div style="font-family:var(--font-hud);font-size:0.72rem;color:var(--muted)">HAMMER</div>
                <div id="auction-timer-sec" style="font-family:var(--font-hud);font-size:1.25rem;font-weight:700;color:#fff">${st.settings.bidTimerSeconds}s</div>
              </div>
              <div style="text-align:right">
                <div style="font-family:var(--font-hud);font-size:0.72rem;color:var(--muted)">YOUR VAULT (${me.name})</div>
                <div style="font-family:var(--font-hud);font-size:1.15rem;font-weight:700;color:var(--cyan)">${me.credits}M • ${me.cards.length}🃏</div>
                ${mySyn.activeBadges.length ? `<div style="font-size:0.65rem;color:var(--green)">${mySyn.activeBadges.map((b) => b.label).join(' · ')}</div>` : ''}
              </div>
            </div>

            <div class="bid-controls-row">
              <button class="btn btn-gold btn-sm" id="btn-bid-min" ${!canBid ? 'disabled' : ''}>BID ${minBid}M</button>
              <button class="btn btn-cyan btn-sm" id="btn-bid-plus3" ${!canBid || me.credits < minBid + 3 ? 'disabled' : ''}>${minBid + 3}M</button>
              <button class="btn btn-cyan btn-sm" id="btn-bid-plus7" ${!canBid || me.credits < minBid + 7 ? 'disabled' : ''}>${minBid + 7}M</button>
              <button class="btn btn-red btn-sm btn-all-in" id="btn-bid-allin" ${!canBid ? 'disabled' : ''}>ALL-IN ${me.credits}M</button>
              <button class="btn btn-dark btn-sm" id="btn-pass" ${st.phase !== 'AUCTION_BID' || isLeading || hasPassed ? 'disabled' : ''}>${hasPassed ? 'OUT' : isLeading ? 'LEAD' : 'PASS'}</button>
            </div>

            <div class="emote-bar">
              ${QUICK_EMOTES.map(
                (em) => `<button class="emote-btn" data-emote="${em.text}" data-color="${em.color}">${em.text}</button>`
              ).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderFormationScreen(st: RoomState): string {
    const me = this.getActiveMe(st)!;
    const isReady = st.formationReadyIds.includes(me.id);
    const syn = computeSynergySummary(me.lineup.filter((x): x is string => Boolean(x)));

    return `
      <div class="formation-wrap interactive">
        <div class="panel" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
          <div>
            <h2 style="font-family:var(--font-display);font-size:1.95rem;color:var(--gold);line-height:1">SQUAD FORMATION</h2>
            <div style="font-family:var(--font-hud);font-size:0.8rem;color:#cbd5e1">
              Tap an Arena lane, then tap a card below • Credits left: <strong style="color:var(--gold)">${me.credits}M</strong>
              ${syn.activeBadges.length ? ` • <span style="color:var(--green)">${syn.activeBadges.map((b) => `${b.label} +${b.bonus}`).join(' ')}</span>` : ''}
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <span id="formation-timer" style="font-family:var(--font-hud);font-weight:700;font-size:1.1rem;color:var(--cyan)">45s</span>
            <button class="btn btn-gold" id="btn-ready-clash" ${isReady ? 'disabled' : ''}>${isReady ? 'WAITING...' : '⚔️ LOCK & CLASH'}</button>
          </div>
        </div>

        <div class="arena-slots">
          ${ARENAS.map((ar, idx) => {
            const cid = me.lineup[idx];
            const card = cid ? CARD_MAP[cid] : null;
            const oc = me.cards.find((x) => x.cardId === cid);
            return `
              <div class="lane-card-slot ${this.selectedLaneIdx === idx ? 'selected' : ''}" data-lane-slot="${idx}">
                <h4>LANE ${idx + 1}: ${ar.shortName}</h4>
                <div style="font-size:0.68rem;color:var(--muted);margin-bottom:6px">${ar.subtitle}</div>
                ${
                  card
                    ? `<img src="${getCardPreviewDataUrl(card.id)}" style="width:100%;max-width:118px;aspect-ratio:3/4;object-fit:cover;border-radius:10px;border:2px solid ${ar.accentHex}" />
                       <div style="font-family:var(--font-hud);font-weight:700;font-size:0.8rem;margin-top:4px">${card.name} (${card.power})</div>
                       ${oc?.relicId ? `<div style="font-size:0.68rem;color:var(--gold)">✦ Relic Equipped</div>` : ''}`
                    : `<div style="padding:36px 8px;color:var(--muted);font-family:var(--font-hud);font-size:0.8rem">Tap to assign hero</div>`
                }
              </div>`;
          }).join('')}
        </div>

        <div class="panel">
          <div style="font-family:var(--font-hud);font-size:0.78rem;color:var(--gold);margin-bottom:6px">INFINITY RELICS (EQUIP TO SELECTED LANE)</div>
          <div class="relic-strip">
            ${RELICS.map((r) => {
              const targetId = me.lineup[this.selectedLaneIdx];
              const targetOwned = me.cards.find((c) => c.cardId === targetId);
              const disabled = !targetOwned || Boolean(targetOwned.relicId) || me.credits < r.cost;
              return `<button class="relic-pill" data-buy-relic="${r.id}" ${disabled ? 'disabled' : ''}>
                <div style="color:${r.colorHex};font-weight:700">${r.glyph} ${r.name} • ${r.cost}M</div>
                <div style="font-size:0.68rem;color:var(--muted)">${r.shortDesc}</div>
              </button>`;
            }).join('')}
          </div>
        </div>

        <div class="panel">
          <div style="font-family:var(--font-hud);font-size:0.78rem;color:#cbd5e1;margin-bottom:8px">YOUR OWNED CARDS (${me.cards.length})</div>
          ${
            me.cards.length === 0
              ? `<div style="color:var(--muted);padding:12px">You didn't win any cards — you'll score from your remaining Credits!</div>`
              : `<div class="mini-card-grid">
                  ${me.cards
                    .map((oc) => {
                      const c = CARD_MAP[oc.cardId];
                      const used = me.lineup.includes(c.id);
                      return `<div class="mini-card ${used ? 'in-lineup' : ''}" data-pick-card="${c.id}">
                        <img src="${getCardPreviewDataUrl(c.id)}" alt="${c.name}" />
                        <div class="mini-card-meta"><span>${c.name.slice(0, 10)}</span><span style="color:var(--gold)">${c.power}</span></div>
                      </div>`;
                    })
                    .join('')}
                </div>`
          }
        </div>
      </div>
    `;
  }

  private renderClashHud(st: RoomState): string {
    const match = st.matchups[st.activeMatchupIndex];
    const pA = match ? st.players.find((p) => p.id === match.playerAId) : null;
    const pB = match ? st.players.find((p) => p.id === match.playerBId) : null;
    const lane = match && st.activeLaneIndex >= 0 ? match.lanes[st.activeLaneIndex] : null;
    const arena = lane ? ARENAS[lane.laneIndex] : null;

    return `
      <div class="clash-hud">
        <div style="text-align:center">
          <div class="lot-badge" style="display:inline-block">
            ${arena ? `⚔️ ${arena.name} • MATCH ${st.activeMatchupIndex + 1}/${st.matchups.length}` : '⚡ MULTIVERSE CLASH BEGINS!'}
          </div>
        </div>

        ${
          lane && pA && pB
            ? `<div class="clash-scoreboard">
                <div style="text-align:left">
                  <div style="font-family:var(--font-hud);font-size:0.82rem;color:${pA.avatarColor}">${pA.avatarGlyph} ${pA.name}</div>
                  <div class="clash-pwr" style="color:${lane.winnerId === pA.id ? 'var(--gold)' : '#94a3b8'}">${lane.powerA}</div>
                  <div class="clash-notes">${lane.bonusNotesA.slice(0, 2).join(' · ')}</div>
                </div>
                <div style="text-align:center;font-family:var(--font-display);font-size:1.8rem;color:var(--red)">VS</div>
                <div style="text-align:right">
                  <div style="font-family:var(--font-hud);font-size:0.82rem;color:${pB.avatarColor}">${pB.name} ${pB.avatarGlyph}</div>
                  <div class="clash-pwr" style="color:${lane.winnerId === pB.id ? 'var(--gold)' : '#94a3b8'}">${lane.powerB}</div>
                  <div class="clash-notes">${lane.bonusNotesB.slice(0, 2).join(' · ')}</div>
                </div>
              </div>`
            : ''
        }
      </div>
    `;
  }

  private renderVictoryScreen(st: RoomState): string {
    const champ = st.standings[0];
    return `
      <div class="victory-wrap interactive">
        <div class="victory-card">
          <div style="text-align:center;margin-bottom:10px">
            <div style="font-family:var(--font-hud);font-size:0.78rem;letter-spacing:2px;color:var(--cyan)">MULTIVERSE CHAMPION</div>
            <h2 style="font-family:var(--font-display);font-size:clamp(2.2rem,6vw,3.4rem);color:var(--gold);line-height:1">
              🏆 ${champ?.name || 'HERO'}
            </h2>
          </div>

          ${st.standings
            .map(
              (s) => `
            <div class="standing-row rank-${s.rank}">
              <div style="display:flex;align-items:center;gap:10px">
                <div style="font-family:var(--font-display);font-size:1.6rem;width:28px;color:${s.rank === 1 ? 'var(--gold)' : '#94a3b8'}">#${s.rank}</div>
                <div class="avatar-dot" style="background:${s.avatarColor}">${s.avatarGlyph}</div>
                <div>
                  <div style="font-family:var(--font-hud);font-weight:700">${s.name}</div>
                  <div>${s.awards.slice(0, 2).map((a) => `<span class="award-tag">${a}</span>`).join('')}</div>
                </div>
              </div>
              <div style="text-align:right">
                <div style="font-family:var(--font-display);font-size:1.7rem;color:var(--gold);line-height:1">${s.totalScore}</div>
                <div style="font-size:0.68rem;color:var(--muted)">Clash ${s.battleScore} · ${s.creditsLeft}M left</div>
              </div>
            </div>
          `
            )
            .join('')}

          <div style="display:flex;gap:10px;margin-top:14px">
            <button class="btn btn-gold btn-full" id="btn-rematch">↻ Rematch</button>
            <button class="btn btn-dark btn-full" id="btn-back-title">Main Menu</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderVaultScreen(): string {
    const card = CARD_MAP[this.vaultCardId] || HERO_CARDS[0];
    const filtered = this.vaultFactionFilter === 'ALL' ? HERO_CARDS : HERO_CARDS.filter((c) => c.faction === this.vaultFactionFilter);
    const filters: (Faction | 'ALL')[] = ['ALL', 'AVENGERS', 'COSMIC', 'MYSTIC', 'MUTANTS', 'STREET', 'VILLAIN'];

    return `
      <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:4px 6px 10px;pointer-events:none">
        <div style="display:flex;justify-content:space-between;align-items:center;pointer-events:auto">
          <button class="btn btn-dark btn-sm" id="btn-close-vault">← Back</button>
          <div class="lot-badge">${card.name} • ${RARITY_META[card.rarity].label} • PWR ${card.power}</div>
          <button class="btn btn-cyan btn-sm" id="btn-flip-vault">↻ Flip</button>
        </div>

        <div class="vault-dock interactive">
          <div style="display:flex;gap:5px;overflow-x:auto;margin-bottom:6px;scrollbar-width:none">
            ${filters
              .map(
                (f) => `<button class="pill-opt ${this.vaultFactionFilter === f ? 'active' : ''}" data-vault-filter="${f}">${f}</button>`
              )
              .join('')}
          </div>
          <div style="font-size:0.78rem;color:#cbd5e1;margin-bottom:4px">
            <strong>${card.ability.name}:</strong> ${card.ability.shortDesc} <span style="color:var(--muted)">— ${card.lore}</span>
          </div>
          <div class="vault-cards-strip">
            ${filtered
              .map(
                (c) => `<div class="vault-thumb ${c.id === this.vaultCardId ? 'active' : ''}" data-vault-card="${c.id}">
                  <img src="${getCardPreviewDataUrl(c.id)}" alt="${c.name}" />
                </div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  private renderModal(prof: PlayerProfile): string {
    if (this.modal === 'NONE') return '';

    if (this.modal === 'ONLINE') {
      return `
        <div class="modal-backdrop" id="modal-backdrop">
          <div class="modal-card">
            <div class="modal-header">
              <div class="modal-title">LIVE MULTIPLAYER</div>
              <button class="icon-btn" id="btn-close-modal">✕</button>
            </div>
            <p style="font-size:0.86rem;color:#cbd5e1;margin-bottom:14px">
              Play live with friends on different phones using a 4-letter Room Code, QR code, or invite link!
            </p>
            <button class="btn btn-gold btn-full" id="btn-create-room" style="margin-bottom:16px">✨ Create Live Room</button>
            <div style="border-top:1px solid var(--border);padding-top:14px">
              <div style="font-family:var(--font-hud);font-size:0.78rem;color:var(--muted);margin-bottom:6px">JOIN FRIEND'S ROOM</div>
              <input class="input-field code-input" id="input-join-code" maxlength="6" placeholder="ABCD" value="${this.joinCodeInput}" />
              <button class="btn btn-cyan btn-full" id="btn-join-room" style="margin-top:10px">→ Join Room</button>
            </div>
          </div>
        </div>
      `;
    }

    if (this.modal === 'PROFILE') {
      const rank = getRankForXp(prof.xp);
      return `
        <div class="modal-backdrop" id="modal-backdrop">
          <div class="modal-card">
            <div class="modal-header">
              <div class="modal-title">PLAYER PROFILE</div>
              <button class="icon-btn" id="btn-close-modal">✕</button>
            </div>
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
              <div class="avatar-dot" style="width:52px;height:52px;font-size:1.7rem;background:${prof.avatarColor}">${prof.avatarGlyph}</div>
              <div>
                <div style="font-family:var(--font-hud);font-weight:700;font-size:1.15rem">${prof.name}</div>
                <div style="font-size:0.8rem;color:${rank.color}">${rank.title} • ${prof.xp} XP • ${prof.wins} Wins / ${prof.matchesPlayed} Games</div>
              </div>
            </div>

            <div style="font-family:var(--font-hud);font-size:0.75rem;color:var(--muted);margin-bottom:4px">DISPLAY NAME</div>
            <input class="input-field" id="input-profile-name" maxlength="16" value="${prof.name}" style="margin-bottom:12px" />

            <div style="font-family:var(--font-hud);font-size:0.75rem;color:var(--muted);margin-bottom:6px">AVATAR</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
              ${AVATAR_GLYPHS.map((g) => `<button class="icon-btn" style="border-color:${prof.avatarGlyph === g ? 'var(--gold)' : 'var(--border)'}" data-prof-glyph="${g}">${g}</button>`).join('')}
            </div>

            <div style="font-family:var(--font-hud);font-size:0.75rem;color:var(--muted);margin-bottom:6px">COLOR</div>
            <div style="display:flex;gap:8px;margin-bottom:14px">
              ${AVATAR_COLORS.map((c) => `<button style="width:32px;height:32px;border-radius:99px;background:${c};border:3px solid ${prof.avatarColor === c ? '#ffffff' : 'transparent'};cursor:pointer" data-prof-color="${c}"></button>`).join('')}
            </div>

            <div style="font-family:var(--font-hud);font-size:0.75rem;color:var(--muted);margin-bottom:6px">3D HOLO FOIL SKIN</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px">
              ${FOIL_SKINS.map((sk) => {
                const unlocked = prof.unlockedFoils.includes(sk.id);
                return `<button class="relic-pill" data-prof-foil="${sk.id}" ${!unlocked ? 'disabled' : ''} style="border-color:${prof.foilSkin === sk.id ? 'var(--gold)' : 'var(--border)'}">
                  <div style="height:8px;border-radius:6px;background:${sk.swatch};margin-bottom:4px"></div>
                  <strong>${sk.name}</strong>
                  <div style="font-size:0.65rem;color:var(--muted)">${unlocked ? sk.desc : `Unlock at ${sk.unlockXp} XP`}</div>
                </button>`;
              }).join('')}
            </div>

            <button class="btn btn-gold btn-full" id="btn-save-profile">Save Profile</button>
          </div>
        </div>
      `;
    }

    if (this.modal === 'RULES') {
      return `
        <div class="modal-backdrop" id="modal-backdrop">
          <div class="modal-card">
            <div class="modal-header">
              <div class="modal-title">HOW TO PLAY</div>
              <button class="icon-btn" id="btn-close-modal">✕</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:10px;font-size:0.88rem;line-height:1.45;color:#e2e8f0">
              <div><strong style="color:var(--gold)">1. LIVE 3D AUCTION:</strong> Every player starts with 100M Credits. Bid live before the Hammer Timer hits 0! Bids under 4s reset the clock to 4.5s (anti-snipe drama!).</div>
              <div><strong style="color:var(--cyan)">2. SYNERGIES &amp; MYSTERY LOTS:</strong> Collect 2 or 3 heroes from the same Faction (Avengers, Cosmic, Mystic, Mutants, Street, Villain) for massive bonus power. Secret Classified Lots reveal only when SOLD!</div>
              <div><strong style="color:#e879f9">3. SQUAD FORMATION &amp; RELICS:</strong> Assign your best 3 heroes to Stark Tower, Asgard Bridge &amp; Sanctum Sanctorum. Spend leftover cash on Infinity Relics!</div>
              <div><strong style="color:var(--red)">4. 3D ARENA CLASH:</strong> Cards collide in high-VFX 3D battles. Final score blends Clash wins + Team Power + Synergies + Bargains + Leftover Cash!</div>
            </div>
          </div>
        </div>
      `;
    }

    if (this.modal === 'CHAT' && this.state) {
      return `
        <div class="modal-backdrop" id="modal-backdrop">
          <div class="modal-card">
            <div class="modal-header">
              <div class="modal-title">VAULT CHAT</div>
              <button class="icon-btn" id="btn-close-modal">✕</button>
            </div>
            <div style="max-height:260px;overflow-y:auto;display:flex;flex-direction:column-reverse;gap:6px;margin-bottom:10px">
              ${this.state.chat
                .map(
                  (m) => `<div style="background:rgba(15,23,42,0.8);padding:7px 10px;border-radius:10px;font-size:0.82rem">
                    <strong style="color:${m.color}">${m.sender}:</strong> ${m.text}
                  </div>`
                )
                .join('')}
            </div>
            <div style="display:flex;gap:6px">
              <input class="input-field" id="input-chat" maxlength="120" placeholder="Say something..." />
              <button class="btn btn-gold btn-sm" id="btn-send-chat">Send</button>
            </div>
          </div>
        </div>
      `;
    }

    return '';
  }

  private bindHandlers() {
    const q = <T extends HTMLElement>(sel: string) => this.root.querySelector<T>(sel);
    const qa = <T extends HTMLElement>(sel: string) => Array.from(this.root.querySelectorAll<T>(sel));

    q('#btn-sound')?.addEventListener('click', () => {
      this.sound.enabled = !this.sound.enabled;
      const p = this.getProfile();
      p.soundEnabled = this.sound.enabled;
      saveProfile(p);
      this.render();
    });

    q('#btn-fullscreen')?.addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    });

    q('#btn-home')?.addEventListener('click', () => {
      this.sound.unlock();
      if (this.state) this.room.leaveRoom();
      this.vaultMode = false;
      this.arena.setVaultMode(false);
      this.arena.setPhase('TITLE');
      this.modal = 'NONE';
      this.render();
    });

    q('#btn-profile')?.addEventListener('click', () => {
      this.sound.unlock();
      this.modal = 'PROFILE';
      this.render();
    });

    q('#btn-open-chat')?.addEventListener('click', () => {
      this.modal = 'CHAT';
      this.render();
    });

    // Title actions
    q('#btn-play-online')?.addEventListener('click', () => {
      this.sound.unlock();
      this.modal = 'ONLINE';
      this.render();
    });

    q('#btn-quick-solo')?.addEventListener('click', () => {
      this.sound.unlock();
      this.room.startQuickSolo();
    });

    q('#btn-pass-play')?.addEventListener('click', () => {
      this.sound.unlock();
      this.room.startPassAndPlay(2);
    });

    q('#btn-vault')?.addEventListener('click', () => {
      this.sound.unlock();
      this.vaultMode = true;
      this.arena.setVaultMode(true, this.vaultCardId);
      this.render();
    });

    q('#btn-rules')?.addEventListener('click', () => {
      this.modal = 'RULES';
      this.render();
    });

    // Online Modal
    q('#btn-create-room')?.addEventListener('click', async () => {
      this.modal = 'NONE';
      this.render();
      await this.room.createOnlineRoom();
    });

    const joinInp = q<HTMLInputElement>('#input-join-code');
    joinInp?.addEventListener('input', () => {
      this.joinCodeInput = joinInp.value.toUpperCase();
    });

    q('#btn-join-room')?.addEventListener('click', async () => {
      const code = joinInp?.value || this.joinCodeInput;
      this.modal = 'NONE';
      this.render();
      await this.room.joinOnlineRoom(code);
    });

    // Lobby actions
    q('#btn-copy-link')?.addEventListener('click', () => {
      if (!this.state) return;
      const url = `${window.location.origin}${window.location.pathname}?room=${this.state.roomCode}`;
      navigator.clipboard?.writeText(url).catch(() => {});
      this.toast(`Invite link copied for ${this.state.roomCode}!`, 'good');
    });

    q('#btn-leave-room')?.addEventListener('click', () => this.room.leaveRoom());
    q('#btn-add-ai')?.addEventListener('click', () => this.room.addAIBot());
    q('#btn-start-match')?.addEventListener('click', () => {
      this.sound.unlock();
      this.room.startGame();
    });

    qa('[data-kick]').forEach((el) => {
      el.addEventListener('click', () => this.room.removePlayer(el.dataset.kick || ''));
    });

    qa('[data-set-rounds]').forEach((el) => {
      el.addEventListener('click', () => this.room.updateSettings({ totalRounds: Number(el.dataset.setRounds) }));
    });
    qa('[data-set-cash]').forEach((el) => {
      el.addEventListener('click', () => this.room.updateSettings({ startingCredits: Number(el.dataset.setCash) }));
    });
    qa('[data-set-timer]').forEach((el) => {
      el.addEventListener('click', () => this.room.updateSettings({ bidTimerSeconds: Number(el.dataset.setTimer) }));
    });
    q('#btn-toggle-mystery')?.addEventListener('click', () => {
      if (this.state) this.room.updateSettings({ mysteryLots: !this.state.settings.mysteryLots });
    });
    q('#btn-toggle-events')?.addEventListener('click', () => {
      if (this.state) this.room.updateSettings({ multiverseEvents: !this.state.settings.multiverseEvents });
    });

    // Auction actions
    q('#btn-flip-3d')?.addEventListener('click', () => this.arena.toggleCardFlip());
    if (this.state?.activeLot) {
      const lot = this.state.activeLot;
      const minBid = lot.highestBidderId ? lot.currentBid + lot.minIncrement : lot.currentBid;
      const me = this.getActiveMe(this.state);
      q('#btn-bid-min')?.addEventListener('click', () => this.room.placeBid(minBid));
      q('#btn-bid-plus3')?.addEventListener('click', () => this.room.placeBid(minBid + 3));
      q('#btn-bid-plus7')?.addEventListener('click', () => this.room.placeBid(minBid + 7));
      q('#btn-bid-allin')?.addEventListener('click', () => me && this.room.placeBid(me.credits));
      q('#btn-pass')?.addEventListener('click', () => this.room.passLot());
    }

    qa('[data-pnp-seat]').forEach((el) => {
      el.addEventListener('click', () => {
        if (this.state?.mode === 'PASS_AND_PLAY') {
          this.room.activePassTurnId = el.dataset.pnpSeat || '';
          this.render();
        }
      });
    });

    qa('[data-emote]').forEach((el) => {
      el.addEventListener('click', () => this.room.sendEmote(el.dataset.emote || '🔥', el.dataset.color || '#fbbf24'));
    });

    // Formation actions
    qa('[data-lane-slot]').forEach((el) => {
      el.addEventListener('click', () => {
        this.selectedLaneIdx = Number(el.dataset.laneSlot || 0);
        this.render();
      });
    });
    qa('[data-pick-card]').forEach((el) => {
      el.addEventListener('click', () => {
        if (!this.state) return;
        const me = this.getActiveMe(this.state);
        if (!me) return;
        const cid = el.dataset.pickCard || '';
        const next = [...me.lineup];
        const prevIdx = next.indexOf(cid);
        if (prevIdx !== -1) next[prevIdx] = null;
        next[this.selectedLaneIdx] = cid;
        this.room.setLineup(next);
      });
    });
    qa('[data-buy-relic]').forEach((el) => {
      el.addEventListener('click', () => {
        if (!this.state) return;
        const me = this.getActiveMe(this.state);
        const cardId = me?.lineup[this.selectedLaneIdx];
        if (cardId) this.room.buyRelic(el.dataset.buyRelic || '', cardId);
      });
    });
    q('#btn-ready-clash')?.addEventListener('click', () => this.room.confirmFormationReady());

    // Victory actions
    q('#btn-rematch')?.addEventListener('click', () => this.room.rematch());
    q('#btn-back-title')?.addEventListener('click', () => this.room.leaveRoom());

    // Vault actions
    q('#btn-close-vault')?.addEventListener('click', () => {
      this.vaultMode = false;
      this.arena.setVaultMode(false);
      this.render();
    });
    q('#btn-flip-vault')?.addEventListener('click', () => this.arena.toggleCardFlip());
    qa('[data-vault-filter]').forEach((el) => {
      el.addEventListener('click', () => {
        this.vaultFactionFilter = (el.dataset.vaultFilter as Faction | 'ALL') || 'ALL';
        this.render();
      });
    });
    qa('[data-vault-card]').forEach((el) => {
      el.addEventListener('click', () => {
        this.vaultCardId = el.dataset.vaultCard || 'spider_man';
        this.arena.setVaultMode(true, this.vaultCardId);
        this.render();
      });
    });

    // Modal shared close & inputs
    q('#btn-close-modal')?.addEventListener('click', () => {
      this.modal = 'NONE';
      this.render();
    });
    q('#modal-backdrop')?.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).id === 'modal-backdrop') {
        this.modal = 'NONE';
        this.render();
      }
    });

    // Profile modal handlers
    qa('[data-prof-glyph]').forEach((el) => {
      el.addEventListener('click', () => {
        const p = this.getProfile();
        p.avatarGlyph = el.dataset.profGlyph || '⚡';
        this.onProfileChange(p);
        this.render();
      });
    });
    qa('[data-prof-color]').forEach((el) => {
      el.addEventListener('click', () => {
        const p = this.getProfile();
        p.avatarColor = el.dataset.profColor || '#38bdf8';
        this.onProfileChange(p);
        this.render();
      });
    });
    qa('[data-prof-foil]').forEach((el) => {
      el.addEventListener('click', () => {
        const p = this.getProfile();
        const skin = el.dataset.profFoil as PlayerProfile['foilSkin'];
        if (skin && p.unlockedFoils.includes(skin)) {
          p.foilSkin = skin;
          this.arena.setFoilSkin(skin);
          this.onProfileChange(p);
          this.render();
        }
      });
    });
    q('#btn-save-profile')?.addEventListener('click', () => {
      const p = this.getProfile();
      const inp = q<HTMLInputElement>('#input-profile-name');
      if (inp && inp.value.trim()) p.name = inp.value.trim().slice(0, 16).toUpperCase();
      saveProfile(p);
      this.onProfileChange(p);
      this.modal = 'NONE';
      this.toast('Profile saved!', 'good');
      this.render();
    });

    // Chat send
    const sendChatFn = () => {
      const inp = q<HTMLInputElement>('#input-chat');
      if (inp && inp.value.trim()) {
        this.room.sendChat(inp.value.trim());
        inp.value = '';
      }
    };
    q('#btn-send-chat')?.addEventListener('click', sendChatFn);
    q<HTMLInputElement>('#input-chat')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sendChatFn();
    });
  }
}
