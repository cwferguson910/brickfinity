import { BrickType, GridPosition } from '../../types';
import Brick from '../Brick';

/**
 * ArmoredBrick
 * High HP brick that resists damage
 */
export default class ArmoredBrick extends Brick {
  private damageReduction: number = 0.5;

  constructor(scene: Phaser.Scene, gridPos: GridPosition, hp: number) {
    super(scene, gridPos, Math.floor(hp * 1.5), BrickType.ARMORED);
  }

  takeDamage(damage: number): boolean {
    // Reduce incoming damage
    const reducedDamage = Math.max(1, Math.floor(damage * this.damageReduction));
    return super.takeDamage(reducedDamage);
  }
}
