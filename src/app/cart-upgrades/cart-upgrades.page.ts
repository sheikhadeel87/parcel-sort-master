import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { getVehicleStats } from '../game/data/vehicle-stats';
import { MARKETPLACE_ITEMS } from '../marketplace/data/marketplace-items';
import { MarketplaceItem } from '../marketplace/models/marketplace-item';
import { CartService } from '../services/cart.service';
import { DEFAULT_PROGRESS, GameProgressService, SavedProgress } from '../services/game-progress.service';
import { MarketplaceService } from '../services/marketplace.service';

@Component({
  selector: 'app-cart-upgrades',
  templateUrl: './cart-upgrades.page.html',
  styleUrls: ['./cart-upgrades.page.scss'],
  standalone: false,
})
export class CartUpgradesPage implements OnInit {
  progress: SavedProgress = { ...DEFAULT_PROGRESS };
  vehicles: MarketplaceItem[] = [];

  constructor(
    private router: Router,
    private progressService: GameProgressService,
    private marketplace: MarketplaceService,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.refresh();
    this.vehicles = MARKETPLACE_ITEMS.filter((item) => item.category === 'vehicles');
  }

  ionViewWillEnter(): void {
    this.refresh();
  }

  get playerLevel(): number {
    return this.progress.highestLevelUnlocked;
  }

  get activeStats() {
    return this.cartService.getEquippedStats();
  }

  isUnlocked(item: MarketplaceItem): boolean {
    return this.marketplace.isLevelUnlocked(item);
  }

  isOwned(item: MarketplaceItem): boolean {
    return this.marketplace.isOwned(item.id);
  }

  isEquipped(item: MarketplaceItem): boolean {
    return this.marketplace.isEquipped(item.id);
  }

  vehicleCapacity(item: MarketplaceItem): number {
    return getVehicleStats(item.id).capacity;
  }

  vehicleRouteMult(item: MarketplaceItem): number {
    return getVehicleStats(item.id).routeBonusMultiplier;
  }

  get activeVehicle(): MarketplaceItem | undefined {
    return (
      this.marketplace.getEquippedForCategory('vehicles') ??
      this.vehicles.find((v) => this.isOwned(v))
    );
  }

  equip(item: MarketplaceItem): void {
    if (!this.isOwned(item)) return;
    this.marketplace.equip(item);
    this.refresh();
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  openStore(): void {
    this.router.navigate(['/marketplace'], { queryParams: { tab: 'vehicles' } });
  }

  private refresh(): void {
    this.progress = this.progressService.getProgress();
  }
}
