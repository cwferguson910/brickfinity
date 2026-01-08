import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import { BallEffectType } from '../types';

/**
 * Ball
 * Represents a single ball in the volley
 */
export default class Ball extends Phaser.GameObjects.Graphics {
  public velocity: Phaser.Math.Vector2;
  public radius: number;
  public damage: number;
  public effect: BallEffectType;
  public bounceCount: number;
  public lastDamageTime: number;
  public active: boolean;

  private trail: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    velocityX: number,
    velocityY: number,
    radius: number = GameConfig.BALL_BASE_RADIUS,
    effect: BallEffectType = BallEffectType.NORMAL
  ) {
    super(scene);

    this.x = x;
    this.y = y;
    this.velocity = new Phaser.Math.Vector2(velocityX, velocityY);
    this.radius = radius;
    this.damage = 1;
    this.effect = effect;
    this.bounceCount = 0;
    this.lastDamageTime = Date.now();
    this.active = true;

    // Create trail effect
    this.trail = scene.add.graphics();
    this.trail.setDepth(9);

    this.setDepth(10);
    this.render();

    scene.add.existing(this);
  }

  /**
   * Render the ball
   */
  private render(): void {
    this.clear();

    // Get color based on effect type
    const color = this.getColorForEffect();

    // Draw ball
    this.fillStyle(color, 1);
    this.fillCircle(0, 0, this.radius);

    // Add subtle highlight
    this.fillStyle(0xffffff, 0.3);
    this.fillCircle(-this.radius / 3, -this.radius / 3, this.radius / 3);
  }

  /**
   * Get ball color based on effect type
   */
  private getColorForEffect(): number {
    switch (this.effect) {
      case BallEffectType.CHAIN:
        return GameConfig.COLORS.BALL_CHAIN;
      case BallEffectType.SPLASH:
        return GameConfig.COLORS.BALL_SPLASH;
      case BallEffectType.PIERCE:
        return GameConfig.COLORS.BALL_PIERCE;
      case BallEffectType.BURN:
        return GameConfig.COLORS.BALL_BURN;
      case BallEffectType.FREEZE:
        return GameConfig.COLORS.BALL_FREEZE;
      case BallEffectType.CRIT:
        return GameConfig.COLORS.BALL_CRIT;
      default:
        return GameConfig.COLORS.BALL_NORMAL;
    }
  }

  /**
   * Update ball position
   */
  update(delta: number): void {
    if (!this.active) return;

    const deltaSeconds = delta / 1000;

    // Update position
    this.x += this.velocity.x * deltaSeconds;
    this.y += this.velocity.y * deltaSeconds;

    // Draw trail
    this.drawTrail();

    // Check for stall (no damage dealt recently)
    if (Date.now() - this.lastDamageTime > GameConfig.BALL_STALL_TIMEOUT) {
      this.despawn();
    }
  }

  /**
   * Draw motion trail
   */
  private drawTrail(): void {
    const color = this.getColorForEffect();
    const trailLength = 30;
    const trailX = this.x - (this.velocity.x / this.velocity.length()) * trailLength;
    const trailY = this.y - (this.velocity.y / this.velocity.length()) * trailLength;

    this.trail.clear();
    this.trail.lineStyle(this.radius, color, 0.2);
    this.trail.lineBetween(this.x, this.y, trailX, trailY);
  }

  /**
   * Reflect velocity on X axis (horizontal wall bounce)
   */
  reflectX(): void {
    this.velocity.x *= -1;
    this.bounceCount++;
  }

  /**
   * Reflect velocity on Y axis (vertical wall bounce)
   */
  reflectY(): void {
    this.velocity.y *= -1;
    this.bounceCount++;
  }

  /**
   * Reflect velocity based on normal vector (brick bounce)
   */
  reflect(normalX: number, normalY: number): void {
    const normal = new Phaser.Math.Vector2(normalX, normalY).normalize();
    const dot = this.velocity.dot(normal);
    this.velocity.x -= 2 * dot * normal.x;
    this.velocity.y -= 2 * dot * normal.y;
    this.bounceCount++;
  }

  /**
   * Record damage dealt (reset stall timer)
   */
  recordDamage(): void {
    this.lastDamageTime = Date.now();
  }

  /**
   * Despawn the ball
   */
  despawn(): void {
    this.active = false;
    this.trail.destroy();
    this.destroy();
  }

  /**
   * Check if ball is below a certain Y position (bottom boundary)
   */
  isBelowY(y: number): boolean {
    return this.y > y;
  }

  /**
   * Get ball bounds for collision detection
   */
  getBounds(): { x: number; y: number; radius: number } {
    return {
      x: this.x,
      y: this.y,
      radius: this.radius,
    };
  }
}
