# Tankduko

A tank-themed logic puzzle for **React Native + Expo SDK 54** (JSX only).

Place one tank in every **row**, **column**, and colored **territory**, and
never let two tanks touch — not even diagonally.

## Quick start

```bash
bun install       # or: npm install / yarn
npx expo start
```

Then press **i** (iOS simulator), **a** (Android emulator), or scan the QR
code with **Expo Go**.

## Project structure

```
App.js                       Root navigation (state-driven, no external router)
index.js                     Expo entry
src/
  game/
    logic.js                 Puzzle generator + solver + validators (pure JS)
    collection.js            Cosmetic tank skins + battlefield themes
  screens/
    HomeScreen.js            Menu, difficulty picker, daily challenge
    GameScreen.js            Board play with hearts, hints, undo/redo, timer
    HangarScreen.js          Tank + theme collection + supply crates
  components/
    Board.js                 Grid with territory outlines and animations
    TankIcon.js              Pure-View tank silhouette (no image assets)
  store/
    progress.js              AsyncStorage-backed player progress
  theme/
    index.js                 Color tokens + territory palette
```

## Gameplay rules

* One tank per row.
* One tank per column.
* One tank per colored territory.
* Tanks may never touch — including diagonally.
* Three hearts per puzzle; invalid placements cost one heart.
* Marker (X) toggle for eliminating cells.
* Unlimited undo / redo. Hint reveals one guaranteed tank location.

## Difficulties

| Rank      | Board  | Territories |
|-----------|--------|-------------|
| Recruit   | 6×6    | 6           |
| Veteran   | 7×7    | 7           |
| Elite     | 8×8    | 8           |
| Commander | 9×9    | 9           |
| General   | 10×10  | 10          |

Every puzzle is procedurally generated on device and validated to have
**exactly one solution** before being served. Daily challenges use a
deterministic date seed so all players play the same puzzle.

## Rewards + collection

Completed puzzles award XP, coins, and crate progress. Supply crates
unlock tank blueprints (Common → Mythic). Skins and battlefield themes
are **cosmetic only** — gameplay logic is identical regardless of what's
equipped.

## Notes

* No cloud sync — everything saves to `AsyncStorage`.
* No image assets required — the tank sprite is composed of `View`s.
* Larger boards (Commander / General) can take a moment to generate the
  first time. Consider showing a splash while generation runs in a real
  release, or precompute a pack of seeds.