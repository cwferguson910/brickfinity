import { LauncherType } from '../../types';
import Launcher from '../Launcher';

/**
 * MicrostreamLauncher
 * Small, fast balls with high fire rate
 */
export default class MicrostreamLauncher extends Launcher {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, LauncherType.MICROSTREAM);
  }

  protected getFiringAngles(baseAngle: number, ballCount: number): number[] {
    // Tight stream with slight variance
    const angles: number[] = [];
    const variance = 0.05; // ~3 degrees

    for (let i = 0; i < ballCount; i++) {
      const offset = (Math.random() - 0.5) * variance;
      angles.push(baseAngle + offset);
    }

    return angles;
  }
}
