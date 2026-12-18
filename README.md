[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/TejashPrakash/vesper-sable-1218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/TejashPrakash/vesper-sable-1218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# VESPER & SABLE: Duel of the Night Post

A two-player card game where rival night-courier guilds race to stamp last parcels before dawn.

## Game Overview

- **Player**: Gold guild (Vesper) - wax-gold and crimson
- **Rival**: Violet guild (Sable) - violet and teal
- **Table**: Midnight-blue desk, warm lamp glow, envelopes, wax seals, inked stamps

## Cards

Dispatch cards with:
- Cost (wax/energy) - top left
- Power - bottom right
- Suit emblem - bold shape
- Name
- One-line rule text
- Small illustration motif

### Four Suits
| Suit | Color | Emblem | Pair Bonus |
|------|-------|--------|------------|
| WAX | Crimson | ● Seal | +2 power to dispatch |
| INK | Deep Blue | ◆ Drop | Draw a card |
| KEY | Gold | ♦ Key | +1 wax next turn |
| THORN | Green | ✦ Thorn | +1 life |

## Rules

- Both start at 18 seals (life), 5 cards in hand, 3 wax per turn
- Deck of 24 cards
- On your turn: play cards while you can pay wax cost
- End turn: your Dispatch line deals total power to rival's seals
- Rival's line deals total power to your seals
- Both lines clear, draw 1 card, wax refills to 3
- Suit pairs trigger when you play 2nd card of same suit in one turn
- When deck runs out, shuffle discard back in
- Win when rival's seals reach 0; lose when yours reach 0

## Controls

- **Click / 1-5**: Play card from hand
- **Space / Enter**: End turn (Send the Round)
- **R**: Restart current duel
- **Esc**: Return to title
- **Right-click**: Toggle held card (optional)

## Screens

1. **Title** - Guild crest, game name, Begin button, how-to
2. **Table** - Rival info, dispatch lines, your hand, end turn button
3. **Win** - Victory screen with Next Rival button
4. **Loss** - Defeat screen with Try Again / Return to Title

## Screenshot Scenes

The four finished screenshots live in `screenshots/` (title, table, win, loss). Deterministic scenes via query string:
- `?shot=title&seed=1` - Title screen
- `?shot=play&seed=1` - Mid-game (seals ~11 vs 13, cards in both lines)
- `?shot=win&seed=1` - Victory screen
- `?shot=loss&seed=1` - Defeat screen

Each scene is deterministic for a given seed, reached by autopilot playing real rules forward.

## Development

```bash
# Run tests
node tests/rules.test.mjs

# Serve locally (then open http://localhost:8080)
node serve.ts

# Build (copies to output directory)
node main.ts
```

## Tech Stack

- Plain static files under `game/`
- No build step
- No network requests (no CDN, fetch, or external fonts)
- Canvas 2D for all rendering
- WebAudio for synthesized sound effects
- System fonts only

## Ladder Rivals

1. Postmaster Wren (Easy, 14 life)
2. Postmaster Crowe (Medium, 18 life)
3. Postmaster Sable (Hard, 22 life)