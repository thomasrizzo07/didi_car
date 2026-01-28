
export type GameState = 'MENU' | 'PLAYING' | 'RESCUE' | 'GAME_OVER' | 'LEVEL_WIN' | 'SETTINGS';

export interface Point {
  x: number;
  y: number;
}

export interface GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export interface Cat extends GameObject {
  id: number;
  color: string;
  tailPhase: number;
  isMoving: boolean;
  startX: number;
  endX: number;
  speed: number;
  direction: number;
}

export interface LevelConfig {
  cats: Partial<Cat>[];
  parkingZone: Point & { width: number; height: number; rotation: number };
  startPos: Point & { rotation: number };
}

export interface UserSettings {
  carColor: string;
  catColor: string;
  backgroundType: 'DARK' | 'ASPHALT' | 'SAND';
}
