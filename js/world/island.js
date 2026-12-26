import * as THREE from 'three';
import {
  createStoneGrainTexture,
  createTerrainContourTexture,
  createWaterRippleTexture
} from './textures.js';

export const WORLD_SIZE = 240;
export const WORLD_HALF = 120;
export const WATER_LEVEL = 0.0;

/**
 * Meandering regional river centerline X for z ∈ [-120, +45].
 */
export function riverCenterX(z) {
  return (
    Math.sin(z * 0.062) * 5.2 +
    Math.cos(z * 0.028 + 0.5) * 2.2 -
    0.8
  );
}

/**
 * River half-width widening into a broad coastal bay mouth approaching z = 34.
 */
export function riverHalfWidth(z) {
  const delta = THREE.MathUtils.smoothstep(z, 12.0, 38.0) * 10.5;
  const northBend = Math.exp(-Math.pow((z + 22.0) / 8.5, 2)) * 4.8;
  return 4.1 + delta + northBend + Math.sin(z * 0.11 + 0.8) * 0.7;
}

/**
 * 9 Offshore Archipelago Islands rising from the southern coastal sea.
 */
export const OFFSHORE_ISLANDS = [
  { x: -12, z: 46, rx: 6.2, rz: 4.0, h: 1.45 },
  { x: -30, z: 54, rx: 7.5, rz: 4.8, h: 2.35 },
  { x: -52, z: 48, rx: 6.8, rz: 4.2, h: 1.9 },
  { x: -4, z: 62, rx: 5.5, rz: 3.6, h: 1.25 },
  { x: 14, z: 68, rx: 7.2, rz: 4.6, h: 2.2 },
  { x: 38, z: 60, rx: 6.6, rz: 4.2, h: 1.75 },
  { x: -64, z: 68, rx: 9.2, rz: 5.6, h: 3.1 },
  { x: -24, z: 76, rx: 8.0, rz: 5.0, h: 2.55 },
  { x: 56, z: 72, rx: 8.6, rz: 5.2, h: 2.85 }
];

function gaussian(x, z, cx, cz, rx, rz) {
  const dx = (x - cx) / rx;
  const dz = (z - cz) / rz;
  return Math.exp(-(dx * dx + dz * dz));
}

function softTerrace(y, step = 1.45) {
  if (y <= 1.2) return y;
  const t = (y - 1.2) / step;
  const fl = Math.floor(t);
  const f = t - fl;
  // Blend smoothslope with subtle architectural contour step
  const s = f * f * (3 - 2 * f);
  const stepped = fl + THREE.MathUtils.lerp(f, s * s * (3 - 2 * s), 0.55);
  return 1.2 + stepped * step;
}

/**
 * Deterministic topographic heightfield for the 240×240 regional landscape.
 * Land sits above WATER_LEVEL (0.0); river & southern sea dip below 0.0.
 */
