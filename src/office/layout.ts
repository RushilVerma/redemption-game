/**
 * Pure layout data for the Bugs & Brews office. No engine or DOM imports, so it is unit-tested in Node.
 *
 * Coordinates are metres on the ground plane: +x is east, +z is south (the plan's north is -z), y is up.
 * The origin is the centre of the 28.0 m x 13.5 m footprint from "Bugs & Brews Minimal Office Layout.png".
 * Plan pixels were converted at about 49.6 px per metre; the drawing is not exactly to scale, so positions
 * are close approximations, not measurements.
 */
import { aabbFromCenter } from '../collision.ts';
import type { Aabb } from '../collision.ts';

export const WALL_HEIGHT = 3.4;
export const CEILING_HEIGHT = 3.4;

/** Walkable interior of the whole building (the plan's 28.0 x 13.5 m). */
export const BOUNDS: Aabb = { minX: -14, maxX: 14, minZ: -6.75, maxZ: 6.75 };

/** Bottom-left corner that is outside the building (the plan's notch). */
export const NOTCH: Aabb = { minX: -14.4, maxX: -8.7, minZ: 4.85, maxZ: 7.2 };

/** Interior outline, clockwise from the north-west corner. Used to draw the perimeter walls. */
export const OUTLINE: readonly { x: number; z: number }[] = [
  { x: -14, z: -6.75 },
  { x: 14, z: -6.75 },
  { x: 14, z: 6.75 },
  { x: -8.7, z: 6.75 },
  { x: -8.7, z: 4.85 },
  { x: -14, z: 4.85 }
];

/** Skylight/window strip along the north wall. */
export const WINDOW_BAND = { minX: -9.4, maxX: 7.8, sillHeight: 0.9, topHeight: 2.9 };

/** Front door opening in the west wall. */
export const ENTRY = { x: -14, minZ: 1.2, maxZ: 2.4, height: 2.2 };

export const SPAWN = { x: -12.6, z: 1.8, playerYaw: -Math.PI / 2, cameraYaw: -Math.PI / 2 };

export type ZoneId =
  | 'reception'
  | 'waiting'
  | 'workstations'
  | 'hardwareLab'
  | 'pantry'
  | 'lounge'
  | 'meeting1'
  | 'meeting2'
  | 'conference'
  | 'pods'
  | 'restrooms';

export interface Zone extends Aabb {
  id: ZoneId;
  label: string;
}

export const ZONES: readonly Zone[] = [
  { id: 'reception', label: 'Reception', minX: -13.9, maxX: -9.3, minZ: -2.2, maxZ: 2.7 },
  { id: 'waiting', label: 'Waiting alcove', minX: -14, maxX: -9.2, minZ: -6.75, maxZ: -2.2 },
  { id: 'workstations', label: 'Workstation area', minX: -8.2, maxX: 7, minZ: -5.2, maxZ: 2.5 },
  { id: 'hardwareLab', label: 'Hardware lab', minX: 5.15, maxX: 7.8, minZ: -6.75, maxZ: -5.0 },
  { id: 'pantry', label: 'Pantry / coffee bar', minX: 7.8, maxX: 14, minZ: -6.75, maxZ: -3.2 },
  { id: 'lounge', label: 'Lounge / chill zone', minX: 7.6, maxX: 14, minZ: -3.2, maxZ: 3 },
  { id: 'meeting1', label: 'Meeting room 1', minX: -8.5, maxX: -3.55, minZ: 3, maxZ: 6.75 },
  { id: 'meeting2', label: 'Meeting room 2', minX: -3.35, maxX: 0.28, minZ: 3, maxZ: 6.75 },
  { id: 'pods', label: 'Focus pods', minX: 1.1, maxX: 4.7, minZ: 3.73, maxZ: 6.75 },
  { id: 'conference', label: 'Conference room', minX: 5.4, maxX: 14, minZ: 3, maxZ: 6.75 },
  { id: 'restrooms', label: 'Restrooms', minX: -14, maxX: -10.1, minZ: 2.7, maxZ: 4.85 }
];

/** solid = light plaster, charcoal = dark plaster, glass = framed clear glass, tinted = dark translucent glass, acoustic = felt panel. */
export type WallKind = 'solid' | 'charcoal' | 'glass' | 'tinted' | 'acoustic';

