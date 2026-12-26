import * as THREE from 'three';
import {
  createStoneGrainTexture,
  createTerrainContourTexture,
  createWaterRippleTexture
} from './textures.js';

/**
 * Helper to create a gently meandering river center X coordinate as a function of Z.
 * Channel spans from z = -8 to z = +8.
 */
export function riverCenterX(z) {
  return Math.sin(z * 0.24) * 0.95 + Math.cos(z * 0.11) * 0.25 - 0.15;
}

export function riverHalfWidth(z) {
  // Wider estuary in the south (z > 3) for the green port
  const estuary = THREE.MathUtils.smoothstep(z, 2.0, 7.8) * 1.15;
  return 1.35 + estuary + Math.sin(z * 0.35 + 1.1) * 0.16;
}

/**
 * Build an extruded cutaway bank shape (west or east of the river) on the XZ plane.
 */
function buildBankGeometry(side, height = 0.55) {
  const half = 7.8;
  const steps = 36;
  const shape = new THREE.Shape();

  // Shape lives in (x, y) where y maps to -z after rotateX(-PI/2)
  // So z = -y -> use local coords (x, z) and rotateX(PI/2) downward!
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const z = -half + (i / steps) * (half * 2);
    const rx = riverCenterX(z);
    const hw = riverHalfWidth(z);
    pts.push([side === 'west' ? rx - hw : rx + hw, z]);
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
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 8
  });

  // Rotate so shape (x, y) maps to world (x, z), and extrusion goes downward to y = -height
  geo.rotateX(Math.PI / 2);
  // Top face sits at y = 0.035 (bevel); nudge down so flat top sits at y = 0.0
  geo.translate(0, -0.035, 0);

  // Remap UVs to island world coordinates (0..1) so contour texture spans cleanly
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

/**
 * Builds the cutaway architectural maquette island, geological strata plinth,
 * animated river water, timber footbridge, tram rail loop, and perimeter drafting ticks.
 */
