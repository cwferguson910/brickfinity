import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import { LauncherType, RunState, BiomeType } from '../types';
import GridManager from '@systems/GridManager';
import PhysicsManager from '@systems/PhysicsManager';
import BrickSpawner from '@systems/BrickSpawner';
import ScoreManager from '@systems/ScoreManager';
import UpgradeManager from '@systems/UpgradeManager';
import BiomeManager from '@systems/BiomeManager';
import AimController from '@systems/AimController';
import Launcher from '@entities/Launcher';
import StandardLauncher from '@entities/launchers/StandardLauncher';
import MicrostreamLauncher from '@entities/launchers/MicrostreamLauncher';
import HeavyshotLauncher from '@entities/launchers/HeavyshotLauncher';
import ArcLauncher from '@entities/launchers/ArcLauncher';
import ReboundLauncher from '@entities/launchers/ReboundLauncher';
import MagnetLauncher from '@entities/launchers/MagnetLauncher';
import Brick from '@entities/Brick';
import SaveManager from '@utils/SaveManager';
import UnlockManager from '@systems/UnlockManager';
import SoundManager from '@systems/SoundManager';

/**
 * GameScene
 * Core gameplay scene - fully integrated turn-based brick breaker
 */
export default class GameScene extends Phaser.Scene {
  // Systems
  private gridManager!: GridManager;
  private physicsManager!: PhysicsManager;
  private brickSpawner!: BrickSpawner;
  private scoreManager!: ScoreManager;
  private upgradeManager!: UpgradeManager;
  private biomeManager!: BiomeManager;
  private aimController!: AimController;
  private soundManager!: SoundManager;

  // Game state
  private runState!: RunState;
  private launcher!: Launcher;
  private bricks: Map<string, Brick> = new Map();
  private isVolleyActive: boolean = false;
  private fastForward: boolean = false;

