import { LevelConfig } from '../models/level-config';

const CITIES = {
  lahore: { id: 'lahore', code: 'LHR', label: 'Lahore', color: 0x2563eb },
  karachi: { id: 'karachi', code: 'KHI', label: 'Karachi', color: 0xdc2626 },
  islamabad: { id: 'islamabad', code: 'ISB', label: 'Islamabad', color: 0x16a34a },
};

const DEFAULT_SCORING = {
  scorePerCorrect: 10,
  penaltyPerWrong: 5,
  penaltyPerMissed: 3,
  fastSortBonus: 2,
  comboBonusX2: 5,
  comboBonusX3: 10,
};

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'First Shift',
    destinations: [CITIES.lahore, CITIES.karachi, CITIES.islamabad],
    parcelsToSort: 10,
    spawnIntervalMs: 5200,
    beltSpeed: 26,
    maxMistakes: 3,
    maxMissed: 3,
    timeLimitSec: 60,
    minScore: 80,
    ...DEFAULT_SCORING,
  },
  {
    id: 2,
    name: 'Morning Bags',
    destinations: [CITIES.lahore, CITIES.karachi, CITIES.islamabad],
    parcelsToSort: 12,
    spawnIntervalMs: 4800,
    beltSpeed: 30,
    maxMistakes: 3,
    maxMissed: 3,
    timeLimitSec: 55,
    minScore: 95,
    ...DEFAULT_SCORING,
  },
  {
    id: 3,
    name: 'Label Reading',
    destinations: [CITIES.lahore, CITIES.karachi, CITIES.islamabad],
    parcelsToSort: 15,
    spawnIntervalMs: 4200,
    beltSpeed: 34,
    maxMistakes: 3,
    maxMissed: 3,
    timeLimitSec: 50,
    minScore: 120,
    ...DEFAULT_SCORING,
  },
  {
    id: 4,
    name: 'Hurry Up',
    destinations: [CITIES.lahore, CITIES.karachi, CITIES.islamabad],
    parcelsToSort: 18,
    spawnIntervalMs: 3800,
    beltSpeed: 38,
    maxMistakes: 3,
    maxMissed: 2,
    timeLimitSec: 48,
    minScore: 140,
    ...DEFAULT_SCORING,
  },
  {
    id: 5,
    name: 'First Cart',
    destinations: [CITIES.lahore, CITIES.karachi, CITIES.islamabad],
    parcelsToSort: 20,
    spawnIntervalMs: 3500,
    beltSpeed: 42,
    maxMistakes: 3,
    maxMissed: 2,
    timeLimitSec: 45,
    minScore: 160,
    ...DEFAULT_SCORING,
  },
];

export function getLevel(id: number): LevelConfig {
  return LEVELS.find((level) => level.id === id) ?? LEVELS[0];
}
