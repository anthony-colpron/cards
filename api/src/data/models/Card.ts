import { v4 } from 'uuid';
import { CardTemplates } from './CardTemplate';

export class Card {
  id: string;
  templateId: string;
  facing: 'up' | 'down' = 'down';

  constructor(templateId: string) {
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

  get isFaceUp() {
    return this.facing === 'up';
  }

  getTemplate(cardTemplates: CardTemplates) {
    return cardTemplates[this.templateId];
  }
}
