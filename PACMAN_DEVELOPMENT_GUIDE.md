# Pac-Man Clone Development Guide (React.js + Browser Only)

> **Version:** 1.0
>
> **Project Status:** ✅ **ALL PHASES COMPLETED** (Including PWA integration)
>
> **Purpose:** This document is intended to guide an AI coding agent in building a classic Pac-Man game **incrementally**. The AI must **never attempt to build the entire game in one step.** Every phase must be completed, tested, and validated before moving to the next.

---

# 1. Project Goal

## Objective

Develop a fully playable browser-based Pac-Man game that faithfully follows the mechanics of the original arcade game while using modern React.js architecture and coding standards.

The project should be:

- Browser compatible
- Built with React.js
- Written in TypeScript
- No game engines
    - ❌ Phaser
    - ❌ Unity
    - ❌ Babylon
    - ❌ Three.js
    - ❌ Pixi.js
- Rendering should use either:
    - HTML Canvas API (Preferred)
    - OR SVG
- Responsive
- Maintainable
- Modular
- Easily extendable

The AI agent must develop the game in small milestones instead of generating everything at once.

---

# Core Requirements

The finished game should include all core mechanics of the original Pac-Man.

## Gameplay Rules

- Maze based movement
- Grid based movement
- Continuous movement
- No diagonal movement
- Collision with walls
- Food pellets
- Power pellets
- Ghost AI
- Score
- Lives
- Win condition
- Lose condition
- Restart game
- Pause
- Keyboard controls
- Sound support (optional until final stages)

---

[Game Rules](game_rules.md)

[Technical Constraints](.agents/skills/technical_rules/SKILL.md)

[React Coding Standards](react_coding_standards.md)

[Project Structure](project_structure.md)

[Principles](principles.md)

[Components](components.md)

---

## State

Separate:

- UI State
- Game State

Avoid unnecessary re-renders.

---

## Hooks

Use custom hooks for:

- keyboard input
- animation loop
- resize observer
- collision helpers

---

## Types

Every interface should be explicitly typed.

Avoid `any`.

---

## Constants

Magic numbers should never exist.

Store values inside:

```
constants/
```

Example

```
PLAYER_SPEED

TILE_SIZE

MAP_WIDTH

POWER_PELLET_SCORE
```

---

## Folder Responsibilities

### components

React UI

### engine

Game loop

### entities

Pacman

Ghosts

Pellets

Walls

### systems

Collision

Movement

AI

Score

Lives

### renderer

Canvas rendering

### maps

Maze definitions

### hooks

React hooks

### utils

Pure helper functions

---

# Performance Standards

- requestAnimationFrame
- No unnecessary React state updates
- No component re-render each frame
- Memoization where useful
- Pure rendering pipeline
- Immutable game state updates where appropriate

---

# Code Quality

The AI should always produce:

- Readable code
- Small functions
- Strong typing
- Self-documenting names
- Comments only when necessary
- Modular architecture
- Reusable utilities

---

# 2. Initial Plan / Proposed Game Structure

---

# High-Level Architecture

```
React App

    ↓

Canvas Component

    ↓

Game Engine

    ↓

Game Loop

    ↓

Systems

    Movement

    Collision

    Rendering

    AI

    Score

    Lives
```

---

# Development Steps

The AI **must complete only one phase at a time**.

Never skip phases.

Never build future systems early.

Each phase must compile successfully before continuing.

---

## Phase 1

### Project Setup

Goals

- Create React project
- Configure TypeScript
- Setup ESLint
- Setup Prettier
- Configure folder structure
- Create Canvas component
- Render empty canvas

Deliverables

- Running application
- Empty canvas
- Clean architecture

Testing

- App loads
- Canvas visible

---

## Phase 2

### Game Loop

Goals

Create

- requestAnimationFrame loop
- delta time
- FPS helper
- game engine skeleton

Testing

- Animation loop runs
- FPS stable

---

## Phase 3

### Tile Map

Goals

- Grid
- Maze data
- Tile rendering
- Wall rendering

Testing

- Maze displayed
- Correct tile positions

---

## Phase 4

### Pac-Man Rendering

Goals

- Player entity
- Spawn location
- Draw player
- Grid alignment

Testing

- Player visible

---

## Phase 5

### Movement

Goals

Keyboard controls

Movement

Direction queue

Wall collision

Testing

- Smooth movement
- No clipping

---

## Phase 6

### Pellets

Goals

Generate pellets

Collect pellets

Increase score

Testing

- Pellets disappear
- Score updates

---

## Phase 7

### UI

Goals

Display

- Score
- Lives
- Level

Testing

UI updates correctly.

---

## Phase 8

### Ghost Framework

Goals

Create ghost entities

Spawn ghosts

