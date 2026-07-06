import Phaser from 'phaser';
import { DestinationConfig } from '../models/level-config';
import { GAME_HEIGHT, GAME_WIDTH, LAYOUT } from './game-layout';

const BIN_COLORS: Record<string, { dark: number; body: number; light: number }> = {
  lahore: { dark: 0x166b32, body: 0x239542, light: 0x62d266 },
  karachi: { dark: 0x074d96, body: 0x0874c9, light: 0x55a9f2 },
  islamabad: { dark: 0x642190, body: 0x9234bd, light: 0xd065ef },
};

export function createWarehouseBackground(scene: Phaser.Scene): Phaser.GameObjects.Image {
  const key = 'cargo-warehouse-bg';
  if (!scene.textures.exists(key)) {
    const g = scene.make.graphics({ x: 0, y: 0 });
    g.fillGradientStyle(0x071426, 0x071426, 0x0a2448, 0x0a2448, 1);
    g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    g.fillStyle(0xfbbf24, 0.06);
    g.fillCircle(GAME_WIDTH / 2, 80, 120);
    g.generateTexture(key, GAME_WIDTH, GAME_HEIGHT);
    g.destroy();
  }

  return scene.add
    .image(GAME_WIDTH / 2, GAME_HEIGHT / 2, key)
    .setDisplaySize(GAME_WIDTH, GAME_HEIGHT)
    .setDepth(0);
}

export function drawConveyorBelt(
  scene: Phaser.Scene
): { container: Phaser.GameObjects.Container; stripes: Phaser.GameObjects.Rectangle[] } {
  const { beltY, beltLeft, beltWidth } = LAYOUT;
  const container = scene.add.container(beltLeft + beltWidth / 2, beltY).setDepth(8);
  const shadow = scene.add.ellipse(0, 38, beltWidth + 20, 25, 0x000000, 0.45);
  const frame = scene.add.rectangle(0, 7, beltWidth + 18, 76, 0x172235);
  frame.setStrokeStyle(3, 0x70849a);
  const belt = scene.add.rectangle(0, 0, beltWidth + 6, 54, 0x202a35);
  const inner = scene.add.rectangle(0, 0, beltWidth - 2, 42, 0x333b43);
  const topRail = scene.add.rectangle(0, -29, beltWidth + 14, 8, 0x93a3b1);
  const bottomRail = scene.add.rectangle(0, 29, beltWidth + 14, 9, 0x586878);
  const hazard = scene.add.rectangle(0, 42, beltWidth - 48, 13, 0xd99c12);
  hazard.setStrokeStyle(2, 0x332a18);

  const stripes: Phaser.GameObjects.Rectangle[] = [];
  for (let i = -beltWidth / 2 + 8; i < beltWidth / 2; i += 31) {
    const stripe = scene.add.rectangle(i, 42, 15, 11, 0x202832).setAngle(-25);
    stripes.push(stripe);
  }

  const warning = scene.add
    .text(beltWidth / 2 - 19, 42, '!', {
      fontFamily: 'Arial Black, sans-serif', fontSize: '13px', color: '#111827',
      backgroundColor: '#fbbf24', padding: { x: 5, y: 1 },
    })
    .setOrigin(0.5);

  container.add([shadow, frame, belt, inner, topRail, bottomRail, hazard, ...stripes, warning]);
  return { container, stripes };
}

export function createParcelBox(
  scene: Phaser.Scene,
  destination: DestinationConfig
): Phaser.GameObjects.Container {
  const container = scene.add.container(0, 0);
  const shadow = scene.add.ellipse(0, 30, 62, 15, 0x000000, 0.42);
  const box = scene.add.rectangle(0, 0, 60, 57, 0xc98742);
  box.setStrokeStyle(2, 0x75421d);
  const top = scene.add.polygon(0, -30, [-30, 0, -20, -9, 26, -9, 30, 0], 0xe2a663);
  top.setStrokeStyle(1, 0x8a5528);
  const tape = scene.add.rectangle(0, -2, 9, 54, 0xe7b878, 0.95);
  const label = scene.add.rectangle(0, 3, 45, 28, 0xf5f1e8);
  label.setStrokeStyle(1, 0x9a8e7d);
  const code = scene.add
    .text(0, -6, destination.code, {
      fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '18px', color: '#151515',
    })
    .setOrigin(0.5);
  const city = scene.add
    .text(0, 10, destination.label, {
      fontFamily: 'Arial, sans-serif', fontSize: '7px', color: '#151515',
    })
    .setOrigin(0.5);
  const marks = scene.add
    .text(-22, 22, '↑↑', { fontFamily: 'Arial Black', fontSize: '9px', color: '#25170e' })
    .setOrigin(0.5);
  container.add([shadow, box, top, tape, label, code, city, marks]);
  container.setSize(66, 64);
  return container;
}

export function createDestinationCrate(
  scene: Phaser.Scene,
  destination: DestinationConfig,
  binWidth: number
): Phaser.GameObjects.Container {
  const colors = BIN_COLORS[destination.id] ?? { dark: destination.color, body: destination.color, light: 0xffffff };
  const container = scene.add.container(0, 0);
  const shadow = scene.add.ellipse(0, 77, binWidth + 14, 22, 0x000000, 0.5);
  const plinth = scene.add.rectangle(0, 67, binWidth + 8, 20, 0x334155);
  plinth.setStrokeStyle(2, 0x7b8da4);
  const body = scene.add.rectangle(0, 15, binWidth, 105, colors.body);
  body.setStrokeStyle(3, colors.light, 0.82);
  const bodyShade = scene.add.rectangle(0, 46, binWidth - 10, 38, colors.dark, 0.45);
  const rim = scene.add.rectangle(0, -40, binWidth + 8, 23, colors.light);
  rim.setStrokeStyle(3, colors.dark);
  const opening = scene.add.ellipse(0, -39, binWidth - 10, 18, colors.dark);
  const shine = scene.add.rectangle(-binWidth / 2 + 8, 8, 6, 83, 0xffffff, 0.15);
  const landmark = scene.add
    .text(0, 14, destination.id === 'lahore' ? '♜' : destination.id === 'karachi' ? '◒' : '♜♜', {
      fontFamily: 'Arial Black', fontSize: '25px', color: '#ffffff',
    })
    .setOrigin(0.5);
  const label = scene.add
    .text(0, 38, `${destination.code} · ${destination.label.toUpperCase()}`, {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: destination.label.length > 8 ? '9px' : '11px',
      color: '#ffffff', stroke: colors.dark === 0x074d96 ? '#06386c' : '#3b174b', strokeThickness: 2,
    })
    .setOrigin(0.5);
  container.add([shadow, plinth, body, bodyShade, rim, opening, shine, landmark, label]);
  return container;
}

export function showFloatingText(scene: Phaser.Scene, x: number, y: number, message: string, color: string): void {
  const text = scene.add.text(x, y, message, {
    fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '20px', color,
    stroke: '#071326', strokeThickness: 4,
  }).setOrigin(0.5).setDepth(100);
  scene.tweens.add({ targets: text, y: y - 42, alpha: 0, scale: 1.25, duration: 750, onComplete: () => text.destroy() });
}
