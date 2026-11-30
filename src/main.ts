import {
  AppBase,
  AppOptions,
  CameraComponentSystem,
  Color,
  Entity,
  FILLMODE_FILL_WINDOW,
  LightComponentSystem,
  RESOLUTION_AUTO,
  RenderComponentSystem,
  StandardMaterial,
  createGraphicsDevice,
  revision,
  version
} from 'playcanvas';
import './style.css';

const canvas = document.querySelector<HTMLCanvasElement>('#application-canvas');
const backendLabel = document.querySelector<HTMLElement>('#backend');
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

const camera = new Entity('Camera');
camera.addComponent('camera', {
  clearColor: new Color(0.055, 0.078, 0.095),
  fov: 45
});
camera.setLocalPosition(4, 3.2, 5.5);
camera.lookAt(0, 0.55, 0);
app.root.addChild(camera);

const light = new Entity('Directional Light');
light.addComponent('light', {
  type: 'directional',
  color: new Color(1, 0.93, 0.82),
  intensity: 1.6
});
light.setLocalEulerAngles(45, 30, 0);
app.root.addChild(light);

const groundMaterial = new StandardMaterial();
groundMaterial.diffuse = new Color(0.22, 0.29, 0.32);
groundMaterial.update();

const ground = new Entity('Ground');
ground.addComponent('render', {
  type: 'plane',
  material: groundMaterial
});
ground.setLocalScale(20, 1, 20);
app.root.addChild(ground);

const cubeMaterial = new StandardMaterial();
cubeMaterial.diffuse = new Color(0.12, 0.58, 0.9);
cubeMaterial.metalness = 0;
cubeMaterial.gloss = 0.55;
cubeMaterial.update();

const cube = new Entity('Rotating Cube');
cube.addComponent('render', {
  type: 'box',
  material: cubeMaterial
});
cube.setLocalPosition(0, 0.65, 0);
app.root.addChild(cube);

backendLabel.textContent = device.isWebGPU ? 'WebGPU' : device.isWebGL2 ? 'WebGL2' : 'Unknown';
versionLabel.textContent = version;
revisionLabel.textContent = revision;

let fpsElapsed = 0;
app.on('update', (deltaTime: number) => {
  cube.rotate(0, 40 * deltaTime, 0);
  fpsElapsed += deltaTime;
  if (fpsElapsed >= 1) {
    fpsLabel.textContent = Math.round(app.stats.frame.fps).toString();
    fpsElapsed = 0;
  }
});

app.start();
