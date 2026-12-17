# G0650: Final Coordinates

**G0650: Final Coordinates** is a 5-level 2D HTML5 Canvas adventure-puzzle game built with HTML5, CSS3, and Vanilla JavaScript.

## How to Play

1. Open `index.html` directly in any modern desktop web browser (Chrome, Edge, Firefox, Safari) or serve the folder with a local static server.
2. Click **Start Game** (or **Level Selection**) to begin your expedition.
3. Navigate the coordinate grid using **WASD** or **Arrow Keys**:
   - **X** increases to the right (East).
   - **Y** increases downward (South).
4. Walk over glowing **diamond relics** to collect clues, and walk near or click **`i` markers** to inspect environmental hints (watch out for misleading decoy markers in later levels!).
5. Once all required clues for the level are collected, combine them to compute the **Final Coordinates `(X, Y)`** and enter them into the **Final Coordinate Input** panel (or press **`E` / `Enter`** to open the expanded Decoder Console).
6. Click **Verify Final Coordinates** to unlock the destination portal (and any sealed final gates), then walk onto the glowing **`GOAL`** tile before the countdown timer or your health reaches zero!

## Controls

- **Move:** `W A S D` or `Arrow Keys`
- **Inspect Tile / Prefill Coordinates (when clues complete):** `Click` on the grid
- **Open Coordinate Decoder Console:** `E` or `Enter`
- **Pause / Resume:** `P` or `Esc`
- **Restart Current Level:** `R`

## Levels Overview

1. **Level 1 – The First Clue** *(Very Easy)*: Learn grid navigation and combine an origin coordinate with directional X/Y shifts.
2. **Level 2 – The Hidden Path** *(Easy)*: Navigate forest wisps and timed thorn snares while distinguishing true totems from decoy signs.
3. **Level 3 – The Split Signal** *(Easy–Medium)*: Explore partitioned desert ruins, pair partial signal relics to open Coordinate Gates, and evade sandstorms.
4. **Level 4 – The False Destination** *(Medium)*: Compare overlapping temple clues to eliminate 3 false destination pedestals within 3 attempts while dodging rotating sun-beams.
5. **Level 5 – The Final Destination** *(Medium – Final Challenge)*: Conquer the Grand Astral Sanctuary by collecting 5 clues across four wings, ignoring shadow decoys, and unlocking the Central Treasure Chamber.

## Scoring & Progression

- **Collect a Clue:** `+100` pts
- **Correct Final Coordinates:** `+500` pts
- **Complete Level:** `+300` pts
- **Time Remaining Bonus:** `+5` pts per remaining second
- **Hazard Collision:** `-50` pts (and `-1` ♥ health)
- **Incorrect Coordinate Attempt:** `-100` pts

Progress, unlocked levels, and best scores per level are automatically saved in `localStorage`.

## Project Structure

- `index.html` — Game layout, HUD, overlays, and canvas host
- `style.css` — Responsive dark-expedition UI styling
- `game.js` — Modular game engine (GridSystem, PlayerController, HazardManager, ParticleSystem, AudioManager, CanvasRenderer, StorageManager, GameEngine)
- `assets/compass-emblem.svg` — Vector compass emblem & favicon
- `README.md` — Game documentation and instructions
