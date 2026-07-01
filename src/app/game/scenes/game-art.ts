import Phaser from 'phaser';
import { DestinationConfig } from '../models/level-config';
import { GAME_HEIGHT, GAME_WIDTH, LAYOUT } from './game-layout';

export function createWarehouseBackground(scene: Phaser.Scene): Phaser.GameObjects.Image {
  const key = 'warehouse-bg';
  if (!scene.textures.exists(key)) {
    const g = scene.make.graphics({ x: 0, y: 0 });

    // Back wall gradient (dark warehouse interior)
    g.fillGradientStyle(0x1a1410, 0x1a1410, 0x2d2419, 0x2d2419, 1);
    g.fillRect(0, 0, GAME_WIDTH, LAYOUT.floorTop);

    // High windows with light beams
    for (let i = 0; i < 3; i++) {
      const wx = 55 + i * 130;
      g.fillStyle(0x87ceeb, 0.35);
      g.fillRoundedRect(wx, 36, 72, 52, 4);
      g.lineStyle(3, 0x57534e, 0.8);
      g.strokeRoundedRect(wx, 36, 72, 52, 4);
      g.lineStyle(+2, 0x44403c, 0.6);
      g.lineBetween(wx + 36, 36, wx + 36, 88);
      g.lineBetween(wx, 62, wx + 72, 62);

      // Light cone on floor
      g.fillStyle(0xfef3c7, 0.06 + i * 0.01);
      g.fillTriangle(wx + 36, 88, wx - 10, LAYOUT.floorTop, wx + 82, LAYOUT.floorTop);
    }

    // Ceiling beams
    g.fillStyle(0x292524, 1);
    for (let i = 0; i < 4; i++) {
      g.fillRect(0, 18 + i * 52, GAME_WIDTH, 10);
    }

    // Side shelving (left)
    g.fillStyle(0x3f3f46, 1);
    g.fillRect(0, 110, 48, 200);
    for (let row = 0; row < 5; row++) {
      g.fillStyle(0x52525b, 1);
      g.fillRect(4, 120 + row * 38, 40, 6);
      g.fillStyle(0x78350f, 0.7);
      g.fillRect(8, 128 + row * 38, 18, 14);
      g.fillRect(28, 128 + row * 38, 14, 14);
    }

    // Side shelving (right)
    g.fillStyle(0x3f3f46, 1);
    g.fillRect(GAME_WIDTH - 48, 110, 48, 200);
    for (let row = 0; row < 5; row++) {
      g.fillStyle(0x52525b, 1);
      g.fillRect(GAME_WIDTH - 44, 120 + row * 38, 40, 6);
      g.fillStyle(0x78350f, 0.7);
      g.fillRect(GAME_WIDTH - 42, 128 + row * 38, 18, 14);
      g.fillRect(GAME_WIDTH - 26, 128 + row * 38, 14, 14);
    }

    // Floor — perspective concrete
    g.fillGradientStyle(0x57534e, 0x57534e, 0x44403c, 0x292524, 1);
    g.fillRect(0, LAYOUT.floorTop, GAME_WIDTH, GAME_HEIGHT - LAYOUT.floorTop);

    // Floor tile lines (perspective)
    g.lineStyle(1, 0x3f3f46, 0.45);
    for (let y = LAYOUT.floorTop + 20; y < GAME_HEIGHT; y += 32) {
      g.lineBetween(0, y, GAME_WIDTH, y);
    }
    for (let x = 0; x <= GAME_WIDTH; x += 48) {
      g.lineBetween(x, LAYOUT.floorTop, x + (x - GAME_WIDTH / 2) * 0.3, GAME_HEIGHT);
    }

    // Sorting platform strip
    g.fillStyle(0x3f3f46, 0.5);
    g.fillRect(20, LAYOUT.floorTop - 4, GAME_WIDTH - 40, 8);

    // Ambient warm lamp glow center-top
    g.fillStyle(0xfbbf24, 0.08);
    g.fillCircle(GAME_WIDTH / 2, 60, 140);

    g.generateTexture(key, GAME_WIDTH, GAME_HEIGHT);
    g.destroy();
  }

  return scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, key).setDepth(0);
}

