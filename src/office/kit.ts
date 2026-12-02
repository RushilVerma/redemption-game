import { Entity } from 'playcanvas';
import type { AppBase, StandardMaterial } from 'playcanvas';
import { InteractableRegistry } from './interactables.ts';
import type { InteractionKind } from './interactables.ts';
import type { Palette } from './palette.ts';

/** x, y, z in metres (or degrees for rotations). */
export type V3 = readonly [number, number, number];

export interface BuildStats {
  /** Primitive parts created. */
  parts: number;
  /** Parts submitted to the static batcher. */
  batched: number;
}

export interface BuildContext {
  app: AppBase;
  palette: Palette;
  /** Batch group id for static props. */
  staticBatchId: number;
  interactables: InteractableRegistry<Entity>;
  /** Parent for interactive props that must stay separate, unbatched entities (doors, machines). */
  interactiveRoot: Entity;
  stats: BuildStats;
  /** Seeded random source so variation is stable between runs. */
  random: () => number;
}

export interface PartOptions {
  /** Euler rotation in degrees. */
  rot?: V3;
  /** Set false for parts that must stay separate entities (interactive or animated). Default true. */
  batch?: boolean;
  /** Default true. */
  castShadows?: boolean;
  receiveShadows?: boolean;
}

type PrimitiveType = 'box' | 'cylinder' | 'sphere' | 'cone' | 'capsule' | 'plane' | 'torus';

/** An empty transform node used to group a prop. `yaw` is in degrees about the vertical axis. */
export function node(parent: Entity, name: string, position: V3 = [0, 0, 0], yaw = 0): Entity {
  const entity = new Entity(name);
  entity.setLocalPosition(position[0], position[1], position[2]);
  if (yaw !== 0) {
    entity.setLocalEulerAngles(0, yaw, 0);
  }
  parent.addChild(entity);
  return entity;
}

export function part(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  type: PrimitiveType,
  material: StandardMaterial,
  position: V3,
  scale: V3,
  options: PartOptions = {}
): Entity {
  // Only batch when the batcher exists and this context has a batch group (the ceiling uses none).
  const batch = (options.batch ?? true) && ctx.staticBatchId >= 0;
  const entity = new Entity(name);
  entity.addComponent('render', {
    type,
    material,
    castShadows: options.castShadows ?? true,
    receiveShadows: options.receiveShadows ?? true,
    batchGroupId: batch ? ctx.staticBatchId : -1
  });
  entity.setLocalPosition(position[0], position[1], position[2]);
  entity.setLocalScale(scale[0], scale[1], scale[2]);
  if (options.rot) {
    entity.setLocalEulerAngles(options.rot[0], options.rot[1], options.rot[2]);
  }
  parent.addChild(entity);

  ctx.stats.parts += 1;
  if (batch) {
    ctx.stats.batched += 1;
  }
  return entity;
}

/** Box with its centre at `position` and full dimensions `size` (width, height, depth). */
export function box(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  material: StandardMaterial,
  position: V3,
  size: V3,
  options?: PartOptions
): Entity {
  return part(ctx, parent, name, 'box', material, position, size, options);
}

/** Upright cylinder with its centre at `position`. Use `options.rot` to lay it on its side. */
export function cylinder(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  material: StandardMaterial,
  position: V3,
  diameter: number,
  height: number,
  options?: PartOptions
): Entity {
  return part(ctx, parent, name, 'cylinder', material, position, [diameter, height, diameter], options);
}

export function sphere(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  material: StandardMaterial,
  position: V3,
  size: V3,
  options?: PartOptions
): Entity {
  return part(ctx, parent, name, 'sphere', material, position, size, options);
}

export function cone(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  material: StandardMaterial,
  position: V3,
  diameter: number,
  height: number,
  options?: PartOptions
): Entity {
  return part(ctx, parent, name, 'cone', material, position, [diameter, height, diameter], options);
}

/**
 * Tags an entity as a future gameplay interaction, using its world position. The entity must already
 * be attached to the scene. Parts that will animate or change state (doors, machines) should be built
 * with `batch: false`; props that only need a prompt can stay batched and be tagged in place.
 */
export function markInteractive(
  ctx: BuildContext,
  entity: Entity,
  kind: InteractionKind,
  label: string,
  radius = 1.6
): void {
  const world = entity.getPosition();
  ctx.interactables.add({ id: entity.name, kind, label, x: world.x, z: world.z, radius, target: entity });
}

/** Picks one item from a list using the seeded random source. */
export function pick<T>(ctx: BuildContext, items: readonly T[]): T {
  return items[Math.floor(ctx.random() * items.length) % items.length]!;
}
