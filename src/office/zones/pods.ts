import type { Entity } from 'playcanvas';
import { box, node } from '../kit.ts';
import type { BuildContext } from '../kit.ts';
import { POD_DESKS } from '../layout.ts';
import { deskLamp, headphones, mug } from '../props/desk-items.ts';
import { laptop, monitor } from '../props/electronics.ts';
import { armchair } from '../props/seating.ts';
import { DESK_HEIGHT, rectTable } from '../props/tables.ts';

/**
 * Two single-person focus pods: a compact desk against the back wall, a comfortable chair, a monitor,
 * a laptop, a desk lamp, headphones and felt sound-absorbing wall panels.
 */
export function buildFocusPods(ctx: BuildContext, parent: Entity): Entity {
  const { palette } = ctx;
  const pods = node(parent, 'FocusPods');

  POD_DESKS.forEach((desk, index) => {
    const pod = node(pods, `FocusPod_${index + 1}`);
    rectTable(ctx, pod, 'Desk', desk.x, desk.z, desk.width, desk.depth);
    // The chair faces the back wall (+z).
    armchair(ctx, pod, 'Chair', [desk.x, 0, 5.45], 180, palette.tealFabric);

    // Desk items face the chair (-z), so they are turned 180 degrees.
    monitor(ctx, pod, 'Monitor', [desk.x - 0.05, DESK_HEIGHT, desk.z + 0.12], { width: 0.54, yaw: 180, screen: index === 0 ? palette.screenBlue : palette.screenGreen });
    laptop(ctx, pod, 'Laptop', [desk.x + 0.38, DESK_HEIGHT, desk.z - 0.05], 180 + (index === 0 ? 14 : -14), palette.screenWarm);
    deskLamp(ctx, pod, 'DeskLamp', [desk.x - 0.5, DESK_HEIGHT, desk.z + 0.18], 180);
    headphones(ctx, pod, 'Headphones', [desk.x + 0.4, DESK_HEIGHT, desk.z - 0.22], 160, index === 0 ? palette.cubeRed : palette.cubeBlue);
    mug(ctx, pod, 'Mug', [desk.x - 0.25, DESK_HEIGHT, desk.z - 0.18], index === 0 ? palette.ceramicWhite : palette.ceramicGreen);

    // Felt panels on the back wall and on the side wall of the pod.
    const colours = [palette.tealFabric, palette.fabricYellow, palette.fabricCharcoal];
    for (let panel = 0; panel < 3; panel += 1) {
      box(ctx, pod, 'BackPanel', colours[(panel + index) % 3]!, [desk.x - 0.5 + panel * 0.5, 1.7, 6.72], [0.46, 0.7, 0.03]);
    }
    const sideX = index === 0 ? 1.12 : 4.68;
    for (let panel = 0; panel < 3; panel += 1) {
      box(ctx, pod, 'SidePanel', colours[(panel + index + 1) % 3]!, [sideX, 1.5, 4.4 + panel * 0.7], [0.03, 0.6, 0.6]);
    }
  });

  return pods;
}
