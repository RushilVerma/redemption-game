import type { Entity } from 'playcanvas';
import { box, node } from '../kit.ts';
import type { BuildContext } from '../kit.ts';

const SHELF_DEPTH = 0.34;
const SHELF_HEIGHT = 2.0;

/**
 * Tall wooden bookshelf filled with books and board-game boxes. Faces +z at yaw 0, so `yaw` turns the
 * open front into the room. `length` runs along the shelf's local x axis.
 */
export function bookshelf(
  ctx: BuildContext,
  parent: Entity,
  name: string,
  x: number,
  z: number,
  length: number,
  yaw: number
): Entity {
  const { palette } = ctx;
  const shelf = node(parent, name, [x, 0, z], yaw);

  for (const side of [-1, 1]) {
    box(ctx, shelf, 'Side', palette.walnut, [side * (length / 2 - 0.015), SHELF_HEIGHT / 2, 0], [0.03, SHELF_HEIGHT, SHELF_DEPTH]);
  }
  box(ctx, shelf, 'Back', palette.walnut, [0, SHELF_HEIGHT / 2, -SHELF_DEPTH / 2 + 0.01], [length, SHELF_HEIGHT, 0.02]);

  const levels = [0.04, 0.45, 0.85, 1.25, 1.65, SHELF_HEIGHT - 0.015];
  for (const y of levels) {
    box(ctx, shelf, 'Shelf', palette.walnut, [0, y, 0], [length, 0.03, SHELF_DEPTH]);
  }

  const spines = [
    palette.cubeRed, palette.cubeBlue, palette.cubeGreen, palette.cubeOrange, palette.cubeYellow,
    palette.ceramicBlue, palette.posterTeal, palette.posterPurple, palette.posterCream, palette.plasticGrey
  ];
  const gameBoxes = [palette.cubeRed, palette.cubeBlue, palette.cubeOrange, palette.posterTeal];

  for (let level = 0; level < levels.length - 1; level += 1) {
    const base = levels[level]! + 0.015;
    const isGameShelf = level === 1 || level === 3;
    let cursor = -length / 2 + 0.05;
    const end = length / 2 - 0.05;

    if (isGameShelf) {
      // Board-game boxes lying in short stacks.
      let stack = 0;
      while (cursor + 0.3 < end) {
        const boxes = 2 + (stack % 2);
        for (let index = 0; index < boxes; index += 1) {
          box(ctx, shelf, 'BoardGame', gameBoxes[(stack + index) % gameBoxes.length]!, [cursor + 0.15, base + 0.035 + index * 0.07, 0.0], [0.3, 0.065, 0.24], { rot: [0, (ctx.random() - 0.5) * 6, 0] });
        }
        cursor += 0.34;
        stack += 1;
      }
      continue;
    }

    while (cursor < end - 0.05) {
      const width = 0.03 + ctx.random() * 0.03;
      const height = 0.2 + ctx.random() * 0.12;
      box(ctx, shelf, 'Book', spines[Math.floor(ctx.random() * spines.length)]!, [cursor + width / 2, base + height / 2, 0.01], [width, height, 0.22], { rot: [0, 0, (ctx.random() - 0.5) * 4] });
      cursor += width + 0.004;
    }
  }
  return shelf;
}
