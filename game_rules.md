# Classic Pac-Man Rules

The AI should follow these gameplay rules throughout development.

## Player

- Starts from the spawn location
- Moves one tile at a time
- Cannot pass through walls
- Always aligned to the maze grid
- Continues moving until blocked
- Movement changes only when the requested direction becomes valid

---

## Pellets

Small pellets:

- Increase score
- Disappear after collection

Power pellets:

- Increase score
- Turn ghosts frightened
- Allow Pac-Man to eat ghosts
- Limited duration

---

## Ghosts

Four ghosts:

- Blinky
- Pinky
- Inky
- Clyde

Each ghost should eventually support:

- Scatter mode
- Chase mode
- Frightened mode
- Eyes mode (return to home)

Ghost personalities should closely resemble the original game.

---

## Winning

Player wins when:

- Every pellet has been collected.

---

## Losing

Player loses a life when:

- Any normal ghost touches Pac-Man.

Game over after all lives are lost.

---
