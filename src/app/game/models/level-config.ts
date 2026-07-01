export interface DestinationConfig {
  id: string;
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
  timeLimitSec: number;
  scorePerCorrect: number;
  penaltyPerWrong: number;
}
