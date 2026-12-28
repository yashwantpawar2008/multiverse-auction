import type { ArenaDef, AuctionEvent, Faction, HeroCard, Rarity, RelicDef } from './types';

export const FACTION_META: Record<Faction, { label: string; color: string; bg: string; synergy2: string; synergy3: string }> = {
  AVENGERS: {
    label: 'AVENGERS',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.16)',
    synergy2: '+14 Team PWR',
    synergy3: '+32 Team PWR & +10% Tech'
  },
  COSMIC: {
    label: 'COSMIC',
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.16)',
    synergy2: '+16 Team PWR',
    synergy3: '+34 Team PWR & Starlight Crit'
  },
  MYSTIC: {
    label: 'MYSTIC',
    color: '#e879f9',
    bg: 'rgba(232, 121, 249, 0.16)',
    synergy2: 'Hex Shield +12 PWR',
    synergy3: 'Supreme Shield +30 PWR'
  },
  MUTANTS: {
    label: 'MUTANTS',
    color: '#34d399',
    bg: 'rgba(52, 211, 153, 0.16)',
    synergy2: '+12 Regen DEF',
    synergy3: '+28 Regen PWR'
  },
  STREET: {
    label: 'STREET',
    color: '#fb7185',
    bg: 'rgba(251, 113, 133, 0.16)',
    synergy2: '+10 Counter PWR',
    synergy3: '+26 PWR & Ambush'
  },
  VILLAIN: {
    label: 'VILLAIN',
    color: '#ef4444',
    bg: 'rgba(239, 68, 68, 0.18)',
    synergy2: 'Steal 6M & +14 PWR',
    synergy3: 'Dominion +34 PWR'
  }
};

export const RARITY_META: Record<Rarity, { label: string; color: string; glow: number; borderHex: string; order: number }> = {
  COMMON: { label: 'COMMON', color: '#94a3b8', glow: 0.4, borderHex: '#64748b', order: 1 },
  RARE: { label: 'RARE', color: '#38bdf8', glow: 0.75, borderHex: '#0ea5e9', order: 2 },
  EPIC: { label: 'EPIC', color: '#f43f5e', glow: 1.0, borderHex: '#e11d48', order: 3 },
  LEGENDARY: { label: 'LEGENDARY', color: '#fbbf24', glow: 1.35, borderHex: '#f59e0b', order: 4 },
  MYTHIC: { label: 'MYTHIC', color: '#22d3ee', glow: 1.75, borderHex: '#fde047', order: 5 }
};

