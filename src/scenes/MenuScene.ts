import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import { LauncherType } from '../types';
import SoundManager from '@systems/SoundManager';

/**
 * MenuScene
 * Main menu with Play, Launchers, Cosmetics, Settings, Tutorial
 */
export default class MenuScene extends Phaser.Scene {
  private soundManager!: SoundManager;
  constructor() {
    super({ key: GameConfig.SCENES.MENU });
  }

  create(): void {
    this.soundManager = new SoundManager(this);
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Title
    const title = this.add.text(width / 2, 200, 'BRICKFINITY', {
      font: 'bold 64px monospace',
      color: '#ffffff',
    });
    title.setOrigin(0.5);

    // Subtitle
    const subtitle = this.add.text(width / 2, 280, 'Infinite Brick Breaking', {
      font: '24px monospace',
      color: '#aaaaaa',
    });
    subtitle.setOrigin(0.5);

    // Menu buttons
    const buttonY = 450;
    const buttonSpacing = 80;

    this.createButton(width / 2, buttonY, 'PLAY', () => {
      this.startGame(LauncherType.STANDARD);
    });

    this.createButton(width / 2, buttonY + buttonSpacing, 'LAUNCHERS', () => {
      // TODO: Implement launcher selection screen
      console.log('Launchers menu - Coming soon');
    });

    this.createButton(width / 2, buttonY + buttonSpacing * 2, 'SETTINGS', () => {
      // TODO: Implement settings screen
      console.log('Settings menu - Coming soon');
    });

    this.createButton(width / 2, buttonY + buttonSpacing * 3, 'TUTORIAL', () => {
      // TODO: Implement tutorial
      console.log('Tutorial - Coming soon');
    });

    // Version text
    const versionText = this.add.text(width / 2, height - 30, 'v1.0.0 - MVP', {
      font: '14px monospace',
      color: '#666666',
    });
    versionText.setOrigin(0.5);
  }

  private createButton(
    x: number,
    y: number,
    label: string,
    callback: () => void
  ): void {
    const button = this.add.rectangle(
      x,
      y,
      400,
      60,
      GameConfig.COLORS.UI_PRIMARY,
      0.8
    );
    button.setInteractive({ useHandCursor: true });

    const buttonText = this.add.text(x, y, label, {
      font: 'bold 24px monospace',
      color: '#ffffff',
    });
    buttonText.setOrigin(0.5);

    // Hover effects
    button.on('pointerover', () => {
      button.setFillStyle(GameConfig.COLORS.UI_PRIMARY, 1.0);
      buttonText.setScale(1.05);
    });

    button.on('pointerout', () => {
      button.setFillStyle(GameConfig.COLORS.UI_PRIMARY, 0.8);
      buttonText.setScale(1.0);
    });

    button.on('pointerdown', () => {
      buttonText.setScale(0.95);
    });

    button.on('pointerup', () => {
      buttonText.setScale(1.05);
      this.soundManager.playSfx(SoundManager.getSoundKeys().UI_CLICK);
      callback();
    });
  }

  private startGame(launcher: LauncherType): void {
    // Pass selected launcher to game scene
    this.scene.start(GameConfig.SCENES.GAME, { launcher });
  }
}
