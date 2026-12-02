import type { Entity, StandardMaterial } from 'playcanvas';
import { box, cylinder, node, sphere } from '../kit.ts';
import type { BuildContext, V3 } from '../kit.ts';
import type { Placement } from '../layout.ts';

export type PotKind = 'white' | 'terracotta' | 'black';

function potMaterial(ctx: BuildContext, kind: PotKind): StandardMaterial {
  return { white: ctx.palette.potWhite, terracotta: ctx.palette.potTerracotta, black: ctx.palette.potBlack }[kind];
}

/** One long elliptical leaf leaning outwards. The node's yaw chooses the direction. */
function leaf(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  base: V3,
  yaw: number,
  length: number,
  width: number,
  tilt: number,
  material: StandardMaterial
): void {
  const holder = node(parent, name, base, yaw);
  const radians = (tilt * Math.PI) / 180;
  sphere(
    ctx,
    holder,
    'Blade',
    material,
    [0, (length / 2) * Math.cos(radians), (length / 2) * Math.sin(radians)],
    [width, length, width * 0.28],
    { rot: [tilt, 0, 0] }
  );
}

/**
 * Floor plant in a pot. `height` is the approximate overall height. The leaf count and colours vary
 * with the seeded random source so no two plants match.
 */
export function pottedPlant(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  x: number,
  z: number,
  height = 1.0,
  pot: PotKind = 'white'
): Entity {
  const { palette } = ctx;
  const plant = node(parent, name, [x, 0, z]);
  const potHeight = Math.min(0.4, height * 0.32);
  const potDiameter = Math.min(0.46, 0.22 + height * 0.12);

  cylinder(ctx, plant, 'Pot', potMaterial(ctx, pot), [0, potHeight / 2, 0], potDiameter, potHeight);
  cylinder(ctx, plant, 'Soil', palette.soil, [0, potHeight + 0.002, 0], potDiameter * 0.9, 0.006, { castShadows: false });

  const greens = [palette.leafDark, palette.leafMid, palette.leafLight];
  const leaves = 9 + Math.floor(ctx.random() * 5);
  const leafLength = (height - potHeight) * 0.85;
  for (let index = 0; index < leaves; index += 1) {
    const yaw = (index / leaves) * 360 + ctx.random() * 25;
    const tilt = 14 + ctx.random() * 38;
    const length = leafLength * (0.65 + ctx.random() * 0.4);
    leaf(ctx, plant, 'Leaf', [0, potHeight, 0], yaw, length, 0.14 + ctx.random() * 0.06, tilt, greens[index % greens.length]!);
  }
  return plant;
}

/** A rectangular planter box packed with foliage. `glow` adds an amber strip around its base. */
export function planterBox(ctx: BuildContext, parent: Entity, placement: Placement, options: { glow?: boolean; foliage?: number; height?: number } = {}): Entity {
  const { palette } = ctx;
  const planter = node(parent, placement.id, [placement.x, 0, placement.z]);
  const height = options.height ?? 0.45;

  box(ctx, planter, 'Box', palette.walnut, [0, height / 2, 0], [placement.width, height, placement.depth]);
  box(ctx, planter, 'Soil', palette.soil, [0, height + 0.003, 0], [placement.width - 0.08, 0.006, placement.depth - 0.08], { castShadows: false });
  if (options.glow) {
    box(ctx, planter, 'GlowFront', palette.amberStrip, [0, 0.06, placement.depth / 2 + 0.004], [placement.width - 0.06, 0.03, 0.008], { castShadows: false });
    box(ctx, planter, 'GlowBack', palette.amberStrip, [0, 0.06, -placement.depth / 2 - 0.004], [placement.width - 0.06, 0.03, 0.008], { castShadows: false });
    box(ctx, planter, 'GlowEast', palette.amberStrip, [placement.width / 2 + 0.004, 0.06, 0], [0.008, 0.03, placement.depth - 0.06], { castShadows: false });
    box(ctx, planter, 'GlowWest', palette.amberStrip, [-placement.width / 2 - 0.004, 0.06, 0], [0.008, 0.03, placement.depth - 0.06], { castShadows: false });
  }

  const greens = [palette.leafDark, palette.leafMid, palette.leafLight];
  const bushes = options.foliage ?? 10;
  for (let index = 0; index < bushes; index += 1) {
    const size = 0.34 + ctx.random() * 0.26;
    sphere(
      ctx,
      planter,
      'Foliage',
      greens[index % greens.length]!,
      [(ctx.random() - 0.5) * (placement.width - 0.2), height + size * 0.35, (ctx.random() - 0.5) * (placement.depth - 0.2)],
      [size, size * (0.75 + ctx.random() * 0.4), size]
    );
  }
  return planter;
}

/** Slim vertical plant (e.g. a snake plant) for tight corners. */
export function snakePlant(ctx: BuildContext, parent: Entity, name: string, x: number, z: number, pot: PotKind = 'black'): Entity {
  const { palette } = ctx;
  const plant = node(parent, name, [x, 0, z]);
  cylinder(ctx, plant, 'Pot', potMaterial(ctx, pot), [0, 0.15, 0], 0.3, 0.3);
  cylinder(ctx, plant, 'Soil', palette.soil, [0, 0.302, 0], 0.27, 0.006, { castShadows: false });
  for (let index = 0; index < 7; index += 1) {
    const yaw = index * 51 + ctx.random() * 20;
    leaf(ctx, plant, 'Blade', [0, 0.3, 0], yaw, 0.7 + ctx.random() * 0.4, 0.08, 6 + ctx.random() * 14, index % 2 === 0 ? palette.leafDark : palette.leafMid);
  }
  return plant;
}
