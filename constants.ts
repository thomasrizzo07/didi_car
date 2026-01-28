
import { LevelConfig } from './types';

export const COLORS = {
  CAR: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffffff'],
  CAT: ['#ffa500', '#808080', '#000000', '#ffffff', '#deb887'],
  BACKGROUNDS: {
    DARK: '#1a1a1a',
    ASPHALT: '#333333',
    SAND: '#c2b280'
  }
};

export const LEVELS: LevelConfig[] = [
  { // Level 1
    startPos: { x: 100, y: 300, rotation: 0 },
    parkingZone: { x: 700, y: 300, width: 80, height: 140, rotation: 0 },
    cats: [{ x: 400, y: 300 }]
  },
  { // Level 2
    startPos: { x: 100, y: 150, rotation: 0 },
    parkingZone: { x: 700, y: 450, width: 80, height: 140, rotation: Math.PI / 2 },
    cats: [{ x: 300, y: 200 }, { x: 500, y: 400 }]
  },
  { // Level 3
    startPos: { x: 100, y: 300, rotation: 0 },
    parkingZone: { x: 400, y: 100, width: 80, height: 140, rotation: 0 },
    cats: [{ x: 300, y: 300 }, { x: 500, y: 300, isMoving: true, startX: 450, endX: 650 }]
  },
  { // Level 4
    startPos: { x: 50, y: 50, rotation: Math.PI/4 },
    parkingZone: { x: 700, y: 500, width: 80, height: 140, rotation: -Math.PI/4 },
    cats: [{ x: 200, y: 200 }, { x: 400, y: 400 }, { x: 600, y: 200 }]
  },
  { // Level 5
    startPos: { x: 100, y: 300, rotation: 0 },
    parkingZone: { x: 700, y: 100, width: 80, height: 140, rotation: 0 },
    cats: Array.from({ length: 5 }, (_, i) => ({ x: 200 + i * 100, y: 300 + (i % 2 === 0 ? 50 : -50) }))
  },
  { // Level 6
    startPos: { x: 400, y: 500, rotation: -Math.PI / 2 },
    parkingZone: { x: 400, y: 100, width: 80, height: 140, rotation: Math.PI },
    cats: [{ x: 300, y: 250, isMoving: true, startX: 200, endX: 600 }, { x: 500, y: 350, isMoving: true, startX: 200, endX: 600 }]
  },
  { // Level 7
    startPos: { x: 100, y: 300, rotation: 0 },
    parkingZone: { x: 750, y: 300, width: 60, height: 100, rotation: 0 },
    cats: Array.from({ length: 8 }, (_, i) => ({ x: 300 + Math.random() * 300, y: 100 + i * 60 }))
  },
  { // Level 8
    startPos: { x: 50, y: 550, rotation: -Math.PI/4 },
    parkingZone: { x: 750, y: 50, width: 80, height: 140, rotation: 0 },
    cats: [{ x: 400, y: 300, isMoving: true, startX: 100, endX: 700 }]
  },
  { // Level 9
    startPos: { x: 400, y: 300, rotation: 0 },
    parkingZone: { x: 50, y: 50, width: 80, height: 140, rotation: Math.PI/2 },
    cats: Array.from({ length: 12 }, (_, i) => ({ x: Math.random() * 800, y: Math.random() * 600 }))
  },
  { // Level 10
    startPos: { x: 100, y: 100, rotation: 0 },
    parkingZone: { x: 700, y: 500, width: 60, height: 100, rotation: 0 },
    cats: Array.from({ length: 15 }, (_, i) => ({ x: 150 + i * 40, y: 100 + Math.sin(i) * 200 }))
  }
];
