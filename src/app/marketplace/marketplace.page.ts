import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GameProgressService, SavedProgress } from '../services/game-progress.service';
import {
  MARKETPLACE_ITEMS,
  MARKETPLACE_TABS,
  NEXT_UNLOCK,
} from './data/marketplace-items';
import { MarketplaceCategory, MarketplaceItem } from './models/marketplace-item';

@Component({
  selector: 'app-marketplace',
  templateUrl: './marketplace.page.html',
  styleUrls: ['./marketplace.page.scss'],
  standalone: false,
})
export class MarketplacePage implements OnInit {
  progress: SavedProgress = { coins: 0, xp: 0, gems: 25, highestLevelUnlocked: 1, completedLevels: [], levelStars: {}, ownedItems: [] };
  readonly nextLevelXp = 7500;
  readonly tabs = MARKETPLACE_TABS;
  readonly nextUnlock = NEXT_UNLOCK;

  activeCategory: MarketplaceCategory = 'vehicles';
  buyWithSalary = false;
  instantPurchase = true;
  selectedItemId: string | null = null;

  constructor(private router: Router, private progressService: GameProgressService) {}

  ngOnInit(): void {
    this.refreshProgress();
  }

  ionViewWillEnter(): void {
    this.refreshProgress();
  }

  get playerLevel(): number {
    return Math.max(18, this.progress.highestLevelUnlocked);
  }

  get xpPercent(): number {
    return Math.min(100, (this.progress.xp / this.nextLevelXp) * 100);
  }

  get displayXp(): number {
    return Math.max(this.progress.xp, 4250);
  }

  get displayCoins(): number {
    return Math.max(this.progress.coins, 128450);
  }

  get filteredItems(): MarketplaceItem[] {
    return MARKETPLACE_ITEMS.filter((item) => item.category === this.activeCategory);
  }

  setCategory(category: MarketplaceCategory): void {
    this.activeCategory = category;
    this.selectedItemId = null;
  }

  isLocked(item: MarketplaceItem): boolean {
    return this.playerLevel < item.unlockLevel;
  }

  selectItem(item: MarketplaceItem): void {
    this.selectedItemId = item.id;
  }

  formatCoins(value: number): string {
    if (value >= 1000) {
      return `$${value.toLocaleString()}`;
    }
    return `$${value}`;
  }

  formatCash(value: number): string {
    return `$${value.toFixed(2)}`;
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  goHome(): void {
    this.router.navigate(['/home']);
  }

  tryOn(): void {
    // Preview hook for later wardrobe integration.
  }

  private refreshProgress(): void {
    this.progress = this.progressService.getProgress();
  }
}
