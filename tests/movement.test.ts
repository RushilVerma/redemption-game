import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateMovementDirection,
  movementSpeed,
  stepMovement,
  turnTowardMovement
} from '../src/movement.ts';
import type { MovementInput } from '../src/movement.ts';

const noInput: MovementInput = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  sprint: false
};

test('diagonal movement is normalized to walking speed', () => {
  const input = { ...noInput, forward: true, right: true };
  const step = stepMovement({ x: 0, z: 0 }, input, 0, 1);

  assert.ok(Math.abs(Math.hypot(step.direction.x, step.direction.z) - 1) < 1e-12);
  assert.ok(Math.abs(Math.hypot(step.position.x, step.position.z) - 4) < 1e-12);
});

test('movement covers the same distance at 30 and 144 updates per second', () => {
  const input = { ...noInput, forward: true };
  const simulateOneSecond = (updatesPerSecond: number): number => {
    let position = { x: 0, z: 0 };

    for (let i = 0; i < updatesPerSecond; i += 1) {
      position = stepMovement(position, input, 0, 1 / updatesPerSecond).position;
    }

    return Math.hypot(position.x, position.z);
  };

  assert.ok(Math.abs(simulateOneSecond(30) - simulateOneSecond(144)) < 1e-10);
  assert.ok(Math.abs(simulateOneSecond(30) - 4) < 1e-10);
});

test('movement direction follows the camera yaw convention', () => {
  const forward = { ...noInput, forward: true };
  const towardNegativeZ = calculateMovementDirection(forward, 0);
  const towardNegativeX = calculateMovementDirection(forward, Math.PI / 2);

  assert.ok(Math.abs(towardNegativeZ.x) < 1e-12);
  assert.equal(towardNegativeZ.z, -1);
  assert.equal(towardNegativeX.x, -1);
  assert.ok(Math.abs(towardNegativeX.z) < 1e-12);
});

test('opposing movement keys cancel', () => {
  const direction = calculateMovementDirection(
    { ...noInput, forward: true, backward: true, left: true, right: true },
    0.73
  );

  assert.deepEqual(direction, { x: 0, z: 0 });
});

test('sprint doubles movement speed', () => {
  assert.equal(movementSpeed(noInput), 4);
  assert.equal(movementSpeed({ ...noInput, sprint: true }), 8);

  const walking = stepMovement({ x: 0, z: 0 }, { ...noInput, forward: true }, 0, 1);
  const sprinting = stepMovement(
    { x: 0, z: 0 },
    { ...noInput, forward: true, sprint: true },
    0,
    1
  );

  assert.equal(Math.abs(walking.position.z), 4);
  assert.equal(Math.abs(sprinting.position.z), 8);
});

test('player position is clamped by the arena edge and player radius', () => {
  const step = stepMovement(
    { x: 14.4, z: 0 },
    { ...noInput, right: true, sprint: true },
    0,
    1
  );

  assert.equal(step.position.x, 14.5);
  assert.ok(step.position.z >= -14.5 && step.position.z <= 14.5);
});

test('player turning takes the shortest arc across the angle boundary', () => {
  const currentYaw = 179 * Math.PI / 180;
  const targetYaw = -179 * Math.PI / 180;
  const direction = {
    x: -Math.sin(targetYaw),
    z: -Math.cos(targetYaw)
  };
  const halfDampingDeltaTime = Math.log(2) / 14;
  const result = turnTowardMovement(currentYaw, direction, halfDampingDeltaTime);
  const shortestDifference = Math.atan2(
    Math.sin(result - currentYaw),
    Math.cos(result - currentYaw)
  );

  assert.ok(shortestDifference > 0);
  assert.ok(Math.abs(shortestDifference - Math.PI / 180) < 1e-10);
});
