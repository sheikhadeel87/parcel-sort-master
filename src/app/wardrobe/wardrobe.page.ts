import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MARKETPLACE_ITEMS } from '../marketplace/data/marketplace-items';
import { MarketplaceItem } from '../marketplace/models/marketplace-item';
import { DEFAULT_PROGRESS, GameProgressService, SavedProgress } from '../services/game-progress.service';
import { MarketplaceService, PurchaseMethod } from '../services/marketplace.service';

type WardrobeTab = 'uniform' | 'jacket';

interface WardrobeStyle {
  id: string;
  pose: string;
  accent: string;
  shirt: string;
  pants: string;
  shoes: string;
  tie: string;
  badge: string;
  roleNote: string;
}

const UNIFORM_IDS = [
  'default-uniform',
  'baggage-handler',
  'ramp-agent',
  'customer-service',
  'security-staff',
  'airline-staff',
  'senior-sorter-uniform',
  'helper-uniform',
  'sorting-uniform',
  'warehouse-jacket',
  'supervisor-coat',
  'manager-suit',
];

const JACKET_IDS = ['helper-uniform', 'sorting-uniform', 'warehouse-jacket', 'supervisor-coat', 'manager-suit'];

const WARDROBE_STYLES: Record<string, WardrobeStyle> = {
  'default-uniform': {
    id: 'default-uniform',
    pose: '🧍‍♂️',
    accent: '#c9f35b',
    shirt: '#f7f7ee',
    pants: '#0e1728',
    shoes: '#05070d',
    tie: '#0f315f',
    badge: 'GS',
    roleNote: 'Starter airport floor look',
  },
  'baggage-handler': {
    id: 'baggage-handler',
    pose: '🧑‍🔧',
    accent: '#1d2532',
    shirt: '#111827',
    pants: '#10141e',
    shoes: '#f59e0b',
    tie: '#ff7a1a',
    badge: 'BH',
    roleNote: 'Earned early from cargo shifts',
  },
  'ramp-agent': {
    id: 'ramp-agent',
    pose: '👷',
    accent: '#ff8a2a',
    shirt: '#1f2937',
    pants: '#172033',
    shoes: '#111827',
    tie: '#f97316',
    badge: 'RA',
    roleNote: 'High visibility ramp crew',
  },
  'customer-service': {
    id: 'customer-service',
    pose: '👩‍💼',
    accent: '#1e3a8a',
    shirt: '#f8fafc',
    pants: '#0f172a',
    shoes: '#111827',
    tie: '#d94b55',
    badge: 'CS',
    roleNote: 'Front desk premium uniform',
  },
  'security-staff': {
    id: 'security-staff',
    pose: '👮',
    accent: '#f9fafb',
    shirt: '#f8fafc',
    pants: '#111827',
    shoes: '#0b0f19',
    tie: '#111827',
    badge: 'SEC',
    roleNote: 'Clean checkpoint authority',
  },
  'airline-staff': {
    id: 'airline-staff',
    pose: '🧑‍✈️',
    accent: '#152238',
    shirt: '#f8fafc',
    pants: '#111827',
    shoes: '#05070d',
    tie: '#d6a83a',
    badge: 'AIR',
    roleNote: 'Prestige airline crew fit',
  },
  'senior-sorter-uniform': {
    id: 'senior-sorter-uniform',
    pose: '🧑‍🏭',
    accent: '#f59e0b',
    shirt: '#f8fafc',
    pants: '#111827',
    shoes: '#05070d',
    tie: '#1e3a8a',
    badge: 'SR',
    roleNote: 'Promotion reward for passing Level 50',
  },
  'helper-uniform': {
    id: 'helper-uniform',
    pose: '👔',
    accent: '#4f46e5',
    shirt: '#dbeafe',
    pants: '#1f2937',
    shoes: '#111827',
    tie: '#263e76',
    badge: 'PH',
    roleNote: 'Parcel helper career uniform',
  },
  'sorting-uniform': {
    id: 'sorting-uniform',
    pose: '🧥',
    accent: '#38bdf8',
    shirt: '#0f172a',
    pants: '#111827',
    shoes: '#0b0f19',
    tie: '#60a5fa',
    badge: 'SW',
    roleNote: 'Advanced sorting-floor outfit',
  },
  'warehouse-jacket': {
    id: 'warehouse-jacket',
    pose: '🧥',
    accent: '#f59e0b',
    shirt: '#111827',
    pants: '#374151',
    shoes: '#111827',
    tie: '#facc15',
    badge: 'WH',
    roleNote: 'Warehouse veteran jacket',
  },
  'supervisor-coat': {
    id: 'supervisor-coat',
    pose: '🧑‍💼',
    accent: '#7c3aed',
    shirt: '#f8fafc',
    pants: '#111827',
    shoes: '#05070d',
    tie: '#7c3aed',
    badge: 'SUP',
    roleNote: 'Supervisor status piece',
  },
  'manager-suit': {
    id: 'manager-suit',
    pose: '🤵',
    accent: '#111827',
    shirt: '#f8fafc',
    pants: '#111827',
    shoes: '#030712',
    tie: '#0f172a',
    badge: 'MGR',
    roleNote: 'Airport operations manager',
  },
};

