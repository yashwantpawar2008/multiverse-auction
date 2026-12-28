import { io, type Socket } from 'socket.io-client';
import type { RoomState } from '../game/types';

export interface SocketCallbacks {
  onState: (state: RoomState) => void;
  onEvent?: (type: string, data: Record<string, unknown>) => void;
  onError?: (msg: string) => void;
  onDisconnect?: () => void;
}

export class SocketTransport {
  private socket: Socket | null = null;
  private callbacks: SocketCallbacks;

  constructor(callbacks: SocketCallbacks) {
    this.callbacks = callbacks;
  }

  public get connected(): boolean {
    return Boolean(this.socket?.connected);
  }

  public connect(): Promise<string> {
    if (this.socket?.connected && this.socket.id) return Promise.resolve(this.socket.id);

    return new Promise((resolve, reject) => {
      const socket = io({
        transports: ['websocket', 'polling'],
        timeout: 4000,
        reconnectionAttempts: 3
      });
      this.socket = socket;

      const timer = setTimeout(() => {
        socket.disconnect();
        this.socket = null;
        reject(new Error('Live server unavailable — switching to P2P Online!'));
      }, 3500);

      socket.once('connect', () => {
        clearTimeout(timer);
        resolve(socket.id || '');
      });

      socket.once('connect_error', (err) => {
        clearTimeout(timer);
        socket.disconnect();
        this.socket = null;
        reject(err);
      });

      socket.on('room:state', (state: RoomState) => {
        this.callbacks.onState(state);
      });

      socket.on('room:event', (payload: { type: string; data: Record<string, unknown> }) => {
        this.callbacks.onEvent?.(payload.type, payload.data || {});
      });

      socket.on('room:error', (msg: string) => {
        this.callbacks.onError?.(msg);
      });

      socket.on('disconnect', () => {
        this.callbacks.onDisconnect?.();
      });
    });
  }

  public emit(event: string, data: Record<string, unknown> = {}) {
    this.socket?.emit(event, data);
  }

  public disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }
}
