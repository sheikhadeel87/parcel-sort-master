import Phaser from 'phaser';
import { DestinationConfig } from '../models/level-config';
import { GAME_HEIGHT, GAME_WIDTH, LAYOUT } from './game-layout';

export const PARCEL_HIT = { width: 88, height: 76 };

export interface ParcelDragHandlers {
  onDragStart: (parcel: Phaser.GameObjects.Container) => void;
  onDragEnd: (parcel: Phaser.GameObjects.Container) => void;
}

const BIN_COLORS: Record<string, { dark: number; body: number; light: number }> = {
  lahore: { dark: 0x1e3a8a, body: 0x2563eb, light: 0x60a5fa },
  karachi: { dark: 0x991b1b, body: 0xdc2626, light: 0xf87171 },
  islamabad: { dark: 0x166534, body: 0x16a34a, light: 0x4ade80 },
  multan: { dark: 0x92400e, body: 0xf59e0b, light: 0xfbbf24 },
};

interface BriefcasePalette {
  body: number;
  panel: number;
  trim: number;
  label: number;
}

function briefcasePalette(destination: DestinationConfig): BriefcasePalette {
  const bin = BIN_COLORS[destination.id];
  if (bin) {
    return { body: bin.body, panel: bin.dark, trim: 0xb8c4d0, label: 0xf8fafc };
  }
  return {
    body: destination.color,
    panel: destination.color,
    trim: 0xb8c4d0,
    label: 0xf8fafc,
  };
}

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

/** Colored rolling briefcase / luggage with airport label. */
export function createParcelBox(
  scene: Phaser.Scene,
  destination: DestinationConfig
): Phaser.GameObjects.Container {
  const palette = briefcasePalette(destination);
  const container = scene.add.container(0, 0);

  const shadow = scene.add.ellipse(0, 30, 66, 14, 0x000000, 0.42);

  const shell = scene.add.rectangle(0, 6, 60, 44, palette.body);
  shell.setStrokeStyle(2, palette.panel);

  const leftBevel = scene.add.rectangle(-25, 6, 9, 40, palette.panel, 0.55);
  const rightBevel = scene.add.rectangle(25, 6, 9, 40, palette.panel, 0.55);
  const topLip = scene.add.rectangle(0, -14, 58, 7, palette.panel);
  topLip.setStrokeStyle(1, palette.trim);

  const handlePostL = scene.add.rectangle(-11, -22, 4, 11, 0x374151);
  const handlePostR = scene.add.rectangle(11, -22, 4, 11, 0x374151);
  const handleBar = scene.add.rectangle(0, -27, 30, 6, 0x4b5563);
  handleBar.setStrokeStyle(1, 0x9ca3af);

  const cornerTL = scene.add.rectangle(-24, -11, 9, 9, palette.trim, 0.85);
  const cornerTR = scene.add.rectangle(24, -11, 9, 9, palette.trim, 0.85);
  const cornerBL = scene.add.rectangle(-24, 22, 9, 9, palette.trim, 0.7);
  const cornerBR = scene.add.rectangle(24, 22, 9, 9, palette.trim, 0.7);

  const latchL = scene.add.rectangle(-11, 2, 11, 7, palette.trim);
  const latchR = scene.add.rectangle(11, 2, 11, 7, palette.trim);
  const latchBar = scene.add.rectangle(0, 2, 8, 7, 0xe2e8f0);

  const stripe = scene.add.rectangle(0, -3, 54, 3, palette.trim, 0.35);

  const label = scene.add.rectangle(0, 10, 44, 24, palette.label);
  label.setStrokeStyle(1, palette.panel);

  const code = scene.add
    .text(0, 3, destination.code, {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: '17px',
      color: '#0f172a',
    })
    .setOrigin(0.5);

  const city = scene.add
    .text(0, 17, destination.label, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '7px',
      color: '#334155',
    })
    .setOrigin(0.5);

  const wheelL = scene.add.circle(-17, 24, 5, 0x1f2937).setStrokeStyle(1, 0x9ca3af);
  const wheelR = scene.add.circle(17, 24, 5, 0x1f2937).setStrokeStyle(1, 0x9ca3af);
  const wheelHubL = scene.add.circle(-17, 24, 2, 0x6b7280);
  const wheelHubR = scene.add.circle(17, 24, 2, 0x6b7280);

  const tag = scene.add
    .text(22, -8, '✈', { fontFamily: 'Arial', fontSize: '9px', color: '#fef3c7' })
    .setOrigin(0.5);

  container.add([
    shadow,
    shell,
    leftBevel,
    rightBevel,
    topLip,
    handlePostL,
    handlePostR,
    handleBar,
    cornerTL,
    cornerTR,
    cornerBL,
    cornerBR,
    latchL,
    latchR,
    latchBar,
    stripe,
    label,
    code,
    city,
    wheelL,
    wheelR,
    wheelHubL,
    wheelHubR,
    tag,
  ]);

  container.setSize(PARCEL_HIT.width, PARCEL_HIT.height);
  return container;
}

