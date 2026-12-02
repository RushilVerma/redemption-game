import type { Entity, StandardMaterial } from 'playcanvas';
import { box, cone, cylinder, node, sphere } from '../kit.ts';
import type { BuildContext, V3 } from '../kit.ts';

/** Small desk-level props. Local origin is the point on the desk surface directly under the item. */

export type KeyboardKind = 'slim' | 'mechanical' | 'rgb';

export function keyboard(ctx: BuildContext, parent: Entity, name: string, position: V3, kind: KeyboardKind = 'slim', yaw = 0): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);

  if (kind === 'slim') {
    box(ctx, unit, 'Base', palette.plasticWhite, [0, 0.007, 0], [0.43, 0.014, 0.13]);
    box(ctx, unit, 'Keys', palette.plasticGrey, [0, 0.016, 0], [0.4, 0.005, 0.1]);
    return unit;
  }

  box(ctx, unit, 'Case', palette.metalDark, [0, 0.015, 0], [0.44, 0.03, 0.15]);
  box(ctx, unit, 'Keycaps', kind === 'rgb' ? palette.plasticBlack : palette.plasticWhite, [0, 0.036, 0], [0.4, 0.014, 0.11]);
  if (kind === 'rgb') {
    box(ctx, unit, 'Underglow', palette.rgbBlue, [0, 0.014, 0.077], [0.42, 0.006, 0.004], { castShadows: false });
    box(ctx, unit, 'AccentKeys', palette.neonPurple, [-0.15, 0.044, -0.03], [0.1, 0.003, 0.03], { castShadows: false });
  } else {
    box(ctx, unit, 'AccentKeys', palette.cubeOrange, [0.16, 0.044, -0.03], [0.07, 0.003, 0.03]);
  }
  return unit;
}

export function mouse(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0, light = false): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  const shell = light ? palette.plasticWhite : palette.plasticBlack;
  box(ctx, unit, 'Shell', shell, [0, 0.015, 0], [0.06, 0.03, 0.105]);
  box(ctx, unit, 'Wheel', palette.plasticGrey, [0, 0.032, -0.025], [0.008, 0.006, 0.02]);
  return unit;
}

export function mousepad(ctx: BuildContext, parent: Entity, name: string, position: V3, material: StandardMaterial, width = 0.3, depth = 0.24): Entity {
  const unit = node(parent, name, position);
  box(ctx, unit, 'Pad', material, [0, 0.002, 0], [width, 0.004, depth], { castShadows: false });
  return unit;
}

/** Headphones lying flat on the desk. */
export function headphones(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number, cups: StandardMaterial): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Band', palette.plasticBlack, [0, 0.008, 0.02], [0.17, 0.014, 0.03]);
  for (const side of [-1, 1]) {
    cylinder(ctx, unit, 'EarCup', cups, [side * 0.09, 0.024, 0], 0.095, 0.045);
    cylinder(ctx, unit, 'EarPad', palette.rubber, [side * 0.09, 0.048, 0], 0.075, 0.006);
  }
  return unit;
}

export function mug(ctx: BuildContext, parent: Entity, name: string, position: V3, ceramic: StandardMaterial, yaw = 0): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  cylinder(ctx, unit, 'Cup', ceramic, [0, 0.0475, 0], 0.08, 0.095);
  cylinder(ctx, unit, 'Coffee', palette.walnut, [0, 0.092, 0], 0.07, 0.004, { castShadows: false });
  box(ctx, unit, 'Handle', ceramic, [0.048, 0.05, 0], [0.012, 0.055, 0.02]);
  return unit;
}

export function waterBottle(ctx: BuildContext, parent: Entity, name: string, position: V3, body: StandardMaterial): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position);
  cylinder(ctx, unit, 'Body', body, [0, 0.11, 0], 0.072, 0.22);
  cylinder(ctx, unit, 'Cap', palette.plasticBlack, [0, 0.235, 0], 0.05, 0.03);
  return unit;
}

export function notebook(ctx: BuildContext, parent: Entity, name: string, position: V3, cover: StandardMaterial, yaw = 0): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Cover', cover, [0, 0.008, 0], [0.15, 0.016, 0.21]);
  box(ctx, unit, 'Pages', palette.paper, [0.003, 0.008, 0], [0.142, 0.012, 0.2]);
  box(ctx, unit, 'Pen', palette.plasticBlack, [0.05, 0.02, 0.02], [0.008, 0.008, 0.14], { rot: [0, 12, 0] });
  return unit;
}

export function stickyNotes(ctx: BuildContext, parent: Entity, name: string, position: V3, material: StandardMaterial, yaw = 0): Entity {
  const unit = node(parent, name, position, yaw);
  for (let index = 0; index < 3; index += 1) {
    box(ctx, unit, 'Note', material, [index * 0.012, 0.0015 + index * 0.0012, index * -0.01], [0.075, 0.0024, 0.075], { rot: [0, index * 11, 0], castShadows: false });
  }
  return unit;
}

