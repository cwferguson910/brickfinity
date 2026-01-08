import { LauncherType } from '../types';
import SaveManager from '@utils/SaveManager';

/**
 * UnlockManager
 * Manages achievement tracking and unlocks
 */
export default class UnlockManager {
  /**
   * Check and unlock achievements based on run data
   */
  static checkUnlocks(wave: number, score: number): string[] {
    const unlockedNow: string[] = [];

    // Defeat first boss (wave 10)
    if (wave >= 10) {
      if (SaveManager.unlockAchievement('first_boss')) {
        SaveManager.unlockLauncher(LauncherType.MICROSTREAM);
        unlockedNow.push('Microstream Launcher');
      }
    }

    // Reach wave 15
    if (wave >= 15) {
      if (SaveManager.unlockAchievement('wave_15')) {
        SaveManager.unlockLauncher(LauncherType.HEAVYSHOT);
        unlockedNow.push('Heavyshot Launcher');
      }
    }

    // Defeat second boss (wave 20)
    if (wave >= 20) {
      if (SaveManager.unlockAchievement('second_boss')) {
        SaveManager.unlockLauncher(LauncherType.ARC);
        unlockedNow.push('Arc Launcher');
      }
    }

    // Reach wave 25
    if (wave >= 25) {
      if (SaveManager.unlockAchievement('wave_25')) {
        SaveManager.unlockLauncher(LauncherType.REBOUND);
        unlockedNow.push('Rebound Launcher');
      }
    }

    // Defeat final boss (wave 30)
    if (wave >= 30) {
      if (SaveManager.unlockAchievement('final_boss')) {
        SaveManager.unlockLauncher(LauncherType.MAGNET);
        unlockedNow.push('Magnet Launcher');
      }
    }

    // High score achievements
    if (score >= 5000) {
      SaveManager.unlockAchievement('score_5k');
    }

    if (score >= 10000) {
      SaveManager.unlockAchievement('score_10k');
    }

    if (score >= 25000) {
      SaveManager.unlockAchievement('score_25k');
    }

    return unlockedNow;
  }

  /**
   * Get launcher description
   */
  static getLauncherDescription(launcher: LauncherType): string {
    switch (launcher) {
      case LauncherType.STANDARD:
        return 'Balanced and reliable. A solid choice.';
      case LauncherType.MICROSTREAM:
        return 'Small, fast balls. High fire rate. Unlocked at Wave 10.';
      case LauncherType.HEAVYSHOT:
        return 'Large, powerful balls. Slow but devastating. Unlocked at Wave 15.';
      case LauncherType.ARC:
        return 'Fan pattern. Wide coverage. Unlocked at Wave 20.';
      case LauncherType.REBOUND:
        return 'Balls return early. Fast cycles. Unlocked at Wave 25.';
      case LauncherType.MAGNET:
        return 'Balls curve toward bricks. Beginner-friendly. Unlocked at Wave 30.';
      default:
        return '';
    }
  }

  /**
   * Get unlock requirement for launcher
   */
  static getUnlockRequirement(launcher: LauncherType): string {
    if (SaveManager.isLauncherUnlocked(launcher)) {
      return 'Unlocked';
    }

    switch (launcher) {
      case LauncherType.STANDARD:
        return 'Available from start';
      case LauncherType.MICROSTREAM:
        return 'Reach Wave 10';
      case LauncherType.HEAVYSHOT:
        return 'Reach Wave 15';
      case LauncherType.ARC:
        return 'Reach Wave 20';
      case LauncherType.REBOUND:
        return 'Reach Wave 25';
      case LauncherType.MAGNET:
        return 'Reach Wave 30';
      default:
        return 'Unknown';
    }
  }
}
