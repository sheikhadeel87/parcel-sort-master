export type MarketplaceCategory =
  | 'clothing'
  | 'accessories'
  | 'vehicles'
  | 'aircraft'
  | 'boosts'
  | 'packs';

export interface MarketplaceItem {
  id: string;
  category: MarketplaceCategory;
  name: string;
  icon: string;
  unlockLevel: number;
  coinPrice: number;
  cashPrice: number;
  premium?: boolean;
  premiumLabel?: string;
  requirement?: string;
}

export interface MarketplaceTab {
  id: MarketplaceCategory;
  label: string;
  icon: string;
}
