import { BrickType, GridPosition } from '../../types';
import Brick from '../Brick';

/**
 * ExplodingBrick
 * Damages neighboring bricks when destroyed
 */
export default class ExplodingBrick extends Brick {
  private explosionDamage: number = 3;

  constructor(scene: Phaser.Scene, gridPos: GridPosition, hp: number) {
    super(scene, gridPos, hp, BrickType.EXPLODING);
  }

  protected onDestroy(): void {
    // Trigger explosion effect
    this.triggerExplosion();
    super.onDestroy();
  }

  private triggerExplosion(): void {
    // Visual explosion effect
    const explosion = this.scene.add.circle(
      this.x,
      this.y,
      10,
      GameConfig.COLORS.EXPLODING_BRICK,
      0.8
    );
    explosion.setDepth(15);

    this.scene.tweens.add({
      targets: explosion,
      scale: 3,
      alpha: 0,
      duration: 400,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        explosion.destroy();
      },
    });

    // Emit explosion event (will be handled by PhysicsManager)
    this.scene.events.emit('brick:explosion', {
      gridPosition: this.gridPosition,
      damage: this.explosionDamage,
    });
  }
}

// Need to import GameConfig
import { GameConfig } from '@config/GameConfig';
