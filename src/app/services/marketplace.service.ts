import { Injectable } from '@angular/core';
import { MARKETPLACE_ITEMS } from '../marketplace/data/marketplace-items';
import { LEVEL_ITEM_UNLOCKS } from '../marketplace/data/level-unlocks';
import { MarketplaceCategory, MarketplaceItem } from '../marketplace/models/marketplace-item';
import { GameProgressService, SavedProgress } from './game-progress.service';
import { PlayerService } from './player.service';
import { RewardedAdService } from './rewarded-ad.service';

export type PurchaseMethod = 'coins' | 'gems' | 'cash';

export interface PurchaseResult {
  ok: boolean;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class MarketplaceService {
  constructor(
    private progressService: GameProgressService,
    private playerService: PlayerService,
    private adService: RewardedAdService
  ) {}

  getCatalog(): MarketplaceItem[] {
    return MARKETPLACE_ITEMS;
  }

  getItem(id: string): MarketplaceItem | undefined {
    return MARKETPLACE_ITEMS.find((item) => item.id === id);
  }

  getProgress(): SavedProgress {
    return this.progressService.getProgress();
  }

  getPlayerLevel(): number {
    return this.progressService.getProgress().highestLevelUnlocked;
  }

  gemPrice(item: MarketplaceItem): number {
    if (item.coinPrice <= 0) {
      return Math.max(10, Math.round(item.cashPrice * 8));
    }
    return Math.max(5, Math.round(item.coinPrice / 12));
  }

  isLevelUnlocked(item: MarketplaceItem): boolean {
    return this.getPlayerLevel() >= item.unlockLevel;
  }

  isOwned(itemId: string): boolean {
    const progress = this.getProgress();
    if (progress.ownedItems.includes(itemId)) {
      return true;
    }
    const item = this.getItem(itemId);
    if (!item || item.category === 'boosts' || item.category === 'packs') {
      return false;
    }
    return false;
  }

  boostCount(itemId: string): number {
    return this.getProgress().boostCounts[itemId] ?? 0;
  }

  isEquipped(itemId: string): boolean {
    const p = this.getProgress();
    return (
      p.equippedOutfit === itemId ||
      p.equippedVehicle === itemId ||
      p.equippedAccessory === itemId
    );
  }

  canPurchase(item: MarketplaceItem, method: PurchaseMethod): PurchaseResult {
    if (!this.isLevelUnlocked(item)) {
      return { ok: false, message: `Unlock at Level ${item.unlockLevel}` };
    }

    if (item.category !== 'boosts' && item.category !== 'packs' && this.isOwned(item.id)) {
      return { ok: false, message: 'Already owned' };
    }

    const progress = this.getProgress();

    if (method === 'coins') {
      if (item.coinPrice <= 0) {
        return { ok: false, message: 'Not available for coins' };
      }
      if (progress.coins < item.coinPrice) {
        return { ok: false, message: 'Not enough coins' };
      }
      return { ok: true, message: 'OK' };
    }

    if (method === 'gems') {
      const cost = this.gemPrice(item);
      if (progress.gems < cost) {
        return { ok: false, message: 'Not enough gems' };
      }
      return { ok: true, message: 'OK' };
    }

    return { ok: true, message: 'OK' };
  }

  purchase(item: MarketplaceItem, method: PurchaseMethod): PurchaseResult {
    const check = this.canPurchase(item, method);
    if (!check.ok) {
      return check;
    }

    if (method === 'coins') {
      this.progressService.spendCoins(item.coinPrice);
      this.grantItem(item);
      return { ok: true, message: `Purchased ${item.name}!` };
    }

    if (method === 'gems') {
      const cost = this.gemPrice(item);
      this.progressService.spendGems(cost);
      this.grantItem(item);
      return { ok: true, message: `Purchased ${item.name} with gems!` };
    }

    return { ok: false, message: 'Use Buy with Salary or Instant (gems)' };
  }

  async purchaseWithCash(item: MarketplaceItem): Promise<PurchaseResult> {
    if (!this.isLevelUnlocked(item)) {
      return { ok: false, message: `Unlock at Level ${item.unlockLevel}` };
    }

    const watched = await this.adService.showRewardedAd(`iap_${item.id}`);
    if (!watched) {
      return { ok: false, message: 'Purchase cancelled' };
    }

    this.grantItem(item);
    return { ok: true, message: `${item.name} purchased!` };
  }

  equip(item: MarketplaceItem): PurchaseResult {
    if (!this.isOwned(item.id)) {
      return { ok: false, message: 'Buy this item first' };
    }

    if (item.category === 'clothing') {
      this.progressService.setEquippedOutfit(item.id);
      this.playerService.updateProfile({ avatarId: item.id });
      return { ok: true, message: `Equipped ${item.name}` };
    }

    if (item.category === 'vehicles' || item.category === 'aircraft') {
      this.progressService.setEquippedVehicle(item.id);
      return { ok: true, message: `Equipped ${item.name}` };
    }

    if (item.category === 'accessories') {
      this.progressService.setEquippedAccessory(item.id);
      return { ok: true, message: `Equipped ${item.name}` };
    }

    return { ok: false, message: 'Cannot equip this item type' };
  }

  grantLevelUnlocks(levelId: number): string[] {
    const itemIds = LEVEL_ITEM_UNLOCKS[levelId] ?? [];
    const granted: string[] = [];
    for (const id of itemIds) {
      if (this.progressService.addOwnedItem(id)) {
        granted.push(id);
        const item = this.getItem(id);
        if (item && (item.category === 'vehicles' || item.category === 'aircraft')) {
          this.progressService.setEquippedVehicle(id);
        }
      }
    }
    return granted;
  }

  getEquippedForCategory(category: MarketplaceCategory): MarketplaceItem | undefined {
    const p = this.getProgress();
    let id = '';
    if (category === 'clothing') id = p.equippedOutfit;
    if (category === 'vehicles' || category === 'aircraft') id = p.equippedVehicle;
    if (category === 'accessories') id = p.equippedAccessory;
    return id ? this.getItem(id) : undefined;
  }

  getNextUnlockItem(): MarketplaceItem | undefined {
    const level = this.getPlayerLevel();
    return MARKETPLACE_ITEMS.filter(
      (item) =>
        item.category !== 'boosts' &&
        item.category !== 'packs' &&
        item.unlockLevel > level &&
        !this.isOwned(item.id)
    ).sort((a, b) => a.unlockLevel - b.unlockLevel)[0];
  }

  private grantItem(item: MarketplaceItem): void {
    if (item.category === 'boosts') {
      this.progressService.addBoost(item.id, 1);
      return;
    }

    if (item.category === 'packs') {
      this.grantPack(item.id);
      return;
    }

    this.progressService.addOwnedItem(item.id);
    this.equip(item);
  }

  private grantPack(packId: string): void {
    if (packId === 'starter-pack') {
      this.progressService.addGems(100);
      this.progressService.addCoins(500);
      this.progressService.addBoost('shift-booster', 1);
      return;
    }

    if (packId === 'worker-boost-pack') {
      this.progressService.addGems(2500);
      this.progressService.addCoins(50000);
      this.progressService.addBoost('shift-booster', 2);
      this.progressService.addBoost('combo-booster', 2);
    }
  }
}