export interface Wall extends Aabb {
  id: string;
  kind: WallKind;
  height: number;
}

function wall(id: string, kind: WallKind, minX: number, maxX: number, minZ: number, maxZ: number, height = WALL_HEIGHT): Wall {
  return { id, kind, minX, maxX, minZ, maxZ, height };
}

/** Interior walls and partitions. Each is drawn and also blocks the player. */
export const WALLS: readonly Wall[] = [
  wall('waiting-partition', 'tinted', -9.2, -9.0, -6.75, -3.2, 3.0),
  wall('restroom-block', 'charcoal', -14, -10.1, 2.7, 4.85),
  // Door gaps are 1.2 m wide: the player is 1.0 m across, so anything narrower would block them.
  wall('meeting1-glass-north', 'glass', -8.7, -4.75, 2.96, 3.08, 3.0),
  wall('meeting1-west-wall', 'solid', -8.7, -8.5, 3.0, 4.85),
  wall('meeting1-meeting2-wall', 'solid', -3.55, -3.35, 3.0, 6.75),
  wall('meeting2-glass-north-a', 'glass', -3.35, -1.2, 2.96, 3.08, 3.0),
  wall('meeting2-glass-north-b', 'glass', 0.0, 0.28, 2.96, 3.08, 3.0),
  wall('structural-block', 'solid', 0.28, 1.1, 3.0, 6.75),
  wall('pod-partition', 'acoustic', 2.85, 2.95, 3.73, 6.75, 2.4),
  wall('utility-wall', 'solid', 4.7, 5.4, 3.0, 6.75),
  wall('conference-glass-north-a', 'glass', 5.4, 6.0, 2.96, 3.08, 3.0),
  wall('conference-glass-north-b', 'glass', 7.2, 14, 2.96, 3.08, 3.0)
];

export interface Door {
  id: string;
  label: string;
  /** Hinge position on the ground plane. */
  hingeX: number;
  hingeZ: number;
  /** Door leaf width, and the direction the open leaf points. */
  width: number;
  openAlong: 'x+' | 'z+';
}

/** Doors are modelled open so the player can always pass. */
export const DOORS: readonly Door[] = [
  { id: 'door-entry', label: 'Entrance door', hingeX: -14, hingeZ: 2.4, width: 1.2, openAlong: 'x+' },
  { id: 'door-meeting1', label: 'Meeting room 1 door', hingeX: -3.58, hingeZ: 3.02, width: 1.2, openAlong: 'z+' },
  { id: 'door-meeting2', label: 'Meeting room 2 door', hingeX: -0.02, hingeZ: 3.02, width: 1.2, openAlong: 'z+' },
  { id: 'door-conference', label: 'Conference room door', hingeX: 7.18, hingeZ: 3.02, width: 1.2, openAlong: 'z+' }
];

// --- Major furniture placements (centres and sizes) shared by the visuals and the colliders. ---

export interface Placement {
  id: string;
  x: number;
  z: number;
  width: number;
  depth: number;
}

function placement(id: string, x: number, z: number, width: number, depth: number): Placement {
  return { id, x, z, width, depth };
}

export const TABLE_A = placement('WorkTable_A', -4.09, -1.43, 2.42, 6.13);
export const TABLE_B = placement('WorkTable_B', 3.31, -1.43, 2.42, 6.13);
export const COMMUNAL_TABLES: readonly Placement[] = [TABLE_A, TABLE_B];
export const CENTRE_PLANTER = placement('CentrePlanter', -0.3, -1.1, 0.85, 2.9);
export const PLANTER_WEST = placement('PlanterWest', -7.6, -3.7, 0.8, 0.8);
export const PLANTER_EAST = placement('PlanterEast', 6.6, -3.7, 0.8, 0.8);

export const RECEPTION_COUNTER = placement('ReceptionCounter', -10.95, -0.2, 2.3, 0.8);
export const RECEPTION_RISER = placement('ReceptionRiser', -10.4, -1.15, 1.2, 1.1);
export const RECEPTION_CHAIR = { x: -11.6, z: -1.05, yaw: Math.PI };
/** Where the resume document lies on the reception counter, and the camera that frames it. */
export const RESUME_DOCUMENT = { x: -11.45, y: 1.09, z: 0.0 };
export const RESUME_CAMERA = { x: -11.45, y: 1.85, z: 1.45 };

