# Brickfinity

A turn-based brick breaker roguelite game built with Phaser 3 and TypeScript.

## Design Philosophy

> "I shoot balls, I get more balls, and my launcher gets cooler every run."

Brickfinity combines the immediate clarity of classic brick breaker games with the long-term planning and replayability of modern roguelites, while remaining accessible to casual players.

## Features (MVP)

- **6 Unique Launchers**: Standard, Microstream, Heavyshot, Arc, Rebound, Magnet
- **Turn-Based Volleys**: Strategic, not frantic
- **"Add Ball" Progression**: Constantly grow stronger
- **Upgrade System**: Simple stacking upgrades (no inventory management)
- **Boss Encounters**: Waves 10, 20, 30 with launcher evolution choices
- **3 Biomes**: Visual variety across 30 waves
- **Checkpoint System**: Clear failure conditions, no sudden death

## Tech Stack

- **Phaser 3**: Game framework
- **TypeScript**: Type-safe development
- **Vite**: Fast development and building
- **Portrait Orientation**: 720x1280 (mobile-first)

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type checking
npm run type-check
```

## Project Structure

```
brickfinity/
├── src/
│   ├── scenes/          # Phaser scenes (Boot, Menu, Game, etc.)
│   ├── entities/        # Game objects (Ball, Brick, Launcher)
│   ├── systems/         # Core systems (Grid, Physics, Upgrades)
│   ├── config/          # Game constants
│   ├── types/           # TypeScript interfaces
│   ├── utils/           # Helper functions
│   └── main.ts          # Entry point
├── assets/              # Sprites, audio, fonts
├── public/              # Static files
└── dist/                # Build output
```

## Development Roadmap

### Phase 1: Foundation (Current)
- [x] Project setup
- [x] Basic scene architecture
- [x] Game configuration
- [ ] Grid system
- [ ] Turn-based physics

### Phase 2: Core Gameplay
- [ ] Brick types
- [ ] Ball physics
- [ ] Launcher system
- [ ] Aiming controls

### Phase 3: Progression
- [ ] Upgrade system
- [ ] Checkpoint/scoring
- [ ] Boss encounters
- [ ] Biomes

### Phase 4: Polish
- [ ] Asset creation
- [ ] Visual effects
- [ ] Audio
- [ ] UI polish

### Phase 5: Release
- [ ] Mobile build (iOS/Android)
- [ ] Performance optimization
- [ ] Testing & balancing

## Controls

### Desktop
- **Mouse**: Aim and fire
- **Click**: Release balls
- **ESC**: Return to menu

### Mobile
- **Drag**: Aim
- **Release**: Fire balls

## Design Principles

1. **Immediate Understandability**: No tutorial needed
2. **Constant Progression**: Feel stronger every turn
3. **Strategic Failure**: Telegraphed via checkpoints
4. **Fast Restarts**: < 2 seconds to new run
5. **Low Cognitive Load**: No complex system mastery

## License

MIT

---

Built with ☕ by Caleb Ferguson
