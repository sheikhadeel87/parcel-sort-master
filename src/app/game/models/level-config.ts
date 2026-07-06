export interface DestinationConfig {
  id: string;
  code: string;
  label: string;
  color: number;
}

export interface LevelConfig {
  id: number;
  name: string;
  destinations: DestinationConfig[];
  parcelsToSort: number;
  spawnIntervalMs: number;
  beltSpeed: number;
  maxMistakes: number;
  maxMissed: number;
  timeLimitSec: number;
  minScore: number;
  scorePerCorrect: number;
  penaltyPerWrong: number;
  penaltyPerMissed: number;
  fastSortBonus: number;
  comboBonusX2: number;
  comboBonusX3: number;
}
