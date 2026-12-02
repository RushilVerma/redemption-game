import type { Entity } from 'playcanvas';
import { box, cone, cylinder, node, sphere } from '../kit.ts';
import type { BuildContext, V3 } from '../kit.ts';

/** Pantry props. Items face +z at yaw 0 and sit with their local origin on the surface below them. */

/**
 * Espresso machine. Built from unbatched parts because it is the first planned interaction
 * ("Prepare coffee"), so it must stay a separate entity that can later animate and light up.
 */
export function espressoMachine(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  const o = { batch: false } as const;

  box(ctx, unit, 'Body', palette.metalSteel, [0, 0.2, 0], [0.52, 0.36, 0.42], o);
  box(ctx, unit, 'RedStripe', palette.red, [0, 0.3, 0.212], [0.5, 0.025, 0.004], { ...o, castShadows: false });
  box(ctx, unit, 'CupWarmer', palette.metalSteel, [0, 0.385, 0], [0.5, 0.014, 0.4], o);
  box(ctx, unit, 'WarmerRail', palette.metalDark, [0, 0.4, 0.19], [0.5, 0.018, 0.01], o);
  box(ctx, unit, 'DripTray', palette.metalDark, [0, 0.025, 0.2], [0.46, 0.02, 0.18], o);
  box(ctx, unit, 'DripGrate', palette.metalSteel, [0, 0.037, 0.2], [0.44, 0.004, 0.16], o);
  for (const side of [-1, 1]) {
    cylinder(ctx, unit, 'GroupHead', palette.metalDark, [side * 0.1, 0.19, 0.2], 0.065, 0.05, o);
    box(ctx, unit, 'Portafilter', palette.walnut, [side * 0.1, 0.18, 0.27], [0.03, 0.03, 0.12], o);
    cylinder(ctx, unit, 'Knob', palette.plasticBlack, [side * 0.2, 0.27, 0.215], 0.035, 0.02, { ...o, rot: [90, 0, 0] });
  }
  cylinder(ctx, unit, 'Gauge', palette.plasticWhite, [0, 0.31, 0.213], 0.07, 0.012, { ...o, rot: [90, 0, 0] });
  cylinder(ctx, unit, 'SteamWand', palette.metalSteel, [0.235, 0.2, 0.17], 0.012, 0.18, o);
  sphere(ctx, unit, 'StatusLed', palette.screenGreen, [0, 0.255, 0.214], [0.014, 0.014, 0.008], { ...o, castShadows: false });
  return unit;
}

export function coffeeGrinder(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Base', palette.plasticBlack, [0, 0.16, 0], [0.18, 0.32, 0.24]);
  box(ctx, unit, 'Panel', palette.screenWarm, [0, 0.22, 0.122], [0.08, 0.04, 0.004], { castShadows: false });
  cylinder(ctx, unit, 'Hopper', palette.glassDark, [0, 0.43, 0], 0.15, 0.22);
  sphere(ctx, unit, 'Beans', palette.walnut, [0, 0.38, 0], [0.12, 0.1, 0.12]);
  cylinder(ctx, unit, 'HopperLid', palette.plasticBlack, [0, 0.55, 0], 0.15, 0.02);
  box(ctx, unit, 'Spout', palette.metalSteel, [0, 0.1, 0.13], [0.04, 0.05, 0.05]);
  return unit;
}

export function coffeeMaker(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Base', palette.plasticBlack, [0, 0.02, 0.02], [0.26, 0.04, 0.3]);
  box(ctx, unit, 'Column', palette.plasticBlack, [0, 0.19, -0.1], [0.24, 0.34, 0.09]);
  box(ctx, unit, 'Head', palette.plasticBlack, [0, 0.33, 0.02], [0.24, 0.07, 0.28]);
  cylinder(ctx, unit, 'Carafe', palette.glass, [0, 0.13, 0.05], 0.13, 0.17);
  cylinder(ctx, unit, 'Coffee', palette.walnut, [0, 0.1, 0.05], 0.115, 0.1, { castShadows: false });
  box(ctx, unit, 'CarafeHandle', palette.plasticBlack, [0.08, 0.13, 0.05], [0.012, 0.1, 0.03]);
  sphere(ctx, unit, 'Led', palette.neonOrange, [0.09, 0.36, 0.164], [0.012, 0.012, 0.006], { castShadows: false });
  return unit;
}

