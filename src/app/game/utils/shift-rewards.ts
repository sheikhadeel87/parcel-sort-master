import { GameStats } from '../game-bridge';

export interface ShiftRewards {
  stars: number;
  baseSalary: number;
  speedBonus: number;
  comboBonus: number;
  xpEarned: number;
  totalSalary: number;
}

export function calculateStars(stats: GameStats, won: boolean): number {
  if (!won) return 0;

  let stars = 1;
  const highScore = stats.score >= stats.minScore * 1.35;
  const goodScore = stats.score >= stats.minScore * 1.15;
  const fewMistakes = stats.mistakes <= 1;
  const noMissed = stats.missed === 0;

  if (goodScore && stats.mistakes <= 2) {
    stars = 2;
  }

  if (noMissed && fewMistakes && highScore) {
    stars = 3;
  } else if (noMissed && stats.mistakes <= 1) {
    stars = Math.max(stars, 2);
  }

  return stars;
}

export function calculateShiftRewards(
  levelId: number,
  stats: GameStats,
  stars: number
): ShiftRewards {
  const baseSalary = 180 + levelId * 20 + stars * 25;
  const speedBonus =
    stats.timeLeftSec === null ? 0 : stats.timeLeftSec >= 15 ? 40 : stats.timeLeftSec >= 5 ? 20 : 0;
  const comboBonus = stats.bestCombo >= 6 ? 60 : stats.bestCombo >= 4 ? 40 : stats.bestCombo >= 2 ? 20 : 0;
  const xpEarned = Math.max(20, Math.floor(stats.score / 2) + stars * 15);

  return {
    stars,
    baseSalary,
    speedBonus,
    comboBonus,
    xpEarned,
    totalSalary: baseSalary + speedBonus + comboBonus,
  };
}

export function starDisplay(stars: number): string {
  return '⭐'.repeat(stars) + '☆'.repeat(Math.max(0, 3 - stars));
}
