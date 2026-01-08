import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import { UpgradeInstance, UpgradeConfig, BallEffectType } from '../types';
import { UPGRADES, getAllUpgradeIds, getUpgrade } from '@config/UpgradeData';

/**
 * UpgradeManager
 * Manages upgrade selection, stacking, and effects
 */
export default class UpgradeManager {
  private scene: Phaser.Scene;
  private upgrades: Map<string, UpgradeInstance> = new Map();
  private availableUpgrades: string[] = [];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.availableUpgrades = getAllUpgradeIds();
  }

  /**
   * Get random upgrade choices
   */
  getUpgradeChoices(count: number = GameConfig.UPGRADE_CHOICES): UpgradeConfig[] {
    const choices: UpgradeConfig[] = [];
    const available = this.getAvailableUpgrades();

    // Shuffle and pick
    const shuffled = Phaser.Utils.Array.Shuffle([...available]);

    for (let i = 0; i < Math.min(count, shuffled.length); i++) {
      const config = getUpgrade(shuffled[i]);
      if (config) {
        choices.push(config);
      }
    }

    return choices;
  }

  /**
   * Get upgrades that can still be stacked
   */
  private getAvailableUpgrades(): string[] {
    return this.availableUpgrades.filter((id) => {
      const current = this.upgrades.get(id);
      const config = getUpgrade(id);

      if (!config) return false;

      // Can select if not yet owned or not at max stacks
      if (!current) return true;
      return current.stacks < config.maxStacks;
    });
  }

  /**
   * Add or stack an upgrade
   */
  addUpgrade(upgradeId: string): void {
    const config = getUpgrade(upgradeId);
    if (!config) return;

    const existing = this.upgrades.get(upgradeId);

    if (existing) {
      // Stack existing upgrade
      if (existing.stacks < config.maxStacks) {
        existing.stacks++;
      }
    } else {
      // Add new upgrade
      this.upgrades.set(upgradeId, {
        upgradeId,
        stacks: 1,
      });
    }

    this.scene.events.emit('upgrade:added', upgradeId, this.getUpgradeStacks(upgradeId));
  }

  /**
   * Get stack count for an upgrade
   */
  getUpgradeStacks(upgradeId: string): number {
    return this.upgrades.get(upgradeId)?.stacks || 0;
  }

  /**
   * Get all active upgrades
   */
  getActiveUpgrades(): UpgradeInstance[] {
    return Array.from(this.upgrades.values());
  }

  /**
   * Calculate damage multiplier from upgrades
   */
  getDamageMultiplier(): number {
    let multiplier = 1.0;

    const bonusDamageStacks = this.getUpgradeStacks('bonus_damage');
    const config = getUpgrade('bonus_damage');

    if (config && bonusDamageStacks > 0) {
      multiplier += bonusDamageStacks * config.effect.value;
    }

    return multiplier;
  }

  /**
   * Calculate bounce damage bonus
   */
  getBounceDamageBonus(bounceCount: number): number {
    const stacks = this.getUpgradeStacks('bounce_damage');
    const config = getUpgrade('bounce_damage');

    if (!config || stacks === 0) return 0;

    return bounceCount * stacks * config.effect.value;
  }

  /**
   * Calculate fire rate multiplier
   */
  getFireRateMultiplier(): number {
    let multiplier = 1.0;

    const fireRateStacks = this.getUpgradeStacks('fire_rate');
    const config = getUpgrade('fire_rate');

    if (config && fireRateStacks > 0) {
      multiplier += fireRateStacks * config.effect.value;
    }

    return multiplier;
  }

  /**
   * Calculate ball speed multiplier
   */
  getBallSpeedMultiplier(): number {
    let multiplier = 1.0;

    const speedStacks = this.getUpgradeStacks('ball_speed');
    const config = getUpgrade('ball_speed');

    if (config && speedStacks > 0) {
      multiplier += speedStacks * config.effect.value;
    }

    return multiplier;
  }

  /**
   * Calculate ball size multiplier
   */
  getBallSizeMultiplier(): number {
    let multiplier = 1.0;

    const sizeStacks = this.getUpgradeStacks('ball_size');
    const config = getUpgrade('ball_size');

    if (config && sizeStacks > 0) {
      multiplier += sizeStacks * config.effect.value;
    }

    return multiplier;
  }

  /**
   * Get special ball effect probabilities
   */
  getSpecialBallEffects(): Map<BallEffectType, number> {
    const effects = new Map<BallEffectType, number>();

    for (const [id, instance] of this.upgrades.entries()) {
      const config = getUpgrade(id);

      if (
        config &&
        config.effect.type === 'special_ball_chance' &&
        config.effect.ballEffect
      ) {
        const probability = instance.stacks * config.effect.value;
        effects.set(config.effect.ballEffect, probability);
      }
    }

    return effects;
  }

  /**
   * Get max bounce count
   */
  getMaxBounceCount(): number {
    let maxBounces = GameConfig.BALL_MAX_BOUNCES;

    const extraBounceStacks = this.getUpgradeStacks('extra_bounce');
    const config = getUpgrade('extra_bounce');

    if (config && extraBounceStacks > 0) {
      maxBounces += extraBounceStacks * config.effect.value;
    }

    return maxBounces;
  }

  /**
   * Check if player has an upgrade
   */
  hasUpgrade(upgradeId: string): boolean {
    return this.upgrades.has(upgradeId);
  }

  /**
   * Get total upgrade count
   */
  getTotalUpgradeCount(): number {
    let total = 0;
    for (const instance of this.upgrades.values()) {
      total += instance.stacks;
    }
    return total;
  }
}
