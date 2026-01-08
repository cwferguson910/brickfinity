import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import { LauncherType } from '../types';

/**
 * GameOverScene
 * Run summary and restart options
 */
export default class GameOverScene extends Phaser.Scene {
  private runData: {
    wave: number;
    score: number;
    targetScore: number;
    launcher: LauncherType;
    upgradeCount: number;
  } | null = null;

  constructor() {
    super({ key: GameConfig.SCENES.GAMEOVER });
  }

  init(data: {
    wave: number;
    score: number;
    targetScore: number;
    launcher: LauncherType;
    upgradeCount: number;
  }): void {
    this.runData = data;
  }

  create(): void {
    if (!this.runData) return;

    const width = this.cameras.main.width;
    const height = this.cameras.main.height;


    // Game Over title
    const title = this.add.text(width / 2, 150, 'RUN COMPLETE', {
      font: 'bold 56px monospace',
      color: '#ffffff',
    });
    title.setOrigin(0.5);

    // Stats
    const statsY = 300;
    const statsSpacing = 60;

    this.createStatLine(
      width / 2,
      statsY,
      'Wave Reached',
      String(this.runData.wave)
    );

    this.createStatLine(
      width / 2,
      statsY + statsSpacing,
      'Final Score',
      String(this.runData.score)
    );

    this.createStatLine(
      width / 2,
      statsY + statsSpacing * 2,
      'Target Score',
      String(this.runData.targetScore)
    );

    const shortfall = this.runData.targetScore - this.runData.score;
    if (shortfall > 0) {
      this.createStatLine(
        width / 2,
        statsY + statsSpacing * 3,
        'Shortfall',
        String(shortfall),
        GameConfig.COLORS.UI_DANGER
      );
    }

    this.createStatLine(
      width / 2,
      statsY + statsSpacing * 4,
      'Upgrades Collected',
      String(this.runData.upgradeCount)
    );

    // Buttons
    const buttonY = height - 200;

    this.createButton(width / 2 - 120, buttonY, 'RETRY', () => {
      this.scene.start(GameConfig.SCENES.GAME, {
        launcher: this.runData?.launcher || LauncherType.STANDARD,
      });
    });

    this.createButton(width / 2 + 120, buttonY, 'MENU', () => {
      this.scene.start(GameConfig.SCENES.MENU);
    });
  }

  /**
   * Create a stat line
   */
  private createStatLine(
    x: number,
    y: number,
    label: string,
    value: string,
    color: number = 0xffffff
  ): void {
    const labelText = this.add.text(x - 150, y, label + ':', {
      font: '24px monospace',
      color: '#aaaaaa',
    });
    labelText.setOrigin(1, 0.5);

    const valueText = this.add.text(x - 140, y, value, {
      font: 'bold 28px monospace',
      color: '#' + color.toString(16).padStart(6, '0'),
    });
    valueText.setOrigin(0, 0.5);
  }

  /**
   * Create a button
   */
  private createButton(
    x: number,
    y: number,
    label: string,
    callback: () => void
  ): void {
    const button = this.add.rectangle(
      x,
      y,
      200,
      60,
      GameConfig.COLORS.UI_PRIMARY,
      0.9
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
      buttonText.setScale(1.1);
    });

    button.on('pointerout', () => {
      button.setFillStyle(GameConfig.COLORS.UI_PRIMARY, 0.9);
      buttonText.setScale(1.0);
    });

    button.on('pointerup', () => {
      callback();
    });
  }
}
