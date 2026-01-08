import { LauncherType } from '../../types';
import Launcher from '../Launcher';

/**
 * ReboundLauncher
 * Balls return early instead of fully descending
 * Note: Rebound logic will be handled in PhysicsManager
 */
export default class ReboundLauncher extends Launcher {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, LauncherType.REBOUND);
  }

  protected getFiringAngles(baseAngle: number, ballCount: number): number[] {
    // Straight shot (rebound handled by physics)
    return [baseAngle];
  }
}
