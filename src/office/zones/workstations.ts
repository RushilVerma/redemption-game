import type { Entity, StandardMaterial } from 'playcanvas';
import { markInteractive, node } from '../kit.ts';
import type { BuildContext } from '../kit.ts';
import { COMMUNAL_TABLES, WORKSTATION_SEATS } from '../layout.ts';
import type { Seat } from '../layout.ts';
import {
  cablesAndCharger,
  collectible,
  deskPlant,
  figurine,
  headphones,
  keyboard,
  mouse,
  mousepad,
  mug,
  notebook,
  penCup,
  rubiksCube,
  stickyNotes,
  waterBottle,
  wallStickies
} from '../props/desk-items.ts';
import type { KeyboardKind } from '../props/desk-items.ts';
import { laptop, miniPc, monitor, towerPc } from '../props/electronics.ts';
import { officeChair } from '../props/seating.ts';
import { DESK_HEIGHT, communalTable } from '../props/tables.ts';

const RAD_TO_DEG = 180 / Math.PI;

/** Distance from the chair to the desk edge, so desk depth `d` is at local z = -(CHAIR_TO_EDGE + d). */
const CHAIR_TO_EDGE = 0.3;

export function deskZ(depthIntoDesk: number): number {
  return -(CHAIR_TO_EDGE + depthIntoDesk);
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function screenFor(ctx: BuildContext, index: number): StandardMaterial {
  const { palette } = ctx;
  const options = [palette.screenBlue, palette.screenGreen, palette.screenWarm, palette.screenBlue, palette.screenDark];
  return options[(index * 3 + Math.floor(ctx.random() * 2)) % options.length]!;
}

/**
 * Personal items for one station. Every station gets the same categories (keyboard, mouse and pad,
 * headphones, mug, desk plant, cables) but the kinds, colours and extras differ from seat to seat.
 */
function decorateStation(ctx: BuildContext, station: Entity, index: number, dual: boolean, pcSide: number, hasLaptop: boolean): void {
  const { palette } = ctx;
  const n = pad(index + 1);
  const y = DESK_HEIGHT;

  const keyboardKinds: KeyboardKind[] = ['slim', 'mechanical', 'rgb'];
  keyboard(ctx, station, `Keyboard_${n}`, [0, y, deskZ(0.38)], keyboardKinds[index % 3]!, (ctx.random() - 0.5) * 6);

  const pads = [palette.rubber, palette.fabricCharcoal, palette.tealFabric, palette.plasticGrey, palette.posterPurple];
  mousepad(ctx, station, `Mousepad_${n}`, [0.32, y, deskZ(0.42)], pads[index % pads.length]!);
  mouse(ctx, station, `Mouse_${n}`, [0.32 + (ctx.random() - 0.5) * 0.06, y + 0.004, deskZ(0.42)], (ctx.random() - 0.5) * 30, index % 4 === 0);

  const cups = [palette.ceramicWhite, palette.ceramicRed, palette.ceramicBlue, palette.ceramicGreen, palette.plasticBlack, palette.cubeOrange];
  headphones(ctx, station, `Headphones_${n}`, [-0.38, y, deskZ(0.27)], (ctx.random() - 0.5) * 40, [palette.plasticBlack, palette.cubeRed, palette.plasticWhite, palette.cubeBlue][index % 4]!);
  mug(ctx, station, `Mug_${n}`, [-0.5, y, deskZ(0.1)], cups[index % cups.length]!, ctx.random() * 360);

  // Small plant on the free side, opposite the PC.
  deskPlant(ctx, station, `DeskPlant_${n}`, [-pcSide * 0.46, y, deskZ(0.78)], index);
  cablesAndCharger(ctx, station, `Cables_${n}`, [pcSide * 0.18, y, deskZ(1.12)], (ctx.random() - 0.5) * 30);

  // Items that differ between stations.
  switch (index % 5) {
    case 0:
      waterBottle(ctx, station, `WaterBottle_${n}`, [0.5, y, deskZ(0.15)], [palette.metalSteel, palette.cubeBlue, palette.cubeGreen][index % 3]!);
      break;
    case 1:
      stickyNotes(ctx, station, `StickyNotes_${n}`, [0.5, y, deskZ(0.2)], [palette.stickyYellow, palette.stickyPink, palette.stickyBlue][index % 3]!, ctx.random() * 40);
      break;
    case 2:
      penCup(ctx, station, `PenCup_${n}`, [0.5, y, deskZ(0.18)]);
      break;
    case 3:
      mug(ctx, station, `Mug2_${n}`, [0.5, y, deskZ(0.14)], palette.ceramicWhite, ctx.random() * 360);
      break;
    default:
      waterBottle(ctx, station, `WaterBottle_${n}`, [0.5, y, deskZ(0.15)], palette.metalDark);
  }

  if (!hasLaptop) {
    const covers = [palette.cubeRed, palette.tealFabric, palette.posterPurple, palette.cubeOrange];
    notebook(ctx, station, `Notebook_${n}`, [-0.3, y, deskZ(0.72)], covers[index % covers.length]!, (ctx.random() - 0.5) * 24);
  }

  // Toys on top of a monitor, and notes stuck to the bezel.
  const monitorTop = y + 0.2 + (dual ? 0.5 : 0.62) * 0.5625 + 0.02;
  const topperX = dual ? -0.27 : 0.18;
  const topperZ = deskZ(1.0);
  switch (index % 4) {
    case 0:
      figurine(ctx, station, `Figurine_${n}`, [topperX, monitorTop, topperZ], (ctx.random() - 0.5) * 50, index);
      break;
    case 1:
      rubiksCube(ctx, station, `RubiksCube_${n}`, [topperX, monitorTop, topperZ], ctx.random() * 60);
      break;
    case 2:
      collectible(ctx, station, `Collectible_${n}`, [topperX, monitorTop, topperZ], (ctx.random() - 0.5) * 40, index);
      break;
    default:
      figurine(ctx, station, `Figurine_${n}`, [topperX, monitorTop, topperZ], (ctx.random() - 0.5) * 50, index + 1);
      rubiksCube(ctx, station, `RubiksCube_${n}`, [topperX + 0.14, monitorTop, topperZ], ctx.random() * 60);
  }
  if (index % 3 !== 2) {
    wallStickies(
      ctx,
      station,
      `BezelNotes_${n}`,
      [dual ? -0.46 : -0.25, y + 0.2 + 0.3, deskZ(1.0) + 0.0165],
      [palette.stickyYellow, palette.stickyPink, palette.stickyBlue].slice(0, 2 + (index % 2))
    );
  }
}

/** Builds the developer setup for one seat in the seat's own frame: chair at the origin, table in front (-z). */
function buildStation(ctx: BuildContext, parent: Entity, seat: Seat, index: number): Entity {
  const { palette } = ctx;
  const n = pad(index + 1);
  const isHead = seat.side === 'north' || seat.side === 'south';
  const station = node(parent, `Workstation_${n}`, [seat.x, 0, seat.z], seat.yaw * RAD_TO_DEG);

  // Chairs are pulled out a little and turned a little so the room looks lived in.
  const pull = ctx.random() * 0.18;
  const swivel = (ctx.random() - 0.5) * 24;
  officeChair(ctx, station, `Chair_${n}`, [0, 0, pull], swivel, {
    headrest: index % 5 === 0,
    back: index % 7 === 3 ? palette.fabricGrey : undefined
  });

  if (isHead) {
    // Table-end seat: a laptop, a notebook and a mug.
    const lap = laptop(ctx, station, `Laptop_${n}`, [0, DESK_HEIGHT, deskZ(0.45)], 0, screenFor(ctx, index));
    markInteractive(ctx, lap, 'developer-pc', `Developer laptop ${n}`, 1.8);
    notebook(ctx, station, `Notebook_${n}`, [0.32, DESK_HEIGHT, deskZ(0.4)], palette.tealFabric, 14);
    mug(ctx, station, `Mug_${n}`, [-0.34, DESK_HEIGHT, deskZ(0.3)], palette.ceramicBlue, 40);
    headphones(ctx, station, `Headphones_${n}`, [-0.32, DESK_HEIGHT, deskZ(0.65)], 20, palette.cubeBlue);
    return station;
  }

  const dual = index % 3 === 0;
  let monitorNode: Entity;
  if (dual) {
    monitorNode = monitor(ctx, station, `MonitorLeft_${n}`, [-0.27, DESK_HEIGHT, deskZ(1.0)], { width: 0.5, yaw: 10, screen: screenFor(ctx, index) });
    monitor(ctx, station, `MonitorRight_${n}`, [0.27, DESK_HEIGHT, deskZ(1.0)], { width: 0.5, yaw: -10, screen: screenFor(ctx, index + 1) });
  } else {
    monitorNode = monitor(ctx, station, `Monitor_${n}`, [0, DESK_HEIGHT, deskZ(1.0)], { width: 0.62, screen: screenFor(ctx, index) });
  }
  markInteractive(ctx, monitorNode, 'monitor', `Workstation ${n} monitor`, 1.8);

  const pcSide = index % 2 === 0 ? -1 : 1;
  const pcKind = (index * 7) % 4;
  let pc: Entity;
  switch (pcKind) {
    case 0:
      pc = towerPc(ctx, station, `Pc_${n}`, [pcSide * 0.43, DESK_HEIGHT, deskZ(0.85)], 0, true);
      break;
    case 1:
      pc = towerPc(ctx, station, `Pc_${n}`, [pcSide * 0.43, DESK_HEIGHT, deskZ(0.85)], 0, false);
      break;
    case 2:
      pc = laptop(ctx, station, `Laptop_${n}`, [pcSide * 0.4, DESK_HEIGHT, deskZ(0.5)], pcSide * -12, screenFor(ctx, index + 2));
      break;
    default:
      pc = miniPc(ctx, station, `MiniPc_${n}`, [pcSide * 0.43, DESK_HEIGHT, deskZ(0.9)]);
  }
  markInteractive(ctx, pc, 'developer-pc', `Developer PC ${n}`, 1.8);

  decorateStation(ctx, station, index, dual, pcSide, pcKind === 2);
  return station;
}

export function buildWorkstationArea(ctx: BuildContext, parent: Entity): Entity {
  const area = node(parent, 'WorkstationArea');

  for (const table of COMMUNAL_TABLES) {
    communalTable(ctx, area, table);
  }

  const setups = node(area, 'DeveloperSetups');
  WORKSTATION_SEATS.forEach((seat, index) => {
    buildStation(ctx, setups, seat, index);
  });

  return area;
}
