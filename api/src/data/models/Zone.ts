import { Card } from './Card';
import { CardTemplates } from './CardTemplate';

type ZoneProps = {
  name: string;
  faceUpFor: string[] | 'everyone';
  cards?: Card[];
};

export class Zone implements ZoneProps {
  name: string;
  faceUpFor: string[] | 'everyone';
  cards: Card[];

  constructor(params: ZoneProps) {
    this.name = params.name;
    this.faceUpFor = params.faceUpFor;
    this.cards = params.cards || [];
  }

  getCardsFor(userId: string, cardTemplates: CardTemplates) {
    if (this.faceUpFor === 'everyone' || this.faceUpFor.includes(userId))
      return this.cards.map((card) => ({
        ...card,
        template: card.getTemplate(cardTemplates),
      }));
    return this.cards.map(({ templateId, ...rest }) => ({
      ...rest,
      templateId: 'faceDown',
    }));
  }

  shuffle() {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j]!, this.cards[i]!];
    }
  }
}
