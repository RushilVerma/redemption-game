import { Color, Entity } from 'playcanvas';
import { box, node } from '../kit.ts';
import type { BuildContext } from '../kit.ts';
import { CEILING_HEIGHT, COMMUNAL_TABLES, CONFERENCE_TABLE, MEETING1_TABLE, MEETING2_TABLE, POD_DESKS } from '../layout.ts';
import { cableTray, ceilingAc, duct, pendantGlobe, pendantTube, trackLights } from '../props/fixtures.ts';

/**
 * Industrial ceiling dressing: exposed ducts, steel beams, cable trays, pendant lights, track lights
 * and air-conditioning cassettes. Everything here is left unbatched in one group so the whole group can be
 * switched off while the camera is above the ceiling, where it would only block the view of the furniture.
 */
export function buildCeilingDetails(ctx: BuildContext, parent: Entity): Entity {
  const { palette } = ctx;
  const root = node(parent, 'CeilingDetails');
  const c: BuildContext = { ...ctx, staticBatchId: -1 };
  const top = CEILING_HEIGHT;

  duct(c, root, 'Duct_Main', [0, top - 0.4, -2.95], 90, 26.5, 0.5);
  duct(c, root, 'Duct_Branch', [0, top - 0.32, 1.35], 90, 24, 0.32);
  cableTray(c, root, 'CableTray_North', [0, top - 0.18, -5.7], 90, 26);
  cableTray(c, root, 'CableTray_South', [0, top - 0.2, 2.1], 90, 24);

  // Steel beams running north-south.
  for (let index = 0; index < 8; index += 1) {
    const x = -12.25 + index * 3.5;
    box(c, root, `Beam_${index + 1}`, palette.metalDark, [x, top - 0.16, 0], [0.18, 0.32, 13.3], { castShadows: false });
    box(c, root, `BeamFlange_${index + 1}`, palette.metalDark, [x, top - 0.33, 0], [0.34, 0.03, 13.3], { castShadows: false });
  }

  // Tube pendants over the communal tables, meeting tables and pods.
  for (const table of COMMUNAL_TABLES) {
    for (const dz of [-2.1, 0, 2.1]) {
      pendantTube(c, root, `Pendant_${table.id}_${dz}`, [table.x, 2.75, table.z + dz], 0, 1.8, top);
    }
  }
  pendantTube(c, root, 'Pendant_Meeting1_A', [MEETING1_TABLE.x, 2.7, MEETING1_TABLE.z - 0.25], 90, 1.8, top);
  pendantTube(c, root, 'Pendant_Meeting1_B', [MEETING1_TABLE.x, 2.7, MEETING1_TABLE.z + 0.25], 90, 1.8, top);
  pendantGlobe(c, root, 'Pendant_Meeting2', [MEETING2_TABLE.x, 2.3, MEETING2_TABLE.z], top, 0.4);
  pendantTube(c, root, 'Pendant_Conference_A', [CONFERENCE_TABLE.x, 2.7, CONFERENCE_TABLE.z - 0.3], 90, 2.6, top);
  pendantTube(c, root, 'Pendant_Conference_B', [CONFERENCE_TABLE.x, 2.7, CONFERENCE_TABLE.z + 0.3], 90, 2.6, top);
  for (const desk of POD_DESKS) {
    pendantTube(c, root, `Pendant_${desk.id}`, [desk.x, 2.55, 5.2], 90, 1.1, top);
  }

  // Globe pendants over the coffee bar, lounge and reception.
  [10.2, 11.45, 12.7].forEach((x, index) => pendantGlobe(c, root, `Pendant_Bar_${index + 1}`, [x, 2.3, -4.07], top));
  pendantGlobe(c, root, 'Pendant_Lounge_A', [9.7, 2.35, -0.8], top, 0.42);
  pendantGlobe(c, root, 'Pendant_Lounge_B', [10.9, 2.2, 0.5], top, 0.34);
  pendantGlobe(c, root, 'Pendant_Reception_A', [-11.3, 2.3, 0.45], top, 0.34);
  pendantGlobe(c, root, 'Pendant_Reception_B', [-10.5, 2.4, -1.0], top, 0.28);

  trackLights(c, root, 'TrackLights_Lab', [6.15, top - 0.12, -5.9], 90, 2.4, 3);
  trackLights(c, root, 'TrackLights_Alcove', [-11.5, top - 0.12, -5.9], 90, 2.2, 3);

  // Ceiling air-conditioning cassettes.
  [[-0.3, -4.6], [-0.3, 1.9], [-5.9, 4.85], [9.7, 4.9], [10.8, -1.0]].forEach(([x, z], index) => {
    ceilingAc(c, root, `CeilingAc_${index + 1}`, x!, z!, top);
  });

  return root;
}

const WARM = new Color(1, 0.82, 0.58);

/** Positions (x, z, intensity, range) of the warm local lights that stand in for the ceiling fixtures. */
const LIGHT_SPOTS: readonly (readonly [number, number, number, number])[] = [
  [-4.09, -3.3, 0.32, 6.5],
  [-4.09, 0.4, 0.32, 6.5],
  [3.31, -3.3, 0.32, 6.5],
  [3.31, 0.4, 0.32, 6.5],
  [-0.3, -1.1, 0.2, 5],
  [-11.2, 0.5, 0.4, 6],
  [-11.5, -4.5, 0.35, 5],
  [11.4, -4.8, 0.4, 6],
  [10.0, -0.2, 0.4, 6.5],
  [6.2, -5.2, 0.32, 5],
  [-5.9, 4.8, 0.32, 5],
  [-1.45, 4.85, 0.3, 4.5],
  [9.7, 4.9, 0.4, 6],
  [1.98, 5.0, 0.22, 3.5],
  [3.82, 5.0, 0.22, 3.5]
];

/** Real, always-on local lights. They are separate from the ceiling dressing so they stay lit when it is hidden. */
export function buildOfficeLights(parent: Entity): Entity {
  const lights = node(parent, 'OfficeLights');
  LIGHT_SPOTS.forEach(([x, z, intensity, range], index) => {
    const light = new Entity(`CeilingLight_${index + 1}`);
    light.addComponent('light', { type: 'omni', color: WARM, intensity, range, castShadows: false });
    light.setLocalPosition(x, CEILING_HEIGHT - 0.5, z);
    lights.addChild(light);
  });
  return lights;
}