export const WAITING_BOOKSHELF = placement('WaitingBookshelf', -13.7, -4.4, 0.5, 2.8);

export const PANTRY_ISLAND = placement('PantryIsland', 11.45, -4.065, 4.2, 0.95);
export const PANTRY_UNITS = placement('PantryUnits', 11.0, -6.375, 5.6, 0.75);

export const SOFA = { ...placement('Sofa', 10.05, -1.5, 2.1, 0.95), yaw: Math.PI };
export const ARMCHAIR_WEST = { ...placement('ArmchairWest', 8.3, -0.5, 0.9, 0.9), yaw: -Math.PI / 2 };
export const ARMCHAIR_EAST = { ...placement('ArmchairEast', 11.35, 0.8, 0.9, 0.9), yaw: 0.98 };
export const COFFEE_TABLE = placement('CoffeeTable', 10.0, -0.1, 1.2, 1.2);
export const BEAN_BAG = placement('BeanBag', 8.55, 1.15, 1.0, 1.0);
export const CAFE_TABLE = placement('CafeTable', 12.0, 1.9, 0.9, 0.9);
export const TV_UNIT = placement('TvUnit', 13.7, -0.5, 0.5, 2.0);
export const LOUNGE_BOOKSHELF = placement('LoungeBookshelf', 13.75, 1.35, 0.4, 1.5);
export const LOUNGE_RUG = { minX: 7.8, maxX: 11.4, minZ: -1.7, maxZ: 1.8 };

/** Against the north wall so the corridor to the pantry and lounge stays open. */
export const HARDWARE_BENCH = placement('HardwareBench', 6.15, -6.35, 2.0, 0.8);
export const SERVER_RACK = placement('ServerRack', 7.475, -6.3, 0.65, 0.9);
export const PRINTER_STATION = placement('PrinterStation', -8.1, -1.2, 0.9, 0.5);

export const MEETING1_TABLE = placement('Meeting1Table', -5.9, 4.85, 2.3, 1.1);
export const MEETING2_TABLE = placement('Meeting2Table', -1.45, 4.85, 1.3, 1.3);
export const CONFERENCE_TABLE = placement('ConferenceTable', 9.7, 4.9, 3.6, 1.3);
export const POD_DESKS: readonly Placement[] = [
  placement('PodDesk_1', 1.975, 6.4, 1.2, 0.6),
  placement('PodDesk_2', 3.825, 6.4, 1.2, 0.6)
];

/** Large floor plants that block the player. */
export const FLOOR_PLANTS: readonly Placement[] = [
  placement('Plant_Window_1', -8.0, -6.2, 0.6, 0.6),
  placement('Plant_Window_2', -7.2, -6.2, 0.6, 0.6),
  placement('Plant_Window_3', -0.7, -6.2, 0.6, 0.6),
  placement('Plant_Window_4', 0.5, -6.2, 0.6, 0.6),
  placement('Plant_Window_5', 4.75, -6.4, 0.5, 0.5),
  placement('Plant_Entry', -13.3, 0.2, 0.6, 0.6),
  placement('Plant_Restroom', -9.5, 2.5, 0.6, 0.6),
  placement('Plant_Lounge_1', 7.95, -1.8, 0.6, 0.6),
  placement('Plant_Lounge_2', 13.55, -2.5, 0.6, 0.6),
  placement('Plant_Pantry', 13.6, -3.1, 0.6, 0.6),
  placement('Plant_Conference_SE', 13.55, 6.3, 0.5, 0.5),
  placement('Plant_Conference_NW', 5.72, 3.45, 0.4, 0.4),
  placement('Plant_Meeting1', -8.0, 6.25, 0.5, 0.5)
];

export interface Furniture extends Aabb {
  id: string;
}

function furniture(p: Placement): Furniture {
  return { id: p.id, ...aabbFromCenter(p.x, p.z, p.width, p.depth) };
}

