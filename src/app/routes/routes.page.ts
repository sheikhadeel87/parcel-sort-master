import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { WORLD_ROUTES, WorldRoute } from '../shared/data/world-routes';
import { CareerService } from '../services/career.service';
import { DEFAULT_PROGRESS, GameProgressService, SavedProgress } from '../services/game-progress.service';

@Component({
  selector: 'app-routes',
  templateUrl: './routes.page.html',
  styleUrls: ['./routes.page.scss'],
  standalone: false,
})
export class RoutesPage implements OnInit {
  progress: SavedProgress = { ...DEFAULT_PROGRESS };

  routes = WORLD_ROUTES;

  constructor(
    private router: Router,
    private progressService: GameProgressService,
    private careerService: CareerService
  ) {}

  ngOnInit(): void {
    this.refresh();
  }

  ionViewWillEnter(): void {
    this.refresh();
  }

  get playerLevel(): number {
    return this.progress.highestLevelUnlocked;
  }

  get currentChapter(): string {
    return this.careerService.getCurrentRank().chapter;
  }

  get currentRankTitle(): string {
    return this.careerService.getCurrentRank().title;
  }

  isUnlocked(route: WorldRoute): boolean {
    return this.playerLevel >= route.unlockLevel;
  }

  unlockedCount(): number {
    return this.routes.filter((r) => this.isUnlocked(r)).length;
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  startRoute(route: WorldRoute): void {
    if (!this.isUnlocked(route)) return;
    this.router.navigate(['/game', this.playerLevel]);
  }

  private refresh(): void {
    this.progress = this.progressService.getProgress();
  }
}
