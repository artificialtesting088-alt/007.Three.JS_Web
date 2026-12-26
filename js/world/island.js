import * as THREE from 'three';
import {
  createStoneGrainTexture,
  createTerrainContourTexture,
  createWaterRippleTexture
} from './textures.js';

export const ISLAND_HALF = 25;

/**
 * Meandering regional river centerline X as a function of Z ∈ [-25, +25].
 */
export function riverCenterX(z) {
  return (
    Math.sin(z * 0.115) * 2.45 +
    Math.cos(z * 0.055 + 0.6) * 0.9 -
    0.4
  );
}

/**
 * River half-width widening into a sweeping southern coastal estuary/bay.
 */
export function riverHalfWidth(z) {
  const estuary = THREE.MathUtils.smoothstep(z, 8.0, 24.5) * 8.2;
  const northBend = Math.exp(-Math.pow((z + 11.5) / 4.2, 2)) * 2.1;
  return 2.35 + estuary + northBend + Math.sin(z * 0.19 + 0.9) * 0.35;
}

/**
 * Stepped topographic terrace definitions (used both for meshes and tree/object height queries).
 */
export const NW_TERRACES = [
  { x: -16.8, z: -15.8, rx: 8.6, rz: 7.4, h: 0.55 },
  { x: -17.6, z: -16.8, rx: 6.4, rz: 5.5, h: 1.15 },
  { x: -18.3, z: -17.6, rx: 4.5, rz: 3.9, h: 1.85 },
  { x: -18.9, z: -18.1, rx: 3.0, rz: 2.7, h: 2.55 },
  { x: -19.2, z: -18.5, rx: 1.85, rz: 1.65, h: 3.2 }
];

export const SW_TERRACES = [
  { x: -16.5, z: 13.8, rx: 7.6, rz: 8.2, h: 0.52 },
  { x: -18.0, z: 14.5, rx: 4.9, rz: 5.4, h: 1.15 }
];

export const OFFSHORE_ISLETS = [
  { x: -2.6, z: 17.6, rx: 2.0, rz: 1.35, h: 0.24 },
  { x: -5.4, z: 21.2, rx: 2.4, rz: 1.5, h: 0.28 },
  { x: 0.4, z: 21.8, rx: 1.6, rz: 1.1, h: 0.22 }
];

/**
 * Returns architectural ground elevation (top surface Y) at world (x, z).
 */
export function getTerrainHeight(x, z) {
  // Check offshore islets first
  for (const isl of OFFSHORE_ISLETS) {
    const dx = (x - isl.x) / isl.rx;
    const dz = (z - isl.z) / isl.rz;
    if (dx * dx + dz * dz <= 1.0) return isl.h;
  }

  let y = 0.0;

  // NW stepped mountain range
  for (const t of NW_TERRACES) {
    const dx = (x - t.x) / t.rx;
    const dz = (z - t.z) / t.rz;
    if (dx * dx + dz * dz <= 1.0 && t.h > y) {
      y = t.h;
    }
  }

  // SW forested valley benches
  for (const t of SW_TERRACES) {
    const dx = (x - t.x) / t.rx;
    const dz = (z - t.z) / t.rz;
    if (dx * dx + dz * dz <= 1.0 && t.h > y) {
      y = t.h;
    }
  }

  // East metropolitan civic plateaus
  if (x >= 5.2 && x <= 23.6 && z >= -20.5 && z <= 16.2) {
    y = Math.max(y, 0.14);
  }
  if (x >= 7.8 && x <= 21.2 && z >= 1.5 && z <= 13.5) {
    y = Math.max(y, 0.26);
  }

  return y;
}

/**
 * Build extruded cutaway terrain bank (west or east of the river) on the XZ plane.
 */
