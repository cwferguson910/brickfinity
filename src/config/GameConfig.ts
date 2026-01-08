/**
 * Game Configuration
 * Central location for all game constants
 */

export const GameConfig = {
  // Display
  GAME_WIDTH: 720,
  GAME_HEIGHT: 1280,

  // Grid
  GRID_COLS: 10,
  GRID_ROWS: 20,
  CELL_SIZE: 60, // 600px width (10 cols * 60px)
  GRID_OFFSET_X: 60, // Center the grid horizontally
  GRID_OFFSET_Y: 200, // Offset from top for UI

  // Ball Physics
  BALL_BASE_RADIUS: 8,
  BALL_BASE_SPEED: 600,
  BALL_MAX_BOUNCES: 100,
  BALL_STALL_TIMEOUT: 3000, // milliseconds without damage

  // Launcher
  LAUNCHER_Y: 1150, // Near bottom of screen
  LAUNCHER_SIZE: 80,
  FIRE_RATE_DELAY: 50, // milliseconds between ball launches

  // Gameplay
  CHECKPOINT_INTERVAL: 5, // waves between checkpoints
  BOSS_WAVES: [10, 20, 30],
  TOTAL_BIOMES: 3,
  WAVES_PER_BIOME: 10,

  // Scoring
  BASE_BRICK_SCORE: 10,
  SCORE_MULTIPLIER_PER_WAVE: 1.1,
  TARGET_SCORE_MULTIPLIER: 1.5,

  // Upgrades
  UPGRADE_INTERVAL: 5, // waves between upgrades
  UPGRADE_CHOICES: 3,
  MAX_UPGRADE_STACK: 5,

  // Difficulty Scaling
  BASE_BRICK_HP: 5,
  HP_INCREASE_PER_WAVE: 2,

  // Performance
  TARGET_FPS: 60,
  FAST_FORWARD_SPEED: 3,

  // Colors (placeholders)
  COLORS: {
    BACKGROUND: 0x1a1a2e,
    GRID_LINE: 0x16213e,

    // Brick types
    STANDARD_BRICK: 0x4a90e2,
    ARMORED_BRICK: 0x8b8b8b,
    WEAKSPOT_BRICK: 0xe74c3c,
    EXPLODING_BRICK: 0xe67e22,
    REWARD_BRICK: 0xf1c40f,
    ELITE_BRICK: 0x9b59b6,

    // UI
    UI_PRIMARY: 0x4a90e2,
    UI_SUCCESS: 0x2ecc71,
    UI_WARNING: 0xf39c12,
    UI_DANGER: 0xe74c3c,

    // Balls
    BALL_NORMAL: 0xffffff,
    BALL_CHAIN: 0x3498db,
    BALL_SPLASH: 0xe67e22,
    BALL_PIERCE: 0x9b59b6,
    BALL_BURN: 0xe74c3c,
    BALL_FREEZE: 0x00d4ff,
    BALL_CRIT: 0xf1c40f,
  },

  // Scene Keys
  SCENES: {
    BOOT: 'BootScene',
    MENU: 'MenuScene',
    GAME: 'GameScene',
    UPGRADE: 'UpgradeScene',
    GAMEOVER: 'GameOverScene',
  },
} as const;
