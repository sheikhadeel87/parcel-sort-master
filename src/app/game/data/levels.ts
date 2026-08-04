import { LevelConfig } from '../models/level-config';

export const MAX_LEVEL = 60;

const CITIES = {
  lahore: { id: 'lahore', code: 'LHR', label: 'Lahore', color: 0x2563eb },
  karachi: { id: 'karachi', code: 'KHI', label: 'Karachi', color: 0xdc2626 },
  islamabad: { id: 'islamabad', code: 'ISB', label: 'Islamabad', color: 0x16a34a },
  multan: { id: 'multan', code: 'MTN', label: 'Multan', color: 0xf59e0b },
};

const THREE_CITIES = [CITIES.lahore, CITIES.karachi, CITIES.islamabad];
const FOUR_CITIES = [...THREE_CITIES, CITIES.multan];

const DEFAULT_SCORING = {
  scorePerCorrect: 10,
  penaltyPerWrong: 5,
  penaltyPerMissed: 3,
  fastSortBonus: 2,
  comboBonusX2: 5,
  comboBonusX3: 10,
};

interface LevelSpec {
  id: number;
  name: string;
  parcelsToSort: number;
  unlock: string;
  objectiveHint?: string;
  destinations?: typeof THREE_CITIES | typeof FOUR_CITIES;
  maxMistakes?: number;
  maxMissed?: number;
  beltSpeed?: number;
  spawnIntervalMs?: number;
  minScore?: number;
  minStarsRequired?: number;
  minCartUses?: number;
  perfectAccuracyBonusPct?: number;
  scenarioTag?: string;
}

function minScoreFor(parcels: number, bonus = 0): number {
  return Math.round(parcels * 8) + bonus;
}

function beltFor(id: number, fast = false): number {
  return Math.round(24 + id * 1.15 + (fast ? 8 : 0));
}

function spawnFor(id: number, slow = false): number {
  const base = Math.max(2200, 5200 - id * 95);
  return slow ? base + 400 : base;
}

function buildLevel(spec: LevelSpec): LevelConfig {
  const fast = spec.id === 7 || spec.id === 21;

  return {
    id: spec.id,
    name: spec.name,
    destinations: spec.destinations ?? THREE_CITIES,
    parcelsToSort: spec.parcelsToSort,
    spawnIntervalMs: spec.spawnIntervalMs ?? spawnFor(spec.id, spec.id === 16),
    beltSpeed: spec.beltSpeed ?? beltFor(spec.id, fast),
    maxMistakes: spec.maxMistakes ?? (spec.id >= 20 ? 2 : 3),
    maxMissed: spec.maxMissed ?? (spec.id >= 28 ? 0 : spec.id >= 14 ? 2 : 3),
    // A shift ends from its parcel objective, mistakes, or missed parcels.
    // The finite conveyor already supplies pressure without an arbitrary timer.
    timeLimitSec: 0,
    minScore: spec.minScore ?? minScoreFor(spec.parcelsToSort, spec.minStarsRequired ? 10 : 0),
    unlock: spec.unlock,
    objectiveHint: spec.objectiveHint,
    minStarsRequired: spec.minStarsRequired,
    minCartUses: spec.minCartUses,
    perfectAccuracyBonusPct: spec.perfectAccuracyBonusPct,
    scenarioTag: spec.scenarioTag,
    ...DEFAULT_SCORING,
  };
}

