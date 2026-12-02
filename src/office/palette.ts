import {
  ADDRESS_REPEAT,
  BLEND_NORMAL,
  Color,
  FILTER_LINEAR,
  FILTER_LINEAR_MIPMAP_LINEAR,
  PIXELFORMAT_RGBA8,
  StandardMaterial,
  Texture,
  Vec2
} from 'playcanvas';
import type { GraphicsDevice } from 'playcanvas';
import { createRandom } from './random.ts';
import {
  codeScreenTexture,
  dashboardScreenTexture,
  gameScreenTexture,
  logoTextTexture,
  oakGrainTexture,
  quotePosterTexture,
  slidesScreenTexture,
  terminalScreenTexture,
  whiteboardTexture
} from './textures.ts';

type Rgb = readonly [number, number, number];

interface MaterialOptions {
  gloss?: number;
  metalness?: number;
  emissive?: Rgb;
  emissiveIntensity?: number;
  /** Drawn image that glows; black pixels emit nothing. */
  emissiveMap?: Texture;
  opacity?: number;
  map?: Texture;
  tiling?: readonly [number, number];
}

function color(rgb: Rgb): Color {
  return new Color(rgb[0], rgb[1], rgb[2]);
}

/** One shared StandardMaterial per look, so batching can merge every prop that uses it. */
function material(diffuse: Rgb, options: MaterialOptions = {}): StandardMaterial {
  const result = new StandardMaterial();
  result.diffuse = color(diffuse);
  result.useMetalness = true;
  result.metalness = options.metalness ?? 0;
  result.gloss = options.gloss ?? 0.35;

  if (options.emissive) {
    result.emissive = color(options.emissive);
    result.emissiveIntensity = options.emissiveIntensity ?? 1;
  }
  if (options.emissiveMap) {
    result.emissive = color(options.emissive ?? [1, 1, 1]);
    result.emissiveMap = options.emissiveMap;
    result.emissiveIntensity = options.emissiveIntensity ?? 1;
  }
  if (options.opacity !== undefined && options.opacity < 1) {
    result.opacity = options.opacity;
    result.blendType = BLEND_NORMAL;
    result.depthWrite = false;
  }
  if (options.map) {
    result.diffuseMap = options.map;
    if (options.tiling) {
      result.diffuseMapTiling = new Vec2(options.tiling[0], options.tiling[1]);
    }
  }

  result.update();
  return result;
}

/**
 * A small tileable mottled-concrete texture generated in code (no image files). Low-frequency value
 * noise gives the broad patches, and fine per-pixel noise gives the grain.
 */
function createConcreteTexture(device: GraphicsDevice): Texture {
  const size = 128;
  const grid = 8;
  const random = createRandom(20260111);
  const lattice = new Float32Array(grid * grid);
  for (let i = 0; i < lattice.length; i += 1) {
    lattice[i] = random();
  }

  const sample = (u: number, v: number): number => {
    const gx = u * grid;
    const gy = v * grid;
    const x0 = Math.floor(gx) % grid;
    const y0 = Math.floor(gy) % grid;
    const x1 = (x0 + 1) % grid;
    const y1 = (y0 + 1) % grid;
    const fx = gx - Math.floor(gx);
    const fy = gy - Math.floor(gy);
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const top = lattice[y0 * grid + x0]! * (1 - sx) + lattice[y0 * grid + x1]! * sx;
    const bottom = lattice[y1 * grid + x0]! * (1 - sx) + lattice[y1 * grid + x1]! * sx;
    return top * (1 - sy) + bottom * sy;
  };

  const texture = new Texture(device, {
    name: 'ConcreteFloor',
    width: size,
    height: size,
    format: PIXELFORMAT_RGBA8,
    mipmaps: true,
    minFilter: FILTER_LINEAR_MIPMAP_LINEAR,
    magFilter: FILTER_LINEAR,
    addressU: ADDRESS_REPEAT,
    addressV: ADDRESS_REPEAT
  });

  const pixels = texture.lock() as Uint8Array;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const broad = sample(x / size, y / size);
      const grain = random();
      const value = 0.8 + broad * 0.14 + (grain - 0.5) * 0.07;
      const byte = Math.max(0, Math.min(255, Math.round(value * 255)));
      const offset = (y * size + x) * 4;
      pixels[offset] = byte;
      pixels[offset + 1] = byte;
      pixels[offset + 2] = byte;
      pixels[offset + 3] = 255;
    }
  }
  texture.unlock();
  return texture;
}