export const HERO_CARDS: HeroCard[] = [
  // AVENGERS
  {
    id: 'iron_man',
    name: 'IRON MAN',
    alias: 'Tony Stark',
    faction: 'AVENGERS',
    rarity: 'LEGENDARY',
    power: 94,
    atk: 96,
    def: 88,
    tec: 98,
    baseBid: 18,
    accentHex: '#ef4444',
    secondaryHex: '#facc15',
    iconGlyph: '⚡',
    artVariant: 'iron_man',
    ability: { name: 'Arc Overload', tag: 'BUFF', shortDesc: '+10 PWR to all Avengers allies.' },
    lore: 'Bleeding-edge nano armor powered by a blazing clean-energy arc reactor.'
  },
  {
    id: 'captain_america',
    name: 'CAPTAIN AMERICA',
    alias: 'Steve Rogers',
    faction: 'AVENGERS',
    rarity: 'EPIC',
    power: 86,
    atk: 80,
    def: 95,
    tec: 82,
    baseBid: 14,
    accentHex: '#2563eb',
    secondaryHex: '#ef4444',
    iconGlyph: '🛡️',
    artVariant: 'captain_america',
    ability: { name: 'Vibranium Wall', tag: 'SHIELD', shortDesc: 'Immune to debuffs, +14 DEF.' },
    lore: 'Unbreakable will backed by an iconic star-spangled vibranium shield.'
  },
  {
    id: 'hulk',
    name: 'HULK',
    alias: 'Bruce Banner',
    faction: 'AVENGERS',
    rarity: 'LEGENDARY',
    power: 93,
    atk: 99,
    def: 94,
    tec: 42,
    baseBid: 17,
    accentHex: '#22c55e',
    secondaryHex: '#84cc16',
    iconGlyph: '💥',
    artVariant: 'hulk',
    ability: { name: 'Gamma Rage', tag: 'BUFF', shortDesc: '+5 PWR for each card you passed.' },
    lore: 'The madder he gets, the stronger he hits — raw gamma shockwaves.'
  },
  {
    id: 'black_widow',
    name: 'BLACK WIDOW',
    alias: 'Natasha Romanoff',
    faction: 'AVENGERS',
    rarity: 'RARE',
    power: 76,
    atk: 78,
    def: 70,
    tec: 84,
    baseBid: 9,
    accentHex: '#fb7185',
    secondaryHex: '#334155',
    iconGlyph: '🕷️',
    artVariant: 'black_widow',
    ability: { name: 'Shadow Strike', tag: 'ECONOMY', shortDesc: 'Steal 6M Credits on Clash win.' },
    lore: 'Master spy whose tactical precision swings impossible matchups.'
  },
  {
    id: 'war_machine',
    name: 'WAR MACHINE',
    alias: 'James Rhodes',
    faction: 'AVENGERS',
    rarity: 'RARE',
    power: 79,
    atk: 85,
    def: 82,
    tec: 78,
    baseBid: 10,
    accentHex: '#64748b',
    secondaryHex: '#f97316',
    iconGlyph: '🚀',
    artVariant: 'war_machine',
    ability: { name: 'Barrage Fire', tag: 'ARENA', shortDesc: '+12 PWR in Stark Tower.' },
    lore: 'Heavy ordnance aerial superiority built for relentless frontlines.'
  },

  // COSMIC
  {
    id: 'thor',
    name: 'THOR',
    alias: 'God of Thunder',
    faction: 'COSMIC',
    rarity: 'LEGENDARY',
    power: 95,
    atk: 97,
    def: 92,
    tec: 85,
    baseBid: 19,
    accentHex: '#38bdf8',
    secondaryHex: '#f59e0b',
    iconGlyph: '🔨',
    artVariant: 'thor',
    ability: { name: 'Bifrost Strike', tag: 'ARENA', shortDesc: '+16 PWR in Asgard Bridge.' },
    lore: 'Heir to Asgard wielding storm-forged thunder across the Nine Realms.'
  },
  {
    id: 'captain_marvel',
    name: 'CAPTAIN MARVEL',
    alias: 'Carol Danvers',
    faction: 'COSMIC',
    rarity: 'LEGENDARY',
    power: 92,
    atk: 94,
    def: 88,
    tec: 90,
    baseBid: 16,
    accentHex: '#f59e0b',
    secondaryHex: '#ef4444',
    iconGlyph: '✦',
    artVariant: 'captain_marvel',
    ability: { name: 'Binary Surge', tag: 'COUNTER', shortDesc: '+15 PWR vs Villain cards.' },
    lore: 'Living supernova blazing with photon energy across deep space.'
  },
  {
    id: 'silver_surfer',
    name: 'SILVER SURFER',
    alias: 'Norrin Radd',
    faction: 'COSMIC',
    rarity: 'EPIC',
    power: 89,
    atk: 84,
    def: 90,
    tec: 95,
    baseBid: 15,
    accentHex: '#cbd5e1',
    secondaryHex: '#38bdf8',
    iconGlyph: '☄️',
    artVariant: 'silver_surfer',
    ability: { name: 'Power Cosmic', tag: 'SHIELD', shortDesc: 'Immune to hexes, +8 team PWR.' },
    lore: 'Glides between dying stars channeling pure celestial energy.'
  },
  {
    id: 'star_lord',
    name: 'STAR-LORD',
    alias: 'Peter Quill',
    faction: 'COSMIC',
    rarity: 'COMMON',
    power: 70,
    atk: 72,
    def: 64,
    tec: 78,
    baseBid: 7,
    accentHex: '#f97316',
    secondaryHex: '#0ea5e9',
    iconGlyph: '🎧',
    artVariant: 'star_lord',
    ability: { name: 'Bluff Play', tag: 'ECONOMY', shortDesc: 'Refund 5M Credits when won.' },
    lore: 'Outlaw strategist who turns reckless gambles into galactic wins.'
  },
  {
    id: 'rocket',
    name: 'ROCKET',
    alias: 'Subject 89P13',
    faction: 'COSMIC',
    rarity: 'COMMON',
    power: 68,
    atk: 76,
    def: 56,
    tec: 88,
    baseBid: 7,
    accentHex: '#d97706',
    secondaryHex: '#22d3ee',
    iconGlyph: '💣',
    artVariant: 'rocket',
    ability: { name: 'Heavy Ordnance', tag: 'COUNTER', shortDesc: '+14 PWR vs Mystic foes.' },
    lore: 'Trigger-happy genius engineer with bigger guns than everyone else.'
  },

  // MYSTIC
  {
    id: 'doctor_strange',
    name: 'DOCTOR STRANGE',
    alias: 'Stephen Strange',
    faction: 'MYSTIC',
    rarity: 'LEGENDARY',
    power: 91,
    atk: 84,
    def: 88,
    tec: 99,
    baseBid: 17,
    accentHex: '#f59e0b',
    secondaryHex: '#06b6d4',
    iconGlyph: '👁️',
    artVariant: 'doctor_strange',
    ability: { name: 'Time Loop', tag: 'BUFF', shortDesc: '+12 PWR in Sanctum & +6 allies.' },
    lore: 'Sorcerer Supreme bending space, mirror dimensions, and time itself.'
  },
  {
    id: 'scarlet_witch',
    name: 'SCARLET WITCH',
    alias: 'Wanda Maximoff',
    faction: 'MYSTIC',
    rarity: 'MYTHIC',
    power: 97,
    atk: 98,
    def: 80,
    tec: 99,
    baseBid: 22,
    accentHex: '#f43f5e',
    secondaryHex: '#fb7185',
    iconGlyph: '✦',
    artVariant: 'scarlet_witch',
    ability: { name: 'Chaos Hex', tag: 'DRAIN', shortDesc: 'Drains 14 PWR from lane enemy.' },
    lore: 'Reality fractures at her fingertips under waves of scarlet chaos.'
  },
  {
    id: 'ghost_rider',
    name: 'GHOST RIDER',
    alias: 'Johnny Blaze',
    faction: 'MYSTIC',
    rarity: 'EPIC',
    power: 84,
    atk: 90,
    def: 82,
    tec: 72,
    baseBid: 13,
    accentHex: '#f97316',
    secondaryHex: '#facc15',
    iconGlyph: '🔥',
    artVariant: 'ghost_rider',
    ability: { name: 'Penance Stare', tag: 'COUNTER', shortDesc: 'Bonus PWR = rival ATK / 6.' },
    lore: 'Hellfire chains and an unstoppable burning gaze of vengeance.'
  },
  {
    id: 'wong',
    name: 'WONG',
    alias: 'Sorcerer Guardian',
    faction: 'MYSTIC',
    rarity: 'COMMON',
    power: 71,
    atk: 64,
    def: 76,
    tec: 84,
    baseBid: 7,
    accentHex: '#eab308',
    secondaryHex: '#f43f5e',
    iconGlyph: '🌀',
    artVariant: 'wong',
    ability: { name: 'Portal Guard', tag: 'SHIELD', shortDesc: '+9 PWR to allied lane cards.' },
    lore: 'Keeper of Kamar-Taj whose golden wards lock down any breach.'
  },

  // MUTANTS
  {
    id: 'wolverine',
    name: 'WOLVERINE',
    alias: 'Logan',
    faction: 'MUTANTS',
    rarity: 'EPIC',
    power: 87,
    atk: 93,
    def: 88,
    tec: 58,
    baseBid: 14,
    accentHex: '#facc15',
    secondaryHex: '#0ea5e9',
    iconGlyph: '⚔️',
    artVariant: 'wolverine',
    ability: { name: 'Healing Factor', tag: 'BUFF', shortDesc: 'Regenerates +11 PWR in Clash.' },
    lore: 'Adamantium claws paired with relentless feral regeneration.'
  },
  {
    id: 'magneto',
    name: 'MAGNETO',
    alias: 'Erik Lehnsherr',
    faction: 'MUTANTS',
    rarity: 'LEGENDARY',
    power: 90,
    atk: 92,
    def: 89,
    tec: 91,
    baseBid: 16,
    accentHex: '#e11d48',
    secondaryHex: '#94a3b8',
    iconGlyph: '🧲',
    artVariant: 'magneto',
    ability: { name: 'Magnetic Crush', tag: 'COUNTER', shortDesc: '-14 PWR to Avengers foes.' },
    lore: 'Commands electromagnetic storms that tear steel fortresses apart.'
  },
  {
    id: 'storm',
    name: 'STORM',
    alias: 'Ororo Munroe',
    faction: 'MUTANTS',
    rarity: 'RARE',
    power: 80,
    atk: 82,
    def: 74,
    tec: 86,
    baseBid: 10,
    accentHex: '#e0f2fe',
    secondaryHex: '#38bdf8',
    iconGlyph: '🌩️',
    artVariant: 'storm',
    ability: { name: 'Tempest Call', tag: 'ARENA', shortDesc: '+12 PWR in Asgard Bridge.' },
    lore: 'Summons raging cyclones and sky-splitting thunder at will.'
  },
  {
    id: 'deadpool',
    name: 'DEADPOOL',
    alias: 'Wade Wilson',
    faction: 'MUTANTS',
    rarity: 'RARE',
    power: 78,
    atk: 84,
    def: 76,
    tec: 65,
    baseBid: 9,
    accentHex: '#dc2626',
    secondaryHex: '#0f172a',
    iconGlyph: '💀',
    artVariant: 'deadpool',
    ability: { name: '4th Wall Break', tag: 'CHAOS', shortDesc: 'Wildcard +6 to +18 PWR swing!' },
    lore: 'Breaks every rule in the rulebook — including the auction timer.'
  },

  // STREET
  {
    id: 'spider_man',
    name: 'SPIDER-MAN',
    alias: 'Peter Parker',
    faction: 'STREET',
    rarity: 'EPIC',
    power: 88,
    atk: 84,
    def: 84,
    tec: 92,
    baseBid: 15,
    accentHex: '#ef4444',
    secondaryHex: '#2563eb',
    iconGlyph: '🕸️',
    artVariant: 'spider_man',
    hasGeneratedArt: true,
    ability: { name: 'Web Snare', tag: 'DRAIN', shortDesc: 'Steals 10 PWR from lane rival.' },
    lore: 'Razor-sharp spider-sense and acrobatic web mastery over NYC.'
  },
  {
    id: 'black_panther',
    name: 'BLACK PANTHER',
    alias: "T'Challa",
    faction: 'STREET',
    rarity: 'EPIC',
    power: 85,
    atk: 86,
    def: 90,
    tec: 86,
    baseBid: 14,
    accentHex: '#38bdf8',
    secondaryHex: '#f8fafc',
    iconGlyph: '🐾',
    artVariant: 'black_panther',
    ability: { name: 'Kinetic Burst', tag: 'COUNTER', shortDesc: 'Reflects 18% rival ATK as PWR.' },
    lore: 'King of Wakanda armored in kinetic-absorbing vibranium weave.'
  },
  {
    id: 'venom',
    name: 'VENOM',
    alias: 'Eddie Brock',
    faction: 'STREET',
    rarity: 'RARE',
    power: 83,
    atk: 90,
    def: 82,
    tec: 60,
    baseBid: 11,
    accentHex: '#06b6d4',
    secondaryHex: '#f8fafc',
    iconGlyph: '☣️',
    artVariant: 'venom',
    ability: { name: 'Symbiote Bond', tag: 'BUFF', shortDesc: '+10 PWR per Villain/Street ally.' },
    lore: 'Savage alien symbiote thriving on chaos and razor tendrils.'
  },

  // VILLAINS
  {
    id: 'thanos',
    name: 'THANOS',
    alias: 'The Mad Titan',
    faction: 'VILLAIN',
    rarity: 'MYTHIC',
    power: 98,
    atk: 99,
    def: 96,
    tec: 92,
    baseBid: 24,
    accentHex: '#fbbf24',
    secondaryHex: '#ec4899',
    iconGlyph: '💎',
    artVariant: 'thanos',
    ability: { name: 'Snap Protocol', tag: 'DRAIN', shortDesc: 'Drains 12% of enemy lane PWR.' },
    lore: 'One snap across eternity unmakes galaxies and crowns empires.'
  },
  {
    id: 'doctor_doom',
    name: 'DOCTOR DOOM',
    alias: 'Victor Von Doom',
    faction: 'VILLAIN',
    rarity: 'MYTHIC',
    power: 96,
    atk: 94,
    def: 95,
    tec: 99,
    baseBid: 22,
    accentHex: '#10b981',
    secondaryHex: '#94a3b8',
    iconGlyph: '👑',
    artVariant: 'doctor_doom',
    ability: { name: 'Latverian Reign', tag: 'ECONOMY', shortDesc: '+10 PWR & steals 5M Credits.' },
    lore: 'Sorcery forged with supreme iron genius under an unyielding mask.'
  },
  {
    id: 'loki',
    name: 'LOKI',
    alias: 'God of Mischief',
    faction: 'VILLAIN',
    rarity: 'EPIC',
    power: 84,
    atk: 78,
    def: 74,
    tec: 96,
    baseBid: 13,
    accentHex: '#10b981',
    secondaryHex: '#facc15',
    iconGlyph: '🐍',
    artVariant: 'loki',
    ability: { name: 'Illusion Swap', tag: 'CHAOS', shortDesc: 'Drops rival by 12 PWR illusion.' },
    lore: 'Every win may be a mirage — master of silver-tongued betrayal.'
  }
];

