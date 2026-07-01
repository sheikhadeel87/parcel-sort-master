import Phaser from 'phaser';
import { LAYOUT } from './game-layout';
import { DEFAULT_OUTFIT, WorkerOutfit } from './worker-outfit';

interface OutfitLayers {
  shirt: Phaser.GameObjects.Rectangle;
  vest: Phaser.GameObjects.Rectangle;
  cap: Phaser.GameObjects.Rectangle;
  capBrim: Phaser.GameObjects.Rectangle;
  badge: Phaser.GameObjects.Rectangle;
  badgeText: Phaser.GameObjects.Text;
  head: Phaser.GameObjects.Arc;
  hair: Phaser.GameObjects.Rectangle;
}

export class WorkerCharacter {
  readonly container: Phaser.GameObjects.Container;
  private scene: Phaser.Scene;
  private baseX = 0;
  private baseY = 0;
  private torso: Phaser.GameObjects.Container;
  private legs: Phaser.GameObjects.Rectangle[] = [];
  private shoes: Phaser.GameObjects.Rectangle[] = [];
  private armLeft: Phaser.GameObjects.Rectangle;
  private armRight: Phaser.GameObjects.Rectangle;
  private handLeft: Phaser.GameObjects.Arc;
  private handRight: Phaser.GameObjects.Arc;
  private layers: OutfitLayers;
  private carriedParcel?: Phaser.GameObjects.Container;
  private walkTween?: Phaser.Tweens.Tween;
  private legTween?: Phaser.Tweens.Tween;
  private animTween?: Phaser.Tweens.Tween;

  private static readonly WALK_PX_PER_SEC = 130;

  constructor(scene: Phaser.Scene, x: number, y: number, outfit: WorkerOutfit = DEFAULT_OUTFIT) {
    this.scene = scene;
    this.baseX = x;
    this.baseY = y;
    this.container = scene.add.container(x, y).setDepth(30);

    const shadow = scene.add.ellipse(0, 38, 50, 14, 0x000000, 0.35);

    const legL = scene.add.rectangle(-9, 28, 11, 24, outfit.pantsColor);
    const legR = scene.add.rectangle(9, 28, 11, 24, outfit.pantsColor);
    legL.setStrokeStyle(1, 0x1f2937, 0.5);
    legR.setStrokeStyle(1, 0x1f2937, 0.5);
    this.legs = [legL, legR];

    const shoeL = scene.add.rectangle(-9, 42, 16, 9, outfit.shoeColor);
    const shoeR = scene.add.rectangle(9, 42, 16, 9, outfit.shoeColor);
    this.shoes = [shoeL, shoeR];

    this.torso = scene.add.container(0, 0);
    this.layers = this.createOutfitLayers(outfit);

    this.armLeft = scene.add.rectangle(-22, 8, 11, 26, outfit.shirtColor);
    this.armRight = scene.add.rectangle(22, 8, 11, 26, outfit.shirtColor);
    this.handLeft = scene.add.circle(-22, 22, 5, outfit.skinColor);
    this.handRight = scene.add.circle(22, 22, 5, outfit.skinColor);

    const eyeL = scene.add.circle(-6, -21, 2.5, 0x1e293b);
    const eyeR = scene.add.circle(6, -21, 2.5, 0x1e293b);
    const mouth = scene.add.rectangle(0, -14, 8, 3, 0xc4846c, 0.6);

    this.torso.add([
      this.layers.shirt,
      this.layers.vest,
      this.armLeft,
      this.armRight,
      this.handLeft,
      this.handRight,
      this.layers.head,
      this.layers.hair,
      eyeL,
      eyeR,
      mouth,
      this.layers.cap,
      this.layers.capBrim,
      this.layers.badge,
      this.layers.badgeText,
    ]);

    this.container.add([shadow, legL, legR, shoeL, shoeR, this.torso]);
    this.container.setSize(52, 80);
  }

