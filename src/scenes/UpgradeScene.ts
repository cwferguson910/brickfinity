import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import { UpgradeConfig } from '../types';

/**
 * UpgradeScene
 * Full-screen upgrade selection overlay
 */
export default class UpgradeScene extends Phaser.Scene {
  private upgradeChoices: UpgradeConfig[] = [];
  private selectedCallback?: (upgradeId: string) => void;

  constructor() {
    super({ key: GameConfig.SCENES.UPGRADE });
  }

  init(data: {
    choices: UpgradeConfig[];
    callback: (upgradeId: string) => void;
  }): void {
    this.upgradeChoices = data.choices;
    this.selectedCallback = data.callback;
  }

  create(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Semi-transparent overlay
    // const overlay = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
    title.setOrigin(0.5);

    // Create upgrade cards
    this.createUpgradeCards();
  }

  /**
   * Create upgrade option cards
   */
  private createUpgradeCards(): void {
    const width = this.cameras.main.width;
    const cardWidth = 220;
    const cardHeight = 280;
    const spacing = 30;
    const startX =
      width / 2 - ((cardWidth + spacing) * this.upgradeChoices.length - spacing) / 2;
    const cardY = this.cameras.main.height / 2 + 50;

    for (let i = 0; i < this.upgradeChoices.length; i++) {
      const upgrade = this.upgradeChoices[i];
      const x = startX + i * (cardWidth + spacing);

      this.createUpgradeCard(x, cardY, cardWidth, cardHeight, upgrade);
    }
  }

  /**
   * Create a single upgrade card
   */
  private createUpgradeCard(
    x: number,
    y: number,
    width: number,
    height: number,
    upgrade: UpgradeConfig
  ): void {
    // Card background
    const card = this.add.rectangle(
      x,
      y,
      width,
      height,
      GameConfig.COLORS.UI_PRIMARY,
      0.9
    );
    card.setInteractive({ useHandCursor: true });

    // Card border
    const border = this.add.rectangle(x, y, width, height);
    border.setStrokeStyle(4, 0xffffff, 0.5);

    // Upgrade name
    const name = this.add.text(x, y - height / 2 + 40, upgrade.name, {
      font: 'bold 20px monospace',
      color: '#ffffff',
      align: 'center',
      wordWrap: { width: width - 20 },
    });
    name.setOrigin(0.5);

    // Upgrade description
    const desc = this.add.text(x, y, upgrade.description, {
      font: '16px monospace',
      color: '#cccccc',
      align: 'center',
      wordWrap: { width: width - 30 },
    });
    desc.setOrigin(0.5);

    // Category badge
    const category = this.getCategoryLabel(upgrade.category);
    const badge = this.add.text(x, y + height / 2 - 30, category, {
      font: '14px monospace',
      color: '#ffffff',
      backgroundColor: '#00000088',
      padding: { x: 10, y: 5 },
    });
    badge.setOrigin(0.5);

    // Hover effects
    card.on('pointerover', () => {
      card.setFillStyle(GameConfig.COLORS.UI_PRIMARY, 1.0);
      border.setStrokeStyle(4, GameConfig.COLORS.UI_SUCCESS, 1.0);
      this.tweens.add({
        targets: [card, border, name, desc, badge],
        scale: 1.05,
        duration: 100,
      });
    });

    card.on('pointerout', () => {
      card.setFillStyle(GameConfig.COLORS.UI_PRIMARY, 0.9);
      border.setStrokeStyle(4, 0xffffff, 0.5);
      this.tweens.add({
        targets: [card, border, name, desc, badge],
        scale: 1.0,
        duration: 100,
      });
    });

    card.on('pointerup', () => {
      this.selectUpgrade(upgrade.id);
    });
  }

  /**
   * Get category display label
   */
  private getCategoryLabel(category: string): string {
    switch (category) {
      case 'SPECIAL_BALL':
        return 'SPECIAL BALL';
      case 'PASSIVE':
        return 'PASSIVE';
      case 'LAUNCHER_MOD':
        return 'LAUNCHER MOD';
      default:
        return category;
    }
  }

  /**
   * Select an upgrade
   */
  private selectUpgrade(upgradeId: string): void {
    if (this.selectedCallback) {
      this.selectedCallback(upgradeId);
    }

    // Close upgrade scene
    this.scene.stop();
  }
}
