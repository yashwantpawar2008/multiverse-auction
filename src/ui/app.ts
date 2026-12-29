import { SoundFX } from '../game/audio';
import {
  applyHeroPick,
  applyReroll,
  autoPickBestAffordable,
  createMatchState,
  createRoomCode,
  dealOpeningHands,
  makePlayerDraft,
  pushOrganizer
} from '../game/draftEngine';
import { BudgetMultiplayer } from '../game/multiplayer';
import { DIFFICULTY_PRESETS, HERO_ROSTER, SYNERGIES, VILLAIN_ROSTER } from '../game/roster';
import type { Difficulty, GameMode, RoomMatchState, Screen } from '../game/types';
import type { Bg3D } from '../scene/bg3d';
import { getPortraitUrl } from '../scene/portraitRenderer';
import { makeQR } from './qr';

export class BudgetDraftApp {
  private root: HTMLElement;
  private bg: Bg3D;
  private sound = new SoundFX();
  private mp: BudgetMultiplayer;

  private screen: Screen = 'TITLE';
  private difficulty: Difficulty = 'SECRET_WARS';
  private playerName = 'PLAYER 1';
  private myId = 'local-host';
  private state: RoomMatchState | null = null;
  private joinCode = '';
  private onlineModeChoice: 'ONLINE' | 'PASS_PLAY' = 'ONLINE';
  private qrData = '';
  private qrCodeFor = '';
  private rosterTab: 'HEROES' | 'VILLAINS' = 'HEROES';
  private toasts: { id: number; msg: string; tone: 'info' | 'warn' | 'good' }[] = [];
  private toastSeq = 0;
  private tickId = 0;

  constructor(root: HTMLElement, bg: Bg3D) {
    this.root = root;
    this.bg = bg;
    try {
      const saved = localStorage.getItem('mbd_name');
      if (saved) this.playerName = saved;
    } catch { /* ignore */ }

    this.mp = new BudgetMultiplayer({
      onState: (st) => {
        this.state = st;
        this.syncScreenFromState();
        this.render();
      },
      onJoinRequest: (peerId, name) => this.handlePeerJoin(peerId, name),
      onRemoteAction: (peerId, action, payload) => this.handleRemoteAction(peerId, action, payload),
      onToast: (msg, tone) => this.toast(msg, tone)
    });

    this.tickId = window.setInterval(() => this.onTick(), 1000);
    this.render();
  }

  public destroy() {
    window.clearInterval(this.tickId);
    this.mp.destroy();
  }

  public async autoJoinFromUrl(code: string) {
    this.joinCode = code.toUpperCase();
    await this.joinOnlineRoom(code);
  }

  private toast(msg: string, tone: 'info' | 'warn' | 'good' = 'info') {
    const id = ++this.toastSeq;
    this.toasts.push({ id, msg, tone });
    this.renderToasts();
    window.setTimeout(() => {
      this.toasts = this.toasts.filter((t) => t.id !== id);
      this.renderToasts();
    }, 2800);
  }

