import type { Entity, StandardMaterial } from 'playcanvas';
import { box, cylinder, node, sphere } from '../kit.ts';
import type { BuildContext, V3 } from '../kit.ts';

/** Props for the GPU / hardware troubleshooting corner. Local origin is on the surface beneath each item. */

/** A graphics card lying flat: shroud, two RGB fans, backplate and I/O bracket. Fans face up. */
export function graphicsCard(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0, rgb: StandardMaterial = ctx.palette.rgbBlue): Entity {
  const { palette } = ctx;
  const card = node(parent, name, position, yaw);
  box(ctx, card, 'Shroud', palette.plasticBlack, [0, 0.024, 0], [0.3, 0.048, 0.125]);
  box(ctx, card, 'Backplate', palette.metalSteel, [0, 0.003, 0], [0.3, 0.004, 0.12]);
  for (const x of [-0.07, 0.07]) {
    cylinder(ctx, card, 'Fan', palette.plasticBlack, [x, 0.05, 0], 0.1, 0.006, { castShadows: false });
    cylinder(ctx, card, 'FanGlow', rgb, [x, 0.0535, 0], 0.07, 0.002, { castShadows: false });
  }
  box(ctx, card, 'EdgeGlow', rgb, [0, 0.03, 0.0635], [0.28, 0.006, 0.003], { castShadows: false });
  box(ctx, card, 'IoBracket', palette.metalSteel, [-0.152, 0.04, 0], [0.004, 0.08, 0.12]);
  box(ctx, card, 'PciConnector', palette.gold, [0.02, 0.004, -0.0625], [0.12, 0.012, 0.004]);
  return card;
}

/** A loose RGB case fan. */
export function caseFan(ctx: BuildContext, parent: Entity, name: string, position: V3, rgb: StandardMaterial): Entity {
  const { palette } = ctx;
  const fan = node(parent, name, position);
  box(ctx, fan, 'Frame', palette.plasticBlack, [0, 0.0125, 0], [0.12, 0.025, 0.12]);
  cylinder(ctx, fan, 'Glow', rgb, [0, 0.026, 0], 0.1, 0.003, { castShadows: false });
  cylinder(ctx, fan, 'Hub', palette.plasticBlack, [0, 0.028, 0], 0.035, 0.004);
  return fan;
}

export function ramStick(ctx: BuildContext, parent: Entity, name: string, position: V3, glow: StandardMaterial, yaw = 0): Entity {
  const { palette } = ctx;
  const stick = node(parent, name, position, yaw);
  box(ctx, stick, 'Pcb', palette.pcb, [0, 0.0, 0], [0.012, 0.03, 0.135]);
  box(ctx, stick, 'Heatspreader', palette.metalDark, [0, 0.003, 0], [0.016, 0.028, 0.13]);
  box(ctx, stick, 'Glow', glow, [0, 0.0185, 0], [0.012, 0.006, 0.13], { castShadows: false });
  return stick;
}

/**
 * Motherboard on an open test bench with a CPU tower cooler, RAM, GPU and PSU already connected.
 * The whole rig lies on a steel plate. This is the planned "Diagnose GPU issues" target.
 */
export function openTestRig(ctx: BuildContext, parent: Entity, name: string, position: V3): Entity {
  const { palette } = ctx;
  const rig = node(parent, name, position);

  box(ctx, rig, 'Plate', palette.metalSteel, [0, 0.015, 0], [0.56, 0.012, 0.46]);
  for (const [x, z] of [[0.25, 0.2], [-0.25, 0.2], [0.25, -0.2], [-0.25, -0.2]] as const) {
    cylinder(ctx, rig, 'Foot', palette.rubber, [x, 0.005, z], 0.03, 0.01);
  }

  box(ctx, rig, 'Motherboard', palette.pcb, [-0.04, 0.026, 0], [0.3, 0.012, 0.3]);
  box(ctx, rig, 'VrmHeatsink', palette.metalDark, [-0.17, 0.045, -0.06], [0.03, 0.03, 0.14]);
  box(ctx, rig, 'ChipsetSink', palette.metalDark, [0.03, 0.036, 0.1], [0.05, 0.016, 0.05]);
  box(ctx, rig, 'PcieSlot', palette.plasticBlack, [0.0, 0.036, 0.04], [0.16, 0.012, 0.012]);

  // CPU tower cooler with an RGB fan.
  box(ctx, rig, 'CoolerBase', palette.copper, [-0.09, 0.043, -0.04], [0.06, 0.018, 0.06]);
  box(ctx, rig, 'CoolerFins', palette.metalSteel, [-0.09, 0.13, -0.04], [0.1, 0.16, 0.05]);
  cylinder(ctx, rig, 'CoolerFan', palette.rgbGreen, [-0.09, 0.13, -0.0105], 0.09, 0.012, { rot: [90, 0, 0], castShadows: false });
  for (const [index, glow] of [palette.rgbRed, palette.rgbBlue, palette.rgbGreen, palette.neonPurple].entries()) {
    ramStick(ctx, rig, `Ram_${index + 1}`, [0.03 + index * 0.02, 0.047, -0.08], glow);
  }

  // The GPU plugged into the slot, lying parallel to the board.
  graphicsCard(ctx, rig, 'MountedGpu', [0.0, 0.07, 0.065], 0, palette.rgbBlue);

  // Power supply and cables.
  box(ctx, rig, 'Psu', palette.metalDark, [0.2, 0.058, -0.02], [0.15, 0.086, 0.14]);
  cylinder(ctx, rig, 'PsuFan', palette.plasticBlack, [0.2, 0.102, -0.02], 0.1, 0.004, { castShadows: false });
  box(ctx, rig, 'Cable24Pin', palette.rubber, [0.09, 0.032, -0.095], [0.2, 0.012, 0.02]);
  box(ctx, rig, 'CableGpuPower', palette.ceramicRed, [0.14, 0.05, 0.075], [0.14, 0.006, 0.01]);
  box(ctx, rig, 'CableCpuPower', palette.rubber, [-0.13, 0.032, -0.11], [0.12, 0.008, 0.012]);
  return rig;
}

