# Pac-Man Game Development Guide (React.js + AI Agent Iterative Prompting)

This document serves as the master specification, architectural blueprint, and step-by-step instruction guide for an AI Agent to incrementally build a classic, browser-compatible Pac-Man game using **React.js** (without external game engines).

---

## 1. Project Goal

The objective of this project is to build a fully functional, highly performant, retro-accurate **Pac-Man** game that runs natively in modern web browsers using **React.js** and standard Web APIs (HTML5 Canvas or optimized React DOM grid, Web Audio API, `requestAnimationFrame`).

### Key Objectives
* **Zero External Game Engines:** Built purely with React.js, standard JavaScript/TypeScript, and browser native APIs.
* **Classic Arcade Mechanics:** Accurate implementation of board layout, Pac-Man movement, tile grid system, ghost AI state machines (Scatter, Chase, Frightened, Eaten), pellet/power pellet dynamics, scoring, lives, and high scores.
* **Modern React Architecture:** Clean, modular, idiomatic React (React 18+ hooks, custom hooks for game loops, `useReducer` or state machines for deterministic game state, performance optimization via `useCallback`/`useMemo` or Canvas rendering).
* **AI-Agent Ready:** Structured into micro-milestones with clear acceptance criteria and prompting templates so an AI agent can execute development incrementally without breaking existing features.

---

## 2. Initial Plan Proposed Game Structure

### 2.1 Game Architecture & Folder Structure

```text
pacman-react/
├── public/
│   ├── assets/
│   │   ├── audio/           # Original chiptune SFX (waka, death, ghost siren, eat ghost, fruit)
│   │   └── fonts/           # Arcade font (e.g., 'Press Start 2P')
│   └── index.html
├── src/
│   ├── components/
│   │   ├── GameBoard.jsx    # Primary game viewport & canvas controller
│   │   ├── HUD.jsx          # Score, High Score, Lives display, Level indicators
│   │   ├── StartScreen.jsx  # Game start/pause/game-over overlays
│   │   └── DebugOverlay.jsx # Optional overlay for ghost paths & state monitoring
│   ├── constants/
│   │   ├── gameConfig.js    # Canvas size, grid dimensions (28x36 tiles), tile size, speeds
│   │   ├── mapLayout.js     # 2D array representation of classic Pac-Man maze layout
│   │   └── ghostProfiles.js # Speed multipliers, home corners, target logic rules
│   ├── hooks/
│   │   ├── useGameLoop.js   # RequestAnimationFrame custom hook with delta-time calculation
│   │   ├── useInputHandler.js # Keyboard arrow/WASD listeners + touch swipe controls
│   │   └── useAudio.js      # Web Audio API context synth / sound player
│   ├── engine/
│   │   ├── GameEngine.js    # Main state update logic (ticks, collisions, state transitions)
│   │   ├── TileGrid.js      # Tile-based collision detection & grid lookup utilities
│   │   ├── Entities/
│   │   │   ├── Pacman.js    # Pac-Man coordinate, direction, animation phase, life states
│   │   │   └── Ghost.js     # Ghost state machine (Blinky, Pinky, Inky, Clyde)
│   │   └── Pathfinding.js   # Target selection and shortest tile path logic (Euclidean distance)
│   ├── state/
│   │   ├── gameReducer.js   # Centralized React useReducer for non-frame UI state
│   │   └── gameTypes.js     # TypeScript definitions or JSDoc types for Game State
│   ├── App.jsx
│   └── index.css
├── README.md
└── package.json
```

---

### 2.2 Development Steps Breakdown

The development is divided into **7 sequential, testable milestones**:

```text
[Phase 1: Setup & Board Grid]
       │
       ▼
[Phase 2: Pac-Man Movement & Collision]
       │
       ▼
[Phase 3: Pellets, Power Pellets & Scoring]
       │
       ▼
[Phase 4: Ghost AI State Machine]
       │
       ▼
[Phase 5: Frightened Mode & Ghost Interactions]
       │
       ▼
[Phase 6: Audio, Visual Polish & Fruit Spawns]
       │
       ▼
[Phase 7: Game Loop Refinement & Edge Cases]
```

