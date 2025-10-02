import { Server } from 'socket.io';
import { Users } from './data/models/User';

export const EVENTS = {
  MESSAGE: 'message',
  ALL_USERS: 'allUsers',
};

export class WebSocketEventEmitter {
  io: Server;

  constructor(io: Server) {
    this.io = io;
  }
  message(message: string) {
    this.io.emit(EVENTS.MESSAGE, message);
  }

  allUsers(users: Users) {
    this.io.emit(EVENTS.ALL_USERS, users.list);
  }
  dataPerUser(eventName: string, getter: (userId: string) => any) {
    this.io.sockets.sockets.forEach((socket) => {
      socket.emit(eventName, getter(socket.data.userId));
    });
  }
}
