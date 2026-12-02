import type { Entity } from 'playcanvas';
import { box, cylinder, node } from '../kit.ts';
import type { BuildContext } from '../kit.ts';
import { BOUNDS, COMMUNAL_TABLES, OUTLINE } from '../layout.ts';
import { exitSign, wallClock } from '../props/boards.ts';
import {
  cctvCamera,
  dustbin,
  emergencyLight,
  fireExtinguisher,
  wallAc,
  wallPlate
} from '../props/fixtures.ts';

/** Floor marking that outlines the workstation zone, as drawn on the plan. */
const WORK_ZONE = { minX: -8.2, maxX: 7, minZ: -5.2, maxZ: 2.5 };

function floorMarking(ctx: BuildContext, parent: Entity): void {
  const { palette } = ctx;
  const marking = node(parent, 'FloorMarking');
  const dash = 0.55;
  const gap = 0.3;
  const thickness = 0.05;

  const run = (fixed: number, from: number, to: number, alongX: boolean, tag: string): void => {
    let cursor = from;
    let index = 0;
    while (cursor + dash <= to) {
      const centre = cursor + dash / 2;
      box(
        ctx,
        marking,
        `Dash_${tag}_${index}`,
        palette.amberStrip,
        alongX ? [centre, 0.006, fixed] : [fixed, 0.006, centre],
        alongX ? [dash, 0.006, thickness] : [thickness, 0.006, dash],
        { castShadows: false, receiveShadows: false }
      );
      cursor += dash + gap;
      index += 1;
    }
  };

  run(WORK_ZONE.minZ, WORK_ZONE.minX, WORK_ZONE.maxX, true, 'N');
  run(WORK_ZONE.maxZ, WORK_ZONE.minX, WORK_ZONE.maxX, true, 'S');
  run(WORK_ZONE.minX, WORK_ZONE.minZ, WORK_ZONE.maxZ, false, 'W');
  run(WORK_ZONE.maxX, WORK_ZONE.minZ, WORK_ZONE.maxZ, false, 'E');
}

/** Dark skirting along the perimeter and trunking for cables. */
function skirting(ctx: BuildContext, parent: Entity): void {
  const { palette } = ctx;
  const trim = node(parent, 'Skirting');
  for (let index = 0; index < OUTLINE.length; index += 1) {
    const a = OUTLINE[index]!;
    const b = OUTLINE[(index + 1) % OUTLINE.length]!;
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const angle = Math.atan2(b.x - a.x, b.z - a.z) * 180 / Math.PI;
    // Nudge the strip inwards (the outline runs clockwise, so the inward normal is (-dz, dx)).
    const nx = -(b.z - a.z) / length;
    const nz = (b.x - a.x) / length;
    box(ctx, trim, `Skirting_${index + 1}`, palette.metalDark, [(a.x + b.x) / 2 + nx * 0.02, 0.06, (a.z + b.z) / 2 + nz * 0.02], [0.025, 0.12, length], { rot: [0, angle, 0], castShadows: false });
  }
  box(ctx, trim, 'Trunking_North', palette.plasticGrey, [-0.5, 0.32, BOUNDS.minZ + 0.03], [17, 0.06, 0.04], { castShadows: false });
  box(ctx, trim, 'Trunking_South', palette.plasticGrey, [4.0, 0.32, BOUNDS.maxZ - 0.03], [10, 0.06, 0.04], { castShadows: false });
}

/** Conduits from each table's cable tray down to a floor outlet box. */
function cableManagement(ctx: BuildContext, parent: Entity): void {
  const { palette } = ctx;
  const cables = node(parent, 'CableManagement');
  for (const table of COMMUNAL_TABLES) {
    for (const end of [-1, 1]) {
      const z = table.z + end * (table.depth / 2 + 0.07);
      box(ctx, cables, `Conduit_${table.id}_${end}`, palette.metalDark, [table.x, 0.35, z], [0.08, 0.7, 0.08], { castShadows: false });
      box(ctx, cables, `FloorBox_${table.id}_${end}`, palette.metalSteel, [table.x, 0.012, z], [0.34, 0.024, 0.34], { castShadows: false });
      cylinder(ctx, cables, `FloorBoxCover_${table.id}_${end}`, palette.metalDark, [table.x + 0.08, 0.026, z + 0.05], 0.1, 0.006, { castShadows: false });
    }
  }
}

