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

interface ParcelData {
  destinationId: string;
  sorted: boolean;
  onBelt: boolean;
  returnX: number;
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
  private combo = 1;
  private levelEnded = false;
  private timeLeftSec: number | null = null;
  private timerEvent?: Phaser.Time.TimerEvent;
  private spawnEvent?: Phaser.Time.TimerEvent;
  private beltParcels: BeltParcel[] = [];
  private destinationZones: DestinationZone[] = [];
  private beltStripes: Phaser.GameObjects.Rectangle[] = [];
  private stripeOffset = 0;
  private statusText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private tutorialBubble?: Phaser.GameObjects.Container;
  private tutorialDismissed = false;
  private comboText!: Phaser.GameObjects.Text;

  constructor() { super({ key: 'SortingScene' }); }

  preload(): void {
    this.load.image('cargo-warehouse-bg', 'assets/game/cargo-warehouse-bg.png');
  }

  init(data: { level: LevelConfig }): void {
    this.levelConfig = data.level;
    this.score = 0;
    this.sortedCount = 0;
    this.mistakeCount = 0;
    this.spawnedCount = 0;
    this.combo = 1;
    this.levelEnded = false;
    this.beltParcels = [];
    this.destinationZones = [];
    this.beltStripes = [];
    this.stripeOffset = 0;
    this.tutorialBubble = undefined;
    this.tutorialDismissed = false;
    this.timeLeftSec = this.levelConfig.timeLimitSec > 0 ? this.levelConfig.timeLimitSec : null;
  }

