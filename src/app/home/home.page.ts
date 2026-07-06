import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GameProgressService, SavedProgress } from '../services/game-progress.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  progress: SavedProgress = { coins: 0, xp: 0, highestLevelUnlocked: 1, completedLevels: [] };
  readonly gems = 25;
  readonly nextLevelXp = 2000;
  readonly currentRank = 'BAGGAGE BOY';
  readonly nextRank = 'PARCEL HELPER';

  constructor(private router: Router, private progressService: GameProgressService) {}

  ngOnInit(): void { this.refreshProgress(); }
  ionViewWillEnter(): void { this.refreshProgress(); }

  get playerLevel(): number { return Math.max(1, this.progress.highestLevelUnlocked); }
  get xpPercent(): number { return Math.min(100, (this.progress.xp / this.nextLevelXp) * 100); }
  get xpRemaining(): number { return Math.max(0, this.nextLevelXp - this.progress.xp); }

  continueGame(): void {
    this.router.navigate(['/game', this.progress.highestLevelUnlocked]);
  }

  private refreshProgress(): void { this.progress = this.progressService.getProgress(); }
}
