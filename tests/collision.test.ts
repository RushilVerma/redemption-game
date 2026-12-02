import assert from 'node:assert/strict';
import test from 'node:test';
import {
  aabbFromCenter,
  clampToBounds,
  resolveCircleAabb,
  resolveCollisions
} from '../src/collision.ts';
import type { Aabb } from '../src/collision.ts';
import { stepMovement } from '../src/movement.ts';
import type { MovementInput, MovementWorld } from '../src/movement.ts';

const box: Aabb = { minX: -1, maxX: 1, minZ: -1, maxZ: 1 };

const walkEast: MovementInput = { forward: false, backward: false, left: false, right: true, sprint: false };

test('a circle that does not touch a box is returned unchanged', () => {
  const position = { x: 3, z: 0 };
  assert.equal(resolveCircleAabb(position, 0.5, box), position);
});

test('a circle overlapping a face is pushed out to exactly its radius', () => {
  const result = resolveCircleAabb({ x: 1.2, z: 0 }, 0.5, box);
  assert.ok(Math.abs(result.x - 1.5) < 1e-9);
  assert.equal(result.z, 0);
});

test('a circle overlapping a corner is pushed away diagonally', () => {
  const result = resolveCircleAabb({ x: 1.1, z: 1.1 }, 0.5, box);
  const distance = Math.hypot(result.x - 1, result.z - 1);
  assert.ok(Math.abs(distance - 0.5) < 1e-9);
  assert.ok(result.x > 1.1 && result.z > 1.1);
});

test('a centre inside the box leaves through the nearest face', () => {
  const result = resolveCircleAabb({ x: 0.8, z: 0.1 }, 0.5, box);
  assert.deepEqual(result, { x: 1.5, z: 0.1 });
});

test('resolveCollisions settles a position pinched between two boxes', () => {
  const colliders: Aabb[] = [
    { minX: -5, maxX: 5, minZ: 1, maxZ: 2 },
    { minX: 1.2, maxX: 3, minZ: -5, maxZ: 5 }
  ];
  const result = resolveCollisions({ x: 1.0, z: 0.8 }, 0.5, colliders);
  for (const collider of colliders) {
    assert.equal(resolveCircleAabb(result, 0.5 - 1e-6, collider), result);
  }
});

test('clampToBounds keeps the whole circle inside the bounds', () => {
  const result = clampToBounds({ x: 99, z: -99 }, { minX: -10, maxX: 10, minZ: -5, maxZ: 5 }, 0.5);
  assert.deepEqual(result, { x: 9.5, z: -4.5 });
});

test('aabbFromCenter builds a box around its centre', () => {
  assert.deepEqual(aabbFromCenter(2, -3, 4, 2), { minX: 0, maxX: 4, minZ: -4, maxZ: -2 });
});

test('walking into a wall stops at the wall and slides along it', () => {
  const world: MovementWorld = {
    bounds: { minX: -20, maxX: 20, minZ: -20, maxZ: 20 },
    colliders: [{ minX: 2, maxX: 2.2, minZ: -10, maxZ: 10 }]
  };
  const result = stepMovement({ x: 0, z: 0 }, walkEast, 0, 1, world);
  assert.ok(result.position.x <= 2 - 0.5 + 1e-9, `x ${result.position.x} should stop at the wall`);
  assert.ok(result.position.x > 1.4);
});

test('a sprint frame with a large time step cannot tunnel through a thin wall', () => {
  const world: MovementWorld = {
    bounds: { minX: -20, maxX: 20, minZ: -20, maxZ: 20 },
    colliders: [{ minX: 2, maxX: 2.15, minZ: -10, maxZ: 10 }]
  };
  const sprintEast: MovementInput = { ...walkEast, sprint: true };
  // 8 m/s for 0.5 s is a 4 m jump, far larger than the 0.15 m wall.
  const result = stepMovement({ x: 0, z: 0 }, sprintEast, 0, 0.5, world);
  assert.ok(result.position.x <= 2 - 0.5 + 1e-9, `x ${result.position.x} tunnelled through the wall`);
});

test('without a world the movement is unchanged and uses the arena clamp', () => {
  const result = stepMovement({ x: 14.4, z: 0 }, walkEast, 0, 1);
  assert.equal(result.position.x, 14.5);
});