/** Floor-standing water dispenser with an upturned blue jug. */
export function waterDispenser(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Body', palette.metalWhite, [0, 0.52, 0], [0.34, 1.04, 0.34]);
  cylinder(ctx, unit, 'Jug', palette.waterBlue, [0, 1.3, 0], 0.26, 0.45);
  cylinder(ctx, unit, 'JugNeck', palette.waterBlue, [0, 1.07, 0], 0.12, 0.08);
  box(ctx, unit, 'TapHot', palette.red, [-0.05, 0.8, 0.176], [0.04, 0.04, 0.03]);
  box(ctx, unit, 'TapCold', palette.cubeBlue, [0.05, 0.8, 0.176], [0.04, 0.04, 0.03]);
  box(ctx, unit, 'DripTray', palette.metalDark, [0, 0.68, 0.14], [0.26, 0.02, 0.1]);
  return unit;
}

export function microwave(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Body', palette.metalWhite, [0, 0.14, 0], [0.46, 0.28, 0.34]);
  box(ctx, unit, 'DoorGlass', palette.screenDark, [-0.045, 0.14, 0.172], [0.3, 0.21, 0.006]);
  box(ctx, unit, 'Panel', palette.plasticGrey, [0.165, 0.14, 0.172], [0.1, 0.21, 0.006]);
  box(ctx, unit, 'Display', palette.screenGreen, [0.165, 0.2, 0.177], [0.07, 0.025, 0.003], { castShadows: false });
  box(ctx, unit, 'Handle', palette.metalSteel, [0.105, 0.14, 0.184], [0.012, 0.16, 0.012]);
  return unit;
}

/**
 * Refrigerator. The two doors are separate unbatched entities so the "Collect snacks"
 * interaction can open them later.
 */
export function refrigerator(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  const o = { batch: false } as const;
  box(ctx, unit, 'Body', palette.metalWhite, [0, 0.9, -0.02], [0.7, 1.8, 0.66]);
  box(ctx, unit, 'Door_Lower', palette.metalSteel, [0, 0.55, 0.335], [0.68, 1.08, 0.04], o);
  box(ctx, unit, 'Door_Upper', palette.metalSteel, [0, 1.46, 0.335], [0.68, 0.7, 0.04], o);
  cylinder(ctx, unit, 'Handle_Lower', palette.metalDark, [-0.28, 0.85, 0.375], 0.022, 0.45, o);
  cylinder(ctx, unit, 'Handle_Upper', palette.metalDark, [-0.28, 1.3, 0.375], 0.022, 0.3, o);
  box(ctx, unit, 'Magnet_A', palette.cubeRed, [0.15, 1.5, 0.357], [0.04, 0.04, 0.004], { ...o, castShadows: false });
  box(ctx, unit, 'Magnet_B', palette.cubeYellow, [0.22, 1.42, 0.357], [0.04, 0.04, 0.004], { ...o, castShadows: false });
  return unit;
}

/** A run of base cabinets with a stone worktop. `length` is along x. Returns the worktop height. */
export function cabinetRun(ctx: BuildContext, parent: Entity, name: string, x: number, z: number, length: number, depth: number): number {
  const { palette } = ctx;
  const run = node(parent, name, [x, 0, z]);
  const bodyHeight = 0.86;

  box(ctx, run, 'Carcass', palette.walnut, [0, bodyHeight / 2, 0], [length, bodyHeight, depth]);
  box(ctx, run, 'Worktop', palette.stone, [0, bodyHeight + 0.02, 0.005], [length + 0.02, 0.04, depth + 0.03]);
  const doors = Math.max(1, Math.round(length / 0.6));
  const doorWidth = length / doors;
  for (let index = 0; index < doors; index += 1) {
    const doorX = -length / 2 + doorWidth * (index + 0.5);
    box(ctx, run, 'Door', palette.birch, [doorX, bodyHeight / 2, depth / 2 + 0.008], [doorWidth - 0.02, bodyHeight - 0.1, 0.016]);
    box(ctx, run, 'Handle', palette.metalSteel, [doorX, bodyHeight - 0.12, depth / 2 + 0.03], [0.14, 0.012, 0.012]);
  }
  return bodyHeight + 0.04;
}