export function getTerrainHeight(x, z) {
  // Base continental elevation: flat coastal plain dipping into southern sea for z > 32
  const coastEdge = 32.5 + Math.sin(x * 0.055) * 4.2 + Math.cos(x * 0.025) * 3.0;
  let y = 1.05;
  if (z > coastEdge - 10) {
    const seaT = THREE.MathUtils.smoothstep(z, coastEdge - 6, coastEdge + 12);
    y = THREE.MathUtils.lerp(1.05, -3.4, seaT);
  }

  // Broad undulating macro-terrain (deterministic low-frequency trig harmonics)
  const undul =
    Math.sin(x * 0.045 + 0.4) * Math.cos(z * 0.04 - 0.2) * 0.42 +
    Math.sin((x + z) * 0.07) * 0.2;

  // NW & Far-North Mountain Ranges
  const nwMtn =
    gaussian(x, z, -62, -46, 30, 26) * 12.2 +
    gaussian(x, z, -44, -28, 18, 15) * 5.2 +
    gaussian(x, z, -86, -24, 24, 26) * 8.6;
  const northRidge =
    gaussian(x, z, -12, -82, 42, 22) * 10.5 +
    gaussian(x, z, 36, -78, 36, 20) * 9.8 +
    gaussian(x, z, 82, -62, 28, 28) * 9.2;

  // SW Forested Foothills
  const swHills =
    gaussian(x, z, -52, 22, 28, 18) * 5.4 +
    gaussian(x, z, -84, 14, 24, 24) * 7.2 +
    gaussian(x, z, -28, 26, 16, 11) * 2.1;

  // Eastern Backdrop Ridges (behind sprawling metro suburbs)
  const eastHills =
    gaussian(x, z, 86, -10, 24, 34) * 8.4 +
    gaussian(x, z, 78, 24, 20, 18) * 4.8;

  // Apply hills where continental
  const landMask = THREE.MathUtils.clamp((y + 1.2) / 2.2, 0, 1);
  y += (nwMtn + northRidge + swHills + eastHills + undul * 0.5) * landMask;

  // Keep western solar valley smoothly graded (~1.05..1.65)
  const solarFlat = gaussian(x, z, -40, -1, 16, 10);
  if (solarFlat > 0.25) {
    y = THREE.MathUtils.lerp(y, 1.25, THREE.MathUtils.smoothstep(solarFlat, 0.25, 0.85));
  }

  // Keep East Metropolitan & Campus basin cleanly flat (~1.05..1.25)
  if (x >= 11 && x <= 64 && z >= -38 && z <= 26) {
    const fx = THREE.MathUtils.smoothstep(x, 11, 15) * (1 - THREE.MathUtils.smoothstep(x, 58, 64));
    const fz = THREE.MathUtils.smoothstep(z, -38, -32) * (1 - THREE.MathUtils.smoothstep(z, 21, 26));
    y = THREE.MathUtils.lerp(y, 1.05, fx * fz * 0.92);
  }

  // Carve Main Meandering River Channel
  if (z < coastEdge + 14) {
    const rx = riverCenterX(z);
    const hw = riverHalfWidth(z);
    const d = Math.abs(x - rx);
    const bankT = THREE.MathUtils.smoothstep(d, hw - 1.2, hw + 4.0);
    const carved = THREE.MathUtils.lerp(-2.2, y, bankT);
    y = Math.min(y, carved);
  }

  // Subtle eastern estuary bay indent north of port peninsula (z: 24..34, x: 8..22)
  const bayCarve = gaussian(x, z, 15, 29, 7.5, 5.2);
  if (bayCarve > 0.15) {
    y = THREE.MathUtils.lerp(y, -1.8, THREE.MathUtils.smoothstep(bayCarve, 0.15, 0.72));
  }

  // Raise South Maritime Port Peninsula flat concrete headland (x: 16..40, z: 30..45)
  if (x >= 14 && x <= 44 && z >= 28 && z <= 47) {
    const px = THREE.MathUtils.smoothstep(x, 14, 17) * (1 - THREE.MathUtils.smoothstep(x, 39, 44));
    const pz = THREE.MathUtils.smoothstep(z, 28, 31) * (1 - THREE.MathUtils.smoothstep(z, 43, 47));
    y = THREE.MathUtils.lerp(y, 1.0, px * pz);
  }

  // Raise North-Central Governance Delta Island (riverCenterX(-22), -22)
  const g1x = riverCenterX(-22);
  const g1Dist = Math.hypot((x - g1x) / 7.8, (z + 22) / 6.8);
  if (g1Dist < 1.3) {
    const pad = 1 - THREE.MathUtils.smoothstep(g1Dist, 0.65, 1.25);
    y = Math.max(y, THREE.MathUtils.lerp(-2.0, 1.25, pad));
  }

  // Raise 9 Offshore Archipelago Islands in the southern coastal sea
  for (const isl of OFFSHORE_ISLANDS) {
    const d = Math.hypot((x - isl.x) / isl.rx, (z - isl.z) / isl.rz);
    if (d < 1.45) {
      const m = Math.max(0, 1 - d / 1.45);
      const shaped = m * m * (3 - 2 * m);
      y = Math.max(y, THREE.MathUtils.lerp(-2.8, isl.h, shaped));
    }
  }

  // Soft architectural contour terracing on elevated hills/mountains
  y = softTerrace(y, 1.55);

  return y;
}

export function isLand(x, z) {
  return getTerrainHeight(x, z) > WATER_LEVEL + 0.32;
}

/**
 * Builds the vast 240×240 continuous architectural relief landscape, animated coastal sea & river,
 * 3 regional bridges, terrain-hugging road arterials, wide electric rail loop, and high clouds.
 */
