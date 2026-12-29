import Peer, { type DataConnection } from 'peerjs';
import type { RoomMatchState } from './types';

const PREFIX = 'marvel-bdraft-2026-';

export interface MultiplayerCallbacks {
  onState: (state: RoomMatchState) => void;
  onJoinRequest?: (peerId: string, name: string) => void;
  onRemoteAction?: (peerId: string, action: 'PICK' | 'REROLL' | 'REMATCH' | 'LEAVE', payload?: { heroId?: string }) => void;
  onToast?: (msg: string, tone?: 'info' | 'warn' | 'good') => void;
}

export class BudgetMultiplayer {
  private peer: Peer | null = null;
  private hostConn: DataConnection | null = null;
  private clientConns = new Map<string, DataConnection>();
  public isHost = false;
  public myPeerId = '';
  private cb: MultiplayerCallbacks;

  constructor(cb: MultiplayerCallbacks) {
    this.cb = cb;
  }

  public async host(roomCode: string): Promise<string> {
    this.destroy();
    this.isHost = true;
    const peerId = `${PREFIX}${roomCode.toUpperCase()}`;

    return new Promise((resolve, reject) => {
      const peer = new Peer(peerId, { debug: 0 });
      this.peer = peer;
      const timer = setTimeout(() => reject(new Error('Online signaling timeout — please retry.')), 9000);

      peer.on('open', (id) => {
        clearTimeout(timer);
        this.myPeerId = id;
        resolve(id);
      });

      peer.on('connection', (conn) => {
        conn.on('open', () => {
          this.clientConns.set(conn.peer, conn);
        });
        conn.on('data', (raw: unknown) => {
          const msg = raw as { kind: string; name?: string; action?: 'PICK' | 'REROLL' | 'REMATCH' | 'LEAVE'; heroId?: string };
          if (!msg || typeof msg !== 'object') return;
          if (msg.kind === 'JOIN') {
            this.cb.onJoinRequest?.(conn.peer, String(msg.name || 'PLAYER'));
          } else if (msg.kind === 'ACTION' && msg.action) {
            this.cb.onRemoteAction?.(conn.peer, msg.action, { heroId: msg.heroId });
          }
        });
        conn.on('close', () => {
          this.clientConns.delete(conn.peer);
          this.cb.onRemoteAction?.(conn.peer, 'LEAVE');
        });
      });

      peer.on('error', (err) => {
        clearTimeout(timer);
        reject(err);
      });
    });
  }

  public async join(roomCode: string, name: string): Promise<string> {
    this.destroy();
    this.isHost = false;
    const targetId = `${PREFIX}${roomCode.trim().toUpperCase()}`;

    return new Promise((resolve, reject) => {
      const peer = new Peer({ debug: 0 });
      this.peer = peer;
      const timer = setTimeout(() => reject(new Error(`Room ${roomCode.toUpperCase()} not found or host offline.`)), 10000);

      peer.on('open', (id) => {
        this.myPeerId = id;
        const conn = peer.connect(targetId, { reliable: true });
        this.hostConn = conn;

        conn.on('open', () => {
          clearTimeout(timer);
          conn.send({ kind: 'JOIN', name });
          resolve(id);
        });

        conn.on('data', (raw: unknown) => {
          const msg = raw as { kind: string; state?: RoomMatchState; msg?: string };
          if (!msg || typeof msg !== 'object') return;
          if (msg.kind === 'STATE' && msg.state) {
            this.cb.onState(msg.state);
          } else if (msg.kind === 'ERROR' && msg.msg) {
            this.cb.onToast?.(msg.msg, 'warn');
          }
        });

        conn.on('close', () => {
          this.cb.onToast?.('Disconnected from host room.', 'warn');
        });
      });

      peer.on('error', (err) => {
        clearTimeout(timer);
        reject(err);
      });
    });
  }

  public broadcast(state: RoomMatchState) {
    if (!this.isHost) return;
    const payload = { kind: 'STATE', state };
    this.clientConns.forEach((c) => {
      if (c.open) c.send(payload);
    });
  }

  public sendError(peerId: string, msg: string) {
    const c = this.clientConns.get(peerId);
    if (c?.open) c.send({ kind: 'ERROR', msg });
  }

  public sendAction(action: 'PICK' | 'REROLL' | 'REMATCH', heroId?: string) {
    if (this.hostConn?.open) {
      this.hostConn.send({ kind: 'ACTION', action, heroId });
    }
  }

  public destroy() {
    this.clientConns.forEach((c) => c.close());
    this.clientConns.clear();
    this.hostConn?.close();
    this.hostConn = null;
    this.peer?.destroy();
    this.peer = null;
    this.isHost = false;
  }
}
