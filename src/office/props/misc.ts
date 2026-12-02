import type { Entity, StandardMaterial } from 'playcanvas';
import { box, cylinder, node, sphere } from '../kit.ts';
import type { BuildContext, V3 } from '../kit.ts';
import type { Door } from '../layout.ts';

/** Upright games console (planned "Play mini-games" interaction), so its parts stay unbatched. Faces +z at yaw 0. */
export function gamingConsole(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  const o = { batch: false } as const;
  box(ctx, unit, 'Shell', palette.plasticWhite, [0, 0.2, 0], [0.1, 0.38, 0.26], o);
  box(ctx, unit, 'BlackPanel', palette.plasticBlack, [0, 0.2, 0.0], [0.104, 0.34, 0.2], o);
  box(ctx, unit, 'LightBar', palette.rgbBlue, [0, 0.2, 0.131], [0.006, 0.3, 0.002], { ...o, castShadows: false });
  box(ctx, unit, 'Disc', palette.plasticGrey, [0.052, 0.27, 0.02], [0.002, 0.012, 0.11], { ...o, castShadows: false });
  box(ctx, unit, 'Stand', palette.plasticWhite, [0, 0.01, 0], [0.16, 0.02, 0.2], o);
  return unit;
}

export function gameController(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number, body: StandardMaterial): Entity {
  const { palette } = ctx;
  const pad = node(parent, name, position, yaw);
  box(ctx, pad, 'Body', body, [0, 0.018, 0], [0.12, 0.03, 0.08]);
  box(ctx, pad, 'GripL', body, [-0.05, 0.014, 0.05], [0.03, 0.03, 0.055], { rot: [0, 12, 0] });
  box(ctx, pad, 'GripR', body, [0.05, 0.014, 0.05], [0.03, 0.03, 0.055], { rot: [0, -12, 0] });
  cylinder(ctx, pad, 'StickL', palette.plasticBlack, [-0.025, 0.04, 0.012], 0.02, 0.012);
  cylinder(ctx, pad, 'StickR', palette.plasticBlack, [0.025, 0.04, 0.012], 0.02, 0.012);
  sphere(ctx, pad, 'Light', palette.neonCyan, [0, 0.034, -0.03], [0.012, 0.006, 0.006], { castShadows: false });
  return pad;
}

/** Floor lamp with a warm glowing shade. */
export function floorLamp(ctx: BuildContext, parent: Entity, name: string, x: number, z: number): Entity {
  const { palette } = ctx;
  const lamp = node(parent, name, [x, 0, z]);
  cylinder(ctx, lamp, 'Base', palette.metalDark, [0, 0.015, 0], 0.28, 0.03);
  cylinder(ctx, lamp, 'Pole', palette.metalDark, [0, 0.8, 0], 0.025, 1.55);
  cylinder(ctx, lamp, 'Shade', palette.lampGlow, [0, 1.68, 0], 0.3, 0.26, { castShadows: false });
  cylinder(ctx, lamp, 'ShadeCap', palette.metalDark, [0, 1.815, 0], 0.31, 0.012);
  return lamp;
}

/**
 * Office printer on a cabinet. The printer is the planned "Print documents" interaction, so its parts
 * stay unbatched. Returns the printer node; the cabinet is batched.
 */
export function printerStation(ctx: BuildContext, parent: Entity, interactiveParent: Entity, name: string, x: number, z: number): Entity {
  const { palette } = ctx;
  const cabinet = node(parent, `${name}_Cabinet`, [x, 0, z]);
  box(ctx, cabinet, 'Body', palette.birch, [0, 0.38, 0], [0.9, 0.76, 0.5]);
  box(ctx, cabinet, 'Door_A', palette.walnut, [-0.22, 0.38, 0.255], [0.42, 0.7, 0.012]);
  box(ctx, cabinet, 'Door_B', palette.walnut, [0.22, 0.38, 0.255], [0.42, 0.7, 0.012]);
  box(ctx, cabinet, 'Top', palette.oak, [0, 0.775, 0], [0.94, 0.03, 0.54]);

  const o = { batch: false } as const;
  const printer = node(interactiveParent, name, [x, 0.79, z]);
  box(ctx, printer, 'Body', palette.metalWhite, [0, 0.13, 0], [0.5, 0.26, 0.4], o);
  box(ctx, printer, 'OutputTray', palette.plasticGrey, [0, 0.07, 0.24], [0.4, 0.012, 0.1], o);
  box(ctx, printer, 'Paper', palette.paper, [0, 0.082, 0.24], [0.21, 0.014, 0.297], o);
  box(ctx, printer, 'InputTray', palette.plasticGrey, [0, 0.27, -0.12], [0.34, 0.012, 0.16], { ...o, rot: [-20, 0, 0] });
  box(ctx, printer, 'ControlPanel', palette.plasticBlack, [0.13, 0.2, 0.202], [0.14, 0.05, 0.006], o);
  box(ctx, printer, 'Display', palette.screenBlue, [0.13, 0.205, 0.2065], [0.07, 0.025, 0.002], { ...o, castShadows: false });
  sphere(ctx, printer, 'ReadyLed', palette.screenGreen, [0.19, 0.17, 0.205], [0.01, 0.01, 0.005], { ...o, castShadows: false });
  box(ctx, cabinet, 'PaperReams', palette.cardboard, [0.28, 0.82, 0.0], [0.2, 0.06, 0.3]);
  return printer;
}

/**
 * Door leaf, left open so the player can always pass. Glass doors get a dark frame; the entrance door is
 * solid wood. Parts are unbatched because opening and closing is a planned interaction.
 */
export function doorLeaf(ctx: BuildContext, parent: Entity, door: Door, solid: boolean): Entity {
  const { palette } = ctx;
  const leaf = node(parent, door.id, [door.hingeX, 0, door.hingeZ]);
  const o = { batch: false } as const;
  const height = solid ? 2.2 : 2.1;

  // The open leaf points along +x or +z from the hinge.
  const alongX = door.openAlong === 'x+';
  const centre: V3 = alongX ? [door.width / 2, height / 2, 0] : [0, height / 2, door.width / 2];
  const size = (length: number, thickness: number, vertical: number): V3 => alongX ? [length, vertical, thickness] : [thickness, vertical, length];

  if (solid) {
    box(ctx, leaf, 'Panel', palette.walnut, centre, size(door.width - 0.04, 0.05, height), o);
    box(ctx, leaf, 'Handle', palette.metalSteel, alongX ? [door.width - 0.15, 1.0, 0.04] : [0.04, 1.0, door.width - 0.15], size(0.12, 0.02, 0.02), o);
  } else {
    box(ctx, leaf, 'Glass', palette.glass, centre, size(door.width - 0.08, 0.018, height - 0.08), { ...o, castShadows: false });
    box(ctx, leaf, 'FrameTop', palette.metalDark, [centre[0], height - 0.03, centre[2]], size(door.width - 0.04, 0.045, 0.06), o);
    box(ctx, leaf, 'FrameBottom', palette.metalDark, [centre[0], 0.03, centre[2]], size(door.width - 0.04, 0.045, 0.06), o);
    for (const end of [0.03, door.width - 0.03]) {
      box(ctx, leaf, 'FrameSide', palette.metalDark, alongX ? [end, height / 2, 0] : [0, height / 2, end], size(0.05, 0.045, height), o);
    }
    box(ctx, leaf, 'Handle', palette.metalSteel, alongX ? [door.width - 0.15, 1.0, 0.04] : [0.04, 1.0, door.width - 0.15], size(0.18, 0.02, 0.025), o);
  }
  return leaf;
}
