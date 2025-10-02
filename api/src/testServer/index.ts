import { cardTemplates } from '../data/mockData';
import { Card } from '../data/models/Card';
import { Engine } from '../Engine';

const suits = ['♠', '♥', '♦', '♣']; // spades, hearts, diamonds, clubs
const ranks = [
  'A',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
];

const getValue = (cardName: string) => {
  if (cardName.includes('J')) return 11;
  if (cardName.includes('Q')) return 12;
  if (cardName.includes('K')) return 13;
  if (cardName.includes('A')) return 14;

  return +cardName.substring(0, cardName.length - 1);
};

const deck = suits
  .flatMap((suit) => ranks.map((rank) => `${rank}${suit}`))
  .reduce((acc, cardName) => {
    return {
      ...acc,
      [cardName]: {
        name: cardName,
        value: getValue(cardName),
      },
    };
  }, {});

const gameEngine = new Engine({
  server: { port: 3000 },
  game: {
    cardTemplates: deck,
    publicZoneNames: ['deck', 'playArea'],
    perPlayerZoneNames: ['hand', 'discard'],
  },
  gameEvents: {
    onCardMoved: (data, game) => {
      const playArea = game?.zones.find(({ name }) => name === 'playArea');
      if (playArea?.cards.length === game?.players.list.length) {
        const highestCard = playArea?.cards.reduce<Card | null>((acc, card) => {
          if (!acc) return card;
          if (acc.template?.value! < card.template?.value!) return card;
          return acc;
        }, null);

        if (highestCard && highestCard.owner) {
          game?.moveAll('playArea', `${highestCard.owner.name}_discard`);
        }
      }
    },
    onStart: () => {
      gameEngine.game.setZoneCardsFromTemplates('deck', deck);
      gameEngine.game.dealToAllPlayers('deck', 'hand', 4);
    },
  },
});

gameEngine.startServer();
