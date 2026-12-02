import type { Entity } from 'playcanvas';
import { box, cone, cylinder, node, sphere } from '../kit.ts';
import type { BuildContext, V3 } from '../kit.ts';

/** Wall and ceiling fixtures. Wall items face +z at yaw 0, so `yaw` turns them to face into the room. */

export function fireExtinguisher(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Bracket', palette.metalDark, [0, 0, 0.012], [0.12, 0.22, 0.02]);
  cylinder(ctx, unit, 'Tank', palette.red, [0, 0.0, 0.1], 0.16, 0.45);
  cylinder(ctx, unit, 'Neck', palette.metalDark, [0, 0.26, 0.1], 0.05, 0.07);
  box(ctx, unit, 'Handle', palette.metalDark, [0, 0.3, 0.1], [0.04, 0.03, 0.14]);
  box(ctx, unit, 'Hose', palette.rubber, [0.06, 0.12, 0.17], [0.014, 0.3, 0.014], { rot: [10, 0, -8] });
  box(ctx, unit, 'Label', palette.plasticWhite, [0, 0.02, 0.182], [0.1, 0.12, 0.002], { castShadows: false });
  box(ctx, unit, 'Sign', palette.red, [0, 0.62, 0.006], [0.22, 0.22, 0.006], { castShadows: false });
  box(ctx, unit, 'SignMark', palette.plasticWhite, [0, 0.62, 0.0105], [0.05, 0.14, 0.002], { castShadows: false });
  return unit;
}

/** Bullet-style CCTV camera on a wall bracket. */
export function cctvCamera(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Mount', palette.metalDark, [0, 0.0, 0.02], [0.06, 0.06, 0.04]);
  cylinder(ctx, unit, 'Arm', palette.metalDark, [0, -0.03, 0.06], 0.022, 0.1, { rot: [90, 0, 0] });
  cylinder(ctx, unit, 'Body', palette.plasticWhite, [0, -0.06, 0.15], 0.07, 0.2, { rot: [78, 0, 0] });
  cylinder(ctx, unit, 'Hood', palette.plasticWhite, [0, -0.045, 0.2], 0.085, 0.07, { rot: [78, 0, 0] });
  sphere(ctx, unit, 'Lens', palette.screenDark, [0, -0.07, 0.245], [0.05, 0.05, 0.02], { castShadows: false });
  sphere(ctx, unit, 'Led', palette.emergencyRed, [0.02, -0.04, 0.23], [0.01, 0.01, 0.008], { castShadows: false });
  return unit;
}

/** Wall-mounted split air-conditioning unit. */
export function wallAc(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Body', palette.plasticWhite, [0, 0, 0.12], [0.92, 0.29, 0.24]);
  box(ctx, unit, 'Louvre', palette.plasticGrey, [0, -0.1, 0.245], [0.8, 0.03, 0.02]);
  box(ctx, unit, 'Display', palette.screenGreen, [0.35, 0.05, 0.241], [0.07, 0.025, 0.003], { castShadows: false });
  box(ctx, unit, 'Seam', palette.plasticGrey, [0, 0.02, 0.2415], [0.9, 0.004, 0.002], { castShadows: false });
  return unit;
}

/** Ceiling cassette air-conditioning unit, flush with the ceiling. */
export function ceilingAc(ctx: BuildContext, parent: Entity, name: string, x: number, z: number, ceilingY: number): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, [x, ceilingY, z]);
  box(ctx, unit, 'Panel', palette.plasticWhite, [0, -0.03, 0], [0.62, 0.06, 0.62]);
  box(ctx, unit, 'Inlet', palette.plasticGrey, [0, -0.062, 0], [0.34, 0.004, 0.34]);
  for (const side of [-1, 1]) {
    box(ctx, unit, 'VentX', palette.plasticGrey, [side * 0.24, -0.062, 0], [0.04, 0.004, 0.5]);
    box(ctx, unit, 'VentZ', palette.plasticGrey, [0, -0.062, side * 0.24], [0.5, 0.004, 0.04]);
  }
  return unit;
}

/** Wall power socket or light switch plate. */
export function wallPlate(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number, kind: 'socket' | 'switch' | 'double'): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  const width = kind === 'double' ? 0.15 : 0.085;
  box(ctx, unit, 'Plate', palette.plasticWhite, [0, 0, 0.006], [width, 0.085, 0.012], { castShadows: false });
  if (kind === 'switch') {
    box(ctx, unit, 'Rocker', palette.plasticGrey, [0, 0, 0.014], [0.03, 0.045, 0.006], { castShadows: false });
  } else {
    const sockets = kind === 'double' ? [-0.035, 0.035] : [0];
    for (const x of sockets) {
      box(ctx, unit, 'Socket', palette.plasticBlack, [x, 0, 0.0125], [0.03, 0.03, 0.003], { castShadows: false });
    }
  }
  return unit;
}

