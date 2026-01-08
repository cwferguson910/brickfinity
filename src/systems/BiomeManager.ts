import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import { BiomeType } from '../types';

/**
 * BiomeManager
 * Manages biome transitions and visual theming
 */
export default class BiomeManager {
  private scene: Phaser.Scene;
  private currentBiome: BiomeType;
  private background: Phaser.GameObjects.Rectangle;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.currentBiome = BiomeType.BIOME_1;

    // Create background
    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;

    this.background = scene.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      this.getBiomeColor(this.currentBiome)
    );
    this.background.setDepth(0);
  }

  /**
   * Get biome for a given wave
   */
  getBiomeForWave(wave: number): BiomeType {
    if (wave <= 10) return BiomeType.BIOME_1;
    if (wave <= 20) return BiomeType.BIOME_2;
    return BiomeType.BIOME_3;
  }

  /**
   * Update biome based on wave
   */
  updateBiome(wave: number): boolean {
    const newBiome = this.getBiomeForWave(wave);

    if (newBiome !== this.currentBiome) {
      this.transitionToBiome(newBiome);
      return true;
    }

    return false;
  }

  /**
   * Transition to new biome
   */
  private transitionToBiome(biome: BiomeType): void {
    const oldBiome = this.currentBiome;
    this.currentBiome = biome;

    // Animate background color transition
    this.scene.tweens.add({
      targets: this.background,
      fillColor: this.getBiomeColor(biome),
      duration: 1000,
      ease: 'Cubic.easeInOut',
    });

    // Emit biome change event
    this.scene.events.emit('biome:changed', {
      old: oldBiome,
      new: biome,
    });

    // Show biome name
    this.showBiomeName(this.getBiomeName(biome));
  }

  /**
   * Get biome background color
   */
  private getBiomeColor(biome: BiomeType): number {
    switch (biome) {
      case BiomeType.BIOME_1:
        return 0x1a1a2e; // Dark blue
      case BiomeType.BIOME_2:
        return 0x2e1a1a; // Dark red
      case BiomeType.BIOME_3:
        return 0x1a2e1a; // Dark green
      default:
        return GameConfig.COLORS.BACKGROUND;
    }
  }

  /**
   * Get biome display name
   */
  private getBiomeName(biome: BiomeType): string {
    switch (biome) {
      case BiomeType.BIOME_1:
        return 'Void Depths';
      case BiomeType.BIOME_2:
        return 'Ember Core';
      case BiomeType.BIOME_3:
        return 'Crystal Abyss';
      default:
        return 'Unknown';
    }
  }

  /**
   * Show biome name on screen
   */
  private showBiomeName(name: string): void {
    const width = this.scene.cameras.main.width;
    const height = this.scene.cameras.main.height;

    const text = this.scene.add.text(width / 2, height / 2, name, {
      font: 'bold 48px monospace',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
    });
    text.setOrigin(0.5);
    text.setAlpha(0);
    text.setDepth(100);

    // Fade in and out
    this.scene.tweens.add({
      targets: text,
      alpha: 1,
      duration: 500,
      yoyo: true,
      hold: 1500,
      onComplete: () => {
        text.destroy();
      },
    });
  }

  /**
   * Get current biome
   */
  getCurrentBiome(): BiomeType {
    return this.currentBiome;
  }

  /**
   * Get biome description
   */
  getBiomeDescription(biome: BiomeType): string {
    switch (biome) {
      case BiomeType.BIOME_1:
        return 'The beginning - Learn the patterns';
      case BiomeType.BIOME_2:
        return 'Rising heat - More armored and explosive bricks';
      case BiomeType.BIOME_3:
        return 'The final test - Maximum difficulty';
      default:
        return '';
    }
  }
}
