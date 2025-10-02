import { v4 } from 'uuid';

export class User {
  id: string;
  name: string;

  constructor(name: string) {
    this.id = v4();
    this.name = name;
  }
}

export class Users {
  list: User[] = [];

  addUser() {
    const newUser = new User(`user_${this.list.length + 1}`);
    this.list.push(newUser);

    return newUser;
  }

  getAllNames() {
    return this.list.map(({ name }) => name);
  }
}
