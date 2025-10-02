import { BaseGameElement } from './BaseGameElement';
import { Game } from './Game';

export enum GameEventNames {
  Start = 'start',
  CardMoved = 'CardMoved',
}

export type GameEventHandler<T = any> = (payload: T, game?: Game) => void;

export class GameEventBus extends BaseGameElement {
  constructor(gameId: string) {
    super(gameId);
  }
  private listeners: Map<string, GameEventHandler[]> = new Map();

  register(eventName: string, handler: GameEventHandler) {
    if (!this.listeners.has(eventName)) this.listeners.set(eventName, []);
    this.listeners.get(eventName)?.push(handler);
  }

  unregister(eventName: string, handler: GameEventHandler) {
    this.listeners.set(
      eventName,
      (this.listeners.get(eventName) || []).filter(
        (currentHandler) => currentHandler !== handler
      )
    );
  }

  emit<T = any>(eventName: string, payload?: T) {
    this.listeners
      .get(eventName)
      ?.forEach((handler) => handler(payload, this.game));
  }
}
