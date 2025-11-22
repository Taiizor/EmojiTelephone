import * as signalR from '@microsoft/signalr';
import { RoomState } from '../types';

export class GameService {
  private connection: signalR.HubConnection | null = null;
  private onRoomUpdateCallbacks: ((state: RoomState) => void)[] = [];
  private onErrorCallbacks: ((error: string) => void)[] = [];
  private connectPromise: Promise<void> | null = null;
  private handlersRegistered: boolean = false;

  async connect() {
    // If already connected or connecting, return existing promise
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      return;
    }

    if (this.connectPromise) {
      return this.connectPromise;
    }

    // If connection exists but is disconnected, clean it up
    if (this.connection) {
      try {
        await this.connection.stop();
      } catch {
        // Ignore errors when stopping
      }
      this.connection = null;
      this.handlersRegistered = false; // Reset flag when cleaning up connection
    }

    this.connectPromise = (async () => {
      try {
        this.connection = new signalR.HubConnectionBuilder()
          .withUrl('http://localhost:5000/gamehub')
          .withAutomaticReconnect()
          .build();

        // Only register SignalR event handlers once per connection
        if (!this.handlersRegistered) {
          this.connection.on('RoomUpdate', (state: RoomState) => {
            console.log('RoomUpdate received:', state);
            this.onRoomUpdateCallbacks.forEach(cb => cb(state));
          });

          this.connection.on('RoomCreated', (data: { id: string; roomCode: string; playerId: string }) => {
            console.log('Room created:', data);
          });

          this.connection.on('RoomJoined', (data: { roomId: string; playerId: string; roomCode: string }) => {
            console.log('Room joined:', data);
          });

          this.connection.on('GameStarted', () => {
            console.log('Game started');
          });

          this.connection.on('Error', (error: string) => {
            this.onErrorCallbacks.forEach(cb => cb(error));
          });

          this.handlersRegistered = true;
        }

        await this.connection.start();
        console.log('SignalR connected successfully');
      } finally {
        this.connectPromise = null;
      }
    })();

    return this.connectPromise;
  }

  async disconnect() {
    if (this.connection) {
      try {
        await this.connection.stop();
      } catch {
        // Ignore errors when stopping
      }
      this.connection = null;
    }
    this.connectPromise = null;
    this.handlersRegistered = false;
  }

  onRoomUpdate(callback: (state: RoomState) => void) {
    // Prevent duplicate callbacks
    if (!this.onRoomUpdateCallbacks.includes(callback)) {
      this.onRoomUpdateCallbacks.push(callback);
    }
  }

  onError(callback: (error: string) => void) {
    // Prevent duplicate callbacks
    if (!this.onErrorCallbacks.includes(callback)) {
      this.onErrorCallbacks.push(callback);
    }
  }

  async createRoom(nickname: string): Promise<void> {
    if (!this.connection) throw new Error('Not connected');
    await this.connection.invoke('CreateRoom', nickname);
  }

  async joinRoom(roomCode: string, nickname: string): Promise<void> {
    if (!this.connection) throw new Error('Not connected');
    await this.connection.invoke('JoinRoom', roomCode, nickname);
  }

  async startGame(roomId: string): Promise<void> {
    if (!this.connection) throw new Error('Not connected');
    await this.connection.invoke('StartGame', roomId);
  }

  async submitText(roomId: string, text: string): Promise<void> {
    if (!this.connection) throw new Error('Not connected');
    await this.connection.invoke('SubmitText', roomId, text);
  }

  async submitEmoji(roomId: string, emoji: string): Promise<void> {
    if (!this.connection) throw new Error('Not connected');
    await this.connection.invoke('SubmitEmoji', roomId, emoji);
  }

  async nextSlide(roomId: string): Promise<void> {
    if (!this.connection) throw new Error('Not connected');
    await this.connection.invoke('NextSlide', roomId);
  }

  async previousSlide(roomId: string): Promise<void> {
    if (!this.connection) throw new Error('Not connected');
    await this.connection.invoke('PreviousSlide', roomId);
  }

  async playAgain(roomId: string): Promise<void> {
    if (!this.connection) throw new Error('Not connected');
    await this.connection.invoke('PlayAgain', roomId);
  }

  async getRoomState(roomId: string): Promise<void> {
    if (!this.connection) throw new Error('Not connected');
    await this.connection.invoke('GetRoomState', roomId);
  }
}

export const gameService = new GameService();
