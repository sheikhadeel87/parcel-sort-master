import Phaser from 'phaser';
import { GameBridge, GameStats } from '../game-bridge';
import { DestinationConfig, LevelConfig } from '../models/level-config';
import { calculateRouteBonus, NO_CART, VehicleStats } from '../data/vehicle-stats';
import {
  createDestinationCrate,
  createParcelBox,
  createWarehouseBackground,
  drawConveyorBelt,
  setupParcelPointerInput,
  showFloatingText,
  ParcelDragHandlers,
} from './game-art';
import { GAME_WIDTH, LAYOUT } from './game-layout';
import { SupervisorKhan } from './supervisor-khan';

interface ParcelData {
  destinationId: string;
  sorted: boolean;
  onBelt: boolean;
  onCart: boolean;
  returnX: number;
  spawnTime: number;
  dragStartedAt?: number;
  dangerTint?: Phaser.GameObjects.Rectangle;
}

interface CartParcel {
  container: Phaser.GameObjects.Container;
  destinationId: string;
}

interface BeltParcel {
  container: Phaser.GameObjects.Container;
  destination: DestinationConfig;
}

interface DestinationZone {
  config: DestinationConfig;
  container: Phaser.GameObjects.Container;
  zone: Phaser.GameObjects.Zone;
  homeX: number;
}

export class SortingScene extends Phaser.Scene {
  private levelConfig!: LevelConfig;
  private score = 0;
  private sortedCount = 0;
  private mistakeCount = 0;
  private missedCount = 0;
  private spawnedCount = 0;
  private comboStreak = 0;
  private bestCombo = 1;
  private levelEnded = false;
  private timeLeftSec: number | null = null;
  private timerEvent?: Phaser.Time.TimerEvent;
  private spawnEvent?: Phaser.Time.TimerEvent;
  private slowCheckEvent?: Phaser.Time.TimerEvent;
  private beltParcels: BeltParcel[] = [];
  private destinationZones: DestinationZone[] = [];
  private beltStripes: Phaser.GameObjects.Rectangle[] = [];
  private stripeOffset = 0;
  private statusText!: Phaser.GameObjects.Text;
  private scoreHudText!: Phaser.GameObjects.Text;
  private comboText!: Phaser.GameObjects.Text;
  private supervisor!: SupervisorKhan;
  private lastActionAt = 0;
  private vehicleStats: VehicleStats = NO_CART;
  private cartLoad: CartParcel[] = [];
  private cartZone?: Phaser.GameObjects.Zone;
  private cartLabel?: Phaser.GameObjects.Text;
  private cartDelivering = false;
  private routeStreakDest: string | null = null;
  private routeStreakCount = 0;
  private routeBonusEarned = 0;
  private cartUses = 0;

  constructor() {
    super({ key: 'SortingScene' });
  }

  preload(): void {
    this.load.image('cargo-warehouse-bg', 'assets/game/cargo-warehouse-bg.png');
    this.load.on('loaderror', () => {
      // Procedural fallback is generated in createWarehouseBackground if PNG is missing.
    });
  }

  init(data: { level: LevelConfig; vehicleStats?: VehicleStats }): void {
    this.levelConfig = data.level;
    this.vehicleStats = data.vehicleStats ?? NO_CART;
    this.score = 0;
    this.sortedCount = 0;
    this.mistakeCount = 0;
    this.missedCount = 0;
    this.spawnedCount = 0;
    this.comboStreak = 0;
    this.bestCombo = 1;
    this.levelEnded = false;
    this.beltParcels = [];
    this.destinationZones = [];
    this.beltStripes = [];
    this.stripeOffset = 0;
    this.lastActionAt = this.time?.now ?? 0;
    this.cartLoad = [];
    this.cartDelivering = false;
    this.routeStreakDest = null;
    this.routeStreakCount = 0;
    this.routeBonusEarned = 0;
    this.cartUses = 0;
    this.timeLeftSec = this.levelConfig.timeLimitSec > 0 ? this.levelConfig.timeLimitSec : null;
  }

