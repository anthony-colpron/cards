import { cardTemplates } from '../data/mockData';
import { Engine } from '../Engine';

const gameEngine = new Engine({
  server: { port: 3000 },
  game: {
    cardTemplates,
    publicZoneNames: ['playArea'],
    perPlayerZoneNames: ['hand', 'discard'],
  },
});

gameEngine.startServer();
