import type { Entity, StandardMaterial } from 'playcanvas';
import { box, cylinder, node, sphere } from '../kit.ts';
import type { BuildContext, V3 } from '../kit.ts';

export interface ChairOptions {
  seat?: StandardMaterial;
  back?: StandardMaterial;
  headrest?: boolean;
}

/**
 * Ergonomic office chair on a five-point (modelled as X) caster base. Faces -z at yaw 0, so the
 * backrest is on the +z side. About 14 parts.
 */
export function officeChair(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  position: V3,
  yaw: number,
  options: ChairOptions = {}
): Entity {
  const { palette } = ctx;
  const chair = node(parent, name, position, yaw);
  const seat = options.seat ?? palette.fabricCharcoal;
  const back = options.back ?? palette.chairMesh;

  box(ctx, chair, 'BaseA', palette.metalDark, [0, 0.075, 0], [0.68, 0.035, 0.055], { rot: [0, 45, 0] });
  box(ctx, chair, 'BaseB', palette.metalDark, [0, 0.075, 0], [0.68, 0.035, 0.055], { rot: [0, -45, 0] });
  for (const [x, z] of [[0.24, 0.24], [-0.24, 0.24], [0.24, -0.24], [-0.24, -0.24]] as const) {
    sphere(ctx, chair, 'Caster', palette.plasticBlack, [x, 0.03, z], [0.055, 0.055, 0.055]);
  }
  cylinder(ctx, chair, 'GasLift', palette.metalDark, [0, 0.26, 0], 0.055, 0.34);
  box(ctx, chair, 'Seat', seat, [0, 0.46, 0], [0.5, 0.07, 0.48]);
  box(ctx, chair, 'BackSupport', palette.metalDark, [0, 0.6, 0.22], [0.07, 0.24, 0.04]);
  box(ctx, chair, 'Backrest', back, [0, 0.8, 0.24], [0.46, 0.44, 0.05], { rot: [6, 0, 0] });
  for (const side of [-1, 1]) {
    box(ctx, chair, 'ArmPost', palette.plasticBlack, [side * 0.27, 0.55, 0.1], [0.03, 0.16, 0.03]);
    box(ctx, chair, 'ArmPad', palette.plasticBlack, [side * 0.27, 0.64, 0.04], [0.05, 0.03, 0.26]);
  }
  if (options.headrest) {
    box(ctx, chair, 'Headrest', back, [0, 1.1, 0.29], [0.26, 0.13, 0.05], { rot: [6, 0, 0] });
  }
  return chair;
}

/** Lounge armchair, about 0.9 m square. Faces -z at yaw 0. */
export function armchair(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  position: V3,
  yaw: number,
  fabric?: StandardMaterial
): Entity {
  const { palette } = ctx;
  const material = fabric ?? palette.fabricGrey;
  const chair = node(parent, name, position, yaw);

  for (const [x, z] of [[0.34, 0.34], [-0.34, 0.34], [0.34, -0.34], [-0.34, -0.34]] as const) {
    cylinder(ctx, chair, 'Leg', palette.metalDark, [x, 0.06, z], 0.04, 0.12);
  }
  box(ctx, chair, 'Base', material, [0, 0.23, 0], [0.9, 0.2, 0.9]);
  box(ctx, chair, 'SeatCushion', material, [0, 0.4, -0.06], [0.62, 0.14, 0.64]);
  box(ctx, chair, 'Back', material, [0, 0.62, 0.33], [0.8, 0.5, 0.2], { rot: [8, 0, 0] });
  for (const side of [-1, 1]) {
    box(ctx, chair, 'Arm', material, [side * 0.38, 0.42, 0], [0.14, 0.3, 0.8]);
  }
  return chair;
}

/** Three-seat sofa, 2.1 m wide, with two yellow accent pillows. Faces -z at yaw 0. */
export function sofa(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number): Entity {
  const { palette } = ctx;
  const couch = node(parent, name, position, yaw);

  for (const [x, z] of [[0.95, 0.4], [-0.95, 0.4], [0.95, -0.4], [-0.95, -0.4]] as const) {
    cylinder(ctx, couch, 'Leg', palette.metalDark, [x, 0.05, z], 0.05, 0.1);
  }
  box(ctx, couch, 'Base', palette.fabricGrey, [0, 0.22, 0], [2.1, 0.24, 0.95]);
  for (const x of [-0.66, 0, 0.66]) {
    box(ctx, couch, 'SeatCushion', palette.fabricGrey, [x, 0.4, -0.08], [0.64, 0.14, 0.76]);
    box(ctx, couch, 'BackCushion', palette.fabricGrey, [x, 0.66, 0.33], [0.64, 0.42, 0.2], { rot: [8, 0, 0] });
  }
  for (const side of [-1, 1]) {
    box(ctx, couch, 'Arm', palette.fabricGrey, [side * 0.97, 0.42, 0], [0.16, 0.36, 0.95]);
  }
  box(ctx, couch, 'AccentPillowA', palette.fabricYellow, [-0.68, 0.62, 0.12], [0.4, 0.4, 0.12], { rot: [-12, 18, 8] });
  box(ctx, couch, 'AccentPillowB', palette.fabricYellow, [0.62, 0.6, 0.1], [0.38, 0.38, 0.12], { rot: [-10, -22, -6] });
  return couch;
}

/** Yellow bean bag made from two flattened spheres. */
export function beanBag(ctx: BuildContext, parent: Entity, name: string, position: V3): Entity {
  const { palette } = ctx;
  const bag = node(parent, name, position);
  sphere(ctx, bag, 'Body', palette.fabricYellow, [0, 0.27, 0], [1.0, 0.56, 1.0]);
  sphere(ctx, bag, 'Slump', palette.fabricYellow, [0, 0.5, 0.12], [0.62, 0.4, 0.6], { rot: [-18, 0, 0] });
  return bag;
}

/** Light yellow cafe chair with a thin metal frame. Faces -z at yaw 0. */
export function cafeChair(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number): Entity {
  const { palette } = ctx;
  const chair = node(parent, name, position, yaw);
  for (const [x, z] of [[0.17, 0.17], [-0.17, 0.17], [0.17, -0.17], [-0.17, -0.17]] as const) {
    cylinder(ctx, chair, 'Leg', palette.metalDark, [x, 0.225, z], 0.025, 0.45);
  }
  box(ctx, chair, 'Seat', palette.yellowLacquer, [0, 0.46, 0], [0.4, 0.03, 0.4]);
  box(ctx, chair, 'Back', palette.yellowLacquer, [0, 0.7, 0.19], [0.4, 0.22, 0.03], { rot: [6, 0, 0] });
  return chair;
}

/** Visitor waiting-room chair: a compact armchair on a teal fabric. */
export function visitorChair(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number): Entity {
  return armchair(ctx, parent, name, position, yaw, ctx.palette.tealFabric);
}
