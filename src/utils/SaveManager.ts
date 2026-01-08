import { MetaProgress, LauncherType } from '../types';

/**
 * SaveManager
 * Handles localStorage save/load for meta progression
 */
export default class SaveManager {
  private static readonly SAVE_KEY = 'brickfinity_save';

  /**
   * Get default meta progress
   */
  private static getDefaultProgress(): MetaProgress {
    return {
      unlockedLaunchers: [LauncherType.STANDARD], // Start with standard launcher
      unlockedCosmetics: [],
      achievements: [],
      highScore: 0,
      totalRuns: 0,
    };
  }

  /**
   * Load meta progress from localStorage
   */
  static load(): MetaProgress {
    try {
      const saved = localStorage.getItem(this.SAVE_KEY);

      if (saved) {
        return JSON.parse(saved) as MetaProgress;
      }
    } catch (error) {
      console.error('Failed to load save data:', error);
    }

    return this.getDefaultProgress();
  }

  /**
   * Save meta progress to localStorage
   */
  static save(progress: MetaProgress): boolean {
    try {
      localStorage.setItem(this.SAVE_KEY, JSON.stringify(progress));
      return true;
    } catch (error) {
      console.error('Failed to save data:', error);
      return false;
    }
  }

  /**
   * Clear all save data
   */
  static clear(): void {
    localStorage.removeItem(this.SAVE_KEY);
  }

  /**
   * Check if launcher is unlocked
   */
  static isLauncherUnlocked(launcher: LauncherType): boolean {
    const progress = this.load();
    return progress.unlockedLaunchers.includes(launcher);
  }

  /**
   * Unlock a launcher
   */
  static unlockLauncher(launcher: LauncherType): void {
    const progress = this.load();

    if (!progress.unlockedLaunchers.includes(launcher)) {
      progress.unlockedLaunchers.push(launcher);
      this.save(progress);
    }
  }

  /**
   * Update high score
   */
  static updateHighScore(score: number): boolean {
    const progress = this.load();

    if (score > progress.highScore) {
      progress.highScore = score;
      this.save(progress);
      return true;
    }

    return false;
  }

  /**
   * Increment total runs
   */
  static incrementRuns(): void {
    const progress = this.load();
    progress.totalRuns++;
    this.save(progress);
  }

  /**
   * Unlock achievement
   */
  static unlockAchievement(achievementId: string): boolean {
    const progress = this.load();

    if (!progress.achievements.includes(achievementId)) {
      progress.achievements.push(achievementId);
      this.save(progress);
      return true;
    }

    return false;
  }
}
