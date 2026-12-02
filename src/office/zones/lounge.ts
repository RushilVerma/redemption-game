import type { Entity } from 'playcanvas';
import { box, markInteractive, node } from '../kit.ts';
import type { BuildContext } from '../kit.ts';
import {
  ARMCHAIR_EAST,
  ARMCHAIR_WEST,
  BEAN_BAG,
  CAFE_TABLE,
  COFFEE_TABLE,
  LOUNGE_BOOKSHELF,
  LOUNGE_RUG,
  SOFA,
  TV_UNIT
} from '../layout.ts';
import { poster, wallDisplay } from '../props/boards.ts';
import { rubiksCube } from '../props/desk-items.ts';
import { floorLamp, gameController, gamingConsole } from '../props/misc.ts';
import { armchair, beanBag, cafeChair, sofa } from '../props/seating.ts';
import { bookshelf } from '../props/shelving.ts';
import { coffeeTable, roundTable } from '../props/tables.ts';

const RAD_TO_DEG = 180 / Math.PI;

export function buildLounge(ctx: BuildContext, parent: Entity): Entity {
  const { palette } = ctx;
  const lounge = node(parent, 'Lounge');

  // Rug with a darker inner field.
  const rugWidth = LOUNGE_RUG.maxX - LOUNGE_RUG.minX;
  const rugDepth = LOUNGE_RUG.maxZ - LOUNGE_RUG.minZ;
  const rugX = (LOUNGE_RUG.minX + LOUNGE_RUG.maxX) / 2;
  const rugZ = (LOUNGE_RUG.minZ + LOUNGE_RUG.maxZ) / 2;
  box(ctx, lounge, 'Rug', palette.rugGrey, [rugX, 0.01, rugZ], [rugWidth, 0.02, rugDepth], { castShadows: false });
  box(ctx, lounge, 'RugInset', palette.fabricCharcoal, [rugX, 0.0215, rugZ], [rugWidth - 0.4, 0.002, rugDepth - 0.4], { castShadows: false });

  sofa(ctx, lounge, 'Sofa', [SOFA.x, 0, SOFA.z], SOFA.yaw * RAD_TO_DEG);
  armchair(ctx, lounge, 'Armchair_West', [ARMCHAIR_WEST.x, 0, ARMCHAIR_WEST.z], ARMCHAIR_WEST.yaw * RAD_TO_DEG);
  armchair(ctx, lounge, 'Armchair_East', [ARMCHAIR_EAST.x, 0, ARMCHAIR_EAST.z], ARMCHAIR_EAST.yaw * RAD_TO_DEG);
  coffeeTable(ctx, lounge, 'CoffeeTable', COFFEE_TABLE.x, COFFEE_TABLE.z, COFFEE_TABLE.width);
  beanBag(ctx, lounge, 'BeanBag', [BEAN_BAG.x, 0, BEAN_BAG.z]);

  // Things on the coffee table: two controllers, a stack of board games and a puzzle cube.
  gameController(ctx, lounge, 'Controller_A', [COFFEE_TABLE.x - 0.25, 0.42, COFFEE_TABLE.z - 0.2], 25, palette.plasticBlack);
  gameController(ctx, lounge, 'Controller_B', [COFFEE_TABLE.x + 0.2, 0.42, COFFEE_TABLE.z + 0.3], -150, palette.plasticWhite);
  box(ctx, lounge, 'BoardGame_A', palette.cubeRed, [COFFEE_TABLE.x + 0.18, 0.44, COFFEE_TABLE.z - 0.25], [0.28, 0.05, 0.2], { rot: [0, 18, 0] });
  box(ctx, lounge, 'BoardGame_B', palette.posterTeal, [COFFEE_TABLE.x + 0.17, 0.485, COFFEE_TABLE.z - 0.24], [0.24, 0.04, 0.18], { rot: [0, -6, 0] });
  rubiksCube(ctx, lounge, 'RubiksCube_Lounge', [COFFEE_TABLE.x - 0.3, 0.42, COFFEE_TABLE.z + 0.2], 30);

  // Small yellow cafe table with three chairs turned towards it.
  roundTable(ctx, lounge, 'CafeTable', CAFE_TABLE.x, CAFE_TABLE.z, CAFE_TABLE.width, 0.74, palette.yellowLacquer);
  const chairOffsets: readonly (readonly [number, number])[] = [
    [0, -0.7],
    [0.62, 0.38],
    [-0.62, 0.38]
  ];
  chairOffsets.forEach(([dx, dz], index) => {
    // A chair's forward is (-sin yaw, -cos yaw); point it at the table centre.
    const facing = Math.atan2(dx, dz) * RAD_TO_DEG;
    cafeChair(ctx, lounge, `CafeChair_${index + 1}`, [CAFE_TABLE.x + dx, 0, CAFE_TABLE.z + dz], facing);
  });

  // Television on the east wall, with a console cabinet. The console is the "Play mini-games" target.
  box(ctx, lounge, 'TvCabinet', palette.walnut, [TV_UNIT.x, 0.23, TV_UNIT.z], [TV_UNIT.width, 0.46, TV_UNIT.depth]);
  box(ctx, lounge, 'TvCabinetTop', palette.oak, [TV_UNIT.x, 0.475, TV_UNIT.z], [TV_UNIT.width + 0.02, 0.03, TV_UNIT.depth + 0.02]);
  wallDisplay(ctx, lounge, 'LoungeTv', [13.94, 1.45, TV_UNIT.z], -90, 1.5, palette.screenGame);
  const consoleUnit = gamingConsole(ctx, ctx.interactiveRoot, 'GamingConsole', [TV_UNIT.x, 0.49, TV_UNIT.z - 0.55], -90);
  markInteractive(ctx, consoleUnit, 'gaming-console', 'Gaming console');
  gameController(ctx, lounge, 'Controller_Console', [TV_UNIT.x - 0.02, 0.49, TV_UNIT.z + 0.4], -80, palette.plasticBlack);

  floorLamp(ctx, lounge, 'FloorLamp_A', 11.6, -2.2);
  floorLamp(ctx, lounge, 'FloorLamp_B', 7.85, 0.35);

  // Bookshelf of books and board games against the east wall.
  bookshelf(ctx, lounge, 'LoungeBookshelf', LOUNGE_BOOKSHELF.x + 0.1, LOUNGE_BOOKSHELF.z, LOUNGE_BOOKSHELF.depth, -90);

  // Posters.
  poster(ctx, lounge, 'Poster_Lounge_A', [13.97, 1.7, -2.05], -90, 0.6, 0.85, palette.posterOrange, palette.posterCream);
  poster(ctx, lounge, 'Poster_Lounge_B', [13.97, 1.65, 2.62], -90, 0.55, 0.78, palette.posterQuoteShip);

  return lounge;
}
