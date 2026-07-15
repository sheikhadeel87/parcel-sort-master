import { Component, OnInit } from '@angular/core';
import { DEFAULT_PROGRESS, GameProgressService, SavedProgress } from '../../../services/game-progress.service';
import { CareerService } from '../../../services/career.service';
import { PlayerService } from '../../../services/player.service';

@Component({
  selector: 'app-player-hud',
  templateUrl: './player-hud.component.html',
  styleUrls: ['./player-hud.component.scss'],
  standalone: false,
})
export class PlayerHudComponent implements OnInit {
  progress: SavedProgress = { ...DEFAULT_PROGRESS };
  readonly nextLevelXp = 2000;

  constructor(
    private progressService: GameProgressService,
    private careerService: CareerService,
    private playerService: PlayerService
  ) {}

  ngOnInit(): void {
    this.refresh();
  }

  ionViewWillEnter(): void {
    this.refresh();
  }

  get playerLevel(): number {
    return Math.max(1, this.progress.highestLevelUnlocked);
  }

  get xpPercent(): number {
    return Math.min(100, (this.progress.xp / this.nextLevelXp) * 100);
  }

  get rankTitle(): string {
    return this.careerService.getCurrentRank().title;
  }

  get workerName(): string {
    return this.playerService.displayName;
  }

  get rankIcon(): string {
    return this.careerService.getCurrentRank().icon;
  }

  private refresh(): void {
    this.progress = this.progressService.getProgress();
  }
}