export function setupParcelPointerInput(
  scene: Phaser.Scene,
  parcel: Phaser.GameObjects.Container,
  handlers: ParcelDragHandlers
): void {
  parcel.removeAllListeners();

  // Let Phaser build the hit area from the container size. The previous
  // custom rectangle was offset from the visible briefcase, so touches beside
  // the parcel could start a drag while touches on the parcel itself failed.
  parcel.setInteractive({ useHandCursor: true });

  if (parcel.input) {
    parcel.input.cursor = 'grab';
  }

  scene.input.setDraggable(parcel);

  parcel.on('pointerdown', (_pointer: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
    event.stopPropagation();
  });

  parcel.on('dragstart', (_pointer: Phaser.Input.Pointer, _dragX: number, _dragY: number) => {
    if (parcel.input) {
      parcel.input.cursor = 'grabbing';
    }
    parcel.setDepth(200).setScale(1.12);
    handlers.onDragStart(parcel);
  });

  parcel.on(
    'drag',
    (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      parcel.setPosition(
        Phaser.Math.Clamp(dragX, 34, GAME_WIDTH - 34),
        Phaser.Math.Clamp(dragY, 88, LAYOUT.binY + 95)
      );
    }
  );

  parcel.on('dragend', () => {
    if (parcel.input) {
      parcel.input.cursor = 'grab';
    }
    parcel.setScale(1).setAngle(0);
    handlers.onDragEnd(parcel);
  });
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
    .text(0, 14, destination.id === 'lahore' ? '♜' : destination.id === 'karachi' ? '◒' : '⬡', {
      fontFamily: 'Arial Black', fontSize: '25px', color: '#ffffff',
    })
    .setOrigin(0.5);
  const labelPlate = scene.add.rectangle(0, 45, binWidth - 12, 24, colors.dark, 0.58);
  labelPlate.setStrokeStyle(1, colors.light, 0.38);
  const label = scene.add
    .text(0, 45, `${destination.label.toUpperCase()}-${destination.code}`, {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: binWidth < 90 ? '8px' : '10px',
      color: '#ffffff',
      stroke: colors.dark === 0x1e3a8a ? '#1e3a8a' : '#3b174b',
      strokeThickness: 2,
      align: 'center',
    })
    .setOrigin(0.5);
  container.add([shadow, plinth, body, bodyShade, rim, opening, shine, landmark, labelPlate, label]);
  return container;
}

export function showFloatingText(scene: Phaser.Scene, x: number, y: number, message: string, color: string): void {
  const text = scene.add.text(x, y, message, {
    fontFamily: 'Arial Black, Arial, sans-serif', fontSize: '20px', color,
    stroke: '#071326', strokeThickness: 4,
  }).setOrigin(0.5).setDepth(100);
  scene.tweens.add({ targets: text, y: y - 42, alpha: 0, scale: 1.25, duration: 750, onComplete: () => text.destroy() });
}