const LEVEL_SPECS: LevelSpec[] = [
  { id: 1, name: 'First Shift', parcelsToSort: 10, unlock: 'Basic sorting', objectiveHint: 'Sort 10 local parcels' },
  { id: 2, name: 'Morning Bags', parcelsToSort: 12, unlock: 'Work boots', objectiveHint: 'Sort 12 parcels' },
  { id: 3, name: 'Label Reading', parcelsToSort: 15, unlock: 'Worker cap', objectiveHint: 'Read city labels carefully' },
  { id: 4, name: 'Hurry Up', parcelsToSort: 16, unlock: 'Boss pressure', objectiveHint: 'Keep up with the conveyor!' },
  { id: 5, name: 'First Cart', parcelsToSort: 18, unlock: 'Hand cart', objectiveHint: 'Sort 18 parcels' },
  { id: 6, name: 'Same Route', parcelsToSort: 18, unlock: 'Route combo', objectiveHint: 'Chain same-city sorts' },
  { id: 7, name: 'Belt Speed', parcelsToSort: 20, unlock: 'Slow-time power', objectiveHint: 'Faster belt — stay sharp' },
  { id: 8, name: 'Mistake Control', parcelsToSort: 20, unlock: 'Better gloves', objectiveHint: 'Max 2 mistakes', maxMistakes: 2 },
  { id: 9, name: 'Salary Day', parcelsToSort: 22, unlock: 'Shop intro', objectiveHint: 'Earn a big paycheck' },
  { id: 10, name: 'Promotion Test', parcelsToSort: 22, unlock: 'Parcel Helper rank', objectiveHint: 'Pass the promotion test' },
  { id: 11, name: 'Bigger Shift', parcelsToSort: 25, unlock: 'New uniform', objectiveHint: 'Sort 25 parcels' },
  { id: 12, name: 'Combo Practice', parcelsToSort: 22, unlock: 'Bonus system', objectiveHint: 'Reach a x3 combo' },
  { id: 13, name: 'Rush Hour', parcelsToSort: 26, unlock: 'Boss voice lines', objectiveHint: 'Survive the rush' },
  { id: 14, name: 'Missed Parcel', parcelsToSort: 24, unlock: 'Warning zone', objectiveHint: 'Keep parcels off the belt end', maxMissed: 2 },
  { id: 15, name: 'New City', parcelsToSort: 26, unlock: 'Multan route', objectiveHint: 'Sort to 4 cities', destinations: FOUR_CITIES },
  { id: 16, name: 'Heavy Bag Intro', parcelsToSort: 24, unlock: 'Strength stat', objectiveHint: 'Heavy bags move slower' },
  { id: 17, name: 'Double Salary', parcelsToSort: 26, unlock: '2x salary ads', objectiveHint: 'Big earning shift' },
  { id: 18, name: 'Night Shift', parcelsToSort: 28, unlock: 'Scanner', objectiveHint: 'Low visibility labels' },
  { id: 19, name: 'Priority Box', parcelsToSort: 26, unlock: 'Priority labels', objectiveHint: "Don't misplace priority boxes" },
  {
    id: 20,
    name: 'Supervisor Check',
    parcelsToSort: 28,
    unlock: 'Safety vest',
    objectiveHint: 'Earn at least 2 stars',
    minStarsRequired: 2,
    maxMistakes: 2,
    maxMissed: 2,
  },
  { id: 21, name: 'Fast Hands', parcelsToSort: 28, unlock: 'Speed bonus', objectiveHint: 'Sort quickly for bonuses' },
  { id: 22, name: 'Cart Route', parcelsToSort: 28, unlock: 'Cart upgrade', objectiveHint: 'Load 5 parcels on your cart', minCartUses: 5 },
  { id: 23, name: 'Wrong Label', parcelsToSort: 30, unlock: 'Label fix scanner', objectiveHint: 'Watch for wrong labels', destinations: FOUR_CITIES },
  { id: 24, name: 'Local Rush', parcelsToSort: 30, unlock: 'Better cart', objectiveHint: 'Sort 30 parcels', destinations: FOUR_CITIES },
  { id: 25, name: 'Sorting Worker Test', parcelsToSort: 28, unlock: 'Sorting Worker rank', objectiveHint: 'Final promotion test', destinations: FOUR_CITIES },
  { id: 26, name: 'Bigger Warehouse', parcelsToSort: 32, unlock: 'Warehouse stage', objectiveHint: 'Bigger warehouse shift', destinations: FOUR_CITIES },
  { id: 27, name: 'Two Rows', parcelsToSort: 32, unlock: 'UI pressure', objectiveHint: 'More parcels on belt', destinations: FOUR_CITIES },
  {
    id: 28,
    name: 'Perfect Shift',
    parcelsToSort: 28,
    unlock: 'Rare badge',
    objectiveHint: 'Zero missed parcels!',
    maxMissed: 0,
    maxMistakes: 2,
    destinations: FOUR_CITIES,
  },
  { id: 29, name: 'Salary Target', parcelsToSort: 30, unlock: 'Contract board preview', objectiveHint: 'Hit the salary target', destinations: FOUR_CITIES },
  {
    id: 30,
    name: 'Job Offer',
    parcelsToSort: 32,
    unlock: 'SpeedBox Cargo job offer',
    objectiveHint: 'Final local test',
    destinations: FOUR_CITIES,
    maxMistakes: 2,
    maxMissed: 1,
  },
  { id: 31, name: 'New Warehouse Floor', parcelsToSort: 32, unlock: 'Daily tasks', objectiveHint: 'Handle the bigger floor', destinations: FOUR_CITIES, maxMistakes: 2, maxMissed: 2 },
  { id: 32, name: 'Mixed Bag Tags', parcelsToSort: 34, unlock: 'Cleaner label discipline', objectiveHint: 'Read every tag before sorting', destinations: FOUR_CITIES, maxMistakes: 2, maxMissed: 2 },
  { id: 33, name: 'Rush Belt Watch', parcelsToSort: 34, unlock: 'Belt audit warning', objectiveHint: 'Keep the belt from backing up', destinations: FOUR_CITIES, maxMistakes: 2, maxMissed: 2, beltSpeed: 66 },
  { id: 34, name: 'Cart Marshal', parcelsToSort: 34, unlock: 'Cart discipline', objectiveHint: 'Load 6 parcels on your cart', destinations: FOUR_CITIES, maxMistakes: 2, maxMissed: 2, minCartUses: 6 },
  { id: 35, name: 'Floor Streak', parcelsToSort: 36, unlock: 'Sorting Worker stripes', objectiveHint: 'Prove sorting-floor control', destinations: FOUR_CITIES, maxMistakes: 2, maxMissed: 2 },
  { id: 36, name: 'Mistake Watch', parcelsToSort: 34, unlock: 'Audit clipboard', objectiveHint: 'Finish with max 1 mistake', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 2 },
  { id: 37, name: 'VIP Luggage', parcelsToSort: 36, unlock: 'VIP bag handling', objectiveHint: 'Protect the priority luggage', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 2, minScore: 330 },
  { id: 38, name: 'Khan Audit Warning', parcelsToSort: 36, unlock: 'Senior Sorter evaluation soon', objectiveHint: 'Khan is watching accuracy', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1 },
  { id: 39, name: 'Final Prep Shift', parcelsToSort: 38, unlock: 'Next: Sorting Floor Audit', objectiveHint: 'Pass the final prep shift', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, minCartUses: 6 },
  {
    id: 40,
    name: 'Sorting Floor Audit',
    parcelsToSort: 40,
    unlock: 'Senior Sorter evaluation soon',
    objectiveHint: 'Keep mistakes low for the audit',
    destinations: FOUR_CITIES,
    maxMistakes: 1,
    maxMissed: 1,
    minStarsRequired: 2,
    minCartUses: 6,
    minScore: 370,
    scenarioTag: 'AUDIT SHIFT',
  },
  { id: 41, name: 'Sorting Worker Rush', parcelsToSort: 40, unlock: 'Fragile parcels coming soon', objectiveHint: 'Run the line cleanly', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1 },
  { id: 42, name: 'Priority Counter Bags', parcelsToSort: 42, unlock: 'Priority bag bonus', objectiveHint: 'Avoid mistakes under pressure', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, perfectAccuracyBonusPct: 10 },
  { id: 43, name: 'Lost Tag Recovery', parcelsToSort: 40, unlock: 'Lost-tag protocol', objectiveHint: 'Keep combos while labels mix', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, perfectAccuracyBonusPct: 10 },
  { id: 44, name: 'Heavy Line Control', parcelsToSort: 42, unlock: 'Heavy-line authority', objectiveHint: 'Use cart routes to stay ahead', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, minCartUses: 7, perfectAccuracyBonusPct: 10 },
  { id: 45, name: 'Contract Handler Preview', parcelsToSort: 42, unlock: 'Contract handler preview', objectiveHint: 'Hit a stronger salary target', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, minScore: 405, perfectAccuracyBonusPct: 10 },
  { id: 46, name: 'Multi-City Audit', parcelsToSort: 44, unlock: 'Multi-city supervisor board', objectiveHint: 'Control all four city bins', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, perfectAccuracyBonusPct: 10 },
  { id: 47, name: 'Crew Coordination', parcelsToSort: 44, unlock: 'Crew coordination tease', objectiveHint: 'Load 8 parcels on your cart', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, minCartUses: 8, perfectAccuracyBonusPct: 10 },
  { id: 48, name: 'Inspection Shift', parcelsToSort: 44, unlock: 'Inspection pressure', objectiveHint: 'No missed luggage target', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 0, perfectAccuracyBonusPct: 10 },
  { id: 49, name: 'Fragile Desk Interview', parcelsToSort: 46, unlock: 'Next: Senior Sorter Trial', objectiveHint: 'Prepare for fragile parcel duty', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, minCartUses: 8, perfectAccuracyBonusPct: 10 },
  {
    id: 50,
    name: 'Senior Sorter Trial',
    parcelsToSort: 46,
    unlock: 'Fragile parcels',
    objectiveHint: 'Handle fragile parcels carefully',
    destinations: FOUR_CITIES,
    maxMistakes: 1,
    maxMissed: 1,
    minCartUses: 8,
    minStarsRequired: 2,
    minScore: 450,
    perfectAccuracyBonusPct: 10,
    scenarioTag: 'PROMOTION TRIAL',
  },
  { id: 51, name: 'First Fragile Shift', parcelsToSort: 44, unlock: 'Fragile parcel training', objectiveHint: 'Sort fragile parcels carefully', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, perfectAccuracyBonusPct: 10 },
  { id: 52, name: 'Careful Hands', parcelsToSort: 44, unlock: 'Careful handling bonus', objectiveHint: 'Finish with max 1 mistake', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, perfectAccuracyBonusPct: 10 },
  { id: 53, name: 'Fragile Combo', parcelsToSort: 46, unlock: 'Fragile combo practice', objectiveHint: 'Keep combos while handling fragile parcels', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, minScore: 455, perfectAccuracyBonusPct: 10 },
  { id: 54, name: 'No-Drop Audit', parcelsToSort: 44, unlock: 'No-drop fragile audit', objectiveHint: 'Zero missed fragile parcels', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 0, perfectAccuracyBonusPct: 10 },
  { id: 55, name: 'Senior Sorter Badge', parcelsToSort: 46, unlock: 'Senior badge ceremony', objectiveHint: 'Prove senior sorter control', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, minCartUses: 8, perfectAccuracyBonusPct: 10 },
  { id: 56, name: 'Mixed Fragile Labels', parcelsToSort: 48, unlock: 'Mixed fragile labels', objectiveHint: 'Watch city labels carefully', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, minScore: 480, perfectAccuracyBonusPct: 10 },
  { id: 57, name: 'Heavy + Fragile', parcelsToSort: 46, unlock: 'Heavy fragile handling', objectiveHint: 'Slow down and sort accurately', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, spawnIntervalMs: 2800, perfectAccuracyBonusPct: 10 },
  { id: 58, name: 'Rush With Fragile', parcelsToSort: 48, unlock: 'Rush fragile pressure', objectiveHint: 'Faster belt, careful hands', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, beltSpeed: 76, perfectAccuracyBonusPct: 10 },
  { id: 59, name: 'Final Fragile Prep', parcelsToSort: 50, unlock: 'Bigger cart training at Level 75', objectiveHint: 'Prepare for future cart duty', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 1, minCartUses: 9, perfectAccuracyBonusPct: 10 },
  { id: 60, name: 'Fragile Master Shift', parcelsToSort: 50, unlock: 'Route discipline preview', objectiveHint: 'Master the fragile parcel line', destinations: FOUR_CITIES, maxMistakes: 1, maxMissed: 0, minStarsRequired: 2, minScore: 515, perfectAccuracyBonusPct: 10, scenarioTag: 'MILESTONE SHIFT' },
];

export const LEVELS: LevelConfig[] = LEVEL_SPECS.map(buildLevel);

export function getLevel(id: number): LevelConfig {
  const clamped = Math.max(1, Math.min(id, MAX_LEVEL));
  return LEVELS.find((level) => level.id === clamped) ?? LEVELS[0];
}

export function getLevelName(id: number): string {
  return getLevel(id).name;
}
