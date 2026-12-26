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
 * Social Zones:
 * - S1: Hunian & Mobilitas Publik (modular terracotta/limestone housing, civic square, electric tram)
 * - S2: Pusat K3 & Komunitas (timber-louver courtyard campus + sawtooth skylight)
 */
export function buildSocialZones(tramCurve) {
  const group = new THREE.Group();
  group.name = 'social-zones';

  const stoneTex = createStoneGrainTexture('#ECE5D6', 256, 2);
  const facadeWarm = createFacadeWindowTexture('#EFE8D8', '#F2CB88', 3, 4);
  const facadeClay = createFacadeWindowTexture('#D9C6B2', '#F2CB88', 3, 3);
  const timberTex = createTimberLouverTexture(256);

  const plasterMat = new THREE.MeshStandardMaterial({
    color: '#EFE8D8',
    map: stoneTex,
    roughness: 0.88
  });
  const facadeMatA = new THREE.MeshStandardMaterial({
    map: facadeWarm,
    roughness: 0.82,
    emissive: new THREE.Color('#D69D52'),
    emissiveIntensity: 0.08
  });
  const facadeMatB = new THREE.MeshStandardMaterial({
    map: facadeClay,
    roughness: 0.85,
    emissive: new THREE.Color('#D69D52'),
    emissiveIntensity: 0.08
  });
  const terracottaMat = new THREE.MeshStandardMaterial({
    color: '#C45A34',
    roughness: 0.78
  });
  const roofGreenMat = new THREE.MeshStandardMaterial({
    color: '#4E7C59',
    roughness: 0.88
  });
  const timberMat = new THREE.MeshStandardMaterial({
    map: timberTex,
    roughness: 0.72
  });
  const slateMat = new THREE.MeshStandardMaterial({
    color: '#344140',
    roughness: 0.5,
    metalness: 0.45
  });

  // =========================================================================
  // ZONE S1: Hunian & Mobilitas Publik (SE East Bank)
  // =========================================================================
  const s1Group = new THREE.Group();
  s1Group.name = 'zone-S1';
  s1Group.userData.zoneId = 'S1';
  group.add(s1Group);

  // Civic plaza paving tile
  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.06, 3.3),
    new THREE.MeshStandardMaterial({ color: '#E3DAC6', map: stoneTex, roughness: 0.9 })
  );
  plaza.position.set(3.85, 0.105, 2.75);
  plaza.receiveShadow = true;
  plaza.userData.zoneId = 'S1';
  s1Group.add(plaza);

  // Cantilevered civic shade pavilion in center of square
  const pavPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.75, 10), slateMat);
  pavPost.position.set(3.8, 0.5, 2.75);
  pavPost.castShadow = true;
  s1Group.add(pavPost);

  const pavRoof = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.07, 1.15), terracottaMat);
  pavRoof.position.set(3.8, 0.88, 2.75);
  pavRoof.rotation.y = Math.PI * 0.25;
  pavRoof.castShadow = true;
  s1Group.add(pavRoof);

  // Modular housing cluster around the square
  const rooftopBeds = [];
  const blocks = [
    { x: 2.95, z: 1.85, w: 0.92, h: 1.55, d: 0.82, mat: facadeMatA, cap: 'green' },
    { x: 4.65, z: 1.75, w: 1.1, h: 1.9, d: 0.88, mat: facadeMatB, cap: 'terracotta' },
    { x: 4.85, z: 3.45, w: 0.88, h: 1.35, d: 1.05, mat: facadeMatA, cap: 'green' },
    { x: 2.85, z: 3.55, w: 1.05, h: 1.15, d: 0.85, mat: facadeMatB, cap: 'green' },
    { x: 3.85, z: 0.85, w: 0.82, h: 1.05, d: 0.72, mat: facadeMatA, cap: 'terracotta' }
  ];

  for (const b of blocks) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), b.mat);
    mesh.position.set(b.x, 0.1 + b.h / 2, b.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.zoneId = 'S1';
    s1Group.add(mesh);

    // Parapet trim
    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(b.w + 0.06, 0.09, b.d + 0.06),
      b.cap === 'terracotta' ? terracottaMat : plasterMat
    );
    parapet.position.set(b.x, 0.1 + b.h + 0.045, b.z);
    parapet.castShadow = true;
    s1Group.add(parapet);

    if (b.cap === 'green') {
      const bed = new THREE.Mesh(
        new THREE.BoxGeometry(b.w * 0.82, 0.16, b.d * 0.82),
        roofGreenMat
      );
      bed.position.set(b.x, 0.1 + b.h + 0.1, b.z);
      bed.castShadow = true;
      s1Group.add(bed);
      rooftopBeds.push(bed);
    }
  }

  // Sleek 3-car Electric Tram / Shuttle gliding along the island loop
  const tramCars = [];
  const tramBodyMat = new THREE.MeshStandardMaterial({
    color: '#FAF7F0',
    roughness: 0.35,
    metalness: 0.12
  });
  const tramStripeMat = new THREE.MeshStandardMaterial({
    color: '#C45A34',
    roughness: 0.45
  });
  const tramGlassMat = new THREE.MeshStandardMaterial({
    color: '#2A3A3A',
    roughness: 0.2,
    metalness: 0.5
  });

  for (let i = 0; i < 3; i++) {
    const car = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.52), tramBodyMat);
    shell.position.y = 0.16;
    shell.castShadow = true;
    car.add(shell);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.252, 0.06, 0.5), tramStripeMat);
    stripe.position.y = 0.11;
    car.add(stripe);

    const windowBand = new THREE.Mesh(new THREE.BoxGeometry(0.248, 0.08, 0.44), tramGlassMat);
    windowBand.position.y = 0.2;
    car.add(windowBand);

    s1Group.add(car);
    tramCars.push(car);
  }

  addHitProxy(s1Group, 'S1', [3.6, 2.5, 3.8], [3.85, 1.25, 2.6]);

  // =========================================================================
  // ZONE S2: Pusat K3 & Komunitas (NE East Bank)
  // =========================================================================
  const s2Group = new THREE.Group();
  s2Group.name = 'zone-S2';
  s2Group.userData.zoneId = 'S2';
  group.add(s2Group);

  // U-shaped modernist courtyard campus
  const northWing = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.05, 0.72), timberMat);
  northWing.position.set(3.85, 0.62, -3.2);
  northWing.castShadow = true;
  northWing.receiveShadow = true;
  northWing.userData.zoneId = 'S2';
  s2Group.add(northWing);

  const westWing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.85, 1.75), timberMat);
  westWing.position.set(3.01, 0.52, -2.15);
  westWing.castShadow = true;
  westWing.receiveShadow = true;
  westWing.userData.zoneId = 'S2';
  s2Group.add(westWing);

  const eastWing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.92, 1.45), plasterMat);
  eastWing.position.set(4.69, 0.56, -2.25);
  eastWing.castShadow = true;
  eastWing.receiveShadow = true;
  eastWing.userData.zoneId = 'S2';
  s2Group.add(eastWing);

  // Sawtooth skylight roof on north training hall
  for (let i = -1; i <= 1; i++) {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.42, 4), plasterMat);
    tooth.rotation.y = Math.PI / 4;
    tooth.scale.set(1.15, 0.8, 0.9);
    tooth.position.set(3.85 + i * 0.72, 1.3, -3.2);
    tooth.castShadow = true;
    s2Group.add(tooth);
  }

  // Terracotta safety-flag canopy marker at courtyard entrance
  const entryCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.08, 0.62), terracottaMat);
  entryCanopy.position.set(3.85, 0.68, -1.55);
  entryCanopy.castShadow = true;
  s2Group.add(entryCanopy);

  // Courtyard landscaped trees responding to wellbeing
  const courtyardTrees = [];
  const treeFoliageMat = new THREE.MeshStandardMaterial({ color: '#3E6F4E', roughness: 0.85 });
  const treeTrunkMat = new THREE.MeshStandardMaterial({ color: '#755A44', roughness: 0.92 });
  const courtPositions = [
    [3.85, -2.25],
    [3.52, -1.85],
    [4.15, -1.85]
  ];
  for (const [cx, cz] of courtPositions) {
    const t = new THREE.Group();
    t.position.set(cx, 0.1, cz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.34, 6), treeTrunkMat);
    trunk.position.y = 0.17;
    t.add(trunk);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), treeFoliageMat);
    crown.position.y = 0.45;
    crown.castShadow = true;
    t.add(crown);
    s2Group.add(t);
    courtyardTrees.push(t);
  }

  addHitProxy(s2Group, 'S2', [2.8, 2.0, 2.8], [3.85, 1.0, -2.4]);

  const tmpPos = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();
  let tramProgress = 0.0;

  function update(time, dt, esgState, lightingMode) {
    const wellNorm = esgState.params.wellbeing / 100;
    const mobNorm = esgState.params.mobility / 100;

    // Rooftop gardens scale smoothly with wellbeing
    for (const bed of rooftopBeds) {
      bed.scale.y = THREE.MathUtils.lerp(bed.scale.y, 0.25 + wellNorm * 1.15, Math.min(1, dt * 3));
      bed.visible = wellNorm > 0.1;
    }

    // Courtyard trees respond to wellbeing
    for (let i = 0; i < courtyardTrees.length; i++) {
      const s = THREE.MathUtils.lerp(0.25, 1.12, wellNorm);
      courtyardTrees[i].scale.set(s, s, s);
    }

    // Warm window glow slightly brighter in golden hour and higher wellbeing
    const baseEmissive = lightingMode === 'golden' ? 0.32 : 0.06;
    const targetEmissive = baseEmissive + wellNorm * 0.16;
    facadeMatA.emissiveIntensity = THREE.MathUtils.lerp(facadeMatA.emissiveIntensity, targetEmissive, dt * 2.5);
    facadeMatB.emissiveIntensity = facadeMatA.emissiveIntensity;

    // Electric tram motion along CatmullRomCurve3 loop
    const speed = 0.018 + mobNorm * 0.055;
    tramProgress = (tramProgress + dt * speed) % 1;

    for (let i = 0; i < tramCars.length; i++) {
      const car = tramCars[i];
      // Show 1 car at low mobility, 2 at medium, 3 at high
      car.visible = i === 0 || (i === 1 && mobNorm > 0.32) || (i === 2 && mobNorm > 0.65);

      const u = (tramProgress - i * 0.025 + 1) % 1;
      tramCurve.getPointAt(u, tmpPos);
      tramCurve.getTangentAt(u, tmpTan);

      car.position.set(tmpPos.x, 0.12, tmpPos.z);
      lookTarget.set(tmpPos.x + tmpTan.x, 0.12, tmpPos.z + tmpTan.z);
      car.lookAt(lookTarget);
    }
  }

  return { group, update };
}