#### **Phase 1: Project Setup & Board Grid Rendering**
* Setup React project (Vite + React 18 / TypeScript optional).
* Implement tile grid renderer based on the classic 28x36 tile matrix (28 columns x 36 rows; 28x31 playable grid).
* Render maze walls, pellet locations, energizer locations, ghost house exit, and side tunnels.

#### **Phase 2: Pac-Man Controller & Grid Movement Physics**
* Implement continuous tile-aligned movement (Pac-Man buffers pre-entered turn inputs and turns as soon as a tile wall allows).
* Implement side-tunnel wrapping (left column 0 to right column 27 warp).
* Add mouth animation frame toggling based on direction and velocity.

#### **Phase 3: Pellets, Power Pellets, Scoring, and HUD**
* Map dot eating collisions (standard dots: 10 pts, power pellets/energizers: 50 pts).
* Update current score, high score (persist in `localStorage`), and sound triggers.
* Implement level-clearing check (total dots = 244).

#### **Phase 4: Ghost AI Architecture (Blinky, Pinky, Inky, Clyde)**
* Build core `Ghost` class and state engine (Modes: `SCATTER`, `CHASE`, `FRIGHTENED`, `EATEN`).
* Implement global mode timer system (Scatter/Chase phase alternating timers: e.g., Scatter 7s -> Chase 20s -> Scatter 7s...).
* Implement individual targeting logic:
  * **Blinky (Red / "Shadow"):** Directly targets Pac-Man's current tile.
  * **Pinky (Pink / "Speedy"):** Targets 4 tiles ahead of Pac-Man's current facing direction.
  * **Inky (Cyan / "Inky"):** Target calculated using vector from Blinky's position to 2 tiles ahead of Pac-Man, doubled.
  * **Clyde (Orange / "Clyde"):** Targets Pac-Man when > 8 tiles away; retreats to home corner when <= 8 tiles away.
* Tile choice decision: At intersections, ghosts look 1 tile ahead, exclude 180-degree turn, and choose the valid non-wall tile closest to their target coordinate using straight-line (Euclidean) distance.

#### **Phase 5: Frightened Mode, Combos & Life Mechanics**
* Trigger `FRIGHTENED` mode upon consuming Power Pellets (Ghosts turn blue, reverse direction, move pseudo-randomly at reduced speed).
* Implement ghost consumption (200 pts, 400 pts, 800 pts, 1600 pts combo per power pellet).
* Pac-Man collision logic:
  * Touch normal ghost -> Pac-Man death animation, lose 1 life, reset positions.
  * Touch frightened ghost -> Ghost turns into eyes (`EATEN`), returns to ghost house to revive.

#### **Phase 6: Web Audio API, Fruits, and HUD UI Polish**
* Synthesize retro sound effects using Web Audio API (or lightweight HTML5 Audio manager) for waka-waka sound, siren, ghost eating, death chime, and extra life chime.
* Implement fruit spawns (Bonus items appear at tile (13, 20) after 70 and 170 dots eaten).
* Create Arcade HUD overlay, start/pause screens, game over modal, and extra life awarding (at 10,000 pts).

#### **Phase 7: Fine Tuning, Delta Time Optimization & Mobile/Responsive Controls**
* Ensure game loop speed is framerate-independent via `requestAnimationFrame` and delta time scaling.
* Add responsive Canvas auto-scaling and touch/gesture controls for mobile browsers.
* Final QA testing against classic Arcade rules.

---

### 2.3 Testing Approach

To ensure accuracy and prevent regression bugs across prompts:

1. **Grid Collision Tests:** Unit tests / visual logging for tile coordinate conversion (`pixelPosToTilePos`), preventing wall clips or clipping around corners.
2. **Deterministic Ghost AI Tests:** Log ghost targets in `DebugOverlay` mode to verify that Blinky, Pinky, Inky, and Clyde hit their exact theoretical target tiles under test conditions.
3. **State Machine Verification:** Verify phase toggles (Scatter <-> Chase) occur reliably without state leaks or broken loops.
4. **Performance Audits:** Verify 60 FPS smooth rendering on React Canvas component without triggering unnecessary React re-renders per frame.