function buildBankGeometry(side, depth = 1.25) {
  const half = ISLAND_HALF;
  const steps = 64;
  const shape = new THREE.Shape();

  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const z = -half + (i / steps) * (half * 2);
    const rx = riverCenterX(z);
    const hw = riverHalfWidth(z);
    const edgeX = THREE.MathUtils.clamp(
      side === 'west' ? rx - hw : rx + hw,
      -half + 3.0,
      half - 3.0
    );
    pts.push([edgeX, z]);
  }

  if (side === 'west') {
    shape.moveTo(-half, -half);
    shape.lineTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      shape.lineTo(pts[i][0], pts[i][1]);
    }
    shape.lineTo(-half, half);
    shape.closePath();
  } else {
    shape.moveTo(half, -half);
    shape.lineTo(half, half);
    for (let i = pts.length - 1; i >= 0; i--) {
      shape.lineTo(pts[i][0], pts[i][1]);
    }
    shape.closePath();
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 2,
    curveSegments: 8
  });

  geo.rotateX(Math.PI / 2);
  geo.translate(0, -0.06, 0);

  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    uv.setXY(i, (x + half) / (half * 2), 1 - (z + half) / (half * 2));
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function buildTerraceMesh(spec, mat, baseBottom = 0.0) {
  const geo = new THREE.CylinderGeometry(0.96, 1.0, spec.h - baseBottom, 28);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(spec.x, baseBottom + (spec.h - baseBottom) / 2, spec.z);
  mesh.scale.set(spec.rx, 1, spec.rz);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}

/**
 * Builds the 50×50 regional architectural maquette plinth, watershed delta,
 * stepped mountain terraces, 3 offshore mangrove islets, 3 architectural bridges,
 * and regional electric tram loop.
 */
