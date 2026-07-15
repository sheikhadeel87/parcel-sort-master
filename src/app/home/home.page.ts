import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CareerService } from '../services/career.service';
import { PlayerService } from '../services/player.service';
import { DEFAULT_PROGRESS, GameProgressService, SavedProgress } from '../services/game-progress.service';
import { CartService } from '../services/cart.service';
import { getVehicleStats } from '../game/data/vehicle-stats';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  progress: SavedProgress = { ...DEFAULT_PROGRESS };
  readonly nextLevelXp = 2000;

  constructor(
    private router: Router,
    private progressService: GameProgressService,
    private cartService: CartService,
    private careerService: CareerService,
    private playerService: PlayerService
  ) {}

  ngOnInit(): void { this.refreshProgress(); }
  ionViewWillEnter(): void { this.refreshProgress(); }

  get playerLevel(): number { return Math.max(1, this.progress.highestLevelUnlocked); }
  get xpPercent(): number { return Math.min(100, (this.progress.xp / this.nextLevelXp) * 100); }
  get xpRemaining(): number { return Math.max(0, this.nextLevelXp - this.progress.xp); }

  get currentRank() { return this.careerService.getCurrentRank(); }
  get currentRankTitle(): string { return this.currentRank.title.toUpperCase(); }
  get nextRankTitle(): string {
    const next = this.careerService.getNextRank();
    return next ? next.title.toUpperCase() : 'MAX RANK';
  }
  get rankProgress(): number { return this.careerService.getRankProgress(); }
  get levelsToPromotion(): number { return this.careerService.getLevelsToPromotion(); }
  get prestigeStars(): string { return this.careerService.getPrestigeStarDisplay(); }
  get playerName(): string { return this.playerService.displayName; }
  get currentChapter(): string { return this.currentRank.chapter; }

  get equippedVehicleIcon(): string {
    return this.cartService.getEquippedStats().icon;
  }

  get nextVehicleLabel(): string {
    const next = this.cartService.getNextVehicleGoal();
    return next?.name.split(' ').pop()?.toUpperCase() ?? 'PLANE';
  }

  get nextVehicleIcon(): string {
    return this.cartService.getNextVehicleGoal()?.icon ?? '🚚';
  }

  get ownedVehicleCount(): number {
    return this.progress.ownedItems.filter((id) => getVehicleStats(id).capacity > 0).length;
  }

  continueGame(): void {
    this.router.navigate(['/game', this.progress.highestLevelUnlocked]);
  }

  openMarketplace(): void { this.router.navigate(['/marketplace']); }
  openWardrobe(): void { this.router.navigate(['/wardrobe']); }
  openCartUpgrades(): void { this.router.navigate(['/cart-upgrades']); }
  openRoutes(): void { this.router.navigate(['/routes']); }
  openContracts(): void { this.router.navigate(['/contracts']); }
  openCompany(): void { this.router.navigate(['/company']); }
  openCrew(): void { this.router.navigate(['/crew']); }

  private refreshProgress(): void { this.progress = this.progressService.getProgress(); }
}
