import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';

/**
 * BootScene
 * Loads initial assets and transitions to MenuScene
 */
export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: GameConfig.SCENES.BOOT });
  }

  preload(): void {
    // Create loading bar
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50);

    const loadingText = this.add.text(width / 2, height / 2 - 50, 'Loading...', {
      font: '20px monospace',
      color: '#ffffff',
    });
    loadingText.setOrigin(0.5, 0.5);

    const percentText = this.add.text(width / 2, height / 2, '0%', {
      font: '18px monospace',
      color: '#ffffff',
    });
    percentText.setOrigin(0.5, 0.5);

    // Loading events
    this.load.on('progress', (value: number) => {
      percentText.setText(`${Math.floor(value * 100)}%`);
      progressBar.clear();
      progressBar.fillStyle(GameConfig.COLORS.UI_PRIMARY, 1);
      progressBar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
      percentText.destroy();
    });

    // TODO: Load actual assets here when available
    // For now, we'll proceed without assets (using graphics)
  }

  create(): void {
    // Transition to menu after a brief moment
    this.time.delayedCall(500, () => {
      this.scene.start(GameConfig.SCENES.MENU);
    });
  }
}