/** Wall cabinets hung above a worktop. */
export function wallCabinets(ctx: BuildContext, parent: Entity, name: string, x: number, z: number, length: number): Entity {
  const { palette } = ctx;
  const run = node(parent, name, [x, 0, z]);
  const depth = 0.34;
  box(ctx, run, 'Carcass', palette.walnut, [0, 1.62, 0], [length, 0.7, depth]);
  const doors = Math.max(1, Math.round(length / 0.6));
  const doorWidth = length / doors;
  for (let index = 0; index < doors; index += 1) {
    const doorX = -length / 2 + doorWidth * (index + 0.5);
    box(ctx, run, 'Door', palette.birch, [doorX, 1.62, depth / 2 + 0.008], [doorWidth - 0.02, 0.66, 0.016]);
    box(ctx, run, 'Handle', palette.metalSteel, [doorX, 1.38, depth / 2 + 0.03], [0.12, 0.012, 0.012]);
  }
  return run;
}

/** A short stack of paper cups (wide end up). */
export function cupStack(ctx: BuildContext, parent: Entity, name: string, position: V3): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position);
  for (let index = 0; index < 3; index += 1) {
    cone(ctx, unit, 'Cup', palette.plasticWhite, [0, 0.05 + index * 0.04, 0], 0.08, 0.1, { rot: [180, 0, 0] });
  }
  return unit;
}

/** A wooden tray of four mugs in different colours. */
export function mugTray(ctx: BuildContext, parent: Entity, name: string, position: V3): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position);
  box(ctx, unit, 'Tray', palette.birch, [0, 0.01, 0], [0.4, 0.02, 0.2]);
  [palette.ceramicWhite, palette.ceramicRed, palette.ceramicBlue, palette.ceramicGreen].forEach((material, index) => {
    cylinder(ctx, unit, 'Mug', material, [-0.14 + index * 0.093, 0.0685, (index % 2) * 0.03 - 0.015], 0.075, 0.09);
  });
  return unit;
}

export function sugarContainers(ctx: BuildContext, parent: Entity, name: string, position: V3): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position);
  [palette.ceramicWhite, palette.ceramicBlue].forEach((material, index) => {
    cylinder(ctx, unit, 'Jar', material, [index * 0.11, 0.06, 0], 0.09, 0.12);
    cylinder(ctx, unit, 'Lid', palette.brass, [index * 0.11, 0.13, 0], 0.095, 0.018);
  });
  return unit;
}

/** Glass snack jars filled with colourful snacks. */
export function snackJars(ctx: BuildContext, parent: Entity, name: string, position: V3): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position);
  const snacks = [
    [palette.cubeOrange, palette.cubeYellow],
    [palette.ceramicRed, palette.cubeGreen]
  ] as const;
  snacks.forEach((colours, jar) => {
    const x = jar * 0.2;
    for (let index = 0; index < 7; index += 1) {
      sphere(ctx, unit, 'Snack', colours[index % 2]!, [x + (ctx.random() - 0.5) * 0.07, 0.04 + Math.floor(index / 3) * 0.06, (ctx.random() - 0.5) * 0.07], [0.045, 0.04, 0.045]);
    }
    cylinder(ctx, unit, 'Glass', palette.glass, [x, 0.12, 0], 0.14, 0.24);
    cylinder(ctx, unit, 'Lid', palette.metalDark, [x, 0.25, 0], 0.145, 0.025);
  });
  return unit;
}

export function trashBin(ctx: BuildContext, parent: Entity, name: string, position: V3): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position);
  cylinder(ctx, unit, 'Bin', palette.metalDark, [0, 0.22, 0], 0.3, 0.44);
  cylinder(ctx, unit, 'Rim', palette.plasticGrey, [0, 0.45, 0], 0.32, 0.03);
  cylinder(ctx, unit, 'Bag', palette.plasticBlack, [0, 0.46, 0], 0.26, 0.02);
  return unit;
}
