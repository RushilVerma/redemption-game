import type { Entity, StandardMaterial } from 'playcanvas';
import { box, cone, cylinder, node, sphere } from '../kit.ts';
import type { BuildContext, V3 } from '../kit.ts';

/**
 * Wall-mounted items. Every item faces +z at yaw 0, so `yaw` turns it to face into the room.
 * `position` is the centre of the object on the wall.
 */

/** Whiteboard with an aluminium frame, marker tray, markers, sticky notes and a few scribbles. */
export function whiteboard(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  position: V3,
  yaw: number,
  width = 1.8,
  height = 1.05,
  surface?: StandardMaterial
): Entity {
  const { palette } = ctx;
  const board = node(parent, name, position, yaw);
  const frame = 0.035;

  box(ctx, board, 'Surface', surface ?? palette.whiteboard, [0, 0, 0.012], [width, height, 0.024]);
  box(ctx, board, 'FrameTop', palette.metalSteel, [0, height / 2 + frame / 2, 0.016], [width + frame * 2, frame, 0.032]);
  box(ctx, board, 'FrameBottom', palette.metalSteel, [0, -height / 2 - frame / 2, 0.016], [width + frame * 2, frame, 0.032]);
  box(ctx, board, 'FrameLeft', palette.metalSteel, [-width / 2 - frame / 2, 0, 0.016], [frame, height, 0.032]);
  box(ctx, board, 'FrameRight', palette.metalSteel, [width / 2 + frame / 2, 0, 0.016], [frame, height, 0.032]);
  box(ctx, board, 'Tray', palette.metalSteel, [0, -height / 2 - frame - 0.012, 0.045], [width * 0.7, 0.024, 0.07]);

  [palette.cubeBlue, palette.cubeRed, palette.plasticBlack].forEach((material, index) => {
    cylinder(ctx, board, 'Marker', material, [-0.2 + index * 0.1, -height / 2 - frame - 0.004, 0.05], 0.018, 0.13, { rot: [0, 0, 90] });
  });

  // Scribbled objectives and a couple of sticky notes.
  const ink = [palette.cubeBlue, palette.cubeRed, palette.cubeGreen];
  for (let line = 0; line < 4; line += 1) {
    const lineWidth = width * (0.28 + ctx.random() * 0.3);
    box(ctx, board, 'Scribble', ink[line % ink.length]!, [-width / 2 + 0.1 + lineWidth / 2, height / 2 - 0.14 - line * 0.13, 0.0255], [lineWidth, 0.014, 0.002], { castShadows: false });
  }
  box(ctx, board, 'Sticky_A', palette.stickyYellow, [width / 2 - 0.16, height / 2 - 0.16, 0.027], [0.09, 0.09, 0.003], { rot: [0, 0, 6], castShadows: false });
  box(ctx, board, 'Sticky_B', palette.stickyPink, [width / 2 - 0.3, height / 2 - 0.2, 0.027], [0.09, 0.09, 0.003], { rot: [0, 0, -8], castShadows: false });
  return board;
}

/** Wall-mounted TV or presentation display. */
export function wallDisplay(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  position: V3,
  yaw: number,
  width: number,
  screen?: StandardMaterial
): Entity {
  const { palette } = ctx;
  const height = width * 0.5625;
  const display = node(parent, name, position, yaw);
  box(ctx, display, 'Bezel', palette.plasticBlack, [0, 0, 0.025], [width, height, 0.045]);
  box(ctx, display, 'Screen', screen ?? palette.screenBlue, [0, 0, 0.0485], [width - 0.03, height - 0.03, 0.004], { castShadows: false });
  box(ctx, display, 'Bracket', palette.metalDark, [0, 0, 0.002], [width * 0.4, height * 0.4, 0.004]);
  box(ctx, display, 'StatusLed', palette.screenGreen, [width / 2 - 0.05, -height / 2 + 0.012, 0.0505], [0.008, 0.003, 0.002], { castShadows: false });
  return display;
}

