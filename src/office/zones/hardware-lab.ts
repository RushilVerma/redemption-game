import type { Entity } from 'playcanvas';
import { box, cylinder, markInteractive, node } from '../kit.ts';
import type { BuildContext } from '../kit.ts';
import { HARDWARE_BENCH, SERVER_RACK } from '../layout.ts';
import {
  caseFan,
  cableCoil,
  externalSsd,
  graphicsCard,
  openTestRig,
  ramStick,
  screwdriverSet,
  serverRack,
  thermalPaste
} from '../props/hardware.ts';
import { monitor } from '../props/electronics.ts';

const BENCH_TOP = 0.9;

/**
 * Dedicated GPU / hardware troubleshooting corner against the north wall: an open test bench with a
 * mounted GPU, spare parts and tools, plus a server rack. It will host hardware-repair missions.
 */
export function buildHardwareLab(ctx: BuildContext, parent: Entity): Entity {
  const { palette } = ctx;
  const lab = node(parent, 'HardwareLab');
  const bench = node(lab, 'TestBench', [HARDWARE_BENCH.x, 0, HARDWARE_BENCH.z]);
  const width = HARDWARE_BENCH.width;
  const depth = HARDWARE_BENCH.depth;

  box(ctx, bench, 'Top', palette.birch, [0, BENCH_TOP - 0.025, 0], [width, 0.05, depth]);
  box(ctx, bench, 'AntiStaticMat', palette.labMat, [0, BENCH_TOP + 0.002, 0], [width - 0.1, 0.004, depth - 0.1], { castShadows: false });
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
    box(ctx, bench, 'Leg', palette.metalDark, [x * (width / 2 - 0.05), (BENCH_TOP - 0.05) / 2, z * (depth / 2 - 0.05)], [0.05, BENCH_TOP - 0.05, 0.05]);
  }
  box(ctx, bench, 'LowerShelf', palette.metalDark, [0, 0.3, 0], [width - 0.1, 0.025, depth - 0.1]);
  box(ctx, bench, 'Toolbox', palette.red, [-0.55, 0.37, 0.05], [0.42, 0.13, 0.2]);
  box(ctx, bench, 'PartsBox_A', palette.cardboard, [0.05, 0.4, 0], [0.38, 0.17, 0.3]);
  box(ctx, bench, 'PartsBox_B', palette.cardboard, [0.5, 0.375, -0.05], [0.3, 0.12, 0.25], { rot: [0, 12, 0] });

  // The open test rig: the interaction target for GPU diagnosis.
  const rig = openTestRig(ctx, bench, 'GpuTestRig', [-0.36, BENCH_TOP, 0.02]);
  markInteractive(ctx, rig, 'gpu-bench', 'GPU test bench', 2.0);

  // Spare graphics cards stacked beside the rig.
  graphicsCard(ctx, bench, 'SpareGpu_A', [0.3, BENCH_TOP, 0.0], 0, palette.rgbRed);
  graphicsCard(ctx, bench, 'SpareGpu_B', [0.31, BENCH_TOP + 0.052, 0.0], 8, palette.rgbGreen);
  [palette.rgbBlue, palette.rgbRed, palette.rgbGreen].forEach((glow, index) => {
    caseFan(ctx, bench, `SpareFan_${index + 1}`, [0.77, BENCH_TOP + index * 0.027, -0.05], glow);
  });

  // RAM sticks standing in a foam tray.
  box(ctx, bench, 'RamTray', palette.fabricCharcoal, [0.05, BENCH_TOP + 0.01, 0.27], [0.18, 0.02, 0.16]);
  [palette.rgbBlue, palette.rgbRed, palette.neonPurple].forEach((glow, index) => {
    ramStick(ctx, bench, `SpareRam_${index + 1}`, [-0.025 + index * 0.05, BENCH_TOP + 0.035, 0.27], glow);
  });

  screwdriverSet(ctx, bench, 'ScrewdriverSet', [0.58, BENCH_TOP, 0.28], -4);
  thermalPaste(ctx, bench, 'ThermalPaste', [0.3, BENCH_TOP, 0.28], 14);
  [palette.cubeOrange, palette.cubeBlue, palette.plasticBlack].forEach((shell, index) => {
    externalSsd(ctx, bench, `ExternalSsd_${index + 1}`, [0.68, BENCH_TOP + index * 0.013, 0.12 - index * 0.02], index * 9 - 6, shell);
  });
  cableCoil(ctx, bench, 'CableCoil_A', [-0.75, BENCH_TOP, 0.28], palette.rubber);
  cableCoil(ctx, bench, 'CableCoil_B', [0.15, BENCH_TOP, 0.3], palette.ceramicRed);

  // Diagnostics monitor at the back of the bench, facing out.
  monitor(ctx, bench, 'DiagnosticsMonitor', [0.1, BENCH_TOP, -0.3], { width: 0.5, screen: palette.screenGreen });

  // Wall-mounted parts shelf and pegboard above the bench.
  const wallZ = HARDWARE_BENCH.z - depth / 2 + 0.02;
  box(ctx, bench, 'Pegboard', palette.plasticGrey, [0, 1.55, wallZ - HARDWARE_BENCH.z + 0.005], [width - 0.1, 0.7, 0.02]);
  box(ctx, bench, 'WallShelf', palette.walnut, [0, 1.95, -depth / 2 + 0.14], [width - 0.1, 0.03, 0.26]);
  [palette.cardboard, palette.plasticBlack, palette.cardboard, palette.metalWhite].forEach((material, index) => {
    box(ctx, bench, 'ShelfBox', material, [-0.7 + index * 0.45, 2.04, -depth / 2 + 0.14], [0.34, 0.15, 0.2]);
  });
  for (let index = 0; index < 6; index += 1) {
    cylinder(ctx, bench, 'PegTool', [palette.cubeRed, palette.cubeYellow, palette.metalSteel][index % 3]!, [-0.8 + index * 0.3, 1.55, -depth / 2 + 0.04], 0.02, 0.2, { rot: [90, 0, 0], castShadows: false });
  }

  // Server rack at the end of the bench. Tagged for "Diagnose server failures".
  const rack = serverRack(ctx, lab, 'ServerRack', [SERVER_RACK.x, 0, SERVER_RACK.z]);
  markInteractive(ctx, rack, 'server-rack', 'Server rack');

  return lab;
}
