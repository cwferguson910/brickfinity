import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import { AimAssistMode } from '../types';
import Launcher from '@entities/Launcher';

/**
 * AimController
 * Handles aiming, aim assist, and firing
 */
export default class AimController {
  private scene: Phaser.Scene;
  private launcher: Launcher;
  private aimLine: Phaser.GameObjects.Graphics;
  private currentAngle: number = 0;
  private launcherX: number = 0;
  private isDragging: boolean = false;
  private assistMode: AimAssistMode = AimAssistMode.CLASSIC;

  constructor(scene: Phaser.Scene, launcher: Launcher) {
    this.scene = scene;
    this.launcher = launcher;

    // Create aim line visual
    this.aimLine = scene.add.graphics();
    this.aimLine.setDepth(25);

    this.launcherX = launcher.x;
    this.setupInput();
  }

  /**
   * Setup input handlers
   */
  private setupInput(): void {
    // Mouse/touch input
    this.scene.input.on('pointerdown', this.onPointerDown, this);
    this.scene.input.on('pointermove', this.onPointerMove, this);
    this.scene.input.on('pointerup', this.onPointerUp, this);

    // Keyboard input (PC) - Arrow keys for launcher movement
    const cursors = this.scene.input.keyboard?.createCursorKeys();
    
    // A/D or Arrow keys for lateral movement
    this.scene.input.keyboard?.on('keydown-A', () => this.moveLauncher(-10));
    this.scene.input.keyboard?.on('keydown-D', () => this.moveLauncher(10));
    this.scene.input.keyboard?.on('keydown-LEFT', () => this.moveLauncher(-10));
    this.scene.input.keyboard?.on('keydown-RIGHT', () => this.moveLauncher(10));
    if (cursors) {
      this.scene.input.keyboard?.on('keydown-SPACE', this.onSpaceFire, this);
    }
  }

  /**
   * Handle pointer down
   */
  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    // Only allow aiming if pointer is below the grid (to avoid clicking UI or bricks)
    // Grid starts at GRID_OFFSET_Y and extends GRID_ROWS * CELL_SIZE downward
    const gridBottom = GameConfig.GRID_OFFSET_Y + (GameConfig.GRID_ROWS * GameConfig.CELL_SIZE);

    if (pointer.y < gridBottom) {
      return;
    }

    this.isDragging = true;
    this.updateAim(pointer.x, pointer.y);
  }

  /**
   * Handle pointer move
   */
  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.isDragging) return;
    this.updateAim(pointer.x, pointer.y);
  }

  /**
   * Handle pointer up (fire!)
   */
  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (!this.isDragging) return;

    this.isDragging = false;
    this.scene.events.emit('aim:fire', this.currentAngle);
    this.hideAimLine();
  }

  /**
   * Handle spacebar fire (PC)
   */
  private onSpaceFire(): void {
    if (this.currentAngle !== 0) {
      this.scene.events.emit('aim:fire', this.currentAngle);
      this.hideAimLine();
    }
  }

  /**
   * Update aim angle and visuals
   */
  private updateAim(pointerX: number, pointerY: number): void {
    const dx = pointerX - this.launcher.x;
    const dy = pointerY - this.launcher.y;

    // Calculate angle (0 = up, clockwise)
    let angle = Math.atan2(dx, -dy);

    // Apply aim assist
    angle = this.applyAimAssist(angle);

    // Clamp angle to valid range (prevent shooting downward)
    const maxAngle = Math.PI * 0.45; // 81 degrees from vertical
    angle = Phaser.Math.Clamp(angle, -maxAngle, maxAngle);

    this.currentAngle = angle;
    this.launcher.setAimAngle(angle);
    this.drawAimLine();
  }

  /**
   * Apply aim assist based on mode
   */
  private applyAimAssist(angle: number): number {
    switch (this.assistMode) {
      case AimAssistMode.CLASSIC:
        // No assist
        return angle;

      case AimAssistMode.ASSISTED:
        // Snap to 15-degree increments
        const snapAngle = (Math.PI * 15) / 180;
        return Math.round(angle / snapAngle) * snapAngle;

      case AimAssistMode.CASUAL:
        // Snap to 30-degree increments
        const casualSnapAngle = (Math.PI * 30) / 180;
        return Math.round(angle / casualSnapAngle) * casualSnapAngle;

      default:
        return angle;
    }
  }

  /**
   * Draw aim line
   */
  private drawAimLine(): void {
    this.aimLine.clear();
    this.aimLine.lineStyle(3, GameConfig.COLORS.UI_PRIMARY, 0.8);

    const lineLength = 300;
    const startX = this.launcher.x;
    const startY = this.launcher.y;
    const endX = startX + Math.sin(this.currentAngle) * lineLength;
    const endY = startY - Math.cos(this.currentAngle) * lineLength;

    this.aimLine.lineBetween(startX, startY, endX, endY);

    // Draw dots along the line
    for (let i = 1; i <= 10; i++) {
      const t = i / 10;
      const x = startX + (endX - startX) * t;
      const y = startY + (endY - startY) * t;
      this.aimLine.fillCircle(x, y, 2);
    }
  }

  /**
   * Hide aim line
   */
  private hideAimLine(): void {
    this.aimLine.clear();
  }

  /**
   * Set aim assist mode
   */
  setAssistMode(mode: AimAssistMode): void {
    this.assistMode = mode;
  }

  /**
   * Get current aim angle
   */
  getAngle(): number {
    return this.currentAngle;
  }

  /**
   * Check if currently aiming
   */
  isAiming(): boolean {
    return this.isDragging;
  }

  /**
   * Move launcher laterally
   */
  moveLauncher(deltaX: number): void {
    const gridBounds = this.scene.game.config.width as number;
    this.launcherX = Phaser.Math.Clamp(
      this.launcherX + deltaX,
      60 + 40, // Grid offset + margin
      gridBounds - 60 - 40
    );
    this.launcher.x = this.launcherX;
  }

  /**
   * Cleanup
   */
  destroy(): void {
    this.scene.input.off('pointerdown', this.onPointerDown, this);
    this.scene.input.off('pointermove', this.onPointerMove, this);
    this.scene.input.off('pointerup', this.onPointerUp, this);
    this.aimLine.destroy();
  }
}