export function buildIsland() {
  const group = new THREE.Group();
  group.name = 'maquette-island';

  const stoneTex = createStoneGrainTexture('#E5DEC9', 256, 4);
  const contourTex = createTerrainContourTexture(512);
  const waterTex = createWaterRippleTexture(256);

  // --- 1. Museum Drafting Table Plinth (layered geological cutaway) ---
  // Dark walnut / deep slate museum base collar
  const walnutMat = new THREE.MeshStandardMaterial({
    color: '#342F2B',
    roughness: 0.72,
    metalness: 0.08
  });
  const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.42, 16.6), walnutMat);
  baseFrame.position.y = -2.02;
  baseFrame.receiveShadow = true;
  baseFrame.castShadow = true;
  group.add(baseFrame);

  // Subtle brass plinth trim band
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#B59B69',
    roughness: 0.36,
    metalness: 0.65
  });
  const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(16.12, 0.055, 16.12), brassMat);
  brassTrim.position.y = -1.78;
  group.add(brassTrim);

  // Deep basalt bedrock stratum
  const basaltMat = new THREE.MeshStandardMaterial({
    color: '#50524E',
    roughness: 0.94,
    metalness: 0.02
  });
  const basaltLayer = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.68, 15.6), basaltMat);
  basaltLayer.position.y = -1.42;
  basaltLayer.receiveShadow = true;
  basaltLayer.castShadow = true;
  group.add(basaltLayer);

  // Terracotta / sedimentary clay stratum
  const clayMat = new THREE.MeshStandardMaterial({
    color: '#B68663',
    roughness: 0.92,
    metalness: 0.0
  });
  const clayLayer = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.54, 15.6), clayMat);
  clayLayer.position.y = -0.82;
  clayLayer.receiveShadow = true;
  clayLayer.castShadow = true;
  group.add(clayLayer);

  // River bed (sits cleanly at y = -0.55, well below water at y = -0.22)
  const riverBedMat = new THREE.MeshStandardMaterial({
    color: '#6F685B',
    roughness: 0.95,
    metalness: 0.0
  });
  const riverBed = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.06, 15.6), riverBedMat);
  riverBed.position.y = -0.58;
  riverBed.receiveShadow = true;
  group.add(riverBed);

  // --- 2. Animated River Water Plane (y = -0.22) ---
  const waterGeo = new THREE.PlaneGeometry(15.48, 15.48, 36, 48);
  waterGeo.rotateX(-Math.PI / 2);
  const waterBasePos = new Float32Array(waterGeo.attributes.position.array);
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#3B7E7A',
    roughness: 0.22,
    metalness: 0.14,
    transparent: true,
    opacity: 0.9,
    map: waterTex
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = -0.22;
  waterMesh.receiveShadow = true;
  group.add(waterMesh);

  // --- 3. Sculpted West & East Terrain Banks (top y = 0.0) ---
  const groundMat = new THREE.MeshStandardMaterial({
    color: '#D8DEC8',
    map: contourTex,
    roughness: 0.92,
    metalness: 0.0
  });

  const westBank = new THREE.Mesh(buildBankGeometry('west', 0.56), groundMat);
  westBank.receiveShadow = true;
  westBank.castShadow = true;
  group.add(westBank);

  const eastBank = new THREE.Mesh(buildBankGeometry('east', 0.56), groundMat);
  eastBank.receiveShadow = true;
  eastBank.castShadow = true;
  group.add(eastBank);

  // Subtle elevated architectural terrace ridge in NW for Wind Turbines (E1)
  const terraceMat = new THREE.MeshStandardMaterial({
    color: '#CFCFB8',
    map: stoneTex,
    roughness: 0.9,
    metalness: 0.0
  });
  const ridge1 = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.3, 0.36, 20), terraceMat);
  ridge1.position.set(-4.9, 0.18, -3.5);
  ridge1.scale.set(1.05, 1, 0.92);
  ridge1.receiveShadow = true;
  ridge1.castShadow = true;
  group.add(ridge1);

  const ridge2 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.35, 0.32, 18), terraceMat);
  ridge2.position.set(-5.3, 0.52, -3.9);
  ridge2.receiveShadow = true;
  ridge2.castShadow = true;
  group.add(ridge2);

  // Gentle east civic plateau under S1/S2
  const eastPlateau = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.08, 10.6), terraceMat);
  eastPlateau.position.set(3.8, 0.04, 0.1);
  eastPlateau.receiveShadow = true;
  eastPlateau.castShadow = true;
  group.add(eastPlateau);

  // --- 4. Closed Architectural Transit / Tram Loop (CatmullRomCurve3) ---
  const loopPoints = [
    new THREE.Vector3(2.05, 0.1, -0.6),
    new THREE.Vector3(2.2, 0.1, 1.8),
    new THREE.Vector3(2.65, 0.1, 4.35),
    new THREE.Vector3(4.65, 0.1, 4.55),
    new THREE.Vector3(5.65, 0.1, 2.5),
    new THREE.Vector3(5.55, 0.1, -0.6),
    new THREE.Vector3(4.95, 0.1, -3.8),
    new THREE.Vector3(2.85, 0.1, -4.1),
    new THREE.Vector3(1.95, 0.1, -2.5)
  ];
  const tramCurve = new THREE.CatmullRomCurve3(loopPoints, true, 'catmullrom', 0.45);

  const trackMat = new THREE.MeshStandardMaterial({
    color: '#5B5952',
    roughness: 0.75,
    metalness: 0.25
  });
  const trackBed = new THREE.Mesh(new THREE.TubeGeometry(tramCurve, 120, 0.14, 6, true), trackMat);
  trackBed.scale.y = 0.25;
  trackBed.position.y = 0.085;
  trackBed.receiveShadow = true;
  group.add(trackBed);

  // Inner brass rail line
  const railLine = new THREE.Mesh(
    new THREE.TubeGeometry(tramCurve, 120, 0.024, 5, true),
    brassMat
  );
  railLine.position.y = 0.045;
  group.add(railLine);

  // --- 5. Timber & Steel Pedestrian Arch Footbridge across the River ---
  const bridgeGroup = buildBridge(0.2);
  group.add(bridgeGroup);

  // Subtle North-Side Governance Service Causeway
  const causeway = buildCauseway(-3.2);
  group.add(causeway);

  // --- 6. Perimeter Architectural Scale Ticks on the Plinth Frame ---
  const tickMat = new THREE.MeshStandardMaterial({ color: '#C7B691', roughness: 0.5, metalness: 0.4 });
  const tickGeo = new THREE.BoxGeometry(0.04, 0.03, 0.26);
  const tickGeoSide = new THREE.BoxGeometry(0.26, 0.03, 0.04);
  for (let i = -6; i <= 6; i += 2) {
    const tN = new THREE.Mesh(tickGeo, tickMat);
    tN.position.set(i, -1.79, -8.16);
    group.add(tN);

    const tS = new THREE.Mesh(tickGeo, tickMat);
    tS.position.set(i, -1.79, 8.16);
    group.add(tS);

    const tW = new THREE.Mesh(tickGeoSide, tickMat);
    tW.position.set(-8.16, -1.79, i);
    group.add(tW);

    const tE = new THREE.Mesh(tickGeoSide, tickMat);
    tE.position.set(8.16, -1.79, i);
    group.add(tE);
  }

  // Compass pin (small brass arrow pointing North / -Z on the front-left plinth corner)
  const northNeedle = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.44, 3), brassMat);
  northNeedle.rotation.x = -Math.PI / 2;
  northNeedle.position.set(-7.6, -1.77, 8.18);
  group.add(northNeedle);

  // Color targets for smooth ESG state interpolation
  const waterDirty = new THREE.Color('#6D5D4B');
  const waterClean = new THREE.Color('#2E8B82');
  const groundDry = new THREE.Color('#D8CEB6');
  const groundLush = new THREE.Color('#C3D1B4');
  const targetWater = new THREE.Color();
  const targetGround = new THREE.Color();

  // Floor shadow catcher far beneath plinth (subtle museum table shadow)
  const tableMat = new THREE.ShadowMaterial({ opacity: 0.14 });
  const tablePlane = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), tableMat);
  tablePlane.rotation.x = -Math.PI / 2;
  tablePlane.position.y = -2.23;
  tablePlane.receiveShadow = true;
  group.add(tablePlane);

  function update(time, dt, esgState) {
    const eNorm = esgState.eScore / 100;
    const restNorm = esgState.params.restoration / 100;

    // Smooth water clarity & ground lushness
    targetWater.copy(waterDirty).lerp(waterClean, THREE.MathUtils.smoothstep(restNorm, 0.1, 0.92));
    waterMat.color.lerp(targetWater, Math.min(1, dt * 3.0));
    waterMat.roughness = THREE.MathUtils.lerp(waterMat.roughness, 0.45 - restNorm * 0.28, dt * 3.0);

    targetGround.copy(groundDry).lerp(groundLush, eNorm);
    groundMat.color.lerp(targetGround, Math.min(1, dt * 2.5));

    // Gentle flowing ripple animation
    waterTex.offset.y = -time * 0.055;
    waterTex.offset.x = Math.sin(time * 0.25) * 0.02;

    const pos = waterGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = waterBasePos[i * 3];
      const z = waterBasePos[i * 3 + 2];
      const wave =
        Math.sin(x * 1.4 + time * 1.6) * 0.018 +
        Math.cos(z * 1.15 - time * 1.9) * 0.016;
      pos.setY(i, wave);
    }
    pos.needsUpdate = true;
    waterGeo.computeVertexNormals();
  }

  return { group, tramCurve, update };
}

