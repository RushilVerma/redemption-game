import type { Entity } from 'playcanvas';
import { box, markInteractive, node } from '../kit.ts';
import type { BuildContext } from '../kit.ts';
import { PANTRY_ISLAND } from '../layout.ts';
import { neonCup, neonGamepad } from '../props/boards.ts';
import {
  cabinetRun,
  coffeeGrinder,
  coffeeMaker,
  cupStack,
  espressoMachine,
  microwave,
  mugTray,
  refrigerator,
  snackJars,
  sugarContainers,
  trashBin,
  wallCabinets,
  waterDispenser
} from '../props/kitchen.ts';
import { counterBlock } from '../props/tables.ts';

const ISLAND_TOP = 0.92;
const WORKTOP = 0.9;

export function buildPantry(ctx: BuildContext, parent: Entity): Entity {
  const { palette } = ctx;
  const pantry = node(parent, 'Pantry');

  // Appliances along the north wall. The fridge and the espresso machine keep unbatched parts
  // because they are planned interactions, so they live under InteractiveObjects.
  const fridge = refrigerator(ctx, ctx.interactiveRoot, 'Refrigerator', [8.55, 0, -6.4]);
  markInteractive(ctx, fridge, 'refrigerator', 'Refrigerator');
  waterDispenser(ctx, pantry, 'WaterDispenser', [9.2, 0, -6.5]);

  cabinetRun(ctx, pantry, 'BaseCabinets', 11.65, -6.4, 4.3, 0.7);
  wallCabinets(ctx, pantry, 'WallCabinets', 11.65, -6.58, 4.3);
  cupStack(ctx, pantry, 'CupStack_Wall', [9.75, WORKTOP, -6.4]);
  microwave(ctx, pantry, 'Microwave', [10.35, WORKTOP, -6.4]);
  sugarContainers(ctx, pantry, 'SugarContainers', [10.95, WORKTOP, -6.45]);
  coffeeMaker(ctx, pantry, 'CoffeeMaker', [11.75, WORKTOP, -6.4]);
  mugTray(ctx, pantry, 'MugTray_Wall', [12.55, WORKTOP, -6.4]);
  snackJars(ctx, pantry, 'SnackJars_Wall', [13.05, WORKTOP, -6.45]);

  // The coffee bar island, with the machines on top.
  counterBlock(ctx, pantry, 'CoffeeBar', PANTRY_ISLAND, ISLAND_TOP, palette.birch, palette.stone);
  box(
    ctx,
    pantry,
    'CoffeeBarGlow',
    palette.amberStrip,
    [PANTRY_ISLAND.x, 0.1, PANTRY_ISLAND.z + PANTRY_ISLAND.depth / 2 + 0.006],
    [PANTRY_ISLAND.width - 0.2, 0.03, 0.012],
    { castShadows: false }
  );

  const espresso = espressoMachine(ctx, ctx.interactiveRoot, 'EspressoMachine', [11.3, ISLAND_TOP, PANTRY_ISLAND.z]);
  markInteractive(ctx, espresso, 'coffee-machine', 'Espresso machine');
  coffeeGrinder(ctx, pantry, 'CoffeeGrinder', [10.55, ISLAND_TOP, PANTRY_ISLAND.z]);
  snackJars(ctx, pantry, 'SnackJars_Bar', [9.75, ISLAND_TOP, PANTRY_ISLAND.z + 0.1]);
  cupStack(ctx, pantry, 'CupStack_Bar', [12.0, ISLAND_TOP, PANTRY_ISLAND.z + 0.12]);
  mugTray(ctx, pantry, 'MugTray_Bar', [12.7, ISLAND_TOP, PANTRY_ISLAND.z + 0.05]);
  sugarContainers(ctx, pantry, 'SugarContainers_Bar', [13.05, ISLAND_TOP, PANTRY_ISLAND.z - 0.1]);

  trashBin(ctx, pantry, 'TrashBin_Pantry', [13.55, 0, -5.6]);

  // Neon feature signs on the dark north wall.
  neonGamepad(ctx, pantry, 'NeonSign_Gamepad', [9.4, 2.5, -6.74], 0, 1.0);
  neonCup(ctx, pantry, 'NeonSign_Coffee', [11.3, 2.5, -6.74], 0, 0.9);

  return pantry;
}
