export type ArcTag = 'MCU' | 'SECRET WARS' | 'TIME RUNS OUT' | 'COSMIC' | 'STREET' | 'X-MEN' | 'MYSTIC';
export type Tier = 'BUDGET' | 'MID' | 'HEAVY' | 'GOD' | 'OMEGA';
export type GameMode = 'SOLO' | 'PASS_PLAY' | 'ONLINE';
export type Screen = 'TITLE' | 'LOBBY' | 'DRAFT' | 'BATTLE' | 'RESULT' | 'ROSTER';
export type Difficulty = 'STANDARD' | 'INCURSION' | 'SECRET_WARS';

export interface HeroDef {
  id: string;
  name: string;
  subtitle: string;
  cost: number;
  power: number;
  iq: number;
  tier: Tier;
  arc: ArcTag;
  tags: string[];
  accent: string;
  secondary: string;
  perk: string;
  counterIds?: string[]; // Boss IDs this hero specifically counters
  counterBonus?: number;
  counterNote?: string;
  portraitKind: string;
  hasGeneratedArt?: boolean;
}

export interface VillainDef {
  id: string;
  name: string;
  subtitle: string;
  threat: number;
  arc: ArcTag;
  tags: string[];
  accent: string;
  secondary: string;
  ability: string;
  portraitKind: string;
}

export interface SynergyDef {
  id: string;
  name: string;
  desc: string;
  bonus: number;
  color: string;
  heroIds?: string[]; // Specific duo/trio
  tag?: string;       // Or tag count >= minCount
  minCount?: number;
}

export interface PlayerDraft {
  id: string;
  name: string;
  color: string;
  glyph: string;
  isAI: boolean;
  isHost: boolean;
  connected: boolean;
  budget: number;
  startBudget: number;
  rerollsLeft: number;
  team: HeroDef[];
  choices: HeroDef[];
  pickCount: number;
  done: boolean;
  lastPickNote?: string;
}

export interface BattleBreakdown {
  playerId: string;
  playerName: string;
  playerColor: string;
  heroBasePower: number;
  synergyBonus: number;
  counterBonus: number;
  budgetEfficiencyBonus: number;
  totalTeamPower: number;
  villainTotalThreat: number;
  winProbability: number;
  didWin: boolean;
  verdict: string;
  mvpHero: HeroDef | null;
  activeSynergies: { name: string; bonus: number; desc: string; color: string }[];
  activeCounters: { hero: string; villain: string; bonus: number; note: string }[];
  duelLogs: { villainId: string; villainName: string; threat: number; heroName: string; dmg: number; defeated: boolean }[];
}

export interface OrganizerMessage {
  id: string;
  text: string;
  mood: 'HYPE' | 'WARN' | 'CLUTCH' | 'INFO';
  timestamp: number;
}

export interface RoomMatchState {
  roomCode: string;
  mode: GameMode;
  difficulty: Difficulty;
  playerCountTarget: number; // 1, 2, 3, or 4
  teamSize: number;          // 5 hero slots
  threatLevel: number;       // 0-100+
  bosses: VillainDef[];
  players: PlayerDraft[];
  turnPlayerId: string | null; // Used in PASS_PLAY sequential or null for simultaneous online
  turnEndsAt: number;
  turnSeconds: number;
  hostId: string;
  phase: 'LOBBY' | 'DRAFT' | 'BATTLE' | 'RESULT';
  organizerLog: OrganizerMessage[];
  results: BattleBreakdown[];
  roundSeq: number;
}
