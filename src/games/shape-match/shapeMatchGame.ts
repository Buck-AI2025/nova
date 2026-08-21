import Phaser from 'phaser';
import type { GameMountCallbacks, GameMountHandle, GameModule } from '../types';
import { ShapeMatchScene } from './ShapeMatchScene';

export const shapeMatchGame: GameModule = {
  id: 'shape-match',
  name: 'Shape Match',
  icon: '\u{1F9E9}',
  accentColor: '#a78bfa',

  mount(container: HTMLElement, { onReady }: GameMountCallbacks): GameMountHandle {
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: container.clientWidth,
      height: container.clientHeight,
      transparent: true,
      // Cap the frame rate so a slow device degrades gracefully instead of
      // animations jumping or timers drifting.
      fps: { target: 60, limit: 60 },
      scene: [ShapeMatchScene],
    });

    game.scene.start('shape-match', { onReady });

    const handleResize = () => {
      game.scale.resize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return {
      destroy() {
        window.removeEventListener('resize', handleResize);
        game.destroy(true);
      },
      pause() {
        game.loop.sleep();
      },
      resume() {
        game.loop.wake();
      },
    };
  },
};