export function buildIsland() {
  const group = new THREE.Group();
  group.name = 'regional-landscape-240';

  const contourTex = createTerrainContourTexture(512);
  contourTex.wrapS = THREE.RepeatWrapping;
  contourTex.wrapT = THREE.RepeatWrapping;
  contourTex.repeat.set(6, 6);

  const waterTex = createWaterRippleTexture(256);
  waterTex.repeat.set(22, 22);

  // --- 1. Single-Mesh Vertex-Colored Topographic Landmass (240×240) ---
  const segs = 136;
  const terrainGeo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);

  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cSilt = new THREE.Color('#978D78');
  const cSand = new THREE.Color('#DDD4BD');
  const cValley = new THREE.Color('#C8D1B6');
  const cHill = new THREE.Color('#B5C2A2');
  const cPeak = new THREE.Color('#DBD6C4');
  const tmpColor = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    if (y < -0.15) {
      tmpColor.copy(cSilt);
    } else if (y < 0.72) {
      tmpColor.copy(cSilt).lerp(cSand, THREE.MathUtils.smoothstep(y, -0.15, 0.72));
    } else if (y < 2.2) {
      tmpColor.copy(cSand).lerp(cValley, THREE.MathUtils.smoothstep(y, 0.72, 2.0));
    } else if (y < 6.8) {
      tmpColor.copy(cValley).lerp(cHill, THREE.MathUtils.smoothstep(y, 2.2, 6.2));
    } else {
      tmpColor.copy(cHill).lerp(cPeak, THREE.MathUtils.smoothstep(y, 6.8, 12.2));
    }

    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: contourTex,
    roughness: 0.92,
    metalness: 0.0
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  terrainMesh.castShadow = true;
  group.add(terrainMesh);

  // Subtle architectural skirt fading down under outer perimeter (no thin edge gaps if zoomed out)
  const skirtMat = new THREE.MeshStandardMaterial({ color: '#4B4A45', roughness: 0.9 });
  const outerRing = new THREE.Mesh(new THREE.RingGeometry(168, 280, 4), skirtMat);
  outerRing.visible = false;
  group.add(outerRing);

  // --- 2. Vast Animated Coastal Sea & River Surface (y = 0.0) ---
  const waterGeo = new THREE.PlaneGeometry(WORLD_SIZE + 80, WORLD_SIZE + 80, 64, 64);
  waterGeo.rotateX(-Math.PI / 2);
  const waterBasePos = new Float32Array(waterGeo.attributes.position.array);
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#347C77',
    roughness: 0.24,
    metalness: 0.14,
    transparent: true,
    opacity: 0.9,
    map: waterTex
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = WATER_LEVEL;
  waterMesh.receiveShadow = true;
  group.add(waterMesh);

  // --- 3. Regional Highway Arterials (terrain-conforming ribbons) ---
  const roadMat = new THREE.MeshStandardMaterial({ color: '#6E6B63', roughness: 0.88 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#B59B69', roughness: 0.36, metalness: 0.65 });

  // East-West Highway crossing the grand cable-stayed bridge (z = +2)
  const hwEast = new THREE.Mesh(new THREE.BoxGeometry(46, 0.12, 2.0), roadMat);
  hwEast.position.set(36, 1.09, 2.0);
  hwEast.receiveShadow = true;
  group.add(hwEast);

  const hwWest = new THREE.Mesh(new THREE.BoxGeometry(22, 0.12, 1.85), roadMat);
  hwWest.position.set(-20.5, 1.15, 2.0);
  hwWest.receiveShadow = true;
  group.add(hwWest);

  // North-South Metropolitan Boulevard (x = 26, z: -32..+32)
  const nsBlvd = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 64), roadMat);
  nsBlvd.position.set(26, 1.09, 0.0);
  nsBlvd.receiveShadow = true;
  group.add(nsBlvd);

  // Eastern Outer Ring Avenue (x = 46, z: -20..+24)
  const outerAve = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 46), roadMat);
  outerAve.position.set(46, 1.09, 2.0);
  outerAve.receiveShadow = true;
  group.add(outerAve);

  // --- 4. Wide Regional Electric Rail Loop (~195 units circumference) ---
  const loopXY = [
    [13.5, -28.0],
    [13.0, -10.0],
    [13.5, 10.0],
    [16.0, 22.8],
    [32.0, 23.2],
    [48.5, 21.5],
    [52.5, 8.0],
    [52.0, -14.0],
    [45.5, -31.5],
    [28.0, -33.2]
  ];
  const loopPoints = loopXY.map(([x, z]) => new THREE.Vector3(x, Math.max(1.06, getTerrainHeight(x, z)) + 0.16, z));
  const tramCurve = new THREE.CatmullRomCurve3(loopPoints, true, 'catmullrom', 0.42);

  const trackMat = new THREE.MeshStandardMaterial({ color: '#4E4D47', roughness: 0.72, metalness: 0.28 });
  const trackBed = new THREE.Mesh(new THREE.TubeGeometry(tramCurve, 260, 0.36, 6, true), trackMat);
  trackBed.scale.y = 0.28;
  trackBed.position.y = 0.85;
  trackBed.receiveShadow = true;
  group.add(trackBed);

  const railLine = new THREE.Mesh(new THREE.TubeGeometry(tramCurve, 260, 0.06, 5, true), brassMat);
  railLine.position.y = 0.08;
  group.add(railLine);

  // --- 5. Three Grand Regional River Crossings ---
  group.add(buildCableStayedBridge(2.0));
  group.add(buildTimberArchBridge(16.5));
  group.add(buildNorthCauseway(-22.0));

  // --- 6. High-Altitude Matte Architectural Cloud Layer (adds monumental horizon depth) ---
  const cloudMat = new THREE.MeshStandardMaterial({
    color: '#FAF7F0',
    roughness: 0.96,
    metalness: 0.0,
    transparent: true,
    opacity: 0.62
  });
  const clouds = [];
  const cloudPositions = [
    [-75, 38, -55, 1.3], [-25, 41, -70, 1.5], [35, 39, -62, 1.2], [78, 37, -35, 1.4],
    [-68, 36, 25, 1.15], [62, 40, 32, 1.3], [-15, 43, 65, 1.4], [32, 38, 78, 1.2],
    [-88, 42, -10, 1.25], [88, 41, -5, 1.1], [8, 45, -28, 1.0], [-42, 42, 52, 1.25],
    [55, 43, -42, 1.15], [-5, 41, 28, 0.95]
  ];
  for (let i = 0; i < cloudPositions.length; i++) {
    const [cx, cy, cz, cs] = cloudPositions[i];
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    const puffDefs = [
      [0, 0, 0, 3.6, 0.9, 2.2],
      [2.6, -0.15, 0.5, 2.5, 0.72, 1.7],
      [-2.5, -0.18, -0.4, 2.3, 0.68, 1.6]
    ];
    for (const [px, py, pz, sx, sy, sz] of puffDefs) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0, 1), cloudMat);
      m.position.set(px * cs, py * cs, pz * cs);
      m.scale.set(sx * cs, sy * cs, sz * cs);
      cg.add(m);
    }
    group.add(cg);
    clouds.push({ cg, baseX: cx, speed: 0.45 + (i % 4) * 0.16 });
  }

  // Smooth ESG interpolation colors
  const dryTint = new THREE.Color('#E3D7BC');
  const lushTint = new THREE.Color('#EAF0E2');
  const waterDirty = new THREE.Color('#6C5C4A');
  const waterClean = new THREE.Color('#298982');
  const targetWater = new THREE.Color();
  const targetLand = new THREE.Color();

  function update(time, dt, esgState) {
    const eNorm = esgState.eScore / 100;
    const restNorm = esgState.params.restoration / 100;

    targetWater.copy(waterDirty).lerp(waterClean, THREE.MathUtils.smoothstep(restNorm, 0.1, 0.92));
    waterMat.color.lerp(targetWater, Math.min(1, dt * 3.0));
    waterMat.roughness = THREE.MathUtils.lerp(waterMat.roughness, 0.44 - restNorm * 0.28, dt * 3.0);

    targetLand.copy(dryTint).lerp(lushTint, eNorm);
    terrainMat.color.lerp(targetLand, Math.min(1, dt * 2.5));

    waterTex.offset.y = -time * 0.025;
    waterTex.offset.x = Math.sin(time * 0.15) * 0.012;

    const wPos = waterGeo.attributes.position;
    for (let i = 0; i < wPos.count; i++) {
      const x = waterBasePos[i * 3];
      const z = waterBasePos[i * 3 + 2];
      const wave =
        Math.sin(x * 0.16 + time * 1.15) * 0.095 +
        Math.cos(z * 0.14 - time * 1.35) * 0.085;
      wPos.setY(i, wave);
    }
    wPos.needsUpdate = true;

    // Gentle high-altitude cloud drift across the horizon
    for (const c of clouds) {
      c.cg.position.x = ((c.baseX + time * c.speed + 140) % 280) - 140;
    }
  }

  return { group, tramCurve, getTerrainHeight, update };
}