export function screwdriverSet(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0): Entity {
  const { palette } = ctx;
  const set = node(parent, name, position, yaw);
  box(ctx, set, 'Case', palette.plasticBlack, [0, 0.015, 0], [0.24, 0.03, 0.1]);
  [palette.cubeRed, palette.cubeYellow, palette.cubeBlue, palette.cubeGreen].forEach((handle, index) => {
    cylinder(ctx, set, 'Handle', handle, [-0.08 + index * 0.054, 0.04, 0], 0.022, 0.07, { rot: [0, 0, 90] });
    cylinder(ctx, set, 'Shaft', palette.metalSteel, [-0.045 + index * 0.054, 0.04, 0], 0.006, 0.05, { rot: [0, 0, 90] });
  });
  return set;
}

export function thermalPaste(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0): Entity {
  const { palette } = ctx;
  const syringe = node(parent, name, position, yaw);
  cylinder(ctx, syringe, 'Barrel', palette.plasticWhite, [0, 0.009, 0], 0.016, 0.09, { rot: [0, 0, 90] });
  cylinder(ctx, syringe, 'Paste', palette.metalSteel, [-0.02, 0.009, 0], 0.012, 0.045, { rot: [0, 0, 90] });
  cylinder(ctx, syringe, 'Plunger', palette.plasticBlack, [0.05, 0.009, 0], 0.012, 0.025, { rot: [0, 0, 90] });
  cylinder(ctx, syringe, 'Tip', palette.cubeBlue, [-0.052, 0.009, 0], 0.007, 0.02, { rot: [0, 0, 90] });
  return syringe;
}

export function externalSsd(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number, shell: StandardMaterial): Entity {
  const { palette } = ctx;
  const drive = node(parent, name, position, yaw);
  box(ctx, drive, 'Shell', shell, [0, 0.006, 0], [0.1, 0.012, 0.062]);
  box(ctx, drive, 'Led', palette.screenGreen, [0.04, 0.0126, 0.026], [0.006, 0.001, 0.006], { castShadows: false });
  return drive;
}

/** Tangle of cables coiled on the bench. */
export function cableCoil(ctx: BuildContext, parent: Entity, name: string, position: V3, material: StandardMaterial): Entity {
  const coil = node(parent, name, position);
  for (let loop = 0; loop < 4; loop += 1) {
    sphere(ctx, coil, 'Loop', material, [(loop - 1.5) * 0.02, 0.012 + (loop % 2) * 0.006, (loop % 3 - 1) * 0.015], [0.07, 0.016, 0.05], { rot: [0, loop * 38, 0] });
  }
  return coil;
}

/** A closed rack of network and compute servers with status LEDs. The "Diagnose server failures" target. */
export function serverRack(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0): Entity {
  const { palette } = ctx;
  const rack = node(parent, name, position, yaw);
  const width = 0.6;
  const depth = 0.85;
  const height = 1.9;

  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
    box(ctx, rack, 'Post', palette.metalDark, [x * (width / 2 - 0.02), height / 2, z * (depth / 2 - 0.02)], [0.04, height, 0.04]);
  }
  box(ctx, rack, 'Top', palette.metalDark, [0, height, 0], [width, 0.03, depth]);
  box(ctx, rack, 'Bottom', palette.metalDark, [0, 0.05, 0], [width, 0.03, depth]);
  box(ctx, rack, 'BackPanel', palette.plasticBlack, [0, height / 2, -depth / 2 + 0.01], [width - 0.06, height - 0.1, 0.01]);
  for (const side of [-1, 1]) {
    box(ctx, rack, 'SideGlass', palette.glassDark, [side * (width / 2 - 0.005), height / 2, 0], [0.006, height - 0.12, depth - 0.1], { castShadows: false });
  }

  const leds = [palette.screenGreen, palette.rgbBlue, palette.neonOrange, palette.screenGreen];
  for (let unit = 0; unit < 9; unit += 1) {
    const y = 0.2 + unit * 0.17;
    const isSwitch = unit === 8;
    box(ctx, rack, `Unit_${unit + 1}`, palette.plasticBlack, [0, y, 0.02], [width - 0.1, 0.15, depth - 0.12]);
    box(ctx, rack, 'Faceplate', isSwitch ? palette.plasticGrey : palette.metalDark, [0, y, depth / 2 - 0.045], [width - 0.08, 0.15, 0.012]);
    box(ctx, rack, 'Vent', palette.rubber, [-0.1, y, depth / 2 - 0.037], [0.22, 0.09, 0.004], { castShadows: false });
    for (let led = 0; led < 3; led += 1) {
      sphere(ctx, rack, 'Led', leds[(unit + led) % leds.length]!, [0.1 + led * 0.035, y + 0.03, depth / 2 - 0.036], [0.012, 0.012, 0.006], { castShadows: false });
    }
    if (isSwitch) {
      for (let port = 0; port < 8; port += 1) {
        box(ctx, rack, 'Port', palette.cubeYellow, [-0.2 + port * 0.045, y - 0.03, depth / 2 - 0.036], [0.025, 0.02, 0.004], { castShadows: false });
      }
    }
  }
  return rack;
}
