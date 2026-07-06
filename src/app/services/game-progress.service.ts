import { Injectable } from '@angular/core';
import { ShiftRewards } from '../game/utils/shift-rewards';

const STORAGE_KEY = 'parcel_sort_master_progress';

export interface SavedProgress {
  coins: number;
  xp: number;
  gems: number;
  highestLevelUnlocked: number;
  completedLevels: number[];
  levelStars: Record<string, number>;
  ownedItems: string[];
}

const DEFAULT_PROGRESS: SavedProgress = {
  coins: 0,
  xp: 0,
  gems: 25,
  highestLevelUnlocked: 1,
  completedLevels: [],
  levelStars: {},
  ownedItems: [],
};

export interface LevelCompleteResult {
  progress: SavedProgress;
  isNewBestStars: boolean;
  previousStars: number;
}

@Injectable({
  providedIn: 'root',
})
export class GameProgressService {
  private progress: SavedProgress = this.load();

  getProgress(): SavedProgress {
    return { ...this.progress, levelStars: { ...this.progress.levelStars } };
  }

  getLevelStars(levelId: number): number {
    return this.progress.levelStars[String(levelId)] ?? 0;
  }

  recordLevelComplete(levelId: number, rewards: ShiftRewards): LevelCompleteResult {
    const key = String(levelId);
    const previousStars = this.progress.levelStars[key] ?? 0;
    const isNewBestStars = rewards.stars > previousStars;

    if (!this.progress.completedLevels.includes(levelId)) {
      this.progress.completedLevels = [...this.progress.completedLevels, levelId];
    }

    if (isNewBestStars) {
      this.progress.levelStars = { ...this.progress.levelStars, [key]: rewards.stars };
    }

    this.progress.coins += rewards.totalSalary;
    this.progress.xp += rewards.xpEarned;
    this.progress.highestLevelUnlocked = Math.max(
      this.progress.highestLevelUnlocked,
      levelId + 1
    );

    this.save();
    return { progress: this.getProgress(), isNewBestStars, previousStars };
  }

  applySalaryBonus(multiplier: 2 | 3, bonusAmount: number): SavedProgress {
    this.progress.coins += bonusAmount;
    this.save();
    return this.getProgress();
  }

  resetProgress(): SavedProgress {
    this.progress = {
      ...DEFAULT_PROGRESS,
      levelStars: {},
      ownedItems: [],
    };
    this.save();
    return this.getProgress();
  }

  private load(): SavedProgress {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { ...DEFAULT_PROGRESS, levelStars: {}, ownedItems: [] };
      }

      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_PROGRESS,
        ...parsed,
        levelStars: parsed.levelStars ?? {},
        ownedItems: parsed.ownedItems ?? [],
      };
    } catch {
      return { ...DEFAULT_PROGRESS, levelStars: {}, ownedItems: [] };
    }
  }

  private save(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
  }
}
