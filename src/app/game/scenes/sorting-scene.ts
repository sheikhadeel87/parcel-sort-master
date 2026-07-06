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
import { GAME_WIDTH, LAYOUT } from './game-layout';
import { SupervisorKhan } from './supervisor-khan';

interface ParcelData {
  destinationId: string;
  sorted: boolean;
  onBelt: boolean;
  returnX: number;
  spawnTime: number;
  dangerTint?: Phaser.GameObjects.Rectangle;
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
  private hintText!: Phaser.GameObjects.Text;
  private scoreHudText!: Phaser.GameObjects.Text;
  private tutorialBubble?: Phaser.GameObjects.Container;
  private tutorialDismissed = false;
  private comboText!: Phaser.GameObjects.Text;
  private supervisor!: SupervisorKhan;
  private lastActionAt = 0;

  constructor() {
    super({ key: 'SortingScene' });
  }

  preload(): void {
    this.load.image('cargo-warehouse-bg', 'assets/game/cargo-warehouse-bg.png');
    this.load.on('loaderror', () => {
      // Procedural fallback is generated in createWarehouseBackground if PNG is missing.
    });
  }

  init(data: { level: LevelConfig }): void {
    this.levelConfig = data.level;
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
    this.tutorialBubble = undefined;
    this.tutorialDismissed = false;
    this.lastActionAt = this.time?.now ?? 0;
    this.timeLeftSec = this.levelConfig.timeLimitSec > 0 ? this.levelConfig.timeLimitSec : null;
  }

