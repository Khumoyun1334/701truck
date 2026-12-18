import * as THREE from 'three';

/**
 * 701 TRUCK livery, drawn on 2D canvases and used as textures — no external image or font
 * files are needed for the 3D scene. Redrawn once the web fonts finish loading.
 */

const RED = '#FF263D';
const DISPLAY = '"Unbounded", "Arial Black", Arial, sans-serif';
const SANS = '"Manrope", Arial, sans-serif';

type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

function makeTexture(w: number, h: number, paint: Painter) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    paint(ctx, w, h);
    tex.needsUpdate = true;
  };
  draw();
  document.fonts?.ready.then(draw).catch(() => undefined);
  return tex;
}

function wordmark(ctx: CanvasRenderingContext2D, cx: number, y: number, size: number) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 ${size}px ${DISPLAY}`;
  const numW = ctx.measureText('701').width;
  ctx.font = `800 ${size * 0.62}px ${DISPLAY}`;
  const truckW = ctx.measureText('TRUCK').width;
  const gap = size * 0.18;
  const total = numW + gap + truckW;
  const left = cx - total / 2;

  ctx.textAlign = 'left';
  ctx.shadowColor = 'rgba(255,38,61,0.65)';
  ctx.shadowBlur = size * 0.25;
  ctx.fillStyle = RED;
  ctx.font = `900 ${size}px ${DISPLAY}`;
  ctx.fillText('701', left, y);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${size * 0.62}px ${DISPLAY}`;
  ctx.fillText('TRUCK', left + numW + gap, y);
}

/** Side livery. `withWindow` leaves room on the left for the 3D serving hatch. */
export function createSideLivery(withWindow: boolean) {
  return makeTexture(2048, 975, (ctx, w, h) => {
    // lower red sweep
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, 'rgba(196,16,42,0.95)');
    grad.addColorStop(1, 'rgba(255,38,61,0.95)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.86);
    ctx.lineTo(w, h * 0.74);
    ctx.lineTo(w, h * 0.8);
    ctx.lineTo(0, h * 0.92);
    ctx.closePath();
    ctx.fill();

    // thin pinstripe
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.95);
    ctx.lineTo(w, h * 0.83);
    ctx.stroke();

    const cx = withWindow ? w * 0.735 : w * 0.47;
    wordmark(ctx, cx, h * (withWindow ? 0.5 : 0.48), withWindow ? 168 : 250);

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.font = `700 ${withWindow ? 50 : 66}px ${SANS}`;
    const sub = 'COFFEE  &  FAST FOOD';
    ctx.fillText(sub.split('').join(' '), cx, h * (withWindow ? 0.6 : 0.6));

    ctx.fillStyle = 'rgba(161,161,170,0.9)';
    ctx.font = `600 ${withWindow ? 34 : 42}px ${SANS}`;
    ctx.fillText('DELIVERY  •  YETKAZIB BERISH', cx, h * (withWindow ? 0.67 : 0.68));
  });
}

/** Illuminated roof sign. */
export function createRoofSign() {
  return makeTexture(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0B0C11';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = RED;
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    wordmark(ctx, w / 2, h * 0.72, 150);
  });
}

/** Menu board shown inside the serving window. */
export function createInteriorTexture() {
  return makeTexture(1024, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ffcf8a');
    g.addColorStop(0.55, '#d98a3c');
    g.addColorStop(1, '#3b1c0c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // menu board
    ctx.fillStyle = '#111217';
    ctx.fillRect(w * 0.08, h * 0.1, w * 0.84, h * 0.38);
    ctx.fillStyle = RED;
    ctx.font = `900 64px ${DISPLAY}`;
    ctx.textAlign = 'left';
    ctx.fillText('MENU', w * 0.12, h * 0.25);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 34px ${SANS}`;
    ['NONKABOB', 'LAVASH', 'HOT DOG', 'COFFEE'].forEach((t, i) =>
      ctx.fillText(t, w * (0.42 + (i % 2) * 0.26), h * (0.22 + Math.floor(i / 2) * 0.13)),
    );
    // shelves + cups silhouettes
    ctx.fillStyle = 'rgba(40,20,10,0.65)';
    ctx.fillRect(0, h * 0.62, w, 10);
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#ff263d' : '#f4efe8';
      ctx.fillRect(w * 0.1 + i * 90, h * 0.53, 46, h * 0.09);
    }
  });
}

/** Front grille with slats and badge. */
export function createGrilleTexture() {
  return makeTexture(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#07080b';
    ctx.fillRect(0, 0, w, h);
    for (let y = 40; y < h - 30; y += 46) {
      const g = ctx.createLinearGradient(0, y, 0, y + 22);
      g.addColorStop(0, '#2a2c33');
      g.addColorStop(1, '#0d0e12');
      ctx.fillStyle = g;
      ctx.fillRect(30, y, w - 60, 22);
    }
    ctx.fillStyle = '#0b0c10';
    ctx.fillRect(w / 2 - 170, h / 2 - 70, 340, 140);
    ctx.strokeStyle = RED;
    ctx.lineWidth = 8;
    ctx.strokeRect(w / 2 - 170, h / 2 - 70, 340, 140);
    ctx.fillStyle = RED;
    ctx.textAlign = 'center';
    ctx.font = `900 96px ${DISPLAY}`;
    ctx.fillText('701', w / 2, h / 2 + 34);
  });
}

/** Licence plate. */
export function createPlateTexture() {
  return makeTexture(512, 112, (ctx, w, h) => {
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#111';
    ctx.font = `800 64px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('01 701 TRK', w / 2, h * 0.75);
  });
}

/** Soft radial floor that fades into the background colour. */
export function createFloorTexture() {
  return makeTexture(512, 512, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(30,32,40,1)');
    g.addColorStop(0.45, 'rgba(18,20,27,0.9)');
    g.addColorStop(1, 'rgba(8,9,13,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Radial glow sprite for headlights. */
export function createGlowTexture() {
  return makeTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,80,96,1)');
    g.addColorStop(0.25, 'rgba(255,38,61,0.55)');
    g.addColorStop(1, 'rgba(255,38,61,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}
