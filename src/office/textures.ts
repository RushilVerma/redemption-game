import {
  ADDRESS_CLAMP_TO_EDGE,
  ADDRESS_REPEAT,
  FILTER_LINEAR,
  FILTER_LINEAR_MIPMAP_LINEAR,
  PIXELFORMAT_RGBA8,
  Texture
} from 'playcanvas';
import type { GraphicsDevice } from 'playcanvas';
import { createRandom } from './random.ts';

/** Small textures drawn on a 2D canvas at start-up. There are no image files to download. */

function canvasTexture(
  device: GraphicsDevice,
  name: string,
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D) => void,
  repeat = false
): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('A 2D canvas is required to draw the office textures.');
  }
  draw(context);

  const texture = new Texture(device, {
    name,
    width,
    height,
    format: PIXELFORMAT_RGBA8,
    mipmaps: true,
    minFilter: FILTER_LINEAR_MIPMAP_LINEAR,
    magFilter: FILTER_LINEAR,
    addressU: repeat ? ADDRESS_REPEAT : ADDRESS_CLAMP_TO_EDGE,
    addressV: repeat ? ADDRESS_REPEAT : ADDRESS_CLAMP_TO_EDGE
  });
  texture.setSource(canvas);
  return texture;
}

/** Light-oak grain: broad horizontal streaks along the desk length. Near-white so the material colour tints it. */
export function oakGrainTexture(device: GraphicsDevice): Texture {
  return canvasTexture(device, 'OakGrain', 256, 256, (g) => {
    const random = createRandom(7001);
    g.fillStyle = '#f2ece4';
    g.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 256; row += 1) {
      const shade = Math.round(220 + Math.sin(row * 0.31) * 12 + (random() - 0.5) * 18);
      g.fillStyle = `rgba(${shade - 70}, ${shade - 110}, ${shade - 150}, ${0.1 + random() * 0.12})`;
      g.fillRect(0, row, 256, 1);
    }
    for (let streak = 0; streak < 26; streak += 1) {
      g.strokeStyle = `rgba(110, 70, 40, ${0.05 + random() * 0.07})`;
      g.lineWidth = 0.6 + random() * 1.2;
      const y = random() * 256;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(80, y + (random() - 0.5) * 6, 170, y + (random() - 0.5) * 6, 256, y + (random() - 0.5) * 4);
      g.stroke();
    }
  }, true);
}

function roundedRect(g: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number): void {
  g.beginPath();
  g.moveTo(x + radius, y);
  g.arcTo(x + width, y, x + width, y + height, radius);
  g.arcTo(x + width, y + height, x, y + height, radius);
  g.arcTo(x, y + height, x, y, radius);
  g.arcTo(x, y, x + width, y, radius);
  g.closePath();
}

/** A code editor: tab bar, line-number gutter and syntax-coloured lines. */
export function codeScreenTexture(device: GraphicsDevice): Texture {
  return canvasTexture(device, 'ScreenCode', 256, 144, (g) => {
    const random = createRandom(7101);
    g.fillStyle = '#0d1117';
    g.fillRect(0, 0, 256, 144);
    g.fillStyle = '#161b22';
    g.fillRect(0, 0, 256, 12);
    g.fillStyle = '#1f6feb';
    g.fillRect(6, 2, 38, 10);
    g.fillStyle = '#21262d';
    g.fillRect(48, 2, 34, 10);
    const colours = ['#79c0ff', '#ffa657', '#7ee787', '#d2a8ff', '#c9d1d9', '#ff7b72'];
    for (let line = 0; line < 14; line += 1) {
      const y = 18 + line * 9;
      g.fillStyle = '#484f58';
      g.fillRect(6, y, 8, 3);
      let x = 22 + Math.floor(random() * 3) * 10;
      const segments = 2 + Math.floor(random() * 4);
      for (let segment = 0; segment < segments && x < 236; segment += 1) {
        const width = 12 + random() * 46;
        g.fillStyle = colours[Math.floor(random() * colours.length)]!;
        g.fillRect(x, y, Math.min(width, 240 - x), 3);
        x += width + 5;
      }
    }
  });
}

