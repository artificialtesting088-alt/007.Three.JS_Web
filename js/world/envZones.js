import * as THREE from 'three';
import {
  createStoneGrainTexture,
  createSolarCellTexture,
  createSmokePuffTexture
} from './textures.js';
import {
  riverCenterX,
  riverHalfWidth,
  OFFSHORE_ISLETS,
  getTerrainHeight
} from './island.js';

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

function addHitProxy(group, zoneId, size, offset) {
  const geo = new THREE.BoxGeometry(size[0], size[1], size[2]);
  const mat = new THREE.MeshBasicMaterial({ visible: false });
  const proxy = new THREE.Mesh(geo, mat);
  proxy.position.set(offset[0], offset[1], offset[2]);
  proxy.userData.zoneId = zoneId;
  group.add(proxy);
}

/**
 * Expanded 50×50 Environmental Zones:
 * - E1: Regional Energy Corridor (power complex + 4 stacks + 75 smoke sprites, BESS & H2 tanks,
 *       9 ridge wind turbines + 3 offshore bay wind turbines, 48-array solar park, transmission pylons)
 * - E2: 650-Tree Ecological Sanctuary & Watershed (conifers, broadleafs, mangroves on banks & islets,
 *       wetland retention terraces, canopy watchtower & timber boardwalk)
 */
