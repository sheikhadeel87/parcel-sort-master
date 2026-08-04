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
  /** Reward / tutorial unlock shown on level complete */
  unlock?: string;
  /** Short objective hint for HUD */
  objectiveHint?: string;
  /** Must earn this many stars to pass (e.g. level 20) */
  minStarsRequired?: number;
  /** Must load this many parcels onto cart during shift (e.g. level 22) */
  minCartUses?: number;
  /** Extra salary percent for clean accuracy-focused shifts */
  perfectAccuracyBonusPct?: number;
  /** Short story label for special career episodes */
  scenarioTag?: string;
}