export const CARD_MAP: Record<string, HeroCard> = Object.fromEntries(HERO_CARDS.map((c) => [c.id, c]));

export const ARENAS: ArenaDef[] = [
  {
    id: 'stark_tower',
    name: 'STARK TOWER',
    shortName: 'STARK TOWER',
    subtitle: 'Avengers & Street +10 PWR',
    bonusFaction: ['AVENGERS', 'STREET'],
    bonusStat: 'ATK',
    bonusAmount: 10,
    accentHex: '#38bdf8'
  },
  {
    id: 'asgard_bridge',
    name: 'ASGARD BRIDGE',
    shortName: 'ASGARD BRIDGE',
    subtitle: 'Cosmic & Mutants +10 PWR',
    bonusFaction: ['COSMIC', 'MUTANTS'],
    bonusStat: 'DEF',
    bonusAmount: 10,
    accentHex: '#f59e0b'
  },
  {
    id: 'sanctum',
    name: 'SANCTUM SANCTORUM',
    shortName: 'SANCTUM',
    subtitle: 'Mystic & Villain +10 PWR',
    bonusFaction: ['MYSTIC', 'VILLAIN'],
    bonusStat: 'TEC',
    bonusAmount: 10,
    accentHex: '#f43f5e'
  }
];

export const RELICS: RelicDef[] = [
  {
    id: 'power_stone',
    name: 'Power Stone',
    cost: 10,
    shortDesc: '+18 PWR to chosen card',
    colorHex: '#f43f5e',
    glyph: '◆'
  },
  {
    id: 'space_stone',
    name: 'Space Stone',
    cost: 8,
    shortDesc: 'Debuff immunity +10 PWR',
    colorHex: '#38bdf8',
    glyph: '◈'
  },
  {
    id: 'time_stone',
    name: 'Time Stone',
    cost: 9,
    shortDesc: '+14 PWR & +4M win bonus',
    colorHex: '#10b981',
    glyph: '⬡'
  },
  {
    id: 'soul_stone',
    name: 'Soul Stone',
    cost: 7,
    shortDesc: '+11 PWR to underdog (<85)',
    colorHex: '#f59e0b',
    glyph: '✦'
  }
];