export function drawConveyorBelt(
  scene: Phaser.Scene
): { container: Phaser.GameObjects.Container; stripes: Phaser.GameObjects.Rectangle[] } {
  const { beltY, beltLeft, beltWidth } = LAYOUT;
  const container = scene.add.container(beltLeft + beltWidth / 2, beltY).setDepth(8);

  const shadow = scene.add.ellipse(0, 22, beltWidth, 16, 0x000000, 0.25);
  const frame = scene.add.rectangle(0, 0, beltWidth + 12, 40, 0x1c1917);
  frame.setStrokeStyle(3, 0x78716c);
  const belt = scene.add.rectangle(0, 0, beltWidth, 28, 0x44403c);
  const inner = scene.add.rectangle(0, 0, beltWidth - 8, 20, 0x57534e);
  const railTop = scene.add.rectangle(0, -16, beltWidth, 5, 0xa8a29e);
  const railBottom = scene.add.rectangle(0, 16, beltWidth, 5, 0xa8a29e);

  const stripes: Phaser.GameObjects.Rectangle[] = [];
  for (let i = -beltWidth / 2 + 8; i < beltWidth / 2; i += 28) {
    const stripe = scene.add.rectangle(i, 0, 14, 4, 0x78716c);
    stripes.push(stripe);
    container.add(stripe);
  }

  const label = scene.add
    .text(-beltWidth / 2 + 6, -34, 'INCOMING BELT', {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: '11px',
      color: '#fde68a',
    })
    .setOrigin(0, 0.5);

  container.add([shadow, frame, belt, inner, railTop, railBottom, label]);
  return { container, stripes };
}

export function createParcelBox(
  scene: Phaser.Scene,
  destination: DestinationConfig
): Phaser.GameObjects.Container {
  const container = scene.add.container(0, 0);

  const shadow = scene.add.ellipse(0, 22, 58, 14, 0x000000, 0.3);
  const box = scene.add.rectangle(0, 0, 56, 40, 0xd97706);
  box.setStrokeStyle(2, 0x92400e);

  const tapeH = scene.add.rectangle(0, 0, 56, 8, 0xfbbf24, 0.85);
  const tapeV = scene.add.rectangle(0, 0, 8, 40, 0xfbbf24, 0.85);

  const tagBg = scene.add.rectangle(0, -18, 52, 20, destination.color);
  tagBg.setStrokeStyle(2, 0xffffff, 0.9);

  const tag = scene.add
    .text(0, -18, destination.label.toUpperCase(), {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: '9px',
      color: '#ffffff',
    })
    .setOrigin(0.5);

  container.add([shadow, box, tapeH, tapeV, tagBg, tag]);
  container.setSize(56, 44);
  return container;
}

export function createDestinationCrate(
  scene: Phaser.Scene,
  destination: DestinationConfig,
  binWidth: number
): Phaser.GameObjects.Container {
  const container = scene.add.container(0, 0);

  const shadow = scene.add.ellipse(0, 52, binWidth - 8, 16, 0x000000, 0.35);
  const base = scene.add.rectangle(0, 20, binWidth, 70, 0x78350f);
  base.setStrokeStyle(3, 0x451a03);

  for (let i = -binWidth / 2 + 12; i < binWidth / 2; i += 18) {
    const plank = scene.add.rectangle(i, 20, 4, 66, 0x92400e, 0.5);
    container.add(plank);
  }

  const banner = scene.add.rectangle(0, -8, binWidth - 10, 28, destination.color);
  banner.setStrokeStyle(2, 0xffffff, 0.8);

  const label = scene.add
    .text(0, -8, destination.label, {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: '12px',
      color: '#ffffff',
    })
    .setOrigin(0.5);

  const hint = scene.add
    .text(0, 48, 'TAP TO DELIVER', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '9px',
      color: '#fde68a',
    })
    .setOrigin(0.5);

  container.add([shadow, base, banner, label, hint]);
  return container;
}

export function showFloatingText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  message: string,
  color: string
): void {
  const text = scene.add
    .text(x, y, message, {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: '18px',
      color,
      stroke: '#0f172a',
      strokeThickness: 3,
    })
    .setOrigin(0.5)
    .setDepth(100);

  scene.tweens.add({
    targets: text,
    y: y - 40,
    alpha: 0,
    duration: 700,
    onComplete: () => text.destroy(),
  });
}