---

### 2.4 Expected Challenges & Mitigations

| Expected Challenge | Cause | Mitigation Strategy |
| :--- | :--- | :--- |
| **React Re-render Overhead** | Triggering React `useState` every frame (60 FPS) causes DOM churn and micro-stutter. | Decouple game tick loop from React state. Use HTML5 Canvas rendered via a single `requestAnimationFrame` loop, or store mutable game physics in standard JavaScript refs (`useRef`). Only sync to React state for UI (score, lives, pause status). |
| **Input Latency / Corner Turning** | Players feel movement is clunky if input requires pixel-perfect alignment to turn. | Implement **Input Buffering** (pre-turn buffer): store the user's latest arrow key command and execute it as soon as Pac-Man reaches a tile intersection where that direction is valid. |
| **Ghost Intersections & U-Turns** | Ghosts trapped in loops or making illegal 180-degree flips mid-corridor. | Enforce strict classic Arcade ghost pathing rule: Ghosts **cannot make 180-degree turns** unless changing modes (e.g., entering Frightened mode or transitioning Scatter <-> Chase). |
| **FPS Variances Across Displays** | 120Hz/144Hz monitors making Pac-Man move 2x-3x faster. | Base all movement physics on **Delta Time ($\Delta t$)** rather than fixed frame increments. |

---

## 3. Prompting Strategy

To guarantee success when instructing an AI agent to build this game, adhere strictly to these principles:

### Prompting Rules for AI Execution
1. **Single Milestone Execution:** Request code for **only one Phase or sub-task at a time**. Never ask the AI to write the entire game in one prompt.
2. **Enforce Modular Files:** Instruct the AI to output discrete files (e.g., `src/engine/Ghost.js`, `src/hooks/useGameLoop.js`) with complete, working code—no placeholders, pseudo-code, or `// TODO: implement later`.
3. **Architecture Validation Step:** After each phase, ask the AI to write a self-verification test or interactive test overlay to confirm functionality before moving to the next phase.
4. **State Isolation:** Maintain strict separation between **Game Engine logic** (pure JS/TS classes/functions running at 60 FPS) and **React View UI** (React components rendering scoreboards and HUD).

---

### AI Prompt Template Sequence

#### Prompt 1: Project Setup & Canvas Tile Grid
```text
Role: Expert Senior React Developer & Game Developer.
Task: Execute Phase 1 of the Pac-Man React project.

Requirements:
1. Create a React 18 component `GameBoard.jsx` that renders the classic 28x36 Pac-Man tile grid onto an HTML5 Canvas element.
2. Represent the map as a clean 2D array in `src/constants/mapLayout.js`, where numbers represent: 0=Empty, 1=Wall, 2=Pellet, 3=Power Pellet, 4=Ghost House Exit, 5=Ghost House Interior.
3. Draw classic blue maze borders and layout.
4. Use `useRef` to attach to the Canvas and adjust canvas size so each tile is exactly 16px (or scaled proportionally).
5. Output code for `mapLayout.js`, `gameConfig.js`, and `GameBoard.jsx`. Do not include ghost or Pac-Man movement yet.
```

#### Prompt 2: Pac-Man Controller & Grid Movement
```text
Role: Expert Senior React Developer.
Task: Execute Phase 2 - Implement Pac-Man character rendering and movement physics.

Requirements:
1. Create `src/engine/Entities/Pacman.js` managing Pac-Man's tile position, pixel offsets, direction (UP, DOWN, LEFT, RIGHT), target direction, and velocity.
2. Implement **Input Buffering**: When the player presses an arrow key/WASD, store it as `nextDirection`. Pac-Man will turn in `nextDirection` as soon as the grid cell allows.
3. Implement tunnel warping: If Pac-Man moves off the left tile edge (column 0), warp to column 27 (and vice-versa).
4. Render Pac-Man as a classic yellow circle with a chomping animated mouth facing his current moving direction.
5. Integrate with `requestAnimationFrame` via `useGameLoop.js`.
```

