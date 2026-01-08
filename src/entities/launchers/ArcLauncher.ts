import { LauncherType } from '../../types';
import Launcher from '../Launcher';

/**
 * ArcLauncher
 * Fires in a fan pattern for wide coverage
 */
export default class ArcLauncher extends Launcher {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, LauncherType.ARC);
  }

  protected getFiringAngles(baseAngle: number, ballCount: number): number[] {
    const angles: number[] = [];
    const spreadAngle = 0.5; // ~30 degrees total spread

    if (ballCount === 1) {
      return [baseAngle];
    }

    // Distribute balls in an arc
    for (let i = 0; i < ballCount; i++) {
      const t = ballCount > 1 ? i / (ballCount - 1) : 0.5;
      const offset = (t - 0.5) * spreadAngle;
      angles.push(baseAngle + offset);
    }

    return angles;
  }
}
