import { Injectable } from '@angular/core';
import {
  CareerRank,
  getCareerRank,
  getLevelsToNextRank,
  getNextCareerRank,
  getPrestigeStars,
  getPromotionRank,
  getRankProgressPercent,
  getSalaryRateForLevel,
  prestigeStarDisplay,
  PROMOTION_MILESTONE_LEVELS,
} from '../shared/data/career-ranks';
import { GameProgressService, SavedProgress } from './game-progress.service';

@Injectable({ providedIn: 'root' })
export class CareerService {
  constructor(private progressService: GameProgressService) {}

  getProgress(): SavedProgress {
    return this.progressService.getProgress();
  }

  getPlayerLevel(): number {
    return Math.max(1, this.getProgress().highestLevelUnlocked);
  }

  getCurrentRank(level = this.getPlayerLevel()): CareerRank {
    return getCareerRank(level);
  }

  getNextRank(level = this.getPlayerLevel()): CareerRank | null {
    return getNextCareerRank(level);
  }

  getRankProgress(level = this.getPlayerLevel()): number {
    return getRankProgressPercent(level);
  }

  getLevelsToPromotion(level = this.getPlayerLevel()): number {
    return getLevelsToNextRank(level);
  }

  getSalaryRate(level = this.getPlayerLevel()): number {
    return getSalaryRateForLevel(level);
  }

  getTotalStars(): number {
    return Object.values(this.getProgress().levelStars).reduce((sum, s) => sum + s, 0);
  }

  getPrestigeStarDisplay(): string {
    return prestigeStarDisplay(this.getTotalStars());
  }

  getPrestigeStarCount(): number {
    return getPrestigeStars(this.getTotalStars());
  }

  checkPromotion(completedLevelId: number): CareerRank | null {
    return getPromotionRank(completedLevelId);
  }

  isPromotionMilestone(levelId: number): boolean {
    return PROMOTION_MILESTONE_LEVELS.includes(levelId) || !!this.checkPromotion(levelId);
  }
}
