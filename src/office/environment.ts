import { Color, Entity } from 'playcanvas';
import type { StandardMaterial } from 'playcanvas';
import { box, node, part } from './kit.ts';
import type { BuildContext } from './kit.ts';
import {
  BOUNDS,
  CEILING_HEIGHT,
  ENTRY,
  OUTLINE,
  WALLS,
  WALL_HEIGHT,
  WINDOW_BAND
} from './layout.ts';
import type { Wall } from './layout.ts';

/**
 * Perimeter walls are single-sided planes facing into the building. Seen from outside they are
 * invisible, so the third-person camera can sit outside the building (a dollhouse cut-away) without
 * a wall blocking the view. A thin dark cap on top keeps the outline readable from above.
 */
function perimeterPanel(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  material: StandardMaterial,
  from: { x: number; z: number },
  to: { x: number; z: number },
  y0: number,
  y1: number
): void {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const length = Math.hypot(dx, dz);
  if (length < 1e-6 || y1 - y0 < 1e-6) {
    return;
  }
  // The outline runs clockwise, so the inward normal is (-dz, dx).
  const yaw = Math.atan2(-dz / length, dx / length) * 180 / Math.PI;
  part(
    ctx,
    parent,
    name,
    'plane',
    material,
    [(from.x + to.x) / 2, (y0 + y1) / 2, (from.z + to.z) / 2],
    [length, 1, y1 - y0],
    { rot: [90, yaw, 0], batch: false, castShadows: false }
  );
}

interface Span {
  from: number;
  to: number;
  material: StandardMaterial;
}

