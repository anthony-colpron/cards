import { EventEmitter } from '../../EventEmitter';
import { playerCards } from '../mockData';
import { CardTemplates } from './CardTemplate';
import { User, Users } from './User';
import { Zone } from './Zone';

export type GameOptions = {
  cardTemplates: CardTemplates;
  publicZoneNames?: string[];
  perPlayerZoneNames?: string[];
};

export class Game {
  players: Users = new Users();
  currentTurn?: User;
  started = false;
  zones: Zone[] = [];
  emitter: EventEmitter;
  cardTemplates: CardTemplates;
  publicZoneNames: string[];
  perPlayerZoneNames: string[];

  constructor(
    emitter: EventEmitter,
    {
      cardTemplates,
      publicZoneNames = [],
      perPlayerZoneNames = [],
    }: GameOptions
  ) {
    this.emitter = emitter;
    this.cardTemplates = cardTemplates;
    this.publicZoneNames = publicZoneNames;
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

  createZones() {
    this.zones = this.publicZoneNames.map(
      (zoneName) => new Zone({ name: zoneName, faceUpFor: 'everyone' })
    );

    this.perPlayerZoneNames.forEach((zoneName) => {
      this.players.list.forEach(({ name: playerName, id: playerId }) => {
        this.zones.push(
          new Zone({
            name: `${playerName}_${zoneName}`,
            faceUpFor: [playerId],
            cards: [],
          })
        );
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

  /**
   * Move a card from one zone to another by card id
   * @param cardId The id of the card to move
   * @param fromZoneName The name of the zone to move from
   * @param toZoneName The name of the zone to move to
   * @returns true if moved, false otherwise
   */
  moveCard(cardId: string, fromZoneName: string, toZoneName: string): boolean {
    const fromZone = this.zones.find((z) => z.name === fromZoneName);
    const toZone = this.zones.find((z) => z.name === toZoneName);
    if (!fromZone || !toZone) return false;

    const cardIndex = fromZone.cards.findIndex((c) => c.id === cardId);
    if (cardIndex === -1) return false;

    const cardArr = fromZone.cards.splice(cardIndex, 1);
    const card = cardArr[0];
    if (!card) return false;

    toZone.cards.push(card);
    return true;
  }
}
