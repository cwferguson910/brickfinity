import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import { LauncherType, RunState, BiomeType } from '@types/index';

/**
 * GameScene
 * Core gameplay scene - turn-based brick breaker
 */
export default class GameScene extends Phaser.Scene {
  private runState!: RunState;

  constructor() {
    super({ key: GameConfig.SCENES.GAME });
  }

  init(data: { launcher: LauncherType }): void {
    // Initialize run state
    this.runState = {
      wave: 1,
      score: 0,
      targetScore: 100, // Initial target
      ballCount: 1, // Start with 1 ball
      launcher: data.launcher || LauncherType.STANDARD,
      launcherEvolution: null,
      upgrades: [],
      currentBiome: BiomeType.BIOME_1,
    };
  }

  create(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Background
    this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      GameConfig.COLORS.BACKGROUND
    );

    // Draw grid (placeholder)
    this.drawGrid();

    // HUD
    this.createHUD();

    // Placeholder text
    const placeholder = this.add.text(
      width / 2,
      height / 2,
      'GameScene\n\nGrid & Physics System\nComing Next...',
      {
        font: '32px monospace',
        color: '#ffffff',
        align: 'center',
      }
    );
    placeholder.setOrigin(0.5);

    // ESC to return to menu (for testing)
    this.input.keyboard?.on('keydown-ESC', () => {
      this.scene.start(GameConfig.SCENES.MENU);
    });
  }

  private drawGrid(): void {
    const graphics = this.add.graphics();
    graphics.lineStyle(1, GameConfig.COLORS.GRID_LINE, 0.3);

    const gridWidth = GameConfig.GRID_COLS * GameConfig.CELL_SIZE;
    const gridHeight = GameConfig.GRID_ROWS * GameConfig.CELL_SIZE;
    const offsetX = GameConfig.GRID_OFFSET_X;
    const offsetY = GameConfig.GRID_OFFSET_Y;

    // Vertical lines
    for (let col = 0; col <= GameConfig.GRID_COLS; col++) {
      const x = offsetX + col * GameConfig.CELL_SIZE;
      graphics.lineBetween(x, offsetY, x, offsetY + gridHeight);
    }

    // Horizontal lines
    for (let row = 0; row <= GameConfig.GRID_ROWS; row++) {
      const y = offsetY + row * GameConfig.CELL_SIZE;
      graphics.lineBetween(offsetX, y, offsetX + gridWidth, y);
    }

    graphics.strokePath();
  }

  private createHUD(): void {
    const width = this.cameras.main.width;

    // Score display (top)
    const scoreText = this.add.text(width / 2, 40, 'Score: 0', {
      font: 'bold 28px monospace',
      color: '#ffffff',
    });
    scoreText.setOrigin(0.5);

    // Target display
    const targetText = this.add.text(width / 2, 80, 'Target: 100', {
      font: '20px monospace',
      color: '#aaaaaa',
    });
    targetText.setOrigin(0.5);

    // Wave display
    const waveText = this.add.text(width / 2, 120, 'Wave 1', {
      font: '20px monospace',
      color: '#ffffff',
    });
    waveText.setOrigin(0.5);

    // Ball count
    const ballCountText = this.add.text(width / 2, 150, 'Balls: 1', {
      font: '18px monospace',
      color: GameConfig.COLORS.UI_SUCCESS,
    });
    ballCountText.setOrigin(0.5);

    // Back button (top-left)
    const backButton = this.add.text(20, 20, '← MENU', {
      font: '18px monospace',
      color: '#aaaaaa',
    });
    backButton.setInteractive({ useHandCursor: true });
    backButton.on('pointerup', () => {
      this.scene.start(GameConfig.SCENES.MENU);
    });
    backButton.on('pointerover', () => {
      backButton.setColor('#ffffff');
    });
    backButton.on('pointerout', () => {
      backButton.setColor('#aaaaaa');
    });
  }

  update(time: number, delta: number): void {
    // Game loop will be implemented with grid/physics system
  }
}