  create(): void {
    createWarehouseBackground(this);
    this.drawDangerZones();
    this.drawSceneHud();
    this.beltStripes = drawConveyorBelt(this).stripes;
    this.createDestinationBins();
    this.drawCoachTip();
    this.drawBoosters();
    this.supervisor = new SupervisorKhan(this, 42, 430);
    this.supervisor.speak('start', true);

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

  private drawCoachTip(): void {
    const width = 240;
    const height = 56;
    const bubble = this.add.container(GAME_WIDTH / 2, 105).setDepth(70);
    const graphics = this.add.graphics();
    graphics.fillStyle(0x020817, 0.42);
    graphics.fillRoundedRect(-width / 2 + 4, -height / 2 + 6, width, height, 14);
    graphics.fillStyle(0x0a2448, 0.98);
    graphics.fillRoundedRect(-width / 2, -height / 2, width, height, 14);
    graphics.lineStyle(3, 0xf1ba3b, 1);
    graphics.strokeRoundedRect(-width / 2, -height / 2, width, height, 14);

    this.hintText = this.add
      .text(0, -1, 'Drag parcels to the matching city box!', {
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '12px',
        align: 'center',
        color: '#ffffff',
        wordWrap: { width: width - 28 },
      })
      .setOrigin(0.5);

    bubble.add([graphics, this.hintText]);
    bubble.setAlpha(0).setScale(0.82);
    this.tutorialBubble = bubble;
    this.tweens.add({
      targets: bubble,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 360,
      ease: 'Back.easeOut',
    });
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
        if (this.levelEnded || this.spawnedCount >= this.levelConfig.parcelsToSort) {
          this.spawnEvent?.remove(false);
          return;
        }
        this.spawnParcel();
      },
    });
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
    if (this.spawnedCount >= this.levelConfig.parcelsToSort || this.levelEnded) return;
    const destination = Phaser.Utils.Array.GetRandom(this.levelConfig.destinations);
    const parcel = createParcelBox(this, destination)
      .setPosition(LAYOUT.beltLeft, LAYOUT.beltY - 8)
      .setDepth(15);
    parcel.setInteractive({ useHandCursor: true, draggable: true });
    parcel.setData('parcel', {
      destinationId: destination.id,
      sorted: false,
      onBelt: true,
      returnX: parcel.x,
      spawnTime: this.time.now,
    } satisfies ParcelData);
    this.input.setDraggable(parcel);

    let dragStart = 0;
    parcel.on('dragstart', () => {
      const data = parcel.getData('parcel') as ParcelData;
      data.onBelt = false;
      data.returnX = parcel.x;
      dragStart = this.time.now;
      parcel.setData('parcel', data).setDepth(80).setScale(1.08);
      this.tweens.add({ targets: parcel, angle: -3, duration: 90, yoyo: true });
      if (data.dangerTint) data.dangerTint.setAlpha(0);
    });
    parcel.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      parcel.setPosition(
        Phaser.Math.Clamp(dragX, 34, GAME_WIDTH - 34),
        Phaser.Math.Clamp(dragY, 105, 570)
      );
    });
    parcel.on('dragend', () => {
      parcel.setData('dragDuration', this.time.now - dragStart);
      this.handleParcelDrop(parcel);
    });

    this.beltParcels.push({ container: parcel, destination });
    this.spawnedCount += 1;
    this.emitStats();
  }

  private handleParcelDrop(parcel: Phaser.GameObjects.Container): void {
    if (this.levelEnded) return;
    this.lastActionAt = this.time.now;

    const data = parcel.getData('parcel') as ParcelData;
    const destination = this.destinationZones.find(
      ({ zone }) =>
        Math.abs(parcel.x - zone.x) <= zone.width / 2 &&
        Math.abs(parcel.y - zone.y) <= zone.height / 2
    );
    parcel.setScale(1).setAngle(0);

    if (!destination) {
      this.returnParcelToBelt(parcel, data);
      this.flashHint('Drop it inside a city bin', '#fbbf24');
      return;
    }

    if (data.destinationId === destination.config.id) {
      this.handleCorrectDelivery(parcel, destination, data);
    } else {
      this.handleWrongDelivery(parcel, destination, data);
    }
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
    this.beltParcels = this.beltParcels.filter((entry) => entry.container !== parcel);
    if (data.dangerTint) data.dangerTint.destroy();

    this.comboStreak += 1;
    const mult = this.getComboMultiplier();
    this.bestCombo = Math.max(this.bestCombo, mult);

    const base = this.levelConfig.scorePerCorrect;
    const comboBonus = this.getComboBonus();
    const fastBonus = this.isFastSort(data, parcel) ? this.levelConfig.fastSortBonus : 0;
    const points = base * mult + comboBonus + fastBonus;

    this.score += points;
    this.sortedCount += 1;
    this.dismissTutorial();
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
  }

  private handleWrongDelivery(
    parcel: Phaser.GameObjects.Container,
    destination: DestinationZone,
    data: ParcelData
  ): void {
    this.mistakeCount += 1;
    this.comboStreak = 0;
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
    this.emitStats();

    if (this.mistakeCount >= this.levelConfig.maxMistakes) {
      this.endLevel(false, 'Too many mistakes!');
    } else {
      this.flashHint('Read the parcel code carefully', '#9b1c1c');
    }
  }

  private returnParcelToBelt(parcel: Phaser.GameObjects.Container, data: ParcelData): void {
    data.onBelt = true;
    parcel.setData('parcel', data).setDepth(15);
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

    if (this.missedCount >= this.levelConfig.maxMissed) {
      this.endLevel(false, 'Too many missed parcels!');
    } else if (
      this.spawnedCount >= this.levelConfig.parcelsToSort &&
      this.beltParcels.length === 0 &&
      this.sortedCount < this.levelConfig.parcelsToSort
    ) {
      this.endLevel(false, 'Not enough parcels sorted!');
    }
  }

  private checkLevelComplete(): void {
    if (this.sortedCount < this.levelConfig.parcelsToSort) return;

    if (this.score < this.levelConfig.minScore) {
      this.endLevel(false, `Need ${this.levelConfig.minScore} points to pass!`);
      return;
    }

    this.endLevel(true, 'Shift complete!');
  }

  private flashHint(message: string, color: string): void {
    if (this.tutorialDismissed || !this.hintText?.active) return;
    this.hintText.setText(message).setColor(color);
  }

  private dismissTutorial(): void {
    if (this.tutorialDismissed || !this.tutorialBubble) return;
    this.tutorialDismissed = true;
    const bubble = this.tutorialBubble;
    this.tweens.add({
      targets: bubble,
      alpha: 0,
      y: bubble.y - 8,
      scaleX: 0.94,
      scaleY: 0.94,
      duration: 280,
      ease: 'Quad.easeIn',
      onComplete: () => bubble.destroy(true),
    });
  }

  private flashStatus(message: string, color: string): void {
    this.statusText.setText(message).setColor(color);
    this.time.delayedCall(900, () => {
      if (!this.levelEnded) this.statusText.setText('');
    });
  }

  private emitStats(): void {
    const mult = this.getComboMultiplier();
    this.scoreHudText?.setText(String(this.score));
    const stats: GameStats = {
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
    };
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

    const stats: GameStats = {
      score: this.score,
      sorted: this.sortedCount,
      mistakes: this.mistakeCount,
      missed: this.missedCount,
      target: this.levelConfig.parcelsToSort,
      timeLeftSec: this.timeLeftSec,
      minScore: this.levelConfig.minScore,
      comboMultiplier: this.getComboMultiplier(),
      comboStreak: this.comboStreak,
      bestCombo: this.bestCombo,
    };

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
      if (data.onBelt && !data.sorted) {
        container.setInteractive({ useHandCursor: true, draggable: true });
      }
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

    if (this.spawnedCount < this.levelConfig.parcelsToSort) {
      this.spawnEvent?.remove(false);
      this.startSpawning();
    }

    this.supervisor.speak('good', true);
    this.flashStatus('Keep going! +15s bonus', '#79ff8b');
    this.emitStats();
    return true;
  }
}
