import { Injectable } from '@angular/core';
import { MAX_LEVEL } from '../game/data/levels';
import { ShiftRewards } from '../game/utils/shift-rewards';
import { DebouncedSave } from './debounced-save';

const STORAGE_KEY = 'parcel_sort_master_progress';
/** Batch local writes — avoids hammering localStorage on rapid shop clicks. */
const LOCAL_SAVE_DELAY_MS = 600;

export interface SavedProgress {
  coins: number;
  xp: number;
  gems: number;
  highestLevelUnlocked: number;
  completedLevels: number[];
  levelStars: Record<string, number>;
  ownedItems: string[];
  equippedOutfit: string;
  equippedVehicle: string;
  equippedAccessory: string;
  boostCounts: Record<string, number>;
}

export const DEFAULT_PROGRESS: SavedProgress = {
  coins: 0,
  xp: 0,
  gems: 25,
  highestLevelUnlocked: 1,
  completedLevels: [],
  levelStars: {},
  ownedItems: ['default-uniform'],
  equippedOutfit: 'default-uniform',
  equippedVehicle: '',
  equippedAccessory: '',
  boostCounts: {},
};

export interface LevelCompleteResult {
  progress: SavedProgress;
  isNewBestStars: boolean;
  previousStars: number;
  unlockedItems: string[];
}

@Injectable({
  providedIn: 'root',
})
export class GameProgressService {
  private progress: SavedProgress = this.load();
  private onPersisted: (() => void) | null = null;
  private readonly localSave = new DebouncedSave(LOCAL_SAVE_DELAY_MS, () => this.flushLocalSave());

  /** Lets ProgressSyncService listen without a circular dependency. */
  registerOnPersisted(callback: () => void): void {
    this.onPersisted = callback;
  }

  getProgressForSync(): SavedProgress {
    return this.getProgress();
  }

  getProgress(): SavedProgress {
    return {
      ...this.progress,
      levelStars: { ...this.progress.levelStars },
      ownedItems: [...this.progress.ownedItems],
      boostCounts: { ...this.progress.boostCounts },
    };
  }

  getLevelStars(levelId: number): number {
    return this.progress.levelStars[String(levelId)] ?? 0;
  }

  recordLevelComplete(levelId: number, rewards: ShiftRewards): Omit<LevelCompleteResult, 'unlockedItems'> {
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
    this.progress.highestLevelUnlocked = Math.min(
      MAX_LEVEL,
      Math.max(this.progress.highestLevelUnlocked, levelId + 1)
    );

    this.save(true);
    return { progress: this.getProgress(), isNewBestStars, previousStars };
  }

  applySalaryBonus(multiplier: 2 | 3, bonusAmount: number): SavedProgress {
    this.progress.coins += bonusAmount;
    this.save();
    return this.getProgress();
  }

  spendCoins(amount: number): boolean {
    if (this.progress.coins < amount) return false;
    this.progress.coins -= amount;
    this.save();
    return true;
  }

  spendGems(amount: number): boolean {
    if (this.progress.gems < amount) return false;
    this.progress.gems -= amount;
    this.save();
    return true;
  }

  addCoins(amount: number): void {
    this.progress.coins += amount;
    this.save();
  }

  addGems(amount: number): void {
    this.progress.gems += amount;
    this.save();
  }

  /** Returns true if newly added */
  addOwnedItem(itemId: string): boolean {
    if (this.progress.ownedItems.includes(itemId)) {
      return false;
    }
    this.progress.ownedItems = [...this.progress.ownedItems, itemId];
    this.save();
    return true;
  }

  addBoost(itemId: string, count: number): void {
    const current = this.progress.boostCounts[itemId] ?? 0;
    this.progress.boostCounts = { ...this.progress.boostCounts, [itemId]: current + count };
    this.save();
  }

  useBoost(itemId: string): boolean {
    const current = this.progress.boostCounts[itemId] ?? 0;
    if (current <= 0) return false;
    this.progress.boostCounts = { ...this.progress.boostCounts, [itemId]: current - 1 };
    this.save();
    return true;
  }

  setEquippedOutfit(itemId: string): void {
    this.progress.equippedOutfit = itemId;
    this.save();
  }

  setEquippedVehicle(itemId: string): void {
    this.progress.equippedVehicle = itemId;
    this.save();
  }

  setEquippedAccessory(itemId: string): void {
    this.progress.equippedAccessory = itemId;
    this.save();
  }

  resetProgress(): SavedProgress {
    this.progress = {
      ...DEFAULT_PROGRESS,
      levelStars: {},
      ownedItems: ['default-uniform'],
      boostCounts: {},
    };
    this.save(true);
    return this.getProgress();
  }

  /** Apply merged cloud save without triggering another cloud push. */
  applyRemoteProgress(progress: SavedProgress): void {
    this.progress = {
      ...DEFAULT_PROGRESS,
      ...progress,
      levelStars: { ...progress.levelStars },
      ownedItems: [...progress.ownedItems],
      boostCounts: { ...progress.boostCounts },
    };
    this.persistLocal();
  }

  private load(): SavedProgress {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { ...DEFAULT_PROGRESS, levelStars: {}, boostCounts: {} };
      }

      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_PROGRESS,
        ...parsed,
        levelStars: parsed.levelStars ?? {},
        ownedItems: parsed.ownedItems?.length ? parsed.ownedItems : ['default-uniform'],
        equippedOutfit: parsed.equippedOutfit ?? 'default-uniform',
        equippedVehicle: parsed.equippedVehicle ?? '',
        equippedAccessory: parsed.equippedAccessory ?? '',
        boostCounts: parsed.boostCounts ?? {},
      };
    } catch {
      return { ...DEFAULT_PROGRESS, levelStars: {}, boostCounts: {} };
    }
  }

  private save(immediate = false): void {
    this.localSave.schedule(immediate);
  }

  /** Write to localStorage only — skips cloud sync hook. */
  private persistLocal(): void {
    this.localSave.cancel();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
  }

  private flushLocalSave(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    this.onPersisted?.();
  }
}
