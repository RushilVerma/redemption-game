import {
  AppBase,
  AppOptions,
  CameraComponentSystem,
  FILLMODE_FILL_WINDOW,
  LightComponentSystem,
  RESOLUTION_AUTO,
  RenderComponentSystem,
  createGraphicsDevice,
  revision,
  version
} from 'playcanvas';
import './style.css';
import {
  applyCameraInput,
  createCameraState,
  getCameraPosition,
  updateCameraFollow
} from './camera.ts';
import { InputController } from './input.ts';
import { stepMovement, turnTowardMovement } from './movement.ts';
import { createScene } from './scene.ts';

const backendLabel = document.querySelector<HTMLElement>('#backend');

const startGame = async (): Promise<void> => {
  const canvas = document.querySelector<HTMLCanvasElement>('#application-canvas');
  const fpsLabel = document.querySelector<HTMLElement>('#fps');
  const versionLabel = document.querySelector<HTMLElement>('#engine-version');
  const revisionLabel = document.querySelector<HTMLElement>('#engine-revision');

  if (!canvas || !backendLabel || !fpsLabel || !versionLabel || !revisionLabel) {
    throw new Error('The game canvas or status display is missing.');
  }

  const forceWebGl2 = new URLSearchParams(window.location.search).get('renderer') === 'webgl2';
  const device = await createGraphicsDevice(canvas, {
    deviceTypes: forceWebGl2 ? ['webgl2'] : ['webgpu']
  });
  device.maxPixelRatio = Math.min(window.devicePixelRatio, 2);

  const options = new AppOptions();
  options.graphicsDevice = device;
  options.componentSystems = [
    RenderComponentSystem,
    CameraComponentSystem,
    LightComponentSystem
  ];

  const app = new AppBase(canvas);
  app.init(options);
  app.setCanvasFillMode(FILLMODE_FILL_WINDOW);
  app.setCanvasResolution(RESOLUTION_AUTO);
  window.addEventListener('resize', () => app.resizeCanvas());

  const scene = createScene(app);
  const input = new InputController(canvas);
  const playerPosition = { x: 0, z: 0 };
  let playerYaw = 0;
  let cameraState = createCameraState(playerPosition);

  const initialCameraPosition = getCameraPosition(cameraState);
  scene.camera.setLocalPosition(
    initialCameraPosition.x,
    initialCameraPosition.y,
    initialCameraPosition.z
  );
  scene.camera.lookAt(cameraState.focus.x, cameraState.focus.y, cameraState.focus.z);

  backendLabel.textContent = device.isWebGPU ? 'WebGPU' : device.isWebGL2 ? 'WebGL2' : 'Unknown';
  versionLabel.textContent = version;
  revisionLabel.textContent = revision;

  let fpsElapsed = 0;
  app.on('update', (deltaTime: number) => {
    cameraState = applyCameraInput(cameraState, input.consumeCameraInput());

    const movement = stepMovement(
      playerPosition,
      input.getMovementInput(),
      cameraState.yaw,
      deltaTime
    );
    playerPosition.x = movement.position.x;
    playerPosition.z = movement.position.z;
    playerYaw = turnTowardMovement(playerYaw, movement.direction, deltaTime);
    scene.player.setLocalPosition(playerPosition.x, 1, playerPosition.z);
    scene.player.setLocalEulerAngles(0, playerYaw * 180 / Math.PI, 0);

    cameraState = updateCameraFollow(cameraState, playerPosition, deltaTime);
    const cameraPosition = getCameraPosition(cameraState);
    scene.camera.setLocalPosition(cameraPosition.x, cameraPosition.y, cameraPosition.z);
    scene.camera.lookAt(cameraState.focus.x, cameraState.focus.y, cameraState.focus.z);

    fpsElapsed += deltaTime;
    if (fpsElapsed >= 1) {
      fpsLabel.textContent = Math.round(app.stats.frame.fps).toString();
      fpsElapsed = 0;
    }
  });

  window.addEventListener('beforeunload', () => input.destroy(), { once: true });
  app.start();
};

void startGame().catch((error: unknown) => {
  console.error('Game startup failed:', error);
  if (backendLabel) {
    const detail = error instanceof Error ? error.message : String(error);
    backendLabel.textContent = `Game startup failed: ${detail}`;
    backendLabel.setAttribute('role', 'alert');
  }
});