  private renderToasts() {
    let el = this.root.querySelector('.toast-bar');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast-bar';
      this.root.appendChild(el);
    }
    el.innerHTML = this.toasts.map((t) => `<div class="toast ${t.tone}">${t.msg}</div>`).join('');
  }

  private syncScreenFromState() {
    if (!this.state) {
      this.screen = 'TITLE';
      this.bg.setMood(DIFFICULTY_PRESETS[this.difficulty].color);
      return;
    }
    if (this.state.phase === 'LOBBY') {
      this.screen = 'LOBBY';
      this.bg.setMood('#38bdf8');
      if (this.state.roomCode !== this.qrCodeFor) {
        this.qrCodeFor = this.state.roomCode;
        const link = `${window.location.origin}${window.location.pathname}?room=${this.state.roomCode}`;
        makeQR(link).then((d) => {
          this.qrData = d;
          this.render();
        });
      }
    } else if (this.state.phase === 'DRAFT') {
      this.screen = 'DRAFT';
      this.bg.setMood(DIFFICULTY_PRESETS[this.state.difficulty].color);
    } else if (this.state.phase === 'BATTLE') {
      this.screen = 'BATTLE';
      this.bg.setMood('#f43f5e');
      this.bg.pulse(0.45);
      this.sound.clash();
      window.setTimeout(() => {
        if (this.state && this.state.phase === 'BATTLE') {
          if (this.isAuthority()) {
            this.state.phase = 'RESULT';
            this.broadcastIfHost();
          }
          this.screen = 'RESULT';
          const top = this.state.results.find((r) => r.playerId === this.myId) || this.state.results[0];
          this.bg.setMood(top?.didWin ? '#10b981' : '#f43f5e');
          this.sound.verdict(Boolean(top?.didWin));
          this.render();
        }
      }, 1700);
    } else if (this.state.phase === 'RESULT') {
      this.screen = 'RESULT';
      const top = this.state.results.find((r) => r.playerId === this.myId) || this.state.results[0];
      this.bg.setMood(top?.didWin ? '#10b981' : '#f43f5e');
    }
  }

  private isAuthority(): boolean {
    if (!this.state) return false;
    if (this.state.mode === 'ONLINE') return this.mp.isHost;
    return true;
  }

  private broadcastIfHost() {
    if (this.state?.mode === 'ONLINE' && this.mp.isHost) {
      this.mp.broadcast(this.state);
    }
  }

  private onTick() {
    if (!this.state || this.state.phase !== 'DRAFT') return;
    // Update live turn countdown text in DOM for Pass & Play
    const timerEl = this.root.querySelector<HTMLElement>('#turn-timer');
    if (timerEl && this.state.mode === 'PASS_PLAY') {
      const s = Math.max(0, Math.ceil((this.state.turnEndsAt - Date.now()) / 1000));
      timerEl.textContent = `${s}s`;
      if (s === 0 && this.state.turnPlayerId && this.isAuthority()) {
        autoPickBestAffordable(this.state, this.state.turnPlayerId);
        this.syncScreenFromState();
        this.render();
      }
    }
  }

  private handlePeerJoin(peerId: string, name: string) {
    if (!this.state || !this.mp.isHost) return;
    if (this.state.players.length >= this.state.playerCountTarget) {
      this.mp.sendError(peerId, 'Room is full!');
      return;
    }
    const existing = this.state.players.find((p) => p.id === peerId);
    if (existing) existing.connected = true;
    else {
      this.state.players.push(makePlayerDraft(peerId, name, this.state.players.length, this.state.difficulty, false, false));
      pushOrganizer(this.state, `📲 ${name.toUpperCase()} joined from their phone! (${this.state.players.length}/${this.state.playerCountTarget})`, 'HYPE');
    }
    this.broadcastIfHost();
    this.render();
  }

  private handleRemoteAction(peerId: string, action: 'PICK' | 'REROLL' | 'REMATCH' | 'LEAVE', payload?: { heroId?: string }) {
    if (!this.state || !this.mp.isHost) return;
    if (action === 'PICK' && payload?.heroId) {
      const res = applyHeroPick(this.state, peerId, payload.heroId);
      if (res.ok) {
        this.syncScreenFromState();
        this.broadcastIfHost();
        this.render();
      }
    } else if (action === 'REROLL') {
      applyReroll(this.state, peerId);
      this.broadcastIfHost();
      this.render();
    } else if (action === 'REMATCH') {
      this.startRematch();
    } else if (action === 'LEAVE') {
      const p = this.state.players.find((x) => x.id === peerId);
      if (p) {
        p.connected = false;
        pushOrganizer(this.state, `⚠️ ${p.name} disconnected.`, 'WARN');
        this.broadcastIfHost();
        this.render();
      }
    }
  }

  private startLocal(mode: GameMode, count: number) {
    this.mp.destroy();
    this.myId = 'local-host';
    this.state = createMatchState({
      roomCode: 'LOCAL',
      mode,
      difficulty: this.difficulty,
      playerCountTarget: count,
      hostId: this.myId,
      hostName: this.playerName
    });
    this.syncScreenFromState();
    this.render();
  }

  private async hostOnline(targetCount: number) {
    this.mp.destroy();
    const code = createRoomCode();
    try {
      this.toast(`Creating live ${targetCount}P room ${code}...`, 'info');
      const pid = await this.mp.host(code);
      this.myId = pid;
      this.state = createMatchState({
        roomCode: code,
        mode: 'ONLINE',
        difficulty: this.difficulty,
        playerCountTarget: targetCount,
        hostId: pid,
        hostName: this.playerName
      });
      this.syncScreenFromState();
      this.render();
      this.toast(`Room ${code} ready! Share code or QR!`, 'good');
    } catch (err) {
      this.toast((err as Error)?.message || 'Failed to host room.', 'warn');
    }
  }

  private async joinOnlineRoom(rawCode: string) {
    const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length < 3) {
      this.toast('Enter valid 4-letter Room Code!', 'warn');
      return;
    }
    try {
      this.toast(`Connecting to room ${code}...`, 'info');
      const pid = await this.mp.join(code, this.playerName);
      this.myId = pid;
      this.toast(`Connected to ${code}!`, 'good');
    } catch (err) {
      this.toast((err as Error)?.message || 'Could not join room.', 'warn');
    }
  }

  private startOnlineDraft() {
    if (!this.state || !this.mp.isHost) return;
    dealOpeningHands(this.state);
    pushOrganizer(
      this.state,
      `🚨 ${DIFFICULTY_PRESETS[this.state.difficulty].label}! Threat ${this.state.threatLevel} — All players draft 5 heroes simultaneously!`,
      'CLUTCH'
    );
    this.syncScreenFromState();
    this.broadcastIfHost();
    this.render();
  }

  private addAIToLobby() {
    if (!this.state || !this.mp.isHost) return;
    if (this.state.players.length >= this.state.playerCountTarget) return;
    const idx = this.state.players.length;
    this.state.players.push(makePlayerDraft(`ai-${Date.now()}-${idx}`, `BOT ${idx}`, idx, this.state.difficulty, true, false));
    pushOrganizer(this.state, `🤖 AI Rival joined slot #${idx + 1}!`, 'INFO');
    this.broadcastIfHost();
    this.render();
  }

  private startRematch() {
    if (!this.state) return;
    if (this.state.mode === 'ONLINE' && !this.mp.isHost) {
      this.mp.sendAction('REMATCH');
      return;
    }
    this.state.roundSeq++;
    dealOpeningHands(this.state);
    pushOrganizer(this.state, `🔁 ROUND ${this.state.roundSeq}! New Villain Threat Squad spawned!`, 'HYPE');
    this.syncScreenFromState();
    this.broadcastIfHost();
    this.render();
  }

  private getActivePlayer() {
    if (!this.state) return undefined;
    if (this.state.mode === 'PASS_PLAY' && this.state.turnPlayerId) {
      return this.state.players.find((p) => p.id === this.state!.turnPlayerId) || this.state.players[0];
    }
    return this.state.players.find((p) => p.id === this.myId) || this.state.players[0];
  }

  public render() {
    let html = `
      <div class="topbar">
        <div class="brand" id="btn-home">⚡ MARVEL BUDGET DRAFT</div>
        <div style="display:flex;gap:6px">
          <button class="icon-btn" id="btn-sound" title="Audio">${this.sound.enabled ? '🔊' : '🔇'}</button>
          <button class="icon-btn" id="btn-roster" title="All Heroes & Villains">📚</button>
        </div>
      </div>
    `;

    if (this.screen === 'TITLE') html += this.renderTitle();
    else if (this.screen === 'LOBBY') html += this.renderLobby();
    else if (this.screen === 'DRAFT') html += this.renderDraft();
    else if (this.screen === 'BATTLE') html += this.renderBattleIntro();
    else if (this.screen === 'RESULT') html += this.renderResult();
    else if (this.screen === 'ROSTER') html += this.renderRoster();

    html += `<div class="toast-bar">${this.toasts.map((t) => `<div class="toast ${t.tone}">${t.msg}</div>`).join('')}</div>`;
    this.root.innerHTML = html;
    this.bind();
  }

  private renderTitle(): string {
    const preset = DIFFICULTY_PRESETS[this.difficulty];
    return `
      <div class="title-screen">
        <div>
          <div class="kicker">SECRET WARS &amp; TIME RUNS OUT EDITION • 62 CHARACTERS</div>
          <h1 class="hero-h1">MARVEL <span>BUDGET DRAFT</span></h1>
          <p style="font-family:var(--font-hud);color:#cbd5e1;margin-top:8px;font-size:0.95rem">
            Build a 5-hero team on a tight budget to beat OP Villains • Solo or 2P / 3P / 4P Live!
          </p>
        </div>

        <div style="max-width:340px;width:100%">
          <input class="input" id="inp-name" maxlength="14" value="${this.playerName}" placeholder="Your Hero Name" style="text-align:center"/>
        </div>

        <div style="width:100%;max-width:680px">
          <div style="font-family:var(--font-hud);font-size:0.74rem;color:var(--muted);margin-bottom:6px;letter-spacing:1.2px">CHOOSE THREAT TIER</div>
          <div class="diff-row">
            ${(Object.keys(DIFFICULTY_PRESETS) as Difficulty[])
              .map((k) => {
                const d = DIFFICULTY_PRESETS[k];
                return `<button class="diff-btn ${this.difficulty === k ? 'active' : ''}" data-diff="${k}">
                  <div style="font-size:0.68rem;color:${d.color}">${d.badge}</div>
                  <div style="font-weight:700;font-size:0.95rem">${d.label}</div>
                  <div style="font-size:0.7rem;color:var(--muted)">$${d.budget} • ${d.bossCount} Bosses</div>
                </button>`;
              })
              .join('')}
          </div>
          <div style="font-size:0.74rem;color:#cbd5e1;margin-top:6px">${preset.desc}</div>
        </div>

        <div class="mode-grid">
          <button class="btn btn-gold" id="btn-solo">⚡ Solo vs Bosses</button>
          <button class="btn btn-purple" id="btn-solo-ai">🤖 Solo vs AI Rival</button>
        </div>

        <div class="panel" style="max-width:680px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px">
            <div style="font-family:var(--font-hud);font-weight:700;font-size:0.82rem;color:var(--gold)">MULTIPLAYER MODE (AI ORGANIZED!)</div>
            <div style="display:flex;gap:4px">
              <button class="btn btn-sm ${this.onlineModeChoice === 'ONLINE' ? 'btn-cyan' : 'btn-dark'}" id="btn-mp-online">📱 Separate Phones</button>
              <button class="btn btn-sm ${this.onlineModeChoice === 'PASS_PLAY' ? 'btn-cyan' : 'btn-dark'}" id="btn-mp-pnp">📲 Same Phone</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px">
            <button class="btn btn-red" data-mp-count="2">👥 2 Players</button>
            <button class="btn btn-red" data-mp-count="3">👥 3 Players</button>
            <button class="btn btn-red" data-mp-count="4">👥 4 Players</button>
          </div>
          <div style="display:flex;gap:6px">
            <input class="input" id="inp-join" maxlength="6" placeholder="ROOM CODE (e.g. AB12)" value="${this.joinCode}" style="text-transform:uppercase;text-align:center"/>
            <button class="btn btn-green btn-sm" id="btn-join" style="min-width:110px">Join Live</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderLobby(): string {
    const st = this.state!;
    const shareUrl = `${window.location.origin}${window.location.pathname}?room=${st.roomCode}`;
    return `
      <div class="lobby-grid">
        <div class="panel">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:12px">
            <div>
              <div style="font-family:var(--font-hud);font-size:0.72rem;color:var(--cyan)">LIVE ${st.playerCountTarget}-PLAYER ROOM (ALAG-ALAG PHONES)</div>
              <div class="room-code-big">${st.roomCode}</div>
            </div>
            <button class="btn btn-cyan btn-sm" id="btn-copy-invite">📋 Copy Invite Link</button>
          </div>

          <div class="ai-banner"><span>🤖</span><span>${st.organizerLog[0]?.text || 'Waiting for players...'}</span></div>

          <div style="display:flex;flex-direction:column;gap:8px;margin:12px 0">
            ${st.players
              .map(
                (p, i) => `<div style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border-radius:11px;background:rgba(15,23,42,0.85);border:1px solid ${p.color}">
                  <div style="display:flex;align-items:center;gap:8px">
                    <span style="font-size:1.25rem">${p.glyph}</span>
                    <strong style="font-family:var(--font-hud)">${p.name}</strong>
                    ${p.isHost ? '<span style="font-size:0.65rem;color:var(--gold)">HOST</span>' : ''}
                    ${p.isAI ? '<span style="font-size:0.65rem;color:var(--cyan)">AI</span>' : ''}
                  </div>
                  <span style="font-size:0.72rem;color:var(--green)">● Slot #${i + 1}</span>
                </div>`
              )
              .join('')}
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${this.mp.isHost && st.players.length < st.playerCountTarget ? `<button class="btn btn-dark btn-sm" id="btn-add-ai">+ Add AI Bot</button>` : ''}
            ${this.mp.isHost ? `<button class="btn btn-gold" id="btn-start-online" style="flex:1">🚀 START DRAFT (${st.players.length}/${st.playerCountTarget})</button>` : `<div style="font-family:var(--font-hud);color:var(--gold);padding:8px">Waiting for Host to start...</div>`}
          </div>
        </div>

        <div class="panel" style="text-align:center">
          <div style="font-family:var(--font-hud);font-size:0.78rem;color:var(--gold);font-weight:700">SCAN ON FRIEND'S PHONE</div>
          ${this.qrData ? `<div class="qr-wrap"><img src="${this.qrData}" alt="QR Join"/></div>` : `<div style="padding:20px;color:var(--muted)">Generating QR...</div>`}
          <div style="font-size:0.68rem;color:var(--muted);margin-top:8px;word-break:break-all">${shareUrl}</div>
        </div>
      </div>
    `;
  }

  private renderDraft(): string {
    const st = this.state!;
    const me = this.getActivePlayer()!;
    const org = st.organizerLog[0];
    const preset = DIFFICULTY_PRESETS[st.difficulty];

    // Live active synergies preview
    const myIds = new Set(me.team.map((h) => h.id));
    const activeSyns = SYNERGIES.filter((s) =>
      s.heroIds ? s.heroIds.every((id) => myIds.has(id)) : s.tag && s.minCount ? me.team.filter((h) => h.tags.includes(s.tag!)).length >= s.minCount : false
    );

    return `
      <!-- Villain Threat Header (Exact YouTube Shorts layout!) -->
      <div class="panel boss-panel">
        <div class="threat-head">
          <div>
            <div style="font-family:var(--font-hud);font-size:0.72rem;color:#fecdd3;letter-spacing:1px">${preset.label} • BEAT THESE ${st.bosses.length} VILLAINS!</div>
            <div class="threat-pill">THREAT LEVEL: ${st.threatLevel}</div>
          </div>
          <div style="font-family:var(--font-hud);font-size:0.76rem;color:#e2e8f0">
            Total Threat: <strong style="color:#fb7185">${st.bosses.reduce((s, b) => s + b.threat, 0)}</strong>
          </div>
        </div>
        <div class="boss-row">
          ${st.bosses
            .map(
              (b) => `<div class="boss-card">
                <img src="${getPortraitUrl(b.portraitKind, b.accent, b.secondary)}" alt="${b.name}" />
                <div class="boss-arc">${b.arc}</div>
                <div class="boss-threat">☠ ${b.threat}</div>
                <div class="boss-overlay">
                  <div class="boss-name">${b.name}</div>
                  <div style="font-size:0.62rem;color:#fecdd3">${b.ability}</div>
                </div>
              </div>`
            )
            .join('')}
        </div>
      </div>

      <!-- AI Organizer Live Commentary -->
      ${org ? `<div class="ai-banner ${org.mood}"><span>🤖</span><span>${org.text}</span></div>` : ''}

      <!-- Multiplayer Status Ribbon -->
      ${
        st.players.length > 1
          ? `<div class="rivals-strip">
              ${st.players
                .map(
                  (p) => `<div class="rival-pill ${p.id === me.id ? 'active' : ''} ${p.done ? 'done' : ''}">
                    ${p.glyph} <strong>${p.name}</strong> • $${p.budget} • ${p.team.length}/${st.teamSize} ${p.done ? '✅' : ''}
                  </div>`
                )
                .join('')}
            </div>`
          : ''
      }

      <!-- Budget, Turn & Reroll Controls -->
      <div class="status-bar">
        <div>
          <div style="font-family:var(--font-hud);font-size:0.7rem;color:var(--muted)">
            ${me.name} • PICK ${Math.min(st.teamSize, me.team.length + 1)} / ${st.teamSize}
            ${st.mode === 'PASS_PLAY' ? ` • <span id="turn-timer" style="color:var(--gold)">${Math.max(0, Math.ceil((st.turnEndsAt - Date.now()) / 1000))}s</span>` : ''}
          </div>
          <div class="budget-num ${me.budget <= 18 ? 'low' : ''}">$${me.budget} LEFT</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="btn btn-purple btn-sm" id="btn-reroll" ${me.done || me.rerollsLeft <= 0 ? 'disabled' : ''}>
            🎲 Reroll (${me.rerollsLeft})
          </button>
          <button class="btn btn-dark btn-sm" id="btn-new-bosses">New Villains</button>
        </div>
      </div>

      <!-- 3 Hero Choice Cards -->
      ${
        me.done
          ? `<div class="panel" style="text-align:center;padding:28px 16px;margin-bottom:12px">
              <div style="font-family:var(--font-display);font-size:2rem;color:var(--gold)">SQUAD LOCKED IN!</div>
              <div style="color:#cbd5e1;font-family:var(--font-hud);margin-top:4px">Waiting for remaining players to finish drafting...</div>
            </div>`
          : `<div class="choices-grid">
              ${me.choices
                .map((h) => {
                  const afford = h.cost <= me.budget;
                  const counterBoss = st.bosses.find((b) => h.counterIds?.includes(b.id));
                  return `<div class="hero-choice tier-${h.tier} ${afford ? '' : 'cant-afford'}" data-pick="${h.id}">
                    <div class="choice-art">
                      <img src="${getPortraitUrl(h.portraitKind, h.accent, h.secondary, h.hasGeneratedArt)}" alt="${h.name}" />
                      <div class="tier-badge" style="color:${h.accent}">${h.arc}</div>
                      <div class="price-tag ${afford ? '' : 'too-much'}">$${h.cost}</div>
                      ${counterBoss ? `<div class="counter-ribbon">⚡ +${h.counterBonus || 12} vs ${counterBoss.name}</div>` : ''}
                    </div>
                    <div class="choice-info">
                      <div class="choice-name">${h.name}</div>
                      <div class="choice-sub">${h.subtitle}</div>
                      <div class="choice-stats">
                        <span style="color:var(--gold)">PWR ${h.power}</span>
                        <span style="color:var(--cyan)">IQ ${h.iq}</span>
                      </div>
                      <div class="choice-perk">${afford ? h.perk : 'CAN’T AFFORD'}</div>
                    </div>
                  </div>`;
                })
                .join('')}
            </div>`
      }

      <!-- Bottom 5-Slot Drafted Squad -->
      <div class="panel">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px">
          <div style="font-family:var(--font-hud);font-weight:700;font-size:0.78rem;color:var(--gold)">${me.name}'S SQUAD (${me.team.length}/${st.teamSize})</div>
          <div style="font-family:var(--font-hud);font-size:0.76rem;color:#cbd5e1">
            Base PWR: <strong>${me.team.reduce((s, h) => s + h.power, 0)}</strong>
          </div>
        </div>
        <div class="team-slots">
          ${Array.from({ length: st.teamSize })
            .map((_, idx) => {
              const h = me.team[idx];
              return h
                ? `<div class="slot-box filled">
                    <img src="${getPortraitUrl(h.portraitKind, h.accent, h.secondary, h.hasGeneratedArt)}" alt="${h.name}" />
                    <div class="boss-overlay"><div class="boss-name" style="font-size:0.72rem">${h.name}</div><div style="font-size:0.62rem;color:var(--gold)">$${h.cost} • PWR ${h.power}</div></div>
                  </div>`
                : `<div class="slot-box"><span style="font-family:var(--font-hud);font-size:0.72rem;color:var(--muted)">SLOT ${idx + 1}</span></div>`;
            })
            .join('')}
        </div>
        ${activeSyns.length ? `<div style="margin-top:6px">${activeSyns.map((s) => `<span class="syn-pill">✦ ${s.name} +${s.bonus}</span>`).join('')}</div>` : ''}
      </div>
    `;
  }

  private renderBattleIntro(): string {
    return `
      <div class="panel" style="text-align:center;padding:64px 20px;margin:auto 0;border-color:var(--red)">
        <div class="kicker">BATTLE SIMULATION</div>
        <h2 style="font-family:var(--font-display);font-size:clamp(2.8rem,9vw,5rem);color:var(--gold);margin-top:10px">DO WE WIN?!</h2>
        <p style="font-family:var(--font-hud);color:#cbd5e1;margin-top:8px">Calculating synergies, comic counters &amp; Multiverse odds...</p>
      </div>
    `;
  }

  private renderResult(): string {
    const st = this.state!;
    const myRes = st.results.find((r) => r.playerId === this.myId) || st.results[0];
    return `
      <div class="verdict-box ${myRes.didWin ? '' : 'loss'}">
        <div style="font-family:var(--font-hud);font-size:0.78rem;color:#cbd5e1;letter-spacing:1.5px">${myRes.playerName} • WIN CHANCE ${myRes.winProbability}%</div>
        <div class="verdict-title">${myRes.verdict}</div>
        <div style="font-family:var(--font-hud);font-size:1.05rem;margin-top:6px">
          TEAM <strong style="color:var(--green)">${myRes.totalTeamPower}</strong> VS VILLAINS <strong style="color:#fb7185">${myRes.villainTotalThreat}</strong>
        </div>
        <div style="font-size:0.76rem;color:#cbd5e1;margin-top:4px">
          Base ${myRes.heroBasePower} + Synergies ${myRes.synergyBonus} + Counters ${myRes.counterBonus} + Cash Bonus ${myRes.budgetEfficiencyBonus}
        </div>
      </div>

      ${
        st.results.length > 1
          ? `<div class="panel" style="margin-bottom:10px">
              <div style="font-family:var(--font-display);font-size:1.4rem;color:var(--gold);margin-bottom:4px">🏆 MULTIPLAYER LEADERBOARD</div>
              ${st.results
                .map(
                  (r, i) => `<div class="duel-row" style="border-color:${i === 0 ? 'var(--gold)' : 'var(--border)'}">
                    <div><strong>#${i + 1} ${r.playerName}</strong> <span style="color:${r.didWin ? 'var(--green)' : '#fb7185'}">${r.didWin ? 'WON' : 'LOST'}</span></div>
                    <div><strong>${r.totalTeamPower}</strong> vs ${r.villainTotalThreat} (${r.winProbability}%)</div>
                  </div>`
                )
                .join('')}
            </div>`
          : ''
      }

      <div class="panel" style="margin-bottom:10px">
        <div style="font-family:var(--font-display);font-size:1.35rem;color:var(--cyan);margin-bottom:6px">CLASH BREAKDOWN</div>
        ${myRes.activeSynergies.map((s) => `<span class="syn-pill">✦ ${s.name} +${s.bonus}</span>`).join('')}
        ${myRes.activeCounters.map((c) => `<span class="syn-pill" style="border-color:var(--gold);color:#fef08a">⚡ ${c.hero} vs ${c.villain} (+${c.bonus})</span>`).join('')}
        ${myRes.duelLogs
          .map(
            (d) => `<div class="duel-row">
              <span><strong>${d.heroName}</strong> (${d.dmg}) → <strong>${d.villainName}</strong> (${d.threat})</span>
              <span style="color:${d.defeated ? 'var(--green)' : '#fb7185'}">${d.defeated ? 'DEFEATED ✅' : 'SURVIVED ☠'}</span>
            </div>`
          )
          .join('')}
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn-gold" id="btn-rematch" style="flex:1">🔄 Draft Again</button>
        <button class="btn btn-cyan" id="btn-share-result">📋 Share Result</button>
        <button class="btn btn-dark" id="btn-exit-home">Menu</button>
      </div>
    `;
  }

  private renderRoster(): string {
    const list = this.rosterTab === 'HEROES' ? HERO_ROSTER : VILLAIN_ROSTER;
    return `
      <div class="panel">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
          <div style="font-family:var(--font-display);font-size:1.8rem;color:var(--gold)">
            COMICS VAULT (${HERO_ROSTER.length} HEROES • ${VILLAIN_ROSTER.length} VILLAINS)
          </div>
          <div style="display:flex;gap:6px">
            <button class="btn btn-sm ${this.rosterTab === 'HEROES' ? 'btn-cyan' : 'btn-dark'}" id="tab-heroes">Heroes (${HERO_ROSTER.length})</button>
            <button class="btn btn-sm ${this.rosterTab === 'VILLAINS' ? 'btn-red' : 'btn-dark'}" id="tab-villains">Villains (${VILLAIN_ROSTER.length})</button>
            <button class="btn btn-sm btn-dark" id="btn-close-roster">Back</button>
          </div>
        </div>
        <div class="roster-grid">
          ${list
            .map((item) => {
              const isHero = 'cost' in item;
              return `<div class="boss-card" style="border-color:${item.accent}">
                <img src="${getPortraitUrl(item.portraitKind, item.accent, item.secondary, isHero ? item.hasGeneratedArt : false)}" alt="${item.name}" />
                <div class="boss-arc">${item.arc}</div>
                <div class="boss-threat" style="background:${isHero ? '#16a34a' : '#e11d48'}">${isHero ? `$${item.cost}` : `☠ ${item.threat}`}</div>
                <div class="boss-overlay">
                  <div class="boss-name" style="font-size:0.86rem">${item.name}</div>
                  <div style="font-size:0.62rem;color:#cbd5e1">${isHero ? `PWR ${item.power} • IQ ${item.iq}` : item.subtitle}</div>
                </div>
              </div>`;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  private bind() {
    const q = <T extends HTMLElement>(s: string) => this.root.querySelector<T>(s);
    const qa = <T extends HTMLElement>(s: string) => Array.from(this.root.querySelectorAll<T>(s));

    const saveName = () => {
      const inp = q<HTMLInputElement>('#inp-name');
      if (inp && inp.value.trim()) {
        this.playerName = inp.value.trim().toUpperCase().slice(0, 14);
        try { localStorage.setItem('mbd_name', this.playerName); } catch { /* ignore */ }
      }
    };

    q('#btn-home')?.addEventListener('click', () => {
      this.mp.destroy();
      this.state = null;
      this.screen = 'TITLE';
      this.render();
    });
    q('#btn-sound')?.addEventListener('click', () => {
      this.sound.enabled = !this.sound.enabled;
      this.render();
    });
    q('#btn-roster')?.addEventListener('click', () => {
      this.screen = 'ROSTER';
      this.render();
    });
    q('#btn-close-roster')?.addEventListener('click', () => {
      this.screen = this.state ? 'DRAFT' : 'TITLE';
      this.render();
    });
    q('#tab-heroes')?.addEventListener('click', () => { this.rosterTab = 'HEROES'; this.render(); });
    q('#tab-villains')?.addEventListener('click', () => { this.rosterTab = 'VILLAINS'; this.render(); });

    // Title
    qa('[data-diff]').forEach((el) => el.addEventListener('click', () => {
      saveName();
      this.difficulty = el.dataset.diff as Difficulty;
      this.bg.setMood(DIFFICULTY_PRESETS[this.difficulty].color);
      this.render();
    }));
    q('#btn-mp-online')?.addEventListener('click', () => { this.onlineModeChoice = 'ONLINE'; this.render(); });
    q('#btn-mp-pnp')?.addEventListener('click', () => { this.onlineModeChoice = 'PASS_PLAY'; this.render(); });

    q('#btn-solo')?.addEventListener('click', () => { saveName(); this.startLocal('SOLO', 1); });
    q('#btn-solo-ai')?.addEventListener('click', () => { saveName(); this.startLocal('SOLO', 2); });
    qa('[data-mp-count]').forEach((el) => el.addEventListener('click', () => {
      saveName();
      const count = Number(el.dataset.mpCount || 2);
      if (this.onlineModeChoice === 'ONLINE') this.hostOnline(count);
      else this.startLocal('PASS_PLAY', count);
    }));
    const joinInp = q<HTMLInputElement>('#inp-join');
    joinInp?.addEventListener('input', () => { this.joinCode = joinInp.value.toUpperCase(); });
    q('#btn-join')?.addEventListener('click', () => {
      saveName();
      this.joinOnlineRoom(joinInp?.value || this.joinCode);
    });

    // Lobby
    q('#btn-copy-invite')?.addEventListener('click', () => {
      if (!this.state) return;
      const url = `${window.location.origin}${window.location.pathname}?room=${this.state.roomCode}`;
      navigator.clipboard?.writeText(url).catch(() => {});
      this.toast(`Copied invite link for ${this.state.roomCode}!`, 'good');
    });
    q('#btn-add-ai')?.addEventListener('click', () => this.addAIToLobby());
    q('#btn-start-online')?.addEventListener('click', () => this.startOnlineDraft());

    // Draft
    qa('[data-pick]').forEach((el) => el.addEventListener('click', () => {
      if (!this.state) return;
      const heroId = el.dataset.pick || '';
      const me = this.getActivePlayer();
      const hero = me?.choices.find((c) => c.id === heroId);
      if (!me || !hero || hero.cost > me.budget) return;
      this.sound.pick(hero.tier === 'OMEGA' || hero.tier === 'GOD');
      this.bg.pulse(hero.tier === 'OMEGA' ? 0.35 : 0.14);

      if (this.state.mode === 'ONLINE' && !this.mp.isHost) {
        this.mp.sendAction('PICK', heroId);
        return;
      }
      applyHeroPick(this.state, me.id, heroId);
      this.syncScreenFromState();
      this.broadcastIfHost();
      this.render();
    }));

    q('#btn-reroll')?.addEventListener('click', () => {
      if (!this.state) return;
      const me = this.getActivePlayer();
      if (!me || me.rerollsLeft <= 0) return;
      this.sound.reroll();
      if (this.state.mode === 'ONLINE' && !this.mp.isHost) {
        this.mp.sendAction('REROLL');
        return;
      }
      applyReroll(this.state, me.id);
      this.broadcastIfHost();
      this.render();
    });

    q('#btn-new-bosses')?.addEventListener('click', () => this.startRematch());

    // Result
    q('#btn-rematch')?.addEventListener('click', () => this.startRematch());
    q('#btn-exit-home')?.addEventListener('click', () => {
      this.mp.destroy();
      this.state = null;
      this.screen = 'TITLE';
      this.render();
    });
    q('#btn-share-result')?.addEventListener('click', () => {
      if (!this.state) return;
      const r = this.state.results.find((x) => x.playerId === this.myId) || this.state.results[0];
      const txt = `⚡ Marvel Budget Draft (${this.state.difficulty}): ${r.verdict} (${r.totalTeamPower} vs ${r.villainTotalThreat}) | Squad: ${this.getActivePlayer()?.team.map((h) => h.name).join(', ')} | Play: ${window.location.origin}${window.location.pathname}`;
      navigator.clipboard?.writeText(txt).catch(() => {});
      this.toast('Result copied! Paste on WhatsApp/Discord!', 'good');
    });
  }
}