export function buildIsland() {
  const group = new THREE.Group();
  group.name = 'maquette-island-50';

  const stoneTex = createStoneGrainTexture('#E5DEC9', 256, 8);
  const contourTex = createTerrainContourTexture(512);
  const waterTex = createWaterRippleTexture(256);
  waterTex.repeat.set(8, 12);

  // --- 1. Museum Drafting Table Plinth (50×50 layered cutaway) ---
  const walnutMat = new THREE.MeshStandardMaterial({
    color: '#342F2B',
    roughness: 0.72,
    metalness: 0.08
  });
  const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(52.4, 0.9, 52.4), walnutMat);
  baseFrame.position.y = -3.75;
  baseFrame.receiveShadow = true;
  baseFrame.castShadow = true;
  group.add(baseFrame);

  const brassMat = new THREE.MeshStandardMaterial({
    color: '#B59B69',
    roughness: 0.36,
    metalness: 0.65
  });
  const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(51.2, 0.14, 51.2), brassMat);
  brassTrim.position.y = -3.23;
  group.add(brassTrim);

  const basaltMat = new THREE.MeshStandardMaterial({
    color: '#50524E',
    roughness: 0.94,
    metalness: 0.02
  });
  const basaltLayer = new THREE.Mesh(new THREE.BoxGeometry(50.2, 1.15, 50.2), basaltMat);
  basaltLayer.position.y = -2.6;
  basaltLayer.receiveShadow = true;
  basaltLayer.castShadow = true;
  group.add(basaltLayer);

  const clayMat = new THREE.MeshStandardMaterial({
    color: '#B68663',
    roughness: 0.92,
    metalness: 0.0
  });
  const clayLayer = new THREE.Mesh(new THREE.BoxGeometry(50.2, 0.85, 50.2), clayMat);
  clayLayer.position.y = -1.62;
  clayLayer.receiveShadow = true;
  clayLayer.castShadow = true;
  group.add(clayLayer);

  // River/estuary bed at y = -1.25 (well below water at y = -0.45)
  const riverBedMat = new THREE.MeshStandardMaterial({
    color: '#6C6659',
    roughness: 0.95,
    metalness: 0.0
  });
  const riverBed = new THREE.Mesh(new THREE.BoxGeometry(50.1, 0.14, 50.1), riverBedMat);
  riverBed.position.y = -1.25;
  riverBed.receiveShadow = true;
  group.add(riverBed);

  // --- 2. Animated Regional Water Surface (y = -0.45) ---
  const waterGeo = new THREE.PlaneGeometry(49.8, 49.8, 56, 64);
  waterGeo.rotateX(-Math.PI / 2);
  const waterBasePos = new Float32Array(waterGeo.attributes.position.array);
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#3B7E7A',
    roughness: 0.22,
    metalness: 0.16,
    transparent: true,
    opacity: 0.92,
    map: waterTex
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = -0.45;
  waterMesh.receiveShadow = true;
  group.add(waterMesh);

  // --- 3. Sculpted West & East Cutaway Banks (top y = 0.0) ---
  const groundMat = new THREE.MeshStandardMaterial({
    color: '#D8DEC8',
    map: contourTex,
    roughness: 0.92,
    metalness: 0.0
  });

  const westBank = new THREE.Mesh(buildBankGeometry('west', 1.2), groundMat);
  westBank.receiveShadow = true;
  westBank.castShadow = true;
  group.add(westBank);

  const eastBank = new THREE.Mesh(buildBankGeometry('east', 1.2), groundMat);
  eastBank.receiveShadow = true;
  eastBank.castShadow = true;
  group.add(eastBank);

  // --- 4. Stepped Architectural Topographic Terraces ---
  const terraceMat = new THREE.MeshStandardMaterial({
    color: '#CFCFB8',
    map: stoneTex,
    roughness: 0.9,
    metalness: 0.0
  });
  const swTerraceMat = new THREE.MeshStandardMaterial({
    color: '#C7CEB5',
    map: stoneTex,
    roughness: 0.92,
    metalness: 0.0
  });
  const shoalMat = new THREE.MeshStandardMaterial({
    color: '#D7CEB4',
    roughness: 0.92
  });

  for (const t of NW_TERRACES) {
    group.add(buildTerraceMesh(t, terraceMat, 0.0));
  }

  for (const t of SW_TERRACES) {
    group.add(buildTerraceMesh(t, swTerraceMat, 0.0));
  }

  // 3 Offshore Mangrove Islets in the southern estuary bay
  for (const isl of OFFSHORE_ISLETS) {
    // Sandy submerged shoal collar
    const shoal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.12, 1.28, 0.72, 20),
      shoalMat
    );
    shoal.position.set(isl.x, -0.58, isl.z);
    shoal.scale.set(isl.rx, 1, isl.rz);
    shoal.receiveShadow = true;
    group.add(shoal);

    const top = buildTerraceMesh(isl, swTerraceMat, -0.35);
    group.add(top);
  }

  // East metropolitan civic plateaus
  const eastPlateau = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.14, 37.2), terraceMat);
  eastPlateau.position.set(14.5, 0.07, -2.2);
  eastPlateau.receiveShadow = true;
  eastPlateau.castShadow = true;
  group.add(eastPlateau);

  const seInnerPlateau = new THREE.Mesh(
    new THREE.BoxGeometry(13.6, 0.12, 12.2),
    new THREE.MeshStandardMaterial({ color: '#DCD5C2', map: stoneTex, roughness: 0.88 })
  );
  seInnerPlateau.position.set(14.5, 0.2, 7.5);
  seInnerPlateau.receiveShadow = true;
  seInnerPlateau.castShadow = true;
  group.add(seInnerPlateau);

  // Subtle boulevard arterial strips connecting bridge → metro → campus
  const roadMat = new THREE.MeshStandardMaterial({
    color: '#737067',
    roughness: 0.88
  });
  const eastArterial = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.03, 30.0), roadMat);
  eastArterial.position.set(14.2, 0.275, -0.8);
  eastArterial.receiveShadow = true;
  group.add(eastArterial);

  const crossBoulevard = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.03, 1.2), roadMat);
  crossBoulevard.position.set(12.2, 0.275, 1.5);
  crossBoulevard.receiveShadow = true;
  group.add(crossBoulevard);

  const westHighway = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.03, 1.05), roadMat);
  westHighway.position.set(-8.8, 0.025, 1.5);
  westHighway.receiveShadow = true;
  group.add(westHighway);

  // North-Central Governance Peninsula (circular stone plinth at northern bend)
  const penX = riverCenterX(-11.5);
  const penZ = -11.5;
  const peninsulaBase = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 5.2, 1.35, 28),
    new THREE.MeshStandardMaterial({ color: '#DDD6C5', map: stoneTex, roughness: 0.86 })
  );
  peninsulaBase.position.set(penX, -0.5, penZ);
  peninsulaBase.receiveShadow = true;
  peninsulaBase.castShadow = true;
  group.add(peninsulaBase);

  // --- 5. Wide Regional Electric Transit Loop (CatmullRomCurve3) ---
  const loopPoints = [
    new THREE.Vector3(6.6, 0.24, -14.8),
    new THREE.Vector3(6.2, 0.24, -6.0),
    new THREE.Vector3(6.4, 0.24, 3.0),
    new THREE.Vector3(6.9, 0.24, 12.2),
    new THREE.Vector3(10.5, 0.24, 15.2),
    new THREE.Vector3(18.5, 0.24, 15.0),
    new THREE.Vector3(21.6, 0.24, 10.6),
    new THREE.Vector3(21.8, 0.24, -1.5),
    new THREE.Vector3(21.4, 0.24, -12.8),
    new THREE.Vector3(17.8, 0.24, -16.8),
    new THREE.Vector3(10.5, 0.24, -16.6)
  ];
  const tramCurve = new THREE.CatmullRomCurve3(loopPoints, true, 'catmullrom', 0.42);

  const trackMat = new THREE.MeshStandardMaterial({
    color: '#4F4E48',
    roughness: 0.72,
    metalness: 0.28
  });
  const trackBed = new THREE.Mesh(new THREE.TubeGeometry(tramCurve, 220, 0.24, 6, true), trackMat);
  trackBed.scale.y = 0.28;
  trackBed.position.y = 0.14;
  trackBed.receiveShadow = true;
  group.add(trackBed);

  const railLine = new THREE.Mesh(
    new THREE.TubeGeometry(tramCurve, 220, 0.04, 5, true),
    brassMat
  );
  railLine.position.y = 0.055;
  group.add(railLine);

  // --- 6. Three Architectural River Crossings ---
  group.add(buildCableStayedBridge(1.5));
  group.add(buildTimberArchBridge(7.8));
  group.add(buildNorthCauseway(-11.5));

  // --- 7. Perimeter Architectural Scale Ticks (every 5 units) ---
  const tickMat = new THREE.MeshStandardMaterial({ color: '#C7B691', roughness: 0.5, metalness: 0.45 });
  const tickNS = new THREE.BoxGeometry(0.1, 0.06, 0.65);
  const tickEW = new THREE.BoxGeometry(0.65, 0.06, 0.1);
  for (let i = -20; i <= 20; i += 5) {
    const tN = new THREE.Mesh(tickNS, tickMat);
    tN.position.set(i, -3.17, -25.65);
    group.add(tN);

    const tS = new THREE.Mesh(tickNS, tickMat);
    tS.position.set(i, -3.17, 25.65);
    group.add(tS);

    const tW = new THREE.Mesh(tickEW, tickMat);
    tW.position.set(-25.65, -3.17, i);
    group.add(tW);

    const tE = new THREE.Mesh(tickEW, tickMat);
    tE.position.set(25.65, -3.17, i);
    group.add(tE);
  }

  // Brass North compass pointer on front-left plinth corner
  const northNeedle = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.15, 3), brassMat);
  northNeedle.rotation.x = -Math.PI / 2;
  northNeedle.position.set(-24.2, -3.16, 25.7);
  group.add(northNeedle);

  // Floor shadow catcher far beneath plinth
  const tableMat = new THREE.ShadowMaterial({ opacity: 0.12 });
  const tablePlane = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), tableMat);
  tablePlane.rotation.x = -Math.PI / 2;
  tablePlane.position.y = -4.22;
  tablePlane.receiveShadow = true;
  group.add(tablePlane);

  // Smooth ESG interpolation colors
  const waterDirty = new THREE.Color('#6D5D4B');
  const waterClean = new THREE.Color('#2B8A82');
  const groundDry = new THREE.Color('#D8CEB6');
  const groundLush = new THREE.Color('#C1D1B2');
  const targetWater = new THREE.Color();
  const targetGround = new THREE.Color();

  function update(time, dt, esgState) {
    const eNorm = esgState.eScore / 100;
    const restNorm = esgState.params.restoration / 100;

    targetWater.copy(waterDirty).lerp(waterClean, THREE.MathUtils.smoothstep(restNorm, 0.1, 0.92));
    waterMat.color.lerp(targetWater, Math.min(1, dt * 3.0));
    waterMat.roughness = THREE.MathUtils.lerp(waterMat.roughness, 0.44 - restNorm * 0.28, dt * 3.0);

    targetGround.copy(groundDry).lerp(groundLush, eNorm);
    groundMat.color.lerp(targetGround, Math.min(1, dt * 2.5));

    waterTex.offset.y = -time * 0.04;
    waterTex.offset.x = Math.sin(time * 0.2) * 0.015;

    const pos = waterGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = waterBasePos[i * 3];
      const z = waterBasePos[i * 3 + 2];
      const wave =
        Math.sin(x * 0.48 + time * 1.35) * 0.042 +
        Math.cos(z * 0.42 - time * 1.55) * 0.036;
      pos.setY(i, wave);
    }
    pos.needsUpdate = true;
    waterGeo.computeVertexNormals();
  }

  return { group, tramCurve, getTerrainHeight, update };
}

