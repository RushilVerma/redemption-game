import { Color, Entity } from 'playcanvas';
import type { AppBase } from 'playcanvas';
import type { AvatarDefinition } from './avatars.ts';
import type { MovementWorld } from './movement.ts';
import { buildAvatar } from './office/avatar.ts';
import { RESUME_CAMERA, RESUME_DOCUMENT, SPAWN } from './office/layout.ts';
import { buildOffice } from './office/office.ts';
import type { OfficeBuild } from './office/office.ts';

export interface GameScene {
  camera: Entity;
  /** Root of the player's avatar, at floor level. Moving or turning it moves the avatar. */
  player: Entity;
  avatar: AvatarDefinition;
  /** Walkable bounds and blockers for the office. */
  world: MovementWorld;
  /** Where the player starts and which way the player and camera face. */
  spawn: { x: number; z: number; playerYaw: number; cameraYaw: number };
  resumeCameraPosition: { x: number; y: number; z: number };
  resumeFocus: { x: number; y: number; z: number };
  office: OfficeBuild;
}

export function createScene(app: AppBase, avatar: AvatarDefinition): GameScene {
  const office = buildOffice(app);

  const player = new Entity('Player');
  player.setLocalPosition(SPAWN.x, 0, SPAWN.z);
  player.setLocalEulerAngles(0, SPAWN.playerYaw * 180 / Math.PI, 0);
  app.root.addChild(player);
  buildAvatar(office.avatarContext, player, avatar);

  const camera = new Entity('Camera');
  camera.addComponent('camera', {
    clearColor: new Color(0.055, 0.078, 0.095),
    fov: 45
  });
  app.root.addChild(camera);

  return {
    camera,
    player,
    avatar,
    world: office.world,
    spawn: { ...SPAWN },
    resumeCameraPosition: { ...RESUME_CAMERA },
    resumeFocus: { x: RESUME_DOCUMENT.x, y: RESUME_DOCUMENT.y, z: RESUME_DOCUMENT.z },
    office
  };
}
