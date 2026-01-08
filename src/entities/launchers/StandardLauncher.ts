import { LauncherType } from '../../types';
import Launcher from '../Launcher';

/**
 * StandardLauncher
 * Default balanced launcher
 */
export default class StandardLauncher extends Launcher {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, LauncherType.STANDARD);
  }

  protected getFiringAngles(baseAngle: number, ballCount: number): number[] {
    // Fire in a straight stream
    return [baseAngle];
  }
}