/** Round wall clock. */
export function wallClock(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number, diameter = 0.36): Entity {
  const { palette } = ctx;
  const clock = node(parent, name, position, yaw);
  cylinder(ctx, clock, 'Rim', palette.metalDark, [0, 0, 0.02], diameter, 0.04, { rot: [90, 0, 0] });
  cylinder(ctx, clock, 'Face', palette.plasticWhite, [0, 0, 0.042], diameter - 0.03, 0.004, { rot: [90, 0, 0] });
  for (let tick = 0; tick < 4; tick += 1) {
    const angle = tick * 90;
    const radius = diameter / 2 - 0.04;
    box(ctx, clock, 'Tick', palette.plasticBlack, [Math.sin((angle * Math.PI) / 180) * radius, Math.cos((angle * Math.PI) / 180) * radius, 0.045], [0.012, 0.03, 0.002], { rot: [0, 0, -angle], castShadows: false });
  }
  box(ctx, clock, 'HourHand', palette.plasticBlack, [0.03, 0.02, 0.047], [0.012, 0.09, 0.002], { rot: [0, 0, -55], castShadows: false });
  box(ctx, clock, 'MinuteHand', palette.plasticBlack, [-0.01, 0.06, 0.049], [0.008, 0.13, 0.002], { rot: [0, 0, 8], castShadows: false });
  sphere(ctx, clock, 'Pin', palette.red, [0, 0, 0.05], [0.014, 0.014, 0.006], { castShadows: false });
  return clock;
}

/** Video-conferencing bar: camera, microphones and a status light. */
export function videoBar(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number): Entity {
  const { palette } = ctx;
  const bar = node(parent, name, position, yaw);
  box(ctx, bar, 'Body', palette.plasticBlack, [0, 0, 0.035], [0.5, 0.05, 0.07]);
  sphere(ctx, bar, 'Lens', palette.screenDark, [0, 0, 0.072], [0.03, 0.03, 0.012]);
  box(ctx, bar, 'MicStrip', palette.plasticGrey, [-0.15, 0.0, 0.071], [0.12, 0.012, 0.002], { castShadows: false });
  box(ctx, bar, 'MicStripB', palette.plasticGrey, [0.15, 0.0, 0.071], [0.12, 0.012, 0.002], { castShadows: false });
  box(ctx, bar, 'Led', palette.neonCyan, [0.22, 0.018, 0.072], [0.01, 0.004, 0.002], { castShadows: false });
  return bar;
}

/** Table-top conference speakerphone with a light ring. */
export function speakerphone(ctx: BuildContext, parent: Entity, name: string, position: V3): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position);
  cylinder(ctx, unit, 'Body', palette.plasticBlack, [0, 0.02, 0], 0.2, 0.04);
  cylinder(ctx, unit, 'LightRing', palette.neonCyan, [0, 0.041, 0], 0.17, 0.003, { castShadows: false });
  cylinder(ctx, unit, 'Cap', palette.plasticBlack, [0, 0.043, 0], 0.13, 0.004);
  return unit;
}

export function presentationRemote(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number): Entity {
  const { palette } = ctx;
  const remote = node(parent, name, position, yaw);
  box(ctx, remote, 'Body', palette.plasticBlack, [0, 0.008, 0], [0.032, 0.016, 0.12]);
  cylinder(ctx, remote, 'Button', palette.red, [0, 0.0165, 0.02], 0.012, 0.003);
  box(ctx, remote, 'Laser', palette.rgbRed, [0, 0.008, -0.062], [0.006, 0.006, 0.004], { castShadows: false });
  return remote;
}

/** Framed wall poster. The panel is a flat colour until text textures are added. */
export function poster(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  position: V3,
  yaw: number,
  width: number,
  height: number,
  material: StandardMaterial,
  accent?: StandardMaterial
): Entity {
  const { palette } = ctx;
  const frame = node(parent, name, position, yaw);
  box(ctx, frame, 'Frame', palette.metalDark, [0, 0, 0.012], [width + 0.04, height + 0.04, 0.024]);
  box(ctx, frame, 'Panel', material, [0, 0, 0.0255], [width, height, 0.004], { castShadows: false });
  if (accent) {
    box(ctx, frame, 'AccentBar', accent, [0, height * 0.18, 0.0285], [width * 0.7, height * 0.12, 0.002], { castShadows: false });
    box(ctx, frame, 'AccentLine', accent, [0, -height * 0.12, 0.0285], [width * 0.5, height * 0.04, 0.002], { castShadows: false });
    box(ctx, frame, 'AccentLineB', accent, [0, -height * 0.24, 0.0285], [width * 0.4, height * 0.04, 0.002], { castShadows: false });
  }
  return frame;
}