/** Furniture and large props that block the player. Chairs are deliberately not blockers. */
export const FURNITURE: readonly Furniture[] = [
  ...COMMUNAL_TABLES,
  CENTRE_PLANTER,
  PLANTER_WEST,
  PLANTER_EAST,
  RECEPTION_COUNTER,
  RECEPTION_RISER,
  WAITING_BOOKSHELF,
  PANTRY_ISLAND,
  PANTRY_UNITS,
  SOFA,
  ARMCHAIR_WEST,
  ARMCHAIR_EAST,
  COFFEE_TABLE,
  BEAN_BAG,
  CAFE_TABLE,
  TV_UNIT,
  LOUNGE_BOOKSHELF,
  HARDWARE_BENCH,
  SERVER_RACK,
  PRINTER_STATION,
  MEETING1_TABLE,
  MEETING2_TABLE,
  CONFERENCE_TABLE,
  ...POD_DESKS,
  ...FLOOR_PLANTS
].map(furniture);

/** Everything that blocks the player. */
export const COLLIDERS: readonly Aabb[] = [NOTCH, ...WALLS, ...FURNITURE];

// --- Workstation seats: exactly 24 across the two communal tables. ---

export type SeatSide = 'west' | 'east' | 'north' | 'south';

export interface Seat {
  id: string;
  table: string;
  side: SeatSide;
  x: number;
  z: number;
  /** Chair yaw so it faces the table. Chair models face -z at yaw 0. */
  yaw: number;
}

const SEATS_PER_SIDE = 5;
const SEAT_PITCH = 1.15;
const CHAIR_OFFSET = 0.3;

function seatsFor(table: Placement): Seat[] {
  const seats: Seat[] = [];
  const halfWidth = table.width / 2;
  const halfLength = table.depth / 2;

  for (let index = 0; index < SEATS_PER_SIDE; index += 1) {
    const z = table.z + (index - (SEATS_PER_SIDE - 1) / 2) * SEAT_PITCH;
    seats.push({ id: `${table.id}_W${index + 1}`, table: table.id, side: 'west', x: table.x - halfWidth - CHAIR_OFFSET, z, yaw: -Math.PI / 2 });
    seats.push({ id: `${table.id}_E${index + 1}`, table: table.id, side: 'east', x: table.x + halfWidth + CHAIR_OFFSET, z, yaw: Math.PI / 2 });
  }

  seats.push({ id: `${table.id}_N`, table: table.id, side: 'north', x: table.x, z: table.z - halfLength - CHAIR_OFFSET, yaw: Math.PI });
  seats.push({ id: `${table.id}_S`, table: table.id, side: 'south', x: table.x, z: table.z + halfLength + CHAIR_OFFSET, yaw: 0 });
  return seats;
}

export const WORKSTATION_SEATS: readonly Seat[] = COMMUNAL_TABLES.flatMap(seatsFor);

/** Points inside every zone that the player must be able to stand on, used by the reachability test. */
export const REACHABILITY_PROBES: readonly { id: string; x: number; z: number }[] = [
  { id: 'reception-front', x: -11.45, z: 1.2 },
  { id: 'waiting-alcove', x: -11.8, z: -4.8 },
  { id: 'west-aisle', x: -6.7, z: -1.4 },
  { id: 'between-tables', x: -1.6, z: -3.5 },
  { id: 'between-tables-south', x: 0.7, z: 1.6 },
  { id: 'east-of-table-b', x: 5.4, z: -1.0 },
  { id: 'hardware-lab-front', x: 5.4, z: -4.3 },
  { id: 'pantry-front', x: 11.4, z: -2.9 },
  { id: 'lounge-south-of-table', x: 10.0, z: 1.3 },
  { id: 'lounge-tv-side', x: 12.7, z: -0.5 },
  { id: 'cafe-table', x: 12.6, z: 0.5 },
  { id: 'meeting1-inside', x: -5.9, z: 3.65 },
  { id: 'meeting2-inside', x: -1.45, z: 3.65 },
  { id: 'conference-inside', x: 9.7, z: 3.65 },
  { id: 'pod-1-front', x: 1.975, z: 4.3 },
  { id: 'pod-2-front', x: 3.825, z: 4.3 },
  { id: 'restroom-door-front', x: -12.0, z: 2.0 },
  { id: 'printer-station', x: -8.1, z: -0.2 }
];
