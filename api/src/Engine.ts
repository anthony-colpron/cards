import { Server } from 'socket.io';
import { createServer } from 'http';
import { Game, GameOptions } from './data/models/Game';
import { Users } from './data/models/User';
import { WebSocketEventEmitter } from './WebSocketEventEmitter';
import {
  GameEventBus,
  GameEventHandler,
  GameEventNames,
} from './data/models/GameEventsBus';

type GameEvents = {
  onStart?: GameEventHandler;
  onCardMoved?: GameEventHandler;
};

type ServerOptions = {
  port?: number;
};

type Options = {
  game: GameOptions;
  server: ServerOptions;
  gameEvents: GameEvents;
};

export class Engine {
  io: Server;
  private httpServer;
  port: number;
  game: Game;
  users: Users = new Users();
  emitter: WebSocketEventEmitter;
  gameEventBus: GameEventBus;

  constructor({ server: { port = 3000 }, game, gameEvents }: Options) {
    this.httpServer = createServer();
    this.io = new Server(this.httpServer);
    this.port = port;
    this.emitter = new WebSocketEventEmitter(this.io);
    this.game = new Game(this.emitter, game);
    this.gameEventBus = new GameEventBus(this.game.id);
    this.registerEvents(gameEvents);

    this.io.on('connection', (socket) => {
      const newUser = this.users.addUser(this.game.id);
      socket.data.userId = newUser.id;
      this.emitter.message(`User '${newUser.name}' has connected`);
      this.emitter.allUsers(this.users);

      socket.on('start', () => {
        this.game.start(this.users);
        this.gameEventBus.emit(GameEventNames.Start);
      });

      socket.on('nextPlayer', () => {
        this.game.nextTurn();
        this.emitter.dataPerUser(
          'zonesPerUser',
          this.game.getAllZonesCards.bind(this)
        );
      });

      socket.on('getAllZonesCards', (data, callback) => {
        callback(this.game.getAllZonesCards(socket.data.userId));
      });

      socket.on('move', (_, callback) => {
        this.users.list.forEach(({ name }) => {
          const playerZoneName = `${name}_hand`;
          const data = {
            cardId: this.game.getZoneByName(playerZoneName).cards[0]
              ?.id as string,
            fromZoneName: playerZoneName,
            toZoneName: 'playArea',
          };
          this.game.moveCard(data.cardId, data.fromZoneName, data.toZoneName);

          this.gameEventBus.emit(GameEventNames.CardMoved, data);
        });

        callback(this.game.getAllZonesCards(socket.data.userId));
      });
    });
  }

  registerEvents(gameEvents: GameEvents) {
    if (gameEvents.onStart)
      this.gameEventBus.register(GameEventNames.Start, gameEvents.onStart);

    if (gameEvents.onCardMoved)
      this.gameEventBus.register(
        GameEventNames.CardMoved,
        gameEvents.onCardMoved
      );
  }

  startServer() {
    this.httpServer.listen(this.port);
  }
}
