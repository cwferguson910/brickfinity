import Phaser from 'phaser';
import { GameConfig } from '@config/GameConfig';
import { CheckpointData } from '../types';

/**
 * ScoreManager
 * Manages scoring, checkpoints, and failure conditions
 */
export default class ScoreManager {
  private scene: Phaser.Scene;
  private score: number = 0;
  private targetScore: number = 0;
  private wave: number = 1;
  private brickPressurePenalty: number = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.calculateNextTarget();
  }

  /**
   * Add score from brick destruction
   */
  addScore(points: number): void {
    this.score += Math.floor(points * this.getWaveMultiplier());
    this.scene.events.emit('score:updated', this.score);
  }

  /**
   * Get wave score multiplier
   */
  private getWaveMultiplier(): number {
    return Math.pow(GameConfig.SCORE_MULTIPLIER_PER_WAVE, this.wave - 1);
  }

  /**
   * Calculate target score for next checkpoint
   */
  private calculateNextTarget(): void {
    const baseTarget = 100;
    // Calculate which checkpoint period we're IN (0 for waves 1-5, 1 for waves 6-10, etc.)
    const checkpointPeriod = Math.floor(this.wave / GameConfig.CHECKPOINT_INTERVAL);
    this.targetScore = Math.floor(
      baseTarget * Math.pow(GameConfig.TARGET_SCORE_MULTIPLIER, checkpointPeriod)
    );
  }

  /**
   * Increment wave counter
   */
  incrementWave(): void {
    this.wave++;

    // Reset brick pressure penalty when advancing to new wave
    this.brickPressurePenalty = 0;

    this.scene.events.emit('wave:updated', this.wave);
  }

  /**
   * Evaluate checkpoint for current wave
   */
  evaluateCheckpoint(): void {
    this.checkCheckpoint();
  }

  /**
   * Advance to next wave (legacy method, kept for compatibility)
   */
  nextWave(): void {
    this.incrementWave();
  }

  /**
   * Check if current wave is a checkpoint
   */
  isCheckpointWave(): boolean {
    return this.wave % GameConfig.CHECKPOINT_INTERVAL === 0;
  }

  /**
   * Check if current wave is the last chance before checkpoint
   */
  isLastChanceWave(): boolean {
    return (this.wave + 1) % GameConfig.CHECKPOINT_INTERVAL === 0;
  }

  /**
   * Check if player met checkpoint target
   */
  private checkCheckpoint(): void {
    const effectiveScore = this.score - this.brickPressurePenalty;

    if (effectiveScore >= this.targetScore) {
      // Success! Continue to next checkpoint
      const currentTarget = this.targetScore; // Save for event

      this.scene.events.emit('checkpoint:passed', {
        wave: this.wave,
        score: this.score,
        target: currentTarget,
      });
    } else {
      // Failure - game over
      this.scene.events.emit('checkpoint:failed', {
        wave: this.wave,
        score: effectiveScore,
        target: this.targetScore,
        shortfall: this.targetScore - effectiveScore,
      });
    }
  }

  /**
   * Update target for next checkpoint period (call after wave increment)
   */
  updateTargetForNewPeriod(): void {
    this.calculateNextTarget();
  }

  /**
   * Apply brick pressure penalty
   */
  applyBrickPressure(brickValue: number): void {
    this.brickPressurePenalty += Math.floor(brickValue * 0.5);
    this.scene.events.emit('pressure:applied', this.brickPressurePenalty);
  }

  /**
   * Get current checkpoint data
   */
  getCheckpointData(): CheckpointData {
    const effectiveScore = this.score - this.brickPressurePenalty;
    const nextCheckpoint =
      Math.ceil(this.wave / GameConfig.CHECKPOINT_INTERVAL) *
      GameConfig.CHECKPOINT_INTERVAL;

    // Determine pace status
    let status: 'ahead' | 'on-pace' | 'behind';
    const progressRatio = effectiveScore / this.targetScore;

    if (progressRatio >= 1.2) {
      status = 'ahead';
    } else if (progressRatio >= 0.8) {
      status = 'on-pace';
    } else {
      status = 'behind';
    }

    return {
      wave: nextCheckpoint,
      targetScore: this.targetScore,
      currentScore: effectiveScore,
      status,
    };
  }

  /**
   * Get current score
   */
  getScore(): number {
    return this.score;
  }

  /**
   * Get effective score (with penalties)
   */
  getEffectiveScore(): number {
    return this.score - this.brickPressurePenalty;
  }

  /**
   * Get target score
   */
  getTargetScore(): number {
    return this.targetScore;
  }

  /**
   * Get current wave
   */
  getWave(): number {
    return this.wave;
  }

  /**
   * Get brick pressure penalty
   */
  getPressurePenalty(): number {
    return this.brickPressurePenalty;
  }
}
