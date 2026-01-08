import { BrickType, GridPosition } from '../../types';
import Brick from '../Brick';
import { GameConfig } from '@config/GameConfig';

/**
 * EliteBrick
 * High HP brick that guarantees an upgrade on destruction
 */
export default class EliteBrick extends Brick {
  constructor(scene: Phaser.Scene, gridPos: GridPosition, hp: number) {
    super(scene, gridPos, Math.floor(hp * 2), BrickType.ELITE);
    this.value = hp * GameConfig.BASE_BRICK_SCORE * 3; // Triple score value
  }

  protected onDestroy(): void {
    // Trigger guaranteed upgrade
    this.scene.events.emit('elite:destroyed');

    // Special destruction effect
    const particles = this.scene.add.particles(this.x, this.y, 'particle', {
      speed: { min: 50, max: 150 },
      angle: { min: 0, max: 360 },
      scale: { start: 1, end: 0 },
      lifespan: 600,
      quantity: 20,
      tint: GameConfig.COLORS.ELITE_BRICK,
    });

    this.scene.time.delayedCall(700, () => {
      particles.destroy();
    });

    super.onDestroy();
  }

  protected updateVisual(): void {
    super.updateVisual();

    // Add pulsing glow effect
    if (!this.getData('glowTween')) {
      const glowTween = this.scene.tweens.add({
        targets: this.background,
        alpha: 1,
        duration: 1000,
        yoyo: true,
        repeat: -1,
      });
      this.setData('glowTween', glowTween);
    }
  }
}
