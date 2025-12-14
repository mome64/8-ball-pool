import type { Ball, Pocket, TableDimensions, Vector2D } from "@shared/schema";

export const TABLE: TableDimensions = {
  width: 800,
  height: 400,
  cushionWidth: 25,
  pocketRadius: 22,
};

export const BALL_RADIUS = 12;
export const FRICTION = 0.985;
export const MIN_VELOCITY = 0.05;
export const MAX_POWER = 20;
export const RESTITUTION = 0.95;

export const BALL_COLORS: { [key: number]: { color: string; stripe: boolean } } = {
  0: { color: '#FFFFFF', stripe: false },
  1: { color: '#FCD116', stripe: false },
  2: { color: '#003DA5', stripe: false },
  3: { color: '#FF0000', stripe: false },
  4: { color: '#4B0082', stripe: false },
  5: { color: '#FF6600', stripe: false },
  6: { color: '#007A33', stripe: false },
  7: { color: '#8B0000', stripe: false },
  8: { color: '#000000', stripe: false },
  9: { color: '#FCD116', stripe: true },
  10: { color: '#003DA5', stripe: true },
  11: { color: '#FF0000', stripe: true },
  12: { color: '#4B0082', stripe: true },
  13: { color: '#FF6600', stripe: true },
  14: { color: '#007A33', stripe: true },
  15: { color: '#8B0000', stripe: true },
};

export function getPockets(): Pocket[] {
  const pw = TABLE.cushionWidth;
  const pr = TABLE.pocketRadius;
  return [
    { x: pw, y: pw, radius: pr },
    { x: TABLE.width / 2, y: pw - 5, radius: pr - 2 },
    { x: TABLE.width - pw, y: pw, radius: pr },
    { x: pw, y: TABLE.height - pw, radius: pr },
    { x: TABLE.width / 2, y: TABLE.height - pw + 5, radius: pr - 2 },
    { x: TABLE.width - pw, y: TABLE.height - pw, radius: pr },
  ];
}

export function createInitialBalls(): Ball[] {
  const balls: Ball[] = [];
  const startX = TABLE.width * 0.75;
  const startY = TABLE.height / 2;
  const spacing = BALL_RADIUS * 2 + 1;

  balls.push({
    id: 0,
    position: { x: TABLE.width * 0.25, y: TABLE.height / 2 },
    velocity: { x: 0, y: 0 },
    radius: BALL_RADIUS,
    color: BALL_COLORS[0].color,
    stripe: false,
    pocketed: false,
    number: 0,
  });

  const rackOrder = [1, 9, 2, 10, 8, 3, 11, 4, 12, 5, 13, 6, 14, 7, 15];
  let ballIndex = 0;

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col <= row; col++) {
      const ballNum = rackOrder[ballIndex];
      const x = startX + row * spacing * Math.cos(Math.PI / 6);
      const y = startY + (col - row / 2) * spacing;

      balls.push({
        id: ballNum,
        position: { x, y },
        velocity: { x: 0, y: 0 },
        radius: BALL_RADIUS,
        color: BALL_COLORS[ballNum].color,
        stripe: BALL_COLORS[ballNum].stripe,
        pocketed: false,
        number: ballNum,
      });
      ballIndex++;
    }
  }

  return balls;
}

export function distance(p1: Vector2D, p2: Vector2D): number {
  return Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
}

export function normalize(v: Vector2D): Vector2D {
  const mag = Math.sqrt(v.x ** 2 + v.y ** 2);
  if (mag === 0) return { x: 0, y: 0 };
  return { x: v.x / mag, y: v.y / mag };
}

export function dot(v1: Vector2D, v2: Vector2D): number {
  return v1.x * v2.x + v1.y * v2.y;
}

export function subtract(v1: Vector2D, v2: Vector2D): Vector2D {
  return { x: v1.x - v2.x, y: v1.y - v2.y };
}

export function add(v1: Vector2D, v2: Vector2D): Vector2D {
  return { x: v1.x + v2.x, y: v1.y + v2.y };
}

export function scale(v: Vector2D, s: number): Vector2D {
  return { x: v.x * s, y: v.y * s };
}

export function magnitude(v: Vector2D): number {
  return Math.sqrt(v.x ** 2 + v.y ** 2);
}