  create(): void {
    createWarehouseBackground(this);
    this.drawDangerZones();
    this.drawSceneHud();
    this.beltStripes = drawConveyorBelt(this).stripes;
    this.createDestinationBins();
    this.drawCartZone();
    this.drawBoosters();
    this.supervisor = new SupervisorKhan(this);
    this.playOpeningSupervisorLine();

    this.input.dragDistanceThreshold = 6;
    this.input.topOnly = true;

    this.statusText = this.add
      .text(GAME_WIDTH / 2, LAYOUT.statusY, '', {
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '16px',
        color: '#4ade80',
        stroke: '#071326',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(60);

    this.emitStats();
    this.startSpawning();
    this.startSlowMonitor();

    if (this.timeLeftSec !== null) {
      this.timerEvent = this.time.addEvent({
        delay: 1000,
        loop: true,
        callback: () => {
          if (this.levelEnded || this.timeLeftSec === null) return;
          this.timeLeftSec -= 1;
          this.emitStats();
          if (this.timeLeftSec <= 0) this.endLevel(false, 'Time is up!');
        },
      });
    }
  }

  private playOpeningSupervisorLine(): void {
    if (this.levelConfig.id === 40) {
      this.supervisor.say('Audit shift. Keep mistakes low for senior sorter evaluation.');
      return;
    }

    if (this.levelConfig.id === 50) {
      this.supervisor.say('Senior sorter trial. Fragile parcels need careful hands.');
      return;
    }

    if (this.levelConfig.id >= 38 && this.levelConfig.id < 40) {
      this.supervisor.say('Senior sorter evaluation is coming. Clean shifts only.');
      return;
    }

    if (this.levelConfig.id > 50) {
      this.supervisor.say('Senior sorter on duty. Accuracy bonus is live.');
      return;
    }

    this.supervisor.speak('start', true);
  }

  override update(_time: number, delta: number): void {
    if (this.levelEnded) return;

    const speed = (this.levelConfig.beltSpeed * delta) / 1000;
    this.stripeOffset += speed;
    const half = LAYOUT.beltWidth / 2;
    this.beltStripes.forEach((stripe, index) => {
      let x = -half + 8 + index * 31 + (this.stripeOffset % 31);
      if (x > half) x -= 31;
      stripe.x = x;
    });

    const beltSpan = LAYOUT.beltRight - LAYOUT.beltLeft;
    const yellowX = LAYOUT.beltLeft + beltSpan * LAYOUT.dangerYellowStart;
    const redX = LAYOUT.beltLeft + beltSpan * LAYOUT.dangerRedStart;

    for (let i = this.beltParcels.length - 1; i >= 0; i--) {
      const entry = this.beltParcels[i];
      const parcel = entry.container;
      const data = parcel.getData('parcel') as ParcelData;
      if (!data.onBelt || data.sorted) continue;

      parcel.x += speed;
      data.returnX = parcel.x;
      this.updateParcelDangerTint(parcel, data, yellowX, redX);

      if (parcel.x > LAYOUT.beltRight + 35) {
        this.handleMissedParcel(entry, i);
      }
    }

    // Belt drained after last parcel — flush leftover cart loads.
    if (this.beltParcels.length === 0) {
      this.maybeFlushCartWhenBeltDone();
    }
  }

  private drawDangerZones(): void {
    const beltSpan = LAYOUT.beltWidth;
    const g = this.add.graphics().setDepth(6);

    const greenW = beltSpan * LAYOUT.dangerYellowStart;
    const yellowW = beltSpan * (LAYOUT.dangerRedStart - LAYOUT.dangerYellowStart);
    const redW = beltSpan * (1 - LAYOUT.dangerRedStart);

    g.fillStyle(0x22c55e, 0.08);
    g.fillRect(LAYOUT.beltLeft, LAYOUT.beltY - 28, greenW, 56);
    g.fillStyle(0xeab308, 0.1);
    g.fillRect(LAYOUT.beltLeft + greenW, LAYOUT.beltY - 28, yellowW, 56);
    g.fillStyle(0xef4444, 0.12);
    g.fillRect(LAYOUT.beltLeft + greenW + yellowW, LAYOUT.beltY - 28, redW, 56);

    this.add
      .text(LAYOUT.beltLeft + greenW / 2, LAYOUT.beltY + 38, 'SAFE', {
        fontFamily: 'Arial Black', fontSize: '8px', color: '#4ade80',
      })
      .setOrigin(0.5)
      .setDepth(7)
      .setAlpha(0.7);
    this.add
      .text(LAYOUT.beltLeft + greenW + yellowW / 2, LAYOUT.beltY + 38, 'HURRY', {
        fontFamily: 'Arial Black', fontSize: '8px', color: '#fbbf24',
      })
      .setOrigin(0.5)
      .setDepth(7)
      .setAlpha(0.7);
    this.add
      .text(LAYOUT.beltRight - redW / 2, LAYOUT.beltY + 38, 'DANGER', {
        fontFamily: 'Arial Black', fontSize: '8px', color: '#f87171',
      })
      .setOrigin(0.5)
      .setDepth(7)
      .setAlpha(0.7);
  }

  private updateParcelDangerTint(
    parcel: Phaser.GameObjects.Container,
    data: ParcelData,
    yellowX: number,
    redX: number
  ): void {
    if (!data.dangerTint) {
      data.dangerTint = this.add
        .rectangle(parcel.x, parcel.y, 68, 68, 0xffffff, 0)
        .setDepth(14);
      parcel.setData('parcel', data);
    }

    data.dangerTint.setPosition(parcel.x, parcel.y);
    const x = parcel.x;
    let color = 0x22c55e;
    let alpha = 0;

    if (x >= redX) {
      color = 0xef4444;
      alpha = 0.22;
    } else if (x >= yellowX) {
      color = 0xeab308;
      alpha = 0.16;
    }

    data.dangerTint.setFillStyle(color, alpha);
  }

  private drawSceneHud(): void {
    const sign = this.add.rectangle(GAME_WIDTH / 2, 45, 150, 54, 0x0b2342, 0.93).setDepth(3);
    sign.setStrokeStyle(3, 0x315b88);
    this.add
      .text(GAME_WIDTH / 2, 35, '▣  CARGO', {
        fontFamily: 'Arial Black', fontSize: '15px', color: '#f5aa24',
      })
      .setOrigin(0.5)
      .setDepth(4);
    this.add
      .text(GAME_WIDTH / 2, 52, 'HUB', {
        fontFamily: 'Arial Black', fontSize: '15px', color: '#f5f7fb',
      })
      .setOrigin(0.5)
      .setDepth(4);

    const comboPanel = this.add.rectangle(48, 47, 82, 69, 0x0b1f3b, 0.94).setDepth(3);
    comboPanel.setStrokeStyle(2, 0xf1ba3b);
    this.add
      .text(48, 24, 'COMBO', { fontFamily: 'Arial Black', fontSize: '11px', color: '#ffd75b' })
      .setOrigin(0.5)
      .setDepth(4);
    this.comboText = this.add
      .text(48, 46, 'x1', { fontFamily: 'Arial Black', fontSize: '25px', color: '#ffd23f' })
      .setOrigin(0.5)
      .setDepth(4);

    const coinPanel = this.add.rectangle(335, 40, 90, 42, 0x10294e, 0.96).setDepth(3);
    coinPanel.setStrokeStyle(2, 0x385f8f);
    this.add.circle(306, 40, 15, 0xe5960b).setStrokeStyle(3, 0xffd34c).setDepth(4);
    this.add
      .text(306, 40, '★', { fontFamily: 'Arial Black', fontSize: '14px', color: '#fff2a8' })
      .setOrigin(0.5)
      .setDepth(5);
    this.scoreHudText = this.add
      .text(345, 40, '0', { fontFamily: 'Arial Black', fontSize: '17px', color: '#ffffff' })
      .setOrigin(0.5)
      .setDepth(4);
  }

  private parcelDragHandlers(): ParcelDragHandlers {
    return {
      onDragStart: (parcel) => this.beginParcelDrag(parcel),
      onDragEnd: (parcel) => this.finishParcelDrag(parcel),
    };
  }

  private beginParcelDrag(parcel: Phaser.GameObjects.Container): void {
    if (this.levelEnded) return;

    const data = parcel.getData('parcel') as ParcelData;
    if (data.sorted) return;

    data.onBelt = false;
    data.returnX = parcel.x;
    data.dragStartedAt = this.time.now;
    parcel.setData('parcel', data);

    if (data.dangerTint) {
      data.dangerTint.setAlpha(0);
    }
    this.lastActionAt = this.time.now;
    GameBridge.onDragStart?.();
  }

  private finishParcelDrag(parcel: Phaser.GameObjects.Container): void {
    const data = parcel.getData('parcel') as ParcelData;
    if (data.sorted || data.dragStartedAt === undefined) return;

    parcel.setData('dragDuration', this.time.now - data.dragStartedAt);
    data.dragStartedAt = undefined;
    parcel.setData('parcel', data);
    this.handleParcelDrop(parcel);
  }

  private drawCartZone(): void {
    if (this.vehicleStats.capacity <= 0) return;

    const { x, y, width, height } = LAYOUT.cartZone;
    const panel = this.add
      .rectangle(x, y, width, height, 0x17345d, 0.92)
      .setDepth(18)
      .setStrokeStyle(3, 0xfbbf24);
    this.add
      .rectangle(x, y + height / 2 - 6, width - 16, 8, 0x0f2744, 0.9)
      .setDepth(18);
    this.add
      .text(x - width / 2 + 22, y - 4, this.vehicleStats.icon, { fontSize: '24px' })
      .setOrigin(0.5)
      .setDepth(19);
    this.cartLabel = this.add
      .text(x + 18, y - 2, `0/${this.vehicleStats.capacity}`, {
        fontFamily: 'Arial Black',
        fontSize: '14px',
        color: '#fde68a',
      })
      .setOrigin(0.5)
      .setDepth(19);
    this.add
      .text(x, y - height / 2 - 12, 'CART · full or end-of-belt auto-routes', {
        fontFamily: 'Arial Black',
        fontSize: '9px',
        color: '#9eb6d8',
      })
      .setOrigin(0.5)
      .setDepth(19);
    this.cartZone = this.add.zone(x, y, width + 20, height + 16).setDepth(17);
    panel.setData('cartPanel', true);
  }

  private drawBoosters(): void {
    const items = [{ x: 145, icon: '🧲' }, { x: 205, icon: '⏱' }, { x: 265, icon: '💡' }];
    items.forEach(({ x, icon }) => {
      const button = this.add.rectangle(x, 618, 50, 50, 0x17345d, 0.96).setDepth(20);
      button.setStrokeStyle(3, 0x7c91ae);
      this.add.text(x, 615, icon, { fontSize: '26px' }).setOrigin(0.5).setDepth(21);
      const count = this.add.circle(x + 19, 635, 11, 0xe9a813).setDepth(22);
      count.setStrokeStyle(2, 0x61420c);
      this.add
        .text(x + 19, 635, '2', { fontFamily: 'Arial Black', fontSize: '11px', color: '#14213a' })
        .setOrigin(0.5)
        .setDepth(23);
    });
  }

  private createDestinationBins(): void {
    const count = this.levelConfig.destinations.length;
    const binWidth = Math.min(104, (GAME_WIDTH - 34) / count - 8);
    const gap = 8;
    const totalWidth = count * binWidth + (count - 1) * gap;
    const startX = (GAME_WIDTH - totalWidth) / 2 + binWidth / 2;
    this.levelConfig.destinations.forEach((destination, index) => {
      const x = startX + index * (binWidth + gap);
      const container = createDestinationCrate(this, destination, binWidth)
        .setPosition(x, LAYOUT.binY)
        .setDepth(12);
      const zone = this.add.zone(x, LAYOUT.binY, binWidth + 6, 145).setDepth(11);
      this.destinationZones.push({ config: destination, container, zone, homeX: x });
    });
  }

  private startSpawning(): void {
    this.spawnParcel();
    this.spawnEvent = this.time.addEvent({
      delay: this.levelConfig.spawnIntervalMs,
      loop: true,
      callback: () => {
        if (this.levelEnded || !this.shouldSpawnMore()) {
          this.spawnEvent?.remove(false);
          this.maybeFlushCartWhenBeltDone();
          return;
        }
        this.spawnParcel();
      },
    });
  }

  /** Need `parcelsToSort` correct sorts; allow up to `maxMissed` extras so a miss doesn't soft-lock the shift. */
  private maxSpawnBudget(): number {
    return this.levelConfig.parcelsToSort + this.levelConfig.maxMissed;
  }

  private shouldSpawnMore(): boolean {
    if (this.sortedCount >= this.levelConfig.parcelsToSort) return false;
    return this.spawnedCount < this.maxSpawnBudget();
  }

  private startSlowMonitor(): void {
    this.slowCheckEvent = this.time.addEvent({
      delay: 8000,
      loop: true,
      callback: () => {
        if (this.levelEnded) return;
        const idle = this.time.now - this.lastActionAt;
        const parcelsWaiting = this.beltParcels.some((p) => {
          const d = p.container.getData('parcel') as ParcelData;
          return d.onBelt && !d.sorted;
        });
        if (idle > 7000 && parcelsWaiting) {
          this.supervisor.speak('slow');
        }
      },
    });
  }

  private spawnParcel(): void {
    if (!this.shouldSpawnMore() || this.levelEnded) return;
    const destination = Phaser.Utils.Array.GetRandom(this.levelConfig.destinations);
    const parcel = createParcelBox(this, destination)
      .setPosition(LAYOUT.beltLeft, LAYOUT.beltY - 8)
      .setDepth(100);
    parcel.setData('parcel', {
      destinationId: destination.id,
      sorted: false,
      onBelt: true,
      onCart: false,
      returnX: parcel.x,
      spawnTime: this.time.now,
    } satisfies ParcelData);
    setupParcelPointerInput(this, parcel, this.parcelDragHandlers());

    this.beltParcels.push({ container: parcel, destination });
    this.spawnedCount += 1;
    this.emitStats();
  }

  private handleParcelDrop(parcel: Phaser.GameObjects.Container): void {
    if (this.levelEnded) return;
    this.lastActionAt = this.time.now;

    const data = parcel.getData('parcel') as ParcelData;

    if (this.isInCartZone(parcel.x, parcel.y) && !data.onCart) {
      this.tryLoadParcelToCart(parcel, data);
      return;
    }

    const destination = this.destinationZones.find(
      ({ zone }) =>
        Math.abs(parcel.x - zone.x) <= zone.width / 2 &&
        Math.abs(parcel.y - zone.y) <= zone.height / 2
    );
    parcel.setScale(1).setAngle(0);

    if (!destination) {
      if (data.onCart) {
        this.layoutCartParcels();
        this.flashStatus('Drop on a city bin', '#fbbf24');
      } else {
        this.returnParcelToBelt(parcel, data);
        this.flashStatus('Drop it inside a city bin', '#fbbf24');
      }
      return;
    }

    if (data.destinationId === destination.config.id) {
      this.handleCorrectDelivery(parcel, destination, data);
    } else {
      this.handleWrongDelivery(parcel, destination, data);
    }
  }

  private isInCartZone(x: number, y: number): boolean {
    if (this.vehicleStats.capacity <= 0 || !this.cartZone) return false;
    return (
      Math.abs(x - this.cartZone.x) <= this.cartZone.width / 2 &&
      Math.abs(y - this.cartZone.y) <= this.cartZone.height / 2
    );
  }

  private tryLoadParcelToCart(parcel: Phaser.GameObjects.Container, data: ParcelData): void {
    if (this.cartDelivering || this.cartLoad.length >= this.vehicleStats.capacity) {
      this.flashStatus(this.cartDelivering ? 'Cart is routing…' : 'Cart full — wait for auto route', '#fbbf24');
      this.returnParcelToBelt(parcel, data);
      return;
    }

    data.onBelt = false;
    data.onCart = true;
    parcel.setData('parcel', data);
    this.beltParcels = this.beltParcels.filter((entry) => entry.container !== parcel);
    if (data.dangerTint) {
      data.dangerTint.destroy();
      data.dangerTint = undefined;
    }

    this.cartLoad.push({ container: parcel, destinationId: data.destinationId });
    this.cartUses += 1;
    this.layoutCartParcels();
    setupParcelPointerInput(this, parcel, this.parcelDragHandlers());
    this.flashStatus(`Loaded ${this.cartLoad.length}/${this.vehicleStats.capacity}`, '#93c5fd');
    this.emitStats();

    if (this.cartLoad.length >= this.vehicleStats.capacity) {
      this.autoDeliverCart('full');
    } else {
      this.maybeFlushCartWhenBeltDone();
    }
  }

  private layoutCartParcels(): void {
    const { x, y } = LAYOUT.cartZone;
    const count = this.cartLoad.length;
    const spacing = count <= 2 ? 36 : 28;
    const startX = x - ((count - 1) * spacing) / 2;
    this.cartLoad.forEach((entry, index) => {
      entry.container
        .setPosition(startX + index * spacing, y + 4)
        .setScale(0.55)
        .setDepth(150);
    });
    this.cartLabel?.setText(`${this.cartLoad.length}/${this.vehicleStats.capacity}`);
  }

  /**
   * When no more parcels will spawn and the belt is clear, flush any leftover
   * cart load (partial carts never hit the "full" auto-route).
   */
  private maybeFlushCartWhenBeltDone(): void {
    if (this.levelEnded || this.cartDelivering) return;
    if (this.vehicleStats.capacity <= 0 || this.cartLoad.length === 0) return;
    if (this.shouldSpawnMore()) return;
    if (this.beltParcels.length > 0) return;

    this.autoDeliverCart('end');
  }

  /** Send each cart parcel to its matching city bin. */
  private autoDeliverCart(reason: 'full' | 'end' = 'full'): void {
    if (this.cartDelivering || this.cartLoad.length === 0 || this.levelEnded) return;

    this.cartDelivering = true;
    if (reason === 'full') {
      this.flashStatus('Cart full — auto routing!', '#fde68a');
      showFloatingText(this, LAYOUT.cartZone.x, LAYOUT.cartZone.y - 40, 'AUTO ROUTE!', '#fbbf24');
    } else {
      this.flashStatus('Belt clear — flushing cart!', '#fde68a');
      showFloatingText(this, LAYOUT.cartZone.x, LAYOUT.cartZone.y - 40, 'CART FLUSH!', '#fbbf24');
    }

    const queue = [...this.cartLoad];
    queue.forEach(({ container }) => container.disableInteractive());

    queue.forEach((entry, index) => {
      this.time.delayedCall(180 + index * 260, () => {
        if (this.levelEnded) return;

        const data = entry.container.getData('parcel') as ParcelData;
        if (!data || data.sorted) {
          if (index === queue.length - 1) this.cartDelivering = false;
          return;
        }

        const destination = this.destinationZones.find((zone) => zone.config.id === entry.destinationId);
        if (!destination) {
          this.returnParcelToBelt(entry.container, data);
          this.removeFromCart(entry.container);
          if (index === queue.length - 1) {
            this.cartDelivering = false;
            this.checkShiftResolved();
          }
          return;
        }

        this.handleCorrectDelivery(entry.container, destination, data);

        if (index === queue.length - 1) {
          this.cartDelivering = false;
          if (!this.levelEnded) {
            this.flashStatus(reason === 'end' ? 'Cart flushed!' : 'Cart cleared — load again', '#79ff8b');
            this.checkShiftResolved();
          }
        }
      });
    });
  }

  private removeFromCart(parcel: Phaser.GameObjects.Container): void {
    this.cartLoad = this.cartLoad.filter((entry) => entry.container !== parcel);
    this.layoutCartParcels();
  }

  private applyRouteCombo(destinationId: string): number {
    if (this.routeStreakDest === destinationId) {
      this.routeStreakCount += 1;
    } else {
      this.routeStreakDest = destinationId;
      this.routeStreakCount = 1;
    }

    const bonus = calculateRouteBonus(this.routeStreakCount, this.vehicleStats.routeBonusMultiplier);
    if (bonus > 0) {
      this.routeBonusEarned += bonus;
      const dest = this.levelConfig.destinations.find((d) => d.id === destinationId);
      const label = dest?.code ?? destinationId.toUpperCase();
      if (this.routeStreakCount >= 10) {
        showFloatingText(this, GAME_WIDTH / 2, 220, `${label} ROUTE COMBO! +${bonus}`, '#fde68a');
      } else if (this.routeStreakCount >= 5) {
        showFloatingText(this, GAME_WIDTH / 2, 220, `${label} route +${bonus}`, '#fcd34d');
      } else if (this.routeStreakCount >= 3) {
        showFloatingText(this, GAME_WIDTH / 2, 220, `Route bonus +${bonus}`, '#bef264');
      }
    }
    return bonus;
  }

  private resetRouteCombo(): void {
    this.routeStreakDest = null;
    this.routeStreakCount = 0;
  }

  private getComboMultiplier(): number {
    if (this.comboStreak >= 10) return 3;
    if (this.comboStreak >= 6) return 3;
    if (this.comboStreak >= 3) return 2;
    return 1;
  }

  private getComboBonus(): number {
    if (this.comboStreak >= 6) return this.levelConfig.comboBonusX3;
    if (this.comboStreak >= 3) return this.levelConfig.comboBonusX2;
    return 0;
  }

  private isFastSort(data: ParcelData, parcel: Phaser.GameObjects.Container): boolean {
    const dragDuration = parcel.getData('dragDuration') as number | undefined;
    const beltSpan = LAYOUT.beltRight - LAYOUT.beltLeft;
    const yellowX = LAYOUT.beltLeft + beltSpan * LAYOUT.dangerYellowStart;
    const wasQuickDrag = dragDuration !== undefined && dragDuration < 1800;
    const wasInGreenZone = data.returnX < yellowX;
    return wasQuickDrag || wasInGreenZone;
  }

  private handleCorrectDelivery(
    parcel: Phaser.GameObjects.Container,
    destination: DestinationZone,
    data: ParcelData
  ): void {
    data.sorted = true;
    parcel.setData('parcel', data).disableInteractive();
    if (data.onCart) this.removeFromCart(parcel);
    this.beltParcels = this.beltParcels.filter((entry) => entry.container !== parcel);
    if (data.dangerTint) data.dangerTint.destroy();

    this.comboStreak += 1;
    const mult = this.getComboMultiplier();
    this.bestCombo = Math.max(this.bestCombo, mult);

    const base = this.levelConfig.scorePerCorrect;
    const comboBonus = this.getComboBonus();
    const fastBonus = this.isFastSort(data, parcel) ? this.levelConfig.fastSortBonus : 0;
    const routeBonus = this.applyRouteCombo(data.destinationId);
    const cartBonus = data.onCart ? 3 : 0;
    const points = base * mult + comboBonus + fastBonus + routeBonus + cartBonus;

    this.score += points;
    this.sortedCount += 1;
    this.comboText.setText(`x${mult}`);
    this.lastActionAt = this.time.now;

    let bonusLabel = `+${points}`;
    if (fastBonus > 0) bonusLabel += ' ⚡';
    showFloatingText(this, destination.homeX, LAYOUT.binY - 95, bonusLabel, '#7dff79');
    this.flashStatus('Perfect sort!', '#79ff8b');

    if (this.comboStreak >= 10) {
      this.supervisor.speak('combo', true);
      showFloatingText(this, GAME_WIDTH / 2, 200, 'PERFECT STREAK!', '#fde68a');
    } else if (this.comboStreak >= 6) {
      this.supervisor.speak('combo');
    } else if (this.comboStreak >= 3) {
      this.supervisor.speak('good');
    } else {
      this.supervisor.speak('good');
    }

    this.tweens.add({
      targets: destination.container,
      scaleX: 1.06,
      scaleY: 1.06,
      duration: 130,
      yoyo: true,
    });
    this.tweens.add({
      targets: parcel,
      x: destination.homeX,
      y: LAYOUT.binY - 30,
      scale: 0.35,
      alpha: 0,
      duration: 300,
      onComplete: () => parcel.destroy(),
    });

    this.emitStats();
    this.checkLevelComplete();
    this.maybeFlushCartWhenBeltDone();
    this.checkShiftResolved();
  }

  private handleWrongDelivery(
    parcel: Phaser.GameObjects.Container,
    destination: DestinationZone,
    data: ParcelData
  ): void {
    this.mistakeCount += 1;
    this.comboStreak = 0;
    this.resetRouteCombo();
    this.comboText.setText('x1');
    this.score = Math.max(0, this.score - this.levelConfig.penaltyPerWrong);
    this.lastActionAt = this.time.now;

    this.supervisor.speak('mistake');
    showFloatingText(
      this,
      destination.homeX,
      LAYOUT.binY - 95,
      `-${this.levelConfig.penaltyPerWrong}`,
      '#ff6b6b'
    );
    this.flashStatus('Wrong city!', '#ff7474');
    this.tweens.add({
      targets: destination.container,
      angle: 4,
      duration: 55,
      yoyo: true,
      repeat: 3,
      onComplete: () => destination.container.setAngle(0),
    });
    this.returnParcelToBelt(parcel, data);
    if (data.onCart) this.removeFromCart(parcel);
    this.emitStats();

    if (this.mistakeCount > this.levelConfig.maxMistakes) {
      this.endLevel(false, 'Too many mistakes!');
    } else {
      this.flashStatus('Read the parcel code carefully', '#9b1c1c');
    }
  }

  private returnParcelToBelt(parcel: Phaser.GameObjects.Container, data: ParcelData): void {
    data.onBelt = true;
    data.onCart = false;
    parcel.setData('parcel', data).setDepth(100).setScale(1);
    this.tweens.add({
      targets: parcel,
      x: Phaser.Math.Clamp(data.returnX, LAYOUT.beltLeft, LAYOUT.beltRight - 35),
      y: LAYOUT.beltY - 8,
      duration: 240,
      ease: 'Back.easeOut',
    });
  }

  private handleMissedParcel(entry: BeltParcel, index: number): void {
    const data = entry.container.getData('parcel') as ParcelData;
    if (this.levelEnded || data.sorted || !data.onBelt) return;

    this.missedCount += 1;
    this.comboStreak = 0;
    this.resetRouteCombo();
    this.comboText.setText('x1');
    this.score = Math.max(0, this.score - this.levelConfig.penaltyPerMissed);
    this.lastActionAt = this.time.now;

    if (data.dangerTint) data.dangerTint.destroy();
    this.beltParcels.splice(index, 1);
    entry.container.destroy();

    this.supervisor.speak('missed');
    showFloatingText(
      this,
      LAYOUT.beltRight - 35,
      LAYOUT.beltY - 48,
      `MISSED! -${this.levelConfig.penaltyPerMissed}`,
      '#ff9d45'
    );
    this.emitStats();

    this.maybeFlushCartWhenBeltDone();
    this.checkShiftResolved();
  }

  private checkLevelComplete(): void {
    if (this.sortedCount < this.levelConfig.parcelsToSort) return;

    if (this.score < this.levelConfig.minScore) {
      this.endLevel(false, `Need ${this.levelConfig.minScore} points to pass!`);
      return;
    }

    const minCartUses = this.levelConfig.minCartUses ?? 0;
    if (minCartUses > 0 && this.cartUses < minCartUses) {
      this.endLevel(false, `Use your cart for at least ${minCartUses} parcels!`);
      return;
    }

    this.endLevel(true, 'Shift complete!');
  }

  private checkShiftResolved(): void {
    if (this.levelEnded) return;

    // maxMissed: 1 means 1 miss is allowed; fail on the next (missed > max).
    if (this.mistakeCount > this.levelConfig.maxMistakes) {
      this.endLevel(false, 'Too many mistakes!');
      return;
    }

    if (this.missedCount > this.levelConfig.maxMissed) {
      this.endLevel(false, 'Too many missed parcels!');
      return;
    }

    const spawnBudgetDone = this.spawnedCount >= this.maxSpawnBudget();
    const noBeltParcels = this.beltParcels.length === 0;
    const noCartParcels = this.cartLoad.length === 0;

    // Used full spawn budget (target + allowed misses) and still short on sorts.
    if (
      spawnBudgetDone &&
      noBeltParcels &&
      noCartParcels &&
      this.sortedCount < this.levelConfig.parcelsToSort
    ) {
      this.endLevel(false, 'Not enough parcels sorted!');
    }
  }

  private flashStatus(message: string, color: string): void {
    this.statusText.setText(message).setColor(color);
    this.time.delayedCall(900, () => {
      if (!this.levelEnded) this.statusText.setText('');
    });
  }

  private buildStats(): GameStats {
    const mult = this.getComboMultiplier();
    return {
      score: this.score,
      sorted: this.sortedCount,
      mistakes: this.mistakeCount,
      missed: this.missedCount,
      target: this.levelConfig.parcelsToSort,
      timeLeftSec: this.timeLeftSec,
      minScore: this.levelConfig.minScore,
      comboMultiplier: mult,
      comboStreak: this.comboStreak,
      bestCombo: this.bestCombo,
      cartLoad: this.cartLoad.length,
      cartCapacity: this.vehicleStats.capacity,
      routeStreak: this.routeStreakCount,
      routeDestination: this.routeStreakDest,
      routeBonusEarned: this.routeBonusEarned,
      cartUses: this.cartUses,
      vehicleName: this.vehicleStats.name,
    };
  }

  private emitStats(): void {
    const stats = this.buildStats();
    this.scoreHudText?.setText(String(stats.score));
    GameBridge.onStatsUpdate?.(stats);
  }

  private endLevel(won: boolean, message: string): void {
    if (this.levelEnded) return;
    this.levelEnded = true;
    this.spawnEvent?.remove(false);
    this.timerEvent?.remove(false);
    this.slowCheckEvent?.remove(false);
    this.beltParcels.forEach(({ container }) => container.disableInteractive());
    this.flashStatus(message, won ? '#79ff8b' : '#ff7474');
    this.supervisor.speak(won ? 'win' : 'fail', true);

    const stats = this.buildStats();

    this.time.delayedCall(700, () => GameBridge.onLevelEnd?.(won, stats, message));
  }

  continueShift(): boolean {
    if (!this.levelEnded) return false;

    this.levelEnded = false;
    this.mistakeCount = Math.max(0, this.mistakeCount - 1);
    this.missedCount = Math.max(0, this.missedCount - 1);

    if (this.timeLeftSec === null) {
      this.timeLeftSec = 15;
    } else {
      this.timeLeftSec += 15;
    }

    this.beltParcels.forEach(({ container }) => {
      const data = container.getData('parcel') as ParcelData;
      if ((data.onBelt || data.onCart) && !data.sorted) {
        setupParcelPointerInput(this, container, this.parcelDragHandlers());
      }
    });
    this.cartLoad.forEach(({ container }) => {
      setupParcelPointerInput(this, container, this.parcelDragHandlers());
    });

    if (this.timeLeftSec !== null) {
      this.timerEvent?.remove(false);
      this.timerEvent = this.time.addEvent({
        delay: 1000,
        loop: true,
        callback: () => {
          if (this.levelEnded || this.timeLeftSec === null) return;
          this.timeLeftSec -= 1;
          this.emitStats();
          if (this.timeLeftSec <= 0) this.endLevel(false, 'Time is up!');
        },
      });
    }

    this.slowCheckEvent?.remove(false);
    this.startSlowMonitor();

    if (this.shouldSpawnMore()) {
      this.spawnEvent?.remove(false);
      this.startSpawning();
    }

    this.supervisor.speak('good', true);
    this.flashStatus('Keep going! +15s bonus', '#79ff8b');
    this.emitStats();
    return true;
  }
}
