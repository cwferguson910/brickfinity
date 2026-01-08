import { UpgradeConfig, UpgradeCategory, BallEffectType } from '../types';

/**
 * Upgrade Definitions
 * All available upgrades in the game
 */

export const UPGRADES: Record<string, UpgradeConfig> = {
  // ===== SPECIAL BALLS =====
  chain_ball: {
    id: 'chain_ball',
    name: 'Chain Balls',
    description: 'Balls jump to nearby bricks after hitting',
    category: UpgradeCategory.SPECIAL_BALL,
    maxStacks: 5,
    effect: {
      type: 'special_ball_chance',
      value: 0.15, // 15% chance per stack
      ballEffect: BallEffectType.CHAIN,
    },
  },

  splash_ball: {
    id: 'splash_ball',
    name: 'Splash Balls',
    description: 'Balls deal AOE damage to neighbors',
    category: UpgradeCategory.SPECIAL_BALL,
    maxStacks: 5,
    effect: {
      type: 'special_ball_chance',
      value: 0.15,
      ballEffect: BallEffectType.SPLASH,
    },
  },

  pierce_ball: {
    id: 'pierce_ball',
    name: 'Pierce Balls',
    description: 'Balls pass through bricks',
    category: UpgradeCategory.SPECIAL_BALL,
    maxStacks: 5,
    effect: {
      type: 'special_ball_chance',
      value: 0.15,
      ballEffect: BallEffectType.PIERCE,
    },
  },

  burn_ball: {
    id: 'burn_ball',
    name: 'Burn Balls',
    description: 'Balls apply damage over time',
    category: UpgradeCategory.SPECIAL_BALL,
    maxStacks: 5,
    effect: {
      type: 'special_ball_chance',
      value: 0.15,
      ballEffect: BallEffectType.BURN,
    },
  },

  freeze_ball: {
    id: 'freeze_ball',
    name: 'Freeze Balls',
    description: 'Balls slow or lock bricks',
    category: UpgradeCategory.SPECIAL_BALL,
    maxStacks: 5,
    effect: {
      type: 'special_ball_chance',
      value: 0.15,
      ballEffect: BallEffectType.FREEZE,
    },
  },

  crit_ball: {
    id: 'crit_ball',
    name: 'Crit Balls',
    description: 'Balls have a chance to deal massive damage',
    category: UpgradeCategory.SPECIAL_BALL,
    maxStacks: 5,
    effect: {
      type: 'special_ball_chance',
      value: 0.15,
      ballEffect: BallEffectType.CRIT,
    },
  },

  // ===== PASSIVE UPGRADES =====
  bonus_damage: {
    id: 'bonus_damage',
    name: 'Bonus Damage',
    description: '+20% damage per stack',
    category: UpgradeCategory.PASSIVE,
    maxStacks: 5,
    effect: {
      type: 'damage_multiplier',
      value: 0.2,
    },
  },

  bounce_damage: {
    id: 'bounce_damage',
    name: 'Bounce Damage',
    description: 'Balls gain +10% damage per bounce',
    category: UpgradeCategory.PASSIVE,
    maxStacks: 5,
    effect: {
      type: 'bounce_damage',
      value: 0.1,
    },
  },

  weakspot_bonus: {
    id: 'weakspot_bonus',
    name: 'Weakspot Finder',
    description: '+30% weakspot damage bonus',
    category: UpgradeCategory.PASSIVE,
    maxStacks: 5,
    effect: {
      type: 'weakspot_multiplier',
      value: 0.3,
    },
  },

  extra_bounce: {
    id: 'extra_bounce',
    name: 'Extra Bounces',
    description: 'Balls can bounce 20 more times',
    category: UpgradeCategory.PASSIVE,
    maxStacks: 5,
    effect: {
      type: 'max_bounces',
      value: 20,
    },
  },

  ball_size: {
    id: 'ball_size',
    name: 'Larger Balls',
    description: 'Balls are 15% larger',
    category: UpgradeCategory.PASSIVE,
    maxStacks: 5,
    effect: {
      type: 'ball_size',
      value: 0.15,
    },
  },

  // ===== LAUNCHER MODS =====
  fire_rate: {
    id: 'fire_rate',
    name: 'Rapid Fire',
    description: '+20% faster ball launch rate',
    category: UpgradeCategory.LAUNCHER_MOD,
    maxStacks: 5,
    effect: {
      type: 'fire_rate',
      value: 0.2,
    },
  },

  ball_speed: {
    id: 'ball_speed',
    name: 'Ball Speed',
    description: '+15% ball velocity',
    category: UpgradeCategory.LAUNCHER_MOD,
    maxStacks: 5,
    effect: {
      type: 'ball_speed',
      value: 0.15,
    },
  },

  spread_shot: {
    id: 'spread_shot',
    name: 'Spread Shot',
    description: 'Slightly wider firing pattern',
    category: UpgradeCategory.LAUNCHER_MOD,
    maxStacks: 3,
    effect: {
      type: 'spread_angle',
      value: 0.05,
    },
  },
};

/**
 * Get all upgrade IDs
 */
export function getAllUpgradeIds(): string[] {
  return Object.keys(UPGRADES);
}

/**
 * Get upgrade by ID
 */
export function getUpgrade(id: string): UpgradeConfig | undefined {
  return UPGRADES[id];
}

/**
 * Get upgrades by category
 */
export function getUpgradesByCategory(
  category: UpgradeCategory
): UpgradeConfig[] {
  return Object.values(UPGRADES).filter((u) => u.category === category);
}