#### Prompt 3: Pellets, Power Pellets & Score Management
```text
Role: Expert Senior React Developer.
Task: Execute Phase 3 - Pellet Consumption, Scoring System & HUD.

Requirements:
1. When Pac-Man's center point passes over a tile with a pellet (2) or power pellet (3), update the map grid array to remove the pellet.
2. Award 10 points for pellets, 50 points for Power Pellets.
3. Create a React `HUD.jsx` component displaying Current Score, High Score (persisted in localStorage), and remaining lives (represented by small Pac-Man icons).
4. Trigger a temporary visual flash when Power Pellets are active.
```

#### Prompt 4: Ghost AI State Machine & Individual Target Behaviors
```text
Role: Expert Game Engine Architect.
Task: Execute Phase 4 - Implement AI for Blinky, Pinky, Inky, and Clyde.

Requirements:
1. Create `src/engine/Entities/Ghost.js` representing ghost instances.
2. Implement global phase mode manager: Alternate between `SCATTER` and `CHASE` based on classic timing (Scatter 7s -> Chase 20s -> Scatter 7s -> Chase 20s...).
3. Implement pathfinding rule: At each tile intersection, calculate Euclidean distance from adjacent non-wall candidate tiles to the ghost's target tile. Pick the tile with minimum distance. Reverse 180-degree turns are strictly forbidden unless changing modes.
4. Implement individual target calculation rules:
   - **Blinky:** Target = Pac-Man's current tile position.
   - **Pinky:** Target = 4 tiles ahead of Pac-Man's current direction.
   - **Inky:** Target = Take tile 2 steps ahead of Pac-Man, draw vector from Blinky's position to that tile, and double the vector length.
   - **Clyde:** Target = Pac-Man's tile if distance > 8 tiles; Clyde's home corner if distance <= 8 tiles.
5. Render ghosts in distinct colors (Red, Pink, Cyan, Orange) with eyes facing movement direction.
```

#### Prompt 5: Frightened Mode, Combos & Life Dynamics
```text
Role: Expert React Game Developer.
Task: Execute Phase 5 - Frightened Mode, Ghost Eating & Collisions.

Requirements:
1. When Pac-Man eats a Power Pellet, transition all active ghosts to `FRIGHTENED` state for 7 seconds.
2. Frightened ghosts turn blue, slow down by 40%, move pseudo-randomly at intersections, and reverse current direction immediately on activation.
3. Pac-Man - Ghost Collision Logic:
   - If Ghost is Normal (`CHASE`/`SCATTER`): Pac-Man loses a life. Play death sequence animation, reset characters to starting positions.
   - If Ghost is `FRIGHTENED`: Ghost is eaten. Award score bonus (200, 400, 800, 1600 combo scaling). Ghost enters `EATEN` mode (eyes only) and moves directly back to the Ghost House to respawn.
```

#### Prompt 6: Web Audio API & Visual Polish
```text
Role: Audio & UI Specialist in React.
Task: Execute Phase 6 - Sound FX Engine, Bonus Fruit & UI overlays.

Requirements:
1. Create `src/hooks/useAudio.js` using Web Audio API to generate retro sound effects procedurally (or trigger clean audio buffers): waka sound during pellet eating, siren loop, ghost eat chime, death sound.
2. Spawn Bonus Fruit (Cherry, Strawberry, etc.) at tile (13, 20) when dots eaten count reaches 70 and 170.
3. Add Retro Start Screen, Pause Overlay, and Game Over Screen in `StartScreen.jsx`.
```

#### Prompt 7: FPS Delta Time Calibration & Responsive Canvas
```text
Role: Senior Frontend Engineer & Performance Expert.
Task: Execute Phase 7 - Delta-time physics calibration and mobile responsiveness.

Requirements:
1. Update game loop tick to calculate `deltaTime`. Ensure speed is identical across 60Hz, 120Hz, and 144Hz displays.
2. Make Canvas automatically auto-scale to fit smaller mobile viewports while preserving aspect ratio.
3. Add Touch Gesture Controls (Swipe UP/DOWN/LEFT/RIGHT) for mobile playability.
```

---

