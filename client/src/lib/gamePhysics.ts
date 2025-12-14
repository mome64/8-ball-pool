import type { Ball, Pocket, Vector2D } from "@shared/schema";
import {
  TABLE,
  FRICTION,
  MIN_VELOCITY,
  RESTITUTION,
  BALL_RADIUS,
  distance,
  normalize,
  subtract,
  add,
  scale,
  dot,
  magnitude,
  getPockets,
} from "./gameConstants";

export function updateBallPhysics(balls: Ball[]): {
  balls: Ball[];
  pocketedThisTurn: number[];
} {
  const pocketedThisTurn: number[] = [];
  const pockets = getPockets();
  const cushion = TABLE.cushionWidth;

  // First, update positions and apply friction
  for (const ball of balls) {
    if (ball.pocketed) continue;

    ball.position.x += ball.velocity.x;
    ball.position.y += ball.velocity.y;

    ball.velocity.x *= FRICTION;
    ball.velocity.y *= FRICTION;

    if (Math.abs(ball.velocity.x) < MIN_VELOCITY) ball.velocity.x = 0;
    if (Math.abs(ball.velocity.y) < MIN_VELOCITY) ball.velocity.y = 0;
  }

  // Handle wall collisions
  for (const ball of balls) {
    if (ball.pocketed) continue;

    const leftBound = cushion + ball.radius;
    const rightBound = TABLE.width - cushion - ball.radius;
    const topBound = cushion + ball.radius;
    const bottomBound = TABLE.height - cushion - ball.radius;

    if (ball.position.x < leftBound) {
      ball.position.x = leftBound;
      ball.velocity.x = -ball.velocity.x * RESTITUTION;
    }
    if (ball.position.x > rightBound) {
      ball.position.x = rightBound;
      ball.velocity.x = -ball.velocity.x * RESTITUTION;
    }
    if (ball.position.y < topBound) {
      ball.position.y = topBound;
      ball.velocity.y = -ball.velocity.y * RESTITUTION;
    }
    if (ball.position.y > bottomBound) {
      ball.position.y = bottomBound;
      ball.velocity.y = -ball.velocity.y * RESTITUTION;
    }
  }

  // Detect all ball collisions first without applying changes immediately
  const collisions: {
    i: number;
    j: number;
    normal: Vector2D;
    impulse: number;
  }[] = [];

  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      const b1 = balls[i];
      const b2 = balls[j];

      if (b1.pocketed || b2.pocketed) continue;

      const dist = distance(b1.position, b2.position);
      const minDist = b1.radius + b2.radius;

      if (dist < minDist && dist > 0) {
        const normal = normalize(subtract(b2.position, b1.position));
        const overlap = minDist - dist;

        // Separate overlapping balls
        b1.position = subtract(b1.position, scale(normal, overlap / 2));
        b2.position = add(b2.position, scale(normal, overlap / 2));

        const relVel = subtract(b1.velocity, b2.velocity);
        const velAlongNormal = dot(relVel, normal);

        if (velAlongNormal > 0) continue;

        const impulse = (-(1 + RESTITUTION) * velAlongNormal) / 2;

        // Store collision data for later processing
        collisions.push({ i, j, normal, impulse });
      }
    }
  }

  // Apply all collision responses
  for (const collision of collisions) {
    const { i, j, normal, impulse } = collision;
    const b1 = balls[i];
    const b2 = balls[j];

    if (b1.pocketed || b2.pocketed) continue;

    const impulseVec = scale(normal, impulse);
    b1.velocity = add(b1.velocity, impulseVec);
    b2.velocity = subtract(b2.velocity, impulseVec);
  }

  // Check for pocketed balls
  for (const ball of balls) {
    if (ball.pocketed) continue;

    for (const pocket of pockets) {
      if (distance(ball.position, pocket) < pocket.radius) {
        ball.pocketed = true;
        ball.velocity = { x: 0, y: 0 };
        pocketedThisTurn.push(ball.number);
        break;
      }
    }
  }

  return { balls, pocketedThisTurn };
}

export function areBallsMoving(balls: Ball[]): boolean {
  return balls.some(
    (ball) =>
      !ball.pocketed &&
      (Math.abs(ball.velocity.x) > MIN_VELOCITY ||
        Math.abs(ball.velocity.y) > MIN_VELOCITY)
  );
}

export function getAimLine(
  cueBall: Ball,
  mousePos: Vector2D,
  maxLength: number = 300
): { start: Vector2D; end: Vector2D; direction: Vector2D } {
  const direction = normalize(subtract(cueBall.position, mousePos));
  const start = cueBall.position;
  const end = add(start, scale(direction, maxLength));

  return { start, end, direction };
}

export function shootCueBall(
  cueBall: Ball,
  direction: Vector2D,
  power: number,
  spin?: Vector2D
): void {
  cueBall.velocity = scale(direction, power);

  // Apply spin if provided (currently not implemented in the Ball interface)
  // if (spin) {
  //   cueBall.spinEffect = {
  //     x: spin.x * power * 0.3, // Scale spin effect based on power
  //     y: spin.y * power * 0.3
  //   };
  // }
}

export function resetCueBall(balls: Ball[]): void {
  const cueBall = balls.find((b) => b.number === 0);
  if (cueBall) {
    cueBall.pocketed = false;
    cueBall.position = { x: TABLE.width * 0.25, y: TABLE.height / 2 };
    cueBall.velocity = { x: 0, y: 0 };
  }
}

export function isValidCueBallPosition(pos: Vector2D, balls: Ball[]): boolean {
  const cushion = TABLE.cushionWidth;
  const radius = BALL_RADIUS;

  if (
    pos.x < cushion + radius ||
    pos.x > TABLE.width - cushion - radius ||
    pos.y < cushion + radius ||
    pos.y > TABLE.height - cushion - radius
  ) {
    return false;
  }

  for (const ball of balls) {
    if (ball.number === 0 || ball.pocketed) continue;
    if (distance(pos, ball.position) < radius * 2 + 2) {
      return false;
    }
  }

  return true;
}