@Component({
  selector: 'app-wardrobe',
  templateUrl: './wardrobe.page.html',
  styleUrls: ['./wardrobe.page.scss'],
  standalone: false,
})
export class WardrobePage implements OnInit {
  progress: SavedProgress = { ...DEFAULT_PROGRESS };
  items: MarketplaceItem[] = [];
  activeTab: WardrobeTab = 'uniform';
  selectedItemId = 'default-uniform';
  wardrobeMessage = '';

  constructor(
    private router: Router,
    private progressService: GameProgressService,
    private marketplace: MarketplaceService
  ) {}

  ngOnInit(): void {
    this.refresh();
    this.items = MARKETPLACE_ITEMS.filter((item) => UNIFORM_IDS.includes(item.id));
    this.selectedItemId = this.progress.equippedOutfit || 'default-uniform';
  }

  ionViewWillEnter(): void {
    this.refresh();
  }

  get equippedOutfit(): MarketplaceItem | undefined {
    return this.marketplace.getEquippedForCategory('clothing');
  }

  get selectedItem(): MarketplaceItem {
    return this.marketplace.getItem(this.selectedItemId) ?? this.equippedOutfit ?? this.items[0];
  }

  get selectedStyle(): WardrobeStyle {
    return WARDROBE_STYLES[this.selectedItem.id] ?? WARDROBE_STYLES['default-uniform'];
  }

  get filteredItems(): MarketplaceItem[] {
    const ids = this.activeTab === 'uniform' ? UNIFORM_IDS : JACKET_IDS;
    return this.items.filter((item) => ids.includes(item.id));
  }

  get accessoryItems(): MarketplaceItem[] {
    return MARKETPLACE_ITEMS.filter((item) =>
      ['cap', 'badge', 'headset', 'gloves', 'boots', 'vest'].includes(item.id)
      || item.id === 'fragile-handler-badge'
    );
  }

  get canBuySelectedWithCoins(): boolean {
    return this.marketplace.canPurchase(this.selectedItem, 'coins').ok;
  }

  get canBuySelectedWithGems(): boolean {
    return this.marketplace.canPurchase(this.selectedItem, 'gems').ok;
  }

  get playerLevel(): number {
    return Math.max(1, this.progress.highestLevelUnlocked);
  }

  isOwned(item: MarketplaceItem): boolean {
    return this.marketplace.isOwned(item.id);
  }

  isLocked(item: MarketplaceItem): boolean {
    return !this.marketplace.isLevelUnlocked(item);
  }

  isEquipped(item: MarketplaceItem): boolean {
    return this.marketplace.isEquipped(item.id);
  }

  selectTab(tab: WardrobeTab): void {
    this.activeTab = tab;
    const first = this.filteredItems[0];
    this.selectedItemId = first?.id ?? this.selectedItemId;
    this.wardrobeMessage = '';
  }

  selectItem(item: MarketplaceItem): void {
    this.selectedItemId = item.id;
    this.wardrobeMessage = '';
  }

  equip(item: MarketplaceItem): void {
    const result = this.marketplace.equip(item);
    this.wardrobeMessage = result.message;
    this.refresh();
  }

  buySelected(method: PurchaseMethod): void {
    const result = this.marketplace.purchase(this.selectedItem, method);
    this.wardrobeMessage = result.message;
    if (result.ok) {
      this.refresh();
      this.selectedItemId = this.selectedItem.id;
    }
  }

  primaryAction(item: MarketplaceItem): void {
    this.selectItem(item);

    if (this.isOwned(item)) {
      this.equip(item);
      return;
    }

    this.buySelected('coins');
  }

  get equippedName(): string {
    return this.equippedOutfit?.name ?? 'Default Uniform';
  }

  get selectedPriceLabel(): string {
    if (this.isOwned(this.selectedItem)) return 'OWNED';
    if (this.selectedItem.coinPrice <= 0) return 'FREE';
    return `${this.selectedItem.coinPrice.toLocaleString()} coins`;
  }

  gemPrice(item: MarketplaceItem): number {
    return this.marketplace.gemPrice(item);
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  openStore(): void {
    this.router.navigate(['/marketplace'], { queryParams: { tab: 'clothing' } });
  }

  private refresh(): void {
    this.progress = this.progressService.getProgress();
  }
}