/** A terminal with green output and a prompt. */
export function terminalScreenTexture(device: GraphicsDevice): Texture {
  return canvasTexture(device, 'ScreenTerminal', 256, 144, (g) => {
    const random = createRandom(7102);
    g.fillStyle = '#04100a';
    g.fillRect(0, 0, 256, 144);
    for (let line = 0; line < 13; line += 1) {
      const y = 8 + line * 10;
      g.fillStyle = line % 5 === 4 ? '#f2cc60' : '#3fb950';
      g.fillRect(8, y, 6, 3);
      g.fillStyle = line % 5 === 4 ? '#f2cc60' : '#7ee787';
      g.fillRect(18, y, 30 + random() * 170, 3);
    }
    g.fillStyle = '#7ee787';
    g.fillRect(8, 134, 6, 5);
  });
}

/** A metrics dashboard: bar chart, line graph and stat cards. */
export function dashboardScreenTexture(device: GraphicsDevice): Texture {
  return canvasTexture(device, 'ScreenDashboard', 256, 144, (g) => {
    const random = createRandom(7103);
    g.fillStyle = '#0f172a';
    g.fillRect(0, 0, 256, 144);
    const cards = ['#38bdf8', '#a78bfa', '#34d399'];
    cards.forEach((colour, index) => {
      g.fillStyle = '#1e293b';
      roundedRect(g, 8 + index * 80, 8, 72, 30, 4);
      g.fill();
      g.fillStyle = colour;
      g.fillRect(14 + index * 80, 14, 30, 5);
      g.fillRect(14 + index * 80, 24, 50, 8);
    });
    g.fillStyle = '#1e293b';
    roundedRect(g, 8, 46, 150, 90, 4);
    g.fill();
    for (let bar = 0; bar < 11; bar += 1) {
      const height = 12 + random() * 62;
      g.fillStyle = bar % 3 === 0 ? '#f97316' : '#38bdf8';
      g.fillRect(16 + bar * 13, 128 - height, 9, height);
    }
    g.fillStyle = '#1e293b';
    roundedRect(g, 166, 46, 82, 90, 4);
    g.fill();
    g.strokeStyle = '#34d399';
    g.lineWidth = 2;
    g.beginPath();
    for (let point = 0; point < 8; point += 1) {
      const x = 172 + point * 10;
      const y = 120 - random() * 60;
      if (point === 0) {
        g.moveTo(x, y);
      } else {
        g.lineTo(x, y);
      }
    }
    g.stroke();
  });
}

/** A presentation slide with a title and bullet lines. */
export function slidesScreenTexture(device: GraphicsDevice): Texture {
  return canvasTexture(device, 'ScreenSlides', 256, 144, (g) => {
    const gradient = g.createLinearGradient(0, 0, 256, 144);
    gradient.addColorStop(0, '#1d2b4a');
    gradient.addColorStop(1, '#0e1526');
    g.fillStyle = gradient;
    g.fillRect(0, 0, 256, 144);
    g.fillStyle = '#ffb347';
    g.font = 'bold 22px sans-serif';
    g.fillText('Q4 Roadmap', 14, 34);
    g.fillStyle = '#ffffff';
    g.font = '13px sans-serif';
    ['Ship the GPU rig tool', 'Hire two more engineers', 'Open the coffee bar', 'Reach 10k players'].forEach((text, index) => {
      g.fillStyle = '#ffb347';
      g.fillRect(16, 58 + index * 22, 6, 6);
      g.fillStyle = '#e6edf7';
      g.fillText(text, 30, 66 + index * 22);
    });
  });
}

/** A colourful game screen for the lounge television. */
export function gameScreenTexture(device: GraphicsDevice): Texture {
  return canvasTexture(device, 'ScreenGame', 256, 144, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 144);
    sky.addColorStop(0, '#2b1055');
    sky.addColorStop(1, '#ff7e5f');
    g.fillStyle = sky;
    g.fillRect(0, 0, 256, 144);
    g.fillStyle = '#ffd166';
    g.beginPath();
    g.arc(190, 70, 26, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1a1033';
    g.beginPath();
    g.moveTo(0, 144);
    for (let x = 0; x <= 256; x += 32) {
      g.lineTo(x, 100 + ((x / 32) % 2 === 0 ? 0 : -22));
    }
    g.lineTo(256, 144);
    g.fill();
    g.fillStyle = '#06d6a0';
    g.fillRect(40, 96, 12, 16);
    g.fillStyle = '#ffffff';
    g.font = 'bold 12px sans-serif';
    g.fillText('SCORE 004200', 8, 14);
  });
}

