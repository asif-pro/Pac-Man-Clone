import { Ghost } from './Ghost';
import { GhostType, GhostState, Direction } from '../constants/game';

export class GhostManager {
  private ghosts: Ghost[] = [];
  public state: GhostState = GhostState.SCATTER;
  private modeTimer: number = 0;
  private ghostsEatenThisPowerUp: number = 0;
  
  constructor() {
    this.resetPositions();
  }

  public getGhosts(): Ghost[] {
    return this.ghosts;
  }

  public resetPositions() {
    this.state = GhostState.SCATTER;
    this.modeTimer = 0;
    this.ghosts = [];
    this.ghosts.push(new Ghost(GhostType.BLINKY, 13, 11));
    this.ghosts.push(new Ghost(GhostType.PINKY, 13, 14));
    this.ghosts.push(new Ghost(GhostType.INKY, 12, 14));
    this.ghosts.push(new Ghost(GhostType.CLYDE, 15, 14));
  }

  public triggerFrightenedMode() {
    this.state = GhostState.FRIGHTENED;
    this.modeTimer = 0;
    this.ghostsEatenThisPowerUp = 0;
  }

  public eatGhost(ghost: Ghost): number {
    ghost.resetPosition();
    this.ghostsEatenThisPowerUp++;
    // Points scale: 200, 400, 800, 1600
    return Math.pow(2, this.ghostsEatenThisPowerUp) * 100;
  }

  public update(
    deltaTime: number,
    mapData: number[][],
    playerX: number,
    playerY: number,
    playerDir: Direction
  ) {
    this.modeTimer += deltaTime;
    
    // Switch between SCATTER (7s) and CHASE (20s) and FRIGHTENED (7s)
    if (this.state === GhostState.SCATTER && this.modeTimer > 7000) {
      this.state = GhostState.CHASE;
      this.modeTimer = 0;
    } else if (this.state === GhostState.CHASE && this.modeTimer > 20000) {
      this.state = GhostState.SCATTER;
      this.modeTimer = 0;
    } else if (this.state === GhostState.FRIGHTENED && this.modeTimer > 7000) {
      this.state = GhostState.CHASE;
      this.modeTimer = 0;
    }

    // Find Blinky for Inky's logic
    const blinky = this.ghosts.find(g => g.type === GhostType.BLINKY);
    const blinkyX = blinky ? blinky.x : 0;
    const blinkyY = blinky ? blinky.y : 0;

    for (const ghost of this.ghosts) {
      ghost.update(deltaTime, mapData, this.state, playerX, playerY, playerDir, blinkyX, blinkyY);
    }
  }

  public render(context: CanvasRenderingContext2D) {
    for (const ghost of this.ghosts) {
      ghost.render(context, this.state);
    }
  }
}