export function buildEnvZones() {
  const group = new THREE.Group();
  group.name = 'env-zones-50';

  const stoneTex = createStoneGrainTexture('#DFD9C8', 256, 3);
  const solarTex = createSolarCellTexture(256);
  const smokeTex = createSmokePuffTexture(128);

  // =========================================================================
  // ZONE E1: Regional Energy Corridor (NW Highlands & Valley)
  // =========================================================================
  const e1Group = new THREE.Group();
  e1Group.name = 'zone-E1';
  e1Group.userData.zoneId = 'E1';
  group.add(e1Group);

  const concreteMat = new THREE.MeshStandardMaterial({
    color: '#CFC8B6',
    map: stoneTex,
    roughness: 0.9
  });
  const stackBandMat = new THREE.MeshStandardMaterial({
    color: '#B85B3B',
    roughness: 0.72
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: '#465250',
    roughness: 0.45,
    metalness: 0.48
  });

  // Main turbine hall & adjacent legacy industrial buildings
  const hall1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.9, 3.2), concreteMat);
  hall1.position.set(-10.2, 0.95, -7.8);
  hall1.castShadow = true;
  hall1.receiveShadow = true;
  hall1.userData.zoneId = 'E1';
  e1Group.add(hall1);

  const hall2 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.45, 2.5), concreteMat);
  hall2.position.set(-10.8, 0.72, -11.4);
  hall2.castShadow = true;
  hall2.receiveShadow = true;
  hall2.userData.zoneId = 'E1';
  e1Group.add(hall2);

  for (let i = -2; i <= 2; i++) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.3, 2.8), steelMat);
    cap.position.set(-10.2 + i * 1.0, 2.02, -7.8);
    cap.castShadow = true;
    e1Group.add(cap);
  }

  // Twin hyperbolic cooling domes
  for (const [dx, dz] of [[-7.2, -11.8], [-5.2, -11.2]]) {
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 1.15, 2.8, 18),
      concreteMat
    );
    tower.position.set(dx, 1.4, dz);
    tower.castShadow = true;
    tower.receiveShadow = true;
    tower.userData.zoneId = 'E1';
    e1Group.add(tower);
  }

  // 4 Tall banded industrial smokestacks
  const stackTops = [];
  const stackPositions = [
    [-11.8, -8.5, 5.2],
    [-10.4, -7.6, 4.7],
    [-9.0, -8.2, 4.3],
    [-11.1, -11.5, 3.8]
  ];
  for (const [sx, sz, sh] of stackPositions) {
    const baseY = sh > 4.0 ? 1.85 : 1.4;
    const stack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.42, sh, 16),
      concreteMat
    );
    stack.position.set(sx, baseY + sh / 2, sz);
    stack.castShadow = true;
    stack.receiveShadow = true;
    stack.userData.zoneId = 'E1';
    e1Group.add(stack);

    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.275, 0.295, 0.36, 16),
      stackBandMat
    );
    band.position.set(sx, baseY + sh * 0.78, sz);
    e1Group.add(band);

    stackTops.push(new THREE.Vector3(sx, baseY + sh + 0.14, sz));
  }

  // 75-sprite matte smoke pool rising from the 4 smokestacks
  const smokePool = [];
  const smokeCount = 75;
  for (let i = 0; i < smokeCount; i++) {
    const sMat = new THREE.SpriteMaterial({
      map: smokeTex,
      color: '#6C665E',
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    const sprite = new THREE.Sprite(sMat);
    const origin = stackTops[i % stackTops.length];
    sprite.position.copy(origin);
    e1Group.add(sprite);
    smokePool.push({
      sprite,
      origin,
      phase: i / smokeCount,
      driftAngle: (i * 1.37) % (Math.PI * 2),
      speed: 0.18 + (i % 6) * 0.025
    });
  }

  // Clean Energy Storage (12 BESS containers + 3 green hydrogen spheres)
  const batteryMat = new THREE.MeshStandardMaterial({
    color: '#F2EFE6',
    roughness: 0.55,
    metalness: 0.12
  });
  const batteryAccentMat = new THREE.MeshStandardMaterial({
    color: '#2D5A43',
    roughness: 0.6
  });
  const cleanStorageGroup = new THREE.Group();
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 6; c++) {
      const ux = -14.2 + c * 0.92;
      const uz = -4.2 - r * 1.95;
      const unit = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 1.45), batteryMat);
      unit.position.set(ux, 0.36, uz);
      unit.castShadow = true;
      unit.receiveShadow = true;
      unit.userData.zoneId = 'E1';
      cleanStorageGroup.add(unit);

      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 1.1), batteryAccentMat);
      strip.position.set(ux, 0.62, uz);
      cleanStorageGroup.add(strip);
    }
  }
  // 3 Green hydrogen spheres
  const h2Mat = new THREE.MeshStandardMaterial({ color: '#EAE6DA', roughness: 0.32, metalness: 0.25 });
  for (let i = 0; i < 3; i++) {
    const sph = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 14), h2Mat);
    sph.position.set(-7.2, 0.72, -3.5 - i * 1.85);
    sph.castShadow = true;
    cleanStorageGroup.add(sph);
  }
  e1Group.add(cleanStorageGroup);

  // 12 Articulated Wind Turbines (9 onshore on NW mountain terraces + 3 offshore in bay)
  const turbineMat = new THREE.MeshStandardMaterial({
    color: '#F5F2EA',
    roughness: 0.42,
    metalness: 0.08
  });
  const hubAccentMat = new THREE.MeshStandardMaterial({
    color: '#2D5A43',
    roughness: 0.5
  });
  const turbines = [];
  const turbineSpecs = [
    // NW Highland Ridge (onshore)
    { x: -19.2, z: -18.5, h: 5.4, scale: 1.05, phase: 0.0 },
    { x: -20.5, z: -15.8, h: 5.0, scale: 0.98, phase: 1.1 },
    { x: -16.8, z: -19.4, h: 4.9, scale: 0.96, phase: 2.3 },
    { x: -17.4, z: -14.2, h: 4.7, scale: 0.92, phase: 3.1 },
    { x: -14.6, z: -17.2, h: 4.8, scale: 0.92, phase: 0.7 },
    { x: -22.2, z: -12.6, h: 4.5, scale: 0.88, phase: 2.8 },
    { x: -19.0, z: -11.4, h: 4.4, scale: 0.86, phase: 4.1 },
    { x: -13.0, z: -20.2, h: 4.6, scale: 0.9, phase: 1.6 },
    { x: -21.8, z: -20.5, h: 5.2, scale: 1.0, phase: 5.0 },
    // Offshore Monopile Array (southern bay water)
    { x: -0.6, z: 16.5, h: 5.6, scale: 1.05, phase: 0.4, offshore: true },
    { x: -3.2, z: 22.8, h: 5.6, scale: 1.05, phase: 2.1, offshore: true },
    { x: 1.4, z: 23.4, h: 5.6, scale: 1.05, phase: 4.0, offshore: true }
  ];

  for (const spec of turbineSpecs) {
    const baseY = spec.offshore ? -0.45 : getTerrainHeight(spec.x, spec.z);
    const tGroup = new THREE.Group();
    tGroup.position.set(spec.x, baseY, spec.z);
    tGroup.rotation.y = Math.PI * 0.24;

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(spec.offshore ? 0.36 : 0.48, spec.offshore ? 0.42 : 0.58, spec.offshore ? 1.0 : 0.18, 14),
      spec.offshore ? new THREE.MeshStandardMaterial({ color: '#D2A138', roughness: 0.5 }) : concreteMat
    );
    pad.position.y = spec.offshore ? -0.15 : 0.09;
    pad.receiveShadow = true;
    tGroup.add(pad);

    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.22, spec.h, 12),
      turbineMat
    );
    mast.position.y = spec.h / 2 + 0.1;
    mast.castShadow = true;
    mast.userData.zoneId = 'E1';
    tGroup.add(mast);

    const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.78), turbineMat);
    nacelle.position.set(0, spec.h + 0.12, -0.08);
    nacelle.castShadow = true;
    tGroup.add(nacelle);

    const rotor = new THREE.Group();
    rotor.position.set(0, spec.h + 0.12, 0.34);
    rotor.rotation.z = spec.phase;

    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 10), hubAccentMat);
    spinner.rotation.x = Math.PI / 2;
    spinner.position.z = 0.1;
    rotor.add(spinner);

    for (let b = 0; b < 3; b++) {
      const bladePivot = new THREE.Group();
      bladePivot.rotation.z = (b * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 2.05 * spec.scale, 0.04),
        turbineMat
      );
      blade.position.y = 1.02 * spec.scale;
      blade.rotation.y = 0.18;
      blade.castShadow = true;
      bladePivot.add(blade);
      rotor.add(bladePivot);
    }

    tGroup.add(rotor);
    e1Group.add(tGroup);
    turbines.push(rotor);
  }

  // Utility-Scale Solar Photovoltaic Park (48 tilted panel arrays — 6 rows × 8 cols)
  const solarPanelMat = new THREE.MeshStandardMaterial({
    map: solarTex,
    roughness: 0.28,
    metalness: 0.35
  });
  const solarPanels = [];
  const solarGeo = new THREE.BoxGeometry(1.55, 0.055, 0.92);
  const standGeo = new THREE.CylinderGeometry(0.04, 0.048, 0.42, 6);

  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 8; col++) {
      const px = -22.2 + col * 1.82;
      const pz = -1.2 - row * 1.28;
      if (px > -7.8) continue;
      const py = getTerrainHeight(px, pz);

      const holder = new THREE.Group();
      holder.position.set(px, py + 0.02, pz);

      const stand = new THREE.Mesh(standGeo, steelMat);
      stand.position.y = 0.2;
      holder.add(stand);

      const panel = new THREE.Mesh(solarGeo, solarPanelMat);
      panel.position.y = 0.42;
      panel.rotation.x = 0.42;
      panel.castShadow = true;
      panel.receiveShadow = true;
      panel.userData.zoneId = 'E1';
      holder.add(panel);

      e1Group.add(holder);
      solarPanels.push({ holder, threshold: (row * 8 + col) / 56 });
    }
  }

  // 4 High-voltage transmission pylons carrying power toward the central basin
  const pylonPts = [
    new THREE.Vector3(-8.2, 0.0, -5.0),
    new THREE.Vector3(-6.2, 0.0, -2.5),
    new THREE.Vector3(-4.5, 0.0, 0.2),
    new THREE.Vector3(-3.8, 0.0, 2.8)
  ];
  const lineMat = new THREE.LineBasicMaterial({ color: '#465250', transparent: true, opacity: 0.5 });
  for (let i = 0; i < pylonPts.length; i++) {
    const pt = pylonPts[i];
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 3.2, 4), steelMat);
    mast.position.set(pt.x, 1.6, pt.z);
    mast.castShadow = true;
    e1Group.add(mast);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.08), steelMat);
    arm.position.set(pt.x, 2.9, pt.z);
    e1Group.add(arm);

    if (i < pylonPts.length - 1) {
      const next = pylonPts[i + 1];
      for (const ox of [-0.55, 0.55]) {
        const c = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(pt.x + ox, 2.9, pt.z),
          new THREE.Vector3((pt.x + next.x) * 0.5 + ox, 2.45, (pt.z + next.z) * 0.5),
          new THREE.Vector3(next.x + ox, 2.9, next.z)
        );
        const geo = new THREE.BufferGeometry().setFromPoints(c.getPoints(12));
        e1Group.add(new THREE.Line(geo, lineMat));
      }
    }
  }

  addHitProxy(e1Group, 'E1', [18.5, 8.0, 19.0], [-14.0, 3.8, -11.5]);

  // =========================================================================
  // ZONE E2: 650-Tree Ecological Sanctuary & Watershed
  // =========================================================================
  const e2Group = new THREE.Group();
  e2Group.name = 'zone-E2';
  e2Group.userData.zoneId = 'E2';
  group.add(e2Group);

  const rng = mulberry32(202607);

  // Exclusion helper so trees never clip into buildings, solar park, roads, or river
  function isClearForLandTree(x, z) {
    if (x < -23.8 || x > 23.8 || z < -23.8 || z > 23.8) return false;
    const rx = riverCenterX(z);
    const hw = riverHalfWidth(z);
    if (Math.abs(x - rx) < hw + 0.75) return false;
    // West solar park & thermal plant exclusion
    if (x >= -23.2 && x <= -5.0 && z >= -13.5 && z <= 0.2) return false;
    // NW turbine tight pads exclusion
    for (const ts of turbineSpecs) {
      if (!ts.offshore && Math.hypot(x - ts.x, z - ts.z) < 1.55) return false;
    }
    // Cross highways & bridges
    if (Math.abs(z - 1.5) < 1.6 && x > -15.5 && x < 21.0) return false;
    if (Math.abs(z - 7.8) < 1.5 && Math.abs(x - rx) < hw + 3.5) return false;
    if (Math.abs(z + 11.5) < 1.6 && Math.abs(x - rx) < hw + 5.0) return false;
    // East metro dense buildings & roads exclusion
    if (x >= 5.2 && x <= 23.0 && z >= -18.5 && z <= 16.0) return false;
    // South port quay exclusion
    if (x >= 3.0 && x <= 16.5 && z >= 15.0 && z <= 24.5) return false;
    return true;
  }

  const coniferSpecs = [];
  const broadleafSpecs = [];
  const mangroveSpecs = [];

  // 1. ~310 Tiered Highland Conifers (SW forest hills + NW upper slopes + northern fringe)
  let guard = 0;
  while (coniferSpecs.length < 310 && guard < 3500) {
    guard++;
    const pick = rng();
    let tx, tz;
    if (pick < 0.62) {
      tx = -23.5 + rng() * 19.5;
      tz = 3.2 + rng() * 19.5;
    } else if (pick < 0.9) {
      tx = -23.5 + rng() * 18.0;
      tz = -23.5 + rng() * 12.0;
    } else {
      tx = 6.0 + rng() * 17.0;
      tz = -23.5 + rng() * 5.0;
    }
    if (!isClearForLandTree(tx, tz)) continue;
    coniferSpecs.push({
      x: tx,
      y: getTerrainHeight(tx, tz),
      z: tz,
      scale: 0.78 + rng() * 0.85,
      rot: rng() * Math.PI * 2,
      threshold: rng() * 0.82
    });
  }

  // 2. ~210 Broadleaf Trees (SW lower valley + East river park belt + outer southern peninsula)
  guard = 0;
  while (broadleafSpecs.length < 210 && guard < 3500) {
    guard++;
    const pick = rng();
    let tx, tz;
    if (pick < 0.65) {
      tx = -22.5 + rng() * 18.5;
      tz = 3.2 + rng() * 17.0;
    } else if (pick < 0.85) {
      // Lush eastern riverfront green belt
      tz = -22.0 + rng() * 35.0;
      const rx = riverCenterX(tz);
      const hw = riverHalfWidth(tz);
      tx = rx + hw + 0.95 + rng() * 1.4;
      if (tx > 5.4) continue;
    } else {
      tx = 16.5 + rng() * 7.0;
      tz = 16.8 + rng() * 6.5;
    }
    if (!isClearForLandTree(tx, tz)) continue;
    broadleafSpecs.push({
      x: tx,
      y: getTerrainHeight(tx, tz),
      z: tz,
      scale: 0.82 + rng() * 0.88,
      rot: rng() * Math.PI * 2,
      threshold: rng() * 0.85
    });
  }

  // 3. ~130 Coastal Mangroves (west riverbank corridor + 3 offshore islets)
  for (let i = 0; i < 65; i++) {
    const tz = 3.5 + rng() * 20.0;
    const rx = riverCenterX(tz);
    const hw = riverHalfWidth(tz);
    const tx = rx - hw - 0.15 - rng() * 1.35;
    if (tx < -23.5) continue;
    mangroveSpecs.push({
      x: tx,
      y: -0.08,
      z: tz,
      scale: 0.75 + rng() * 0.55,
      rot: rng() * Math.PI * 2,
      threshold: (i / 65) * 0.78
    });
  }
  for (let i = 0; i < 65; i++) {
    const isl = OFFSHORE_ISLETS[i % OFFSHORE_ISLETS.length];
    const ang = rng() * Math.PI * 2;
    const rad = Math.sqrt(rng()) * 0.86;
    const tx = isl.x + Math.cos(ang) * isl.rx * rad;
    const tz = isl.z + Math.sin(ang) * isl.rz * rad;
    mangroveSpecs.push({
      x: tx,
      y: isl.h - 0.05,
      z: tz,
      scale: 0.65 + rng() * 0.55,
      rot: rng() * Math.PI * 2,
      threshold: rng() * 0.82
    });
  }

  // Build InstancedMesh for Conifers
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#6E5542', roughness: 0.92 });
  const coniferLeafMat = new THREE.MeshStandardMaterial({ color: '#2F6246', roughness: 0.86 });
  const broadleafMat = new THREE.MeshStandardMaterial({ color: '#4A7A4F', roughness: 0.86 });
  const mangroveMat = new THREE.MeshStandardMaterial({ color: '#396A55', roughness: 0.84 });

  const cTrunkGeo = new THREE.CylinderGeometry(0.06, 0.1, 0.72, 6);
  cTrunkGeo.translate(0, 0.36, 0);
  const cCone1Geo = new THREE.ConeGeometry(0.46, 1.05, 7);
  cCone1Geo.translate(0, 0.86, 0);
  const cCone2Geo = new THREE.ConeGeometry(0.32, 0.85, 7);
  cCone2Geo.translate(0, 1.38, 0);

  const coniferTrunks = new THREE.InstancedMesh(cTrunkGeo, trunkMat, coniferSpecs.length);
  const coniferLow = new THREE.InstancedMesh(cCone1Geo, coniferLeafMat, coniferSpecs.length);
  const coniferHigh = new THREE.InstancedMesh(cCone2Geo, coniferLeafMat, coniferSpecs.length);
  for (const m of [coniferTrunks, coniferLow, coniferHigh]) {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.zoneId = 'E2';
    e2Group.add(m);
  }

  // Build InstancedMesh for Broadleafs
  const bCrownGeo = new THREE.DodecahedronGeometry(0.48, 0);
  bCrownGeo.translate(0, 1.02, 0);
  const broadleafTrunks = new THREE.InstancedMesh(cTrunkGeo, trunkMat, broadleafSpecs.length);
  const broadleafCrowns = new THREE.InstancedMesh(bCrownGeo, broadleafMat, broadleafSpecs.length);
  for (const m of [broadleafTrunks, broadleafCrowns]) {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.zoneId = 'E2';
    e2Group.add(m);
  }

  // Build InstancedMesh for Mangroves
  const mCrownGeo = new THREE.DodecahedronGeometry(0.38, 0);
  mCrownGeo.scale(1.25, 0.78, 1.25);
  mCrownGeo.translate(0, 0.56, 0);
  const mTrunkGeo = new THREE.CylinderGeometry(0.05, 0.14, 0.48, 6);
  mTrunkGeo.translate(0, 0.24, 0);
  const mangroveTrunks = new THREE.InstancedMesh(mTrunkGeo, trunkMat, mangroveSpecs.length);
  const mangroveCrowns = new THREE.InstancedMesh(mCrownGeo, mangroveMat, mangroveSpecs.length);
  for (const m of [mangroveTrunks, mangroveCrowns]) {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.zoneId = 'E2';
    e2Group.add(m);
  }

  // Ecological Observatory Watchtower & Timber Boardwalk along the estuary
  const boardMat = new THREE.MeshStandardMaterial({ color: '#9D734E', roughness: 0.8 });
  const bwX = riverCenterX(12.5) - riverHalfWidth(12.5) + 0.3;
  const boardwalk = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 7.6), boardMat);
  boardwalk.position.set(bwX - 0.5, 0.18, 12.2);
  boardwalk.rotation.y = -0.22;
  boardwalk.castShadow = true;
  boardwalk.receiveShadow = true;
  e2Group.add(boardwalk);

  // Canopy research tower overlooking the bay
  const towerX = -10.8;
  const towerZ = 14.5;
  const towerY = getTerrainHeight(towerX, towerZ);
  const researchTower = new THREE.Group();
  researchTower.position.set(towerX, towerY, towerZ);
  for (const ox of [-0.55, 0.55]) {
    for (const oz of [-0.55, 0.55]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 6), steelMat);
      leg.position.set(ox, 1.8, oz);
      leg.castShadow = true;
      researchTower.add(leg);
    }
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 1.75), boardMat);
  deck.position.y = 3.2;
  deck.castShadow = true;
  researchTower.add(deck);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.12, 1.95), batteryAccentMat);
  roof.position.y = 4.35;
  roof.castShadow = true;
  researchTower.add(roof);
  e2Group.add(researchTower);

  // Stepped Wetland Retention Basins near river
  const basinRimMat = new THREE.MeshStandardMaterial({ color: '#CFC8B6', roughness: 0.88 });
  const basinWaterMat = new THREE.MeshStandardMaterial({ color: '#2F837C', roughness: 0.25, metalness: 0.15 });
  for (let i = 0; i < 3; i++) {
    const bx = -8.2 - i * 1.4;
    const bz = 5.4 + i * 1.5;
    const rim = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 1.35), basinRimMat);
    rim.position.set(bx, 0.11, bz);
    rim.receiveShadow = true;
    e2Group.add(rim);

    const pool = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 1.05), basinWaterMat);
    pool.position.set(bx, 0.21, bz);
    e2Group.add(pool);
  }

  addHitProxy(e2Group, 'E2', [19.0, 5.2, 20.0], [-14.0, 2.2, 13.0]);

  const dummy = new THREE.Object3D();
  const dryLeaf = new THREE.Color('#8E825B');
  const lushPine = new THREE.Color('#2E6044');
  const lushBroad = new THREE.Color('#4B7F4D');
  const lushMang = new THREE.Color('#356D57');
  const smokeDirty = new THREE.Color('#4B4640');
  const smokeClean = new THREE.Color('#EAE6DE');

  let currentRest = 0.64;
  let currentRenew = 0.62;

  function update(time, dt, esgState) {
    const targetRenew = esgState.params.renewableMix / 100;
    const targetRest = esgState.params.restoration / 100;
    currentRenew = THREE.MathUtils.lerp(currentRenew, targetRenew, Math.min(1, dt * 3.5));
    currentRest = THREE.MathUtils.lerp(currentRest, targetRest, Math.min(1, dt * 3.0));

    // Spin all 12 wind turbines proportional to renewable mix
    const spinSpeed = 0.25 + currentRenew * 2.85;
    for (let i = 0; i < turbines.length; i++) {
      turbines[i].rotation.z -= spinSpeed * dt * (1 + (i % 5) * 0.05);
    }

    // Deploy 48 solar terrace arrays
    for (const sp of solarPanels) {
      const factor = THREE.MathUtils.clamp((currentRenew - sp.threshold) / 0.22, 0.02, 1);
      sp.holder.scale.set(factor, factor, factor);
      sp.holder.visible = factor > 0.05;
    }

    // Clean storage (BESS + H2) scales with renewable mix
    cleanStorageGroup.scale.y = THREE.MathUtils.lerp(0.24, 1.05, currentRenew);

    // Smoke sprites from 4 stacks
    const pollution = 1 - currentRenew;
    for (const p of smokePool) {
      p.phase = (p.phase + dt * p.speed * (0.55 + pollution * 0.85)) % 1;
      const t = p.phase;
      const rise = t * (1.8 + pollution * 5.8);
      const driftX = Math.sin(time * 0.55 + p.driftAngle) * 0.35 + t * (1.2 + pollution * 2.4);
      const driftZ = Math.cos(time * 0.45 + p.driftAngle) * 0.28 - t * 0.8;

      p.sprite.position.set(p.origin.x + driftX, p.origin.y + rise, p.origin.z + driftZ);
      const s = 0.6 + t * (1.6 + pollution * 2.4);
      p.sprite.scale.set(s, s, 1);

      const envelope = Math.sin(t * Math.PI);
      p.sprite.material.opacity = envelope * Math.pow(pollution, 1.05) * 0.58;
      p.sprite.material.color.copy(smokeClean).lerp(smokeDirty, pollution);
    }

    // Update foliage colors
    const leafMix = THREE.MathUtils.smoothstep(currentRest, 0.08, 0.92);
    coniferLeafMat.color.copy(dryLeaf).lerp(lushPine, leafMix);
    broadleafMat.color.copy(dryLeaf).lerp(lushBroad, leafMix);
    mangroveMat.color.copy(dryLeaf).lerp(lushMang, leafMix);
    basinWaterMat.color.copy(dryLeaf).lerp(new THREE.Color('#2B8A82'), leafMix);

    // Update instanced conifers
    for (let i = 0; i < coniferSpecs.length; i++) {
      const spec = coniferSpecs[i];
      const g = THREE.MathUtils.clamp((currentRest * 1.18 - spec.threshold) / 0.26, 0.0, 1.0);
      const e = g * g * (3 - 2 * g);
      const s = spec.scale * e;
      dummy.position.set(spec.x, spec.y, spec.z);
      dummy.rotation.set(0, spec.rot, Math.sin(time * 0.75 + i) * 0.015 * e);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      coniferTrunks.setMatrixAt(i, dummy.matrix);
      coniferLow.setMatrixAt(i, dummy.matrix);
      coniferHigh.setMatrixAt(i, dummy.matrix);
    }
    coniferTrunks.instanceMatrix.needsUpdate = true;
    coniferLow.instanceMatrix.needsUpdate = true;
    coniferHigh.instanceMatrix.needsUpdate = true;

    // Update instanced broadleafs
    for (let i = 0; i < broadleafSpecs.length; i++) {
      const spec = broadleafSpecs[i];
      const g = THREE.MathUtils.clamp((currentRest * 1.18 - spec.threshold) / 0.26, 0.0, 1.0);
      const e = g * g * (3 - 2 * g);
      const s = spec.scale * e;
      dummy.position.set(spec.x, spec.y, spec.z);
      dummy.rotation.set(0, spec.rot, Math.cos(time * 0.7 + i) * 0.014 * e);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      broadleafTrunks.setMatrixAt(i, dummy.matrix);
      broadleafCrowns.setMatrixAt(i, dummy.matrix);
    }
    broadleafTrunks.instanceMatrix.needsUpdate = true;
    broadleafCrowns.instanceMatrix.needsUpdate = true;

    // Update instanced mangroves (minimum small root cluster even at low restoration)
    for (let i = 0; i < mangroveSpecs.length; i++) {
      const spec = mangroveSpecs[i];
      const g = THREE.MathUtils.clamp((currentRest * 1.18 - spec.threshold) / 0.28, 0.0, 1.0);
      const e = Math.max(0.18, g * g * (3 - 2 * g));
      const s = spec.scale * e;
      dummy.position.set(spec.x, spec.y, spec.z);
      dummy.rotation.set(0, spec.rot, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      mangroveTrunks.setMatrixAt(i, dummy.matrix);
      mangroveCrowns.setMatrixAt(i, dummy.matrix);
    }
    mangroveTrunks.instanceMatrix.needsUpdate = true;
    mangroveCrowns.instanceMatrix.needsUpdate = true;
  }

  return { group, update };
}
