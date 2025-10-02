import { v4 } from 'uuid';
import { BaseGameElement } from './BaseGameElement';

export class User extends BaseGameElement {
  id: string;
  name: string;

  constructor(name: string, gameId: string) {
    super(gameId);
    this.id = v4();
    this.name = name;
  }
}

export class Users {
  list: User[] = [];

  addUser(gameId: string) {
    const newUser = new User(`user_${this.list.length + 1}`, gameId);
    this.list.push(newUser);

    return newUser;
  }

  getAllNames() {
    return this.list.map(({ name }) => name);
  }
}
