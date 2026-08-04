import Phaser from 'phaser';

type SupervisorEvent = 'slow' | 'mistake' | 'missed' | 'good' | 'combo' | 'win' | 'fail' | 'start';

const LINES: Record<SupervisorEvent, string[]> = {
  start: ['Move it, rookie!', 'Shift started. Read every label!', 'The belt waits for no one.'],
  slow: ['Too slow, helper!', 'That belt is faster than you!', 'Wake up, shift started!', 'Parcel is not going to sort itself!'],
  mistake: ['Wrong city!', 'That was Karachi, not Lahore!', 'Read the label first!', 'Careful, rookie!'],
  missed: ['Missed parcel!', 'The belt won that one!', 'Too late — parcel gone!', 'Pick it up before the red zone!'],
  good: ['Good sorting!', 'Now you\'re learning!', 'Fast hands!', 'That\'s how cargo moves!'],
  combo: ['Nice combo!', 'Supervisor is watching!', 'Keep that streak alive!'],
  win: ['Not bad for your first day.', 'You survived the shift.', 'Salary earned — come back tomorrow.'],
  fail: ['The belt won today, rookie.', 'Read labels, not dreams.', 'Shift failed. Try again now.'],
};

/** Left floor beside the cart — out of city bins and drag targets. */
export const SUPERVISOR_X = 48;
export const SUPERVISOR_Y = 400;

/** Stylized 2D supervisor (matches briefcase art — no photo sprite). */
function buildSupervisorFigure(scene: Phaser.Scene): Phaser.GameObjects.Container {
  const fig = scene.add.container(0, 0);

  const shadow = scene.add.ellipse(2, 52, 58, 14, 0x000000, 0.4);

  const legs = scene.add.rectangle(-8, 38, 14, 28, 0x1e293b);
  const legsR = scene.add.rectangle(8, 38, 14, 28, 0x1e293b);
  const shoesL = scene.add.ellipse(-8, 52, 16, 8, 0x0f172a);
  const shoesR = scene.add.ellipse(8, 52, 16, 8, 0x0f172a);

  const torso = scene.add.rectangle(0, 18, 38, 34, 0x1e3a5f);
  const vest = scene.add.rectangle(0, 18, 40, 36, 0xf97316);
  vest.setStrokeStyle(2, 0xfb923c);
  const vestStripe = scene.add.rectangle(0, 18, 6, 36, 0xfbbf24, 0.85);
  const collar = scene.add.triangle(0, 2, -10, 8, 10, 8, 0, -2, 0xf8fafc);

  const head = scene.add.circle(0, -14, 16, 0xd4a574);
  head.setStrokeStyle(2, 0xb8956a);
  const hair = scene.add.ellipse(0, -22, 30, 14, 0x1c1917);
  const cap = scene.add.rectangle(0, -26, 34, 10, 0xfbbf24);
  cap.setStrokeStyle(2, 0xd97706);
  const capBrim = scene.add.rectangle(0, -21, 38, 4, 0xf59e0b);

  const browL = scene.add.rectangle(-6, -16, 8, 3, 0x44403c, 0.7).setAngle(-8);
  const browR = scene.add.rectangle(6, -16, 8, 3, 0x44403c, 0.7).setAngle(8);
  const eyeL = scene.add.circle(-6, -12, 2.5, 0x1c1917);
  const eyeR = scene.add.circle(6, -12, 2.5, 0x1c1917);
  const mustache = scene.add.ellipse(0, -6, 14, 5, 0x292524);

  const armL = scene.add.rectangle(-22, 20, 10, 26, 0xd4a574).setAngle(12);
  const armR = scene.add.rectangle(22, 16, 10, 28, 0xd4a574).setAngle(-18);
  const clipboard = scene.add.rectangle(28, 8, 22, 30, 0xe2e8f0);
  clipboard.setStrokeStyle(2, 0x64748b);
  const clip = scene.add.rectangle(28, -4, 12, 6, 0x475569);
  const paperLine1 = scene.add.rectangle(28, 10, 14, 2, 0x94a3b8);
  const paperLine2 = scene.add.rectangle(28, 16, 14, 2, 0x94a3b8);

  const badge = scene.add
    .text(0, 28, 'KHAN', {
      fontFamily: 'Arial Black, sans-serif',
      fontSize: '7px',
      color: '#fef3c7',
      backgroundColor: '#b45309',
      padding: { x: 4, y: 1 },
    })
    .setOrigin(0.5);

  fig.add([
    shadow,
    legs,
    legsR,
    shoesL,
    shoesR,
    torso,
    vest,
    vestStripe,
    collar,
    armL,
    armR,
    head,
    hair,
    cap,
    capBrim,
    browL,
    browR,
    eyeL,
    eyeR,
    mustache,
    clipboard,
    clip,
    paperLine1,
    paperLine2,
    badge,
  ]);

  return fig;
}

