export interface GameStats {
  score: number;
  sorted: number;
  mistakes: number;
  target: number;
  timeLeftSec: number | null;
}

export class GameBridge {
  static onStatsUpdate: ((stats: GameStats) => void) | null = null;
  static onLevelEnd: ((won: boolean, stats: GameStats) => void) | null = null;

  static reset(): void {
    GameBridge.onStatsUpdate = null;
    GameBridge.onLevelEnd = null;
  }
}
