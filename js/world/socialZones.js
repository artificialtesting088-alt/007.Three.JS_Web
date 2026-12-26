import * as THREE from 'three';
import {
  createFacadeWindowTexture,
  createTimberLouverTexture,
  createStoneGrainTexture
} from './textures.js';

function addHitProxy(group, zoneId, size, offset) {
  const geo = new THREE.BoxGeometry(size[0], size[1], size[2]);
  const mat = new THREE.MeshBasicMaterial({ visible: false });
  const proxy = new THREE.Mesh(geo, mat);
  proxy.position.set(offset[0], offset[1], offset[2]);
  proxy.userData.zoneId = zoneId;
  group.add(proxy);
}

/**
 * Expanded 50×50 Social Zones:
 * - S1: Metropolitan Residential & Transit District (~32 varied buildings, grand civic square,
 *       2 canopied tram stations, 2 full 4-car electric trams gliding along the regional loop)
 * - S2: K3, Vocational & Health Campus (4 modernist timber-louver wings around amphitheater courtyard)
 */
export function buildSocialZones(tramCurve) {
  const group = new THREE.Group();
  group.name = 'social-zones-50';

  const stoneTex = createStoneGrainTexture('#ECE5D6', 256, 3);
  const facadeTall = createFacadeWindowTexture('#EFE8D8', '#F2CB88', 4, 6);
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
  const treeFoliageMat = new THREE.MeshStandardMaterial({ color: '#3E6F4E', roughness: 0.85 });
  const treeTrunkMat = new THREE.MeshStandardMaterial({ color: '#755A44', roughness: 0.92 });

  // =========================================================================
  // ZONE S1: Metropolitan Residential & Transit District (SE East Basin)
  // =========================================================================
  const s1Group = new THREE.Group();
  s1Group.name = 'zone-S1';
  s1Group.userData.zoneId = 'S1';
  group.add(s1Group);

  // Grand Central Civic Square & Park
  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.08, 4.8),
    new THREE.MeshStandardMaterial({ color: '#E4DBC6', map: stoneTex, roughness: 0.9 })
  );
  plaza.position.set(14.2, 0.28, 7.6);
  plaza.receiveShadow = true;
  plaza.userData.zoneId = 'S1';
  s1Group.add(plaza);

  const centralLawn = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 2.8), roofGreenMat);
  centralLawn.position.set(14.2, 0.33, 7.6);
  centralLawn.receiveShadow = true;
  s1Group.add(centralLawn);

  // Cantilevered shade pavilion inside the park
  const pavPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.35, 10), slateMat);
  pavPost.position.set(14.2, 0.98, 7.6);
  pavPost.castShadow = true;
  s1Group.add(pavPost);

  const pavRoof = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 2.1), terracottaMat);
  pavRoof.position.set(14.2, 1.68, 7.6);
  pavRoof.rotation.y = Math.PI * 0.25;
  pavRoof.castShadow = true;
  s1Group.add(pavRoof);

  // ~32 Architectural City Buildings (varied heights, footprints, roofs)
  const rooftopBeds = [];
  const mats = [facadeMatA, facadeMatB, facadeMatC];
  const buildingSpecs = [
    // West waterfront residential cluster (x: 8.4..12.4, z: 3.0..12.5)
    [9.1, 3.6, 1.7, 2.6, 1.5, 1, 'green'],
    [11.4, 3.4, 1.5, 3.5, 1.4, 0, 'terracotta'],
    [8.9, 6.2, 1.8, 2.1, 1.7, 2, 'green'],
    [11.3, 6.1, 1.4, 3.1, 1.6, 0, 'green'],
    [9.0, 9.0, 1.7, 2.8, 1.5, 1, 'terracotta'],
    [11.2, 9.2, 1.6, 2.2, 1.7, 2, 'green'],
    [9.2, 11.9, 1.9, 1.8, 1.5, 2, 'green'],
    [11.6, 12.1, 1.5, 2.4, 1.6, 1, 'terracotta'],

    // East mid-rise & civic tower blocks (x: 16.4..20.2, z: 2.8..12.5)
    [17.0, 3.5, 1.8, 4.6, 1.6, 0, 'terracotta'],
    [19.4, 3.6, 1.6, 3.4, 1.5, 1, 'green'],
    [17.1, 6.3, 1.5, 4.1, 1.7, 0, 'green'],
    [19.5, 6.5, 1.7, 2.9, 1.6, 2, 'terracotta'],
    [17.2, 9.2, 1.9, 3.8, 1.5, 0, 'green'],
    [19.5, 9.3, 1.6, 2.6, 1.6, 1, 'green'],
    [17.0, 12.0, 1.6, 2.4, 1.7, 2, 'terracotta'],
    [19.4, 12.1, 1.7, 2.0, 1.5, 2, 'green'],

    // North-facing mixed-use strip along boulevard (z: -1.8..+0.0)
    [8.8, -0.8, 1.9, 2.5, 1.5, 1, 'green'],
    [11.3, -0.9, 1.7, 3.8, 1.4, 0, 'terracotta'],
    [16.8, -0.8, 2.0, 4.2, 1.5, 0, 'green'],
    [19.4, -0.9, 1.7, 2.9, 1.4, 1, 'green'],

    // Low courtyard row-housing flanking inner park north & south
    [14.2, 3.6, 2.2, 1.9, 1.3, 2, 'green'],
    [14.2, 11.8, 2.4, 1.7, 1.3, 2, 'terracotta'],

    // Additional low infill blocks between boulevard & campus (x: 8.6..19.4, z: -3.2..-2.6)
    [9.4, -2.9, 1.4, 1.8, 1.1, 2, 'terracotta'],
    [11.6, -3.0, 1.3, 2.3, 1.1, 1, 'green'],
    [16.8, -3.0, 1.4, 2.6, 1.1, 0, 'green'],
    [19.2, -3.0, 1.5, 1.9, 1.1, 2, 'terracotta'],

    // Waterfront promenade low pavilions near tram west edge
    [7.4, 5.2, 1.0, 1.1, 1.5, 2, 'green'],
    [7.4, 9.8, 1.0, 1.2, 1.5, 2, 'terracotta'],

    // Southern district civic annex overlooking estuary
    [12.4, 14.0, 1.6, 1.6, 1.1, 1, 'green'],
    [16.0, 14.0, 1.7, 1.9, 1.1, 0, 'terracotta'],
    [18.8, 14.0, 1.3, 1.5, 1.1, 2, 'green'],
    [9.8, 14.0, 1.4, 1.4, 1.1, 2, 'green']
  ];

  for (const [bx, bz, w, h, d, mIdx, cap] of buildingSpecs) {
    const baseY = bx >= 7.8 && bx <= 21.2 && bz >= 1.5 && bz <= 13.5 ? 0.26 : 0.14;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats[mIdx]);
    mesh.position.set(bx, baseY + h / 2, bz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.zoneId = 'S1';
    s1Group.add(mesh);

    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.08, 0.13, d + 0.08),
      cap === 'terracotta' ? terracottaMat : plasterMat
    );
    parapet.position.set(bx, baseY + h + 0.065, bz);
    parapet.castShadow = true;
    s1Group.add(parapet);

    if (cap === 'green') {
      const bed = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, 0.22, d * 0.8), roofGreenMat);
      bed.position.set(bx, baseY + h + 0.14, bz);
      bed.castShadow = true;
      s1Group.add(bed);
      rooftopBeds.push(bed);
    }
  }

  // Minimalist canopied electric tram stations along the loop
  const stationPositions = [
    [6.4, 1.2, 0],
    [21.7, 4.5, 0]
  ];
  for (const [sx, sz, rot] of stationPositions) {
    const st = new THREE.Group();
    st.position.set(sx, 0.16, sz);
    st.rotation.y = rot;
    const plat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 3.2), plasterMat);
    plat.receiveShadow = true;
    st.add(plat);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 2.8), terracottaMat);
    roof.position.y = 0.92;
    roof.castShadow = true;
    st.add(roof);
    for (const pz of [-1.0, 1.0]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.88, 6), slateMat);
      col.position.set(0, 0.48, pz);
      st.add(col);
    }
    s1Group.add(st);
  }

  // 2 Full 4-Car Electric Trams spaced 0.5 apart along the regional loop
  const tramBodyMat = new THREE.MeshStandardMaterial({ color: '#FAF7F0', roughness: 0.35, metalness: 0.12 });
  const tramStripeMat = new THREE.MeshStandardMaterial({ color: '#C45A34', roughness: 0.45 });
  const tramGlassMat = new THREE.MeshStandardMaterial({ color: '#2A3A3A', roughness: 0.2, metalness: 0.5 });

  const tramTrains = [];
  for (let trainIdx = 0; trainIdx < 2; trainIdx++) {
    const cars = [];
    for (let i = 0; i < 4; i++) {
      const car = new THREE.Group();
      const shell = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.96), tramBodyMat);
      shell.position.y = 0.24;
      shell.castShadow = true;
      car.add(shell);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.09, 0.92), tramStripeMat);
      stripe.position.y = 0.16;
      car.add(stripe);

      const band = new THREE.Mesh(new THREE.BoxGeometry(0.435, 0.12, 0.82), tramGlassMat);
      band.position.y = 0.3;
      car.add(band);

      s1Group.add(car);
      cars.push(car);
    }
    tramTrains.push({ cars, offset: trainIdx * 0.5 });
  }

  // Park & boulevard trees inside S1 responding to wellbeing
  const s1Trees = [];
  const s1TreePos = [
    [13.0, 6.7], [15.4, 6.7], [13.0, 8.5], [15.4, 8.5],
    [13.3, 4.9], [15.1, 4.9], [13.3, 10.3], [15.1, 10.3],
    [10.2, 1.5], [12.4, 1.5], [16.2, 1.5], [18.4, 1.5]
  ];
  for (const [tx, tz] of s1TreePos) {
    const t = new THREE.Group();
    t.position.set(tx, 0.28, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.48, 6), treeTrunkMat);
    trunk.position.y = 0.24;
    t.add(trunk);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), treeFoliageMat);
    crown.position.y = 0.68;
    crown.castShadow = true;
    t.add(crown);
    s1Group.add(t);
    s1Trees.push(t);
  }

  addHitProxy(s1Group, 'S1', [15.0, 5.2, 16.0], [14.2, 2.2, 7.2]);

  // =========================================================================
  // ZONE S2: K3, Vocational & Health Campus (NE East Basin)
  // =========================================================================
  const s2Group = new THREE.Group();
  s2Group.name = 'zone-S2';
  s2Group.userData.zoneId = 'S2';
  group.add(s2Group);

  // North Vocational Training Hall with sawtooth skylight roof
  const northWing = new THREE.Mesh(new THREE.BoxGeometry(8.2, 2.0, 2.1), timberMat);
  northWing.position.set(14.0, 1.14, -14.2);
  northWing.castShadow = true;
  northWing.receiveShadow = true;
  northWing.userData.zoneId = 'S2';
  s2Group.add(northWing);

  for (let i = -3; i <= 3; i++) {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.72, 4), plasterMat);
    tooth.rotation.y = Math.PI / 4;
    tooth.scale.set(1.2, 0.85, 1.4);
    tooth.position.set(14.0 + i * 1.12, 2.42, -14.2);
    tooth.castShadow = true;
    s2Group.add(tooth);
  }

  // West Safety & K3 Simulation Wing
  const westWing = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.65, 6.4), timberMat);
  westWing.position.set(9.4, 0.96, -9.8);
  westWing.castShadow = true;
  westWing.receiveShadow = true;
  westWing.userData.zoneId = 'S2';
  s2Group.add(westWing);

  // East Health & Community Clinic Wing
  const eastWing = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.85, 5.8), plasterMat);
  eastWing.position.set(18.6, 1.06, -9.6);
  eastWing.castShadow = true;
  eastWing.receiveShadow = true;
  eastWing.userData.zoneId = 'S2';
  s2Group.add(eastWing);

  // South Dialogue Pavilion with wide terracotta canopy
  const southPav = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.25, 1.6), facadeMatC);
  southPav.position.set(14.0, 0.76, -6.2);
  southPav.castShadow = true;
  southPav.receiveShadow = true;
  southPav.userData.zoneId = 'S2';
  s2Group.add(southPav);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 2.2), terracottaMat);
  canopy.position.set(14.0, 1.48, -6.2);
  canopy.castShadow = true;
  s2Group.add(canopy);

  // Central Sunken Civic Amphitheater inside campus courtyard
  const amphiOuter = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.24, 24), plasterMat);
  amphiOuter.position.set(14.0, 0.26, -10.2);
  amphiOuter.receiveShadow = true;
  s2Group.add(amphiOuter);

  const amphiStage = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.65, 0.3, 24), roofGreenMat);
  amphiStage.position.set(14.0, 0.32, -10.2);
  amphiStage.receiveShadow = true;
  s2Group.add(amphiStage);

  // Green recreation court behind campus
  const court = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.06, 2.2),
    new THREE.MeshStandardMaterial({ color: '#457559', roughness: 0.85 })
  );
  court.position.set(14.0, 0.18, -11.9);
  court.receiveShadow = true;
  s2Group.add(court);

  // Campus courtyard trees responding to wellbeing
  const s2Trees = [];
  const s2TreePos = [
    [11.4, -12.0], [16.6, -12.0], [11.4, -8.4], [16.6, -8.4],
    [11.2, -10.2], [16.8, -10.2], [12.4, -7.8], [15.6, -7.8]
  ];
  for (const [tx, tz] of s2TreePos) {
    const t = new THREE.Group();
    t.position.set(tx, 0.16, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.56, 6), treeTrunkMat);
    trunk.position.y = 0.28;
    t.add(trunk);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), treeFoliageMat);
    crown.position.y = 0.82;
    crown.castShadow = true;
    t.add(crown);
    s2Group.add(t);
    s2Trees.push(t);
  }

  addHitProxy(s2Group, 'S2', [13.5, 4.0, 12.0], [14.0, 1.8, -10.4]);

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

    const treeScale = THREE.MathUtils.lerp(0.3, 1.15, wellNorm);
    for (const t of s1Trees) t.scale.set(treeScale, treeScale, treeScale);
    for (const t of s2Trees) t.scale.set(treeScale, treeScale, treeScale);

    const baseEmissive = lightingMode === 'golden' ? 0.34 : 0.06;
    const targetEmissive = baseEmissive + wellNorm * 0.16;
    facadeMatA.emissiveIntensity = THREE.MathUtils.lerp(facadeMatA.emissiveIntensity, targetEmissive, dt * 2.5);
    facadeMatB.emissiveIntensity = facadeMatA.emissiveIntensity;
    facadeMatC.emissiveIntensity = facadeMatA.emissiveIntensity;

    // 2 Regional 4-Car Electric Trams
    const speed = 0.012 + mobNorm * 0.036;
    tramProgress = (tramProgress + dt * speed) % 1;

    for (const train of tramTrains) {
      for (let i = 0; i < train.cars.length; i++) {
        const car = train.cars[i];
        car.visible =
          i === 0 ||
          (i === 1 && mobNorm > 0.25) ||
          (i === 2 && mobNorm > 0.5) ||
          (i === 3 && mobNorm > 0.78);

        const u = (tramProgress + train.offset - i * 0.014 + 2) % 1;
        tramCurve.getPointAt(u, tmpPos);
        tramCurve.getTangentAt(u, tmpTan);
        car.position.set(tmpPos.x, 0.24, tmpPos.z);
        lookTarget.set(tmpPos.x + tmpTan.x, 0.24, tmpPos.z + tmpTan.z);
        car.lookAt(lookTarget);
      }
    }
  }

  return { group, update };
}
