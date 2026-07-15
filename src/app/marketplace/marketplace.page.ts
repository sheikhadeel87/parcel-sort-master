import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DEFAULT_PROGRESS, GameProgressService, SavedProgress } from '../services/game-progress.service';
import { MarketplaceService } from '../services/marketplace.service';
import { MARKETPLACE_TABS } from './data/marketplace-items';
import { MarketplaceCategory, MarketplaceItem } from './models/marketplace-item';

@Component({
  selector: 'app-marketplace',
  templateUrl: './marketplace.page.html',
  styleUrls: ['./marketplace.page.scss'],
  standalone: false,
})
export class MarketplacePage implements OnInit {
  progress: SavedProgress = { ...DEFAULT_PROGRESS };

  readonly nextLevelXp = 2000;
  readonly tabs = MARKETPLACE_TABS;

  activeCategory: MarketplaceCategory = 'vehicles';
  buyWithSalary = true;
  instantPurchase = false;
  selectedItemId: string | null = null;
  shopMessage = '';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private progressService: GameProgressService,
    private marketplace: MarketplaceService
  ) {}

  ngOnInit(): void {
    this.refreshProgress();
    this.route.queryParamMap.subscribe((params) => {
      const tab = params.get('tab') as MarketplaceCategory | null;
      if (tab && this.tabs.some((t) => t.id === tab)) {
        this.activeCategory = tab;
      }
    });
  }

  ionViewWillEnter(): void {
    this.refreshProgress();
  }

  get playerLevel(): number {
    return this.progress.highestLevelUnlocked;
  }

  get xpPercent(): number {
    return Math.min(100, (this.progress.xp / this.nextLevelXp) * 100);
  }

  get equippedOutfit(): MarketplaceItem | undefined {
    return this.marketplace.getEquippedForCategory('clothing');
  }

  get nextUnlock(): { name: string; icon: string; unlockLevel: number } {
    const item = this.marketplace.getNextUnlockItem();
    return item
      ? { name: item.name, icon: item.icon, unlockLevel: item.unlockLevel }
      : { name: 'Max gear unlocked', icon: '🏆', unlockLevel: this.playerLevel };
  }

  get filteredItems(): MarketplaceItem[] {
    return this.marketplace.getCatalog().filter((item) => item.category === this.activeCategory);
  }

  setCategory(category: MarketplaceCategory): void {
    this.activeCategory = category;
    this.selectedItemId = null;
    this.shopMessage = '';
  }

  isLocked(item: MarketplaceItem): boolean {
    return !this.marketplace.isLevelUnlocked(item);
  }

  isOwned(item: MarketplaceItem): boolean {
    return this.marketplace.isOwned(item.id);
  }

  isEquipped(item: MarketplaceItem): boolean {
    return this.marketplace.isEquipped(item.id);
  }

  boostCount(item: MarketplaceItem): number {
    return this.marketplace.boostCount(item.id);
  }

  selectItem(item: MarketplaceItem): void {
    this.selectedItemId = item.id;
    this.shopMessage = '';
  }

  gemPrice(item: MarketplaceItem): number {
    return this.marketplace.gemPrice(item);
  }

  formatCoins(value: number): string {
    if (value >= 1000) {
      return `$${value.toLocaleString()}`;
    }
    return value === 0 ? 'FREE' : `$${value}`;
  }

  formatCash(value: number): string {
    return value === 0 ? 'FREE' : `$${value.toFixed(2)}`;
  }

  buyWithCoins(item: MarketplaceItem, event: Event): void {
    event.stopPropagation();
    const result = this.marketplace.purchase(item, 'coins');
    this.shopMessage = result.message;
    if (result.ok) this.refreshProgress();
  }

  buyWithGems(item: MarketplaceItem, event: Event): void {
    event.stopPropagation();
    const result = this.marketplace.purchase(item, 'gems');
    this.shopMessage = result.message;
    if (result.ok) this.refreshProgress();
  }

  async buyWithCash(item: MarketplaceItem, event: Event): Promise<void> {
    event.stopPropagation();
    const result = await this.marketplace.purchaseWithCash(item);
    this.shopMessage = result.message;
    if (result.ok) this.refreshProgress();
  }

  equipItem(item: MarketplaceItem, event: Event): void {
    event.stopPropagation();
    const result = this.marketplace.equip(item);
    this.shopMessage = result.message;
    if (result.ok) this.refreshProgress();
  }

  tryOn(): void {
    const item = this.selectedItemId ? this.marketplace.getItem(this.selectedItemId) : undefined;
    if (item && this.isOwned(item)) {
      this.marketplace.equip(item);
      this.refreshProgress();
      this.shopMessage = `Trying on ${item.name}`;
    }
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  getPackItem(): MarketplaceItem {
    return this.marketplace.getItem('worker-boost-pack')!;
  }

  private refreshProgress(): void {
    this.progress = this.progressService.getProgress();
  }
}
