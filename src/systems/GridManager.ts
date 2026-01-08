import { GameConfig } from '@config/GameConfig';
import { GridPosition, PixelPosition } from '../types';

/**
 * GridManager
 * Manages the 10x20 grid system, coordinate conversions, and row advancement
 */
export default class GridManager {
  private _scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * Convert grid position to pixel coordinates (center of cell)
   */
  gridToPixel(gridPos: GridPosition): PixelPosition {
    const x =
      GameConfig.GRID_OFFSET_X +
      gridPos.col * GameConfig.CELL_SIZE +
      GameConfig.CELL_SIZE / 2;
    const y =
      GameConfig.GRID_OFFSET_Y +
      gridPos.row * GameConfig.CELL_SIZE +
      GameConfig.CELL_SIZE / 2;

    return { x, y };
  }

  /**
   * Convert pixel coordinates to grid position
   */
  pixelToGrid(pixelPos: PixelPosition): GridPosition {
    const col = Math.floor(
      (pixelPos.x - GameConfig.GRID_OFFSET_X) / GameConfig.CELL_SIZE
    );
    const row = Math.floor(
      (pixelPos.y - GameConfig.GRID_OFFSET_Y) / GameConfig.CELL_SIZE
    );

    return { col, row };
  }

  /**
   * Check if a grid position is valid (within bounds)
   */
  isValidPosition(gridPos: GridPosition): boolean {
    return (
      gridPos.col >= 0 &&
      gridPos.col < GameConfig.GRID_COLS &&
      gridPos.row >= 0 &&
      gridPos.row < GameConfig.GRID_ROWS
    );
  }

  /**
   * Check if a grid position is at the bottom line
   */
  isAtBottomLine(gridPos: GridPosition): boolean {
    return gridPos.row >= GameConfig.GRID_ROWS - 1;
  }

  /**
   * Get neighboring grid positions (up, down, left, right)
   */
  getNeighbors(gridPos: GridPosition): GridPosition[] {
    const neighbors: GridPosition[] = [];
    const directions = [
      { col: 0, row: -1 }, // up
      { col: 0, row: 1 }, // down
      { col: -1, row: 0 }, // left
      { col: 1, row: 0 }, // right
    ];

    for (const dir of directions) {
      const neighbor = {
        col: gridPos.col + dir.col,
        row: gridPos.row + dir.row,
      };
      if (this.isValidPosition(neighbor)) {
        neighbors.push(neighbor);
      }
    }

    return neighbors;
  }

  /**
   * Get all neighbors including diagonals (8 directions)
   */
  getAllNeighbors(gridPos: GridPosition): GridPosition[] {
    const neighbors: GridPosition[] = [];
    const directions = [
      { col: -1, row: -1 }, // top-left
      { col: 0, row: -1 }, // top
      { col: 1, row: -1 }, // top-right
      { col: -1, row: 0 }, // left
      { col: 1, row: 0 }, // right
      { col: -1, row: 1 }, // bottom-left
      { col: 0, row: 1 }, // bottom
      { col: 1, row: 1 }, // bottom-right
    ];

    for (const dir of directions) {
      const neighbor = {
        col: gridPos.col + dir.col,
        row: gridPos.row + dir.row,
      };
      if (this.isValidPosition(neighbor)) {
        neighbors.push(neighbor);
      }
    }

    return neighbors;
  }

  /**
   * Calculate distance between two grid positions
   */
  getDistance(pos1: GridPosition, pos2: GridPosition): number {
    const dx = pos2.col - pos1.col;
    const dy = pos2.row - pos1.row;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Get grid boundaries in pixel coordinates
   */
  getGridBounds(): { left: number; right: number; top: number; bottom: number } {
    return {
      left: GameConfig.GRID_OFFSET_X,
      right: GameConfig.GRID_OFFSET_X + GameConfig.GRID_COLS * GameConfig.CELL_SIZE,
      top: GameConfig.GRID_OFFSET_Y,
      bottom: GameConfig.GRID_OFFSET_Y + GameConfig.GRID_ROWS * GameConfig.CELL_SIZE,
    };
  }

  /**
   * Check if pixel position is within grid bounds
   */
  isWithinGrid(pixelPos: PixelPosition): boolean {
    const bounds = this.getGridBounds();
    return (
      pixelPos.x >= bounds.left &&
      pixelPos.x <= bounds.right &&
      pixelPos.y >= bounds.top &&
      pixelPos.y <= bounds.bottom
    );
  }

  /**
   * Get the center of the grid in pixel coordinates
   */
  getGridCenter(): PixelPosition {
    return {
      x: GameConfig.GRID_OFFSET_X + (GameConfig.GRID_COLS * GameConfig.CELL_SIZE) / 2,
      y: GameConfig.GRID_OFFSET_Y + (GameConfig.GRID_ROWS * GameConfig.CELL_SIZE) / 2,
    };
  }

  /**
   * Get the bottom center of the grid (launcher position)
   */
  getBottomCenter(): PixelPosition {
    return {
      x: GameConfig.GRID_OFFSET_X + (GameConfig.GRID_COLS * GameConfig.CELL_SIZE) / 2,
      y: GameConfig.LAUNCHER_Y,
    };
  }
}
