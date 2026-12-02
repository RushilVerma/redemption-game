import type { Entity } from 'playcanvas';
import { box, markInteractive, node } from '../kit.ts';
import type { BuildContext } from '../kit.ts';
import {
  CENTRE_PLANTER,
  DOORS,
  FLOOR_PLANTS,
  PLANTER_EAST,
  PLANTER_WEST,
  PRINTER_STATION
} from '../layout.ts';
import { poster } from '../props/boards.ts';
import { doorLeaf, printerStation } from '../props/misc.ts';
import { pottedPlant, planterBox } from '../props/plants.ts';
import type { PotKind } from '../props/plants.ts';

/** How tall and what pot each named floor plant has. */
function plantStyle(id: string): { height: number; pot: PotKind } {
  if (id.startsWith('Plant_Window')) {
    return { height: 1.5, pot: 'white' };
  }
  if (id === 'Plant_Entry') {
    return { height: 1.6, pot: 'black' };
  }
  if (id.startsWith('Plant_Lounge') || id === 'Plant_Pantry') {
    return { height: 1.3, pot: 'terracotta' };
  }
  return { height: 1.1, pot: 'white' };
}

/** Plants, planters, posters, doors and the printer: the loose items that dress the whole office. */
export function buildDecorations(ctx: BuildContext, parent: Entity): Entity {
  const { palette } = ctx;
  const decorations = node(parent, 'Decorations');

  const plants = node(decorations, 'Plants');
  for (const placement of FLOOR_PLANTS) {
    const style = plantStyle(placement.id);
    pottedPlant(ctx, plants, placement.id, placement.x, placement.z, style.height, style.pot);
  }
  planterBox(ctx, plants, CENTRE_PLANTER, { glow: true, foliage: 16, height: 0.45 });
  planterBox(ctx, plants, PLANTER_WEST, { glow: true, foliage: 5, height: 0.5 });
  planterBox(ctx, plants, PLANTER_EAST, { glow: true, foliage: 5, height: 0.5 });

  // Wall posters in the corridor and by the workstation zone.
  const posters = node(decorations, 'Posters');
  // Every poster is on a real wall: the west wall, the restroom block's east face, the meeting-room
  // south wall and the lounge/pantry east wall.
  poster(ctx, posters, 'Poster_Quote_Ship', [-13.97, 1.7, -1.3], 90, 0.6, 0.85, palette.posterQuoteShip);
  poster(ctx, posters, 'Poster_Quote_Debug', [-10.07, 1.6, 3.55], 90, 0.55, 0.78, palette.posterQuoteDebug);
  poster(ctx, posters, 'Poster_Quote_Coffee', [-4.2, 1.6, 6.72], 180, 0.55, 0.78, palette.posterQuoteCoffee);
  poster(ctx, posters, 'Poster_Quote_Done', [-0.45, 1.6, 6.72], 180, 0.5, 0.7, palette.posterQuoteDone);
  poster(ctx, posters, 'Poster_Quote_Hungry', [13.97, 1.6, -4.6], -90, 0.55, 0.78, palette.posterQuoteHungry);

  // Printer station beside the workstation zone.
  const printer = printerStation(ctx, decorations, ctx.interactiveRoot, 'Printer', PRINTER_STATION.x, PRINTER_STATION.z);
  markInteractive(ctx, printer, 'printer', 'Printer');

  // Doors, left open. Meeting and conference doors are glass; the entrance is solid wood.
  for (const door of DOORS) {
    const leaf = doorLeaf(ctx, ctx.interactiveRoot, door, door.id === 'door-entry');
    markInteractive(ctx, leaf, 'door', door.label, 1.8);
  }

  // Restroom doors with simple signage on the north face of the block.
  const restrooms = node(parent, 'Restrooms');
  [[-12.75, 'male'], [-11.15, 'female']].forEach(([x, kind]) => {
    box(ctx, restrooms, `RestroomDoor_${kind}`, palette.walnut, [x as number, 1.05, 2.67], [0.85, 2.1, 0.05]);
    box(ctx, restrooms, `RestroomHandle_${kind}`, palette.metalSteel, [(x as number) + 0.3, 1.0, 2.64], [0.02, 0.14, 0.03]);
    box(ctx, restrooms, `RestroomSign_${kind}`, palette.exitGreen, [x as number, 1.75, 2.64], [0.16, 0.22, 0.01], { castShadows: false });
  });

  return decorations;
}
