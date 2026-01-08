import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import { LauncherType, LauncherConfig, BallEffectType } from '../types';
import Ball from './Ball';

/**
 * Launcher
 * Base class for all launcher types
 */
export default class Launcher extends Phaser.GameObjects.Container {
  public launcherType: LauncherType;
  public config: LauncherConfig;
  protected visual: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, x: number, y: number, type: LauncherType) {
    super(scene, x, y);

    this.launcherType = type;
    this.config = this.getConfig(type);

    // Create visual representation
    this.visual = scene.add.graphics();
    this.drawLauncher();
    this.add(this.visual);

    this.setDepth(30);
    scene.add.existing(this);
  }

  /**
   * Get launcher configuration
   */
  protected getConfig(type: LauncherType): LauncherConfig {
    switch (type) {
      case LauncherType.STANDARD:
        return {
          type: LauncherType.STANDARD,
          name: 'Standard',
          description: 'Balanced launcher',
          ballSizeMultiplier: 1.0,
          ballSpeedMultiplier: 1.0,
          fireRateMultiplier: 1.0,
          damageMultiplier: 1.0,
        };

      case LauncherType.MICROSTREAM:
        return {
          type: LauncherType.MICROSTREAM,
          name: 'Microstream',
          description: 'Small fast balls, high fire rate',
          ballSizeMultiplier: 0.7,
          ballSpeedMultiplier: 1.3,
          fireRateMultiplier: 1.5,
          damageMultiplier: 0.8,
        };

      case LauncherType.HEAVYSHOT:
        return {
          type: LauncherType.HEAVYSHOT,
          name: 'Heavyshot',
          description: 'Large slow balls, high damage',
          ballSizeMultiplier: 1.5,
          ballSpeedMultiplier: 0.7,
          fireRateMultiplier: 0.7,
          damageMultiplier: 1.5,
        };

      case LauncherType.ARC:
        return {
          type: LauncherType.ARC,
          name: 'Arc',
          description: 'Fan pattern, wide coverage',
          ballSizeMultiplier: 1.0,
          ballSpeedMultiplier: 0.9,
          fireRateMultiplier: 1.0,
          damageMultiplier: 1.0,
        };

      case LauncherType.REBOUND:
        return {
          type: LauncherType.REBOUND,
          name: 'Rebound',
          description: 'Balls return early',
          ballSizeMultiplier: 1.0,
          ballSpeedMultiplier: 1.2,
          fireRateMultiplier: 1.2,
          damageMultiplier: 0.9,
        };

      case LauncherType.MAGNET:
        return {
          type: LauncherType.MAGNET,
          name: 'Magnet',
          description: 'Balls curve toward bricks',
          ballSizeMultiplier: 1.0,
          ballSpeedMultiplier: 0.9,
          fireRateMultiplier: 1.0,
          damageMultiplier: 1.0,
        };

      default:
        return this.getConfig(LauncherType.STANDARD);
    }
  }

  /**
   * Draw launcher visual
   */
  protected drawLauncher(): void {
    this.visual.clear();
    this.visual.fillStyle(GameConfig.COLORS.UI_PRIMARY, 1);
    this.visual.fillCircle(0, 0, GameConfig.LAUNCHER_SIZE / 2);

    // Inner detail
    this.visual.fillStyle(0xffffff, 0.3);
    this.visual.fillCircle(0, 0, GameConfig.LAUNCHER_SIZE / 3);
  }

  /**
   * Fire balls based on launcher pattern
   * Returns array of balls
   */
  fireBalls(
    ballCount: number,
    angle: number,
    specialBallEffects: Map<BallEffectType, number>
  ): Ball[] {
    const balls: Ball[] = [];
    const baseSpeed =
      GameConfig.BALL_BASE_SPEED * this.config.ballSpeedMultiplier;
    const baseRadius =
      GameConfig.BALL_BASE_RADIUS * this.config.ballSizeMultiplier;

    // Get firing pattern (overridden by subclasses)
    const angles = this.getFiringAngles(angle, ballCount);

    for (let i = 0; i < ballCount; i++) {
      const fireAngle = angles[i % angles.length];
      const velocityX = Math.sin(fireAngle) * baseSpeed;
      const velocityY = -Math.cos(fireAngle) * baseSpeed;

      // Determine ball effect
      const effect = this.selectBallEffect(specialBallEffects);

      const ball = new Ball(
        this.scene,
        this.x,
        this.y,
        velocityX,
        velocityY,
        baseRadius,
        effect
      );

      ball.damage = this.config.damageMultiplier;
      balls.push(ball);
    }

    return balls;
  }

  /**
   * Get firing angles (overridden by launcher types)
   */
  protected getFiringAngles(baseAngle: number, ballCount: number): number[] {
    return [baseAngle];
  }

  /**
   * Select ball effect based on upgrade probabilities
   */
  private selectBallEffect(
    specialBallEffects: Map<BallEffectType, number>
  ): BallEffectType {
    const random = Math.random();
    let cumulative = 0;

    for (const [effect, probability] of specialBallEffects.entries()) {
      cumulative += probability;
      if (random < cumulative) {
        return effect;
      }
    }

    return BallEffectType.NORMAL;
  }

  /**
   * Update launcher rotation for aiming
   */
  setAimAngle(angle: number): void {
    this.rotation = angle;
  }
}