/** A poster with a short motivational quote. */
export function quotePosterTexture(device: GraphicsDevice, name: string, lines: readonly string[], background: string, ink: string, accent: string): Texture {
  return canvasTexture(device, name, 256, 362, (g) => {
    g.fillStyle = background;
    g.fillRect(0, 0, 256, 362);
    g.fillStyle = accent;
    g.fillRect(0, 0, 256, 18);
    g.fillRect(0, 344, 256, 18);
    g.fillStyle = ink;
    g.textAlign = 'center';
    g.font = 'bold 34px sans-serif';
    lines.forEach((line, index) => {
      g.fillText(line, 128, 120 + index * 44);
    });
    g.fillStyle = accent;
    g.fillRect(48, 120 + lines.length * 44, 160, 5);
    g.font = '15px sans-serif';
    g.fillStyle = ink;
    g.fillText('BUGS & BREWS', 128, 320);
  });
}

/** A whiteboard filled with handwriting-like content. `kind` picks the layout. */
export function whiteboardTexture(device: GraphicsDevice, kind: 'sprint' | 'kanban' | 'mission'): Texture {
  return canvasTexture(device, `Whiteboard_${kind}`, 512, 288, (g) => {
    const random = createRandom(7300 + kind.length);
    g.fillStyle = '#f4f6f7';
    g.fillRect(0, 0, 512, 288);
    g.strokeStyle = 'rgba(0,0,0,0.05)';
    g.lineWidth = 1;
    g.strokeRect(1, 1, 510, 286);

    if (kind === 'kanban') {
      ['TO DO', 'DOING', 'DONE'].forEach((title, column) => {
        const x = 18 + column * 165;
        g.fillStyle = '#1b3a6b';
        g.font = 'bold 20px sans-serif';
        g.fillText(title, x, 36);
        g.fillRect(x, 44, 140, 3);
        for (let card = 0; card < 3; card += 1) {
          g.fillStyle = ['#ffe36e', '#ffb3c7', '#9bd7ff'][(card + column) % 3]!;
          g.fillRect(x, 60 + card * 70, 130, 56);
          g.fillStyle = '#333';
          g.fillRect(x + 10, 74 + card * 70, 80 + random() * 30, 5);
          g.fillRect(x + 10, 88 + card * 70, 50 + random() * 40, 5);
        }
      });
      return;
    }

    if (kind === 'mission') {
      g.fillStyle = '#b3261e';
      g.font = 'bold 26px sans-serif';
      g.fillText('MISSION BOARD', 20, 42);
      g.fillRect(20, 52, 240, 4);
      ['Fix the GPU test rig', 'Restock the coffee bar', 'Print the sprint report', 'Reboot the server rack'].forEach((text, index) => {
        g.fillStyle = '#1b3a6b';
        g.font = '20px sans-serif';
        g.strokeStyle = '#1b3a6b';
        g.lineWidth = 2;
        g.strokeRect(22, 82 + index * 48, 18, 18);
        g.fillText(text, 54, 98 + index * 48);
      });
      return;
    }

    g.fillStyle = '#1b3a6b';
    g.font = 'bold 26px sans-serif';
    g.fillText('SPRINT 14', 20, 42);
    g.strokeStyle = '#2a7de1';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(20, 230);
    for (let step = 1; step <= 10; step += 1) {
      g.lineTo(20 + step * 46, 230 - step * 17 + (random() - 0.5) * 22);
    }
    g.stroke();
    g.strokeStyle = '#d33';
    g.setLineDash([8, 6]);
    g.beginPath();
    g.moveTo(20, 230);
    g.lineTo(480, 60);
    g.stroke();
  });
}

/** Glowing brand wordmark. Used as an emissive map, so black means no light. */
export function logoTextTexture(device: GraphicsDevice): Texture {
  return canvasTexture(device, 'LogoText', 512, 96, (g) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, 512, 96);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold 64px sans-serif';
    g.shadowColor = '#ff9a2e';
    g.shadowBlur = 12;
    g.fillStyle = '#ffb04d';
    g.fillText('Bugs & Brews', 256, 50);
  });
}
