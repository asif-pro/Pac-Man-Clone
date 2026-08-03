import { TILE_SIZE, Direction, GhostType, GhostState, GHOST_SPEED, FRIGHTENED_GHOST_SPEED, MAP_WIDTH, MAP_HEIGHT } from '../constants/game';

export class Ghost {
  public x: number;
  public y: number;
  public type: GhostType;
  private currentDirection: Direction = Direction.NONE;
  private radius: number;
  private color: string;

  private spawnGridX: number;
  private spawnGridY: number;

  constructor(type: GhostType, spawnGridX: number, spawnGridY: number) {
    this.type = type;
    this.spawnGridX = spawnGridX;
    this.spawnGridY = spawnGridY;
    this.radius = (TILE_SIZE / 2) * 0.9;
    this.x = spawnGridX * TILE_SIZE + TILE_SIZE / 2;
    this.y = spawnGridY * TILE_SIZE + TILE_SIZE / 2;

    if (type === GhostType.BLINKY) this.color = '#FF0000'; // Red
    else if (type === GhostType.PINKY) this.color = '#FFB8FF'; // Pink
    else if (type === GhostType.INKY) this.color = '#00FFFF'; // Cyan
    else if (type === GhostType.CLYDE) this.color = '#FFB852'; // Orange
    else this.color = '#FFFFFF';
    
    // Initial direction
    this.currentDirection = Direction.UP;
  }

  public resetPosition() {
    this.x = this.spawnGridX * TILE_SIZE + TILE_SIZE / 2;
    this.y = this.spawnGridY * TILE_SIZE + TILE_SIZE / 2;
    this.currentDirection = Direction.UP;
  }

  public update(
    deltaTime: number,
    mapData: number[][],
    state: GhostState,
    playerX: number,
    playerY: number,
    playerDir: Direction,
    blinkyX: number,
    blinkyY: number
  ) {
    const step = state === GhostState.FRIGHTENED ? FRIGHTENED_GHOST_SPEED * (deltaTime / 1000) : GHOST_SPEED * (deltaTime / 1000);
    const gridX = Math.floor(this.x / TILE_SIZE);
    const gridY = Math.floor(this.y / TILE_SIZE);
    const centerX = gridX * TILE_SIZE + TILE_SIZE / 2;
    const centerY = gridY * TILE_SIZE + TILE_SIZE / 2;

    // Check if we reached the center of a tile
    const threshold = step * 1.5; // Need a threshold large enough to not overshoot at 144hz, small enough to feel tight
    const isAtCenter = Math.abs(this.x - centerX) <= threshold && Math.abs(this.y - centerY) <= threshold;

    if (isAtCenter) {
      // Snap exactly to center to avoid drifting
      this.x = centerX;
      this.y = centerY;

      // Determine target based on state and type
      let targetGridX = 0;
      let targetGridY = 0;

      if (state === GhostState.FRIGHTENED) {
        this.chooseRandomDirection(mapData, gridX, gridY);
      } else {
        if (state === GhostState.SCATTER) {
          if (this.type === GhostType.BLINKY) { targetGridX = MAP_WIDTH - 2; targetGridY = 1; }
          else if (this.type === GhostType.PINKY) { targetGridX = 1; targetGridY = 1; }
          else if (this.type === GhostType.INKY) { targetGridX = MAP_WIDTH - 2; targetGridY = MAP_HEIGHT - 2; }
          else if (this.type === GhostType.CLYDE) { targetGridX = 1; targetGridY = MAP_HEIGHT - 2; }
        } else {
          // CHASE logic
        const pGridX = Math.floor(playerX / TILE_SIZE);
        const pGridY = Math.floor(playerY / TILE_SIZE);

        if (this.type === GhostType.BLINKY) {
          targetGridX = pGridX;
          targetGridY = pGridY;
        } else if (this.type === GhostType.PINKY) {
          targetGridX = pGridX;
          targetGridY = pGridY;
          if (playerDir === Direction.UP) targetGridY -= 4;
          else if (playerDir === Direction.DOWN) targetGridY += 4;
          else if (playerDir === Direction.LEFT) targetGridX -= 4;
          else if (playerDir === Direction.RIGHT) targetGridX += 4;
        } else if (this.type === GhostType.INKY) {
          let aheadX = pGridX;
          let aheadY = pGridY;
          if (playerDir === Direction.UP) aheadY -= 2;
          else if (playerDir === Direction.DOWN) aheadY += 2;
          else if (playerDir === Direction.LEFT) aheadX -= 2;
          else if (playerDir === Direction.RIGHT) aheadX += 2;
          
          const bGridX = Math.floor(blinkyX / TILE_SIZE);
          const bGridY = Math.floor(blinkyY / TILE_SIZE);
          const dx = aheadX - bGridX;
          const dy = aheadY - bGridY;
          
          targetGridX = bGridX + dx * 2;
          targetGridY = bGridY + dy * 2;
        } else if (this.type === GhostType.CLYDE) {
          const dx = pGridX - gridX;
          const dy = pGridY - gridY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 8) {
            targetGridX = pGridX;
            targetGridY = pGridY;
          } else {
            targetGridX = 1;
            targetGridY = MAP_HEIGHT - 2;
          }
        }
        this.chooseDirection(mapData, targetGridX, targetGridY, gridX, gridY);
      }
    }
    }

