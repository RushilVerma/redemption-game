import { Asset } from 'playcanvas';
import type { AppBase, Entity } from 'playcanvas';
import { RECEPTION_COUNTER } from './layout.ts';
import { RECEPTION_TOP } from './zones/reception.ts';

/**
 * Props that come from model files, not from primitives. They load after the office is built, so the
 * resume page and the rest of the scene never wait on them, and they are not batched or collidable.
 * The files are made with Sculta (see `sculta-assets/`) and live in `public/models/`.
 */

export interface ModelPlacement {
  /** Served path of the .glb, relative to the site root. */
  file: string;
  /** Metres. y is the underside of the model. */
  position: readonly [number, number, number];
  /** Degrees about the vertical axis. At 0 the model's front faces +z (south, toward visitors). */
  yaw: number;
}

/** Desk nameplate on the visitor side of the reception counter, between the resume and the register. */
export const NAMEPLATE: ModelPlacement = {
  file: 'models/nameplate.glb',
  // The model's origin is the centre of its base, which is 14 mm thick.
  position: [-10.95, RECEPTION_TOP + 0.007, RECEPTION_COUNTER.z + RECEPTION_COUNTER.depth / 2 - 0.09],
  yaw: 0
};

export const OFFICE_MODELS: readonly ModelPlacement[] = [NAMEPLATE];

function loadModel(app: AppBase, parent: Entity, model: ModelPlacement): Promise<Entity> {
  return new Promise((resolve, reject) => {
    const asset = new Asset(model.file, 'container', { url: model.file });
    asset.once('load', () => {
      const resource = asset.resource as { instantiateRenderEntity(options?: object): Entity } | null;
      if (!resource) {
        reject(new Error(`${model.file} loaded without a model.`));
        return;
      }
      const entity = resource.instantiateRenderEntity({ castShadows: true, receiveShadows: true });
      entity.setLocalPosition(model.position[0], model.position[1], model.position[2]);
      entity.setLocalEulerAngles(0, model.yaw, 0);
      parent.addChild(entity);
      resolve(entity);
    });
    asset.once('error', (message: string) => reject(new Error(`Could not load ${model.file}: ${message}`)));
    app.assets.add(asset);
    app.assets.load(asset);
  });
}

/**
 * Loads every model and adds it under `parent`. A model that fails to load is reported and skipped, so the
 * office still works without it.
 */
export async function loadOfficeModels(app: AppBase, parent: Entity): Promise<void> {
  await Promise.all(OFFICE_MODELS.map(async (model) => {
    try {
      await loadModel(app, parent, model);
    } catch (error) {
      console.warn(error);
    }
  }));
}
