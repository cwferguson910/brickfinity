import { BrickType, GridPosition } from '../../types';
import Brick from '../Brick';
import { GameConfig } from '@config/GameConfig';

/**
 * RewardBrick
 * Drops "Add Ball" pickup when destroyed
 */
export default class RewardBrick extends Brick {
  constructor(scene: Phaser.Scene, gridPos: GridPosition, hp: number) {
    super(scene, gridPos, hp, BrickType.REWARD);
  }

  protected onDestroy(): void {
    // Spawn "Add Ball" pickup
    this.spawnPickup();
    super.onDestroy();
  }

  private spawnPickup(): void {
    // Create pickup visual (glowing ball icon)
    const pickup = this.scene.add.circle(
      this.x,
      this.y,
      15,
      GameConfig.COLORS.REWARD_BRICK,
      1
    );
    pickup.setDepth(20);
    pickup.setData('type', 'addBall');
    pickup.setData('collected', false);

    // Pulsing animation
    this.scene.tweens.add({
      targets: pickup,
      scale: 1.2,
      alpha: 0.7,
      duration: 500,
      yoyo: true,
      repeat: -1,
    });

    // Emit pickup spawn event
    this.scene.events.emit('pickup:spawn', pickup);
  }
}
