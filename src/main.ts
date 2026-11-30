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
  createGameState,
  returnToResume,
  startExploring,
  transitionProgress,
  updateGameState
} from './app/game-state.ts';
import {
  applyCameraInput,
  createCameraState,
  getCameraPosition,
  updateCameraFollow
} from './camera.ts';
import { InputController } from './input.ts';
import { stepMovement, turnTowardMovement } from './movement.ts';
import { resumeData } from './portfolio/portfolio-data.ts';
import { createScene } from './scene.ts';
import { createResumeView } from './ui/resume-view.ts';
import type { ResumeView } from './ui/resume-view.ts';

const backendLabel = document.querySelector<HTMLElement>('#backend');

const startGame = async (): Promise<void> => {
  const canvas = document.querySelector<HTMLCanvasElement>('#application-canvas');
  const fpsLabel = document.querySelector<HTMLElement>('#fps');
  const versionLabel = document.querySelector<HTMLElement>('#engine-version');
  const revisionLabel = document.querySelector<HTMLElement>('#engine-revision');
  const hud = document.querySelector<HTMLElement>('#hud');
  const openResumeButton = document.querySelector<HTMLButtonElement>('#open-resume');

  if (!canvas || !backendLabel || !fpsLabel || !versionLabel || !revisionLabel || !hud || !openResumeButton) {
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
  let gameState = createGameState();
  let resumeView: ResumeView;
  input.setGameplayEnabled(false);

  resumeView = createResumeView(resumeData);

  const openResume = (): void => {
    gameState = returnToResume();
    input.setGameplayEnabled(false);
    resumeView.setVisible(true);
    hud.hidden = true;
    openResumeButton.hidden = true;
  };
  openResumeButton.addEventListener('click', openResume);
  window.addEventListener('keydown', (event: KeyboardEvent) => {
    const target = event.target;
    const isInteractiveTarget = target instanceof HTMLAnchorElement
      || target instanceof HTMLButtonElement
      || target instanceof HTMLInputElement
      || target instanceof HTMLSelectElement
      || target instanceof HTMLTextAreaElement;

    if (event.code !== 'Space' || gameState.mode !== 'resume' || isInteractiveTarget) {
      return;
    }

    event.preventDefault();
    gameState = startExploring(gameState);
    resumeView.setVisible(false);
  });

  scene.camera.setLocalPosition(
    scene.resumeCameraPosition.x,
    scene.resumeCameraPosition.y,
    scene.resumeCameraPosition.z
  );
  scene.camera.lookAt(scene.resumeFocus.x, scene.resumeFocus.y, scene.resumeFocus.z);

  backendLabel.textContent = device.isWebGPU ? 'WebGPU' : device.isWebGL2 ? 'WebGL2' : 'Unknown';
  versionLabel.textContent = version;
  revisionLabel.textContent = revision;

  let fpsElapsed = 0;
  app.on('update', (deltaTime: number) => {
    const previousMode = gameState.mode;
    gameState = updateGameState(gameState, deltaTime);
    if (previousMode !== 'gameplay' && gameState.mode === 'gameplay') {
      input.setGameplayEnabled(true);
      hud.hidden = false;
      openResumeButton.hidden = false;
    }

    if (gameState.mode === 'resume') {
      scene.camera.setLocalPosition(
        scene.resumeCameraPosition.x,
        scene.resumeCameraPosition.y,
        scene.resumeCameraPosition.z
      );
      scene.camera.lookAt(scene.resumeFocus.x, scene.resumeFocus.y, scene.resumeFocus.z);
      return;
    }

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
    const progress = transitionProgress(gameState);
    const easedProgress = 1 - Math.pow(1 - progress, 3);
    const cameraX = scene.resumeCameraPosition.x + (cameraPosition.x - scene.resumeCameraPosition.x) * easedProgress;
    const cameraY = scene.resumeCameraPosition.y + (cameraPosition.y - scene.resumeCameraPosition.y) * easedProgress;
    const cameraZ = scene.resumeCameraPosition.z + (cameraPosition.z - scene.resumeCameraPosition.z) * easedProgress;
    const focusX = scene.resumeFocus.x + (cameraState.focus.x - scene.resumeFocus.x) * easedProgress;
    const focusY = scene.resumeFocus.y + (cameraState.focus.y - scene.resumeFocus.y) * easedProgress;
    const focusZ = scene.resumeFocus.z + (cameraState.focus.z - scene.resumeFocus.z) * easedProgress;
    scene.camera.setLocalPosition(cameraX, cameraY, cameraZ);
    scene.camera.lookAt(focusX, focusY, focusZ);

    fpsElapsed += deltaTime;
    if (fpsElapsed >= 1) {
      fpsLabel.textContent = Math.round(app.stats.frame.fps).toString();
      fpsElapsed = 0;
    }
  });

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
