import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import { BrickType, GridPosition } from '../types';
import GridManager from '@systems/GridManager';

/**
 * Brick
 * Base class for all brick types
 */
export default class Brick extends Phaser.GameObjects.Container {
  public brickType: BrickType;
  public hp: number;
  public maxHp: number;
  public gridPosition: GridPosition;
  public value: number; // score value

  protected background: Phaser.GameObjects.Rectangle;
  protected hpText: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    gridPos: GridPosition,
    hp: number,
    brickType: BrickType = BrickType.STANDARD
  ) {
    const pixelPos = new GridManager(scene).gridToPixel(gridPos);
    super(scene, pixelPos.x, pixelPos.y);

    this.brickType = brickType;
    this.hp = hp;
    this.maxHp = hp;
    this.gridPosition = gridPos;
    this.value = hp * GameConfig.BASE_BRICK_SCORE;

    // Create visual representation
    this.background = scene.add.rectangle(
      0,
      0,
      GameConfig.CELL_SIZE - 4,
      GameConfig.CELL_SIZE - 4,
      this.getColorForType(),
      1
    );
    this.add(this.background);

    // HP text
    this.hpText = scene.add.text(0, 0, String(this.hp), {
      font: 'bold 20px monospace',
      color: '#ffffff',
    });
    this.hpText.setOrigin(0.5);
    this.add(this.hpText);

    this.setDepth(5);
    scene.add.existing(this);
  }

  /**
   * Get color based on brick type
   */
  protected getColorForType(): number {
    switch (this.brickType) {
      case BrickType.STANDARD:
        return GameConfig.COLORS.STANDARD_BRICK;
      case BrickType.ARMORED:
        return GameConfig.COLORS.ARMORED_BRICK;
      case BrickType.WEAKSPOT:
        return GameConfig.COLORS.WEAKSPOT_BRICK;
      case BrickType.EXPLODING:
        return GameConfig.COLORS.EXPLODING_BRICK;
      case BrickType.REWARD:
        return GameConfig.COLORS.REWARD_BRICK;
      case BrickType.ELITE:
        return GameConfig.COLORS.ELITE_BRICK;
      default:
        return GameConfig.COLORS.STANDARD_BRICK;
    }
  }

  /**
   * Take damage from a ball
   * Returns true if brick is destroyed
   */
  takeDamage(damage: number): boolean {
    this.hp = Math.max(0, this.hp - damage);
    this.updateVisual();

    if (this.hp <= 0) {
      this.onDestroy();
      return true;
    }

    this.onHit();
    return false;
  }

  /**
   * Called when brick is hit but not destroyed
   */
  protected onHit(): void {
    // Flash effect
    this.scene.tweens.add({
      targets: this.background,
      alpha: 0.5,
      duration: 100,
      yoyo: true,
    });
  }

  /**
   * Called when brick is destroyed
   */
  protected onDestroy(): void {
    // Destruction animation
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 200,
      onComplete: () => {
        this.destroy();
      },
    });
  }

  /**
   * Update visual representation
   */
  protected updateVisual(): void {
    this.hpText.setText(String(this.hp));

    // Update opacity based on HP ratio
    const hpRatio = this.hp / this.maxHp;
    this.background.setAlpha(0.5 + hpRatio * 0.5);
  }

  /**
   * Move brick down by one row
   */
  advanceDown(gridManager: GridManager): void {
    this.gridPosition.row++;
    const newPos = gridManager.gridToPixel(this.gridPosition);

    this.scene.tweens.add({
      targets: this,
      y: newPos.y,
      duration: 300,
      ease: 'Cubic.easeOut',
    });
  }

  /**
   * Check if brick is at bottom line
   */
  isAtBottom(gridManager: GridManager): boolean {
    return gridManager.isAtBottomLine(this.gridPosition);
  }

  /**
   * Get bounds for collision detection
   */
  getBounds(): Phaser.Geom.Rectangle {
    const halfSize = (GameConfig.CELL_SIZE - 4) / 2;
    return new Phaser.Geom.Rectangle(
      this.x - halfSize,
      this.y - halfSize,
      GameConfig.CELL_SIZE - 4,
      GameConfig.CELL_SIZE - 4
    );
  }
}
