import type { Position2 } from './movement.ts';

/** Axis-aligned rectangle on the ground plane (x east, z south), in metres. */
export interface Aabb {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/** Largest distance the player is moved before collisions are resolved again. Must stay below the player radius so thin walls cannot be tunnelled. */
export const COLLISION_MAX_STEP = 0.2;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function aabbFromCenter(centerX: number, centerZ: number, width: number, depth: number): Aabb {
  return {
    minX: centerX - width / 2,
    maxX: centerX + width / 2,
    minZ: centerZ - depth / 2,
    maxZ: centerZ + depth / 2
  };
}

export function aabbContains(box: Aabb, point: Position2): boolean {
  return point.x >= box.minX && point.x <= box.maxX && point.z >= box.minZ && point.z <= box.maxZ;
}

/**
 * Pushes a circle out of a box. Returns the same object when there is no overlap so callers can
 * detect a collision by identity.
 */
export function resolveCircleAabb(position: Position2, radius: number, box: Aabb): Position2 {
  const closestX = clamp(position.x, box.minX, box.maxX);
  const closestZ = clamp(position.z, box.minZ, box.maxZ);
  const dx = position.x - closestX;
  const dz = position.z - closestZ;
  const distanceSquared = dx * dx + dz * dz;

  if (distanceSquared >= radius * radius) {
    return position;
  }

  if (distanceSquared > 0) {
    const distance = Math.sqrt(distanceSquared);
    const push = radius - distance;
    return { x: position.x + dx / distance * push, z: position.z + dz / distance * push };
  }

  // The centre is inside the box: leave through the nearest face.
  const toMinX = position.x - box.minX;
  const toMaxX = box.maxX - position.x;
  const toMinZ = position.z - box.minZ;
  const toMaxZ = box.maxZ - position.z;
  const nearest = Math.min(toMinX, toMaxX, toMinZ, toMaxZ);

  if (nearest === toMinX) {
    return { x: box.minX - radius, z: position.z };
  }
  if (nearest === toMaxX) {
    return { x: box.maxX + radius, z: position.z };
  }
  if (nearest === toMinZ) {
    return { x: position.x, z: box.minZ - radius };
  }
  return { x: position.x, z: box.maxZ + radius };
}

/** Resolves a circle against every collider. Several passes settle corners where two boxes meet. */
export function resolveCollisions(
  position: Position2,
  radius: number,
  colliders: readonly Aabb[],
  maxPasses = 3
): Position2 {
  let current = position;

  for (let pass = 0; pass < maxPasses; pass += 1) {
    let moved = false;
    for (const box of colliders) {
      const next = resolveCircleAabb(current, radius, box);
      if (next !== current) {
        current = next;
        moved = true;
      }
    }
    if (!moved) {
      break;
    }
  }

  return current;
}

/** Keeps a circle of the given radius entirely inside the bounds. */
export function clampToBounds(position: Position2, bounds: Aabb, radius: number): Position2 {
  return {
    x: clamp(position.x, bounds.minX + radius, bounds.maxX - radius),
    z: clamp(position.z, bounds.minZ + radius, bounds.maxZ - radius)
  };
}
