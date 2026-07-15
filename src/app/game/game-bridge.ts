export interface GameStats {
  score: number;
  sorted: number;
  mistakes: number;
  missed: number;
  target: number;
  timeLeftSec: number | null;
  minScore: number;
  comboMultiplier: number;
  comboStreak: number;
  bestCombo: number;
  cartLoad: number;
  cartCapacity: number;
  routeStreak: number;
  routeDestination: string | null;
  routeBonusEarned: number;
  cartUses: number;
  vehicleName: string;
}

export class GameBridge {
  static onStatsUpdate: ((stats: GameStats) => void) | null = null;
  static onLevelEnd: ((won: boolean, stats: GameStats, message: string) => void) | null = null;
  static onDragStart: (() => void) | null = null;

  static reset(): void {
    GameBridge.onStatsUpdate = null;
    GameBridge.onLevelEnd = null;
    GameBridge.onDragStart = null;
  }
}