export function dustbin(ctx: BuildContext, parent: Entity, name: string, x: number, z: number, recycling = false): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, [x, 0, z]);
  cylinder(ctx, unit, 'Bin', recycling ? palette.leafDark : palette.metalDark, [0, 0.19, 0], 0.27, 0.38);
  cylinder(ctx, unit, 'Rim', palette.plasticGrey, [0, 0.385, 0], 0.285, 0.02);
  cylinder(ctx, unit, 'Opening', palette.rubber, [0, 0.39, 0], 0.22, 0.012);
  return unit;
}

/** Emergency light with two lamp heads and a status LED. */
export function emergencyLight(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Housing', palette.plasticWhite, [0, 0, 0.03], [0.32, 0.12, 0.06]);
  for (const side of [-1, 1]) {
    sphere(ctx, unit, 'Head', palette.plasticWhite, [side * 0.1, 0.0, 0.09], [0.07, 0.07, 0.06]);
    sphere(ctx, unit, 'Lamp', palette.ledWarm, [side * 0.1, 0.0, 0.118], [0.05, 0.05, 0.012], { castShadows: false });
  }
  sphere(ctx, unit, 'StatusLed', palette.emergencyRed, [0, -0.04, 0.062], [0.012, 0.012, 0.006], { castShadows: false });
  return unit;
}

/** A hanging tube light. `length` runs along local z. */
export function pendantTube(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number, length: number, ceilingY: number): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Housing', palette.metalDark, [0, 0.025, 0], [0.1, 0.03, length]);
  box(ctx, unit, 'Tube', palette.lampGlow, [0, 0, 0], [0.07, 0.025, length - 0.06], { castShadows: false });
  for (const end of [-1, 1]) {
    cylinder(ctx, unit, 'Wire', palette.metalDark, [0, (ceilingY - position[1]) / 2 + 0.03, end * (length / 2 - 0.15)], 0.006, ceilingY - position[1] - 0.03, { castShadows: false });
  }
  return unit;
}

/** A hanging globe light. */
export function pendantGlobe(ctx: BuildContext, parent: Entity, name: string, position: V3, ceilingY: number, diameter = 0.26): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position);
  sphere(ctx, unit, 'Globe', palette.lampGlow, [0, 0, 0], [diameter, diameter, diameter], { castShadows: false });
  cylinder(ctx, unit, 'Cap', palette.metalDark, [0, diameter / 2 + 0.02, 0], diameter * 0.35, 0.05, { castShadows: false });
  cylinder(ctx, unit, 'Wire', palette.metalDark, [0, (ceilingY - position[1]) / 2 + diameter / 4, 0], 0.006, ceilingY - position[1] - diameter / 2, { castShadows: false });
  return unit;
}

/** A track-light rail with spot heads, running along local z. */
export function trackLights(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number, length: number, heads: number): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Rail', palette.metalDark, [0, 0, 0], [0.04, 0.03, length], { castShadows: false });
  for (let index = 0; index < heads; index += 1) {
    const z = -length / 2 + (length * (index + 0.5)) / heads;
    cylinder(ctx, unit, 'SpotBody', palette.metalDark, [0, -0.08, z], 0.07, 0.12, { rot: [0, 0, index % 2 === 0 ? 14 : -14], castShadows: false });
    cone(ctx, unit, 'SpotShade', palette.metalDark, [0, -0.15, z], 0.09, 0.05, { rot: [180, 0, 0], castShadows: false });
    sphere(ctx, unit, 'SpotLens', palette.ledWarm, [0, -0.175, z], [0.06, 0.012, 0.06], { castShadows: false });
  }
  return unit;
}

/** Exposed round duct along local z. */
export function duct(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number, length: number, diameter: number): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  cylinder(ctx, unit, 'Pipe', palette.metalSteel, [0, 0, 0], diameter, length, { rot: [90, 0, 0], castShadows: false });
  const bands = Math.floor(length / 2.4);
  for (let band = 0; band <= bands; band += 1) {
    cylinder(ctx, unit, 'Band', palette.metalDark, [0, 0, -length / 2 + (length * band) / Math.max(1, bands)], diameter + 0.04, 0.05, { rot: [90, 0, 0], castShadows: false });
  }
  return unit;
}

/** Steel cable tray along local z. */
export function cableTray(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number, length: number): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Floor', palette.metalDark, [0, 0, 0], [0.32, 0.02, length], { castShadows: false });
  for (const side of [-1, 1]) {
    box(ctx, unit, 'Rail', palette.metalDark, [side * 0.16, 0.04, 0], [0.02, 0.07, length], { castShadows: false });
  }
  box(ctx, unit, 'Cables', palette.rubber, [0, 0.03, 0], [0.22, 0.04, length - 0.1], { castShadows: false });
  return unit;
}
