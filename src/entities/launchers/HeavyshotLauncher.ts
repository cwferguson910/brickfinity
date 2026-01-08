import { LauncherType } from '../../types';
import Launcher from '../Launcher';

/**
 * HeavyshotLauncher
 * Large, slow balls with high impact damage
 */
export default class HeavyshotLauncher extends Launcher {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, LauncherType.HEAVYSHOT);
  }

  protected getFiringAngles(baseAngle: number, ballCount: number): number[] {
    // Straight shot
    return [baseAngle];
  }
}
