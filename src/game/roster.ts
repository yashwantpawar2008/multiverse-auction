import type { Difficulty, HeroDef, SynergyDef, VillainDef } from './types';

export const DIFFICULTY_PRESETS: Record<Difficulty, { label: string; badge: string; budget: number; rerolls: number; bossCount: number; threatMin: number; threatMax: number; desc: string; color: string }> = {
  STANDARD: {
    label: 'MCU THREAT',
    badge: 'STANDARD',
    budget: 115,
    rerolls: 2,
    bossCount: 4,
    threatMin: 72,
    threatMax: 84,
    desc: 'Classic 4-boss threat squad — $115 budget, 2 rerolls.',
    color: '#38bdf8'
  },
  INCURSION: {
    label: 'TIME RUNS OUT',
    badge: 'HARD',
    budget: 120,
    rerolls: 2,
    bossCount: 4,
    threatMin: 86,
    threatMax: 95,
    desc: 'Multiverse Incursion bosses — tight $120 draft!',
    color: '#f59e0b'
  },
  SECRET_WARS: {
    label: 'SECRET WARS',
    badge: 'OMEGA',
    budget: 145,
    rerolls: 2,
    bossCount: 5,
    threatMin: 95,
    threatMax: 100,
    desc: '5 God-Tier villains (God Doom, Beyonder, Knull) — $145!',
    color: '#f43f5e'
  }
};

