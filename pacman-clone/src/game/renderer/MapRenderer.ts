import { TILE_SIZE, MAP_WIDTH, MAP_HEIGHT } from '../constants/game';

export class MapRenderer {
  public render(context: CanvasRenderingContext2D, mapData: number[][]) {
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        if (mapData[y] && mapData[y][x] === 1) {
          context.fillStyle = '#1919A6'; // Classic Pac-Man wall blue
          context.fillRect(
            x * TILE_SIZE,
            y * TILE_SIZE,
            TILE_SIZE,
            TILE_SIZE
          );
          
          context.strokeStyle = '#2222FF';
          context.lineWidth = 1;
          context.strokeRect(
            x * TILE_SIZE,
            y * TILE_SIZE,
            TILE_SIZE,
            TILE_SIZE
          );
        }
      }
    }
  }
}
