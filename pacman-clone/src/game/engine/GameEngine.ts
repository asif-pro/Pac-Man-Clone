import { LEVEL_1 } from '../maps/level1';
import { MapRenderer } from '../renderer/MapRenderer';
import { Player } from '../entities/Player';
import { InputSystem } from '../systems/InputSystem';
import { PelletManager } from '../entities/PelletManager';
import { GhostManager } from '../entities/GhostManager';
import { AudioSystem } from '../systems/AudioSystem';
import { TILE_SIZE, GhostState } from '../constants/game';

export interface GameState {
  score: number;
  highScore: number;
  lives: number;
  fps: number;
  status: 'PLAYING' | 'GAME_OVER' | 'WIN';
}

export class GameEngine {
  private mapRenderer: MapRenderer;
  private player: Player;
  private inputSystem: InputSystem;
  private pelletManager: PelletManager;
  private ghostManager: GhostManager;
  public audioSystem: AudioSystem;
  
  private lives: number = 3;
  private highScore: number = 0;
  private status: 'PLAYING' | 'GAME_OVER' | 'WIN' = 'PLAYING';

  private context: CanvasRenderingContext2D | null = null;
  private animationFrameId: number = 0;
  private lastTime: number = 0;
  private fps: number = 0;
  private framesThisSecond: number = 0;
  private lastFpsTime: number = 0;

  private lastWakaTime: number = 0;
  private wasFrightened: boolean = false;

  public onGameStateChange?: (state: GameState) => void;

  constructor() {
    this.mapRenderer = new MapRenderer();
    // Spawn player at grid location x=14, y=23 (a valid path tile)
    this.player = new Player(14, 23);
    this.inputSystem = new InputSystem();
    this.pelletManager = new PelletManager(LEVEL_1);
    this.ghostManager = new GhostManager();
    this.audioSystem = new AudioSystem();
  }

  public start(context: CanvasRenderingContext2D) {
    this.inputSystem.start();
    this.context = context;
    this.lastTime = performance.now();
    this.lastFpsTime = performance.now();
    this.framesThisSecond = 0;
    this.loop(this.lastTime);
  }

  public stop() {
    this.inputSystem.stop();
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = 0;
    }
  }

  private loop = (time: number) => {
    this.animationFrameId = requestAnimationFrame(this.loop);

    const deltaTime = time - this.lastTime;
    this.lastTime = time;

    this.calculateFps(time);

    this.update(deltaTime);
    if (this.context) {
      this.render(this.context);
    }
  };

  private calculateFps(timestamp: number) {
    this.framesThisSecond++;
    if (timestamp - this.lastFpsTime >= 1000) {
      this.fps = this.framesThisSecond;
      this.framesThisSecond = 0;
      this.lastFpsTime = timestamp;
      this.notifyStateChange();
    }
  }

  private update(_deltaTime: number) {
    if (this.status !== 'PLAYING') return;

    const prevScore = this.pelletManager.getScore();
    this.player.update(_deltaTime, LEVEL_1, this.inputSystem);
    const powerEaten = this.pelletManager.checkCollisions(this.player.getX(), this.player.getY());
    
    if (powerEaten) {
      this.ghostManager.triggerFrightenedMode();
      this.audioSystem.startPowerPellet();
    }

    const newScore = this.pelletManager.getScore();
    if (newScore > prevScore && !powerEaten) {
      const now = performance.now();
      if (now - this.lastWakaTime > 150) {
        this.audioSystem.playWaka();
        this.lastWakaTime = now;
      }
    }

    this.ghostManager.update(_deltaTime, LEVEL_1, this.player.getX(), this.player.getY(), this.player.getDirection());

    if (this.wasFrightened && this.ghostManager.state !== GhostState.FRIGHTENED) {
      this.audioSystem.stopPowerPellet();
    }
    this.wasFrightened = this.ghostManager.state === GhostState.FRIGHTENED;

    this.checkEntityCollisions();

    if (this.status === 'PLAYING' && this.pelletManager.getRemainingCount() === 0) {
      this.status = 'WIN';
      this.audioSystem.playWin();
      this.notifyStateChange();
    }

    if (newScore !== prevScore || this.status !== 'PLAYING') {
      if (newScore > this.highScore) {
        this.highScore = newScore;
      }
      this.notifyStateChange();
    }
  }

  private checkEntityCollisions() {
    const px = this.player.getX();
    const py = this.player.getY();
    const threshold = TILE_SIZE * 0.8;

    for (const ghost of this.ghostManager.getGhosts()) {
      const dx = px - ghost.x;
      const dy = py - ghost.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < threshold) {
        if (this.ghostManager.state === GhostState.FRIGHTENED) {
          // Eat ghost
          const points = this.ghostManager.eatGhost(ghost);
          this.pelletManager.addScore(points);
          this.audioSystem.playEatGhost();
        } else {
          // Die
          this.lives--;
          if (this.lives > 0) {
            this.player.resetPosition();
            this.ghostManager.resetPositions();
          } else {
            this.status = 'GAME_OVER';
            this.audioSystem.playGameOver();
          }
          this.notifyStateChange();
          break;
        }
      }
    }
  }

  public restartGame() {
    this.lives = 3;
    this.status = 'PLAYING';
    this.player.resetPosition();
    this.ghostManager.resetPositions();
    this.pelletManager.reset(LEVEL_1);
    this.audioSystem.stopPowerPellet();
    this.wasFrightened = false;
    this.notifyStateChange();
  }

  private notifyStateChange() {
    if (this.onGameStateChange) {
      this.onGameStateChange({
        score: this.pelletManager.getScore(),
        highScore: this.highScore,
        lives: this.lives,
        fps: this.fps,
        status: this.status,
      });
    }
  }

  private render(context: CanvasRenderingContext2D) {
    // Clear canvas
    context.fillStyle = '#000000';
    context.fillRect(0, 0, context.canvas.width, context.canvas.height);

    // Draw map
    this.mapRenderer.render(context, LEVEL_1);

    // Draw pellets
    this.pelletManager.render(context);

    // Draw ghosts
    this.ghostManager.render(context);

    // Draw player
    this.player.render(context);
  }
}
