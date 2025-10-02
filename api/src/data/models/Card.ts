import { v4 } from 'uuid';
import { CardTemplate, CardTemplates } from './CardTemplate';
import { User } from './User';
import { BaseGameElement } from './BaseGameElement';

export class Card extends BaseGameElement {
  id: string;
  templateId: string;
  facing: 'up' | 'down' = 'down';
  owner?: User;

  constructor(templateId: string, gameId: string) {
    super(gameId);
    this.id = v4();
    this.templateId = templateId;
  }

  faceUp() {
    this.facing = 'up';
  }

  faceDown() {
    this.facing = 'down';
  }

  flip() {
    this.facing === 'up' ? this.faceDown() : this.faceUp;
  }

  setOwner(owner: User) {
    this.owner = owner;
  }

  get isFaceUp() {
    return this.facing === 'up';
  }

  get template(): CardTemplate | undefined {
    return this.game?.cardTemplates[this.templateId];
  }
}
