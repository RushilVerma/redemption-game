import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveCollisions } from '../src/collision.ts';
import type { Aabb } from '../src/collision.ts';
import { PLAYER_RADIUS } from '../src/movement.ts';
import {
  BOUNDS,
  COLLIDERS,
  COMMUNAL_TABLES,
  FURNITURE,
  NOTCH,
  REACHABILITY_PROBES,
  RESUME_CAMERA,
  SPAWN,
  WALLS,
  WORKSTATION_SEATS,
  ZONES
} from '../src/office/layout.ts';

// Touching edges are not overlaps; the tolerance absorbs floating-point error in centre/size arithmetic.
const EPSILON = 1e-6;

function overlaps(a: Aabb, b: Aabb): boolean {
  return a.minX < b.maxX - EPSILON && a.maxX > b.minX + EPSILON && a.minZ < b.maxZ - EPSILON && a.maxZ > b.minZ + EPSILON;
}

test('the office has exactly two large communal tables and 24 workstation seats', () => {
  assert.equal(COMMUNAL_TABLES.length, 2);
  assert.equal(WORKSTATION_SEATS.length, 24);
  assert.equal(new Set(WORKSTATION_SEATS.map((seat) => seat.id)).size, 24);
  for (const table of COMMUNAL_TABLES) {
    assert.equal(WORKSTATION_SEATS.filter((seat) => seat.table === table.id).length, 12);
  }
});

test('the footprint matches the plan at 28.0 m by 13.5 m', () => {
  assert.equal(BOUNDS.maxX - BOUNDS.minX, 28);
  assert.equal(BOUNDS.maxZ - BOUNDS.minZ, 13.5);
});

test('every zone lies inside the building', () => {
  for (const zone of ZONES) {
    assert.ok(
      zone.minX >= BOUNDS.minX && zone.maxX <= BOUNDS.maxX && zone.minZ >= BOUNDS.minZ && zone.maxZ <= BOUNDS.maxZ,
      `${zone.id} is outside the footprint`
    );
  }
});

test('every workstation seat is inside the building and outside all furniture', () => {
  for (const seat of WORKSTATION_SEATS) {
    assert.ok(seat.x > BOUNDS.minX && seat.x < BOUNDS.maxX && seat.z > BOUNDS.minZ && seat.z < BOUNDS.maxZ, `${seat.id} outside`);
    const point: Aabb = { minX: seat.x, maxX: seat.x, minZ: seat.z, maxZ: seat.z };
    for (const item of FURNITURE) {
      assert.ok(!overlaps(point, item), `${seat.id} sits inside ${item.id}`);
    }
  }
});

test('no two pieces of major furniture overlap each other', () => {
  for (let first = 0; first < FURNITURE.length; first += 1) {
    for (let second = first + 1; second < FURNITURE.length; second += 1) {
      const a = FURNITURE[first]!;
      const b = FURNITURE[second]!;
      assert.ok(!overlaps(a, b), `${a.id} overlaps ${b.id}`);
    }
  }
});

test('no furniture overlaps a wall or the notch', () => {
  for (const item of FURNITURE) {
    for (const blocker of [NOTCH, ...WALLS]) {
      assert.ok(!overlaps(item, blocker), `${item.id} overlaps a wall`);
    }
  }
});

test('the spawn point and resume camera are inside the building and not blocked', () => {
  assert.equal(resolveCollisions(SPAWN, PLAYER_RADIUS, COLLIDERS), SPAWN);
  assert.ok(RESUME_CAMERA.x > BOUNDS.minX && RESUME_CAMERA.x < BOUNDS.maxX);
  assert.ok(RESUME_CAMERA.z > BOUNDS.minZ && RESUME_CAMERA.z < BOUNDS.maxZ);
});

test('the player can walk from the entrance to every zone (flood fill at the real player radius)', () => {
  const cell = 0.1;
  const columns = Math.round((BOUNDS.maxX - BOUNDS.minX) / cell) + 1;
  const rows = Math.round((BOUNDS.maxZ - BOUNDS.minZ) / cell) + 1;
  const toIndex = (column: number, row: number): number => row * columns + column;
  const free = new Uint8Array(columns * rows);

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const point = { x: BOUNDS.minX + column * cell, z: BOUNDS.minZ + row * cell };
      const insideBounds =
        point.x >= BOUNDS.minX + PLAYER_RADIUS - 1e-9 &&
        point.x <= BOUNDS.maxX - PLAYER_RADIUS + 1e-9 &&
        point.z >= BOUNDS.minZ + PLAYER_RADIUS - 1e-9 &&
        point.z <= BOUNDS.maxZ - PLAYER_RADIUS + 1e-9;
      free[toIndex(column, row)] = insideBounds && resolveCollisions(point, PLAYER_RADIUS, COLLIDERS) === point ? 1 : 0;
    }
  }

  const cellOf = (x: number, z: number): { column: number; row: number } => ({
    column: Math.round((x - BOUNDS.minX) / cell),
    row: Math.round((z - BOUNDS.minZ) / cell)
  });

  const visited = new Uint8Array(columns * rows);
  const start = cellOf(SPAWN.x, SPAWN.z);
  assert.equal(free[toIndex(start.column, start.row)], 1, 'spawn cell must be free');

  const queue: number[] = [toIndex(start.column, start.row)];
  visited[queue[0]!] = 1;
  while (queue.length > 0) {
    const current = queue.pop()!;
    const column = current % columns;
    const row = Math.floor(current / columns);
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nc = column + dc;
      const nr = row + dr;
      if (nc < 0 || nr < 0 || nc >= columns || nr >= rows) {
        continue;
      }
      const index = toIndex(nc, nr);
      if (free[index] === 1 && visited[index] === 0) {
        visited[index] = 1;
        queue.push(index);
      }
    }
  }

  for (const probe of REACHABILITY_PROBES) {
    const target = cellOf(probe.x, probe.z);
    const index = toIndex(target.column, target.row);
    assert.equal(free[index], 1, `probe ${probe.id} is blocked or outside the walkable area`);
    assert.equal(visited[index], 1, `probe ${probe.id} cannot be reached from the entrance`);
  }
});
