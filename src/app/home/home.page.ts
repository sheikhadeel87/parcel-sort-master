import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LEVELS } from '../game/data/levels';
import { GameProgressService, SavedProgress } from '../services/game-progress.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  progress: SavedProgress = {
    coins: 0,
    xp: 0,
    highestLevelUnlocked: 1,
    completedLevels: [],
  };

  levels = LEVELS;

  constructor(
    private router: Router,
    private progressService: GameProgressService
  ) {}

  ngOnInit(): void {
    this.refreshProgress();
  }

  ionViewWillEnter(): void {
    this.refreshProgress();
  }

  startLevel(levelId: number): void {
    if (levelId > this.progress.highestLevelUnlocked) {
      return;
    }

    this.router.navigate(['/game', levelId]);
  }

  resetProgress(): void {
    this.progress = this.progressService.resetProgress();
  }

  isLevelUnlocked(levelId: number): boolean {
    return levelId <= this.progress.highestLevelUnlocked;
  }

  isLevelCompleted(levelId: number): boolean {
    return this.progress.completedLevels.includes(levelId);
  }

  private refreshProgress(): void {
    this.progress = this.progressService.getProgress();
  }
}