  applyOutfit(outfit: WorkerOutfit): void {
    this.layers.shirt.setFillStyle(outfit.shirtColor);
    this.layers.vest.setFillStyle(outfit.vestColor, 0.92);
    this.layers.vest.setStrokeStyle(2, outfit.capBrimColor);
    this.layers.cap.setFillStyle(outfit.capColor);
    this.layers.capBrim.setFillStyle(outfit.capBrimColor);
    this.layers.head.setFillStyle(outfit.skinColor);
    this.layers.hair.setFillStyle(outfit.hairColor);
    this.layers.badge.setFillStyle(outfit.badgeColor);
    this.layers.badgeText.setText(outfit.badgeText);
    this.armLeft.setFillStyle(outfit.shirtColor);
    this.armRight.setFillStyle(outfit.shirtColor);
    this.handLeft.setFillStyle(outfit.skinColor);
    this.handRight.setFillStyle(outfit.skinColor);
    this.legs[0].setFillStyle(outfit.pantsColor);
    this.legs[1].setFillStyle(outfit.pantsColor);
    this.shoes[0].setFillStyle(outfit.shoeColor);
    this.shoes[1].setFillStyle(outfit.shoeColor);
  }

  isCarrying(): boolean {
    return !!this.carriedParcel;
  }

  async pickFromBelt(
    parcel: Phaser.GameObjects.Container,
    parcelX: number,
    beltY: number
  ): Promise<void> {
    const standX = Phaser.Math.Clamp(parcelX, LAYOUT.beltLeft + 36, LAYOUT.beltRight - 36);
    await this.walkTo(standX, LAYOUT.beltApproachY);
    await this.bendDown();
    await this.grabParcel(parcel, standX, beltY);
    this.holdParcel(parcel);
    await this.standUp();
    await this.walkTo(standX, LAYOUT.workerY);
  }

  async dropAtCrate(crateX: number, crateY: number): Promise<Phaser.GameObjects.Container | undefined> {
    await this.walkTo(crateX, LAYOUT.workerY);
    await this.bendDown();

    const parcel = this.releaseParcel();
    if (!parcel) {
      await this.standUp();
      return undefined;
    }

    this.scene.add.existing(parcel);
    parcel.setDepth(25);

    await new Promise<void>((resolve) => {
      this.scene.tweens.add({
        targets: parcel,
        x: crateX,
        y: crateY - 28,
        scaleX: 0.92,
        scaleY: 0.92,
        duration: 320,
        ease: 'Quad.easeOut',
        onComplete: () => resolve(),
      });
    });

    await this.standUp();
    return parcel;
  }

  bounce(): void {
    this.stopAnim();
    this.animTween = this.scene.tweens.add({
      targets: this.container,
      y: this.baseY - 5,
      duration: 110,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => this.snapPosition(),
    });
  }

  shake(): void {
    this.stopAnim();
    const sx = this.baseX;
    this.animTween = this.scene.tweens.add({
      targets: this.container,
      x: sx + 5,
      duration: 45,
      yoyo: true,
      repeat: 3,
      onComplete: () => this.snapPosition(),
    });
  }

  private createOutfitLayers(outfit: WorkerOutfit): OutfitLayers {
    const shirt = this.scene.add.rectangle(0, 6, 36, 34, outfit.shirtColor);
    shirt.setStrokeStyle(1, 0x1e40af, 0.4);

    const vest = this.scene.add.rectangle(0, 6, 38, 36, outfit.vestColor, 0.92);
    vest.setStrokeStyle(2, outfit.capBrimColor);

    const head = this.scene.add.circle(0, -20, 15, outfit.skinColor);
    head.setStrokeStyle(2, 0xd4a574, 0.8);

    const hair = this.scene.add.rectangle(0, -28, 24, 10, outfit.hairColor);
    const cap = this.scene.add.rectangle(0, -30, 30, 11, outfit.capColor);
    const capBrim = this.scene.add.rectangle(5, -26, 20, 5, outfit.capBrimColor);

    const badge = this.scene.add.rectangle(12, 0, 12, 12, outfit.badgeColor);
    badge.setStrokeStyle(1, outfit.capBrimColor);
    const badgeText = this.scene.add
      .text(12, 0, outfit.badgeText, {
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '7px',
        color: '#b45309',
      })
      .setOrigin(0.5);

    return { shirt, vest, cap, capBrim, badge, badgeText, head, hair };
  }