function buildCableStayedBridge(z) {
  const g = new THREE.Group();
  const cx = riverCenterX(z);
  const hw = riverHalfWidth(z);
  const span = hw * 2 + 11.5;

  const concreteMat = new THREE.MeshStandardMaterial({ color: '#E8E2D2', roughness: 0.8 });
  const deckMat = new THREE.MeshStandardMaterial({ color: '#6E6B64', roughness: 0.82 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#334242', roughness: 0.4, metalness: 0.55 });
  const cableMat = new THREE.LineBasicMaterial({ color: '#4B5756', transparent: true, opacity: 0.72 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(span, 0.45, 2.8), deckMat);
  deck.position.set(cx, 2.15, z);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  for (const oz of [-1.35, 1.35]) {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(span, 0.25, 0.18), concreteMat);
    parapet.position.set(cx, 2.45, z + oz);
    g.add(parapet);
  }

  // Approach ramps to land banks
  for (const side of [-1, 1]) {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.4, 2.6), deckMat);
    ramp.position.set(cx + side * (span * 0.5 + 2.2), 1.6, z);
    ramp.rotation.z = side * -0.18;
    ramp.receiveShadow = true;
    g.add(ramp);
  }

  const pylonOffsets = [-hw * 0.62, hw * 0.62];
  for (const pxOff of pylonOffsets) {
    const px = cx + pxOff;

    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.8, 4.2, 3.6), concreteMat);
    pier.position.set(px, 0.1, z);
    pier.castShadow = true;
    pier.receiveShadow = true;
    g.add(pier);

    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 9.6, 0.5), concreteMat);
      leg.position.set(px, 6.7, z + side * 1.15);
      leg.rotation.x = side * 0.15;
      leg.castShadow = true;
      g.add(leg);
    }

    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 2.15), steelMat);
    crossBeam.position.set(px, 8.2, z);
    g.add(crossBeam);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.5, 1.1), concreteMat);
    cap.position.set(px, 11.4, z);
    g.add(cap);

    const cablePts = [];
    for (let k = 1; k <= 6; k++) {
      const anchorY = 7.2 + k * 0.68;
      const reach = k * 1.25;
      for (const dir of [-1, 1]) {
        for (const oz of [-1.25, 1.25]) {
          cablePts.push(
            new THREE.Vector3(px, anchorY, z + oz * 0.25),
            new THREE.Vector3(px + dir * reach, 2.35, z + oz)
          );
        }
      }
    }
    const cableGeo = new THREE.BufferGeometry().setFromPoints(cablePts);
    g.add(new THREE.LineSegments(cableGeo, cableMat));
  }

  return g;
}