/**
 * Grand Cable-Stayed Regional Bridge at z = 1.5 with twin A-frame pylons & steel stay cables.
 */
function buildCableStayedBridge(z) {
  const g = new THREE.Group();
  const cx = riverCenterX(z);
  const hw = riverHalfWidth(z);
  const span = hw * 2 + 4.4;

  const concreteMat = new THREE.MeshStandardMaterial({ color: '#E8E2D2', roughness: 0.8 });
  const deckMat = new THREE.MeshStandardMaterial({ color: '#6E6B64', roughness: 0.82 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#334242', roughness: 0.4, metalness: 0.55 });
  const cableMat = new THREE.LineBasicMaterial({ color: '#4B5756', transparent: true, opacity: 0.72 });

  // Roadway deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(span, 0.26, 1.85), deckMat);
  deck.position.set(cx, 0.62, z);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  // Subtle side parapets
  for (const oz of [-0.88, 0.88]) {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(span, 0.16, 0.12), concreteMat);
    parapet.position.set(cx, 0.78, z + oz);
    g.add(parapet);
  }

  // Twin A-frame pylons sitting on river piers
  const pylonOffsets = [-hw * 0.62, hw * 0.62];
  for (const pxOff of pylonOffsets) {
    const px = cx + pxOff;

    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 2.45), concreteMat);
    pier.position.set(px, -0.35, z);
    pier.castShadow = true;
    pier.receiveShadow = true;
    g.add(pier);

    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.9, 0.28), concreteMat);
      leg.position.set(px, 2.85, z + side * 0.68);
      leg.rotation.x = side * 0.15;
      leg.castShadow = true;
      g.add(leg);
    }

    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 1.35), steelMat);
    crossBeam.position.set(px, 3.65, z);
    g.add(crossBeam);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.3, 0.72), concreteMat);
    cap.position.set(px, 5.2, z);
    g.add(cap);

    // Stay cables fanning down to deck
    const cablePts = [];
    for (let k = 1; k <= 5; k++) {
      const anchorY = 3.25 + k * 0.36;
      const reach = k * 0.72;
      for (const dir of [-1, 1]) {
        for (const oz of [-0.82, 0.82]) {
          cablePts.push(
            new THREE.Vector3(px, anchorY, z + oz * 0.22),
            new THREE.Vector3(px + dir * reach, 0.72, z + oz)
          );
        }
      }
    }
    const cableGeo = new THREE.BufferGeometry().setFromPoints(cablePts);
    g.add(new THREE.LineSegments(cableGeo, cableMat));
  }

  return g;
}