  private holdParcel(parcel: Phaser.GameObjects.Container): void {
    this.carriedParcel = parcel;
    parcel.setPosition(24, -18);
    parcel.setScale(0.82);
    this.torso.add(parcel);
    this.setCarryPose(true);
  }

  private releaseParcel(): Phaser.GameObjects.Container | undefined {
    const parcel = this.carriedParcel;
    if (parcel) {
      this.torso.remove(parcel);
      this.carriedParcel = undefined;
    }
    this.setCarryPose(false);
    return parcel;
  }

  private setCarryPose(carrying: boolean): void {
    if (carrying) {
      this.armRight.setAngle(-40);
      this.armLeft.setAngle(30);
      this.handRight.setPosition(26, 4);
      this.handLeft.setPosition(-14, 10);
    } else {
      this.armRight.setAngle(0);
      this.armLeft.setAngle(0);
      this.handRight.setPosition(22, 22);
      this.handLeft.setPosition(-22, 22);
    }
  }

  private walkTo(x: number, y: number): Promise<void> {
    return new Promise((resolve) => {
      this.stopAnim();
      this.walkTween?.stop();

      const dist = Phaser.Math.Distance.Between(this.container.x, this.container.y, x, y);
      const duration = Math.max(220, (dist / WorkerCharacter.WALK_PX_PER_SEC) * 1000);
      const facing = x >= this.container.x ? 1 : -1;
      this.container.setScale(facing, 1);
      this.startLegAnim();

      this.walkTween = this.scene.tweens.add({
        targets: this.container,
        x,
        y,
        duration,
        ease: 'Linear',
        onComplete: () => {
          this.stopLegAnim();
          this.baseX = x;
          this.baseY = y;
          this.snapPosition();
          resolve();
        },
      });
    });
  }

  private grabParcel(
    parcel: Phaser.GameObjects.Container,
    fromX: number,
    fromY: number
  ): Promise<void> {
    parcel.setPosition(fromX, fromY);
    parcel.setDepth(28);

    const facing = this.container.scaleX;
    const handX = this.container.x + 24 * facing;
    const handY = this.container.y - 20;

    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: parcel,
        x: handX,
        y: handY,
        scaleX: 0.82,
        scaleY: 0.82,
        duration: 300,
        ease: 'Quad.easeOut',
        onComplete: () => resolve(),
      });
    });
  }

  private bendDown(): Promise<void> {
    return new Promise((resolve) => {
      this.stopAnim();
      this.animTween = this.scene.tweens.add({
        targets: this.torso,
        y: 10,
        angle: 18,
        duration: 220,
        ease: 'Quad.easeOut',
        onComplete: () => resolve(),
      });
    });
  }

  private standUp(): Promise<void> {
    return new Promise((resolve) => {
      this.stopAnim();
      this.animTween = this.scene.tweens.add({
        targets: this.torso,
        y: 0,
        angle: 0,
        duration: 220,
        ease: 'Quad.easeIn',
        onComplete: () => resolve(),
      });
    });
  }

  private startLegAnim(): void {
    this.legTween?.stop();
    this.legTween = this.scene.tweens.add({
      targets: this.legs,
      y: 32,
      duration: 110,
      yoyo: true,
      repeat: -1,
    });
  }

  private stopLegAnim(): void {
    this.legTween?.stop();
    this.legs.forEach((leg) => leg.setY(28));
  }

  private stopAnim(): void {
    this.animTween?.stop();
  }

  private snapPosition(): void {
    this.container.x = this.baseX;
    this.container.y = this.baseY;
  }
}