export const RELIC_MAP: Record<string, RelicDef> = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const AUCTION_EVENTS: AuctionEvent[] = [
  {
    id: 'discount',
    name: 'SHIELD SUBSIDY',
    badge: '30% REBATE',
    description: 'Winner gets 30% of final bid refunded!',
    colorHex: '#38bdf8'
  },
  {
    id: 'double_value',
    name: 'MULTIVERSE SURGE',
    badge: 'BONUS PWR',
    description: 'Winner of this lot earns +8 bonus Clash score!',
    colorHex: '#fbbf24'
  },
  {
    id: 'high_stakes',
    name: 'COLLECTOR TAX',
    badge: 'TAX FREE',
    description: 'No minimum surge — quick sniping allowed!',
    colorHex: '#f43f5e'
  },
  {
    id: 'cosmic_cash',
    name: 'VIBRANIUM DROP',
    badge: '+8M BONUS',
    description: 'Winner immediately gets +8M bonus Credits!',
    colorHex: '#10b981'
  }
];

export const AVATAR_GLYPHS = ['⚡', '🛡️', '🔥', '👑', '💎', '🕷️', '🌟', '⚔️'];
export const AVATAR_COLORS = ['#ef4444', '#38bdf8', '#f59e0b', '#10b981', '#f43f5e', '#22d3ee'];

export const QUICK_EMOTES = [
  { id: 'snap', text: 'SNAP!', color: '#fbbf24' },
  { id: 'overpay', text: 'OVERPAY!', color: '#ef4444' },
  { id: 'mine', text: 'MINE!', color: '#38bdf8' },
  { id: 'steal', text: 'STEAL!', color: '#10b981' },
  { id: 'gg', text: 'GG!', color: '#f43f5e' },
  { id: 'fire', text: '🔥', color: '#f97316' },
  { id: 'skull', text: '💀', color: '#94a3b8' },
  { id: 'laugh', text: '😂', color: '#facc15' }
];
