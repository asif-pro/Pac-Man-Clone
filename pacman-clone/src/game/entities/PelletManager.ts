import { TILE_SIZE, PELLET_SCORE, POWER_PELLET_SCORE } from '../constants/game';

interface Pellet {
  x: number;
  y: number;
  gridX: number;
  gridY: number;
  isPower: boolean;
}

export class PelletManager {
  private pellets: Pellet[] = [];
  private score: number = 0;

  constructor(mapData: number[][]) {
    this.generatePellets(mapData);
  }

  private generatePellets(mapData: number[][]) {
    this.pellets = [];
    for (let y = 0; y < mapData.length; y++) {
      for (let x = 0; x < mapData[y].length; x++) {
        if (mapData[y][x] === 0 || mapData[y][x] === 3) {
          if (x === 14 && y === 23) continue;
          this.pellets.push({
            gridX: x,
            gridY: y,
            x: x * TILE_SIZE + TILE_SIZE / 2,
            y: y * TILE_SIZE + TILE_SIZE / 2,
            isPower: mapData[y][x] === 3,
          });
        }
      }
    }
  }

  public getRemainingCount(): number {
    return this.pellets.length;
  }

  public reset(mapData: number[][]) {
    this.score = 0;
    this.generatePellets(mapData);
  }

  public checkCollisions(playerX: number, playerY: number): boolean {
    const collisionThreshold = TILE_SIZE / 2;
    let powerEaten = false;

    for (let i = this.pellets.length - 1; i >= 0; i--) {
      const p = this.pellets[i];
      const dx = playerX - p.x;
      const dy = playerY - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < collisionThreshold) {
        if (p.isPower) {
          powerEaten = true;
          this.score += POWER_PELLET_SCORE;
        } else {
          this.score += PELLET_SCORE;
        }
        this.pellets.splice(i, 1);
      }
    }

    return powerEaten;
  }

  public getScore(): number {
    return this.score;
  }

  public addScore(points: number) {
    this.score += points;
  }

  public render(context: CanvasRenderingContext2D) {
    context.fillStyle = '#FFB8AE'; // Peach color

    for (const p of this.pellets) {
      context.beginPath();
      context.arc(p.x, p.y, p.isPower ? TILE_SIZE / 3 : TILE_SIZE / 6, 0, Math.PI * 2);
      context.fill();
      context.closePath();
    }
  }
}
