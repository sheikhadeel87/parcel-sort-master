import { Injectable } from '@angular/core';

const STORAGE_KEY = 'parcel_sort_master_progress';

export interface SavedProgress {
  coins: number;
  xp: number;
  highestLevelUnlocked: number;
  completedLevels: number[];
}

const DEFAULT_PROGRESS: SavedProgress = {
  coins: 0,
  xp: 0,
  highestLevelUnlocked: 1,
  completedLevels: [],
};

@Injectable({
  providedIn: 'root',
})
export class GameProgressService {
  private progress: SavedProgress = this.load();

  getProgress(): SavedProgress {
    return { ...this.progress };
  }

  recordLevelComplete(levelId: number, score: number): SavedProgress {
    if (!this.progress.completedLevels.includes(levelId)) {
      this.progress.completedLevels = [...this.progress.completedLevels, levelId];
    }

    this.progress.coins += Math.max(10, Math.floor(score / 2));
    this.progress.xp += Math.max(5, Math.floor(score / 3));
    this.progress.highestLevelUnlocked = Math.max(
      this.progress.highestLevelUnlocked,
      levelId + 1
    );

    this.save();
    return this.getProgress();
  }

  resetProgress(): SavedProgress {
    this.progress = { ...DEFAULT_PROGRESS };
    this.save();
    return this.getProgress();
  }

  private load(): SavedProgress {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { ...DEFAULT_PROGRESS };
      }

      return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_PROGRESS };
    }
  }

  private save(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
  }
}
