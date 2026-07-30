import { GameStats } from '../game-bridge';
import { getSalaryRateForLevel } from '../../shared/data/career-ranks';

export interface ShiftRewards {
  stars: number;
  baseSalary: number;
  speedBonus: number;
  comboBonus: number;
  routeBonus: number;
  perfectAccuracyBonus: number;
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
  stars: number,
  perfectAccuracyBonusPct = 0
): ShiftRewards {
  const salaryRate = getSalaryRateForLevel(levelId);
  const baseSalary = Math.round(salaryRate * (12 + levelId * 0.6) + stars * salaryRate * 2);
  const speedBonus =
    stats.timeLeftSec === null ? 0 : stats.timeLeftSec >= 15 ? 40 : stats.timeLeftSec >= 5 ? 20 : 0;
  const comboBonus = stats.bestCombo >= 6 ? 60 : stats.bestCombo >= 4 ? 40 : stats.bestCombo >= 2 ? 20 : 0;
  const routeBonus = Math.min(120, stats.routeBonusEarned);
  const perfectAccuracyBonus =
    perfectAccuracyBonusPct > 0 && stats.mistakes === 0 && stats.missed === 0
      ? Math.round(baseSalary * (perfectAccuracyBonusPct / 100))
      : 0;
  const xpEarned = Math.max(20, Math.floor(stats.score / 2) + stars * 15);

  return {
    stars,
    baseSalary,
    speedBonus,
    comboBonus,
    routeBonus,
    perfectAccuracyBonus,
    xpEarned,
    totalSalary: baseSalary + speedBonus + comboBonus + routeBonus + perfectAccuracyBonus,
  };
}

export function starDisplay(stars: number): string {
  return '⭐'.repeat(stars) + '☆'.repeat(Math.max(0, 3 - stars));
}
