import {
  AppBase,
  AppOptions,
  BatchManager,
  CameraComponentSystem,
  ContainerHandler,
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
import { resolveAvatar } from './avatars.ts';
import { InputController } from './input.ts';
import { INTERACTION_PROMPTS } from './office/interactables.ts';
import { loadOfficeModels } from './office/models.ts';
import { stepMovement, turnTowardMovement } from './movement.ts';
import { createScene } from './scene.ts';
import { createResumeView } from './ui/resume-view.ts';

const backendLabel = document.querySelector<HTMLElement>('#backend');

const startGame = async (): Promise<void> => {
  const canvas = document.querySelector<HTMLCanvasElement>('#application-canvas');
  const fpsLabel = document.querySelector<HTMLElement>('#fps');
  const versionLabel = document.querySelector<HTMLElement>('#engine-version');
  const revisionLabel = document.querySelector<HTMLElement>('#engine-revision');
  const hud = document.querySelector<HTMLElement>('#hud');
  const openResumeButton = document.querySelector<HTMLButtonElement>('#open-resume');
  // Optional: names the nearest tagged prop. The game still runs without it.
  const nearbyLabel = document.querySelector<HTMLElement>('#nearby');

  if (!canvas || !backendLabel || !fpsLabel || !versionLabel || !revisionLabel || !hud || !openResumeButton) {
    throw new Error('The game canvas or status display is missing.');
  }

  // The resume is the first page, so it is set up before the game and shows even if the 3D scene cannot start.
  const resumeView = createResumeView();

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
  // Lets the app load .glb props (see office/models.ts).
  options.resourceHandlers = [ContainerHandler];
  // Static office props are merged by the batcher to keep draw calls low.
  options.batchManager = BatchManager;

  const app = new AppBase(canvas);
  app.init(options);
  app.setCanvasFillMode(FILLMODE_FILL_WINDOW);
  app.setCanvasResolution(RESOLUTION_AUTO);
  window.addEventListener('resize', () => app.resizeCanvas());

  // The player is the black office chair unless the URL asks otherwise: `?avatar=mug|notebook|chair|monitor`. Not random.
  const avatar = resolveAvatar(new URLSearchParams(window.location.search).get('avatar'));
  const scene = createScene(app, avatar);
  // Model-file props arrive when they arrive; the office and resume do not wait for them.
  void loadOfficeModels(app, scene.office.root);
  const avatarLabel = document.querySelector<HTMLElement>('#avatar');
  if (avatarLabel) {
    avatarLabel.textContent = avatar.label;
  }
  const input = new InputController(canvas);
  const playerPosition = { x: scene.spawn.x, z: scene.spawn.z };
  let playerYaw = scene.spawn.playerYaw;
  let cameraState = createCameraState(playerPosition, scene.spawn.cameraYaw);
  let gameState = createGameState();
  input.setGameplayEnabled(false);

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
    // Space does not activate a link (only Enter does), so a focused resume link must not block the shortcut.
    const isInteractiveTarget = target instanceof HTMLButtonElement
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
  let shownNearbyId = '';
  app.on('update', (deltaTime: number) => {
    const previousMode = gameState.mode;
    gameState = updateGameState(gameState, deltaTime);
    if (previousMode !== 'gameplay' && gameState.mode === 'gameplay') {
      input.setGameplayEnabled(true);
      hud.hidden = false;
      openResumeButton.hidden = false;
    }

    if (gameState.mode === 'resume') {
      scene.office.updateForCamera(scene.resumeCameraPosition.y);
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
      deltaTime,
      scene.world
    );
    playerPosition.x = movement.position.x;
    playerPosition.z = movement.position.z;
    playerYaw = turnTowardMovement(playerYaw, movement.direction, deltaTime);
    scene.player.setLocalPosition(playerPosition.x, 0, playerPosition.z);
    scene.player.setLocalEulerAngles(0, playerYaw * 180 / Math.PI, 0);

    // Identify the nearest tagged prop and what it is planned to do. No interaction behaviour exists yet.
    const nearby = scene.office.interactables.nearest(playerPosition);
    const nearbyId = nearby?.id ?? '';
    if (nearbyLabel && nearbyId !== shownNearbyId) {
      shownNearbyId = nearbyId;
      nearbyLabel.hidden = !nearby;
      nearbyLabel.textContent = nearby ? `${nearby.label}: ${INTERACTION_PROMPTS[nearby.kind]} (planned)` : '';
    }

    cameraState = updateCameraFollow(cameraState, playerPosition, deltaTime);
    const cameraPosition = getCameraPosition(cameraState);
    const progress = transitionProgress(gameState);
    const easedProgress = 1 - Math.pow(1 - progress, 3);
    const cameraX = scene.resumeCameraPosition.x + (cameraPosition.x - scene.resumeCameraPosition.x) * easedProgress;
    const cameraY = scene.resumeCameraPosition.y + (cameraPosition.y - scene.resumeCameraPosition.y) * easedProgress;
    const cameraZ = scene.resumeCameraPosition.z + (cameraPosition.z - scene.resumeCameraPosition.z) * easedProgress;
    scene.office.updateForCamera(cameraY);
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

  if (import.meta.env.DEV) {
    // Development-only hook for scripted screenshots and draw-call checks. Vite removes this from production builds.
    interface DebugView {
      x: number;
      z: number;
      yaw?: number;
      camYaw?: number;
      pitch?: number;
      distance?: number;
    }
    (window as unknown as { __bnb: unknown }).__bnb = {
      mode: (): string => gameState.mode,
      view: (view: DebugView): void => {
        playerPosition.x = view.x;
        playerPosition.z = view.z;
        playerYaw = view.yaw ?? playerYaw;
        const fresh = createCameraState(playerPosition, view.camYaw ?? cameraState.yaw);
        const distance = view.distance ?? cameraState.targetDistance;
        cameraState = {
          ...fresh,
          pitch: view.pitch === undefined ? cameraState.pitch : view.pitch * Math.PI / 180,
          distance,
          targetDistance: distance
        };
        scene.player.setLocalPosition(playerPosition.x, 0, playerPosition.z);
        scene.player.setLocalEulerAngles(0, playerYaw * 180 / Math.PI, 0);
      },
      info: (): Record<string, number> => ({
        x: Math.round(playerPosition.x * 100) / 100,
        z: Math.round(playerPosition.z * 100) / 100,
        drawCalls: app.stats.drawCalls.total,
        fps: Math.round(app.stats.frame.fps),
        parts: scene.office.stats.parts,
        batchedParts: scene.office.stats.batched,
        interactables: scene.office.interactables.all().length
      })
    };
  }
};

void startGame().catch((error: unknown) => {
  console.error('Game startup failed:', error);
  const detail = error instanceof Error ? error.message : String(error);
  const message = `Game startup failed: ${detail}`;

  // The HUD stays hidden until gameplay starts, so the start screen is where a user can actually see the failure.
  const startupError = document.querySelector<HTMLElement>('#startup-error');
  const explorePrompt = document.querySelector<HTMLElement>('#explore-office');
  if (startupError) {
    startupError.textContent = message;
    startupError.hidden = false;
  }
  if (explorePrompt) {
    explorePrompt.hidden = true;
  }

  if (backendLabel) {
    backendLabel.textContent = message;
    backendLabel.setAttribute('role', 'alert');
  }
});
