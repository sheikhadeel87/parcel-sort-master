export interface VehicleStats {
  id: string;
  name: string;
  icon: string;
  capacity: number;
  routeBonusMultiplier: number;
}

export const NO_CART: VehicleStats = {
  id: '',
  name: 'No Cart',
  icon: '🚶',
  capacity: 0,
  routeBonusMultiplier: 1,
};

/** Gameplay stats per equipped vehicle (plan §14). */
export const VEHICLE_STATS: Record<string, VehicleStats> = {
  'hand-trolley': {
    id: 'hand-trolley',
    name: 'Small Hand Trolley',
    icon: '🛒',
    capacity: 2,
    routeBonusMultiplier: 1,
  },
  'large-trolley': {
    id: 'large-trolley',
    name: 'Large Trolley',
    icon: '🛒',
    capacity: 5,
    routeBonusMultiplier: 1.2,
  },
  'courier-cart': {
    id: 'courier-cart',
    name: 'Courier Cart',
    icon: '🛒',
    capacity: 8,
    routeBonusMultiplier: 1.5,
  },
  'small-van': {
    id: 'small-van',
    name: 'Small Van',
    icon: '🚐',
    capacity: 10,
    routeBonusMultiplier: 1.3,
  },
  'cargo-truck': {
    id: 'cargo-truck',
    name: 'Cargo Truck',
    icon: '🚚',
    capacity: 12,
    routeBonusMultiplier: 1.8,
  },
  'airport-loader': {
    id: 'airport-loader',
    name: 'Airport Loader',
    icon: '🏗',
    capacity: 15,
    routeBonusMultiplier: 2,
  },
};

export function getVehicleStats(vehicleId: string): VehicleStats {
  if (!vehicleId) return NO_CART;
  return VEHICLE_STATS[vehicleId] ?? NO_CART;
}

/** Route combo bonus tiers (plan §14) — paid when streak hits 3, 5, or 10. */
export function calculateRouteBonus(streak: number, multiplier: number): number {
  if (streak === 10) return Math.round(80 * multiplier);
  if (streak === 5) return Math.round(35 * multiplier);
  if (streak === 3) return Math.round(15 * multiplier);
  return 0;
}