/** Wall sockets and light switches at believable heights. */
function electrics(ctx: BuildContext, parent: Entity): void {
  const group = node(parent, 'Electrics');
  // [x, y, z, yaw, kind]
  const plates: readonly (readonly [number, number, number, number, 'socket' | 'switch' | 'double'])[] = [
    [-13.97, 1.3, 0.85, 90, 'switch'],
    [-13.97, 0.3, -0.1, 90, 'double'],
    [-13.97, 0.3, -4.0, 90, 'socket'],
    [-9.18, 1.3, 2.5, 90, 'switch'],
    [-10.07, 0.3, 4.2, 90, 'socket'],
    [-8.5, 0.3, 5.9, 90, 'socket'],
    [-6.0, 0.3, 6.73, 180, 'double'],
    [-1.4, 0.3, 6.73, 180, 'socket'],
    [4.0, 0.3, 6.73, 180, 'double'],
    [12.9, 0.3, 6.73, 180, 'double'],
    [13.97, 0.3, 4.0, -90, 'socket'],
    [13.97, 0.3, 0.0, -90, 'double'],
    [13.97, 0.3, -3.5, -90, 'socket'],
    [13.97, 1.3, -5.5, -90, 'switch'],
    [-8.0, 0.3, -6.73, 0, 'socket'],
    [-1.0, 0.3, -6.73, 0, 'double'],
    [3.0, 0.3, -6.73, 0, 'socket'],
    [6.0, 1.15, -6.73, 0, 'double'],
    [10.0, 1.12, -6.73, 0, 'socket'],
    [-4.3, 1.3, 2.93, 180, 'switch'],
    [0.2, 1.3, 2.93, 180, 'switch'],
    [7.5, 1.3, 2.93, 180, 'switch']
  ];
  plates.forEach(([x, y, z, yaw, kind], index) => {
    wallPlate(ctx, group, `Plate_${index + 1}`, [x, y, z], yaw, kind);
  });
}

/** Fire extinguishers, CCTV, air conditioners, exit and emergency signs, clocks and bins. */
function safetyAndServices(ctx: BuildContext, parent: Entity): void {
  const safety = node(parent, 'SafetyAndServices');

  fireExtinguisher(ctx, safety, 'FireExtinguisher_Entry', [-13.93, 0.95, 0.72], 90);
  fireExtinguisher(ctx, safety, 'FireExtinguisher_Pantry', [13.93, 0.95, -5.45], -90);
  fireExtinguisher(ctx, safety, 'FireExtinguisher_Conference', [12.95, 0.95, 6.7], 180);
  fireExtinguisher(ctx, safety, 'FireExtinguisher_Corridor', [-8.72, 0.95, 3.2], -90);
  fireExtinguisher(ctx, safety, 'FireExtinguisher_Centre', [0.7, 0.95, 2.97], 180);

  cctvCamera(ctx, safety, 'Cctv_NorthWest', [-13.85, 3.1, -6.6], 45);
  cctvCamera(ctx, safety, 'Cctv_NorthEast', [13.85, 3.1, -6.6], -45);
  cctvCamera(ctx, safety, 'Cctv_SouthEast', [13.85, 3.1, 6.6], -135);
  cctvCamera(ctx, safety, 'Cctv_Corridor', [0.7, 3.1, 2.97], 180);

  wallAc(ctx, safety, 'WallAc_Reception', [-13.9, 2.75, 0.2], 90);
  wallAc(ctx, safety, 'WallAc_Lounge', [13.9, 2.8, -3.6], -90);
  wallAc(ctx, safety, 'WallAc_Conference', [10.4, 2.85, 6.7], 180);

  exitSign(ctx, safety, 'ExitSign_Entry', [-13.95, 2.7, 1.8], 90);
  exitSign(ctx, safety, 'ExitSign_Meeting1', [-4.15, 3.12, 2.95], 180);
  exitSign(ctx, safety, 'ExitSign_Conference', [6.6, 3.12, 2.95], 180);
  [[-13.93, 2.45, 2.7, 90], [13.93, 2.45, 0.6, -90], [6.0, 2.45, 6.72, 180], [-6.5, 2.45, -6.72, 0], [-9.18, 2.45, 2.2, 90]].forEach(([x, y, z, yaw], index) => {
    emergencyLight(ctx, safety, `EmergencyLight_${index + 1}`, [x!, y!, z!], yaw!);
  });

  wallClock(ctx, safety, 'WallClock_Reception', [-13.95, 2.4, -0.9], 90, 0.4);
  wallClock(ctx, safety, 'WallClock_Lounge', [13.95, 2.45, 3.0], -90, 0.36);
  wallClock(ctx, safety, 'WallClock_Workstations', [-0.3, 2.5, 6.72], 180, 0.34);

  // Dustbins at the table ends, in the meeting rooms and by the lounge.
  const bins: readonly (readonly [number, number, boolean])[] = [
    [-2.3, -4.75, false], [5.1, -4.75, true], [-2.3, 2.05, false], [5.1, 2.05, false],
    [-4.0, 6.4, false], [-0.1, 6.45, false], [7.0, 6.4, false], [12.8, -2.0, true], [-9.5, -3.6, false]
  ];
  bins.forEach(([x, z, recycling], index) => {
    dustbin(ctx, safety, `Dustbin_${index + 1}`, x, z, recycling);
  });
}

export function buildDetails(ctx: BuildContext, parent: Entity): Entity {
  const details = node(parent, 'WallAndFloorDetails');
  floorMarking(ctx, details);
  skirting(ctx, details);
  cableManagement(ctx, details);
  electrics(ctx, details);
  safetyAndServices(ctx, details);
  return details;
}