    // Move in current direction
    if (this.currentDirection === Direction.UP) this.y -= step;
    else if (this.currentDirection === Direction.DOWN) this.y += step;
    else if (this.currentDirection === Direction.LEFT) this.x -= step;
    else if (this.currentDirection === Direction.RIGHT) this.x += step;
  }

  private chooseDirection(mapData: number[][], targetX: number, targetY: number, gridX: number, gridY: number) {
    const options: { dir: Direction; dx: number; dy: number }[] = [
      { dir: Direction.UP, dx: 0, dy: -1 },
      { dir: Direction.LEFT, dx: -1, dy: 0 },
      { dir: Direction.DOWN, dx: 0, dy: 1 },
      { dir: Direction.RIGHT, dx: 1, dy: 0 },
    ];

    let minDistance = Infinity;
    let bestDirection = this.currentDirection;
    let foundValid = false;

    for (const opt of options) {
      // Cannot reverse direction
      if (opt.dir === Direction.UP && this.currentDirection === Direction.DOWN) continue;
      if (opt.dir === Direction.DOWN && this.currentDirection === Direction.UP) continue;
      if (opt.dir === Direction.LEFT && this.currentDirection === Direction.RIGHT) continue;
      if (opt.dir === Direction.RIGHT && this.currentDirection === Direction.LEFT) continue;

      const nextX = gridX + opt.dx;
      const nextY = gridY + opt.dy;

      // Ensure inside bounds and not a wall
      if (nextY >= 0 && nextY < MAP_HEIGHT && nextX >= 0 && nextX < MAP_WIDTH) {
        if (mapData[nextY] && (mapData[nextY][nextX] === 0 || mapData[nextY][nextX] === 3)) {
          const distSq = Math.pow(nextX - targetX, 2) + Math.pow(nextY - targetY, 2);
          if (distSq < minDistance) {
            minDistance = distSq;
            bestDirection = opt.dir;
            foundValid = true;
          }
        }
      }
    }

    if (foundValid) {
      this.currentDirection = bestDirection;
    } else {
      // If stuck (dead end), reverse is allowed as fallback
      if (this.currentDirection === Direction.UP) this.currentDirection = Direction.DOWN;
      else if (this.currentDirection === Direction.DOWN) this.currentDirection = Direction.UP;
      else if (this.currentDirection === Direction.LEFT) this.currentDirection = Direction.RIGHT;
      else if (this.currentDirection === Direction.RIGHT) this.currentDirection = Direction.LEFT;
    }
  }

  private chooseRandomDirection(mapData: number[][], gridX: number, gridY: number) {
    const options: { dir: Direction; dx: number; dy: number }[] = [
      { dir: Direction.UP, dx: 0, dy: -1 },
      { dir: Direction.LEFT, dx: -1, dy: 0 },
      { dir: Direction.DOWN, dx: 0, dy: 1 },
      { dir: Direction.RIGHT, dx: 1, dy: 0 },
    ];

    const validOptions: Direction[] = [];

    for (const opt of options) {
      if (opt.dir === Direction.UP && this.currentDirection === Direction.DOWN) continue;
      if (opt.dir === Direction.DOWN && this.currentDirection === Direction.UP) continue;
      if (opt.dir === Direction.LEFT && this.currentDirection === Direction.RIGHT) continue;
      if (opt.dir === Direction.RIGHT && this.currentDirection === Direction.LEFT) continue;

      const nextX = gridX + opt.dx;
      const nextY = gridY + opt.dy;

      if (nextY >= 0 && nextY < MAP_HEIGHT && nextX >= 0 && nextX < MAP_WIDTH) {
        if (mapData[nextY] && (mapData[nextY][nextX] === 0 || mapData[nextY][nextX] === 3)) {
          validOptions.push(opt.dir);
        }
      }
    }

    if (validOptions.length > 0) {
      this.currentDirection = validOptions[Math.floor(Math.random() * validOptions.length)];
    } else {
      if (this.currentDirection === Direction.UP) this.currentDirection = Direction.DOWN;
      else if (this.currentDirection === Direction.DOWN) this.currentDirection = Direction.UP;
      else if (this.currentDirection === Direction.LEFT) this.currentDirection = Direction.RIGHT;
      else if (this.currentDirection === Direction.RIGHT) this.currentDirection = Direction.LEFT;
    }
  }

  public render(context: CanvasRenderingContext2D, state: GhostState) {
    context.fillStyle = state === GhostState.FRIGHTENED ? '#0000FF' : this.color;
    context.beginPath();
    
    // Classic ghost dome shape
    context.arc(this.x, this.y, this.radius, Math.PI, 0);
    context.lineTo(this.x + this.radius, this.y + this.radius);
    
    // Zig-zag bottom
    context.lineTo(this.x + this.radius * 0.33, this.y + this.radius * 0.6);
    context.lineTo(this.x - this.radius * 0.33, this.y + this.radius);
    context.lineTo(this.x - this.radius, this.y + this.radius * 0.6);
    context.lineTo(this.x - this.radius, this.y);
    
    context.fill();
    context.closePath();
    
    if (state === GhostState.FRIGHTENED) {
      // Draw squiggly mouth for frightened ghost
      context.strokeStyle = '#FFB8AE';
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(this.x - this.radius * 0.6, this.y + this.radius * 0.2);
      context.lineTo(this.x - this.radius * 0.3, this.y + this.radius * 0.4);
      context.lineTo(this.x, this.y + this.radius * 0.2);
      context.lineTo(this.x + this.radius * 0.3, this.y + this.radius * 0.4);
      context.lineTo(this.x + this.radius * 0.6, this.y + this.radius * 0.2);
      context.stroke();
      context.closePath();

      // Simple small eyes
      context.fillStyle = '#FFB8AE';
      context.beginPath();
      context.arc(this.x - this.radius * 0.3, this.y - this.radius * 0.2, this.radius * 0.15, 0, 2 * Math.PI);
      context.arc(this.x + this.radius * 0.3, this.y - this.radius * 0.2, this.radius * 0.15, 0, 2 * Math.PI);
      context.fill();
      context.closePath();
    } else {
      // Eyes
      context.fillStyle = '#FFFFFF';
      context.beginPath();
    context.arc(this.x - this.radius * 0.4, this.y - this.radius * 0.2, this.radius * 0.3, 0, 2 * Math.PI);
    context.arc(this.x + this.radius * 0.4, this.y - this.radius * 0.2, this.radius * 0.3, 0, 2 * Math.PI);
    context.fill();
    context.closePath();
    
    // Pupils
    context.fillStyle = '#0000FF';
    let pOffsetX = 0;
    let pOffsetY = 0;
    if (this.currentDirection === Direction.UP) pOffsetY = -2;
    if (this.currentDirection === Direction.DOWN) pOffsetY = 2;
    if (this.currentDirection === Direction.LEFT) pOffsetX = -2;
    if (this.currentDirection === Direction.RIGHT) pOffsetX = 2;
    
    context.beginPath();
      context.arc(this.x - this.radius * 0.4 + pOffsetX, this.y - this.radius * 0.2 + pOffsetY, this.radius * 0.15, 0, 2 * Math.PI);
      context.arc(this.x + this.radius * 0.4 + pOffsetX, this.y - this.radius * 0.2 + pOffsetY, this.radius * 0.15, 0, 2 * Math.PI);
      context.fill();
      context.closePath();
    }
  }
}
