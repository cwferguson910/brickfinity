import { LauncherType } from '../../types';
import Launcher from '../Launcher';

/**
 * MagnetLauncher
 * Balls subtly curve toward nearby bricks
 * Note: Magnet logic will be handled in PhysicsManager
 */
export default class MagnetLauncher extends Launcher {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, LauncherType.MAGNET);
  }

  protected getFiringAngles(baseAngle: number, ballCount: number): number[] {
    // Straight shot (magnet effect handled by physics)
    return [baseAngle];
  }
}