export const HERO_ROSTER: HeroDef[] = [
  // BUDGET PICKS ($5 - $16)
  {
    id: 'mantis', name: 'MANTIS', subtitle: 'Empath', cost: 5, power: 11, iq: 42, tier: 'BUDGET', arc: 'MCU',
    tags: ['GUARDIAN', 'MIND'], accent: '#4ade80', secondary: '#14532d',
    perk: 'Empath sleep-locks giant bosses!',
    counterIds: ['surtur', 'ego', 'thanos'], counterBonus: 16, counterNote: 'Put boss to sleep!',
    portraitKind: 'mantis'
  },
  {
    id: 'kate_bishop', name: 'KATE BISHOP', subtitle: 'Young Archer', cost: 6, power: 13, iq: 64, tier: 'BUDGET', arc: 'MCU',
    tags: ['STREET', 'ARCHER'], accent: '#a855f7', secondary: '#3b0764',
    perk: 'Clutch duo boost with Hawkeye',
    portraitKind: 'kate_bishop'
  },
  {
    id: 'hawkeye', name: 'HAWKEYE', subtitle: 'Clint Barton', cost: 8, power: 16, iq: 72, tier: 'BUDGET', arc: 'MCU',
    tags: ['AVENGER', 'STREET', 'ARCHER'], accent: '#8b5cf6', secondary: '#1e1b4b',
    perk: 'Anti-magic trick arrow specialist',
    counterIds: ['dormammu', 'mephisto'], counterBonus: 14, counterNote: 'Trick arrow disruption!',
    portraitKind: 'hawkeye'
  },
  {
    id: 'black_widow', name: 'BLACK WIDOW', subtitle: 'Natasha Romanoff', cost: 9, power: 17, iq: 82, tier: 'BUDGET', arc: 'MCU',
    tags: ['AVENGER', 'STREET'], accent: '#f43f5e', secondary: '#1e293b',
    perk: 'Stealth intel boosts squad PWR',
    portraitKind: 'black_widow'
  },
  {
    id: 'nebula', name: 'NEBULA', subtitle: 'Cyber Assassin', cost: 11, power: 19, iq: 70, tier: 'BUDGET', arc: 'MCU',
    tags: ['GUARDIAN', 'COSMIC', 'TECH'], accent: '#38bdf8', secondary: '#1e3a8a',
    perk: 'Hunts Thanos relentlessly',
    counterIds: ['thanos', 'ronan'], counterBonus: 12, counterNote: 'Thanos vendetta strike!',
    portraitKind: 'nebula'
  },
  {
    id: 'drax', name: 'DRAX', subtitle: 'The Destroyer', cost: 13, power: 22, iq: 35, tier: 'BUDGET', arc: 'MCU',
    tags: ['GUARDIAN', 'COSMIC'], accent: '#22c55e', secondary: '#dc2626',
    perk: 'Pure fearless tank energy',
    counterIds: ['ronan', 'thanos'], counterBonus: 9, counterNote: 'Vengeance slash!',
    portraitKind: 'drax'
  },
  {
    id: 'moon_knight', name: 'MOON KNIGHT', subtitle: 'Fist of Khonshu', cost: 14, power: 23, iq: 66, tier: 'BUDGET', arc: 'STREET',
    tags: ['STREET', 'MYSTIC'], accent: '#f8fafc', secondary: '#475569',
    perk: 'Unpredictable avatar of vengeance',
    portraitKind: 'moon_knight'
  },
  {
    id: 'daredevil', name: 'DAREDEVIL', subtitle: 'Hell’s Kitchen', cost: 15, power: 23, iq: 78, tier: 'BUDGET', arc: 'STREET',
    tags: ['STREET'], accent: '#dc2626', secondary: '#450a0a',
    perk: 'Fearless radar reflex counter',
    counterIds: ['green_goblin', 'kingpin'], counterBonus: 10, counterNote: 'Close-quarters parry!',
    portraitKind: 'daredevil'
  },
  {
    id: 'x23', name: 'X-23', subtitle: 'Laura Kinney', cost: 16, power: 26, iq: 58, tier: 'BUDGET', arc: 'X-MEN',
    tags: ['MUTANT', 'STREET'], accent: '#facc15', secondary: '#1e293b',
    perk: 'Dual adamantium claws + regen',
    portraitKind: 'x23'
  },

  // MID TIER ($18 - $30)
  {
    id: 'deadpool', name: 'DEADPOOL', subtitle: 'Wade Wilson', cost: 18, power: 28, iq: 62, tier: 'MID', arc: 'X-MEN',
    tags: ['MUTANT', 'STREET'], accent: '#ef4444', secondary: '#09090b',
    perk: '4th-wall chaos healing',
    portraitKind: 'deadpool'
  },
  {
    id: 'gamora', name: 'GAMORA', subtitle: 'Deadliest Woman', cost: 19, power: 29, iq: 76, tier: 'MID', arc: 'MCU',
    tags: ['GUARDIAN', 'COSMIC'], accent: '#10b981', secondary: '#064e3b',
    perk: 'Godslayer blade precision',
    portraitKind: 'gamora'
  },
  {
    id: 'spider_man', name: 'SPIDER-MAN', subtitle: 'Peter Parker', cost: 20, power: 31, iq: 92, tier: 'MID', arc: 'MCU',
    tags: ['AVENGER', 'STREET', 'GENIUS'], accent: '#ef4444', secondary: '#2563eb',
    perk: 'Spider-sense dodges boss bursts',
    hasGeneratedArt: true,
    counterIds: ['green_goblin', 'ultron'], counterBonus: 11, counterNote: 'Spider-Sense counter!',
    portraitKind: 'spider_man'
  },
  {
    id: 'shang_chi', name: 'SHANG-CHI', subtitle: 'Ten Rings', cost: 22, power: 33, iq: 74, tier: 'MID', arc: 'MCU',
    tags: ['AVENGER', 'MYSTIC'], accent: '#f59e0b', secondary: '#b91c1c',
    perk: 'Ten Rings shockwave mastery',
    counterIds: ['wenwu', 'dormammu'], counterBonus: 12, counterNote: 'Ten Rings seal!',
    portraitKind: 'shang_chi'
  },
  {
    id: 'war_machine', name: 'WAR MACHINE', subtitle: 'James Rhodes', cost: 23, power: 33, iq: 78, tier: 'MID', arc: 'MCU',
    tags: ['AVENGER', 'TECH'], accent: '#94a3b8', secondary: '#f97316',
    perk: 'Heavy ballistic suppression',
    portraitKind: 'war_machine'
  },
  {
    id: 'black_panther', name: 'BLACK PANTHER', subtitle: 'King T’Challa', cost: 24, power: 35, iq: 90, tier: 'MID', arc: 'TIME RUNS OUT',
    tags: ['AVENGER', 'GENIUS', 'ILLUMINATI'], accent: '#a855f7', secondary: '#0f172a',
    perk: 'Vibranium kinetic blast • Illuminati',
    counterIds: ['namor_cabal', 'killmonger'], counterBonus: 13, counterNote: 'King of Wakanda strike!',
    portraitKind: 'black_panther'
  },
  {
    id: 'wolverine', name: 'WOLVERINE', subtitle: 'Logan', cost: 25, power: 36, iq: 64, tier: 'MID', arc: 'X-MEN',
    tags: ['MUTANT', 'AVENGER'], accent: '#facc15', secondary: '#1d4ed8',
    perk: 'Unbreakable adamantium berserker',
    portraitKind: 'wolverine'
  },
  {
    id: 'venom', name: 'VENOM', subtitle: 'Lethal Protector', cost: 26, power: 37, iq: 62, tier: 'MID', arc: 'STREET',
    tags: ['SYMBIOTE', 'STREET'], accent: '#22d3ee', secondary: '#09090b',
    perk: 'Counters symbiote darkness',
    counterIds: ['knull'], counterBonus: 14, counterNote: 'Symbiote rebellion!',
    portraitKind: 'venom'
  },
  {
    id: 'ms_marvel', name: 'MS. MARVEL', subtitle: 'Kamala Khan', cost: 26, power: 34, iq: 75, tier: 'MID', arc: 'MCU',
    tags: ['AVENGER', 'COSMIC'], accent: '#e879f9', secondary: '#0ea5e9',
    perk: 'Hard-light constructs & heart',
    portraitKind: 'ms_marvel'
  },
  {
    id: 'storm', name: 'STORM', subtitle: 'Ororo Munroe', cost: 27, power: 38, iq: 80, tier: 'MID', arc: 'X-MEN',
    tags: ['MUTANT', 'COSMIC'], accent: '#e0f2fe', secondary: '#0284c7',
    perk: 'Omega weather tempest',
    portraitKind: 'storm'
  },
  {
    id: 'iron_man', name: 'IRON MAN', subtitle: 'Superior Armor', cost: 28, power: 40, iq: 98, tier: 'MID', arc: 'TIME RUNS OUT',
    tags: ['AVENGER', 'TECH', 'GENIUS', 'ILLUMINATI'], accent: '#ef4444', secondary: '#facc15',
    perk: 'Sol’s Hammer & IQ genius',
    counterIds: ['ultron', 'kang'], counterBonus: 12, counterNote: 'Tech overload hack!',
    portraitKind: 'iron_man'
  },
  {
    id: 'captain_america', name: 'CAPTAIN AMERICA', subtitle: 'Steve Rogers', cost: 29, power: 39, iq: 84, tier: 'MID', arc: 'TIME RUNS OUT',
    tags: ['AVENGER', 'ILLUMINATI'], accent: '#2563eb', secondary: '#ef4444',
    perk: 'Squad command +8 team resolve',
    portraitKind: 'captain_america'
  },
  {
    id: 'sue_storm', name: 'SUE STORM', subtitle: 'Invisible Woman', cost: 30, power: 42, iq: 86, tier: 'MID', arc: 'SECRET WARS',
    tags: ['FANTASTIC', 'COSMIC', 'SECRET_WARS'], accent: '#38bdf8', secondary: '#e0f2fe',
    perk: 'Force-field shield vs Omega foes',
    counterIds: ['god_doom', 'galactus'], counterBonus: 10, counterNote: 'Invisible shield dome!',
    portraitKind: 'sue_storm'
  },

  // HEAVY HITTERS ($32 - $48)
  {
    id: 'mr_fantastic', name: 'MR. FANTASTIC', subtitle: 'Reed Richards', cost: 33, power: 44, iq: 100, tier: 'HEAVY', arc: 'SECRET WARS',
    tags: ['FANTASTIC', 'GENIUS', 'ILLUMINATI', 'SECRET_WARS'], accent: '#0ea5e9', secondary: '#1e3a8a',
    perk: 'Supreme IQ • counters The Maker!',
    counterIds: ['the_maker', 'god_doom', 'galactus'], counterBonus: 18, counterNote: 'Ultimate Nullifier plan!',
    portraitKind: 'mr_fantastic'
  },
  {
    id: 'hulk', name: 'WORLD BREAKER HULK', subtitle: 'Bruce Banner', cost: 34, power: 48, iq: 55, tier: 'HEAVY', arc: 'SECRET WARS',
    tags: ['AVENGER', 'GAMMA'], accent: '#22c55e', secondary: '#14532d',
    perk: 'Shatters planets in pure rage',
    counterIds: ['maestro', 'ultron'], counterBonus: 13, counterNote: 'World-breaker smash!',
    portraitKind: 'hulk'
  },
  {
    id: 'doctor_strange', name: 'DOCTOR STRANGE', subtitle: 'Black Priest', cost: 36, power: 49, iq: 96, tier: 'HEAVY', arc: 'TIME RUNS OUT',
    tags: ['MYSTIC', 'ILLUMINATI', 'SECRET_WARS'], accent: '#f59e0b', secondary: '#06b6d4',
    perk: 'Time Stone & Black Priest sigils',
    counterIds: ['dormammu', 'mephisto', 'chaos_king'], counterBonus: 16, counterNote: 'Time Loop bargain!',
    portraitKind: 'doctor_strange'
  },
  {
    id: 'loki', name: 'LOKI', subtitle: 'God of Stories', cost: 38, power: 51, iq: 95, tier: 'HEAVY', arc: 'SECRET WARS',
    tags: ['MYSTIC', 'COSMIC', 'SECRET_WARS'], accent: '#10b981', secondary: '#facc15',
    perk: 'Rewrites multiverse timelines!',
    counterIds: ['kang', 'beyonder'], counterBonus: 14, counterNote: 'Timeline rewrite!',
    portraitKind: 'loki'
  },
  {
    id: 'thor', name: 'THOR', subtitle: 'All-Father', cost: 39, power: 52, iq: 78, tier: 'HEAVY', arc: 'TIME RUNS OUT',
    tags: ['AVENGER', 'COSMIC', 'ASGARD'], accent: '#38bdf8', secondary: '#f59e0b',
    perk: 'Odinforce + Stormbreaker cleave',
    counterIds: ['gorr', 'hela', 'surtur'], counterBonus: 15, counterNote: 'Thunder God wrath!',
    portraitKind: 'thor'
  },
  {
    id: 'silver_surfer', name: 'SILVER SURFER', subtitle: 'Norrin Radd', cost: 41, power: 54, iq: 88, tier: 'HEAVY', arc: 'COSMIC',
    tags: ['COSMIC'], accent: '#cbd5e1', secondary: '#38bdf8',
    perk: 'Power Cosmic Herald speed',
    counterIds: ['galactus', 'knull'], counterBonus: 14, counterNote: 'Herald defiance!',
    portraitKind: 'silver_surfer'
  },
  {
    id: 'scarlet_witch', name: 'SCARLET WITCH', subtitle: 'Chaos Nexus', cost: 42, power: 57, iq: 85, tier: 'HEAVY', arc: 'MCU',
    tags: ['AVENGER', 'MYSTIC', 'MUTANT'], accent: '#f43f5e', secondary: '#881337',
    perk: 'Reality-warping Chaos Magic',
    counterIds: ['thanos', 'darkhold_wanda', 'apocalypse'], counterBonus: 14, counterNote: 'No more threats!',
    portraitKind: 'scarlet_witch'
  },
  {
    id: 'captain_marvel', name: 'CAPTAIN MARVEL', subtitle: 'Binary Form', cost: 43, power: 54, iq: 82, tier: 'HEAVY', arc: 'COSMIC',
    tags: ['AVENGER', 'COSMIC'], accent: '#f59e0b', secondary: '#ef4444',
    perk: 'Supernova star-absorption surge',
    portraitKind: 'captain_marvel'
  },
  {
    id: 'adam_warlock', name: 'ADAM WARLOCK', subtitle: 'Soul Guardian', cost: 45, power: 59, iq: 90, tier: 'HEAVY', arc: 'COSMIC',
    tags: ['COSMIC', 'MYSTIC', 'GUARDIAN'], accent: '#facc15', secondary: '#e11d48',
    perk: 'Quantum cocoon & Soul Gem power',
    counterIds: ['thanos', 'annihilus'], counterBonus: 16, counterNote: 'Soul Gem lock!',
    portraitKind: 'adam_warlock'
  },
  {
    id: 'ancient_one', name: 'ANCIENT ONE', subtitle: 'Sorcerer Prime', cost: 46, power: 58, iq: 95, tier: 'HEAVY', arc: 'MYSTIC',
    tags: ['MYSTIC'], accent: '#fbbf24', secondary: '#14b8a6',
    perk: 'Mirror Dimension banshee shield',
    counterIds: ['dormammu', 'mephisto'], counterBonus: 13, counterNote: 'Dark Dimension draw!',
    portraitKind: 'ancient_one'
  },

  // GODS & SECRET WARS / TIME RUNS OUT ($50 - $65)
  {
    id: 'sentry', name: 'SENTRY', subtitle: 'Million Exploding Suns', cost: 50, power: 64, iq: 68, tier: 'GOD', arc: 'TIME RUNS OUT',
    tags: ['AVENGER', 'COSMIC'], accent: '#fde047', secondary: '#1e3a8a',
    perk: 'Golden Guardian / Void fury',
    counterIds: ['knull', 'apocalypse'], counterBonus: 15, counterNote: 'Solar supernova tear!',
    portraitKind: 'sentry'
  },
  {
    id: 'hyperion', name: 'HYPERION', subtitle: 'Time Runs Out', cost: 52, power: 66, iq: 82, tier: 'GOD', arc: 'TIME RUNS OUT',
    tags: ['AVENGER', 'COSMIC', 'TIME_RUNS_OUT'], accent: '#f97316', secondary: '#facc15',
    perk: 'Held two colliding Earths apart!',
    counterIds: ['namor_cabal', 'beyonder'], counterBonus: 14, counterNote: 'Atomic vision blast!',
    portraitKind: 'hyperion'
  },
  {
    id: 'rune_king_thor', name: 'RUNE KING THOR', subtitle: 'Beyond Ragnarok', cost: 54, power: 70, iq: 94, tier: 'GOD', arc: 'SECRET WARS',
    tags: ['ASGARD', 'COSMIC', 'MYSTIC', 'SECRET_WARS'], accent: '#38bdf8', secondary: '#fde047',
    perk: 'Omniscient rune cosmic breaker',
    counterIds: ['surtur', 'hela', 'gorr', 'chaos_king'], counterBonus: 18, counterNote: 'Runes erase the foe!',
    portraitKind: 'rune_king_thor'
  },
  {
    id: 'black_swan', name: 'BLACK SWAN', subtitle: 'Time Runs Out', cost: 55, power: 67, iq: 94, tier: 'GOD', arc: 'TIME RUNS OUT',
    tags: ['COSMIC', 'TIME_RUNS_OUT', 'SECRET_WARS'], accent: '#e879f9', secondary: '#0f172a',
    perk: 'Incursion breaker — kills universes',
    counterIds: ['the_maker', 'beyonder'], counterBonus: 14, counterNote: 'Rabum Alal secret!',
    portraitKind: 'black_swan'
  },
  {
    id: 'franklin_richards', name: 'FRANKLIN RICHARDS', subtitle: 'Pocket Multiverse', cost: 60, power: 76, iq: 98, tier: 'OMEGA', arc: 'SECRET WARS',
    tags: ['FANTASTIC', 'MUTANT', 'COSMIC', 'SECRET_WARS'], accent: '#38bdf8', secondary: '#fde047',
    perk: 'Creates universes — Galactus obeys!',
    counterIds: ['galactus', 'god_doom', 'celestial'], counterBonus: 22, counterNote: 'Pocket universe crush!',
    portraitKind: 'franklin_richards'
  },
  {
    id: 'molecule_man', name: 'MOLECULE MAN', subtitle: 'Owen Reece', cost: 62, power: 79, iq: 92, tier: 'OMEGA', arc: 'SECRET WARS',
    tags: ['COSMIC', 'SECRET_WARS', 'TIME_RUNS_OUT'], accent: '#10b981', secondary: '#38bdf8',
    perk: 'Source of God Emperor Doom’s power!',
    counterIds: ['god_doom', 'beyonder', 'marquis'], counterBonus: 25, counterNote: 'Strips Doom’s power!',
    portraitKind: 'molecule_man'
  },
  {
    id: 'living_tribunal', name: 'LIVING TRIBUNAL', subtitle: 'Cosmic Arbiter', cost: 65, power: 82, iq: 100, tier: 'OMEGA', arc: 'TIME RUNS OUT',
    tags: ['COSMIC', 'MYSTIC', 'SECRET_WARS'], accent: '#fbbf24', secondary: '#e879f9',
    perk: 'Multiversal law & judgment beam',
    counterIds: ['thanos', 'chaos_king', 'beyonder'], counterBonus: 20, counterNote: 'Cosmic verdict!',
    portraitKind: 'living_tribunal'
  }
];

