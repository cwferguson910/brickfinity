import { BrickType, GridPosition } from '../../types';
import Brick from '../Brick';

/**
 * StandardBrick
 * Basic brick with no special behavior
 */
export default class StandardBrick extends Brick {
  constructor(scene: Phaser.Scene, gridPos: GridPosition, hp: number) {
    super(scene, gridPos, hp, BrickType.STANDARD);
  }
}
