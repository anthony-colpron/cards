import { Card } from './models/Card';
import { CardTemplate } from './models/CardTemplate';

export const cardTemplates: Record<string, CardTemplate> = {
  faceDown: { name: 'faceDown' },
  one: { name: 'one', value: 1 },
  two: { name: 'two', value: 2 },
  three: { name: 'three', value: 3 },
  four: { name: 'four', value: 4 },
  five: { name: 'five', value: 5 },
  six: { name: 'six', value: 6 },
  seven: { name: 'seven', value: 7 },
  eight: { name: 'eight', value: 8 },
  nine: { name: 'nine', value: 9 },
  ten: { name: 'ten', value: 10 },
  eleven: { name: 'eleven', value: 11 },
  twelve: { name: 'twelve', value: 12 },
};

export const playerCards = [
  [new Card('one'), new Card('two'), new Card('three')],
  [new Card('four'), new Card('five'), new Card('six')],
  [new Card('seven'), new Card('eight'), new Card('nine')],
  [new Card('ten'), new Card('eleven'), new Card('twelve')],
];