function buildPerimeter(ctx: BuildContext, parent: Entity): void {
  const { palette } = ctx;
  const walls = node(parent, 'PerimeterWalls');
  const windows = node(parent, 'Windows');

  for (let index = 0; index < OUTLINE.length; index += 1) {
    const a = OUTLINE[index]!;
    const b = OUTLINE[(index + 1) % OUTLINE.length]!;
    const edgeName = `Edge_${index + 1}`;
    const alongX = a.z === b.z;

    // Spans along the edge, expressed in the edge's own running coordinate (x or z).
    const start = alongX ? a.x : a.z;
    const end = alongX ? b.x : b.z;
    const spans: Span[] = [{ from: start, to: end, material: palette.plaster }];

    if (alongX && a.z === BOUNDS.minZ) {
      // North wall: dark feature wall over the waiting alcove and pantry, window band in between.
      spans.length = 0;
      spans.push(
        { from: BOUNDS.minX, to: WINDOW_BAND.minX, material: palette.plasterDark },
        { from: WINDOW_BAND.minX, to: WINDOW_BAND.maxX, material: palette.plaster },
        { from: WINDOW_BAND.maxX, to: BOUNDS.maxX, material: palette.plasterDark }
      );
    } else if (!alongX && a.x === BOUNDS.minX) {
      // West wall runs from z=4.85 up to -6.75. Dark over the waiting alcove.
      spans.length = 0;
      spans.push(
        { from: a.z, to: ENTRY.maxZ, material: palette.plaster },
        { from: ENTRY.maxZ, to: ENTRY.minZ, material: palette.plaster },
        { from: ENTRY.minZ, to: -2.2, material: palette.plaster },
        { from: -2.2, to: b.z, material: palette.plasterDark }
      );
    }

    spans.forEach((span, spanIndex) => {
      const p0 = alongX ? { x: span.from, z: a.z } : { x: a.x, z: span.from };
      const p1 = alongX ? { x: span.to, z: a.z } : { x: a.x, z: span.to };
      const name = `${edgeName}_${spanIndex + 1}`;
      const isEntryGap = !alongX && a.x === BOUNDS.minX && Math.abs(span.from - ENTRY.maxZ) < 1e-9 && Math.abs(span.to - ENTRY.minZ) < 1e-9;
      const isWindow = alongX && a.z === BOUNDS.minZ && span.material === palette.plaster;

      if (isEntryGap) {
        perimeterPanel(ctx, walls, `${name}_Lintel`, span.material, p0, p1, ENTRY.height, WALL_HEIGHT);
      } else if (isWindow) {
        perimeterPanel(ctx, walls, `${name}_Sill`, span.material, p0, p1, 0, WINDOW_BAND.sillHeight);
        perimeterPanel(ctx, walls, `${name}_Header`, span.material, p0, p1, WINDOW_BAND.topHeight, WALL_HEIGHT);
        perimeterPanel(ctx, windows, `${name}_Glass`, palette.windowGlass, p0, p1, WINDOW_BAND.sillHeight, WINDOW_BAND.topHeight);
      } else {
        perimeterPanel(ctx, walls, name, span.material, p0, p1, 0, WALL_HEIGHT);
      }
    });

    // Dark cap along the top of the wall, centred on the outline.
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const angle = Math.atan2(b.x - a.x, b.z - a.z) * 180 / Math.PI;
    box(
      ctx,
      walls,
      `${edgeName}_Cap`,
      palette.capMetal,
      [(a.x + b.x) / 2, WALL_HEIGHT + 0.04, (a.z + b.z) / 2],
      [0.3, 0.1, length],
      { rot: [0, angle, 0], batch: false, castShadows: false }
    );
  }

  // Window mullions: thin dark verticals and rails across the glass band.
  const bandLength = WINDOW_BAND.maxX - WINDOW_BAND.minX;
  const bays = Math.round(bandLength / 1.7);
  const z = BOUNDS.minZ + 0.04;
  const glassHeight = WINDOW_BAND.topHeight - WINDOW_BAND.sillHeight;
  for (let bay = 0; bay <= bays; bay += 1) {
    const x = WINDOW_BAND.minX + (bandLength * bay) / bays;
    box(ctx, windows, `Mullion_${bay + 1}`, palette.metalDark, [x, WINDOW_BAND.sillHeight + glassHeight / 2, z], [0.07, glassHeight, 0.07], { batch: false, castShadows: false });
  }
  for (const [label, y] of [['Rail_Bottom', WINDOW_BAND.sillHeight], ['Rail_Middle', WINDOW_BAND.sillHeight + glassHeight * 0.55], ['Rail_Top', WINDOW_BAND.topHeight]] as const) {
    box(ctx, windows, label, palette.metalDark, [(WINDOW_BAND.minX + WINDOW_BAND.maxX) / 2, y, z], [bandLength, 0.06, 0.07], { batch: false, castShadows: false });
  }
}

/** Dark-framed glass partition: translucent pane, top/bottom rails and vertical mullions. */
function glassPartition(ctx: BuildContext, parent: Entity, wall: Wall): void {
  const { palette } = ctx;
  const width = wall.maxX - wall.minX;
  const depth = wall.maxZ - wall.minZ;
  const centreX = (wall.minX + wall.maxX) / 2;
  const centreZ = (wall.minZ + wall.maxZ) / 2;
  const alongX = width >= depth;
  const length = alongX ? width : depth;
  const options = { batch: false, castShadows: false } as const;

  const frame = node(parent, wall.id);
  box(ctx, frame, 'Pane', palette.glass, [centreX, wall.height / 2, centreZ], alongX ? [length, wall.height, 0.02] : [0.02, wall.height, length], options);

  const rail = (name: string, y: number): void => {
    box(ctx, frame, name, palette.metalDark, [centreX, y, centreZ], alongX ? [length, 0.07, 0.08] : [0.08, 0.07, length], options);
  };
  rail('Rail_Top', wall.height - 0.035);
  rail('Rail_Bottom', 0.035);
  rail('Rail_Mid', 1.05);

  const posts = Math.max(2, Math.round(length / 1.5) + 1);
  for (let post = 0; post < posts; post += 1) {
    const offset = -length / 2 + (length * post) / (posts - 1);
    const position: [number, number, number] = alongX
      ? [centreX + offset, wall.height / 2, centreZ]
      : [centreX, wall.height / 2, centreZ + offset];
    box(ctx, frame, `Post_${post + 1}`, palette.metalDark, position, [0.07, wall.height, 0.07], options);
  }
}

