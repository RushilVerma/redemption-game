import { COLLISION_MAX_STEP, clampToBounds, resolveCollisions } from './collision.ts';
import type { Aabb } from './collision.ts';

export interface MovementInput {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
}

export interface Position2 {
  x: number;
  z: number;
}

export interface Direction2 {
  x: number;
  z: number;
}

export interface MovementStep {
  position: Position2;
  direction: Direction2;
}

export const ARENA_HALF_SIZE = 15;
export const PLAYER_RADIUS = 0.5;
export const WALK_SPEED = 4;
export const SPRINT_SPEED = 8;
export const PLAYER_TURN_RATE = 14;

export function calculateMovementDirection(input: MovementInput, cameraYaw: number): Direction2 {
  const forwardAxis = Number(input.forward) - Number(input.backward);
  const rightAxis = Number(input.right) - Number(input.left);

  const x = -Math.sin(cameraYaw) * forwardAxis + Math.cos(cameraYaw) * rightAxis;
  const z = -Math.cos(cameraYaw) * forwardAxis - Math.sin(cameraYaw) * rightAxis;
  const magnitude = Math.hypot(x, z);

  if (magnitude === 0) {
    return { x: 0, z: 0 };
  }

  if (magnitude <= 1) {
    return { x, z };
  }

  return { x: x / magnitude, z: z / magnitude };
}

export function movementSpeed(input: Pick<MovementInput, 'sprint'>): number {
  return input.sprint ? SPRINT_SPEED : WALK_SPEED;
}

export function clampPlayerPosition(
  position: Position2,
  arenaHalfSize = ARENA_HALF_SIZE,
  playerRadius = PLAYER_RADIUS
): Position2 {
  const limit = arenaHalfSize - playerRadius;
  return {
    x: Math.max(-limit, Math.min(limit, position.x)),
    z: Math.max(-limit, Math.min(limit, position.z))
  };
}

/** Walkable area for the player: an outer rectangle plus boxes the player cannot enter. */
export interface MovementWorld {
  bounds: Aabb;
  colliders: readonly Aabb[];
}

function stepThroughWorld(
  position: Position2,
  direction: Direction2,
  distance: number,
  world: MovementWorld
): Position2 {
  // Sub-step so a fast sprint frame cannot jump across a thin wall.
  const steps = Math.max(1, Math.ceil(distance / COLLISION_MAX_STEP));
  const stepDistance = distance / steps;
  let current = position;

  for (let step = 0; step < steps; step += 1) {
    const moved = {
      x: current.x + direction.x * stepDistance,
      z: current.z + direction.z * stepDistance
    };
    current = resolveCollisions(
      clampToBounds(moved, world.bounds, PLAYER_RADIUS),
      PLAYER_RADIUS,
      world.colliders
    );
  }

  return current;
}

export function stepMovement(
  position: Position2,
  input: MovementInput,
  cameraYaw: number,
  deltaTime: number,
  world?: MovementWorld
): MovementStep {
  const direction = calculateMovementDirection(input, cameraYaw);
  const distance = movementSpeed(input) * Math.max(0, deltaTime);

  if (world) {
    return { position: stepThroughWorld(position, direction, distance, world), direction };
  }

  const nextPosition = {
    x: position.x + direction.x * distance,
    z: position.z + direction.z * distance
  };

  return {
    position: clampPlayerPosition(nextPosition),
    direction
  };
}

export function turnTowardMovement(
  currentYaw: number,
  direction: Direction2,
  deltaTime: number
): number {
  if (Math.hypot(direction.x, direction.z) === 0) {
    return currentYaw;
  }

  const targetYaw = Math.atan2(-direction.x, -direction.z);
  const difference = Math.atan2(
    Math.sin(targetYaw - currentYaw),
    Math.cos(targetYaw - currentYaw)
  );
  const damping = 1 - Math.exp(-PLAYER_TURN_RATE * Math.max(0, deltaTime));

  return currentYaw + difference * damping;
}
