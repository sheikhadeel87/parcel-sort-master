import { LevelConfig } from '../models/level-config';

const CITIES = {
  lahore: { id: 'lahore', label: 'Lahore', color: 0x2563eb },
  karachi: { id: 'karachi', label: 'Karachi', color: 0xdc2626 },
  islamabad: { id: 'islamabad', label: 'Islamabad', color: 0x16a34a },
};

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'First Shift',
    destinations: [CITIES.lahore, CITIES.karachi, CITIES.islamabad],
    parcelsToSort: 8,
    spawnIntervalMs: 5500,
    beltSpeed: 28,
    maxMistakes: 5,
    timeLimitSec: 0,
    scorePerCorrect: 10,
    penaltyPerWrong: 5,
  },
  {
    id: 2,
    name: 'Morning Rush',
    destinations: [CITIES.lahore, CITIES.karachi, CITIES.islamabad],
    parcelsToSort: 10,
    spawnIntervalMs: 5000,
    beltSpeed: 32,
    maxMistakes: 4,
    timeLimitSec: 90,
    scorePerCorrect: 10,
    penaltyPerWrong: 5,
  },
  {
    id: 3,
    name: 'Sorting Trainee',
    destinations: [CITIES.lahore, CITIES.karachi, CITIES.islamabad],
    parcelsToSort: 12,
    spawnIntervalMs: 4500,
    beltSpeed: 36,
    maxMistakes: 4,
    timeLimitSec: 85,
    scorePerCorrect: 12,
    penaltyPerWrong: 8,
  },
  {
    id: 4,
    name: 'Express Lane',
    destinations: [CITIES.lahore, CITIES.karachi, CITIES.islamabad],
    parcelsToSort: 14,
    spawnIntervalMs: 4200,
    beltSpeed: 40,
    maxMistakes: 3,
    timeLimitSec: 80,
    scorePerCorrect: 12,
    penaltyPerWrong: 10,
  },
  {
    id: 5,
    name: 'City Sorter',
    destinations: [CITIES.lahore, CITIES.karachi, CITIES.islamabad],
    parcelsToSort: 15,
    spawnIntervalMs: 4000,
    beltSpeed: 44,
    maxMistakes: 3,
    timeLimitSec: 75,
    scorePerCorrect: 15,
    penaltyPerWrong: 10,
  },
];

export function getLevel(id: number): LevelConfig {
  return LEVELS.find((level) => level.id === id) ?? LEVELS[0];
}