function buildBridge(z) {
  const g = new THREE.Group();
  const cx = riverCenterX(z);
  const hw = riverHalfWidth(z);
  const span = hw * 2 + 1.05;

  const timberMat = new THREE.MeshStandardMaterial({
    color: '#A97851',
    roughness: 0.78,
    metalness: 0.02
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: '#344140',
    roughness: 0.48,
    metalness: 0.55
  });
  const concreteMat = new THREE.MeshStandardMaterial({
    color: '#DCD5C4',
    roughness: 0.88
  });

  // Curved deck using extruded arch profile
  const deckGeo = new THREE.BoxGeometry(span, 0.14, 0.92);
  const deck = new THREE.Mesh(deckGeo, timberMat);
  deck.position.set(cx, 0.24, z);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  // Twin steel side arch ribs
  for (const offsetZ of [-0.44, 0.44]) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(cx - span * 0.48, 0.06, z + offsetZ),
      new THREE.Vector3(cx, 1.05, z + offsetZ),
      new THREE.Vector3(cx + span * 0.48, 0.06, z + offsetZ)
    );
    const arch = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.055, 8, false), steelMat);
    arch.castShadow = true;
    g.add(arch);

    // Handrail
    const rail = new THREE.Mesh(new THREE.BoxGeometry(span, 0.04, 0.04), steelMat);
    rail.position.set(cx, 0.52, z + offsetZ);
    g.add(rail);

    // Vertical hanger rods
    for (let i = -2; i <= 2; i++) {
      const px = cx + i * (span * 0.16);
      const t = (px - (cx - span * 0.48)) / (span * 0.96);
      const topY = curve.getPoint(THREE.MathUtils.clamp(t, 0, 1)).y;
      const rodH = Math.max(0.1, topY - 0.24);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, rodH, 6), steelMat);
      rod.position.set(px, 0.24 + rodH / 2, z + offsetZ);
      g.add(rod);
    }
  }

  // Abutment piers
  for (const side of [-1, 1]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.6, 1.15), concreteMat);
    pier.position.set(cx + side * (span * 0.47), -0.05, z);
    pier.receiveShadow = true;
    pier.castShadow = true;
    g.add(pier);
  }

  return g;
}

function buildCauseway(z) {
  const g = new THREE.Group();
  const cx = riverCenterX(z);
  const hw = riverHalfWidth(z);
  const span = hw * 2 + 1.0;

  const stoneMat = new THREE.MeshStandardMaterial({
    color: '#DFD8C8',
    roughness: 0.88
  });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(span, 0.16, 1.15), stoneMat);
  deck.position.set(cx, 0.11, z);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  // Twin low piers resting into river bed
  for (const side of [-0.55, 0.55]) {
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.72, 10), stoneMat);
    pier.position.set(cx + side, -0.26, z);
    pier.castShadow = true;
    g.add(pier);
  }

  return g;
}