export class SupervisorKhan {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private bubbleText: Phaser.GameObjects.Text;
  private bubbleBg: Phaser.GameObjects.Graphics;
  private lastSpeakAt = 0;
  private hideTimer?: Phaser.Time.TimerEvent;

  constructor(scene: Phaser.Scene, x = SUPERVISOR_X, y = SUPERVISOR_Y) {
    this.scene = scene;
    this.container = scene.add.container(x, y).setDepth(35);

    const figure = buildSupervisorFigure(scene);
    this.bubbleBg = scene.add.graphics();
    this.bubbleText = scene.add
      .text(88, -72, '', {
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '9px',
        color: '#ffffff',
        align: 'center',
        wordWrap: { width: 120 },
      })
      .setOrigin(0.5)
      .setAlpha(0);

    this.container.add([figure, this.bubbleBg, this.bubbleText]);
    this.drawBubbleBg('');
  }

  speak(event: SupervisorEvent, force = false): void {
    const now = this.scene.time.now;
    if (!force && now - this.lastSpeakAt < 2800) {
      return;
    }

    const pool = LINES[event];
    const line = Phaser.Utils.Array.GetRandom(pool);
    this.lastSpeakAt = now;
    this.hideTimer?.remove(false);

    this.bubbleText.setText(line).setAlpha(1);
    this.drawBubbleBg(line);
    this.scene.tweens.add({
      targets: this.container,
      scaleX: 1.04,
      scaleY: 1.04,
      duration: 100,
      yoyo: true,
    });

    this.hideTimer = this.scene.time.delayedCall(3200, () => {
      this.scene.tweens.add({
        targets: this.bubbleText,
        alpha: 0,
        duration: 300,
        onComplete: () => this.drawBubbleBg(''),
      });
    });
  }

  say(line: string, force = true): void {
    const now = this.scene.time.now;
    if (!force && now - this.lastSpeakAt < 2800) {
      return;
    }

    this.lastSpeakAt = now;
    this.hideTimer?.remove(false);
    this.bubbleText.setText(line).setAlpha(1);
    this.drawBubbleBg(line);
    this.scene.tweens.add({
      targets: this.container,
      scaleX: 1.04,
      scaleY: 1.04,
      duration: 100,
      yoyo: true,
    });

    this.hideTimer = this.scene.time.delayedCall(3800, () => {
      this.scene.tweens.add({
        targets: this.bubbleText,
        alpha: 0,
        duration: 300,
        onComplete: () => this.drawBubbleBg(''),
      });
    });
  }

  private drawBubbleBg(text: string): void {
    this.bubbleBg.clear();
    if (!text) return;

    const w = 132;
    const h = 40;
    const x = 88 - w / 2;
    const y = -72 - h / 2;
    this.bubbleBg.fillStyle(0x0a2448, 0.96);
    this.bubbleBg.fillRoundedRect(x, y, w, h, 10);
    this.bubbleBg.fillTriangle(x + 6, y + h, x + 18, y + h, x + 6, y + h + 8);
    this.bubbleBg.lineStyle(2, 0xf1ba3b, 1);
    this.bubbleBg.strokeRoundedRect(x, y, w, h, 10);
  }
}
