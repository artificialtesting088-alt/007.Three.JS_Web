import * as THREE from 'three';
import {
  createFacadeWindowTexture,
  createTimberLouverTexture,
  createStoneGrainTexture
} from './textures.js';
import { getTerrainHeight } from './island.js';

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
 * Continental 240×240 Social Zones:
 * - S1: Sprawling ~150-Building Metropolitan District (24 hero skyline mid/high-rises + ~126
 *       instanced suburban & residential blocks), grand central park, 3 transit stations,
 *       and 3 full 4-car electric trains on the regional rail loop!
 * - S2: Regional K3, Vocational & Health Campus (6 modernist timber-louver wings + amphitheater)
 */
export function buildSocialZones(tramCurve) {
  const group = new THREE.Group();
  group.name = 'social-zones-240';

  const stoneTex = createStoneGrainTexture('#ECE5D6', 256, 3);
  const facadeTall = createFacadeWindowTexture('#EFE8D8', '#F2CB88', 4, 7);
  const facadeMid = createFacadeWindowTexture('#DED0BE', '#F2CB88', 3, 4);
  const facadeWarm = createFacadeWindowTexture('#E7DFCE', '#F2CB88', 4, 3);
  const timberTex = createTimberLouverTexture(256);

  const plasterMat = new THREE.MeshStandardMaterial({ color: '#EFE8D8', map: stoneTex, roughness: 0.88 });
  const facadeMatA = new THREE.MeshStandardMaterial({
    map: facadeTall,
    roughness: 0.82,
    emissive: new THREE.Color('#D69D52'),
    emissiveIntensity: 0.08
  });
  const facadeMatB = new THREE.MeshStandardMaterial({
    map: facadeMid,
    roughness: 0.84,
    emissive: new THREE.Color('#D69D52'),
    emissiveIntensity: 0.08
  });
  const facadeMatC = new THREE.MeshStandardMaterial({
    map: facadeWarm,
    roughness: 0.85,
    emissive: new THREE.Color('#D69D52'),
    emissiveIntensity: 0.08
  });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: '#C45A34', roughness: 0.78 });
  const roofGreenMat = new THREE.MeshStandardMaterial({ color: '#4E7C59', roughness: 0.88 });
  const timberMat = new THREE.MeshStandardMaterial({ map: timberTex, roughness: 0.72 });
  const slateMat = new THREE.MeshStandardMaterial({ color: '#344140', roughness: 0.5, metalness: 0.45 });

  // =========================================================================
  // ZONE S1: Sprawling 150-Building Metropolitan District
  // =========================================================================
  const s1Group = new THREE.Group();
  s1Group.name = 'zone-S1';
  s1Group.userData.zoneId = 'S1';
  group.add(s1Group);

  const groundBase = 1.05;

  // Grand Central Civic Park & Square (x: 26, z: 11)
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.16, 9.2), plasterMat);
  plaza.position.set(29.5, groundBase + 0.06, 11.2);
  plaza.receiveShadow = true;
  plaza.userData.zoneId = 'S1';
  s1Group.add(plaza);

  const lawn = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.1, 6.2), roofGreenMat);
  lawn.position.set(29.5, groundBase + 0.14, 11.2);
  lawn.receiveShadow = true;
  s1Group.add(lawn);

  // Shade pavilion in central square
  const pavPost = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 2.2, 10), slateMat);
  pavPost.position.set(29.5, groundBase + 1.15, 11.2);
  pavPost.castShadow = true;
  s1Group.add(pavPost);
  const pavRoof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.2, 3.8), terracottaMat);
  pavRoof.position.set(29.5, groundBase + 2.35, 11.2);
  pavRoof.rotation.y = Math.PI * 0.25;
  pavRoof.castShadow = true;
  s1Group.add(pavRoof);

  // 24 Hero Mid/High-Rise Skyline Towers flanking boulevard & civic square
  const heroSpecs = [
    [19.5, 5.8, 2.6, 5.4, 2.4, 0, 'green'],
    [23.2, 5.6, 2.2, 7.6, 2.2, 0, 'terracotta'],
    [29.8, 5.4, 2.8, 8.8, 2.4, 0, 'green'],
    [33.8, 5.6, 2.5, 6.8, 2.3, 1, 'terracotta'],
    [37.8, 5.8, 2.6, 9.5, 2.4, 0, 'green'],
    [41.5, 5.6, 2.4, 5.9, 2.3, 1, 'green'],

    [19.2, 10.2, 2.6, 4.4, 2.6, 1, 'green'],
    [22.8, 10.5, 2.3, 6.6, 2.3, 0, 'terracotta'],
    [36.8, 10.4, 2.5, 7.9, 2.5, 0, 'green'],
    [41.2, 10.2, 2.8, 5.6, 2.4, 1, 'terracotta'],

    [19.4, 15.6, 2.6, 4.9, 2.4, 1, 'terracotta'],
    [22.9, 15.8, 2.4, 6.1, 2.4, 0, 'green'],
    [29.5, 17.8, 3.0, 5.2, 2.2, 1, 'green'],
    [34.0, 17.6, 2.6, 7.2, 2.4, 0, 'terracotta'],
    [38.2, 15.8, 2.7, 6.2, 2.5, 0, 'green'],
    [42.0, 16.0, 2.5, 4.8, 2.3, 2, 'green'],

    [19.6, -2.5, 2.8, 6.2, 2.2, 0, 'green'],
    [23.2, -2.8, 2.5, 8.2, 2.3, 0, 'terracotta'],
    [29.8, -2.5, 2.9, 7.4, 2.4, 0, 'green'],
    [33.8, -2.8, 2.4, 5.8, 2.2, 1, 'green'],
    [37.8, -2.6, 2.7, 8.6, 2.3, 0, 'terracotta'],
    [41.8, -2.8, 2.4, 6.4, 2.2, 1, 'green'],

    [29.8, -7.2, 2.8, 4.6, 2.2, 2, 'terracotta'],
    [34.2, -7.4, 2.6, 5.2, 2.2, 1, 'green']
  ];

  const mats = [facadeMatA, facadeMatB, facadeMatC];
  const rooftopBeds = [];
  for (const [bx, bz, w, h, d, mIdx, cap] of heroSpecs) {
    const by = Math.max(groundBase, getTerrainHeight(bx, bz));
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats[mIdx]);
    mesh.position.set(bx, by + h / 2, bz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.zoneId = 'S1';
    s1Group.add(mesh);

    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.14, 0.22, d + 0.14),
      cap === 'terracotta' ? terracottaMat : plasterMat
    );
    parapet.position.set(bx, by + h + 0.11, bz);
    parapet.castShadow = true;
    s1Group.add(parapet);

    if (cap === 'green') {
      const bed = new THREE.Mesh(new THREE.BoxGeometry(w * 0.82, 0.34, d * 0.82), roofGreenMat);
      bed.position.set(bx, by + h + 0.24, bz);
      bed.castShadow = true;
      s1Group.add(bed);
      rooftopBeds.push(bed);
    }
  }

  // ~126 Instanced District & Suburban Buildings expanding outward into the foothills!
  const rng = mulberry32(990150);
  const subSpecs = [];
  let guard = 0;
  while (subSpecs.length < 126 && guard < 4000) {
    guard++;
    const tx = 14.5 + rng() * 47.0;
    const tz = -11.5 + rng() * 34.0;
    // Skip central park & hero downtown core
    if (tx > 17.5 && tx < 44.0 && tz > 3.5 && tz < 19.5) continue;
    if (tx > 17.5 && tx < 44.0 && tz > -9.2 && tz < -0.5) continue;
    // Skip arterials & highway
    if (Math.abs(tx - 26) < 2.6) continue;
    if (Math.abs(tz - 2) < 2.8) continue;
    if (Math.abs(tx - 46) < 2.4) continue;
    // Skip river edge
    if (tx < 14.8 && tz < -5) continue;
    // Skip overlaps with already placed suburban blocks
    let ok = true;
    for (const o of subSpecs) {
      if (Math.hypot(tx - o.x, tz - o.z) < 3.0) { ok = false; break; }
    }
    if (!ok) continue;

    const ty = getTerrainHeight(tx, tz);
    if (ty < 0.7) continue;
    const w = 1.6 + rng() * 1.4;
    const d = 1.6 + rng() * 1.4;
    const h = 1.4 + rng() * (tx < 45 ? 3.2 : 1.9);
    subSpecs.push({ x: tx, y: ty, z: tz, w, h, d, isTerra: rng() > 0.52 });
  }

  const subBodyGeo = new THREE.BoxGeometry(1, 1, 1);
  subBodyGeo.translate(0, 0.5, 0);
  const subRoofGeo = new THREE.BoxGeometry(1.06, 0.14, 1.06);
  const subBodyInst = new THREE.InstancedMesh(subBodyGeo, facadeMatC, subSpecs.length);
  const subTerraCount = subSpecs.filter((s) => s.isTerra).length;
  const subGreenCount = subSpecs.length - subTerraCount;
  const subTerraInst = new THREE.InstancedMesh(subRoofGeo, terracottaMat, subTerraCount);
  const subGreenInst = new THREE.InstancedMesh(subRoofGeo, roofGreenMat, subGreenCount);

  const dummy = new THREE.Object3D();
  let ti = 0, gi = 0;
  for (let i = 0; i < subSpecs.length; i++) {
    const s = subSpecs[i];
    dummy.position.set(s.x, s.y, s.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(s.w, s.h, s.d);
    dummy.updateMatrix();
    subBodyInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(s.x, s.y + s.h + 0.06, s.z);
    dummy.scale.set(s.w, 1, s.d);
    dummy.updateMatrix();
    if (s.isTerra) subTerraInst.setMatrixAt(ti++, dummy.matrix);
    else subGreenInst.setMatrixAt(gi++, dummy.matrix);
  }
  for (const m of [subBodyInst, subTerraInst, subGreenInst]) {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.zoneId = 'S1';
    s1Group.add(m);
  }

  // 3 Canopied Electric Rail Stations along the regional loop
  for (const [sx, sz] of [[13.2, 6.0], [52.4, 4.0], [28.0, -33.2]]) {
    const sy = Math.max(groundBase, getTerrainHeight(sx, sz));
    const st = new THREE.Group();
    st.position.set(sx, sy + 0.1, sz);
    const plat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.24, 5.2), plasterMat);
    plat.receiveShadow = true;
    st.add(plat);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 4.6), terracottaMat);
    roof.position.y = 1.45;
    roof.castShadow = true;
    st.add(roof);
    for (const pz of [-1.6, 1.6]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 6), slateMat);
      col.position.set(0, 0.72, pz);
      st.add(col);
    }
    s1Group.add(st);
  }

  // 3 Full 4-Car Electric Trains gliding smoothly around the 195-unit regional loop
  const tramBodyMat = new THREE.MeshStandardMaterial({ color: '#FAF7F0', roughness: 0.35, metalness: 0.12 });
  const tramStripeMat = new THREE.MeshStandardMaterial({ color: '#C45A34', roughness: 0.45 });
  const tramGlassMat = new THREE.MeshStandardMaterial({ color: '#2A3A3A', roughness: 0.2, metalness: 0.5 });

  const tramTrains = [];
  for (let trainIdx = 0; trainIdx < 3; trainIdx++) {
    const cars = [];
    for (let i = 0; i < 4; i++) {
      const car = new THREE.Group();
      const shell = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.58, 1.55), tramBodyMat);
      shell.position.y = 0.34;
      shell.castShadow = true;
      car.add(shell);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.14, 1.48), tramStripeMat);
      stripe.position.y = 0.22;
      car.add(stripe);

      const band = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 1.32), tramGlassMat);
      band.position.y = 0.44;
      car.add(band);

      s1Group.add(car);
      cars.push(car);
    }
    tramTrains.push({ cars, offset: trainIdx / 3 });
  }

  addHitProxy(s1Group, 'S1', [48, 12, 34], [34, 5, 8]);

  // =========================================================================
  // ZONE S2: Regional K3, Vocational & Health Campus (NE Basin)
  // =========================================================================
  const s2Group = new THREE.Group();
  s2Group.name = 'zone-S2';
  s2Group.userData.zoneId = 'S2';
  group.add(s2Group);

  const cBase = Math.max(groundBase, getTerrainHeight(28, -22));

  // North Sawtooth Vocational Hall
  const nWing = new THREE.Mesh(new THREE.BoxGeometry(15.5, 3.2, 3.6), timberMat);
  nWing.position.set(28.0, cBase + 1.6, -28.0);
  nWing.castShadow = true;
  nWing.receiveShadow = true;
  nWing.userData.zoneId = 'S2';
  s2Group.add(nWing);

  for (let i = -5; i <= 5; i++) {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.1, 4), plasterMat);
    tooth.rotation.y = Math.PI / 4;
    tooth.scale.set(1.2, 0.85, 1.6);
    tooth.position.set(28.0 + i * 1.35, cBase + 3.6, -28.0);
    tooth.castShadow = true;
    s2Group.add(tooth);
  }

  // West Safety Simulation & East Health Clinic wings
  const wWing = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 11.2), timberMat);
  wWing.position.set(19.6, cBase + 1.4, -20.4);
  wWing.castShadow = true;
  wWing.receiveShadow = true;
  wWing.userData.zoneId = 'S2';
  s2Group.add(wWing);

  const eWing = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.1, 10.6), plasterMat);
  eWing.position.set(36.4, cBase + 1.55, -20.2);
  eWing.castShadow = true;
  eWing.receiveShadow = true;
  eWing.userData.zoneId = 'S2';
  s2Group.add(eWing);

  // Additional research & dormitory annexes
  const annex = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.4, 3.2), facadeMatB);
  annex.position.set(42.5, cBase + 1.2, -24.0);
  annex.castShadow = true;
  s2Group.add(annex);

  // South Dialogue Pavilion with terracotta cantilever canopy
  const sPav = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.0, 2.8), facadeMatC);
  sPav.position.set(28.0, cBase + 1.0, -14.2);
  sPav.castShadow = true;
  sPav.userData.zoneId = 'S2';
  s2Group.add(sPav);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.24, 3.8), terracottaMat);
  canopy.position.set(28.0, cBase + 2.25, -14.2);
  canopy.castShadow = true;
  s2Group.add(canopy);

  // Central Sunken Amphitheater & Athletic Field
  const amphi = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.6, 0.35, 24), plasterMat);
  amphi.position.set(28.0, cBase + 0.16, -21.2);
  amphi.receiveShadow = true;
  s2Group.add(amphi);
  const amphiGreen = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.42, 24), roofGreenMat);
  amphiGreen.position.set(28.0, cBase + 0.22, -21.2);
  s2Group.add(amphiGreen);

  addHitProxy(s2Group, 'S2', [26, 7, 20], [29, 3, -21.5]);

  const tmpPos = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();
  let tramProgress = 0.0;

  function update(time, dt, esgState, lightingMode) {
    const wellNorm = esgState.params.wellbeing / 100;
    const mobNorm = esgState.params.mobility / 100;

    for (const bed of rooftopBeds) {
      bed.scale.y = THREE.MathUtils.lerp(bed.scale.y, 0.25 + wellNorm * 1.15, Math.min(1, dt * 3));
      bed.visible = wellNorm > 0.1;
    }

    const baseEmissive = lightingMode === 'golden' ? 0.36 : 0.06;
    const targetEmissive = baseEmissive + wellNorm * 0.18;
    facadeMatA.emissiveIntensity = THREE.MathUtils.lerp(facadeMatA.emissiveIntensity, targetEmissive, dt * 2.5);
    facadeMatB.emissiveIntensity = facadeMatA.emissiveIntensity;
    facadeMatC.emissiveIntensity = facadeMatA.emissiveIntensity;

    const speed = 0.01 + mobNorm * 0.028;
    tramProgress = (tramProgress + dt * speed) % 1;

    for (const train of tramTrains) {
      for (let i = 0; i < train.cars.length; i++) {
        const car = train.cars[i];
        car.visible =
          i === 0 ||
          (i === 1 && mobNorm > 0.25) ||
          (i === 2 && mobNorm > 0.5) ||
          (i === 3 && mobNorm > 0.78);

        const u = (tramProgress + train.offset - i * 0.011 + 2) % 1;
        tramCurve.getPointAt(u, tmpPos);
        tramCurve.getTangentAt(u, tmpTan);
        car.position.set(tmpPos.x, tmpPos.y + 0.04, tmpPos.z);
        lookTarget.set(tmpPos.x + tmpTan.x, tmpPos.y + 0.04, tmpPos.z + tmpTan.z);
        car.lookAt(lookTarget);
      }
    }
  }

  return { group, update };
}
