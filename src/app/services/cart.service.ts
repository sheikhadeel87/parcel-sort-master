import { Injectable } from '@angular/core';
import { MARKETPLACE_ITEMS } from '../marketplace/data/marketplace-items';
import { MarketplaceItem } from '../marketplace/models/marketplace-item';
import { getVehicleStats, NO_CART, VehicleStats } from '../game/data/vehicle-stats';
import { GameProgressService } from './game-progress.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  constructor(private progressService: GameProgressService) {}

  getEquippedStats(): VehicleStats {
    const progress = this.progressService.getProgress();
    const vehicleId = progress.equippedVehicle;

    if (!vehicleId || !progress.ownedItems.includes(vehicleId)) {
      return NO_CART;
    }

    return getVehicleStats(vehicleId);
  }

  getVehicleCatalog(): MarketplaceItem[] {
    return MARKETPLACE_ITEMS.filter((item) => item.category === 'vehicles');
  }

  getNextVehicleGoal(): MarketplaceItem | undefined {
    const level = this.progressService.getProgress().highestLevelUnlocked;
    return this.getVehicleCatalog()
      .filter((v) => v.unlockLevel > level)
      .sort((a, b) => a.unlockLevel - b.unlockLevel)[0];
  }
}
