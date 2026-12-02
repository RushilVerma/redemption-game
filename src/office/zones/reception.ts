import type { Entity } from 'playcanvas';
import { box, cylinder, node } from '../kit.ts';
import type { BuildContext } from '../kit.ts';
import { RECEPTION_CHAIR, RECEPTION_COUNTER, RECEPTION_RISER, RESUME_DOCUMENT, WAITING_BOOKSHELF } from '../layout.ts';
import { neonCup } from '../props/boards.ts';
import { deskPhone, deskPlant, keyboard, mouse, mug, penCup } from '../props/desk-items.ts';
import { monitor, towerPc } from '../props/electronics.ts';
import { officeChair, visitorChair } from '../props/seating.ts';
import { bookshelf } from '../props/shelving.ts';
import { counterBlock } from '../props/tables.ts';

/** Counter height, so the top surface is at this y. */
export const RECEPTION_TOP = 1.08;

export function buildReception(ctx: BuildContext, parent: Entity): Entity {
  const { palette } = ctx;
  const reception = node(parent, 'Reception');
  const top = RECEPTION_TOP;

  counterBlock(ctx, reception, 'Counter_Main', RECEPTION_COUNTER, top, palette.walnut, palette.birch);
  counterBlock(ctx, reception, 'Counter_Riser', RECEPTION_RISER, top, palette.walnut, palette.birch);

  // Warm LED strips along the foot of the counter, on the visitor-facing sides.
  box(
    ctx,
    reception,
    'CounterGlow_Front',
    palette.amberStrip,
    [RECEPTION_COUNTER.x, 0.1, RECEPTION_COUNTER.z + RECEPTION_COUNTER.depth / 2 + 0.006],
    [RECEPTION_COUNTER.width - 0.1, 0.025, 0.012],
    { castShadows: false }
  );
  box(
    ctx,
    reception,
    'CounterGlow_Side',
    palette.amberStrip,
    [RECEPTION_RISER.x - RECEPTION_RISER.width / 2 - 0.006, 0.1, RECEPTION_RISER.z],
    [0.012, 0.025, RECEPTION_RISER.depth - 0.1],
    { castShadows: false }
  );

  officeChair(ctx, reception, 'ReceptionChair', [RECEPTION_CHAIR.x, 0, RECEPTION_CHAIR.z], RECEPTION_CHAIR.yaw * 180 / Math.PI, { headrest: true });

  // Staff side (north of the main bar): desktop computer, phone, pen cup and a mug.
  monitor(ctx, reception, 'ReceptionMonitor', [-11.75, top, -0.28], { width: 0.56, yaw: 180, screen: palette.screenBlue });
  keyboard(ctx, reception, 'ReceptionKeyboard', [-11.7, top, -0.5], 'slim', 180);
  mouse(ctx, reception, 'ReceptionMouse', [-11.38, top, -0.5], 180, true);
  towerPc(ctx, reception, 'ReceptionPc', [-10.2, top, -1.2], -90, false);
  deskPhone(ctx, reception, 'ReceptionPhone', [-10.45, top, -0.32], 180);
  penCup(ctx, reception, 'ReceptionPenCup', [-10.0, top, -0.4]);
  mug(ctx, reception, 'ReceptionMug', [-12.0, top, -0.48], palette.ceramicRed, 60);
  deskPlant(ctx, reception, 'ReceptionPlant', [-9.95, top, -1.5], 1);

  // Visitor side: the open visitor register with a pen, a service bell, and the resume.
  box(ctx, reception, 'VisitorRegister', palette.paper, [-10.5, top + 0.011, 0.02], [0.3, 0.022, 0.22], { rot: [0, -8, 0] });
  box(ctx, reception, 'RegisterCover', palette.cubeRed, [-10.5, top + 0.004, 0.02], [0.32, 0.008, 0.23], { rot: [0, -8, 0] });
  box(ctx, reception, 'RegisterPen', palette.plasticBlack, [-10.36, top + 0.026, 0.04], [0.008, 0.008, 0.13], { rot: [0, 20, 0] });
  cylinder(ctx, reception, 'BellBase', palette.brass, [-10.05, top + 0.006, 0.0], 0.09, 0.012);
  cylinder(ctx, reception, 'BellDome', palette.brass, [-10.05, top + 0.03, 0.0], 0.06, 0.04);
  box(ctx, reception, 'ResumeDocument', palette.paper, [RESUME_DOCUMENT.x, RESUME_DOCUMENT.y - 0.005, RESUME_DOCUMENT.z], [0.42, 0.012, 0.3], { rot: [0, 6, 0] });
  box(ctx, reception, 'ResumeFolder', palette.cardboard, [RESUME_DOCUMENT.x + 0.02, top + 0.003, RESUME_DOCUMENT.z - 0.02], [0.45, 0.006, 0.33], { rot: [0, 2, 0] });

  // Waiting alcove: visitor chairs, a side table, a bookshelf and the wall-mounted startup logo.
  [-5.6, -4.6, -3.6].forEach((z, index) => {
    visitorChair(ctx, reception, `WaitingChair_${index + 1}`, [-9.85, 0, z], 90);
  });
  cylinder(ctx, reception, 'WaitingTable', palette.walnut, [-10.7, 0.4, -4.6], 0.5, 0.04);
  cylinder(ctx, reception, 'WaitingTableLeg', palette.metalDark, [-10.7, 0.2, -4.6], 0.05, 0.4);
  mug(ctx, reception, 'WaitingMug', [-10.7, 0.42, -4.55], palette.ceramicWhite);
  bookshelf(ctx, reception, 'WaitingBookshelf', WAITING_BOOKSHELF.x + 0.1, WAITING_BOOKSHELF.z, WAITING_BOOKSHELF.depth, 90);
  neonCup(ctx, reception, 'StartupLogo', [-11.6, 2.0, -6.74], 0, 1.5, true);

  return reception;
}
