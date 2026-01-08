import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import { BrickType, BiomeType, GridPosition } from '../types';
import GridManager from './GridManager';
import Brick from '@entities/Brick';
import StandardBrick from '@entities/bricks/StandardBrick';
import ArmoredBrick from '@entities/bricks/ArmoredBrick';
import WeakspotBrick from '@entities/bricks/WeakspotBrick';
import ExplodingBrick from '@entities/bricks/ExplodingBrick';
import RewardBrick from '@entities/bricks/RewardBrick';
import EliteBrick from '@entities/bricks/EliteBrick';

/**
 * BrickSpawner
 * Handles brick generation and difficulty scaling
 */
export default class BrickSpawner {
  private scene: Phaser.Scene;
  private gridManager: GridManager;

  constructor(scene: Phaser.Scene, gridManager: GridManager) {
    this.scene = scene;
    this.gridManager = gridManager;
  }

  /**
   * Spawn a new row of bricks at the top
   */
  spawnRow(wave: number, biome: BiomeType): Brick[] {
    const bricks: Brick[] = [];
    const spawnWeights = this.getSpawnWeights(biome);
    const hp = this.calculateBrickHP(wave);

    // Spawn 3-7 bricks per row randomly
    const brickCount = Phaser.Math.Between(3, 7);
    const occupiedCols = new Set<number>();

    for (let i = 0; i < brickCount; i++) {
      let col: number;

      // Find unoccupied column
      do {
        col = Phaser.Math.Between(0, GameConfig.GRID_COLS - 1);
      } while (occupiedCols.has(col));

      occupiedCols.add(col);

      const gridPos: GridPosition = { col, row: 0 };
      const brickType = this.selectBrickType(spawnWeights);
      const brick = this.createBrick(brickType, gridPos, hp);

      bricks.push(brick);
    }

    return bricks;
  }

  /**
   * Calculate brick HP based on wave number
   */
  private calculateBrickHP(wave: number): number {
    return GameConfig.BASE_BRICK_HP + (wave - 1) * GameConfig.HP_INCREASE_PER_WAVE;
  }

  /**
   * Get spawn weights for brick types based on biome
   */
  private getSpawnWeights(biome: BiomeType): Record<BrickType, number> {
    switch (biome) {
      case BiomeType.BIOME_1:
        return {
          [BrickType.STANDARD]: 50,
          [BrickType.ARMORED]: 15,
          [BrickType.WEAKSPOT]: 15,
          [BrickType.EXPLODING]: 10,
          [BrickType.REWARD]: 18,
          [BrickType.ELITE]: 2,
        };

      case BiomeType.BIOME_2:
        return {
          [BrickType.STANDARD]: 40,
          [BrickType.ARMORED]: 20,
          [BrickType.WEAKSPOT]: 15,
          [BrickType.EXPLODING]: 15,
          [BrickType.REWARD]: 14,
          [BrickType.ELITE]: 3,
        };

      case BiomeType.BIOME_3:
        return {
          [BrickType.STANDARD]: 30,
          [BrickType.ARMORED]: 25,
          [BrickType.WEAKSPOT]: 15,
          [BrickType.EXPLODING]: 20,
          [BrickType.REWARD]: 6,
          [BrickType.ELITE]: 4,
        };

      default:
        return {
          [BrickType.STANDARD]: 60,
          [BrickType.ARMORED]: 10,
          [BrickType.WEAKSPOT]: 10,
          [BrickType.EXPLODING]: 10,
          [BrickType.REWARD]: 18,
          [BrickType.ELITE]: 2,
        };
    }
  }

  /**
   * Select a brick type based on weights
   */
  private selectBrickType(weights: Record<BrickType, number>): BrickType {
    const totalWeight = Object.values(weights).reduce((sum, w) => sum + w, 0);
    let random = Math.random() * totalWeight;

    for (const [type, weight] of Object.entries(weights)) {
      random -= weight;
      if (random <= 0) {
        return type as BrickType;
      }
    }

    return BrickType.STANDARD;
  }

  /**
   * Create a brick instance based on type
   */
  private createBrick(
    type: BrickType,
    gridPos: GridPosition,
    hp: number
  ): Brick {
    switch (type) {
      case BrickType.STANDARD:
        return new StandardBrick(this.scene, gridPos, hp);
      case BrickType.ARMORED:
        return new ArmoredBrick(this.scene, gridPos, hp);
      case BrickType.WEAKSPOT:
        return new WeakspotBrick(this.scene, gridPos, hp);
      case BrickType.EXPLODING:
        return new ExplodingBrick(this.scene, gridPos, hp);
      case BrickType.REWARD:
        return new RewardBrick(this.scene, gridPos, hp);
      case BrickType.ELITE:
        return new EliteBrick(this.scene, gridPos, hp);
      default:
        return new StandardBrick(this.scene, gridPos, hp);
    }
  }

  /**
   * Spawn a boss brick (multi-cell)
   */
  spawnBoss(wave: number): Brick[] {
    const bossBricks: Brick[] = [];
    const bossSize = 3; // 3x3 boss
    const hp = this.calculateBrickHP(wave) * 5; // Boss has 5x normal HP

    // Center the boss in the grid
    const startCol = Math.floor((GameConfig.GRID_COLS - bossSize) / 2);

    for (let row = 0; row < bossSize; row++) {
      for (let col = 0; col < bossSize; col++) {
        const gridPos: GridPosition = {
          col: startCol + col,
          row: row,
        };

        // Create elite bricks for boss body
        const brick = new EliteBrick(this.scene, gridPos, hp);
        brick.setData('isBoss', true);
        brick.setData('bossId', `boss_${wave}`);

        bossBricks.push(brick);
      }
    }

    return bossBricks;
  }
}
