import { Direction } from '../constants/game';

export class InputSystem {
  private requestedDirection: Direction = Direction.NONE;

  public start() {
    window.addEventListener('keydown', this.handleKeyDown);
  }

  public stop() {
    window.removeEventListener('keydown', this.handleKeyDown);
  }

  public getRequestedDirection(): Direction {
    return this.requestedDirection;
  }

  private handleKeyDown = (event: KeyboardEvent) => {
    switch (event.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        this.requestedDirection = Direction.UP;
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        this.requestedDirection = Direction.DOWN;
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        this.requestedDirection = Direction.LEFT;
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        this.requestedDirection = Direction.RIGHT;
        break;
    }
  };
}
