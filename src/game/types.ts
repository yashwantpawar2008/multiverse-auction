export type Faction = 'AVENGERS' | 'COSMIC' | 'MYSTIC' | 'MUTANTS' | 'STREET' | 'VILLAIN';
export type Rarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC';
export type GamePhase =
  | 'TITLE'
  | 'LOBBY'
  | 'AUCTION_INTRO'
  | 'AUCTION_BID'
  | 'AUCTION_SOLD'
  | 'FORMATION'
  | 'BATTLE_INTRO'
  | 'BATTLE_ROUND'
  | 'VICTORY';

export type TransportMode = 'LOCAL' | 'PASS_AND_PLAY' | 'SOCKET' | 'PEER';

export type FoilSkin = 'CLASSIC' | 'PRISM' | 'VIBRANIUM' | 'NOIR';

export type AIPersonality = 'AGGRESSIVE' | 'SNIPER' | 'SYNERGY' | 'BALANCED';

export interface CardAbility {
  name: string;
  tag: 'BUFF' | 'DRAIN' | 'ECONOMY' | 'SHIELD' | 'COUNTER' | 'CHAOS' | 'ARENA';
  shortDesc: string;
}

export interface HeroCard {
  id: string;
  name: string;
  alias: string;
  faction: Faction;
  rarity: Rarity;
  power: number;
  atk: number;
  def: number;
  tec: number;
  baseBid: number;
  accentHex: string;
  secondaryHex: string;
  iconGlyph: string;
  artVariant: string;
  hasGeneratedArt?: boolean;
  ability: CardAbility;
  lore: string;
}

export interface ArenaDef {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  bonusFaction: Faction[];
  bonusStat: 'ATK' | 'DEF' | 'TEC';
  bonusAmount: number;
  accentHex: string;
}

export interface RelicDef {
  id: string;
  name: string;
  cost: number;
  shortDesc: string;
  colorHex: string;
  glyph: string;
}

export interface AuctionEvent {
  id: string;
  name: string;
  badge: string;
  description: string;
  colorHex: string;
}

export interface OwnedCard {
  cardId: string;
  paid: number;
  roundWon: number;
  relicId?: string | null;
}

export interface PlayerState {
  id: string;
  name: string;
  avatarColor: string;
  avatarGlyph: string;
  isAI: boolean;
  aiStyle?: AIPersonality;
  isHost: boolean;
  ready: boolean;
  connected: boolean;
  credits: number;
  spent: number;
  passedCount: number;
  cards: OwnedCard[];
  lineup: (string | null)[]; // 3 lane cardIds
  battleScore: number;
  wins: number;
  bargainValue: number;
  relicsBought: string[];
  seatIndex: number;
}

export interface BidEntry {
  playerId: string;
  playerName: string;
  amount: number;
  timestamp: number;
}

export interface ActiveLot {
  round: number;
  totalRounds: number;
  cardId: string;
  isMystery: boolean;
  revealed: boolean;
  event: AuctionEvent | null;
  currentBid: number;
  highestBidderId: string | null;
  highestBidderName: string | null;
  minIncrement: number;
  timerEndsAt: number;
  timerDurationMs: number;
  passedPlayerIds: string[];
  bidHistory: BidEntry[];
  soldToId: string | null;
  soldPrice: number;
  goingStage: 0 | 1 | 2; // 0 normal, 1 going once, 2 going twice
}

export interface LaneClashBreakdown {
  laneIndex: number;
  arenaId: string;
  playerAId: string;
  playerBId: string;
  cardAId: string | null;
  cardBId: string | null;
  powerA: number;
  powerB: number;
  bonusNotesA: string[];
  bonusNotesB: string[];
  winnerId: string | 'DRAW';
  creditStealA: number;
  creditStealB: number;
  vfxTag: string;
}

export interface MatchupResult {
  roundIndex: number;
  playerAId: string;
  playerBId: string;
  lanes: LaneClashBreakdown[];
  laneWinsA: number;
  laneWinsB: number;
  matchWinnerId: string | 'DRAW';
}

export interface FinalStanding {
  playerId: string;
  name: string;
  avatarColor: string;
  avatarGlyph: string;
  isAI: boolean;
  battleScore: number;
  teamPower: number;
  creditsLeft: number;
  synergyBonus: number;
  bargainBonus: number;
  totalScore: number;
  awards: string[];
  rank: number;
}

export interface GameSettings {
  totalRounds: number;
  startingCredits: number;
  bidTimerSeconds: number;
  mysteryLots: boolean;
  multiverseEvents: boolean;
  maxPlayers: number;
}

export interface FloatingEmote {
  id: string;
  playerId: string;
  playerName: string;
  text: string;
  color: string;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  sender: string;
  color: string;
  text: string;
  isSystem?: boolean;
  timestamp: number;
}

export interface RoomState {
  roomCode: string;
  mode: TransportMode;
  phase: GamePhase;
  settings: GameSettings;
  players: PlayerState[];
  deckOrder: string[];
  activeLot: ActiveLot | null;
  arenas: ArenaDef[];
  formationEndsAt: number;
  formationReadyIds: string[];
  matchups: MatchupResult[];
  activeMatchupIndex: number;
  activeLaneIndex: number;
  standings: FinalStanding[];
  chat: ChatMessage[];
  lastEmote: FloatingEmote | null;
  hostId: string;
  phaseToken: number;
}

export interface PlayerProfile {
  name: string;
  avatarColor: string;
  avatarGlyph: string;
  xp: number;
  matchesPlayed: number;
  wins: number;
  totalSpent: number;
  highestBid: number;
  bestScore: number;
  foilSkin: FoilSkin;
  unlockedFoils: FoilSkin[];
  achievements: string[];
  history: {
    date: string;
    mode: string;
    rank: number;
    players: number;
    score: number;
    mvpCard: string;
  }[];
  soundEnabled: boolean;
  volume: number;
}
