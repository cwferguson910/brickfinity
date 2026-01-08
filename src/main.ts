import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import BootScene from '@scenes/BootScene';
import MenuScene from '@scenes/MenuScene';
import GameScene from '@scenes/GameScene';

/**
 * Main entry point for Brickfinity
 * Initializes Phaser game with portrait orientation
 */

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: GameConfig.GAME_WIDTH,
  height: GameConfig.GAME_HEIGHT,
  parent: 'game-container',
  backgroundColor: GameConfig.COLORS.BACKGROUND,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 }, // No gravity - we use custom physics
      debug: false,
    },
  },
  scene: [BootScene, MenuScene, GameScene],
  fps: {
    target: GameConfig.TARGET_FPS,
    forceSetTimeOut: false,
  },
  render: {
    pixelArt: false,
    antialias: true,
  },
};

// Initialize the game
const game = new Phaser.Game(config);

// Expose game instance globally for debugging (optional)
if (import.meta.env.DEV) {
  (window as any).game = game;
}

export default game;
