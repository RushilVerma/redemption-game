import type { Entity } from 'playcanvas';
import { box, markInteractive, node } from '../kit.ts';
import type { BuildContext } from '../kit.ts';
import { CONFERENCE_TABLE, MEETING1_TABLE, MEETING2_TABLE } from '../layout.ts';
import type { Placement } from '../layout.ts';
import { presentationRemote, speakerphone, videoBar, wallClock, wallDisplay, whiteboard } from '../props/boards.ts';
import { mug, notebook, stickyNotes, waterBottle } from '../props/desk-items.ts';
import { laptop } from '../props/electronics.ts';
import { officeChair } from '../props/seating.ts';
import { DESK_HEIGHT, rectTable, roundTable } from '../props/tables.ts';

const CHAIR_GAP = 0.32;

/** Chairs along both long sides of a rectangular table, plus optional end chairs. */
function chairsAroundRect(
  ctx: BuildContext,
  parent: Entity,
  table: Placement,
  perSide: number,
  ends: boolean
): void {
  const spacing = (table.width - 0.4) / perSide;
  for (let index = 0; index < perSide; index += 1) {
    const x = table.x - (table.width - 0.4) / 2 + spacing * (index + 0.5);
    officeChair(ctx, parent, `Chair_N${index + 1}`, [x, 0, table.z - table.depth / 2 - CHAIR_GAP], 180 + (ctx.random() - 0.5) * 14);
    officeChair(ctx, parent, `Chair_S${index + 1}`, [x, 0, table.z + table.depth / 2 + CHAIR_GAP], (ctx.random() - 0.5) * 14);
  }
  if (ends) {
    officeChair(ctx, parent, 'Chair_W', [table.x - table.width / 2 - CHAIR_GAP, 0, table.z], -90);
    officeChair(ctx, parent, 'Chair_E', [table.x + table.width / 2 + CHAIR_GAP, 0, table.z], 90);
  }
}

/** Wall display plus whiteboard, both tagged as future interactions. */
function tagBoards(ctx: BuildContext, display: Entity, board: Entity, room: string): void {
  markInteractive(ctx, display, 'meeting-display', `${room} display`, 2.2);
  markInteractive(ctx, board, 'whiteboard', `${room} whiteboard`, 2.2);
}

export function buildMeetingRoom1(ctx: BuildContext, parent: Entity): Entity {
  const { palette } = ctx;
  const room = node(parent, 'MeetingRoom_01');
  rectTable(ctx, room, 'Table', MEETING1_TABLE.x, MEETING1_TABLE.z, MEETING1_TABLE.width, MEETING1_TABLE.depth);
  // Six seats: two on each long side and one at each end.
  chairsAroundRect(ctx, room, MEETING1_TABLE, 2, true);

  const display = wallDisplay(ctx, room, 'MeetingDisplay_01', [-6.0, 1.55, 6.72], 180, 1.3, palette.screenSlides);
  videoBar(ctx, room, 'VideoBar_01', [-6.0, 2.05, 6.7], 180);
  const board = whiteboard(ctx, room, 'Whiteboard_01', [-8.5, 1.5, 4.6], 90, 1.8, 1.05, palette.whiteboardSprint);
  tagBoards(ctx, display, board, 'Meeting room 1');

  // On the table: sticky notes, markers' notebook, a presentation remote, a mug and a bottle.
  const top = DESK_HEIGHT;
  stickyNotes(ctx, room, 'StickyNotes_M1', [MEETING1_TABLE.x - 0.4, top, MEETING1_TABLE.z - 0.15], palette.stickyYellow, 20);
  notebook(ctx, room, 'Notebook_M1', [MEETING1_TABLE.x + 0.5, top, MEETING1_TABLE.z + 0.2], palette.cubeBlue, -15);
  presentationRemote(ctx, room, 'Remote_M1', [MEETING1_TABLE.x, top, MEETING1_TABLE.z], 30);
  mug(ctx, room, 'Mug_M1', [MEETING1_TABLE.x - 0.7, top, MEETING1_TABLE.z + 0.25], palette.ceramicRed);
  waterBottle(ctx, room, 'Bottle_M1', [MEETING1_TABLE.x + 0.85, top, MEETING1_TABLE.z - 0.25], palette.metalSteel);
  return room;
}