Basic movement

Testing

Ghosts move.

---

## Phase 9

### Ghost AI

Goals

Implement

Scatter

Chase

Frightened

Eyes

Testing

Behavior verified.

---

## Phase 10

### Collision

Goals

Ghost collisions

Lives

Respawn

Testing

Lives decrease.

---

## Phase 11

### Power Pellets

Goals

Ghost frightened mode

Ghost eating

Bonus score

Testing

Works correctly.

---

## Phase 12

### Win/Lose Conditions

Goals

Victory

Game over

Restart

Testing

All states verified.

---

## Phase 13

### Audio

Goals

Effects

Music

Mute

Testing

Audio synchronized.

---

## Phase 14

### Polish

Goals

Animations

Transitions

Optimizations

Accessibility

Responsive layout

PWA Integration (`vite-plugin-pwa` for native offline app installation)

Testing

Production ready.

---

# Testing Approach

Every development phase must include:

## Unit Testing

Where appropriate

- Utility functions
- Movement calculations
- Collision detection

---

## Manual Testing

Verify:

Movement

Collision

Rendering

Game rules

Input

Edge cases

---

## Regression Testing

Ensure previously completed features still work.

---

## Expected Challenges

- Smooth movement
- Ghost AI
- Timing synchronization
- Collision precision
- Maintaining grid alignment
- Efficient rendering
- Input buffering
- Game state management

---

# 3. Prompting Strategy

The AI agent should follow these rules when generating code.

---

## Rule 1

Only solve the current phase.

---

## Rule 2

Never implement future phases.

---

## Rule 3

Do not create placeholder code for future systems.

---

## Rule 4

Produce production-quality code.

---

## Rule 5

Explain architectural decisions before coding.

---

## Rule 6

After completing a phase, summarize:

- What was implemented
- Why
- Remaining work

---

## Rule 7

Never refactor unrelated code.

---

## Rule 8

Maintain backward compatibility.

---

## Rule 9

Use reusable abstractions.

---

## Rule 10

If requirements are ambiguous, stop and document assumptions instead of inventing mechanics.

---

## Recommended Prompt Format

For each phase, the AI agent should receive prompts in this structure:

```text
Current Phase:
<phase number>

Objectives:
- ...

Constraints:
- Do not implement future phases
- Follow the architecture in this document
- Produce production-ready code
- Ensure the project builds successfully

Expected Deliverables:
- ...
```

---

# 4. Development Process

The AI must follow this workflow for every phase.

```
Understand requirements

↓

Design

↓

Implement

↓

Compile

↓

Test

↓

Fix

↓

Review

↓

Document

↓

Proceed to next phase
```

At the end of each phase, include:

- Summary of completed work
- Files created or modified
- Key design decisions
- Test results
- Known limitations
- Next phase recommendation

Do not proceed to the next phase until the current phase is complete and validated.

---

# Documentation Expectations

Each completed phase should update the project documentation with:

- Overview
- Objectives achieved
- Architecture changes
- APIs introduced
- Testing performed
- Remaining tasks

---

# 5. Challenges and Solutions

| Challenge | Recommended Solution |
|-----------|----------------------|
| Smooth movement | Use delta-time with `requestAnimationFrame` and grid-based interpolation |
| Collision precision | Perform tile-based collision detection before movement |
| Ghost AI complexity | Implement behavior incrementally (random → scatter → chase → frightened → eyes) |
| React performance | Keep high-frequency game state outside React render cycle |
| Excessive re-renders | Use refs and imperative Canvas rendering instead of updating React state every frame |
| Input responsiveness | Maintain a direction queue to allow buffered turns |
| Maintainability | Organize logic into engine, systems, entities, renderer, and utilities |
| Debugging | Add optional debug overlays (grid, hitboxes, FPS) during development |

---

# Definition of Done

The project is complete only when all of the following are true:

- All classic Pac-Man core mechanics are implemented.
- The game runs entirely in a modern browser.
- No game engine or physics engine is used.
- React.js and TypeScript are used throughout.
- The architecture is modular and maintainable.
- All development phases have been completed sequentially.
- Each phase has been tested before moving to the next.
- The codebase follows modern React best practices and coding standards.
- The game is responsive, performant, and production-ready.

---

# Final Instructions to the AI Agent

Before starting any work, read this document completely.

For every development iteration:

1. Implement **only the current phase**.
2. Do not anticipate or implement future features.
3. Keep the code modular, typed, and production-ready.
4. Verify the application builds and runs successfully.
5. Test the completed functionality.
6. Document the work performed.
7. Wait for approval before proceeding to the next phase.

This disciplined, milestone-based approach ensures a maintainable, testable, and high-quality implementation of a classic Pac-Man game in React.js without relying on any game engine.