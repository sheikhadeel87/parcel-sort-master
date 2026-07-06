import Phaser from 'phaser';

type SupervisorEvent = 'slow' | 'mistake' | 'missed' | 'good' | 'combo' | 'win' | 'fail' | 'start';

const LINES: Record<SupervisorEvent, string[]> = {
  start: ['Move it, rookie!', 'Shift started. Read every label!', 'The belt waits for no one.'],
  slow: ['Too slow, helper!', 'That belt is faster than you!', 'Wake up, shift started!', 'Parcel is not going to sort itself!'],
  mistake: ['Wrong city!', 'That was Karachi, not Lahore!', 'Read the label first!', 'Careful, rookie!', 'One wrong parcel can delay a whole route!'],
  missed: ['Missed parcel!', 'The belt won that one!', 'Too late — parcel gone!', 'Pick it up before the red zone!'],
  good: ['Good sorting!', 'Now you\'re learning!', 'Fast hands!', 'That\'s how cargo moves!'],
  combo: ['Nice combo!', 'Supervisor is watching you!', 'Keep that streak alive!'],
  win: ['Not bad for your first day.', 'You survived the shift.', 'Come tomorrow. We need workers like you.', 'First day complete. Salary earned.'],
  fail: ['The belt won today, rookie.', 'Read labels, not dreams.', 'Shift failed. Try again tomorrow... I mean, now.'],
};

export class SupervisorKhan {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private bubbleText: Phaser.GameObjects.Text;
  private lastSpeakAt = 0;
  private hideTimer?: Phaser.Time.TimerEvent;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    this.container = scene.add.container(x, y).setDepth(55);

    const body = scene.add.rectangle(0, 18, 54, 70, 0x1e3a5f);
    body.setStrokeStyle(2, 0x64748b);
    const head = scene.add.circle(0, -18, 20, 0xffdbac);
    head.setStrokeStyle(2, 0xd4a574);
    const mustache = scene.add.rectangle(0, -10, 28, 8, 0x3b2f2f);
    const cap = scene.add.rectangle(0, -32, 36, 12, 0xf59e0b);
    const clipboard = scene.add.rectangle(22, 10, 14, 22, 0xf5f5f4);
    clipboard.setStrokeStyle(1, 0x94a3b8);
    const eyeL = scene.add.circle(-7, -20, 2.5, 0x1e293b);
    const eyeR = scene.add.circle(7, -20, 2.5, 0x1e293b);

    const badge = scene.add
      .text(0, 38, 'KHAN', {
        fontFamily: 'Arial Black, sans-serif',
        fontSize: '8px',
        color: '#fef3c7',
        backgroundColor: '#b45309',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5);

    const bubble = scene.add.graphics();
    bubble.fillStyle(0x0a2448, 0.96);
    bubble.fillRoundedRect(58, -42, 168, 52, 10);
    bubble.fillTriangle(58, -8, 48, -4, 58, 4);
    bubble.lineStyle(2, 0xf1ba3b, 1);
    bubble.strokeRoundedRect(58, -42, 168, 52, 10);

    this.bubbleText = scene.add
      .text(142, -16, '', {
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontSize: '10px',
        color: '#ffffff',
        align: 'center',
        wordWrap: { width: 148 },
      })
      .setOrigin(0.5)
      .setAlpha(0);

    this.container.add([body, head, mustache, cap, clipboard, eyeL, eyeR, badge, bubble, this.bubbleText]);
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
      });
    });
  }
}
