import Phaser from 'phaser';

type ShapeType = 'circle' | 'square' | 'triangle' | 'star';

const SHAPE_TYPES: ShapeType[] = ['circle', 'square', 'triangle', 'star'];

const SHAPE_COLORS: Record<ShapeType, number> = {
  circle: 0xff6b6b,
  square: 0x4d96ff,
  triangle: 0x6bcb77,
  star: 0xffd93d,
};

const PIECE_RADIUS = 70;
// Generous snap radius — small hands rarely land a drag exactly on target,
// so "close enough" should count as a match.
const SNAP_RADIUS = 110;

interface Slot {
  type: ShapeType;
  x: number;
  y: number;
  occupied: boolean;
}

export class ShapeMatchScene extends Phaser.Scene {
  private onReady?: () => void;
  private slots: Slot[] = [];
  private placedCount = 0;

  constructor() {
    super('shape-match');
  }

  init(data: { onReady?: () => void }) {
    this.onReady = data.onReady;
  }

  create() {
    this.cameras.main.setBackgroundColor('#12123a');

    // Procedural texture, same as Pop — no image asset to fetch or fail.
    if (!this.textures.exists('spark')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 8);
      g.generateTexture('spark', 16, 16);
      g.destroy();
    }

    this.startRound();

    // Scene is fully set up and drawing its first frame; safe to reveal.
    this.onReady?.();
  }

  private startRound() {
    this.children.removeAll(true);
    this.slots = [];
    this.placedCount = 0;

    const { width, height } = this.scale;
    const slotY = height * 0.28;
    const slotSpacing = width / (SHAPE_TYPES.length + 1);

    SHAPE_TYPES.forEach((type, i) => {
      this.createSlot(type, slotSpacing * (i + 1), slotY);
    });

    const pieceOrder = Phaser.Utils.Array.Shuffle([...SHAPE_TYPES]);
    const pieceY = height * 0.64;
    const pieceSpacing = width / (pieceOrder.length + 1);

    pieceOrder.forEach((type, i) => {
      const x = pieceSpacing * (i + 1) + Phaser.Math.Between(-20, 20);
      const y = pieceY + Phaser.Math.Between(-25, 25);
      this.createPiece(type, x, y);
    });
  }

  private createSlot(type: ShapeType, x: number, y: number) {
    const shape = this.makeShape(type, x, y, PIECE_RADIUS, SHAPE_COLORS[type], 0.18);
    shape.setStrokeStyle(4, 0xffffff, 0.5);
    this.slots.push({ type, x, y, occupied: false });
  }

  private createPiece(type: ShapeType, x: number, y: number) {
    const piece = this.makeShape(type, x, y, PIECE_RADIUS, SHAPE_COLORS[type], 1);
    piece.setStrokeStyle(6, 0xffffff, 0.9);
    piece.setData('type', type);
    piece.setData('homeX', x);
    piece.setData('homeY', y);
    piece.setInteractive({ useHandCursor: true, draggable: true });

    piece.on('dragstart', () => {
      this.children.bringToTop(piece);
      this.tweens.add({ targets: piece, scale: 1.15, duration: 150 });
    });
    piece.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      piece.x = dragX;
      piece.y = dragY;
    });
    piece.on('dragend', () => this.handleDrop(piece));

    this.tweens.add({
      targets: piece,
      scale: { from: 0, to: 1 },
      duration: 300,
      ease: 'Back.Out',
    });
  }

  private makeShape(
    type: ShapeType,
    x: number,
    y: number,
    r: number,
    color: number,
    alpha: number,
  ): Phaser.GameObjects.Shape {
    switch (type) {
      case 'circle':
        return this.add.circle(x, y, r, color, alpha);
      case 'square':
        return this.add.rectangle(x, y, r * 1.7, r * 1.7, color, alpha);
      case 'triangle': {
        const s = r * 1.15;
        return this.add.triangle(
          x,
          y,
          0,
          -s,
          -s * 0.95,
          s * 0.7,
          s * 0.95,
          s * 0.7,
          color,
          alpha,
        );
      }
      case 'star':
        return this.add.star(x, y, 5, r * 0.5, r, color, alpha);
    }
  }

  // No fail state: a wrong or missed drop just springs the piece back home,
  // never a buzzer or a "try again" screen.
  private handleDrop(piece: Phaser.GameObjects.Shape) {
    const type = piece.getData('type') as ShapeType;
    const slot = this.slots.find((s) => s.type === type && !s.occupied);
    const dist = slot
      ? Phaser.Math.Distance.Between(piece.x, piece.y, slot.x, slot.y)
      : Infinity;

    if (slot && dist < SNAP_RADIUS) {
      slot.occupied = true;
      piece.disableInteractive();
      this.tweens.add({
        targets: piece,
        x: slot.x,
        y: slot.y,
        scale: 1,
        duration: 220,
        ease: 'Back.Out',
      });
      this.burst(slot.x, slot.y, SHAPE_COLORS[type]);

      this.placedCount += 1;
      if (this.placedCount === this.slots.length) {
        this.time.delayedCall(300, () => this.celebrate());
      }
    } else {
      this.tweens.add({
        targets: piece,
        x: piece.getData('homeX'),
        y: piece.getData('homeY'),
        scale: 1,
        duration: 350,
        ease: 'Elastic.Out',
      });
    }
  }

  private burst(x: number, y: number, color: number) {
    const emitter = this.add.particles(x, y, 'spark', {
      speed: { min: 100, max: 220 },
      scale: { start: 0.5, end: 0 },
      lifespan: 450,
      quantity: 12,
      tint: color,
      blendMode: 'ADD',
    });
    this.time.delayedCall(450, () => emitter.destroy());
  }

  private celebrate() {
    const { width, height } = this.scale;
    this.cameras.main.flash(200, 255, 255, 255, false);

    for (let i = 0; i < 6; i++) {
      this.time.delayedCall(i * 120, () => {
        const x = Phaser.Math.Between(width * 0.15, width * 0.85);
        const y = Phaser.Math.Between(height * 0.2, height * 0.7);
        const color = Phaser.Utils.Array.GetRandom(Object.values(SHAPE_COLORS));
        this.burst(x, y, color);
      });
    }

    // Loop into a fresh round automatically — no "you win" dead end.
    this.time.delayedCall(1600, () => this.startRound());
  }

  shutdown() {
    this.tweens.killAll();
    this.time.removeAllEvents();
  }
}
