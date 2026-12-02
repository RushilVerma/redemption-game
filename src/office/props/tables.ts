import type { Entity } from 'playcanvas';
import { box, cylinder, node } from '../kit.ts';
import type { BuildContext, V3 } from '../kit.ts';
import type { Placement } from '../layout.ts';

/** Desk surface height used by every desk-like table. */
export const DESK_HEIGHT = 0.75;

/**
 * One of the two large communal workstation tables: two back-to-back rows of oak desk segments,
 * dark trestle legs, a cable tray and a low felt divider down the middle.
 * Local origin is the table centre on the floor.
 */
export function communalTable(ctx: BuildContext, parent: Entity, table: Placement): Entity {
  const { palette } = ctx;
  const root = node(parent, table.id, [table.x, 0, table.z]);
  const width = table.width;
  const length = table.depth;

  const segments = 3;
  const gap = 0.02;
  const segmentLength = (length - gap * (segments - 1)) / segments;
  const halfWidth = (width - gap) / 2;

  for (let index = 0; index < segments; index += 1) {
    const z = (index - 1) * (segmentLength + gap);
    for (const side of [-1, 1]) {
      box(
        ctx,
        root,
        `DeskTop_${index + 1}${side < 0 ? 'W' : 'E'}`,
        palette.oak,
        [side * (halfWidth / 2 + gap / 2), DESK_HEIGHT - 0.02, z],
        [halfWidth, 0.04, segmentLength]
      );
    }
  }

  // Trestle legs at the two ends and at each segment join.
  const legPositions = [
    -length / 2 + 0.08,
    -(segmentLength / 2 + gap / 2),
    segmentLength / 2 + gap / 2,
    length / 2 - 0.08
  ];
  legPositions.forEach((z, index) => {
    for (const x of [-(width / 2 - 0.12), 0, width / 2 - 0.12]) {
      box(ctx, root, `Leg_${index + 1}`, palette.metalDark, [x, (DESK_HEIGHT - 0.04) / 2, z], [0.05, DESK_HEIGHT - 0.04, 0.05]);
    }
    box(ctx, root, `FootRail_${index + 1}`, palette.metalDark, [0, 0.03, z], [width - 0.2, 0.04, 0.04]);
  });

  box(ctx, root, 'CableTray', palette.metalDark, [0, 0.6, 0], [0.16, 0.06, length - 0.3]);
  box(ctx, root, 'Divider', palette.felt, [0, DESK_HEIGHT + 0.15, 0], [0.025, 0.3, length - 0.2]);
  return root;
}

/** Rectangular table with an oak top and two dark panel legs. */
export function rectTable(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  x: number,
  z: number,
  width: number,
  depth: number,
  yaw = 0
): Entity {
  const { palette } = ctx;
  const root = node(parent, name, [x, 0, z], yaw);
  box(ctx, root, 'Top', palette.oak, [0, DESK_HEIGHT - 0.025, 0], [width, 0.05, depth]);
  for (const side of [-1, 1]) {
    box(ctx, root, 'Leg', palette.metalDark, [side * (width / 2 - 0.25), (DESK_HEIGHT - 0.05) / 2, 0], [0.05, DESK_HEIGHT - 0.05, depth - 0.2]);
    box(ctx, root, 'Foot', palette.metalDark, [side * (width / 2 - 0.25), 0.015, 0], [0.12, 0.03, depth - 0.1]);
  }
  return root;
}

/** Round table on a single pedestal. */
export function roundTable(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  x: number,
  z: number,
  diameter: number,
  height = DESK_HEIGHT,
  topMaterial = ctx.palette.oak
): Entity {
  const { palette } = ctx;
  const root = node(parent, name, [x, 0, z]);
  cylinder(ctx, root, 'Top', topMaterial, [0, height - 0.02, 0], diameter, 0.04);
  cylinder(ctx, root, 'Pedestal', palette.metalDark, [0, (height - 0.04) / 2, 0], 0.09, height - 0.04);
  cylinder(ctx, root, 'Base', palette.metalDark, [0, 0.015, 0], Math.min(0.6, diameter * 0.6), 0.03);
  return root;
}

/** Low round coffee table with three splayed legs. */
export function coffeeTable(ctx: BuildContext, parent: Entity, name: string, x: number, z: number, diameter = 1.2): Entity {
  const { palette } = ctx;
  const root = node(parent, name, [x, 0, z]);
  cylinder(ctx, root, 'Top', palette.walnut, [0, 0.4, 0], diameter, 0.04);
  for (let leg = 0; leg < 3; leg += 1) {
    const angle = (leg * 2 * Math.PI) / 3;
    const radius = diameter * 0.33;
    cylinder(ctx, root, 'Leg', palette.metalDark, [Math.cos(angle) * radius, 0.19, Math.sin(angle) * radius], 0.04, 0.38);
  }
  return root;
}

/** Counter body with a lighter slab on top. Returns the top surface height. */
export function counterBlock(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  placement: Placement,
  height: number,
  bodyMaterial = ctx.palette.walnut,
  topMaterial = ctx.palette.birch
): number {
  const root = node(parent, name, [placement.x, 0, placement.z]);
  box(ctx, root, 'Body', bodyMaterial, [0, (height - 0.03) / 2, 0], [placement.width, height - 0.03, placement.depth]);
  box(ctx, root, 'TopSlab', topMaterial, [0, height - 0.015, 0], [placement.width + 0.04, 0.03, placement.depth + 0.04]);
  return height;
}

export type { V3 };