/**
 * Timber & steel pedestrian arch footbridge linking E2 sanctuary & S1 waterfront.
 */
function buildTimberArchBridge(z) {
  const g = new THREE.Group();
  const cx = riverCenterX(z);
  const hw = riverHalfWidth(z);
  const span = hw * 2 + 2.4;

  const timberMat = new THREE.MeshStandardMaterial({ color: '#A97851', roughness: 0.78 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#344140', roughness: 0.48, metalness: 0.55 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: '#DCD5C4', roughness: 0.88 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(span, 0.2, 1.25), timberMat);
  deck.position.set(cx, 0.42, z);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  for (const offsetZ of [-0.6, 0.6]) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(cx - span * 0.48, 0.14, z + offsetZ),
      new THREE.Vector3(cx, 1.95, z + offsetZ),
      new THREE.Vector3(cx + span * 0.48, 0.14, z + offsetZ)
    );
    const arch = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.085, 8, false), steelMat);
    arch.castShadow = true;
    g.add(arch);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(span, 0.06, 0.06), steelMat);
    rail.position.set(cx, 0.86, z + offsetZ);
    g.add(rail);
  }

  for (const side of [-1, 1]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 1.6), concreteMat);
    pier.position.set(cx + side * (span * 0.46), -0.32, z);
    pier.castShadow = true;
    g.add(pier);
  }

  return g;
}

/**
 * Northern Stone Causeway Viaduct connecting the Governance Peninsula to both banks.
 */
function buildNorthCauseway(z) {
  const g = new THREE.Group();
  const cx = riverCenterX(z);
  const hw = riverHalfWidth(z);
  const span = hw * 2 + 4.0;

  const stoneMat = new THREE.MeshStandardMaterial({ color: '#DFD8C8', roughness: 0.88 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(span, 0.28, 1.75), stoneMat);
  deck.position.set(cx, 0.2, z);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  for (const offset of [-hw * 0.82, hw * 0.82]) {
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 1.5, 10), stoneMat);
    pier.position.set(cx + offset, -0.58, z);
    pier.castShadow = true;
    g.add(pier);
  }

  return g;
}
