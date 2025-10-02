import { GAMES } from '../local/games';

export class BaseGameElement {
  gameId: string;

  constructor(gameId: string) {
    this.gameId = gameId;
  }

  get game() {
    return GAMES[this.gameId];
  }
}