function buildInteriorWalls(ctx: BuildContext, parent: Entity): void {
  const { palette } = ctx;
  const walls = node(parent, 'InteriorWalls');

  for (const wall of WALLS) {
    if (wall.kind === 'glass') {
      glassPartition(ctx, walls, wall);
      continue;
    }

    const material = {
      solid: palette.plaster,
      charcoal: palette.plasterDark,
      tinted: palette.glassDark,
      acoustic: palette.fabricCharcoal
    }[wall.kind];
    box(
      ctx,
      walls,
      wall.id,
      material,
      [(wall.minX + wall.maxX) / 2, wall.height / 2, (wall.minZ + wall.maxZ) / 2],
      [wall.maxX - wall.minX, wall.height, wall.maxZ - wall.minZ],
      { batch: false, castShadows: wall.kind !== 'tinted' }
    );
  }
}

function buildFloorAndCeiling(ctx: BuildContext, parent: Entity): void {
  const { palette } = ctx;
  const width = BOUNDS.maxX - BOUNDS.minX;
  const depth = BOUNDS.maxZ - BOUNDS.minZ;
  const floor = node(parent, 'Floor');
  const ceiling = node(parent, 'Ceiling');
  const options = { batch: false, castShadows: false } as const;

  // Concrete slab, tiled at one tile per 2 m.
  part(ctx, floor, 'ConcreteSlab', 'plane', palette.concrete, [0, 0, 0], [width, 1, depth], options);

  // The plan's notch is outside the building, so cover it with the exterior colour.
  const notchWidth = -8.7 - BOUNDS.minX;
  const notchDepth = BOUNDS.maxZ - 4.85;
  part(
    ctx,
    floor,
    'NotchCover',
    'plane',
    palette.outside,
    [BOUNDS.minX + notchWidth / 2, 0.012, 4.85 + notchDepth / 2],
    [notchWidth, 1, notchDepth],
    { batch: false, castShadows: false, receiveShadows: false }
  );

  // Single-sided, facing down: invisible from above, so the camera can look in over the ceiling.
  part(ctx, ceiling, 'CeilingSlab', 'plane', palette.ceiling, [0, CEILING_HEIGHT, 0], [width, 1, depth], {
    rot: [180, 0, 0],
    batch: false,
    castShadows: false
  });

  part(ctx, parent, 'OutsideGround', 'plane', palette.outside, [0, -0.04, 0], [160, 1, 160], {
    batch: false,
    castShadows: false,
    receiveShadows: false
  });
}

function buildLighting(ctx: BuildContext, parent: Entity): void {
  ctx.app.scene.ambientLight = new Color(0.3, 0.275, 0.25);

  const lighting = node(parent, 'Lighting');
  const sun = new Entity('Sun');
  sun.addComponent('light', {
    type: 'directional',
    color: new Color(1, 0.93, 0.82),
    intensity: 1.05,
    castShadows: true,
    shadowResolution: 2048,
    shadowDistance: 48,
    normalOffsetBias: 0.04,
    shadowBias: 0.2
  });
  // Light travels along local -Y: 30 degrees about X is a 60 degree sun elevation.
  sun.setLocalEulerAngles(30, -35, 0);
  lighting.addChild(sun);
}

export function buildEnvironment(ctx: BuildContext, parent: Entity): void {
  const environment = node(parent, 'Environment');
  buildFloorAndCeiling(ctx, environment);
  buildPerimeter(ctx, environment);
  buildInteriorWalls(ctx, environment);
  buildLighting(ctx, environment);
}