export function buildMeetingRoom2(ctx: BuildContext, parent: Entity): Entity {
  const { palette } = ctx;
  const room = node(parent, 'MeetingRoom_02');
  roundTable(ctx, room, 'Table', MEETING2_TABLE.x, MEETING2_TABLE.z, 1.3);
  const radius = 0.95;
  [0, 90, 180, 270].forEach((angle, index) => {
    const radians = (angle * Math.PI) / 180;
    // Seats sit on the compass points and face the table centre.
    const x = MEETING2_TABLE.x + Math.sin(radians) * radius;
    const z = MEETING2_TABLE.z - Math.cos(radians) * radius;
    officeChair(ctx, room, `Chair_${index + 1}`, [x, 0, z], angle === 0 ? 180 : angle === 90 ? 90 : angle === 180 ? 0 : -90);
  });

  const display = wallDisplay(ctx, room, 'MeetingDisplay_02', [-1.45, 1.55, 6.72], 180, 1.1, palette.screenSlides);
  videoBar(ctx, room, 'VideoBar_02', [-1.45, 2.0, 6.7], 180);
  const board = whiteboard(ctx, room, 'Whiteboard_02', [-3.35, 1.5, 5.2], 90, 1.5, 1.0, palette.whiteboardKanban);
  tagBoards(ctx, display, board, 'Meeting room 2');

  stickyNotes(ctx, room, 'StickyNotes_M2', [MEETING2_TABLE.x + 0.2, DESK_HEIGHT, MEETING2_TABLE.z - 0.15], palette.stickyPink, -10);
  presentationRemote(ctx, room, 'Remote_M2', [MEETING2_TABLE.x - 0.15, DESK_HEIGHT, MEETING2_TABLE.z + 0.1], -40);
  notebook(ctx, room, 'Notebook_M2', [MEETING2_TABLE.x - 0.1, DESK_HEIGHT, MEETING2_TABLE.z - 0.35], palette.cubeGreen, 8);
  return room;
}

export function buildConferenceRoom(ctx: BuildContext, parent: Entity): Entity {
  const { palette } = ctx;
  const room = node(parent, 'ConferenceRoom');
  rectTable(ctx, room, 'Table', CONFERENCE_TABLE.x, CONFERENCE_TABLE.z, CONFERENCE_TABLE.width, CONFERENCE_TABLE.depth);
  // Eight seats: four on each long side.
  chairsAroundRect(ctx, room, CONFERENCE_TABLE, 4, false);

  // Large display with video-conferencing bar on the east wall, whiteboard and clock on the south wall.
  const display = wallDisplay(ctx, room, 'ConferenceDisplay', [13.96, 1.5, CONFERENCE_TABLE.z], -90, 2.2, palette.screenSlides);
  videoBar(ctx, room, 'ConferenceVideoBar', [13.9, 0.82, CONFERENCE_TABLE.z], -90);
  const board = whiteboard(ctx, room, 'Whiteboard_03', [8.0, 1.5, 6.72], 180, 2.4, 1.1, palette.whiteboardMission);
  tagBoards(ctx, display, board, 'Conference room');
  wallClock(ctx, room, 'WallClock_Conference', [11.8, 2.4, 6.72], 180, 0.38);

  // Presentation equipment and table items.
  const top = DESK_HEIGHT;
  speakerphone(ctx, room, 'Speakerphone', [CONFERENCE_TABLE.x, top, CONFERENCE_TABLE.z]);
  laptop(ctx, room, 'PresenterLaptop', [CONFERENCE_TABLE.x - 1.3, top, CONFERENCE_TABLE.z], 90, palette.screenBlue);
  box(ctx, room, 'HdmiHub', palette.metalDark, [CONFERENCE_TABLE.x - 0.6, top + 0.008, CONFERENCE_TABLE.z + 0.15], [0.12, 0.016, 0.07]);
  box(ctx, room, 'CableCubby', palette.metalDark, [CONFERENCE_TABLE.x + 0.5, top + 0.004, CONFERENCE_TABLE.z - 0.1], [0.12, 0.008, 0.12]);
  presentationRemote(ctx, room, 'Remote_Conf', [CONFERENCE_TABLE.x - 0.9, top, CONFERENCE_TABLE.z - 0.3], 70);
  [-1.2, -0.4, 0.4, 1.2].forEach((dx, index) => {
    notebook(ctx, room, `Notebook_C${index + 1}`, [CONFERENCE_TABLE.x + dx, top, CONFERENCE_TABLE.z + (index % 2 === 0 ? -0.4 : 0.4)], [palette.cubeRed, palette.tealFabric, palette.posterPurple, palette.cubeOrange][index]!, index * 20 - 30);
    mug(ctx, room, `Mug_C${index + 1}`, [CONFERENCE_TABLE.x + dx + 0.25, top, CONFERENCE_TABLE.z + (index % 2 === 0 ? -0.35 : 0.35)], [palette.ceramicWhite, palette.ceramicBlue, palette.ceramicGreen, palette.ceramicRed][index]!);
  });
  waterBottle(ctx, room, 'Bottle_Conf', [CONFERENCE_TABLE.x + 1.5, top, CONFERENCE_TABLE.z], palette.cubeBlue);
  return room;
}
