import type { Entity, StandardMaterial } from 'playcanvas';
import { box, cylinder, node, sphere } from '../kit.ts';
import type { BuildContext, V3 } from '../kit.ts';

export interface MonitorOptions {
  /** Panel width in metres. Default 0.6 (about 27 inch). */
  width?: number;
  screen?: StandardMaterial;
  /** Extra yaw in degrees so dual monitors can angle inwards. */
  yaw?: number;
}

/** Desk monitor on a stand. The screen faces +z; local origin is on the desk surface. */
export function monitor(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  position: V3,
  options: MonitorOptions = {}
): Entity {
  const { palette } = ctx;
  const width = options.width ?? 0.6;
  const height = width * 0.5625 + 0.02;
  const panelY = 0.2 + height / 2;
  const screen = options.screen ?? palette.screenBlue;
  const unit = node(parent, name, position, options.yaw ?? 0);

  box(ctx, unit, 'StandBase', palette.plasticBlack, [0, 0.007, 0], [0.26, 0.014, 0.18]);
  box(ctx, unit, 'StandNeck', palette.plasticBlack, [0, 0.11, -0.025], [0.045, 0.2, 0.03]);
  box(ctx, unit, 'Bezel', palette.plasticBlack, [0, panelY, 0], [width, height, 0.028]);
  box(ctx, unit, 'Screen', screen, [0, panelY, 0.0145], [width - 0.024, height - 0.024, 0.004], { castShadows: false });
  return unit;
}

/** Mid-tower PC with a tempered-glass side and RGB fans on the front. Front faces +z. */
export function towerPc(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0, rgb = true): Entity {
  const { palette } = ctx;
  const tower = node(parent, name, position, yaw);
  box(ctx, tower, 'Case', palette.metalDark, [0, 0.23, 0], [0.21, 0.46, 0.44]);
  box(ctx, tower, 'FrontPanel', palette.plasticBlack, [0, 0.23, 0.222], [0.2, 0.44, 0.012]);
  box(ctx, tower, 'GlassSide', palette.glassDark, [0.108, 0.23, 0], [0.006, 0.42, 0.4], { castShadows: false });
  if (rgb) {
    const fan = [palette.rgbBlue, palette.rgbRed, palette.rgbGreen][Math.floor(ctx.random() * 3)]!;
    for (const y of [0.1, 0.23, 0.36]) {
      cylinder(ctx, tower, 'FanRing', fan, [0, y, 0.23], 0.1, 0.01, { rot: [90, 0, 0], castShadows: false });
    }
  }
  sphere(ctx, tower, 'PowerLed', palette.ledWarm, [0.07, 0.43, 0.226], [0.016, 0.016, 0.016], { castShadows: false });
  return tower;
}

/** Small-form-factor PC. */
export function miniPc(ctx: BuildContext, parent: Entity, name: string, position: V3, yaw = 0): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Case', palette.plasticBlack, [0, 0.03, 0], [0.13, 0.06, 0.13]);
  box(ctx, unit, 'LightStrip', palette.neonCyan, [0, 0.03, 0.066], [0.1, 0.006, 0.004], { castShadows: false });
  return unit;
}

/** Open laptop. The screen faces +z (towards the user). */
export function laptop(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  position: V3,
  yaw = 0,
  screen?: StandardMaterial
): Entity {
  const { palette } = ctx;
  const unit = node(parent, name, position, yaw);
  box(ctx, unit, 'Base', palette.metalSteel, [0, 0.008, 0.02], [0.32, 0.016, 0.22]);
  box(ctx, unit, 'KeyDeck', palette.plasticBlack, [0, 0.0175, 0.04], [0.28, 0.003, 0.13]);
  box(ctx, unit, 'ScreenLid', palette.metalSteel, [0, 0.115, -0.085], [0.32, 0.21, 0.01], { rot: [-12, 0, 0] });
  box(ctx, unit, 'Screen', screen ?? palette.screenGreen, [0, 0.115, -0.079], [0.295, 0.185, 0.004], { rot: [-12, 0, 0], castShadows: false });
  return unit;
}
