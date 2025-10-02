import { v4 } from 'uuid';
import { WebSocketEventEmitter } from '../../WebSocketEventEmitter';
import { Card } from './Card';
import { CardTemplates } from './CardTemplate';
import {
  GameEventBus,
  GameEventHandler,
  GameEventNames,
} from './GameEventsBus';
import { User, Users } from './User';
import { Zone, ZoneProps } from './Zone';
import { GAMES } from '../local/games';

export type GameOptions = {
  cardTemplates: CardTemplates;
  publicZoneNames?: string[];
  privateZoneNames?: string[];
  perPlayerZoneNames?: string[];
};

export class Game {
  id = v4();
  players: Users = new Users();
  currentTurn?: User;
  started = false;
  zones: Zone[] = [];
  emitter: WebSocketEventEmitter;
  cardTemplates: CardTemplates;
  privateZoneNames: string[];
  publicZoneNames: string[];
  perPlayerZoneNames: string[];

  constructor(
    emitter: WebSocketEventEmitter,
    {
      cardTemplates,
      publicZoneNames = [],
      privateZoneNames = [],
      perPlayerZoneNames = [],
    }: GameOptions
  ) {
    GAMES[this.id] = this;

    this.emitter = emitter;
    this.cardTemplates = cardTemplates;
    this.publicZoneNames = publicZoneNames;
    this.privateZoneNames = privateZoneNames;
    this.perPlayerZoneNames = perPlayerZoneNames;
  }

  start(users: Users) {
    this.players = users;
    this.currentTurn = users.list?.[0];
    this.started = true;
    this.createZones();
    this.emitter.message('Game has started');
    this.emitter.dataPerUser('zonesPerUser', this.getAllZonesCards.bind(this));
  }

  addZone(zoneProps: ZoneProps) {
    this.zones.push(new Zone(zoneProps, this.id));
  }

  createZones() {
    this.publicZoneNames.forEach((zoneName) =>
      this.addZone({ name: zoneName, faceUpFor: 'everyone' })
    );

    this.privateZoneNames.forEach((zoneName) =>
      this.addZone({ name: zoneName, faceUpFor: [] })
    );

    this.perPlayerZoneNames.forEach((zoneName) => {
      this.players.list.forEach(({ name: playerName, id: playerId }) => {
        this.addZone({
          name: `${playerName}_${zoneName}`,
          faceUpFor: [playerId],
          cards: [],
        });
      });
    });
  }

  nextTurn() {
    if (!this.started || !this.currentTurn) return;
    const currentPlayerIndex = this.players.list.findIndex(
      ({ id }) => id === this.currentTurn?.id
    );
    if (currentPlayerIndex === -1) return;

    if (currentPlayerIndex === this.players.list.length - 1) {
      this.currentTurn = this.players.list[0];
    } else {
      this.currentTurn = this.players.list[currentPlayerIndex + 1];
    }

    this.emitter.message(`${this.currentTurn?.name}'s turn`);
  }

  getAllZonesCards(userId: string) {
    return this.zones.reduce((acc, zone) => {
      return {
        ...acc,
        [zone.name]: zone.getCardsFor(userId, this.cardTemplates),
      };
    }, []);
  }

  getZoneByName(zoneName: string): Zone {
    const zone = this.zones.find(({ name }) => name === zoneName);
    if (!zone) throw new Error('Zone not found');

    return zone;
  }

  /**
   * Move a card from one zone to another by card id
   * @param cardId The id of the card to move
   * @param fromZoneName The name of the zone to move from
   * @param toZoneName The name of the zone to move to
   * @returns true if moved, false otherwise
   */
  moveCard(cardId: string, fromZoneName: string, toZoneName: string) {
    const fromZone = this.zones.find((z) => z.name === fromZoneName);
    const toZone = this.zones.find((z) => z.name === toZoneName);
    if (!fromZone || !toZone) throw new Error('Zone does not exist');

    const cardIndex = fromZone.cards.findIndex((c) => c.id === cardId);
    if (cardIndex === -1) throw new Error('Card not found');

    const movingCards = fromZone.cards.splice(cardIndex, 1);
    const card = movingCards[0];
    if (!card) throw new Error('Not enough cards');

    toZone.cards.push(card);
  }

  moveAll(fromZoneName: string, toZoneName: string) {
    const fromZone = this.zones.find((z) => z.name === fromZoneName);
    const toZone = this.zones.find((z) => z.name === toZoneName);
    if (!fromZone || !toZone) throw new Error('Zone does not exist');

    const movingCards = fromZone.cards.splice(0);

    toZone.cards.push(...movingCards);
  }

  deal(fromZoneName: string, toZoneName: string, numberOfCards = 1) {
    const fromZone = this.zones.find((z) => z.name === fromZoneName);
    const toZone = this.zones.find((z) => z.name === toZoneName);
    if (!fromZone || !toZone) throw new Error('Zone does not exist');

    const movingCards = fromZone.cards.splice(-numberOfCards, numberOfCards);
    if (movingCards.length !== numberOfCards)
      throw new Error('Not enough cards');

    movingCards.forEach((card) => card.faceUp());
    toZone.cards.push(...movingCards);
  }

  dealToPlayer(
    fromZoneName: string,
    playerZoneName: string,
    playerName: string,
    numberOfCards = 1
  ) {
    const player = this.players.list.find(({ name }) => name === playerName);
    if (!player) throw new Error('Player not found');
    const zoneName = `${player.name}_${playerZoneName}`;

    this.deal(fromZoneName, `${player.name}_${playerZoneName}`, numberOfCards);
    const playerZone = this.zones.find((z) => z.name === zoneName);
    playerZone?.cards.forEach((card) => card.setOwner(player));
  }

  dealToAllPlayers(
    fromZoneName: string,
    playerZoneName: string,
    numberOfCards = 1
  ) {
    while (numberOfCards > 0) {
      this.players.list.forEach(({ name }) =>
        this.dealToPlayer(fromZoneName, playerZoneName, name)
      );
      numberOfCards--;
    }
  }

  setZoneCardsFromTemplates(zoneName: string, cardTemplates: CardTemplates) {
    const zone = this.zones.find(({ name }) => name === zoneName);
    if (!zone) return;

    Object.keys(cardTemplates).forEach((templateId) => {
      zone.cards.push(new Card(templateId, this.id));
    });
  }
}