/** The cohesive material palette: warm concrete, light oak, dark metal, green plants, subtle neon. */
export function createPalette(device: GraphicsDevice) {
  const concreteMap = createConcreteTexture(device);
  const oakMap = oakGrainTexture(device);
  const quotePoster = (name: string, lines: readonly string[], background: string, ink: string, accent: string): StandardMaterial =>
    material([1, 1, 1], { gloss: 0.2, map: quotePosterTexture(device, name, lines, background, ink, accent) });

  return {
    // Structure
    concrete: material([0.6, 0.55, 0.5], { gloss: 0.3, map: concreteMap, tiling: [14, 7] }),
    concreteLarge: material([0.6, 0.55, 0.5], { gloss: 0.3, map: concreteMap, tiling: [9, 3] }),
    outside: material([0.06, 0.075, 0.085], { gloss: 0.05 }),
    plaster: material([0.8, 0.76, 0.7], { gloss: 0.1 }),
    plasterDark: material([0.11, 0.115, 0.125], { gloss: 0.2 }),
    capMetal: material([0.06, 0.065, 0.07], { gloss: 0.5, metalness: 0.5 }),
    ceiling: material([0.12, 0.125, 0.135], { gloss: 0.1 }),
    glass: material([0.55, 0.72, 0.78], { gloss: 0.9, opacity: 0.16 }),
    glassDark: material([0.02, 0.025, 0.03], { gloss: 0.9, opacity: 0.6 }),
    windowGlass: material([0.6, 0.78, 0.85], { gloss: 0.9, opacity: 0.22 }),

    // Wood and metal
    oak: material([0.78, 0.54, 0.3], { gloss: 0.4, map: oakMap }),
    walnut: material([0.4, 0.25, 0.14], { gloss: 0.4 }),
    birch: material([0.88, 0.76, 0.58], { gloss: 0.35 }),
    metalDark: material([0.06, 0.065, 0.07], { gloss: 0.55, metalness: 0.6 }),
    metalSteel: material([0.62, 0.64, 0.66], { gloss: 0.6, metalness: 0.8 }),
    metalWhite: material([0.88, 0.89, 0.9], { gloss: 0.5, metalness: 0.2 }),

    // Plastics and fabrics
    plasticBlack: material([0.025, 0.027, 0.03], { gloss: 0.5 }),
    plasticWhite: material([0.88, 0.88, 0.86], { gloss: 0.5 }),
    plasticGrey: material([0.35, 0.36, 0.38], { gloss: 0.4 }),
    rubber: material([0.015, 0.015, 0.017], { gloss: 0.15 }),
    fabricGrey: material([0.33, 0.35, 0.37], { gloss: 0.08 }),
    fabricCharcoal: material([0.1, 0.105, 0.115], { gloss: 0.08 }),
    fabricYellow: material([0.95, 0.72, 0.1], { gloss: 0.1 }),
    chairMesh: material([0.04, 0.042, 0.047], { gloss: 0.1 }),
    felt: material([0.5, 0.52, 0.55], { gloss: 0.04 }),
    stone: material([0.09, 0.095, 0.105], { gloss: 0.6 }),
    labMat: material([0.07, 0.11, 0.09], { gloss: 0.1 }),
    brass: material([0.7, 0.55, 0.25], { gloss: 0.55, metalness: 0.8 }),
    yellowLacquer: material([0.97, 0.75, 0.1], { gloss: 0.55 }),
    tealFabric: material([0.1, 0.4, 0.45], { gloss: 0.08 }),
    rugGrey: material([0.2, 0.21, 0.22], { gloss: 0.02 }),

    // Plants and pots
    leafDark: material([0.08, 0.3, 0.12], { gloss: 0.3 }),
    leafMid: material([0.16, 0.45, 0.17], { gloss: 0.3 }),
    leafLight: material([0.34, 0.6, 0.22], { gloss: 0.3 }),
    soil: material([0.1, 0.07, 0.05], { gloss: 0.05 }),
    potWhite: material([0.9, 0.9, 0.88], { gloss: 0.5 }),
    potTerracotta: material([0.72, 0.36, 0.22], { gloss: 0.2 }),
    potBlack: material([0.05, 0.05, 0.055], { gloss: 0.4 }),

    // Tableware, paper, small objects
    ceramicWhite: material([0.92, 0.92, 0.9], { gloss: 0.7 }),
    ceramicRed: material([0.75, 0.12, 0.1], { gloss: 0.7 }),
    ceramicBlue: material([0.12, 0.32, 0.7], { gloss: 0.7 }),
    ceramicGreen: material([0.15, 0.55, 0.35], { gloss: 0.7 }),
    paper: material([0.92, 0.9, 0.82], { gloss: 0.1 }),
    cardboard: material([0.6, 0.45, 0.28], { gloss: 0.05 }),
    stickyYellow: material([0.98, 0.85, 0.2], { gloss: 0.1 }),
    stickyPink: material([0.95, 0.4, 0.6], { gloss: 0.1 }),
    stickyBlue: material([0.3, 0.65, 0.95], { gloss: 0.1 }),
    cubeRed: material([0.8, 0.08, 0.08], { gloss: 0.6 }),
    cubeBlue: material([0.08, 0.2, 0.8], { gloss: 0.6 }),
    cubeGreen: material([0.08, 0.6, 0.15], { gloss: 0.6 }),
    cubeOrange: material([0.95, 0.4, 0.05], { gloss: 0.6 }),
    cubeYellow: material([0.95, 0.85, 0.1], { gloss: 0.6 }),
    cubeWhite: material([0.9, 0.9, 0.9], { gloss: 0.6 }),
    skin: material([0.9, 0.7, 0.58], { gloss: 0.3 }),
    pink: material([0.95, 0.45, 0.65], { gloss: 0.4 }),
    waterBlue: material([0.35, 0.65, 0.9], { gloss: 0.8, opacity: 0.55 }),
    pcb: material([0.04, 0.3, 0.17], { gloss: 0.5 }),
    gold: material([0.85, 0.65, 0.2], { gloss: 0.7, metalness: 0.9 }),
    copper: material([0.72, 0.4, 0.22], { gloss: 0.6, metalness: 0.9 }),
    red: material([0.75, 0.08, 0.06], { gloss: 0.5 }),

    // Light-emitting
    // Screens show drawn content: code editor, terminal, dashboard, slides and a game.
    screenBlue: material([0.02, 0.025, 0.03], { emissiveMap: codeScreenTexture(device), emissiveIntensity: 1.25, gloss: 0.8 }),
    screenGreen: material([0.02, 0.03, 0.025], { emissiveMap: terminalScreenTexture(device), emissiveIntensity: 1.25, gloss: 0.8 }),
    screenWarm: material([0.02, 0.025, 0.035], { emissiveMap: dashboardScreenTexture(device), emissiveIntensity: 1.25, gloss: 0.8 }),
    screenSlides: material([0.02, 0.025, 0.035], { emissiveMap: slidesScreenTexture(device), emissiveIntensity: 1.2, gloss: 0.8 }),
    screenGame: material([0.02, 0.02, 0.03], { emissiveMap: gameScreenTexture(device), emissiveIntensity: 1.3, gloss: 0.8 }),
    screenDark: material([0.015, 0.017, 0.02], { gloss: 0.9 }),
    logoText: material([0.02, 0.02, 0.02], { emissiveMap: logoTextTexture(device), emissiveIntensity: 1.6 }),
    neonOrange: material([0.15, 0.06, 0.02], { emissive: [1, 0.5, 0.12], emissiveIntensity: 2.2 }),
    neonPurple: material([0.1, 0.03, 0.2], { emissive: [0.65, 0.3, 1], emissiveIntensity: 2.2 }),
    neonCyan: material([0.02, 0.1, 0.12], { emissive: [0.2, 0.9, 1], emissiveIntensity: 2.0 }),
    amberStrip: material([0.2, 0.12, 0.03], { emissive: [1, 0.62, 0.18], emissiveIntensity: 1.6 }),
    ledWarm: material([0.95, 0.85, 0.65], { emissive: [1, 0.82, 0.5], emissiveIntensity: 1.8 }),
    // Softer than ledWarm so large shades and globes stay a warm amber instead of clipping to white.
    lampGlow: material([0.8, 0.55, 0.3], { emissive: [1, 0.62, 0.32], emissiveIntensity: 0.9 }),
    rgbRed: material([0.2, 0.02, 0.02], { emissive: [1, 0.1, 0.1], emissiveIntensity: 2 }),
    rgbGreen: material([0.02, 0.2, 0.04], { emissive: [0.15, 1, 0.3], emissiveIntensity: 2 }),
    rgbBlue: material([0.02, 0.05, 0.2], { emissive: [0.2, 0.4, 1], emissiveIntensity: 2 }),
    exitGreen: material([0.02, 0.2, 0.06], { emissive: [0.1, 0.95, 0.35], emissiveIntensity: 1.8 }),
    emergencyRed: material([0.25, 0.03, 0.03], { emissive: [1, 0.12, 0.1], emissiveIntensity: 1.6 }),

    // Boards
    whiteboard: material([0.94, 0.95, 0.95], { gloss: 0.75 }),
    whiteboardSprint: material([1, 1, 1], { gloss: 0.7, map: whiteboardTexture(device, 'sprint') }),
    whiteboardKanban: material([1, 1, 1], { gloss: 0.7, map: whiteboardTexture(device, 'kanban') }),
    whiteboardMission: material([1, 1, 1], { gloss: 0.7, map: whiteboardTexture(device, 'mission') }),
    posterQuoteShip: quotePoster('PosterShip', ['SHIP', 'IT.'], '#f5e9d3', '#2b2118', '#e8742c'),
    posterQuoteCoffee: quotePoster('PosterCoffee', ['COFFEE', 'CODE', 'REPEAT'], '#1d2b4a', '#fdf3e0', '#ffb347'),
    posterQuoteDebug: quotePoster('PosterDebug', ['DEBUG', 'LIKE A', 'DETECTIVE'], '#0f3d3e', '#e8fff8', '#37d6b5'),
    posterQuoteHungry: quotePoster('PosterHungry', ['STAY', 'HUNGRY'], '#3b1d52', '#f6e8ff', '#ff6fb1'),
    posterQuoteDone: quotePoster('PosterDone', ['DONE IS', 'BETTER THAN', 'PERFECT'], '#f2f2ee', '#1c1c1c', '#2a7de1'),
    tvScreen: material([0.02, 0.022, 0.026], { gloss: 0.95 }),
    posterOrange: material([0.9, 0.42, 0.1], { gloss: 0.2 }),
    posterTeal: material([0.1, 0.5, 0.55], { gloss: 0.2 }),
    posterPurple: material([0.35, 0.2, 0.6], { gloss: 0.2 }),
    posterCream: material([0.9, 0.85, 0.7], { gloss: 0.2 })
  };
}

export type Palette = ReturnType<typeof createPalette>;