/** Notes stuck on a monitor bezel or wall; the plane faces +z. */
export function wallStickies(ctx: BuildContext, parent: Entity, name: string, position: V3, materials: readonly StandardMaterial[]): Entity {
  const unit = node(parent, name, position);
  materials.forEach((material, index) => {
    box(ctx, unit, 'Note', material, [index * 0.045 - 0.04, (index % 2) * 0.05, 0], [0.04, 0.04, 0.002], { rot: [0, 0, (index - 1) * 7], castShadows: false });
  });
  return unit;
}

/** A 3x3 puzzle cube: a black core with a coloured plate on each face. */
export function rubiksCube(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  const size = 0.055;
  box(ctx, unit, 'Core', palette.plasticBlack, [0, size / 2, 0], [size, size, size]);
  const faces: readonly [V3, V3, StandardMaterial][] = [
    [[0, size + 0.0005, 0], [0.047, 0.001, 0.047], palette.cubeYellow],
    [[0, size / 2, size / 2 + 0.0005], [0.047, 0.047, 0.001], palette.cubeRed],
    [[size / 2 + 0.0005, size / 2, 0], [0.001, 0.047, 0.047], palette.cubeBlue],
    [[-size / 2 - 0.0005, size / 2, 0], [0.001, 0.047, 0.047], palette.cubeGreen],
    [[0, size / 2, -size / 2 - 0.0005], [0.047, 0.047, 0.001], palette.cubeOrange]
  ];
  faces.forEach(([facePosition, faceSize, material], index) => {
    box(ctx, unit, `Face_${index + 1}`, material, [facePosition[0], facePosition[1], facePosition[2]], faceSize, { castShadows: false });
  });
  return unit;
}

/** Small anime-style figurine on a round base. `variant` changes the colours and pose. */
export function figurine(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number, variant: number): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  const outfits = [palette.cubeBlue, palette.cubeRed, palette.pink];
  const hair = [palette.plasticBlack, palette.cubeYellow, palette.cubeBlue];
  const outfit = outfits[variant % 3]!;
  const hairMaterial = hair[variant % 3]!;

  cylinder(ctx, unit, 'Base', palette.plasticBlack, [0, 0.005, 0], 0.06, 0.01);
  box(ctx, unit, 'Legs', palette.plasticGrey, [0, 0.04, 0], [0.026, 0.06, 0.016]);
  box(ctx, unit, 'Body', outfit, [0, 0.092, 0], [0.034, 0.05, 0.02]);
  sphere(ctx, unit, 'Head', palette.skin, [0, 0.136, 0], [0.038, 0.04, 0.036]);
  sphere(ctx, unit, 'Hair', hairMaterial, [0, 0.145, 0.003], [0.044, 0.034, 0.042]);
  box(ctx, unit, 'Arm', outfit, [0.026, 0.1, 0.01], [0.01, 0.04, 0.01], { rot: [-40, 0, -12] });
  if (variant % 3 === 1) {
    box(ctx, unit, 'Sword', palette.metalSteel, [0.04, 0.12, 0.03], [0.006, 0.09, 0.004], { rot: [-25, 0, -8] });
  }
  return unit;
}

/** Small gaming collectibles: a retro handheld, a toy robot, or a pixel-heart block. */
export function collectible(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number, kind: number): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);

  switch (kind % 3) {
    case 0:
      box(ctx, unit, 'Body', palette.plasticGrey, [0, 0.009, 0], [0.075, 0.018, 0.13]);
      box(ctx, unit, 'Screen', palette.screenGreen, [0, 0.0195, -0.025], [0.05, 0.002, 0.045], { castShadows: false });
      cylinder(ctx, unit, 'ButtonA', palette.cubeRed, [0.022, 0.02, 0.04], 0.012, 0.004);
      cylinder(ctx, unit, 'ButtonB', palette.cubeRed, [0.008, 0.02, 0.05], 0.012, 0.004);
      box(ctx, unit, 'DPad', palette.plasticBlack, [-0.02, 0.02, 0.045], [0.02, 0.004, 0.007]);
      break;
    case 1:
      box(ctx, unit, 'Torso', palette.cubeBlue, [0, 0.045, 0], [0.04, 0.045, 0.03]);
      box(ctx, unit, 'Head', palette.metalSteel, [0, 0.085, 0], [0.035, 0.03, 0.03]);
      sphere(ctx, unit, 'Eye', palette.neonCyan, [0, 0.086, 0.016], [0.012, 0.012, 0.006], { castShadows: false });
      box(ctx, unit, 'Legs', palette.plasticGrey, [0, 0.012, 0], [0.036, 0.024, 0.026]);
      box(ctx, unit, 'ArmL', palette.metalSteel, [-0.028, 0.05, 0], [0.012, 0.035, 0.012]);
      box(ctx, unit, 'ArmR', palette.metalSteel, [0.028, 0.05, 0], [0.012, 0.035, 0.012]);
      break;
    default:
      box(ctx, unit, 'Block', palette.plasticBlack, [0, 0.03, 0], [0.06, 0.06, 0.06]);
      box(ctx, unit, 'HeartA', palette.cubeRed, [-0.012, 0.045, 0.0305], [0.016, 0.016, 0.002], { castShadows: false });
      box(ctx, unit, 'HeartB', palette.cubeRed, [0.012, 0.045, 0.0305], [0.016, 0.016, 0.002], { castShadows: false });
      box(ctx, unit, 'HeartC', palette.cubeRed, [0, 0.03, 0.0305], [0.034, 0.016, 0.002], { castShadows: false });
  }
  return unit;
}

