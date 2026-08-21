import Phaser from 'phaser';

const COLORS = [0xff6b6b, 0xffd93d, 0x6bcb77, 0x4d96ff, 0xc77dff];

export class PopScene extends Phaser.Scene {
  private onReady?: () => void;
  private spawnTimer?: Phaser.Time.TimerEvent;

  constructor() {
    super('pop');
  }

  init(data: { onReady?: () => void }) {
    this.onReady = data.onReady;
  }

  create() {
    this.cameras.main.setBackgroundColor('#1b1033');

    // Draw the spark texture procedurally instead of loading an image file,
    // so there is no network/asset fetch to stall or fail on.
    if (!this.textures.exists('spark')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 8);
      g.generateTexture('spark', 16, 16);
      g.destroy();
    }

    this.spawnBubble();
    this.spawnBubble();
    this.spawnBubble();

    this.spawnTimer = this.time.addEvent({
      delay: 900,
      loop: true,
      callback: () => this.spawnBubble(),
    });

    // Scene is fully set up and drawing its first frame; safe to reveal.
    this.onReady?.();
  }

  private spawnBubble() {
    const { width, height } = this.scale;
    const radius = Phaser.Math.Between(50, 90);
    const x = Phaser.Math.Between(radius, width - radius);
    const y = Phaser.Math.Between(radius, height - radius);
    const color = Phaser.Utils.Array.GetRandom(COLORS);

    const bubble = this.add
      .circle(x, y, radius, color, 0.9)
      .setInteractive({ useHandCursor: true });
    bubble.setStrokeStyle(6, 0xffffff, 0.8);

    this.tweens.add({
      targets: bubble,
      scale: { from: 0, to: 1 },
      duration: 300,
      ease: 'Back.Out',
    });

    this.tweens.add({
      targets: bubble,
      y: y - 12,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });

    bubble.on('pointerdown', () => this.popBubble(bubble, color));
  }

  private popBubble(bubble: Phaser.GameObjects.Arc, color: number) {
    if (!bubble.active) return;
    bubble.disableInteractive();

    // Phaser's particle emitter pools its particles internally, so a burst
    // of taps doesn't spin up garbage collection pauses.
    const emitter = this.add.particles(bubble.x, bubble.y, 'spark', {
      speed: { min: 120, max: 260 },
      scale: { start: 0.6, end: 0 },
      lifespan: 500,
      quantity: 14,
      tint: color,
      blendMode: 'ADD',
    });
    this.time.delayedCall(500, () => emitter.destroy());

    this.tweens.add({
      targets: bubble,
      scale: 1.4,
      alpha: 0,
      duration: 220,
      ease: 'Cubic.Out',
      onComplete: () => bubble.destroy(),
    });

    this.cameras.main.flash(80, 255, 255, 255, false);
  }

  shutdown() {
    this.spawnTimer?.remove();
    this.tweens.killAll();
  }
}
