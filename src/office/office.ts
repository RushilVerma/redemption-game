import { Entity } from 'playcanvas';
import type { AppBase } from 'playcanvas';
import { BOUNDS, CEILING_HEIGHT, COLLIDERS } from './layout.ts';
import { buildEnvironment } from './environment.ts';
import { InteractableRegistry } from './interactables.ts';
import { node } from './kit.ts';
import type { BuildContext, BuildStats } from './kit.ts';
import { createPalette } from './palette.ts';
import { createRandom } from './random.ts';
import { buildCeilingDetails, buildOfficeLights } from './zones/ceiling.ts';
import { buildDecorations } from './zones/decorations.ts';
import { buildDetails } from './zones/details.ts';
import { buildHardwareLab } from './zones/hardware-lab.ts';
import { buildFocusPods } from './zones/pods.ts';
import { buildLounge } from './zones/lounge.ts';
import { buildConferenceRoom, buildMeetingRoom1, buildMeetingRoom2 } from './zones/meeting.ts';
import { buildPantry } from './zones/pantry.ts';
import { buildReception } from './zones/reception.ts';
import { buildWorkstationArea } from './zones/workstations.ts';
import type { MovementWorld } from '../movement.ts';

export interface OfficeBuild {
  /** Root of the whole office hierarchy. */
  root: Entity;
  /** Walkable bounds and blockers for player movement. */
  world: MovementWorld;
  /** Props tagged as future gameplay interactions. */
  interactables: InteractableRegistry<Entity>;
  stats: BuildStats;
  /** Build context for things that move (the player's avatar): shares the palette but never batches. */
  avatarContext: BuildContext;
  /**
   * Call every frame with the camera height. The ceiling dressing (ducts, beams, pendants) is hidden while
   * the camera is above it, where it would only block the view of the furniture below.
   */
  updateForCamera(cameraY: number): void;
}

/**
 * Builds the Bugs & Brews office from code (the few model-file props are loaded separately, see
 * models.ts). Static props are merged by the engine's batcher (one draw call per material per spatial
 * chunk); interactive props that must animate or change state stay as separate entities under
 * InteractiveObjects.
 *
 * Hierarchy: Office > Environment, Reception, WorkstationArea, HardwareLab, Pantry, Lounge,
 * MeetingRoom_01, MeetingRoom_02, ConferenceRoom, FocusPods, Restrooms, Decorations, InteractiveObjects,
 * plus WallAndFloorDetails, OfficeLights and CeilingDetails.
 */
export function buildOffice(app: AppBase): OfficeBuild {
  const batcher = app.batcher;
  const group = batcher?.addGroup('OfficeStaticProps', false, 16);

  const root = new Entity('Office');
  app.root.addChild(root);
  const interactiveRoot = node(root, 'InteractiveObjects');

  const ctx: BuildContext = {
    app,
    palette: createPalette(app.graphicsDevice),
    staticBatchId: group?.id ?? -1,
    interactables: new InteractableRegistry<Entity>(),
    interactiveRoot,
    stats: { parts: 0, batched: 0 },
    random: createRandom(20261202)
  };

  buildEnvironment(ctx, root);
  buildReception(ctx, root);
  buildWorkstationArea(ctx, root);
  buildHardwareLab(ctx, root);
  buildPantry(ctx, root);
  buildLounge(ctx, root);
  buildMeetingRoom1(ctx, root);
  buildMeetingRoom2(ctx, root);
  buildConferenceRoom(ctx, root);
  buildFocusPods(ctx, root);
  buildDecorations(ctx, root);
  buildDetails(ctx, root);
  buildOfficeLights(root);
  const ceiling = buildCeilingDetails(ctx, root);

  if (batcher && group) {
    batcher.generate([group.id]);
  }

  return {
    root,
    world: { bounds: BOUNDS, colliders: COLLIDERS },
    interactables: ctx.interactables,
    stats: ctx.stats,
    avatarContext: {
      ...ctx,
      staticBatchId: -1,
      stats: { parts: 0, batched: 0 },
      interactables: new InteractableRegistry<Entity>()
    },
    updateForCamera(cameraY: number): void {
      ceiling.enabled = cameraY < CEILING_HEIGHT - 0.1;
    }
  };
}
