import type { Entity } from 'playcanvas';
import type { AvatarDefinition } from '../avatars.ts';
import { node } from './kit.ts';
import type { BuildContext } from './kit.ts';
import { monitor } from './props/electronics.ts';
import { mug, notebook } from './props/desk-items.ts';
import { officeChair } from './props/seating.ts';

/**
 * Builds the player's avatar from the office prop builders and scales it up. The parts are unbatched
 * because the avatar moves every frame. The returned node sits on the floor at the parent's origin.
 */
export function buildAvatar(ctx: BuildContext, parent: Entity, definition: AvatarDefinition): Entity {
  const { palette } = ctx;
  const root = node(parent, 'Avatar');
  root.setLocalScale(definition.scale, definition.scale, definition.scale);
  const model = node(root, `Avatar_${definition.id}`, [0, 0, 0], definition.frontYaw);

  switch (definition.id) {
    case 'mug':
      mug(ctx, model, 'Mug', [0, 0, 0], palette.ceramicRed);
      break;
    case 'notebook': {
      // Stand the notebook on its edge with the cover (and its pen) facing forward, -z.
      const upright = node(model, 'Upright', [0, 0.105, 0]);
      upright.setLocalEulerAngles(-90, 0, 0);
      notebook(ctx, upright, 'Notebook', [0, 0, 0], palette.cubeBlue);
      break;
    }
    case 'chair':
      // The same black office chair that sits at the workstations, with no headrest.
      officeChair(ctx, model, 'Chair', [0, 0, 0], 0);
      break;
    case 'monitor':
      monitor(ctx, model, 'Monitor', [0, 0, 0], { width: 0.5, screen: palette.screenBlue });
      break;
  }

  return root;
}
