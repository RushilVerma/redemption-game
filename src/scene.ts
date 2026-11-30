import {
  Color,
  Entity,
  StandardMaterial
} from 'playcanvas';
import type { AppBase } from 'playcanvas';

function createMaterial(color: Color, gloss = 0.35): StandardMaterial {
  const material = new StandardMaterial();
  material.diffuse = color;
  material.gloss = gloss;
  material.update();
  return material;
}

function addPrimitive(
  parent: Entity,
  name: string,
  type: 'box' | 'capsule' | 'plane',
  material: StandardMaterial
): Entity {
  const entity = new Entity(name);
  entity.addComponent('render', { type, material });
  parent.addChild(entity);
  return entity;
}

function addBox(
  parent: Entity,
  name: string,
  material: StandardMaterial,
  position: [number, number, number],
  scale: [number, number, number]
): Entity {
  const entity = addPrimitive(parent, name, 'box', material);
  entity.setLocalPosition(position[0], position[1], position[2]);
  entity.setLocalScale(scale[0], scale[1], scale[2]);
  return entity;
}

export interface GameScene {
  camera: Entity;
  player: Entity;
}

export function createScene(app: AppBase): GameScene {
  app.scene.ambientLight = new Color(0.24, 0.27, 0.3);

  const outerGroundMaterial = createMaterial(new Color(0.075, 0.095, 0.11));
  const arenaMaterial = createMaterial(new Color(0.2, 0.27, 0.3));
  const gridMaterial = createMaterial(new Color(0.3, 0.37, 0.39));
  const curbMaterial = createMaterial(new Color(0.4, 0.46, 0.47));
  const pillarMaterial = createMaterial(new Color(0.29, 0.35, 0.38));
  const playerMaterial = createMaterial(new Color(0.12, 0.58, 0.9), 0.5);
  const visorMaterial = createMaterial(new Color(0.08, 0.12, 0.15), 0.7);

  const outerGround = addPrimitive(app.root, 'Outer Ground', 'plane', outerGroundMaterial);
  outerGround.setLocalPosition(0, -0.035, 0);
  outerGround.setLocalScale(80, 1, 80);

  const arena = addPrimitive(app.root, 'Arena Floor', 'plane', arenaMaterial);
  arena.setLocalScale(30, 1, 30);

  for (let coordinate = -10; coordinate <= 10; coordinate += 5) {
    addBox(
      app.root,
      `Grid X ${coordinate}`,
      gridMaterial,
      [coordinate, 0.012, 0],
      [0.025, 0.012, 30]
    );
    addBox(
      app.root,
      `Grid Z ${coordinate}`,
      gridMaterial,
      [0, 0.012, coordinate],
      [30, 0.012, 0.025]
    );
  }

  addBox(app.root, 'Curb East', curbMaterial, [15.12, 0.09, 0], [0.24, 0.18, 30.24]);
  addBox(app.root, 'Curb West', curbMaterial, [-15.12, 0.09, 0], [0.24, 0.18, 30.24]);
  addBox(app.root, 'Curb North', curbMaterial, [0, 0.09, -15.12], [30, 0.18, 0.24]);
  addBox(app.root, 'Curb South', curbMaterial, [0, 0.09, 15.12], [30, 0.18, 0.24]);

  addBox(app.root, 'Pillar East', pillarMaterial, [18, 1.5, 0], [1.2, 3, 1.2]);
  addBox(app.root, 'Pillar West', pillarMaterial, [-18, 1.5, 0], [1.2, 3, 1.2]);
  addBox(app.root, 'Pillar North', pillarMaterial, [0, 1.5, -18], [1.2, 3, 1.2]);
  addBox(app.root, 'Pillar South', pillarMaterial, [0, 1.5, 18], [1.2, 3, 1.2]);

  const light = new Entity('Directional Light');
  light.addComponent('light', {
    type: 'directional',
    color: new Color(1, 0.93, 0.82),
    intensity: 1.35
  });
  light.setLocalEulerAngles(45, 30, 0);
  app.root.addChild(light);

  const player = addPrimitive(app.root, 'Player', 'capsule', playerMaterial);
  player.setLocalPosition(0, 1, 0);

  const visor = addPrimitive(player, 'Visor', 'box', visorMaterial);
  visor.setLocalPosition(0, 0.35, -0.45);
  visor.setLocalScale(0.3, 0.14, 0.12);

  const camera = new Entity('Camera');
  camera.addComponent('camera', {
    clearColor: new Color(0.055, 0.078, 0.095),
    fov: 45
  });
  app.root.addChild(camera);

  return { camera, player };
}
