import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Subtle matte limestone / architectural plaster speckle.
 */
export function createStoneGrainTexture(baseHex = '#ECE6D6', size = 256, repeat = 4) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(42);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4200; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 0.6 + rng() * 1.4;
    const shade = rng() > 0.5 ? 255 : 42;
    const alpha = 0.025 + rng() * 0.045;
    ctx.fillStyle = `rgba(${shade}, ${shade - 4}, ${shade - 10}, ${alpha})`;
    ctx.fillRect(x, y, r, r);
  }

  // Faint drafting seam lines
  ctx.strokeStyle = 'rgba(28, 36, 33, 0.05)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.5);
  ctx.lineTo(size, size * 0.5);
  ctx.moveTo(size * 0.5, 0);
  ctx.lineTo(size * 0.5, size);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

/**
 * Delicate architectural topographic contour texture for the maquette ground banks.
 */
export function createTerrainContourTexture(size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(107);

  ctx.fillStyle = '#DBD8C8';
  ctx.fillRect(0, 0, size, size);

  // Subtle speckle grain
  for (let i = 0; i < 5500; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const dark = rng() > 0.45;
    ctx.fillStyle = dark ? 'rgba(56, 62, 50, 0.045)' : 'rgba(255, 250, 238, 0.06)';
    ctx.fillRect(x, y, 1.4, 1.4);
  }

  // Architectural contour curves
  ctx.strokeStyle = 'rgba(45, 58, 49, 0.09)';
  ctx.lineWidth = 1.25;
  for (let r = 36; r < 420; r += 28) {
    ctx.beginPath();
    ctx.ellipse(size * 0.34, size * 0.42, r * 1.15, r * 0.85, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Subtle secondary contour center
  ctx.strokeStyle = 'rgba(45, 58, 49, 0.06)';
  for (let r = 28; r < 240; r += 32) {
    ctx.beginPath();
    ctx.ellipse(size * 0.78, size * 0.72, r, r * 0.75, 0.25, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Subtle drafting grid ticks
  ctx.strokeStyle = 'rgba(28, 36, 33, 0.035)';
  ctx.lineWidth = 1;
  const step = size / 8;
  for (let i = 0; i <= 8; i++) {
    const p = i * step;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Crisp deep-indigo photovoltaic cell grid with silver busbars.
 */
export function createSolarCellTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1D334D';
  ctx.fillRect(0, 0, size, size);

  // Cell grid gradient sheen
  const cols = 4;
  const rows = 8;
  const cw = size / cols;
  const ch = size / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const grad = ctx.createLinearGradient(c * cw, r * ch, (c + 1) * cw, (r + 1) * ch);
      grad.addColorStop(0, '#234061');
      grad.addColorStop(1, '#16293E');
      ctx.fillStyle = grad;
      ctx.fillRect(c * cw + 1.5, r * ch + 1.5, cw - 3, ch - 3);
    }
  }

  // Silver busbars
  ctx.strokeStyle = 'rgba(218, 228, 238, 0.55)';
  ctx.lineWidth = 1.6;
  for (let c = 0; c <= cols; c++) {
    ctx.beginPath();
    ctx.moveTo(c * cw, 0);
    ctx.lineTo(c * cw, size);
    ctx.stroke();
  }
  ctx.lineWidth = 1.1;
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * ch);
    ctx.lineTo(size, r * ch);
    ctx.stroke();
  }

  // Aluminum outer frame
  ctx.strokeStyle = '#C9CFD4';
  ctx.lineWidth = 5;
  ctx.strokeRect(2.5, 2.5, size - 5, size - 5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Warm architectural timber louver slats for the Social community campus.
 */
export function createTimberLouverTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Deep shadow backing (interior glass behind louvers)
  ctx.fillStyle = '#33403D';
  ctx.fillRect(0, 0, size, size);

  // Subtle warm interior window bands
  ctx.fillStyle = '#4A5B56';
  ctx.fillRect(0, size * 0.14, size, size * 0.28);
  ctx.fillRect(0, size * 0.58, size, size * 0.28);

  // Vertical timber slats
  const slatCount = 16;
  const step = size / slatCount;
  for (let i = 0; i < slatCount; i++) {
    const shade = i % 3 === 0 ? '#A87951' : i % 2 === 0 ? '#B78860' : '#9C6F49';
    ctx.fillStyle = shade;
    ctx.fillRect(i * step + 1, 0, step * 0.56, size);
    ctx.fillStyle = 'rgba(255, 244, 224, 0.12)';
    ctx.fillRect(i * step + 1, 0, 2, size);
  }

  // Horizontal limestone slab bands
  ctx.fillStyle = '#E6E0D0';
  ctx.fillRect(0, 0, size, 12);
  ctx.fillRect(0, size * 0.48, size, 12);
  ctx.fillRect(0, size - 12, size, 12);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

/**
 * Architectural building facade texture with clean matte recessed windows.
 */
export function createFacadeWindowTexture(baseHex = '#ECE5D6', litHex = '#F3D29A', cols = 4, rows = 4) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(cols * 31 + rows * 17);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const padX = 16;
  const padY = 18;
  const cellW = (size - padX * 2) / cols;
  const cellH = (size - padY * 2) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = padX + c * cellW + cellW * 0.2;
      const wy = padY + r * cellH + cellH * 0.22;
      const ww = cellW * 0.6;
      const wh = cellH * 0.54;

      // Subtle architectural recess
      ctx.fillStyle = 'rgba(28, 36, 33, 0.14)';
      ctx.fillRect(wx - 1.5, wy - 1.5, ww + 3, wh + 3);

      // Window glass
      const isLit = rng() > 0.52;
      ctx.fillStyle = isLit ? litHex : '#485A59';
      ctx.fillRect(wx, wy, ww, wh);

      // Fine mullion
      ctx.fillStyle = 'rgba(236, 229, 214, 0.45)';
      ctx.fillRect(wx + ww * 0.5 - 0.75, wy, 1.5, wh);
    }

    // Horizontal slab line
    ctx.fillStyle = 'rgba(28, 36, 33, 0.08)';
    ctx.fillRect(0, padY + r * cellH, size, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Subtle water ripple texture for the river channel.
 */
export function createWaterRippleTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  for (let y = 8; y < size; y += 16) {
    ctx.fillStyle = y % 32 === 0 ? 'rgba(0, 0, 0, 0.045)' : 'rgba(255, 255, 255, 0.07)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= size; x += 16) {
      const wave = Math.sin((x / size) * Math.PI * 2 + y * 0.12) * 3.2;
      ctx.lineTo(x, y + wave);
    }
    ctx.lineTo(size, y + 6);
    ctx.lineTo(0, y + 6);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 6);
  return tex;
}

/**
 * Soft matte radial puff texture for chimney plumes (never glowing particles).
 */
export function createSmokePuffTexture(size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const grad = ctx.createRadialGradient(cx, cx, size * 0.06, cx, cx, size * 0.48);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  grad.addColorStop(0.55, 'rgba(245, 242, 236, 0.48)');
  grad.addColorStop(1, 'rgba(245, 242, 236, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
