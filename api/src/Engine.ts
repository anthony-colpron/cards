import { Server } from 'socket.io';
import { createServer } from 'http';
import { Game, GameOptions } from './data/models/Game';
import { Users } from './data/models/User';
import { EventEmitter } from './EventEmitter';
import { CardTemplate, CardTemplates } from './data/models/CardTemplate';

type ServerOptions = {
  port?: number;
};

type Options = {
  game: GameOptions;
  server: ServerOptions;
};

export class Engine {
  io: Server;
  private httpServer;
  port: number;
  game: Game;
  users: Users = new Users();
  emitter: EventEmitter;

  constructor({ server: { port = 3000 }, game }: Options) {
    this.httpServer = createServer();
    this.io = new Server(this.httpServer);
    this.port = port;
    this.emitter = new EventEmitter(this.io);
    this.game = new Game(this.emitter, game);

    this.io.on('connection', (socket) => {
      const newUser = this.users.addUser();
      socket.data.userId = newUser.id;
      this.emitter.message(`User '${newUser.name}' has connected`);
      this.emitter.allUsers(this.users);

      socket.on('start', () => {
        this.game.start(this.users);
      });

      socket.on('nextPlayer', () => {
        this.game.nextTurn();
      });

      socket.on('getAllZonesCards', (data, callback) => {
        callback(this.game.getAllZonesCards(socket.data.userId));
      });

      socket.on('move', (data, callback) => {
        this.game.moveCard(
          this.game.zones[0]?.cards[0]?.id as string,
          this.game.zones[0]?.name as string,
          this.game.zones[1]?.name as string
        );
        callback(this.game.getAllZonesCards(socket.data.userId));
      });
    });
  }

  startServer() {
    this.httpServer.listen(this.port);
  }
}
