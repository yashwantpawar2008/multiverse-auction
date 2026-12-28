import Peer, { type DataConnection } from 'peerjs';
import type { ChatMessage, FloatingEmote, RoomState } from '../game/types';

export interface PeerCallbacks {
  onState: (state: RoomState) => void;
  onPlayerJoined?: (player: { id: string; name: string; avatarColor: string; avatarGlyph: string }) => void;
  onRemoteAction?: (senderId: string, action: string, payload: Record<string, unknown>) => void;
  onEvent?: (type: string, data: Record<string, unknown>) => void;
  onError?: (msg: string) => void;
  onConnected?: (peerId: string) => void;
}

const PEER_PREFIX = 'mv-auction-2026-';

export class PeerTransport {
  private peer: Peer | null = null;
  private hostConn: DataConnection | null = null;
  private clientConns: Map<string, DataConnection> = new Map();
  private isHost = false;
  private roomCode = '';
  private callbacks: PeerCallbacks;

  constructor(callbacks: PeerCallbacks) {
    this.callbacks = callbacks;
  }

  public get active(): boolean {
    return Boolean(this.peer && !this.peer.destroyed);
  }

  public get hosting(): boolean {
    return this.isHost;
  }

  public async hostRoom(roomCode: string): Promise<string> {
    this.destroy();
    this.isHost = true;
    this.roomCode = roomCode.toUpperCase();
    const peerId = `${PEER_PREFIX}${this.roomCode}`;

    return new Promise((resolve, reject) => {
      const peer = new Peer(peerId, { debug: 0 });
      this.peer = peer;

      const timer = setTimeout(() => {
        reject(new Error('P2P signaling timeout. Try again or use Server mode.'));
      }, 9000);

      peer.on('open', (id) => {
        clearTimeout(timer);
        this.callbacks.onConnected?.(id);
        resolve(id);
      });

      peer.on('connection', (conn) => {
        conn.on('open', () => {
          this.clientConns.set(conn.peer, conn);
        });
        conn.on('data', (raw: unknown) => {
          const msg = raw as { kind: string; action?: string; payload?: Record<string, unknown>; player?: { id: string; name: string; avatarColor: string; avatarGlyph: string } };
          if (!msg || typeof msg !== 'object') return;
          if (msg.kind === 'JOIN' && msg.player) {
            this.callbacks.onPlayerJoined?.({ ...msg.player, id: conn.peer });
          } else if (msg.kind === 'ACTION' && msg.action) {
            this.callbacks.onRemoteAction?.(conn.peer, msg.action, msg.payload || {});
          }
        });
        conn.on('close', () => {
          this.clientConns.delete(conn.peer);
          this.callbacks.onRemoteAction?.(conn.peer, 'DISCONNECT', {});
        });
      });

      peer.on('error', (err) => {
        clearTimeout(timer);
        this.callbacks.onError?.(err.message || 'P2P connection error');
        reject(err);
      });
    });
  }

  public async joinRoom(
    roomCode: string,
    player: { id: string; name: string; avatarColor: string; avatarGlyph: string }
  ): Promise<string> {
    this.destroy();
    this.isHost = false;
    this.roomCode = roomCode.toUpperCase();
    const targetHostId = `${PEER_PREFIX}${this.roomCode}`;

    return new Promise((resolve, reject) => {
      const peer = new Peer({ debug: 0 });
      this.peer = peer;

      const timer = setTimeout(() => {
        reject(new Error(`Could not find live room ${this.roomCode}. Check the code and host status.`));
      }, 10000);

      peer.on('open', (myId) => {
        const conn = peer.connect(targetHostId, { reliable: true });
        this.hostConn = conn;

        conn.on('open', () => {
          clearTimeout(timer);
          conn.send({ kind: 'JOIN', player: { ...player, id: myId } });
          this.callbacks.onConnected?.(myId);
          resolve(myId);
        });

        conn.on('data', (raw: unknown) => {
          const msg = raw as { kind: string; state?: RoomState; type?: string; data?: Record<string, unknown>; msg?: string };
          if (!msg || typeof msg !== 'object') return;
          if (msg.kind === 'STATE' && msg.state) {
            this.callbacks.onState(msg.state);
          } else if (msg.kind === 'EVENT' && msg.type) {
            this.callbacks.onEvent?.(msg.type, msg.data || {});
          } else if (msg.kind === 'ERROR' && msg.msg) {
            this.callbacks.onError?.(msg.msg);
          }
        });

        conn.on('close', () => {
          this.callbacks.onError?.('Disconnected from host.');
        });
      });

      peer.on('error', (err) => {
        clearTimeout(timer);
        this.callbacks.onError?.(err.message || 'Could not reach room.');
        reject(err);
      });
    });
  }

  public broadcastState(state: RoomState) {
    if (!this.isHost) return;
    const payload = { kind: 'STATE', state };
    this.clientConns.forEach((conn) => {
      if (conn.open) conn.send(payload);
    });
  }

  public broadcastEvent(type: string, data: Record<string, unknown>) {
    if (!this.isHost) return;
    const payload = { kind: 'EVENT', type, data };
    this.clientConns.forEach((conn) => {
      if (conn.open) conn.send(payload);
    });
  }

  public sendAction(action: string, payload: Record<string, unknown> = {}) {
    if (this.hostConn && this.hostConn.open) {
      this.hostConn.send({ kind: 'ACTION', action, payload });
    }
  }

  public sendErrorTo(peerId: string, msg: string) {
    const conn = this.clientConns.get(peerId);
    if (conn && conn.open) conn.send({ kind: 'ERROR', msg });
  }

  public destroy() {
    this.clientConns.forEach((c) => c.close());
    this.clientConns.clear();
    if (this.hostConn) {
      this.hostConn.close();
      this.hostConn = null;
    }
    if (this.peer) {
      this.peer.destroy();
      this.peer = null;
    }
    this.isHost = false;
  }
}

export type { ChatMessage, FloatingEmote };