  // UI Elements
  private scoreText!: Phaser.GameObjects.Text;
  private targetText!: Phaser.GameObjects.Text;
  private waveText!: Phaser.GameObjects.Text;
  private ballCountText!: Phaser.GameObjects.Text;
  private paceText!: Phaser.GameObjects.Text;
  private fastForwardButton!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: GameConfig.SCENES.GAME });
  }

  init(data: { launcher: LauncherType }): void {
    // Initialize run state
    this.runState = {
      wave: 1,
      score: 0,
      targetScore: 100,
      ballCount: 1,
      launcher: data.launcher || LauncherType.STANDARD,
      launcherEvolution: null,
      upgrades: [],
      currentBiome: BiomeType.BIOME_1,
    };

    SaveManager.incrementRuns();
  }

  create(): void {
    // Initialize systems
    this.gridManager = new GridManager(this);
    this.physicsManager = new PhysicsManager(this, this.gridManager);
    this.brickSpawner = new BrickSpawner(this, this.gridManager);
    this.scoreManager = new ScoreManager(this);
    this.upgradeManager = new UpgradeManager(this);
    this.biomeManager = new BiomeManager(this);
    this.soundManager = new SoundManager(this);

    // Create launcher
    const launcherPos = this.gridManager.getBottomCenter();
    this.launcher = this.createLauncher(this.runState.launcher, launcherPos.x, launcherPos.y);

    // Create aim controller
    this.aimController = new AimController(this, this.launcher);

    // Setup UI
    this.createHUD();
    this.drawGrid();

    // Setup event listeners
    this.setupEvents();

    // Spawn initial bricks
    this.spawnBricks();
  }

  /**
   * Create launcher instance
   */
  private createLauncher(type: LauncherType, x: number, y: number): Launcher {
    switch (type) {
      case LauncherType.MICROSTREAM:
        return new MicrostreamLauncher(this, x, y);
      case LauncherType.HEAVYSHOT:
        return new HeavyshotLauncher(this, x, y);
      case LauncherType.ARC:
        return new ArcLauncher(this, x, y);
      case LauncherType.REBOUND:
        return new ReboundLauncher(this, x, y);
      case LauncherType.MAGNET:
        return new MagnetLauncher(this, x, y);
      default:
        return new StandardLauncher(this, x, y);
    }
  }

  /**
   * Setup event listeners
   */
  private setupEvents(): void {
    // Aim controller
    this.events.on('aim:fire', this.onFire, this);

    // Physics events
    this.events.on('volley:complete', this.onVolleyComplete, this);
    this.events.on('brick:destroyed', this.onBrickDestroyed, this);
    this.events.on('brick:explosion', this.onBrickExplosion, this);
    this.events.on('pickup:collected', this.onPickupCollected, this);

    // Score events
    this.events.on('score:updated', this.updateScoreUI, this);
    this.events.on('wave:updated', this.updateWaveUI, this);
    this.events.on('checkpoint:passed', this.onCheckpointPassed, this);
    this.events.on('checkpoint:failed', this.onCheckpointFailed, this);

    // ESC to menu
    this.input.keyboard?.on('keydown-ESC', () => {
      this.scene.start(GameConfig.SCENES.MENU);
    });
  }

  /**
   * Fire balls
   */
  private onFire(angle: number): void {
    if (this.isVolleyActive) return;

    this.isVolleyActive = true;
    this.soundManager.playSfx(SoundManager.getSoundKeys().BALL_LAUNCH);

    // Get special ball effects from upgrades
    const specialBallEffects = this.upgradeManager.getSpecialBallEffects();

    // Fire balls with delay
    const fireDelay =
      GameConfig.FIRE_RATE_DELAY /
      this.launcher.config.fireRateMultiplier /
      this.upgradeManager.getFireRateMultiplier();

    for (let i = 0; i < this.runState.ballCount; i++) {
      this.time.delayedCall(i * fireDelay, () => {
        const balls = this.launcher.fireBalls(1, angle, specialBallEffects);

        // Start physics simulation
        this.physicsManager.startVolley(balls, this.bricks, this.fastForward);
      });
    }
  }

  /**
   * Volley complete - advance wave
   */
  private onVolleyComplete(): void {
    this.isVolleyActive = false;

    // Move all bricks down
    this.advanceGrid();

    // Current wave just completed
    const completedWave = this.scoreManager.getWave();

    // Check if we just completed a checkpoint wave (5, 10, 15, etc.)
    if (completedWave % GameConfig.CHECKPOINT_INTERVAL === 0) {
      // Evaluate checkpoint - this will emit checkpoint:passed or checkpoint:failed
      this.scoreManager.evaluateCheckpoint();
      // Event handlers will handle progression
      return;
    }

    // Not a checkpoint - just advance to next wave
    this.advanceToNextWave();
  }

  /**
   * Advance to the next wave (used for non-checkpoint progression)
   */
  private advanceToNextWave(): void {
    // Increment wave counter
    this.scoreManager.incrementWave();
    const nextWave = this.scoreManager.getWave();

    // If we just moved into a new checkpoint period, update the target
    if ((nextWave - 1) % GameConfig.CHECKPOINT_INTERVAL === 0 && nextWave > 1) {
      this.scoreManager.updateTargetForNewPeriod();
    }

    // Check if next wave should show upgrades
    if (nextWave % GameConfig.UPGRADE_INTERVAL === 0 && nextWave % GameConfig.CHECKPOINT_INTERVAL !== 0) {
      // Show upgrade screen (but not if it's also a checkpoint wave)
      this.showUpgradeScreen();
    } else {
      // Spawn next wave
      this.nextWave();
    }
  }

  /**
   * Advance grid (move bricks down and apply pressure)
   */
  private advanceGrid(): void {
    // Move all bricks down
    for (const [, brick] of this.bricks.entries()) {
      brick.advanceDown(this.gridManager);

      // Check for bottom line pressure
      if (brick.isAtBottom(this.gridManager)) {
        this.scoreManager.applyBrickPressure(brick.value);
      }
    }
  }

  /**
   * Proceed to next wave
   */
  private nextWave(): void {
    // Check for biome change
    this.biomeManager.updateBiome(this.scoreManager.getWave());

    // Check for boss wave
    if (GameConfig.BOSS_WAVES.includes(this.scoreManager.getWave())) {
      this.spawnBoss();
    } else {
      this.spawnBricks();
    }
  }

  /**
   * Spawn regular bricks
   */
  private spawnBricks(): void {
    const newBricks = this.brickSpawner.spawnRow(
      this.scoreManager.getWave(),
      this.biomeManager.getCurrentBiome()
    );

    for (const brick of newBricks) {
      const key = `${brick.gridPosition.col},${brick.gridPosition.row}`;
      this.bricks.set(key, brick);
    }
  }

  /**
   * Spawn boss
   */
  private spawnBoss(): void {
    const bossBricks = this.brickSpawner.spawnBoss(this.scoreManager.getWave());

    for (const brick of bossBricks) {
      const key = `${brick.gridPosition.col},${brick.gridPosition.row}`;
      this.bricks.set(key, brick);
    }
  }

  /**
   * Brick destroyed
   */
  private onBrickDestroyed(brick: Brick): void {
    // Add score
    this.scoreManager.addScore(brick.value);
    this.soundManager.playSfx(SoundManager.getSoundKeys().BRICK_DESTROY, 0.5);
  }

  /**
   * Brick explosion
   */
  private onBrickExplosion(data: { gridPosition: {col: number; row: number}; damage: number }): void {
    this.physicsManager.handleExplosion(data.gridPosition, data.damage);
  }

  /**
   * Pickup collected
   */
  private onPickupCollected(type: string): void {
    if (type === 'addBall') {
      this.soundManager.playSfx(SoundManager.getSoundKeys().PICKUP_COLLECT);
      this.runState.ballCount++;
      this.updateBallCountUI();
    }
  }

  /**
   * Show upgrade screen
   */
  private showUpgradeScreen(): void {
    const choices = this.upgradeManager.getUpgradeChoices();

    this.scene.launch(GameConfig.SCENES.UPGRADE, {
      choices,
      callback: (upgradeId: string) => {
        this.soundManager.playSfx(SoundManager.getSoundKeys().UPGRADE_SELECT);
        this.upgradeManager.addUpgrade(upgradeId);
        this.nextWave();
      },
    });
  }

  /**
   * Checkpoint passed
   */
  private onCheckpointPassed(): void {
    // Show message
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    this.soundManager.playSfx(SoundManager.getSoundKeys().CHECKPOINT_PASS);
    const text = this.add.text(width / 2, height / 2, 'CHECKPOINT PASSED!', {
      font: 'bold 48px monospace',
      color: '#00ff00',
      stroke: '#000000',
      strokeThickness: 4,
    });
    text.setOrigin(0.5);
    text.setDepth(100);

    this.tweens.add({
      targets: text,
      alpha: 0,
      duration: 1500,
      onComplete: () => {
        text.destroy();
        // Advance to next wave after checkpoint
        this.advanceToNextWave();
      },
    });
  }

  /**
   * Checkpoint failed - game over
   */
  private onCheckpointFailed(data: { wave: number; score: number; target: number }): void {
    // Check for unlocks
    this.soundManager.playSfx(SoundManager.getSoundKeys().CHECKPOINT_FAIL);
    // const unlocks = UnlockManager.checkUnlocks(data.wave, data.score);
    SaveManager.updateHighScore(data.score);

    // Show game over screen
    this.scene.start(GameConfig.SCENES.GAMEOVER, {
      wave: data.wave,
      score: data.score,
      targetScore: data.target,
      launcher: this.runState.launcher,
      upgradeCount: this.upgradeManager.getTotalUpgradeCount(),
    });
  }

  /**
   * Draw grid
   */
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
    graphics.setDepth(1);
  }

  /**
   * Create HUD
   */
  private createHUD(): void {
    const width = this.cameras.main.width;

    // Score
    this.scoreText = this.add.text(width / 2, 40, 'Score: 0', {
      font: 'bold 28px monospace',
      color: '#ffffff',
    });
    this.scoreText.setOrigin(0.5);
    this.scoreText.setDepth(50);

    // Target
    this.targetText = this.add.text(width / 2, 75, 'Target: 100', {
      font: '20px monospace',
      color: '#aaaaaa',
    });
    this.targetText.setOrigin(0.5);
    this.targetText.setDepth(50);

    // Pace indicator
    this.paceText = this.add.text(width / 2, 105, 'On Pace', {
      font: '18px monospace',
      color: '#00ff00',
    });
    this.paceText.setOrigin(0.5);
    this.paceText.setDepth(50);

    // Wave
    this.waveText = this.add.text(width / 2, 140, 'Wave 1', {
      font: '20px monospace',
      color: '#ffffff',
    });
    this.waveText.setOrigin(0.5);
    this.waveText.setDepth(50);

    // Ball count
    this.ballCountText = this.add.text(width / 2, 170, 'Balls: 1', {
      font: '18px monospace',
      color: GameConfig.COLORS.UI_SUCCESS,
    });
    this.ballCountText.setOrigin(0.5);
    this.ballCountText.setDepth(50);

    // Fast forward button
    this.fastForwardButton = this.add.text(width - 20, 20, '⏩ Fast', {
      font: '18px monospace',
      color: '#aaaaaa',
    });
    this.fastForwardButton.setOrigin(1, 0);
    this.fastForwardButton.setInteractive({ useHandCursor: true });
    this.fastForwardButton.setDepth(50);
    this.fastForwardButton.on('pointerup', () => {
      this.toggleFastForward();
    });

    // Back button
    const backButton = this.add.text(20, 20, '← MENU', {
      font: '18px monospace',
      color: '#aaaaaa',
    });
    backButton.setInteractive({ useHandCursor: true });
    backButton.setDepth(50);
    backButton.on('pointerup', () => {
      this.scene.start(GameConfig.SCENES.MENU);
    });
  }

  /**
   * Update score UI
   */
  private updateScoreUI(): void {
    const checkpoint = this.scoreManager.getCheckpointData();

    this.scoreText.setText(`Score: ${this.scoreManager.getScore()}`);
    this.targetText.setText(`Target: ${checkpoint.targetScore}`);

    // Update pace indicator
    let paceColor = '#00ff00';
    let paceText = 'On Pace';

    if (checkpoint.status === 'ahead') {
      paceColor = '#00ff00';
      paceText = 'Ahead';
    } else if (checkpoint.status === 'behind') {
      paceColor = '#ff0000';
      paceText = 'Behind';
    }

    this.paceText.setText(paceText);
    this.paceText.setColor(paceColor);
  }

  /**
   * Update wave UI
   */
  private updateWaveUI(): void {
    const wave = this.scoreManager.getWave();
    this.waveText.setText(`Wave ${wave}`);

    // Check for last chance warning
    if (this.scoreManager.isLastChanceWave()) {
      this.waveText.setColor('#ff0000');
      this.showLastChanceWarning();
    } else {
      this.waveText.setColor('#ffffff');
    }
  }

  /**
   * Update ball count UI
   */
  private updateBallCountUI(): void {
    this.ballCountText.setText(`Balls: ${this.runState.ballCount}`);
  }

  /**
   * Show last chance warning
   */
  private showLastChanceWarning(): void {
    const width = this.cameras.main.width;

    const warning = this.add.text(width / 2, 300, 'LAST CHANCE!', {
      font: 'bold 36px monospace',
      color: '#ff0000',
      stroke: '#000000',
      strokeThickness: 4,
    });
    warning.setOrigin(0.5);
    warning.setDepth(100);

    this.tweens.add({
      targets: warning,
      alpha: 0,
      duration: 2000,
      onComplete: () => {
        warning.destroy();
      },
    });
  }

  /**
   * Toggle fast forward
   */
  private toggleFastForward(): void {
    this.fastForward = !this.fastForward;
    this.fastForwardButton.setColor(this.fastForward ? '#00ff00' : '#aaaaaa');
  }

  update(time: number, delta: number): void {
    // Update physics
    this.physicsManager.update(delta);
  }
}