## 4. Development Process

### 4.1 Development Process Log

*(This section is updated dynamically by the developer/AI agent during build execution)*

| Step | Task Description | Status | Output Artifacts | Notes / Bugs Encountered |
| :--- | :--- | :--- | :--- | :--- |
| **01** | Initial Project Setup & Tile Grid Render | `Pending` | `GameBoard.jsx`, `mapLayout.js` | Grid layout rendering accurately onto Canvas. |
| **02** | Pac-Man Physics & Input Buffer | `Pending` | `Pacman.js`, `useInputHandler.js` | Continuous tile movement and tunnel warp working. |
| **03** | Pellets, Power Pellets & Score HUD | `Pending` | `HUD.jsx`, `gameReducer.js` | Scoring and high-score localStorage sync. |
| **04** | Ghost AI State Machine (Blinky, Pinky, Inky, Clyde)| `Pending` | `Ghost.js`, `Pathfinding.js` | Scatter/Chase modes & individual targeting logic. |
| **05** | Frightened Mode & Ghost Interactions | `Pending` | `Ghost.js`, Collision Engine | Multi-ghost eating multiplier (200->1600 pts). |
| **06** | Sound Effects Engine & Fruit Spawns | `Pending` | `useAudio.js`, `Fruit.js` | Web Audio API synth tones for retro SFX. |
| **07** | Responsive Canvas & FPS Stabilization | `Pending` | Delta-time calibration, Mobile touch | Canvas auto-scaling & mobile swipe gestures. |

---

### 4.2 Detailed Classic Arcade Specifications & Requirements

#### Maze Dimensions & Grid Rules
* **Grid Resolution:** 28 Columns $	imes$ 36 Rows (Tile Size: e.g., $16 	imes 16$ pixels $ightarrow$ Canvas size $448 	imes 576$ px).
* **Playable Area:** Tiles spanning rows 3 to 34.
* **Side Tunnels:** Row 17 (0-indexed row 17: Tiles (0, 17) and (27, 17)). Moving into left column wraps Pac-Man/Ghosts to right column and vice versa.

#### Pac-Man Mechanics
* **Base Speed:** 80% of maximum speed during normal travel; 90% speed while eating pellets.
* **Cornering:** Pac-Man can buffer turns up to 1 tile ahead.
* **Lives:** Starts with 3 lives. Extra life awarded at 10,000 points.

#### Ghost Personalities & Target Calculations

```text
+-------------------------------------------------------------------------+
|                              GHOST TARGETING                            |
+-------------------------------------------------------------------------+
|  BLINKY (Red)     --> Target: Pac-Man's Exact Tile                      |
|  PINKY (Pink)     --> Target: Pac-Man Tile + (4 * Facing Vector)        |
|  INKY (Cyan)      --> Target: 2*(Pac-Man + 2*Facing - Blinky_Pos)       |
|  CLYDE (Orange)   --> Target: Pac-Man (if dist > 8) ELSE Home Corner    |
+-------------------------------------------------------------------------+
```

1. **Blinky (Red - "Shadow")**
   * **Behavior:** Relentless pursuer.
   * **Target:** Pac-Man's current grid position.
   * **Cruise Elroy:** Speeds up by 5% when 20 dots remain, and another 5% when 10 dots remain.
2. **Pinky (Pink - "Speedy")**
   * **Behavior:** Ambusher.
   * **Target:** 4 tiles ahead of Pac-Man's current facing direction.
3. **Inky (Cyan - "Inky")**
   * **Behavior:** Tactical / unpredictable.
   * **Target:** Locate tile $T$ 2 steps ahead of Pac-Man. Draw vector from Blinky's current tile position to $T$. Double this vector length to find Inky's target tile.
4. **Clyde (Orange - "Clyde")**
   * **Behavior:** Shy / Cowardly.
   * **Target:** Calculates distance to Pac-Man. If distance $> 8$ tiles, target Pac-Man. If distance $\le 8$ tiles, target his Scatter corner (bottom-left).

