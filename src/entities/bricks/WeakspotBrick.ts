import { BrickType, GridPosition } from '../../types';
import Brick from '../Brick';

/**
 * WeakspotBrick
 * Takes bonus damage from certain angles/effects
 */
export default class WeakspotBrick extends Brick {
  private weakspotMultiplier: number = 2.0;

  constructor(scene: Phaser.Scene, gridPos: GridPosition, hp: number) {
    super(scene, gridPos, hp, BrickType.WEAKSPOT);
  }

  /**
   * Take damage with potential weakspot bonus
   */
  takeDamageWithWeakspot(damage: number, isWeakspotHit: boolean = false): boolean {
    const finalDamage = isWeakspotHit ? damage * this.weakspotMultiplier : damage;
    return super.takeDamage(finalDamage);
  }

  takeDamage(damage: number): boolean {
    // Default behavior - check if it's a weakspot hit (random chance or based on effect)
    const isWeakspotHit = Math.random() < 0.3; // 30% chance
    return this.takeDamageWithWeakspot(damage, isWeakspotHit);
  }
}