export const VILLAIN_ROSTER: VillainDef[] = [
  // MCU / Standard bosses
  { id: 'green_goblin', name: 'GREEN GOBLIN', subtitle: 'Norman Osborn', threat: 14, arc: 'MCU', tags: ['TECH'], accent: '#22c55e', secondary: '#a855f7', ability: 'Pumpkin Bomb barrage', portraitKind: 'green_goblin' },
  { id: 'killmonger', name: 'KILLMONGER', subtitle: 'Golden Jaguar', threat: 15, arc: 'MCU', tags: ['STREET'], accent: '#f59e0b', secondary: '#0f172a', ability: 'Vibranium ambush', portraitKind: 'killmonger' },
  { id: 'wenwu', name: 'WENWU', subtitle: 'Mandarin', threat: 17, arc: 'MCU', tags: ['MYSTIC'], accent: '#38bdf8', secondary: '#0f172a', ability: 'Ten Rings combo', portraitKind: 'wenwu' },
  { id: 'ronan', name: 'RONAN', subtitle: 'The Accuser', threat: 19, arc: 'MCU', tags: ['COSMIC'], accent: '#3b82f6', secondary: '#0f172a', ability: 'Universal Hammer wave', portraitKind: 'ronan' },
  { id: 'ultron', name: 'ULTRON PRIME', subtitle: 'Infinite AI', threat: 22, arc: 'MCU', tags: ['TECH'], accent: '#ef4444', secondary: '#94a3b8', ability: 'Legion swarm protocol', portraitKind: 'ultron' },
  { id: 'hela', name: 'HELA', subtitle: 'Goddess of Death', threat: 25, arc: 'MCU', tags: ['ASGARD', 'MYSTIC'], accent: '#10b981', secondary: '#020617', ability: 'Necrosword storm', portraitKind: 'hela' },
  { id: 'surtur', name: 'SURTUR', subtitle: 'Eternal Flame', threat: 27, arc: 'MCU', tags: ['ASGARD', 'FIRE'], accent: '#f97316', secondary: '#7c2d12', ability: 'Ragnarok blade cleave', portraitKind: 'surtur' },
  { id: 'gorr', name: 'GORR', subtitle: 'The God Butcher', threat: 28, arc: 'COSMIC', tags: ['COSMIC'], accent: '#cbd5e1', secondary: '#09090b', ability: 'All-Black shadow execution', portraitKind: 'gorr' },
  { id: 'kang', name: 'KANG', subtitle: 'The Conqueror', threat: 29, arc: 'MCU', tags: ['TECH', 'TIME_RUNS_OUT'], accent: '#10b981', secondary: '#a855f7', ability: 'Chrono-loop army', portraitKind: 'kang' },
  { id: 'apocalypse', name: 'APOCALYPSE', subtitle: 'En Sabah Nur', threat: 29, arc: 'X-MEN', tags: ['MUTANT'], accent: '#3b82f6', secondary: '#475569', ability: 'Celestial armor adaptation', portraitKind: 'apocalypse' },
  { id: 'dormammu', name: 'DORMAMMU', subtitle: 'Dark Dimension', threat: 31, arc: 'MCU', tags: ['MYSTIC'], accent: '#e879f9', secondary: '#f97316', ability: 'Consumes realities', portraitKind: 'dormammu' },
  { id: 'mephisto', name: 'MEPHISTO', subtitle: 'Lord of Hell', threat: 31, arc: 'MYSTIC', tags: ['MYSTIC'], accent: '#dc2626', secondary: '#450a0a', ability: 'Soul bargain curse', portraitKind: 'mephisto' },
  { id: 'darkhold_wanda', name: 'DARKHOLD WANDA', subtitle: 'Multiverse Threat', threat: 33, arc: 'MCU', tags: ['MYSTIC'], accent: '#f43f5e', secondary: '#4c0519', ability: 'What mouth? Chaos hex', portraitKind: 'scarlet_witch' },
  { id: 'thanos', name: 'THANOS', subtitle: 'Infinity Gauntlet', threat: 35, arc: 'COSMIC', tags: ['COSMIC'], accent: '#fbbf24', secondary: '#7e22ce', ability: 'SNAP erases 50% resolve', portraitKind: 'thanos' },
  { id: 'galactus', name: 'GALACTUS', subtitle: 'Devourer of Worlds', threat: 37, arc: 'COSMIC', tags: ['COSMIC'], accent: '#d946ef', secondary: '#1d4ed8', ability: 'Cosmic hunger siphon', portraitKind: 'galactus' },

  // SECRET WARS & TIME RUNS OUT OMEGA BOSSES!
  { id: 'namor_cabal', name: 'NAMOR & CABAL', subtitle: 'Time Runs Out', threat: 32, arc: 'TIME RUNS OUT', tags: ['TIME_RUNS_OUT'], accent: '#0ea5e9', secondary: '#fbbf24', ability: 'Incursion bomb protocol', portraitKind: 'namor_cabal' },
  { id: 'maestro', name: 'MAESTRO', subtitle: 'Future Imperfect', threat: 33, arc: 'SECRET WARS', tags: ['GAMMA', 'SECRET_WARS'], accent: '#22c55e', secondary: '#ca8a04', ability: 'Tyrant Gamma overload', portraitKind: 'maestro' },
  { id: 'the_maker', name: 'THE MAKER', subtitle: 'Time Runs Out', threat: 36, arc: 'TIME RUNS OUT', tags: ['GENIUS', 'TIME_RUNS_OUT'], accent: '#38bdf8', secondary: '#0f172a', ability: 'City of Tomorrow intellect', portraitKind: 'the_maker' },
  { id: 'knull', name: 'KNULL', subtitle: 'King in Black', threat: 39, arc: 'COSMIC', tags: ['SYMBIOTE', 'COSMIC'], accent: '#ef4444', secondary: '#09090b', ability: 'Symbiote dragon eclipse', portraitKind: 'knull' },
  { id: 'marquis', name: 'MARQUIS OF DEATH', subtitle: 'Cosmic Destroyer', threat: 40, arc: 'SECRET WARS', tags: ['SECRET_WARS', 'COSMIC'], accent: '#a855f7', secondary: '#020617', ability: 'Sun-crushing telepathy', portraitKind: 'marquis' },
  { id: 'chaos_king', name: 'CHAOS KING', subtitle: 'Amatsu-Mikaboshi', threat: 41, arc: 'COSMIC', tags: ['MYSTIC', 'COSMIC'], accent: '#6366f1', secondary: '#000000', ability: 'Oblivion void wave', portraitKind: 'chaos_king' },
  { id: 'beyonder', name: 'THE BEYONDER', subtitle: 'Ivory King', threat: 44, arc: 'TIME RUNS OUT', tags: ['TIME_RUNS_OUT', 'SECRET_WARS'], accent: '#fde047', secondary: '#38bdf8', ability: 'Beyond-omega reality wipe', portraitKind: 'beyonder' },
  { id: 'god_doom', name: 'GOD EMPEROR DOOM', subtitle: 'Secret Wars #1–9', threat: 47, arc: 'SECRET WARS', tags: ['SECRET_WARS', 'MYSTIC'], accent: '#f8fafc', secondary: '#10b981', ability: 'Battleworld absolute decree', portraitKind: 'god_doom' }
];