#### Ghost States & Mode Timers
1. **SCATTER:** Each ghost targets its designated home corner (Blinky: Top-Right, Pinky: Top-Left, Inky: Bottom-Right, Clyde: Bottom-Left).
2. **CHASE:** Ghosts target coordinates according to their personal algorithms.
   * **Mode Switch Timings (Level 1 default):**
     * Scatter 7s $ightarrow$ Chase 20s
     * Scatter 7s $ightarrow$ Chase 20s
     * Scatter 5s $ightarrow$ Chase 20s
     * Scatter 5s $ightarrow$ Chase Indefinitely
3. **FRIGHTENED:** Triggered when Pac-Man eats a Power Pellet.
   * Duration: 7 seconds (flashes white during last 2 seconds).
   * Ghosts slow down, turn blue, and pick random direction choices at intersections.
   * Reverse direction instantly upon entering mode.
4. **EATEN:** Triggered when Pac-Man touches a Frightened ghost.
   * Rendered as floating eyes only.
   * Moves at 2x speed directly back to the Ghost House door. Resets to Normal state upon exit.

#### Scoring Matrix
* **Dot (Pellet):** 10 points (244 total on board).
* **Energizer (Power Pellet):** 50 points (4 total).
* **Ghosts Eaten (per Power Pellet cycle):** 200, 400, 800, 1600 points.
* **Bonus Fruit:** Cherry (100 pts), Strawberry (300 pts), Orange (500 pts), Apple (700 pts).

---

### 4.3 Modern React.js Coding Standards

1. **High-Performance Canvas Rendering (Decoupled State):**
   * Avoid storing continuous frame data (Pac-Man `x, y` coordinates, ghost positions) inside React `useState`.
   * Use `useRef` to hold mutable game engine instances (`gameEngineRef.current`).
   * Use `useState` / `useReducer` **only** for low-frequency UI updates (`score`, `lives`, `gameState`).

2. **Functional Components & Custom Hooks:**
   * `useGameLoop(callback)` - Handles delta time calculation and RAF lifecycle.
   * `useInputHandler()` - Listens to keydown/keyup, touches, and returns buffered inputs.
   * `useAudio()` - Manages Web Audio API audio nodes safely.

3. **Immutable Grid Constants & Pure Utilities:**
   * `mapLayout.js` exports an immutable template of the map grid.
   * Pure pathfinding functions without side effects.

4. **Clean Architecture & Modular File Separation:**
   * Strict separation between View (DOM/Canvas), Controller (Hooks), and Model (Engine/Physics).

---

## 5. Challenges and Solutions

### Challenge 1: Pac-Man Getting Stuck on Wall Corners
* **Problem:** When turning into a tile corridor, if Pac-Man is even 1 pixel off the exact center alignment of the corridor, tile collision checks mark the direction as blocked.
* **Solution:** Implement **Corner Snap / Auto-Alignment**. When a valid turn is requested, smoothly interpolate Pac-Man's perpendicular position toward the tile center line before applying forward velocity.

### Challenge 2: Ghost "Bouncing" Back and Forth at Intersections
* **Problem:** If target calculations fluctuate slightly between frames, ghosts can alternate decisions and get stuck oscillating back and forth.
* **Solution:** Enforce classic arcade rule: **Ghosts cannot choose a direction that is the exact 180-degree opposite of their current moving direction**, except when transitioning into or out of `FRIGHTENED` mode.

### Challenge 3: React State Stale Closures in `requestAnimationFrame`
* **Problem:** Accessing React state (e.g. `score`, `lives`) inside the game loop closure references stale values captured during initial render.
* **Solution:** Maintain mutable values inside `useRef` for the execution loop, and emit event callbacks to React state setters only when high-level UI changes occur (e.g., score increment, life loss).

---

## 6. Execution Instructions for AI Agent

1. Copy **Prompt 1** from Section 3 into your AI coding assistant (ChatGPT, Claude, Cursor, GitHub Copilot).
2. Inspect and test the generated files to ensure the tile grid renders accurately without console errors.
3. Proceed sequentially through **Prompt 2** to **Prompt 7**.
4. Refer to **Section 4 (Development Process)** whenever tuning speed, target logic, or ghost AI parameters.
