import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import BootScene from '@scenes/BootScene';
import MenuScene from '@scenes/MenuScene';
import GameScene from '@scenes/GameScene';
import UpgradeScene from '@scenes/UpgradeScene';
import GameOverScene from '@scenes/GameOverScene';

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
    width: GameConfig.GAME_WIDTH,
    height: GameConfig.GAME_HEIGHT,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 }, // No gravity - we use custom physics
      debug: false,
    },
  },
  scene: [BootScene, MenuScene, GameScene, UpgradeScene, GameOverScene],
  fps: {
    target: GameConfig.TARGET_FPS,
    forceSetTimeOut: false,
  },
  render: {
    pixelArt: false,
    antialias: true,
  },
  dom: {
    createContainer: false,
  },
};

// Initialize the game
const game = new Phaser.Game(config);

// Expose game instance globally for debugging (optional)
// @ts-ignore
if (typeof import.meta !== 'undefined' && import.meta.env?.DEV) {
  (window as any).game = game;
}

export default game;