function buildTimberArchBridge(z) {
  const g = new THREE.Group();
  const cx = riverCenterX(z);
  const hw = riverHalfWidth(z);
  const span = hw * 2 + 6.5;

  const timberMat = new THREE.MeshStandardMaterial({ color: '#A97851', roughness: 0.78 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#344140', roughness: 0.48, metalness: 0.55 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: '#DCD5C4', roughness: 0.88 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(span, 0.34, 1.9), timberMat);
  deck.position.set(cx, 1.45, z);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  for (const offsetZ of [-0.92, 0.92]) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(cx - span * 0.48, 0.95, z + offsetZ),
      new THREE.Vector3(cx, 4.4, z + offsetZ),
      new THREE.Vector3(cx + span * 0.48, 0.95, z + offsetZ)
    );
    const arch = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.14, 8, false), steelMat);
    arch.castShadow = true;
    g.add(arch);
  }

  for (const side of [-1, 1]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.0, 2.5), concreteMat);
    pier.position.set(cx + side * (span * 0.47), 0.1, z);
    pier.castShadow = true;
    g.add(pier);
  }

  return g;
}

function buildNorthCauseway(z) {
  const g = new THREE.Group();
  const cx = riverCenterX(z);
  const hw = riverHalfWidth(z);
  const span = hw * 2 + 9.0;

  const stoneMat = new THREE.MeshStandardMaterial({ color: '#DFD8C8', roughness: 0.88 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(span, 0.45, 2.8), stoneMat);
  deck.position.set(cx, 1.38, z);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  for (const offset of [-hw * 0.82, hw * 0.82]) {
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 3.4, 10), stoneMat);
    pier.position.set(cx + offset, -0.35, z);
    pier.castShadow = true;
    g.add(pier);
  }

  return g;
}
