# Brickfinity

> **A turn-based brick breaker roguelite with infinite replayability**

[![Play Now](https://img.shields.io/badge/Play-Now-brightgreen)](https://github.com/cwferguson910/brickfinity)
[![MIT License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![Phaser](https://img.shields.io/badge/Phaser-3.80-orange)](https://phaser.io/)

## 🎮 Design Philosophy

> "I shoot balls, I get more balls, and my launcher gets cooler every run."

Brickfinity combines the immediate clarity of classic brick breaker games with the long-term planning and replayability of modern roguelites, while remaining accessible to casual players.

## ✨ Features

### Core Gameplay
- **Turn-Based Volleys**: Strategic gameplay, not frantic button mashing
- **"Add Ball" Progression**: Constantly grow stronger throughout your run
- **Checkpoint System**: Clear score targets every 5 waves - no sudden death
- **Fast-Forward Mode**: Speed through long volleys
- **Brick Pressure**: Non-lethal penalty system for bottom-line bricks

### Launchers (6 Types)
1. **Standard**: Balanced and reliable
2. **Microstream**: Small fast balls, high fire rate
3. **Heavyshot**: Large powerful balls, devastating impact
4. **Arc**: Fan pattern for wide coverage
5. **Rebound**: Balls return early for quick cycles
6. **Magnet**: Balls curve toward bricks (beginner-friendly)

### Brick Types (6 Types)
- **Standard**: Basic HP-based bricks
- **Armored**: High HP with damage resistance
- **Weakspot**: Takes bonus damage from certain hits
- **Exploding**: Damages neighbors when destroyed
- **Reward**: Drops "Add Ball" pickups (frequent!)
- **Elite**: High HP, guarantees upgrades

### Progression Systems
- **15+ Upgrades** across 3 categories:
  - Special Balls (Chain, Splash, Pierce, Burn, Freeze, Crit)
  - Passive Boosts (Damage, Bounce, Weakspot Finder)
  - Launcher Mods (Fire Rate, Speed, Spread)
- **Simple Stacking** (max 5 per upgrade, no removal)
- **3 Biomes** with distinct themes (10 waves each)
- **Boss Encounters** at waves 10, 20, 30
- **Meta Progression** with launcher unlocks

### Audio System
- **Synthesized Sound Effects** using Web Audio API
- **11 different sounds** for all game events
- **Volume controls** with localStorage persistence
- No external audio files needed!

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open browser to http://localhost:3000
```

## 🎯 Controls

### Desktop
- **Mouse**: Aim launcher
- **Click & Drag**: Aim and fire balls
- **A/D or Arrow Keys**: Move launcher left/right
- **Space**: Fire at current angle
- **ESC**: Return to menu
- **⏩ Button**: Toggle fast-forward

### Mobile
- **Drag**: Aim launcher
- **Release**: Fire balls
- Touch controls automatically enabled

## 🛠️ Tech Stack

- **[Phaser 3](https://phaser.io/)**: HTML5 game framework
- **[TypeScript](https://www.typescriptlang.org/)**: Type-safe development
- **[Vite](https://vitejs.dev/)**: Lightning-fast dev server and bundling
- **Portrait Orientation**: 720x1280 (mobile-first design)
- **Web Audio API**: Procedural sound generation

## 📁 Project Structure

```
brickfinity/
├── src/
│   ├── scenes/          # Phaser scenes (Boot, Menu, Game, Upgrade, GameOver)
│   ├── entities/        # Game objects
│   │   ├── Ball.ts      # Ball physics and rendering
│   │   ├── Brick.ts     # Base brick class
│   │   ├── Launcher.ts  # Base launcher class
│   │   ├── bricks/      # 6 brick type implementations
│   │   └── launchers/   # 6 launcher implementations
│   ├── systems/         # Core game systems
│   │   ├── GridManager.ts       # 10x20 grid system
│   │   ├── PhysicsManager.ts    # Turn-based ball physics
│   │   ├── BrickSpawner.ts      # Brick generation
│   │   ├── ScoreManager.ts      # Scoring & checkpoints
│   │   ├── UpgradeManager.ts    # Upgrade system
│   │   ├── BiomeManager.ts      # Biome transitions
│   │   ├── AimController.ts     # Aiming & input
│   │   ├── SoundManager.ts      # Audio system
│   │   └── UnlockManager.ts     # Meta progression
│   ├── config/          # Game configuration
│   │   ├── GameConfig.ts        # Constants
│   │   └── UpgradeData.ts       # Upgrade definitions
│   ├── types/           # TypeScript interfaces
│   ├── utils/           # Helper functions
│   │   └── SaveManager.ts       # LocalStorage wrapper
│   └── main.ts          # Entry point
├── assets/              # Game assets (placeholder)
├── public/              # Static files
└── dist/                # Production build
```

## 🎨 Game Design Principles

1. **Immediate Understandability**: No tutorial needed - everything is self-explanatory
2. **Constant Progression**: Feel stronger almost every turn
3. **Strategic Failure**: Losses are telegraphed via checkpoints, never sudden
4. **Fast Restarts**: < 2 seconds from game over to new run
5. **Low Cognitive Load**: No inventory management or complex system mastery

## 🔧 Development

```bash
# Type checking
npm run type-check

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📈 Current Status

**MVP Complete!** The game is fully playable with:
- ✅ All core systems implemented
- ✅ 6 launchers with unique behaviors
- ✅ 6 brick types with special effects
- ✅ Complete upgrade system (15+ upgrades)
- ✅ Scoring, checkpoints, and failure conditions
- ✅ Biomes and boss encounters
- ✅ Sound effects system
- ✅ Meta progression
- ✅ Full UI/HUD

### Recent Improvements
- Fixed ball tunneling through bricks
- Added launcher lateral movement (A/D keys)
- Increased ball pickup frequency (~every 2 rounds)
- Balls now properly despawn below launcher
- Comprehensive error handling to prevent crashes

## 🎯 Roadmap

### Near Term
- [ ] Implement special ball effects (Chain, Splash, Pierce, etc.)
- [ ] Add launcher evolution choices after bosses
- [ ] Launcher selection screen in menu
- [ ] Tutorial mode
- [ ] Settings screen (volume, aim assist)

### Future
- [ ] Replace synthesized sounds with professional audio
- [ ] Create sprite assets (currently using placeholders)
- [ ] Mobile build (iOS/Android via Capacitor)
- [ ] Steam build (via Electron)
- [ ] Daily run mode
- [ ] Additional biomes and bosses

## 🤝 Contributing

This is a personal project, but suggestions and bug reports are welcome! Feel free to open an issue.

## 📜 License

MIT License - see [LICENSE](LICENSE) file for details

## 🙏 Acknowledgments

- Built with [Phaser 3](https://phaser.io/)
- Inspired by classic brick breaker games and modern roguelites
- Developed with assistance from Claude (Anthropic)

---

**Built with ☕ by [Caleb Ferguson](https://github.com/cwferguson910)**

[⭐ Star this repo](https://github.com/cwferguson910/brickfinity) if you like it!