export const SYNERGIES: SynergyDef[] = [
  { id: 'fantastic_duo', name: 'FIRST FAMILY', desc: 'Mr. Fantastic + Sue Storm', bonus: 22, color: '#38bdf8', heroIds: ['mr_fantastic', 'sue_storm'] },
  { id: 'archer_duo', name: 'ARCHER DUO', desc: 'Hawkeye + Kate Bishop', bonus: 16, color: '#a855f7', heroIds: ['hawkeye', 'kate_bishop'] },
  { id: 'doom_fall', name: 'BATTLEWORLD KEY', desc: 'Mr. Fantastic + Molecule Man', bonus: 26, color: '#10b981', heroIds: ['mr_fantastic', 'molecule_man'] },
  { id: 'thor_loki', name: 'BROTHERS OF ASGARD', desc: 'Thor/Rune King + Loki', bonus: 18, color: '#38bdf8', heroIds: ['thor', 'loki'] },
  { id: 'x_claws', name: 'ADAMANTIUM PACK', desc: 'Wolverine + X-23', bonus: 18, color: '#facc15', heroIds: ['wolverine', 'x23'] },
  { id: 'secret_wars_tri', name: 'SECRET WARS LEGENDS', desc: '2+ Secret Wars Heroes', bonus: 20, color: '#f43f5e', tag: 'SECRET_WARS', minCount: 2 },
  { id: 'illuminati', name: 'ILLUMINATI PACT', desc: '2+ Illuminati Members', bonus: 16, color: '#fbbf24', tag: 'ILLUMINATI', minCount: 2 },
  { id: 'avengers_sq', name: 'AVENGERS ASSEMBLE', desc: '3+ Avengers', bonus: 18, color: '#38bdf8', tag: 'AVENGER', minCount: 3 },
  { id: 'cosmic_sq', name: 'COSMIC GUARD', desc: '3+ Cosmic Heroes', bonus: 20, color: '#f59e0b', tag: 'COSMIC', minCount: 3 },
  { id: 'mystic_sq', name: 'KAMA-TAJ CIRCLE', desc: '2+ Mystic Heroes', bonus: 15, color: '#e879f9', tag: 'MYSTIC', minCount: 2 },
  { id: 'genius_sq', name: 'BIG BRAIN SQUAD', desc: '2+ Genius Heroes', bonus: 14, color: '#22d3ee', tag: 'GENIUS', minCount: 2 },
  { id: 'guardians_sq', name: 'GUARDIANS', desc: '2+ Guardians', bonus: 14, color: '#4ade80', tag: 'GUARDIAN', minCount: 2 }
];

export const HERO_MAP: Record<string, HeroDef> = Object.fromEntries(HERO_ROSTER.map((h) => [h.id, h]));
export const VILLAIN_MAP: Record<string, VillainDef> = Object.fromEntries(VILLAIN_ROSTER.map((v) => [v.id, v]));
