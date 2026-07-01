import Phaser from 'phaser';
import { GameBridge, GameStats } from '../game-bridge';
import { DestinationConfig, LevelConfig } from '../models/level-config';
import {
  createDestinationCrate,
  createParcelBox,
  createWarehouseBackground,
  drawConveyorBelt,
  showFloatingText,
} from './game-art';
import { WorkerCharacter } from './worker-character';
import { GAME_HEIGHT, GAME_WIDTH, LAYOUT } from './game-layout';

interface ParcelData {
  destinationId: string;
  sorted: boolean;
  onBelt: boolean;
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
  private spawnedCount = 0;
  private levelEnded = false;
  private busy = false;
  private timeLeftSec: number | null = null;
  private timerEvent?: Phaser.Time.TimerEvent;
  private spawnEvent?: Phaser.Time.TimerEvent;
  private beltParcels: BeltParcel[] = [];
  private destinationZones: DestinationZone[] = [];
  private worker!: WorkerCharacter;
  private beltStripes: Phaser.GameObjects.Rectangle[] = [];
  private stripeOffset = 0;
  private statusText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'SortingScene' });
  }

  init(data: { level: LevelConfig }): void {
    this.levelConfig = data.level;
    this.score = 0;
    this.sortedCount = 0;
    this.mistakeCount = 0;
    this.spawnedCount = 0;
    this.levelEnded = false;
    this.busy = false;
    this.beltParcels = [];
    this.destinationZones = [];
    this.beltStripes = [];
    this.stripeOffset = 0;
    this.timeLeftSec =
      this.levelConfig.timeLimitSec > 0 ? this.levelConfig.timeLimitSec : null;
  }

  create(): void {
    createWarehouseBackground(this);
    this.drawHeader();
    const { stripes } = drawConveyorBelt(this);
    this.beltStripes = stripes;
    this.createDestinationBins();

    this.worker = new WorkerCharacter(this, LAYOUT.workerStartX, LAYOUT.workerY);

    this.hintText = this.add
      .text(GAME_WIDTH / 2, LAYOUT.hintY, 'Tap a parcel — worker will pick it up', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '13px',
        color: '#fde68a',
        backgroundColor: '#0f172acc',
        padding: { x: 10, y: 5 },
      })
      .setOrigin(0.5)
      .setDepth(50);

    this.statusText = this.add
      .text(GAME_WIDTH / 2, LAYOUT.statusY, '', {
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '15px',
        color: '#4ade80',
      })
      .setOrigin(0.5)
      .setDepth(50);

    this.emitStats();
    this.startSpawning();

    if (this.timeLeftSec !== null) {
      this.timerEvent = this.time.addEvent({
        delay: 1000,
        loop: true,
        callback: () => {
          if (this.levelEnded || this.timeLeftSec === null) {
            return;
          }
          this.timeLeftSec -= 1;
          this.emitStats();
          if (this.timeLeftSec <= 0) {
            this.endLevel(false, 'Time is up!');
          }
        },
      });
    }
  }

  override update(_time: number, delta: number): void {
    if (this.levelEnded) {
      return;
    }

    const speed = (this.levelConfig.beltSpeed * delta) / 1000;
    this.stripeOffset += speed;

    const half = LAYOUT.beltWidth / 2;
    this.beltStripes.forEach((stripe, i) => {
      const base = -half + 8 + i * 28;
      let x = base + (this.stripeOffset % 28);
      if (x > half) {
        x -= 28;
      }
      stripe.x = x;
    });

    for (let i = this.beltParcels.length - 1; i >= 0; i--) {
      const entry = this.beltParcels[i];
      const parcel = entry.container;
      const data = parcel.getData('parcel') as ParcelData;

      if (!data.onBelt || data.sorted) {
        continue;
      }

      parcel.x += speed;

      if (parcel.x > LAYOUT.beltRight + 20) {
        this.handleMissedParcel(entry, i);
      }
    }
  }

  private drawHeader(): void {
    const panel = this.add.rectangle(
      GAME_WIDTH / 2,
      LAYOUT.headerY,
      GAME_WIDTH - 20,
      44,
      0x0f172a,
      0.82
    );
    panel.setStrokeStyle(2, 0xf59e0b, 0.7);
    panel.setDepth(4);

    this.add
      .text(
        GAME_WIDTH / 2,
        LAYOUT.headerY,
        `LEVEL ${this.levelConfig.id}  ·  ${this.levelConfig.name.toUpperCase()}`,
        {
          fontFamily: 'Arial Black, Arial, sans-serif',
          fontSize: '14px',
          color: '#fef3c7',
        }
      )
      .setOrigin(0.5)
      .setDepth(5);
  }

  private createDestinationBins(): void {
    const count = this.levelConfig.destinations.length;
    const binWidth = Math.min(98, (GAME_WIDTH - 56) / count - 8);
    const gap = 8;
    const totalWidth = count * binWidth + (count - 1) * gap;
    const startX = (GAME_WIDTH - totalWidth) / 2 + binWidth / 2;

    this.levelConfig.destinations.forEach((destination, index) => {
      const x = startX + index * (binWidth + gap);
      const container = createDestinationCrate(this, destination, binWidth);
      container.setPosition(x, LAYOUT.binY);
      container.setDepth(12);

      const zone = this.add.zone(x, LAYOUT.binY, binWidth + 24, 110);
      zone.setInteractive({ useHandCursor: true });

      zone.on('pointerdown', () => {
        void this.onBinTapped(destination.id);
      });

      this.destinationZones.push({
        config: destination,
        container,
        zone,
        homeX: x,
      });
    });
  }

  private startSpawning(): void {
    this.spawnParcel();

    this.spawnEvent = this.time.addEvent({
      delay: this.levelConfig.spawnIntervalMs,
      loop: true,
      callback: () => {
        if (this.levelEnded || this.spawnedCount >= this.levelConfig.parcelsToSort) {
          this.spawnEvent?.remove(false);
          return;
        }
        this.spawnParcel();
      },
    });
  }

  private spawnParcel(): void {
    if (this.spawnedCount >= this.levelConfig.parcelsToSort || this.levelEnded) {
      return;
    }

    const destination =
      this.levelConfig.destinations[
        Phaser.Math.Between(0, this.levelConfig.destinations.length - 1)
      ];

    const container = createParcelBox(this, destination);
    container.setPosition(LAYOUT.beltLeft, LAYOUT.beltY);
    container.setDepth(15);
    container.setInteractive({ useHandCursor: true });
    container.setData('parcel', {
      destinationId: destination.id,
      sorted: false,
      onBelt: true,
    } satisfies ParcelData);

    container.on('pointerdown', () => {
      void this.onParcelTapped(container);
    });

    this.beltParcels.push({ container, destination });
    this.spawnedCount += 1;
    this.emitStats();
  }

  private async onParcelTapped(parcel: Phaser.GameObjects.Container): Promise<void> {
    if (this.levelEnded || this.busy || this.worker.isCarrying()) {
      if (this.worker.isCarrying()) {
        this.flashHint('Hands full! Tap a city crate.', '#f87171');
      }
      return;
    }

    const data = parcel.getData('parcel') as ParcelData;
    if (!data.onBelt || data.sorted) {
      return;
    }

    this.busy = true;
    data.onBelt = false;
    parcel.setData('parcel', data);
    parcel.disableInteractive();

    const entryIndex = this.beltParcels.findIndex((p) => p.container === parcel);
    if (entryIndex >= 0) {
      this.beltParcels.splice(entryIndex, 1);
    }

    const pickupX = parcel.x;
    await this.worker.pickFromBelt(parcel, pickupX, LAYOUT.beltY);

    this.worker.bounce();
    this.flashHint('Tap the correct city crate to deliver', '#93c5fd');
    this.busy = false;
  }

  private async onBinTapped(destinationId: string): Promise<void> {
    if (this.levelEnded || this.busy || !this.worker.isCarrying()) {
      if (!this.worker.isCarrying()) {
        this.flashHint('Pick up a parcel first!', '#fbbf24');
      }
      return;
    }

    const destination = this.destinationZones.find((d) => d.config.id === destinationId);
    if (!destination) {
      return;
    }

    this.busy = true;

    const parcel = await this.worker.dropAtCrate(destination.homeX, LAYOUT.binY);
    if (!parcel) {
      this.busy = false;
      return;
    }

    if ((parcel.getData('parcel') as ParcelData).destinationId === destinationId) {
      await this.handleCorrectDelivery(parcel, destination);
    } else {
      await this.handleWrongDelivery(parcel, destination);
    }

    this.busy = false;
  }

  private async handleCorrectDelivery(
    parcel: Phaser.GameObjects.Container,
    destination: DestinationZone
  ): Promise<void> {
    const data = parcel.getData('parcel') as ParcelData;
    data.sorted = true;
    parcel.setData('parcel', data);

    this.score += this.levelConfig.scorePerCorrect;
    this.sortedCount += 1;

    this.worker.bounce();
    showFloatingText(
      this,
      destination.homeX,
      LAYOUT.binY - 55,
      `+${this.levelConfig.scorePerCorrect}`,
      '#4ade80'
    );
    this.flashStatus('Nice delivery!', '#4ade80');

    this.tweens.add({
      targets: destination.container,
      scaleX: 1.06,
      scaleY: 1.06,
      duration: 120,
      yoyo: true,
    });

    this.tweens.add({
      targets: parcel,
      y: LAYOUT.binY - 8,
      scaleX: 0.55,
      scaleY: 0.55,
      alpha: 0,
      duration: 300,
      onComplete: () => parcel.destroy(),
    });

    this.emitStats();

    if (this.sortedCount >= this.levelConfig.parcelsToSort) {
      this.endLevel(true, 'Shift complete!');
    } else {
      this.flashHint('Tap a parcel — worker will pick it up', '#fde68a');
    }
  }

  private async handleWrongDelivery(
    parcel: Phaser.GameObjects.Container,
    destination: DestinationZone
  ): Promise<void> {
    this.mistakeCount += 1;
    this.score = Math.max(0, this.score - this.levelConfig.penaltyPerWrong);

    this.worker.shake();
    showFloatingText(
      this,
      destination.homeX,
      LAYOUT.binY - 55,
      `-${this.levelConfig.penaltyPerWrong}`,
      '#f87171'
    );
    this.flashStatus('Wrong crate!', '#f87171');

    this.tweens.add({
      targets: destination.container,
      angle: 4,
      duration: 50,
      yoyo: true,
      repeat: 3,
      onComplete: () => destination.container.setAngle(0),
    });

    parcel.setPosition(LAYOUT.beltLeft, LAYOUT.beltY);
    parcel.setScale(1);
    parcel.setAlpha(1);
    parcel.setDepth(15);
    this.add.existing(parcel);

    const data = parcel.getData('parcel') as ParcelData;
    data.onBelt = true;
    parcel.setData('parcel', data);
    parcel.setInteractive({ useHandCursor: true });
    parcel.on('pointerdown', () => {
      void this.onParcelTapped(parcel);
    });

    this.beltParcels.push({
      container: parcel,
      destination: this.levelConfig.destinations.find((d) => d.id === data.destinationId)!,
    });

    this.emitStats();
    this.flashHint('Wrong city — parcel back on belt', '#fca5a5');

    if (this.mistakeCount >= this.levelConfig.maxMistakes) {
      this.endLevel(false, 'Too many mistakes!');
    }
  }

  private handleMissedParcel(entry: BeltParcel, index: number): void {
    if (this.levelEnded) {
      return;
    }

    const data = entry.container.getData('parcel') as ParcelData;
    if (data.sorted || !data.onBelt) {
      return;
    }

    this.mistakeCount += 1;
    this.score = Math.max(0, this.score - this.levelConfig.penaltyPerWrong);
    this.beltParcels.splice(index, 1);
    entry.container.destroy();

    showFloatingText(this, LAYOUT.beltRight - 30, LAYOUT.beltY - 35, 'MISSED!', '#fb923c');
    this.flashStatus('Parcel missed!', '#fb923c');
    this.emitStats();

    if (this.mistakeCount >= this.levelConfig.maxMistakes) {
      this.endLevel(false, 'Too many mistakes!');
    } else if (
      this.spawnedCount >= this.levelConfig.parcelsToSort &&
      this.beltParcels.length === 0 &&
      !this.worker.isCarrying() &&
      this.sortedCount < this.levelConfig.parcelsToSort
    ) {
      this.endLevel(false, 'Not enough parcels sorted!');
    }
  }

  private flashHint(message: string, color: string): void {
    this.hintText.setText(message);
    this.hintText.setColor(color);
  }

  private flashStatus(message: string, color: string): void {
    this.statusText.setText(message);
    this.statusText.setColor(color);
    this.time.delayedCall(900, () => {
      if (!this.levelEnded) {
        this.statusText.setText('');
      }
    });
  }

  private emitStats(): void {
    GameBridge.onStatsUpdate?.({
      score: this.score,
      sorted: this.sortedCount,
      mistakes: this.mistakeCount,
      target: this.levelConfig.parcelsToSort,
      timeLeftSec: this.timeLeftSec,
    });
  }

  private endLevel(won: boolean, message: string): void {
    if (this.levelEnded) {
      return;
    }

    this.levelEnded = true;
    this.spawnEvent?.remove(false);
    this.timerEvent?.remove(false);

    for (const entry of this.beltParcels) {
      entry.container.disableInteractive();
    }

    this.flashStatus(message, won ? '#4ade80' : '#f87171');
    this.flashHint(
      won ? 'Great work, baggage boy!' : 'Try again — read the labels!',
      won ? '#86efac' : '#fca5a5'
    );

    const stats: GameStats = {
      score: this.score,
      sorted: this.sortedCount,
      mistakes: this.mistakeCount,
      target: this.levelConfig.parcelsToSort,
      timeLeftSec: this.timeLeftSec,
    };

    this.time.delayedCall(800, () => {
      GameBridge.onLevelEnd?.(won, stats);
    });
  }
}
