import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import GridManager from './GridManager';
import Ball from '@entities/Ball';
import SoundManager from './SoundManager';
import Brick from '@entities/Brick';

/**
 * PhysicsManager
 * Handles turn-based physics simulation for balls
 * NOT real-time - runs during a volley, then stops
 */
export default class PhysicsManager {
  private scene: Phaser.Scene;
  private gridManager: GridManager;
  private balls: Ball[] = [];
  private bricks: Map<string, Brick> = new Map(); // key: "col,row"
  private isVolleyActive: boolean = false;
  private fastForward: boolean = false;
  private pickups: Phaser.GameObjects.GameObject[] = [];
  private soundManager: SoundManager;

  constructor(scene: Phaser.Scene, gridManager: GridManager) {
    this.scene = scene;
    this.gridManager = gridManager;
    this.soundManager = new SoundManager(scene);

    // Listen for pickup spawns
    this.scene.events.on('pickup:spawn', this.onPickupSpawn, this);
  }

  /**
   * Start a new volley
   */
  startVolley(
    balls: Ball[],
    bricks: Map<string, Brick>,
    fastForward: boolean = false
  ): void {
    this.balls = balls;
    this.bricks = bricks;
    this.isVolleyActive = true;
    this.fastForward = fastForward;
  }

  /**
   * Update physics simulation
   */
  update(delta: number): void {
    if (!this.isVolleyActive) return;

    // Apply fast-forward multiplier
    const effectiveDelta = this.fastForward
      ? delta * GameConfig.FAST_FORWARD_SPEED
      : delta;

    // Update all balls
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const ball = this.balls[i];

      if (!ball.active) {
        this.balls.splice(i, 1);
        continue;
      }

      // Update ball position
      ball.update(effectiveDelta);

      // Check wall collisions
      this.checkWallCollisions(ball);

      // Check brick collisions
      this.checkBrickCollisions(ball);

      // Check pickup collisions
      this.checkPickupCollisions(ball);

      // Check bottom boundary
      if (this.checkBottomBoundary(ball)) {
        ball.despawn();
        this.balls.splice(i, 1);
      }
    }

    // Check if volley is complete
    if (this.balls.length === 0) {
      this.endVolley();
    }
  }

  /**
   * Check ball collision with walls
   */
  private checkWallCollisions(ball: Ball): void {
    const bounds = this.gridManager.getGridBounds();

    // Left wall
    if (ball.x - ball.radius < bounds.left) {
      ball.x = bounds.left + ball.radius;
      ball.reflectX();
      this.soundManager.playSfx(SoundManager.getSoundKeys().BALL_BOUNCE, 0.3);
    }

    // Right wall
    if (ball.x + ball.radius > bounds.right) {
      ball.x = bounds.right - ball.radius;
      ball.reflectX();
      this.soundManager.playSfx(SoundManager.getSoundKeys().BALL_BOUNCE, 0.3);
    }

    // Top wall
    if (ball.y - ball.radius < bounds.top) {
      ball.y = bounds.top + ball.radius;
      ball.reflectY();
      this.soundManager.playSfx(SoundManager.getSoundKeys().BALL_BOUNCE, 0.3);
    }
  }

  /**
   * Check ball collision with bricks
   */
  private checkBrickCollisions(ball: Ball): void {
    for (const [key, brick] of this.bricks.entries()) {
      const brickBounds = brick.getBounds();

      // Circle-rectangle collision
      if (this.circleRectangleCollision(ball.getBounds(), brickBounds)) {
        // Calculate collision normal
        const normal = this.getCollisionNormal(ball.getBounds(), brickBounds);
        ball.reflect(normal.x, normal.y);
        this.soundManager.playSfx(SoundManager.getSoundKeys().BRICK_HIT, 0.4);

        // Apply damage
        const destroyed = brick.takeDamage(ball.damage);
        ball.recordDamage();

        if (destroyed) {
          this.bricks.delete(key);
          this.scene.events.emit('brick:destroyed', brick);
        }

        // Only collide once per frame
        break;
      }
    }
  }

  /**
   * Circle-rectangle collision detection
   */
  private circleRectangleCollision(
    circle: { x: number; y: number; radius: number },
    rect: Phaser.Geom.Rectangle
  ): boolean {
    const closestX = Phaser.Math.Clamp(circle.x, rect.left, rect.right);
    const closestY = Phaser.Math.Clamp(circle.y, rect.top, rect.bottom);

    const distanceX = circle.x - closestX;
    const distanceY = circle.y - closestY;
    const distanceSquared = distanceX * distanceX + distanceY * distanceY;

    return distanceSquared < circle.radius * circle.radius;
  }

  /**
   * Get collision normal for bounce direction
   */
  private getCollisionNormal(
    circle: { x: number; y: number; radius: number },
    rect: Phaser.Geom.Rectangle
  ): { x: number; y: number } {
    const rectCenterX = rect.centerX;
    const rectCenterY = rect.centerY;

    const dx = circle.x - rectCenterX;
    const dy = circle.y - rectCenterY;

    // Determine which side was hit
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (absDx > absDy) {
      // Hit left or right side
      return { x: dx > 0 ? 1 : -1, y: 0 };
    } else {
      // Hit top or bottom side
      return { x: 0, y: dy > 0 ? 1 : -1 };
    }
  }

  /**
   * Check if ball reached bottom boundary
   */
  private checkBottomBoundary(ball: Ball): boolean {
    const bounds = this.gridManager.getGridBounds();
    return ball.isBelowY(bounds.bottom);
  }

  /**
   * Check ball collision with pickups
   */
  private checkPickupCollisions(ball: Ball): void {
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pickup = this.pickups[i] as Phaser.GameObjects.Arc;

      if (pickup.getData('collected')) continue;

      const distance = Phaser.Math.Distance.Between(
        ball.x,
        ball.y,
        pickup.x,
        pickup.y
      );

      if (distance < ball.radius + pickup.radius) {
        // Collect pickup
        pickup.setData('collected', true);
        this.scene.events.emit('pickup:collected', pickup.getData('type'));

        // Destroy with animation
        this.scene.tweens.add({
          targets: pickup,
          scale: 2,
          alpha: 0,
          duration: 200,
          onComplete: () => {
            pickup.destroy();
          },
        });

        this.pickups.splice(i, 1);
      }
    }
  }

  /**
   * Handle explosion damage
   */
  handleExplosion(gridPosition: { col: number; row: number }, damage: number): void {
    const neighbors = this.gridManager.getAllNeighbors(gridPosition);

    for (const neighbor of neighbors) {
      const key = `${neighbor.col},${neighbor.row}`;
      const brick = this.bricks.get(key);

      if (brick) {
        const destroyed = brick.takeDamage(damage);
        if (destroyed) {
          this.bricks.delete(key);
          this.scene.events.emit('brick:destroyed', brick);
        }
      }
    }
  }

  /**
   * End the current volley
   */
  private endVolley(): void {
    this.isVolleyActive = false;
    this.scene.events.emit('volley:complete');
  }

  /**
   * Handle pickup spawn
   */
  private onPickupSpawn(pickup: Phaser.GameObjects.GameObject): void {
    this.pickups.push(pickup);
  }

  /**
   * Check if volley is active
   */
  isActive(): boolean {
    return this.isVolleyActive;
  }

  /**
   * Get active ball count
   */
  getActiveBallCount(): number {
    return this.balls.filter(b => b.active).length;
  }

  /**
   * Cleanup
   */
  destroy(): void {
    this.scene.events.off('pickup:spawn', this.onPickupSpawn, this);
    this.balls = [];
    this.bricks.clear();
    this.pickups = [];
  }
}
