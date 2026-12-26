import * as THREE from 'three';
import {
  createStoneGrainTexture,
  createSolarCellTexture,
  createSmokePuffTexture
} from './textures.js';
import {
  riverCenterX,
  riverHalfWidth,
  OFFSHORE_ISLANDS,
  getTerrainHeight,
  WATER_LEVEL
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
 * Continental 240×240 Environmental Zones:
 * - E1: Energy Corridor (6 stacks + 96 smoke sprites, 3 cooling towers, 18 BESS + 4 H2 tanks,
 *       16 onshore mountain turbines + 8 offshore bay turbines, 120-array InstancedMesh solar park,
 *       8 transmission pylons)
 * - E2: 2,200+ Tree Ecological Sanctuary across continent & 9 offshore islands, wetlands & watchtower
 */
export function buildEnvZones() {
  const group = new THREE.Group();
  group.name = 'env-zones-240';

  const stoneTex = createStoneGrainTexture('#DFD9C8', 256, 3);
  const solarTex = createSolarCellTexture(256);
  const smokeTex = createSmokePuffTexture(128);

  // =========================================================================
  // ZONE E1: Continental Energy Corridor (NW Highlands & Solar Valley)
  // =========================================================================
  const e1Group = new THREE.Group();
  e1Group.name = 'zone-E1';
  e1Group.userData.zoneId = 'E1';
  group.add(e1Group);

  const concreteMat = new THREE.MeshStandardMaterial({ color: '#CFC8B6', map: stoneTex, roughness: 0.9 });
  const stackBandMat = new THREE.MeshStandardMaterial({ color: '#B85B3B', roughness: 0.72 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#465250', roughness: 0.45, metalness: 0.48 });

  // Main turbine halls anchored at terrain height
  const h1Y = getTerrainHeight(-24, -18);
  const hall1 = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.2, 5.4), concreteMat);
  hall1.position.set(-24, h1Y + 1.5, -18);
  hall1.castShadow = true;
  hall1.receiveShadow = true;
  hall1.userData.zoneId = 'E1';
  e1Group.add(hall1);

  const h2Y = getTerrainHeight(-26, -26);
  const hall2 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.5, 4.4), concreteMat);
  hall2.position.set(-26, h2Y + 1.15, -26);
  hall2.castShadow = true;
  hall2.receiveShadow = true;
  hall2.userData.zoneId = 'E1';
  e1Group.add(hall2);

  for (let i = -3; i <= 3; i++) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.45, 4.6), steelMat);
    cap.position.set(-24 + i * 1.25, h1Y + 3.25, -18);
    cap.castShadow = true;
    e1Group.add(cap);
  }

  // 3 Cooling Towers
  for (const [cx, cz] of [[-17.5, -26.5], [-14.0, -24.5], [-16.5, -20.5]]) {
    const cy = getTerrainHeight(cx, cz);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.95, 4.6, 18), concreteMat);
    tower.position.set(cx, cy + 2.2, cz);
    tower.castShadow = true;
    tower.receiveShadow = true;
    tower.userData.zoneId = 'E1';
    e1Group.add(tower);
  }

  // 6 Tall Banded Smokestacks
  const stackTops = [];
  const stackPositions = [
    [-27.2, -19.2, 8.8, h1Y + 3.0],
    [-25.0, -17.6, 8.2, h1Y + 3.0],
    [-22.8, -18.8, 7.6, h1Y + 3.0],
    [-20.8, -17.4, 7.1, h1Y + 3.0],
    [-27.5, -26.2, 6.8, h2Y + 2.3],
    [-24.8, -25.8, 6.4, h2Y + 2.3]
  ];
  for (const [sx, sz, sh, baseY] of stackPositions) {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.7, sh, 16), concreteMat);
    stack.position.set(sx, baseY + sh / 2, sz);
    stack.castShadow = true;
    stack.receiveShadow = true;
    stack.userData.zoneId = 'E1';
    e1Group.add(stack);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.49, 0.55, 16), stackBandMat);
    band.position.set(sx, baseY + sh * 0.8, sz);
    e1Group.add(band);

    stackTops.push(new THREE.Vector3(sx, baseY + sh + 0.25, sz));
  }

  // 96-sprite matte smoke pool
  const smokePool = [];
  const smokeCount = 96;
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
      speed: 0.16 + (i % 6) * 0.025
    });
  }

  // Clean Energy Storage: 18 BESS containers + 4 Green H2 Spheres
  const batteryMat = new THREE.MeshStandardMaterial({ color: '#F2EFE6', roughness: 0.55, metalness: 0.12 });
  const batteryAccentMat = new THREE.MeshStandardMaterial({ color: '#2D5A43', roughness: 0.6 });
  const h2Mat = new THREE.MeshStandardMaterial({ color: '#EAE6DA', roughness: 0.32, metalness: 0.25 });
  const cleanStorageGroup = new THREE.Group();
  const bBaseY = getTerrainHeight(-28, -11);

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      const ux = -33.5 + c * 1.65;
      const uz = -12.5 + r * 2.4;
      const unit = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.95), batteryMat);
      unit.position.set(ux, bBaseY + 0.55, uz);
      unit.castShadow = true;
      unit.receiveShadow = true;
      unit.userData.zoneId = 'E1';
      cleanStorageGroup.add(unit);

      const strip = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 1.5), batteryAccentMat);
      strip.position.set(ux, bBaseY + 0.96, uz);
      cleanStorageGroup.add(strip);
    }
  }
  for (let i = 0; i < 4; i++) {
    const sx = -20.5;
    const sz = -11.5 + i * 2.9;
    const sph = new THREE.Mesh(new THREE.SphereGeometry(1.05, 18, 14), h2Mat);
    sph.position.set(sx, getTerrainHeight(sx, sz) + 1.05, sz);
    sph.castShadow = true;
    cleanStorageGroup.add(sph);
  }
  e1Group.add(cleanStorageGroup);

  // 24 Articulated Wind Turbines (16 onshore mountain ridges + 8 offshore archipelago bay)
  const turbineMat = new THREE.MeshStandardMaterial({ color: '#F5F2EA', roughness: 0.42, metalness: 0.08 });
  const hubAccentMat = new THREE.MeshStandardMaterial({ color: '#2D5A43', roughness: 0.5 });
  const turbines = [];
  const turbineSpecs = [
    // NW & Far-North mountain ridge array (16 onshore)
    { x: -62, z: -48, h: 9.2 }, { x: -53, z: -56, h: 9.0 }, { x: -44, z: -46, h: 8.6 }, { x: -72, z: -38, h: 8.8 },
    { x: -64, z: -32, h: 8.5 }, { x: -52, z: -34, h: 8.2 }, { x: -40, z: -34, h: 7.8 }, { x: -78, z: -22, h: 8.6 },
    { x: -66, z: -18, h: 8.0 }, { x: -56, z: -22, h: 7.8 }, { x: -42, z: -22, h: 7.5 }, { x: -30, z: -48, h: 8.6 },
    { x: -18, z: -64, h: 9.0 }, { x: -6, z: -72, h: 9.4 }, { x: 8, z: -70, h: 9.2 }, { x: 24, z: -68, h: 9.0 },
    // Offshore monopile array in the southern coastal sea (8 offshore)
    { x: -4, z: 48, h: 10.2, offshore: true }, { x: 8, z: 50, h: 10.2, offshore: true },
    { x: 22, z: 52, h: 10.2, offshore: true }, { x: 34, z: 48, h: 10.2, offshore: true },
    { x: -20, z: 58, h: 10.2, offshore: true }, { x: 6, z: 62, h: 10.2, offshore: true },
    { x: 28, z: 64, h: 10.2, offshore: true }, { x: -40, z: 62, h: 10.2, offshore: true }
  ];

  for (let idx = 0; idx < turbineSpecs.length; idx++) {
    const spec = turbineSpecs[idx];
    const baseY = spec.offshore ? WATER_LEVEL : getTerrainHeight(spec.x, spec.z);
    const tGroup = new THREE.Group();
    tGroup.position.set(spec.x, baseY, spec.z);
    tGroup.rotation.y = Math.PI * 0.24;

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(spec.offshore ? 0.55 : 0.72, spec.offshore ? 0.68 : 0.9, spec.offshore ? 2.2 : 0.4, 12),
      spec.offshore ? new THREE.MeshStandardMaterial({ color: '#D2A138', roughness: 0.5 }) : concreteMat
    );
    pad.position.y = spec.offshore ? -0.35 : 0.15;
    pad.receiveShadow = true;
    tGroup.add(pad);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, spec.h, 10), turbineMat);
    mast.position.y = spec.h / 2 + 0.1;
    mast.castShadow = true;
    mast.userData.zoneId = 'E1';
    tGroup.add(mast);

    const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 1.3), turbineMat);
    nacelle.position.set(0, spec.h + 0.15, -0.14);
    nacelle.castShadow = true;
    tGroup.add(nacelle);

    const rotor = new THREE.Group();
    rotor.position.set(0, spec.h + 0.15, 0.56);
    rotor.rotation.z = idx * 0.87;

    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.56, 10), hubAccentMat);
    spinner.rotation.x = Math.PI / 2;
    spinner.position.z = 0.16;
    rotor.add(spinner);

    for (let b = 0; b < 3; b++) {
      const bladePivot = new THREE.Group();
      bladePivot.rotation.z = (b * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.55, 0.06), turbineMat);
      blade.position.y = 1.78;
      blade.rotation.y = 0.18;
      blade.castShadow = true;
      bladePivot.add(blade);
      rotor.add(bladePivot);
    }

    tGroup.add(rotor);
    e1Group.add(tGroup);
    turbines.push(rotor);
  }

  // 120-Array Utility-Scale Solar Park (InstancedMesh — only 2 draw calls!)
  const solarRows = 10;
  const solarCols = 12;
  const solarTotal = solarRows * solarCols;
  const solarSpecs = [];
  for (let r = 0; r < solarRows; r++) {
    for (let c = 0; c < solarCols; c++) {
      const px = -56 + c * 2.75;
      const pz = -9.5 + r * 1.9;
      const py = getTerrainHeight(px, pz);
      solarSpecs.push({ x: px, y: py, z: pz, threshold: (r * solarCols + c) / (solarTotal * 1.15) });
    }
  }
  const sStandGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.72, 6);
  sStandGeo.translate(0, 0.36, 0);
  const sPanelGeo = new THREE.BoxGeometry(2.35, 0.08, 1.38);
  sPanelGeo.rotateX(0.42);
  sPanelGeo.translate(0, 0.76, 0);

  const solarPanelMat = new THREE.MeshStandardMaterial({ map: solarTex, roughness: 0.28, metalness: 0.35 });
  const solarStandsInst = new THREE.InstancedMesh(sStandGeo, steelMat, solarTotal);
  const solarPanelsInst = new THREE.InstancedMesh(sPanelGeo, solarPanelMat, solarTotal);
  solarPanelsInst.castShadow = true;
  solarPanelsInst.receiveShadow = true;
  solarPanelsInst.userData.zoneId = 'E1';
  e1Group.add(solarStandsInst);
  e1Group.add(solarPanelsInst);

  // 8 High-Voltage Transmission Pylons running toward the bridge & east basin
  const pylonCoords = [
    [-46, -24], [-36, -16], [-26, -10], [-18, -5],
    [-12, -1], [-8, 6], [10, 6], [18, 8]
  ];
  const lineMat = new THREE.LineBasicMaterial({ color: '#465250', transparent: true, opacity: 0.52 });
  for (let i = 0; i < pylonCoords.length; i++) {
    const [px, pz] = pylonCoords[i];
    const py = Math.max(WATER_LEVEL + 0.5, getTerrainHeight(px, pz));
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.38, 6.2, 4), steelMat);
    mast.position.set(px, py + 3.0, pz);
    mast.castShadow = true;
    e1Group.add(mast);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.14), steelMat);
    arm.position.set(px, py + 5.6, pz);
    e1Group.add(arm);

    if (i < pylonCoords.length - 1) {
      const [nx, nz] = pylonCoords[i + 1];
      const ny = Math.max(WATER_LEVEL + 0.5, getTerrainHeight(nx, nz));
      for (const ox of [-1.05, 1.05]) {
        const c = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(px + ox, py + 5.6, pz),
          new THREE.Vector3((px + nx) * 0.5 + ox, Math.min(py, ny) + 4.4, (pz + nz) * 0.5),
          new THREE.Vector3(nx + ox, ny + 5.6, nz)
        );
        e1Group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(12)), lineMat));
      }
    }
  }

  addHitProxy(e1Group, 'E1', [46, 16, 42], [-34, 8, -24]);

  // =========================================================================
  // ZONE E2: 2,200+ Tree Continental Sanctuary & Archipelago Mangroves
  // =========================================================================
  const e2Group = new THREE.Group();
  e2Group.name = 'zone-E2';
  e2Group.userData.zoneId = 'E2';
  group.add(e2Group);

  const rng = mulberry32(2026240);

  function isClearForLandTree(x, z) {
    if (x < -108 || x > 108 || z < -108 || z > 108) return false;
    const h = getTerrainHeight(x, z);
    if (h < 0.62) return false;
    // Solar valley & thermal plant exclusion
    if (x >= -59 && x <= -12 && z >= -30 && z <= 10.5) return false;
    // Highway E-W (z = 2)
    if (Math.abs(z - 2) < 3.0 && x > -34 && x < 62) return false;
    // East Metro & K3 Campus urban basin exclusion
    if (x >= 11 && x <= 63 && z >= -35 && z <= 25) return false;
    // Port peninsula exclusion
    if (x >= 14 && x <= 44 && z >= 27 && z <= 47) return false;
    // North Governance Delta Island pad
    const g1x = riverCenterX(-22);
    if (Math.hypot(x - g1x, z + 22) < 8.5) return false;
    // Onshore wind turbine pads
    for (const ts of turbineSpecs) {
      if (!ts.offshore && Math.hypot(x - ts.x, z - ts.z) < 3.0) return false;
    }
    return true;
  }

  const coniferSpecs = [];
  const broadleafSpecs = [];
  const mangroveSpecs = [];

  // ~1,100 Highland Conifers (spread across entire continent's hills & mountains!)
  let guard = 0;
  while (coniferSpecs.length < 1100 && guard < 12000) {
    guard++;
    const tx = -104 + rng() * 208;
    const tz = -100 + rng() * 145;
    if (!isClearForLandTree(tx, tz)) continue;
    const h = getTerrainHeight(tx, tz);
    // Favor hills, SW valley, far-north & east backdrop ridges
    if (h < 1.35 && rng() < 0.45) continue;
    coniferSpecs.push({
      x: tx,
      y: h - 0.08,
      z: tz,
      scale: 0.9 + rng() * 1.4,
      rot: rng() * Math.PI * 2,
      threshold: rng() * 0.84
    });
  }

  // ~750 Broadleaf Trees (valleys, foothills, riverfront green belts, eastern parks)
  guard = 0;
  while (broadleafSpecs.length < 750 && guard < 10000) {
    guard++;
    const tx = -98 + rng() * 196;
    const tz = -88 + rng() * 130;
    if (!isClearForLandTree(tx, tz)) continue;
    const h = getTerrainHeight(tx, tz);
    if (h > 7.5 && rng() < 0.7) continue;
    broadleafSpecs.push({
      x: tx,
      y: h - 0.08,
      z: tz,
      scale: 0.95 + rng() * 1.35,
      rot: rng() * Math.PI * 2,
      threshold: rng() * 0.85
    });
  }

  // ~350 Coastal Mangroves across estuary banks & all 9 offshore archipelago islands
  guard = 0;
  while (mangroveSpecs.length < 160 && guard < 3000) {
    guard++;
    const tz = 8 + rng() * 34;
    const rx = riverCenterX(tz);
    const hw = riverHalfWidth(tz);
    const side = rng() < 0.75 ? -1 : 1;
    const tx = rx + side * (hw + 0.6 + rng() * 4.5);
    const h = getTerrainHeight(tx, tz);
    if (h < -0.1 || h > 1.8) continue;
    if (tx > 14 && tz > 26) continue;
    mangroveSpecs.push({
      x: tx,
      y: Math.max(WATER_LEVEL - 0.05, h - 0.06),
      z: tz,
      scale: 0.85 + rng() * 0.9,
      rot: rng() * Math.PI * 2,
      threshold: rng() * 0.8
    });
  }
  for (let i = 0; i < 190; i++) {
    const isl = OFFSHORE_ISLANDS[i % OFFSHORE_ISLANDS.length];
    const ang = rng() * Math.PI * 2;
    const rad = Math.sqrt(rng()) * 0.92;
    const tx = isl.x + Math.cos(ang) * isl.rx * rad;
    const tz = isl.z + Math.sin(ang) * isl.rz * rad;
    const ty = getTerrainHeight(tx, tz);
    if (ty < 0.05) continue;
    mangroveSpecs.push({
      x: tx,
      y: ty - 0.06,
      z: tz,
      scale: 0.8 + rng() * 0.9,
      rot: rng() * Math.PI * 2,
      threshold: rng() * 0.82
    });
  }

  const trunkMat = new THREE.MeshStandardMaterial({ color: '#6E5542', roughness: 0.92 });
  const coniferLeafMat = new THREE.MeshStandardMaterial({ color: '#2F6246', roughness: 0.86 });
  const broadleafMat = new THREE.MeshStandardMaterial({ color: '#4A7A4F', roughness: 0.86 });
  const mangroveMat = new THREE.MeshStandardMaterial({ color: '#396A55', roughness: 0.84 });

  const cTrunkGeo = new THREE.CylinderGeometry(0.08, 0.14, 0.95, 5);
  cTrunkGeo.translate(0, 0.47, 0);
  const cCone1Geo = new THREE.ConeGeometry(0.66, 1.45, 6);
  cCone1Geo.translate(0, 1.15, 0);
  const cCone2Geo = new THREE.ConeGeometry(0.46, 1.15, 6);
  cCone2Geo.translate(0, 1.85, 0);

  const coniferTrunks = new THREE.InstancedMesh(cTrunkGeo, trunkMat, coniferSpecs.length);
  const coniferLow = new THREE.InstancedMesh(cCone1Geo, coniferLeafMat, coniferSpecs.length);
  const coniferHigh = new THREE.InstancedMesh(cCone2Geo, coniferLeafMat, coniferSpecs.length);
  for (const m of [coniferTrunks, coniferLow, coniferHigh]) {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.zoneId = 'E2';
    e2Group.add(m);
  }

  const bCrownGeo = new THREE.DodecahedronGeometry(0.66, 0);
  bCrownGeo.translate(0, 1.35, 0);
  const broadleafTrunks = new THREE.InstancedMesh(cTrunkGeo, trunkMat, broadleafSpecs.length);
  const broadleafCrowns = new THREE.InstancedMesh(bCrownGeo, broadleafMat, broadleafSpecs.length);
  for (const m of [broadleafTrunks, broadleafCrowns]) {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.zoneId = 'E2';
    e2Group.add(m);
  }

  const mCrownGeo = new THREE.DodecahedronGeometry(0.54, 0);
  mCrownGeo.scale(1.25, 0.78, 1.25);
  mCrownGeo.translate(0, 0.78, 0);
  const mTrunkGeo = new THREE.CylinderGeometry(0.08, 0.2, 0.65, 5);
  mTrunkGeo.translate(0, 0.32, 0);
  const mangroveTrunks = new THREE.InstancedMesh(mTrunkGeo, trunkMat, mangroveSpecs.length);
  const mangroveCrowns = new THREE.InstancedMesh(mCrownGeo, mangroveMat, mangroveSpecs.length);
  for (const m of [mangroveTrunks, mangroveCrowns]) {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.zoneId = 'E2';
    e2Group.add(m);
  }

  // Ecological Watchtower & Boardwalk overlooking the mangrove delta
  const boardMat = new THREE.MeshStandardMaterial({ color: '#9D734E', roughness: 0.8 });
  const towerX = -24;
  const towerZ = 22;
  const towerY = getTerrainHeight(towerX, towerZ);
  const watchtower = new THREE.Group();
  watchtower.position.set(towerX, towerY, towerZ);
  for (const ox of [-0.9, 0.9]) {
    for (const oz of [-0.9, 0.9]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 5.8, 6), steelMat);
      leg.position.set(ox, 2.9, oz);
      leg.castShadow = true;
      watchtower.add(leg);
    }
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.24, 2.9), boardMat);
  deck.position.y = 5.2;
  deck.castShadow = true;
  watchtower.add(deck);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, 3.2), batteryAccentMat);
  roof.position.y = 7.0;
  roof.castShadow = true;
  watchtower.add(roof);
  e2Group.add(watchtower);

  // Coastal boardwalk running toward estuary mouth
  const boardwalk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 16), boardMat);
  boardwalk.position.set(-14.5, 0.95, 29.5);
  boardwalk.rotation.y = -0.3;
  boardwalk.castShadow = true;
  e2Group.add(boardwalk);

  // Stepped Wetland Retention Basins
  const basinRimMat = new THREE.MeshStandardMaterial({ color: '#CFC8B6', roughness: 0.88 });
  const basinWaterMat = new THREE.MeshStandardMaterial({ color: '#2F837C', roughness: 0.25, metalness: 0.15 });
  for (let i = 0; i < 4; i++) {
    const bx = -17.5 - i * 2.5;
    const bz = 11.0 + i * 2.8;
    const by = getTerrainHeight(bx, bz);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.4, 2.4), basinRimMat);
    rim.position.set(bx, by + 0.12, bz);
    rim.receiveShadow = true;
    e2Group.add(rim);

    const pool = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.12, 1.9), basinWaterMat);
    pool.position.set(bx, by + 0.28, bz);
    e2Group.add(pool);
  }

  addHitProxy(e2Group, 'E2', [42, 10, 36], [-28, 4, 22]);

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

    const spinSpeed = 0.25 + currentRenew * 2.85;
    for (let i = 0; i < turbines.length; i++) {
      turbines[i].rotation.z -= spinSpeed * dt * (1 + (i % 5) * 0.05);
    }

    // Update 120 instanced solar panels
    for (let i = 0; i < solarSpecs.length; i++) {
      const sp = solarSpecs[i];
      const f = THREE.MathUtils.clamp((currentRenew - sp.threshold) / 0.2, 0.01, 1);
      dummy.position.set(sp.x, sp.y, sp.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(f, f, f);
      dummy.updateMatrix();
      solarStandsInst.setMatrixAt(i, dummy.matrix);
      solarPanelsInst.setMatrixAt(i, dummy.matrix);
    }
    solarStandsInst.instanceMatrix.needsUpdate = true;
    solarPanelsInst.instanceMatrix.needsUpdate = true;

    cleanStorageGroup.scale.y = THREE.MathUtils.lerp(0.24, 1.05, currentRenew);

    // 96 smoke sprites
    const pollution = 1 - currentRenew;
    for (const p of smokePool) {
      p.phase = (p.phase + dt * p.speed * (0.55 + pollution * 0.85)) % 1;
      const t = p.phase;
      const rise = t * (3.2 + pollution * 10.5);
      const driftX = Math.sin(time * 0.5 + p.driftAngle) * 0.75 + t * (2.4 + pollution * 4.5);
      const driftZ = Math.cos(time * 0.42 + p.driftAngle) * 0.55 - t * 1.4;

      p.sprite.position.set(p.origin.x + driftX, p.origin.y + rise, p.origin.z + driftZ);
      const s = 1.2 + t * (3.0 + pollution * 4.2);
      p.sprite.scale.set(s, s, 1);

      const envelope = Math.sin(t * Math.PI);
      p.sprite.material.opacity = envelope * Math.pow(pollution, 1.05) * 0.58;
      p.sprite.material.color.copy(smokeClean).lerp(smokeDirty, pollution);
    }

    const leafMix = THREE.MathUtils.smoothstep(currentRest, 0.08, 0.92);
    coniferLeafMat.color.copy(dryLeaf).lerp(lushPine, leafMix);
    broadleafMat.color.copy(dryLeaf).lerp(lushBroad, leafMix);
    mangroveMat.color.copy(dryLeaf).lerp(lushMang, leafMix);
    basinWaterMat.color.copy(dryLeaf).lerp(new THREE.Color('#2B8A82'), leafMix);

    for (let i = 0; i < coniferSpecs.length; i++) {
      const spec = coniferSpecs[i];
      const g = THREE.MathUtils.clamp((currentRest * 1.18 - spec.threshold) / 0.26, 0.0, 1.0);
      const e = g * g * (3 - 2 * g);
      const s = spec.scale * e;
      dummy.position.set(spec.x, spec.y, spec.z);
      dummy.rotation.set(0, spec.rot, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      coniferTrunks.setMatrixAt(i, dummy.matrix);
      coniferLow.setMatrixAt(i, dummy.matrix);
      coniferHigh.setMatrixAt(i, dummy.matrix);
    }
    coniferTrunks.instanceMatrix.needsUpdate = true;
    coniferLow.instanceMatrix.needsUpdate = true;
    coniferHigh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < broadleafSpecs.length; i++) {
      const spec = broadleafSpecs[i];
      const g = THREE.MathUtils.clamp((currentRest * 1.18 - spec.threshold) / 0.26, 0.0, 1.0);
      const e = g * g * (3 - 2 * g);
      const s = spec.scale * e;
      dummy.position.set(spec.x, spec.y, spec.z);
      dummy.rotation.set(0, spec.rot, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      broadleafTrunks.setMatrixAt(i, dummy.matrix);
      broadleafCrowns.setMatrixAt(i, dummy.matrix);
    }
    broadleafTrunks.instanceMatrix.needsUpdate = true;
    broadleafCrowns.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < mangroveSpecs.length; i++) {
      const spec = mangroveSpecs[i];
      const g = THREE.MathUtils.clamp((currentRest * 1.18 - spec.threshold) / 0.28, 0.0, 1.0);
      const e = Math.max(0.2, g * g * (3 - 2 * g));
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