  create(): void {
    createWarehouseBackground(this);
    this.drawSceneHud();
    this.beltStripes = drawConveyorBelt(this).stripes;
    this.createDestinationBins();
    this.drawCoachTip();
    this.drawBoosters();

    this.statusText = this.add.text(GAME_WIDTH / 2, LAYOUT.statusY, '', {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '16px', color: '#4ade80',
      stroke: '#071326', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(60);

    this.emitStats();
    this.startSpawning();

    if (this.timeLeftSec !== null) {
      this.timerEvent = this.time.addEvent({
        delay: 1000, loop: true,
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

    for (let i = this.beltParcels.length - 1; i >= 0; i--) {
      const entry = this.beltParcels[i];
      const data = entry.container.getData('parcel') as ParcelData;
      if (!data.onBelt || data.sorted) continue;
      entry.container.x += speed;
      data.returnX = entry.container.x;
      if (entry.container.x > LAYOUT.beltRight + 35) this.handleMissedParcel(entry, i);
    }
  }

  private drawSceneHud(): void {
    const sign = this.add.rectangle(GAME_WIDTH / 2, 45, 150, 54, 0x0b2342, 0.93).setDepth(3);
    sign.setStrokeStyle(3, 0x315b88);
    this.add.text(GAME_WIDTH / 2, 35, '▣  CARGO', {
      fontFamily: 'Arial Black', fontSize: '15px', color: '#f5aa24',
    }).setOrigin(0.5).setDepth(4);
    this.add.text(GAME_WIDTH / 2, 52, 'HUB', {
      fontFamily: 'Arial Black', fontSize: '15px', color: '#f5f7fb',
    }).setOrigin(0.5).setDepth(4);

    const comboPanel = this.add.rectangle(48, 47, 82, 69, 0x0b1f3b, 0.94).setDepth(3);
    comboPanel.setStrokeStyle(2, 0xf1ba3b);
    this.add.text(48, 24, 'COMBO', { fontFamily: 'Arial Black', fontSize: '11px', color: '#ffd75b' }).setOrigin(0.5).setDepth(4);
    this.comboText = this.add.text(48, 46, 'x1', { fontFamily: 'Arial Black', fontSize: '25px', color: '#ffd23f' }).setOrigin(0.5).setDepth(4);
    this.add.text(48, 68, '● ● ○', { fontFamily: 'Arial Black', fontSize: '11px', color: '#79ef35' }).setOrigin(0.5).setDepth(4);

    const coinPanel = this.add.rectangle(335, 40, 90, 42, 0x10294e, 0.96).setDepth(3);
    coinPanel.setStrokeStyle(2, 0x385f8f);
    this.add.circle(306, 40, 15, 0xe5960b).setStrokeStyle(3, 0xffd34c).setDepth(4);
    this.add.text(306, 40, '$', { fontFamily: 'Arial Black', fontSize: '16px', color: '#fff2a8' }).setOrigin(0.5).setDepth(5);
    this.add.text(345, 40, '240', { fontFamily: 'Arial Black', fontSize: '17px', color: '#ffffff' }).setOrigin(0.5).setDepth(4);
  }

  private drawCoachTip(): void {
    const width = 226;
    const height = 56;
    const bubble = this.add.container(GAME_WIDTH / 2, 105).setDepth(70);
    const graphics = this.add.graphics();

    // Soft offset shadow, navy body, gold border, and a downward parcel pointer.
    graphics.fillStyle(0x020817, 0.42);
    graphics.fillRoundedRect(-width / 2 + 4, -height / 2 + 6, width, height, 14);
    graphics.fillTriangle(-8, height / 2 + 5, 12, height / 2 + 5, 4, height / 2 + 20);
    graphics.fillStyle(0x0a2448, 0.98);
    graphics.fillRoundedRect(-width / 2, -height / 2, width, height, 14);
    graphics.fillTriangle(-11, height / 2 - 2, 11, height / 2 - 2, 0, height / 2 + 17);
    graphics.lineStyle(3, 0xf1ba3b, 1);
    graphics.strokeRoundedRect(-width / 2, -height / 2, width, height, 14);
    graphics.lineBetween(-11, height / 2 - 1, 0, height / 2 + 17);
    graphics.lineBetween(0, height / 2 + 17, 11, height / 2 - 1);

    this.hintText = this.add.text(0, -1, 'Drag a parcel to its matching city bin', {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: '12px',
      align: 'center',
      color: '#ffffff',
      wordWrap: { width: width - 28 },
    }).setOrigin(0.5);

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
      this.add.text(x + 19, 635, '2', { fontFamily: 'Arial Black', fontSize: '11px', color: '#14213a' }).setOrigin(0.5).setDepth(23);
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
      const container = createDestinationCrate(this, destination, binWidth).setPosition(x, LAYOUT.binY).setDepth(12);
      const zone = this.add.zone(x, LAYOUT.binY, binWidth + 6, 145).setDepth(11);
      this.destinationZones.push({ config: destination, container, zone, homeX: x });
    });
  }

  private startSpawning(): void {
    this.spawnParcel();
    this.spawnEvent = this.time.addEvent({
      delay: this.levelConfig.spawnIntervalMs, loop: true,
      callback: () => {
        if (this.levelEnded || this.spawnedCount >= this.levelConfig.parcelsToSort) {
          this.spawnEvent?.remove(false); return;
        }
        this.spawnParcel();
      },
    });
  }

  private spawnParcel(): void {
    if (this.spawnedCount >= this.levelConfig.parcelsToSort || this.levelEnded) return;
    const destination = Phaser.Utils.Array.GetRandom(this.levelConfig.destinations);
    const parcel = createParcelBox(this, destination).setPosition(LAYOUT.beltLeft, LAYOUT.beltY - 8).setDepth(15);
    parcel.setInteractive({ useHandCursor: true, draggable: true });
    parcel.setData('parcel', { destinationId: destination.id, sorted: false, onBelt: true, returnX: parcel.x } satisfies ParcelData);
    this.input.setDraggable(parcel);

    parcel.on('dragstart', () => {
      const data = parcel.getData('parcel') as ParcelData;
      data.onBelt = false;
      data.returnX = parcel.x;
      parcel.setData('parcel', data).setDepth(80).setScale(1.08);
      this.tweens.add({ targets: parcel, angle: -3, duration: 90, yoyo: true });
    });
    parcel.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      parcel.setPosition(
        Phaser.Math.Clamp(dragX, 34, GAME_WIDTH - 34),
        Phaser.Math.Clamp(dragY, 105, 570)
      );
    });
    parcel.on('dragend', () => this.handleParcelDrop(parcel));

    this.beltParcels.push({ container: parcel, destination });
    this.spawnedCount += 1;
    this.emitStats();
  }

  private handleParcelDrop(parcel: Phaser.GameObjects.Container): void {
    if (this.levelEnded) return;
    const data = parcel.getData('parcel') as ParcelData;
    const destination = this.destinationZones.find(({ zone }) =>
      Math.abs(parcel.x - zone.x) <= zone.width / 2 && Math.abs(parcel.y - zone.y) <= zone.height / 2
    );
    parcel.setScale(1).setAngle(0);

    if (!destination) {
      this.returnParcelToBelt(parcel, data);
      this.flashHint('Drop it inside a city bin', '#fbbf24');
      return;
    }

    if (data.destinationId === destination.config.id) this.handleCorrectDelivery(parcel, destination);
    else this.handleWrongDelivery(parcel, destination, data);
  }

  private handleCorrectDelivery(parcel: Phaser.GameObjects.Container, destination: DestinationZone): void {
    const data = parcel.getData('parcel') as ParcelData;
    data.sorted = true;
    parcel.setData('parcel', data).disableInteractive();
    this.beltParcels = this.beltParcels.filter((entry) => entry.container !== parcel);
    this.combo = Math.min(5, this.combo + 1);
    this.score += this.levelConfig.scorePerCorrect * this.combo;
    this.sortedCount += 1;
    this.dismissTutorial();
    this.comboText.setText(`x${this.combo}`);
    showFloatingText(this, destination.homeX, LAYOUT.binY - 95, `+${this.levelConfig.scorePerCorrect * this.combo}`, '#7dff79');
    this.flashStatus('Perfect sort!', '#79ff8b');
    this.tweens.add({ targets: destination.container, scaleX: 1.06, scaleY: 1.06, duration: 130, yoyo: true });
    this.tweens.add({ targets: parcel, x: destination.homeX, y: LAYOUT.binY - 30, scale: 0.35, alpha: 0, duration: 300, onComplete: () => parcel.destroy() });
    this.emitStats();
    if (this.sortedCount >= this.levelConfig.parcelsToSort) this.endLevel(true, 'Shift complete!');
  }

  private handleWrongDelivery(parcel: Phaser.GameObjects.Container, destination: DestinationZone, data: ParcelData): void {
    this.mistakeCount += 1;
    this.combo = 1;
    this.comboText.setText('x1');
    this.score = Math.max(0, this.score - this.levelConfig.penaltyPerWrong);
    showFloatingText(this, destination.homeX, LAYOUT.binY - 95, `-${this.levelConfig.penaltyPerWrong}`, '#ff6b6b');
    this.flashStatus('Wrong city!', '#ff7474');
    this.tweens.add({ targets: destination.container, angle: 4, duration: 55, yoyo: true, repeat: 3, onComplete: () => destination.container.setAngle(0) });
    this.returnParcelToBelt(parcel, data);
    this.emitStats();
    if (this.mistakeCount >= this.levelConfig.maxMistakes) this.endLevel(false, 'Too many mistakes!');
    else this.flashHint('Read the parcel code carefully', '#9b1c1c');
  }

  private returnParcelToBelt(parcel: Phaser.GameObjects.Container, data: ParcelData): void {
    data.onBelt = true;
    parcel.setData('parcel', data).setDepth(15);
    this.tweens.add({ targets: parcel, x: Phaser.Math.Clamp(data.returnX, LAYOUT.beltLeft, LAYOUT.beltRight - 35), y: LAYOUT.beltY - 8, duration: 240, ease: 'Back.easeOut' });
  }

  private handleMissedParcel(entry: BeltParcel, index: number): void {
    const data = entry.container.getData('parcel') as ParcelData;
    if (this.levelEnded || data.sorted || !data.onBelt) return;
    this.mistakeCount += 1;
    this.combo = 1;
    this.comboText.setText('x1');
    this.score = Math.max(0, this.score - this.levelConfig.penaltyPerWrong);
    this.beltParcels.splice(index, 1);
    entry.container.destroy();
    showFloatingText(this, LAYOUT.beltRight - 35, LAYOUT.beltY - 48, 'MISSED!', '#ff9d45');
    this.emitStats();
    if (this.mistakeCount >= this.levelConfig.maxMistakes) this.endLevel(false, 'Too many mistakes!');
    else if (this.spawnedCount >= this.levelConfig.parcelsToSort && this.beltParcels.length === 0) this.endLevel(false, 'Not enough parcels sorted!');
  }

  private flashHint(message: string, color: string): void {
    if (this.tutorialDismissed || !this.hintText.active) return;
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
    this.time.delayedCall(900, () => { if (!this.levelEnded) this.statusText.setText(''); });
  }

  private emitStats(): void {
    GameBridge.onStatsUpdate?.({ score: this.score, sorted: this.sortedCount, mistakes: this.mistakeCount, target: this.levelConfig.parcelsToSort, timeLeftSec: this.timeLeftSec });
  }

  private endLevel(won: boolean, message: string): void {
    if (this.levelEnded) return;
    this.levelEnded = true;
    this.spawnEvent?.remove(false);
    this.timerEvent?.remove(false);
    this.beltParcels.forEach(({ container }) => container.disableInteractive());
    this.flashStatus(message, won ? '#79ff8b' : '#ff7474');
    const stats: GameStats = { score: this.score, sorted: this.sortedCount, mistakes: this.mistakeCount, target: this.levelConfig.parcelsToSort, timeLeftSec: this.timeLeftSec };
    this.time.delayedCall(700, () => GameBridge.onLevelEnd?.(won, stats));
  }
}