/** Cables across the desk and a white charger brick. */
export function cablesAndCharger(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'ChargerBrick', palette.plasticWhite, [0, 0.0125, 0], [0.045, 0.025, 0.06]);
  box(ctx, unit, 'CableA', palette.rubber, [0.08, 0.003, 0.0], [0.16, 0.005, 0.005], { castShadows: false });
  box(ctx, unit, 'CableB', palette.rubber, [0.16, 0.003, 0.05], [0.005, 0.005, 0.1], { castShadows: false });
  box(ctx, unit, 'UsbHub', palette.metalSteel, [0.14, 0.008, -0.05], [0.07, 0.016, 0.025]);
  return unit;
}

export function deskPlant(ctx: BuildContext, parent: Entity, name: string, position: V3, variant: number): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position);
  const pot = [palette.potWhite, palette.potTerracotta, palette.potBlack][variant % 3]!;
  cylinder(ctx, unit, 'Pot', pot, [0, 0.04, 0], 0.09, 0.08);
  cylinder(ctx, unit, 'Soil', palette.soil, [0, 0.081, 0], 0.08, 0.004, { castShadows: false });

  if (variant % 2 === 0) {
    // Succulent: a rosette of short cones.
    for (let leaf = 0; leaf < 6; leaf += 1) {
      const angle = (leaf / 6) * Math.PI * 2;
      cone(ctx, unit, 'Leaf', leaf % 2 === 0 ? palette.leafMid : palette.leafLight, [Math.cos(angle) * 0.025, 0.115, Math.sin(angle) * 0.025], 0.025, 0.07, { rot: [Math.sin(angle) * 28, 0, -Math.cos(angle) * 28] });
    }
  } else {
    // Small leafy plant.
    for (let leaf = 0; leaf < 5; leaf += 1) {
      const angle = (leaf / 5) * Math.PI * 2;
      sphere(ctx, unit, 'Leaf', leaf % 2 === 0 ? palette.leafDark : palette.leafMid, [Math.cos(angle) * 0.03, 0.14, Math.sin(angle) * 0.03], [0.05, 0.1, 0.02], { rot: [Math.sin(angle) * 25, angle * 57.3, -Math.cos(angle) * 25] });
    }
  }
  return unit;
}

export function deskLamp(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  cylinder(ctx, unit, 'Base', palette.metalDark, [0, 0.01, 0], 0.12, 0.02);
  box(ctx, unit, 'LowerArm', palette.metalDark, [0, 0.14, -0.02], [0.012, 0.25, 0.012], { rot: [-12, 0, 0] });
  box(ctx, unit, 'UpperArm', palette.metalDark, [0, 0.3, -0.07], [0.012, 0.22, 0.012], { rot: [48, 0, 0] });
  cone(ctx, unit, 'Shade', palette.metalWhite, [0, 0.4, -0.14], 0.13, 0.09, { rot: [180, 0, 0] });
  sphere(ctx, unit, 'Bulb', palette.ledWarm, [0, 0.37, -0.14], [0.04, 0.04, 0.04], { castShadows: false });
  return unit;
}

export function deskPhone(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Base', palette.plasticBlack, [0, 0.025, 0], [0.17, 0.05, 0.2]);
  box(ctx, unit, 'Handset', palette.plasticBlack, [0, 0.06, -0.01], [0.05, 0.03, 0.2]);
  box(ctx, unit, 'Keypad', palette.plasticGrey, [0, 0.052, 0.07], [0.08, 0.004, 0.06]);
  box(ctx, unit, 'Display', palette.screenGreen, [0, 0.052, 0.02], [0.06, 0.003, 0.025], { castShadows: false });
  return unit;
}

export function penCup(ctx: BuildContext, parent: Entity, name: string, position: V3): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position);
  cylinder(ctx, unit, 'Cup', palette.metalDark, [0, 0.05, 0], 0.07, 0.1);
  [palette.cubeRed, palette.cubeBlue, palette.plasticBlack].forEach((material, index) => {
    cylinder(ctx, unit, 'Pen', material, [(index - 1) * 0.016, 0.12, (index % 2) * 0.01], 0.008, 0.1, { rot: [(index - 1) * 8, 0, (1 - index) * 6] });
  });
  return unit;
}