/** Glowing coffee-cup icon (steam and saucer) used for the brand sign. */
export function neonCup(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number, scale = 1, wordmark = false): Entity {
  const { palette } = ctx;
  const sign = node(parent, name, position, yaw);
  const s = scale;
  if (wordmark) {
    // Taller plate with the glowing "Bugs & Brews" wordmark underneath the cup.
    box(ctx, sign, 'Backplate', palette.plasticBlack, [0, -0.1 * s, 0.005], [0.9 * s, 0.95 * s, 0.01]);
    box(ctx, sign, 'Wordmark', palette.logoText, [0, -0.36 * s, 0.0115], [0.84 * s, 0.158 * s, 0.003], { castShadows: false });
  } else {
    box(ctx, sign, 'Backplate', palette.plasticBlack, [0, 0, 0.005], [0.8 * s, 0.7 * s, 0.01]);
  }
  cylinder(ctx, sign, 'Cup', palette.neonOrange, [0, -0.05 * s, 0.02], 0.32 * s, 0.26 * s, { rot: [90, 0, 0], castShadows: false });
  cylinder(ctx, sign, 'CupInner', palette.plasticBlack, [0, -0.05 * s, 0.032], 0.24 * s, 0.14 * s, { rot: [90, 0, 0], castShadows: false });
  box(ctx, sign, 'Handle', palette.neonOrange, [0.2 * s, -0.04 * s, 0.02], [0.08 * s, 0.14 * s, 0.02], { castShadows: false });
  box(ctx, sign, 'Saucer', palette.neonOrange, [0, -0.21 * s, 0.02], [0.5 * s, 0.03 * s, 0.02], { castShadows: false });
  for (const x of [-0.08, 0.0, 0.08]) {
    box(ctx, sign, 'Steam', palette.neonOrange, [x * s, 0.18 * s, 0.02], [0.025 * s, 0.14 * s, 0.015], { rot: [0, 0, x * 120], castShadows: false });
  }
  return sign;
}

/** Glowing game-controller icon. */
export function neonGamepad(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number, scale = 1): Entity {
  const { palette } = ctx;
  const sign = node(parent, name, position, yaw);
  const s = scale;
  box(ctx, sign, 'Backplate', palette.plasticBlack, [0, 0, 0.005], [0.8 * s, 0.5 * s, 0.01]);
  box(ctx, sign, 'Body', palette.neonPurple, [0, 0, 0.02], [0.52 * s, 0.22 * s, 0.02], { castShadows: false });
  for (const side of [-1, 1]) {
    cylinder(ctx, sign, 'Grip', palette.neonPurple, [side * 0.26 * s, -0.07 * s, 0.02], 0.2 * s, 0.02, { rot: [90, 0, 0], castShadows: false });
  }
  box(ctx, sign, 'DPadH', palette.plasticBlack, [-0.17 * s, 0.0, 0.032], [0.1 * s, 0.03 * s, 0.01], { castShadows: false });
  box(ctx, sign, 'DPadV', palette.plasticBlack, [-0.17 * s, 0.0, 0.032], [0.03 * s, 0.1 * s, 0.01], { castShadows: false });
  cylinder(ctx, sign, 'ButtonA', palette.neonCyan, [0.2 * s, 0.03 * s, 0.032], 0.055 * s, 0.01, { rot: [90, 0, 0], castShadows: false });
  cylinder(ctx, sign, 'ButtonB', palette.neonCyan, [0.15 * s, -0.03 * s, 0.032], 0.055 * s, 0.01, { rot: [90, 0, 0], castShadows: false });
  return sign;
}

export function exitSign(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw: number): Entity {
  const { palette } = ctx;
  const sign = node(parent, name, position, yaw);
  box(ctx, sign, 'Housing', palette.plasticBlack, [0, 0, 0.02], [0.34, 0.14, 0.04]);
  box(ctx, sign, 'Glow', palette.exitGreen, [0, 0, 0.0415], [0.3, 0.1, 0.002], { castShadows: false });
  box(ctx, sign, 'Arrow', palette.plasticBlack, [0.08, 0, 0.0435], [0.1, 0.02, 0.001], { castShadows: false });
  cone(ctx, sign, 'ArrowHead', palette.plasticBlack, [0.14, 0, 0.0435], 0.05, 0.05, { rot: [90, 0, -90], castShadows: false });
  return sign;
}
