import { MarketplaceItem, MarketplaceTab } from '../models/marketplace-item';

export const MARKETPLACE_TABS: MarketplaceTab[] = [
  { id: 'clothing', label: 'Clothing', icon: '👕' },
  { id: 'accessories', label: 'Accessories', icon: '🕶' },
  { id: 'vehicles', label: 'Vehicles', icon: '🚚' },
  { id: 'aircraft', label: 'Aircraft', icon: '✈' },
  { id: 'boosts', label: 'Boosts', icon: '⚡' },
  { id: 'packs', label: 'Packs', icon: '🎁' },
];

export const MARKETPLACE_ITEMS: MarketplaceItem[] = [
  { id: 'default-uniform', category: 'clothing', name: 'Ground Staff Uniform', icon: '🦺', unlockLevel: 1, coinPrice: 0, cashPrice: 0 },
  { id: 'baggage-handler', category: 'clothing', name: 'Baggage Handler', icon: '🧳', unlockLevel: 2, coinPrice: 20, cashPrice: 1.99 },
  { id: 'ramp-agent', category: 'clothing', name: 'Ramp Agent', icon: '🛫', unlockLevel: 4, coinPrice: 45, cashPrice: 2.99 },
  { id: 'customer-service', category: 'clothing', name: 'Customer Service', icon: '👩‍💼', unlockLevel: 7, coinPrice: 75, cashPrice: 3.99 },
  { id: 'security-staff', category: 'clothing', name: 'Security Staff', icon: '👮', unlockLevel: 11, coinPrice: 110, cashPrice: 4.99 },
  { id: 'airline-staff', category: 'clothing', name: 'Airline Staff', icon: '🧑‍✈️', unlockLevel: 16, coinPrice: 160, cashPrice: 5.99 },
  { id: 'senior-sorter-uniform', category: 'clothing', name: 'Senior Sorter Uniform', icon: '🧑‍🏭', unlockLevel: 50, coinPrice: 450, cashPrice: 9.99 },
  { id: 'cap', category: 'accessories', name: 'Worker Cap', icon: '🧢', unlockLevel: 3, coinPrice: 8, cashPrice: 0.99 },
  { id: 'gloves', category: 'accessories', name: 'Gloves', icon: '🧤', unlockLevel: 5, coinPrice: 12, cashPrice: 1.49 },
  { id: 'boots', category: 'accessories', name: 'Work Boots', icon: '👢', unlockLevel: 12, coinPrice: 25, cashPrice: 2.99 },
  { id: 'vest', category: 'accessories', name: 'Safety Vest', icon: '🦺', unlockLevel: 20, coinPrice: 40, cashPrice: 4.99 },
  { id: 'badge', category: 'accessories', name: 'ID Badge', icon: '🪪', unlockLevel: 8, coinPrice: 18, cashPrice: 1.99 },
  { id: 'headset', category: 'accessories', name: 'Headset', icon: '🎧', unlockLevel: 35, coinPrice: 55, cashPrice: 4.99 },
  { id: 'fragile-handler-badge', category: 'accessories', name: 'Fragile Handler Badge', icon: '🏅', unlockLevel: 50, coinPrice: 120, cashPrice: 5.99 },

  { id: 'helper-uniform', category: 'clothing', name: 'Parcel Helper Uniform', icon: '👔', unlockLevel: 10, coinPrice: 30, cashPrice: 3.99 },
  { id: 'sorting-uniform', category: 'clothing', name: 'Sorting Worker Uniform', icon: '🧥', unlockLevel: 25, coinPrice: 60, cashPrice: 5.99 },
  { id: 'warehouse-jacket', category: 'clothing', name: 'Warehouse Jacket', icon: '🧥', unlockLevel: 100, coinPrice: 180, cashPrice: 9.99 },
  { id: 'supervisor-coat', category: 'clothing', name: 'Supervisor Coat', icon: '🧥', unlockLevel: 400, coinPrice: 700, cashPrice: 19.99 },
  { id: 'manager-suit', category: 'clothing', name: 'Manager Suit', icon: '🤵', unlockLevel: 600, coinPrice: 1200, cashPrice: 29.99 },

  { id: 'hand-trolley', category: 'vehicles', name: 'Small Hand Trolley', icon: '🛒', unlockLevel: 5, coinPrice: 50, cashPrice: 4.99 },
  { id: 'large-trolley', category: 'vehicles', name: 'Large Trolley', icon: '🛒', unlockLevel: 25, coinPrice: 150, cashPrice: 9.99 },
  { id: 'courier-cart', category: 'vehicles', name: 'Courier Cart', icon: '🛒', unlockLevel: 50, coinPrice: 350, cashPrice: 19.99 },
  { id: 'small-van', category: 'vehicles', name: 'Small Van', icon: '🚐', unlockLevel: 150, coinPrice: 1200, cashPrice: 39.99 },
  { id: 'cargo-truck', category: 'vehicles', name: 'Cargo Truck', icon: '🚚', unlockLevel: 400, coinPrice: 5000, cashPrice: 99.99 },
  { id: 'airport-loader', category: 'vehicles', name: 'Airport Loader', icon: '🏗', unlockLevel: 800, coinPrice: 12000, cashPrice: 149.99 },

  {
    id: 'small-cargo-plane',
    category: 'aircraft',
    name: 'Small Cargo Plane',
    icon: '✈',
    unlockLevel: 1000,
    coinPrice: 50000,
    cashPrice: 299.99,
    premium: true,
    premiumLabel: 'LATE GAME PREMIUM',
    requirement: 'Airport Career Tier required. Unlocks at Lv 1000',
  },
  { id: 'regional-plane', category: 'aircraft', name: 'Regional Cargo Plane', icon: '🛩', unlockLevel: 1200, coinPrice: 120000, cashPrice: 399.99, premium: true },
  { id: 'global-plane', category: 'aircraft', name: 'Global Cargo Plane', icon: '🛫', unlockLevel: 1500, coinPrice: 300000, cashPrice: 599.99, premium: true },

  { id: 'shift-booster', category: 'boosts', name: '2x Shift Booster', icon: '⚡', unlockLevel: 1, coinPrice: 100, cashPrice: 2.99 },
  { id: 'combo-booster', category: 'boosts', name: 'Combo Booster', icon: '🔥', unlockLevel: 5, coinPrice: 150, cashPrice: 3.99 },
  { id: 'time-freeze', category: 'boosts', name: 'Time Freeze', icon: '⏸', unlockLevel: 15, coinPrice: 200, cashPrice: 4.99 },
  { id: 'mistake-shield', category: 'boosts', name: 'Mistake Shield', icon: '🛡', unlockLevel: 30, coinPrice: 250, cashPrice: 5.99 },

  { id: 'starter-pack', category: 'packs', name: 'Starter Pack', icon: '🎁', unlockLevel: 1, coinPrice: 0, cashPrice: 4.99 },
  { id: 'worker-boost-pack', category: 'packs', name: 'Worker Boost Pack', icon: '💎', unlockLevel: 1, coinPrice: 0, cashPrice: 5.99 },
];

export const NEXT_UNLOCK = {
  name: 'Warehouse Jacket',
  icon: '🧥',
  unlockLevel: 100,
};
