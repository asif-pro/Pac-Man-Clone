import { TILE_SIZE, Direction, PLAYER_SPEED } from '../constants/game';
import { InputSystem } from '../systems/InputSystem';

export class Player {
  private x: number;
  private y: number;
  private radius: number;
  private currentDirection: Direction = Direction.NONE;
  private mouthOpen: number = 0.2;
  private mouthOpening: boolean = false;

  private spawnGridX: number;
  private spawnGridY: number;

  constructor(spawnGridX: number, spawnGridY: number) {
    this.spawnGridX = spawnGridX;
    this.spawnGridY = spawnGridY;
    this.radius = (TILE_SIZE / 2) * 0.9;
    this.x = spawnGridX * TILE_SIZE + TILE_SIZE / 2;
    this.y = spawnGridY * TILE_SIZE + TILE_SIZE / 2;
  }

  public resetPosition() {
    this.x = this.spawnGridX * TILE_SIZE + TILE_SIZE / 2;
    this.y = this.spawnGridY * TILE_SIZE + TILE_SIZE / 2;
    this.currentDirection = Direction.NONE;
  }

  public getX(): number {
    return this.x;
  }

  public getY(): number {
    return this.y;
  }

  public getDirection(): Direction {
    return this.currentDirection;
  }

  public update(deltaTime: number, mapData: number[][], inputSystem: InputSystem) {
    const requested = inputSystem.getRequestedDirection();
    
    // Attempt to turn
    if (requested !== Direction.NONE && requested !== this.currentDirection) {
      if (this.canTurn(requested, mapData)) {
        this.currentDirection = requested;
        this.snapToGrid();
      }
    }

    // Move in current direction
    if (this.currentDirection !== Direction.NONE) {
      const step = PLAYER_SPEED * (deltaTime / 1000);
      
      // Stop at wall center
      if (this.isWallAhead(this.currentDirection, mapData, step)) {
        this.snapToGrid();
      } else {
        // Move
        if (this.currentDirection === Direction.UP) this.y -= step;
        else if (this.currentDirection === Direction.DOWN) this.y += step;
        else if (this.currentDirection === Direction.LEFT) this.x -= step;
        else if (this.currentDirection === Direction.RIGHT) this.x += step;

        // Animate mouth
        const mouthSpeed = 0.015 * (deltaTime / 16);
        if (this.mouthOpening) {
          this.mouthOpen += mouthSpeed;
          if (this.mouthOpen >= 0.25) {
            this.mouthOpen = 0.25;
            this.mouthOpening = false;
          }
        } else {
          this.mouthOpen -= mouthSpeed;
          if (this.mouthOpen <= 0) {
            this.mouthOpen = 0;
            this.mouthOpening = true;
          }
        }
      }
    }
  }

  private canTurn(requested: Direction, mapData: number[][]): boolean {
    // 180 degree turns are always allowed
    if (
      (this.currentDirection === Direction.UP && requested === Direction.DOWN) ||
      (this.currentDirection === Direction.DOWN && requested === Direction.UP) ||
      (this.currentDirection === Direction.LEFT && requested === Direction.RIGHT) ||
      (this.currentDirection === Direction.RIGHT && requested === Direction.LEFT)
    ) {
      return !this.isWallInDirection(requested, mapData);
    }

    // 90 degree turns require grid alignment
    const gridX = Math.floor(this.x / TILE_SIZE);
    const gridY = Math.floor(this.y / TILE_SIZE);
    const centerX = gridX * TILE_SIZE + TILE_SIZE / 2;
    const centerY = gridY * TILE_SIZE + TILE_SIZE / 2;
    
    const threshold = 2.0; 
    
    const isAligned = Math.abs(this.x - centerX) <= threshold && Math.abs(this.y - centerY) <= threshold;
    if (!isAligned) return false;

    return !this.isWallInDirection(requested, mapData);
  }

  private isWallInDirection(dir: Direction, mapData: number[][]): boolean {
    let gridX = Math.floor(this.x / TILE_SIZE);
    let gridY = Math.floor(this.y / TILE_SIZE);

    if (dir === Direction.UP) gridY -= 1;
    else if (dir === Direction.DOWN) gridY += 1;
    else if (dir === Direction.LEFT) gridX -= 1;
    else if (dir === Direction.RIGHT) gridX += 1;

    return mapData[gridY] && mapData[gridY][gridX] === 1;
  }

  private isWallAhead(dir: Direction, mapData: number[][], step: number): boolean {
    const gridX = Math.floor(this.x / TILE_SIZE);
    const gridY = Math.floor(this.y / TILE_SIZE);
    const centerX = gridX * TILE_SIZE + TILE_SIZE / 2;
    const centerY = gridY * TILE_SIZE + TILE_SIZE / 2;

    if (this.isWallInDirection(dir, mapData)) {
      if (dir === Direction.UP && this.y - step <= centerY) return true;
      if (dir === Direction.DOWN && this.y + step >= centerY) return true;
      if (dir === Direction.LEFT && this.x - step <= centerX) return true;
      if (dir === Direction.RIGHT && this.x + step >= centerX) return true;
    }
    return false;
  }

  private snapToGrid() {
    const gridX = Math.floor(this.x / TILE_SIZE);
    const gridY = Math.floor(this.y / TILE_SIZE);
    this.x = gridX * TILE_SIZE + TILE_SIZE / 2;
    this.y = gridY * TILE_SIZE + TILE_SIZE / 2;
  }

  public render(context: CanvasRenderingContext2D) {
    context.fillStyle = '#FFFF00';
    context.beginPath();
    
    let startAngle = this.mouthOpen * Math.PI;
    let endAngle = (2 - this.mouthOpen) * Math.PI;

    // Rotate mouth based on direction
    if (this.currentDirection === Direction.DOWN) {
      startAngle += 0.5 * Math.PI;
      endAngle += 0.5 * Math.PI;
    } else if (this.currentDirection === Direction.LEFT) {
      startAngle += 1.0 * Math.PI;
      endAngle += 1.0 * Math.PI;
    } else if (this.currentDirection === Direction.UP) {
      startAngle += 1.5 * Math.PI;
      endAngle += 1.5 * Math.PI;
    }

    context.arc(this.x, this.y, this.radius, startAngle, endAngle);
    context.lineTo(this.x, this.y);
    context.fill();
    context.closePath();
  }
}
