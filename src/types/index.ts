/**
 * TypeScript Type Definitions
 */

// ===== GRID & POSITION =====
export interface GridPosition {
  col: number;
  row: number;
}

export interface PixelPosition {
  x: number;
  y: number;
}

// ===== BRICK TYPES =====
export enum BrickType {
  STANDARD = 'STANDARD',
  ARMORED = 'ARMORED',
  WEAKSPOT = 'WEAKSPOT',
  EXPLODING = 'EXPLODING',
  REWARD = 'REWARD',
  ELITE = 'ELITE',
}

export interface BrickConfig {
  type: BrickType;
  hp: number;
  maxHp: number;
  gridPosition: GridPosition;
  value: number; // score value
}

// ===== LAUNCHER TYPES =====
export enum LauncherType {
  STANDARD = 'STANDARD',
  MICROSTREAM = 'MICROSTREAM',
  HEAVYSHOT = 'HEAVYSHOT',
  ARC = 'ARC',
  REBOUND = 'REBOUND',
  MAGNET = 'MAGNET',
}

export interface LauncherConfig {
  type: LauncherType;
  name: string;
  description: string;
  ballSizeMultiplier: number;
  ballSpeedMultiplier: number;
  fireRateMultiplier: number;
  damageMultiplier: number;
}

export interface LauncherEvolution {
  id: string;
  name: string;
  description: string;
  launcherType: LauncherType;
}

// ===== BALL TYPES =====
export enum BallEffectType {
  NORMAL = 'NORMAL',
  CHAIN = 'CHAIN',
  SPLASH = 'SPLASH',
  PIERCE = 'PIERCE',
  BURN = 'BURN',
  FREEZE = 'FREEZE',
  CRIT = 'CRIT',
}

export interface BallData {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  radius: number;
  damage: number;
  effect: BallEffectType;
  bounceCount: number;
  lastDamageTime: number;
}

// ===== UPGRADE TYPES =====
export enum UpgradeCategory {
  SPECIAL_BALL = 'SPECIAL_BALL',
  PASSIVE = 'PASSIVE',
  LAUNCHER_MOD = 'LAUNCHER_MOD',
}

export interface UpgradeConfig {
  id: string;
  name: string;
  description: string;
  category: UpgradeCategory;
  maxStacks: number;
  effect: UpgradeEffect;
}

export interface UpgradeEffect {
  type: string;
  value: number;
  ballEffect?: BallEffectType;
}

export interface UpgradeInstance {
  upgradeId: string;
  stacks: number;
}

// ===== BIOME =====
export enum BiomeType {
  BIOME_1 = 'BIOME_1',
  BIOME_2 = 'BIOME_2',
  BIOME_3 = 'BIOME_3',
}

export interface BiomeConfig {
  type: BiomeType;
  name: string;
  colorPalette: number[];
  brickSpawnWeights: Record<BrickType, number>;
}

// ===== GAME STATE =====
export interface RunState {
  wave: number;
  score: number;
  targetScore: number;
  ballCount: number;
  launcher: LauncherType;
  launcherEvolution: LauncherEvolution | null;
  upgrades: UpgradeInstance[];
  currentBiome: BiomeType;
}

export interface MetaProgress {
  unlockedLaunchers: LauncherType[];
  unlockedCosmetics: string[];
  achievements: string[];
  highScore: number;
  totalRuns: number;
}

// ===== AIM ASSIST =====
export enum AimAssistMode {
  CLASSIC = 'CLASSIC',
  ASSISTED = 'ASSISTED',
  CASUAL = 'CASUAL',
}

// ===== CHECKPOINT =====
export interface CheckpointData {
  wave: number;
  targetScore: number;
  currentScore: number;
  status: 'ahead' | 'on-pace' | 'behind';
}
