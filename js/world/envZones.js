import * as THREE from 'three';
import {
  createStoneGrainTexture,
  createSolarCellTexture,
  createSmokePuffTexture
} from './textures.js';
import { riverCenterX, riverHalfWidth } from './island.js';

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
 * Environmental Zones:
 * - E1: Transisi Energi (thermal smokestacks + smoke pool, wind turbines, solar terrace, battery bank)
 * - E2: Koridor Ekologi & Karbon Biru (instanced pine forest + mangrove estuary corridor)
 */
export function buildEnvZones() {
  const group = new THREE.Group();
  group.name = 'env-zones';

  const stoneTex = createStoneGrainTexture('#DFD9C8', 256, 2);
  const solarTex = createSolarCellTexture(256);
  const smokeTex = createSmokePuffTexture(128);

  // =========================================================================
  // ZONE E1: Transisi Energi (NW bank & ridge)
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

  // Compact turbine hall / legacy power station base
  const hall = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 1.45), concreteMat);
  hall.position.set(-3.3, 0.42, -1.75);
  hall.castShadow = true;
  hall.receiveShadow = true;
  hall.userData.zoneId = 'E1';
  e1Group.add(hall);

  // Sawtooth roof louvers on the hall
  for (let i = -1; i <= 1; i++) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 1.25), steelMat);
    cap.position.set(-3.3 + i * 0.62, 0.92, -1.75);
    cap.castShadow = true;
    e1Group.add(cap);
  }

  // Twin industrial smokestacks
  const stackTops = [];
  const stackPositions = [
    [-3.75, -1.95, 2.15],
    [-2.85, -1.5, 1.8]
  ];
  for (const [sx, sz, sh] of stackPositions) {
    const stack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.24, sh, 16),
      concreteMat
    );
    stack.position.set(sx, 0.82 + sh / 2, sz);
    stack.castShadow = true;
    stack.receiveShadow = true;
    stack.userData.zoneId = 'E1';
    e1Group.add(stack);

    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.155, 0.168, 0.2, 16),
      stackBandMat
    );
    band.position.set(sx, 0.82 + sh * 0.78, sz);
    e1Group.add(band);

    stackTops.push(new THREE.Vector3(sx, 0.82 + sh + 0.08, sz));
  }

  // Soft matte smoke sprite pool (no glowing particles)
  const smokePool = [];
  const smokeCount = 42;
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
      phase: (i / smokeCount),
      driftAngle: (i * 1.37) % (Math.PI * 2),
      speed: 0.22 + (i % 5) * 0.032
    });
  }

  // Battery Energy Storage System (BESS) clean modules beside hall
  const batteryMat = new THREE.MeshStandardMaterial({
    color: '#F2EFE6',
    roughness: 0.55,
    metalness: 0.12
  });
  const batteryAccentMat = new THREE.MeshStandardMaterial({
    color: '#2D5A43',
    roughness: 0.6
  });
  const batteryGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const unit = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.92), batteryMat);
    unit.position.set(-2.05 + i * 0.44, 0.21, -2.55);
    unit.castShadow = true;
    unit.receiveShadow = true;
    unit.userData.zoneId = 'E1';
    batteryGroup.add(unit);

    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.05, 0.72), batteryAccentMat);
    strip.position.set(-2.05 + i * 0.44, 0.36, -2.55);
    batteryGroup.add(strip);
  }
  batteryGroup.position.set(-0.15, 0, -0.35);
  e1Group.add(batteryGroup);

  // 3 Articulated Architectural Wind Turbines on the NW ridge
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
    { x: -5.45, y: 0.68, z: -4.1, h: 2.55, scale: 1.0, phase: 0.0 },
    { x: -4.15, y: 0.36, z: -4.6, h: 2.25, scale: 0.9, phase: 1.9 },
    { x: -6.15, y: 0.36, z: -2.4, h: 2.05, scale: 0.84, phase: 3.7 }
  ];

  for (const spec of turbineSpecs) {
    const tGroup = new THREE.Group();
    tGroup.position.set(spec.x, spec.y, spec.z);
    tGroup.rotation.y = Math.PI * 0.24; // Facing prevailing SW breeze

    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.1, 14), concreteMat);
    pad.position.y = 0.05;
    pad.receiveShadow = true;
    tGroup.add(pad);

    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.11, spec.h, 12),
      turbineMat
    );
    mast.position.y = spec.h / 2 + 0.06;
    mast.castShadow = true;
    mast.userData.zoneId = 'E1';
    tGroup.add(mast);

    const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.42), turbineMat);
    nacelle.position.set(0, spec.h + 0.08, -0.04);
    nacelle.castShadow = true;
    tGroup.add(nacelle);

    const rotor = new THREE.Group();
    rotor.position.set(0, spec.h + 0.08, 0.19);
    rotor.rotation.z = spec.phase;

    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 10), hubAccentMat);
    spinner.rotation.x = Math.PI / 2;
    spinner.position.z = 0.06;
    rotor.add(spinner);

    for (let b = 0; b < 3; b++) {
      const bladePivot = new THREE.Group();
      bladePivot.rotation.z = (b * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.065, 1.08 * spec.scale, 0.022),
        turbineMat
      );
      blade.position.y = 0.54 * spec.scale;
      blade.rotation.y = 0.18;
      blade.castShadow = true;
      bladePivot.add(blade);
      rotor.add(bladePivot);
    }

    tGroup.add(rotor);
    e1Group.add(tGroup);
    turbines.push(rotor);
  }

  // Solar Photovoltaic Terrace (tilted rows)
  const solarPanelMat = new THREE.MeshStandardMaterial({
    map: solarTex,
    roughness: 0.28,
    metalness: 0.35
  });
  const solarPanels = [];
  const solarOrigin = new THREE.Group();
  solarOrigin.position.set(-5.25, 0.02, -0.15);
  e1Group.add(solarOrigin);

  const panelGeo = new THREE.BoxGeometry(0.95, 0.035, 0.56);
  const standGeo = new THREE.CylinderGeometry(0.025, 0.03, 0.28, 6);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const holder = new THREE.Group();
      holder.position.set((col - 1) * 1.15, 0, (row - 1) * 0.85);

      const stand = new THREE.Mesh(standGeo, steelMat);
      stand.position.y = 0.14;
      holder.add(stand);

      const panel = new THREE.Mesh(panelGeo, solarPanelMat);
      panel.position.y = 0.28;
      panel.rotation.x = 0.42;
      panel.castShadow = true;
      panel.receiveShadow = true;
      panel.userData.zoneId = 'E1';
      holder.add(panel);

      solarOrigin.add(holder);
      solarPanels.push({ holder, threshold: (row * 3 + col) / 11 });
    }
  }

  addHitProxy(e1Group, 'E1', [5.6, 3.6, 5.2], [-4.4, 1.8, -2.5]);

  // =========================================================================
  // ZONE E2: Koridor Ekologi & Karbon Biru (SW bank + river mangroves)
  // =========================================================================
  const e2Group = new THREE.Group();
  e2Group.name = 'zone-E2';
  e2Group.userData.zoneId = 'E2';
  group.add(e2Group);

  const rng = mulberry32(2026);
  const treeCount = 104;
  const treeSpecs = [];

  for (let i = 0; i < treeCount; i++) {
    let tx, tz, ty = 0, isMangrove = false;

    if (i < 24) {
      // Coastal mangrove corridor clinging along the west river bank
      tz = 0.8 + rng() * 6.4;
      const bankEdge = riverCenterX(tz) - riverHalfWidth(tz);
      tx = bankEdge - 0.18 - rng() * 0.85;
      ty = -0.02;
      isMangrove = true;
    } else if (i < 40) {
      // Sparse riparian trees on the upper west edge near the bridge
      tz = -6.8 + rng() * 5.2;
      const bankEdge = riverCenterX(tz) - riverHalfWidth(tz);
      tx = bankEdge - 0.4 - rng() * 1.4;
      if (tx < -7.2) tx = -7.2 + rng() * 0.6;
      ty = 0;
    } else {
      // Rich pine & broadleaf grove across the SW hillside
      tx = -7.1 + rng() * 4.5;
      tz = 1.45 + rng() * 5.65;
      const bankEdge = riverCenterX(tz) - riverHalfWidth(tz);
      if (tx > bankEdge - 0.65) {
        tx = bankEdge - 0.8 - rng() * 1.2;
      }
      ty = 0;
    }

    treeSpecs.push({
      x: tx,
      y: ty,
      z: tz,
      isMangrove,
      scale: isMangrove ? 0.68 + rng() * 0.42 : 0.72 + rng() * 0.68,
      rot: rng() * Math.PI * 2,
      threshold: (i / treeCount) * 0.85
    });
  }

  // Instanced trunks
  const trunkGeo = new THREE.CylinderGeometry(0.045, 0.075, 0.56, 6);
  trunkGeo.translate(0, 0.28, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#6E5542', roughness: 0.92 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  trunks.castShadow = true;
  trunks.receiveShadow = true;
  trunks.userData.zoneId = 'E2';
  e2Group.add(trunks);

  // Instanced lower foliage tiers
  const canopyGeoLow = new THREE.ConeGeometry(0.36, 0.78, 7);
  canopyGeoLow.translate(0, 0.68, 0);
  const canopyMat = new THREE.MeshStandardMaterial({ color: '#3E6B4D', roughness: 0.86 });
  const canopiesLow = new THREE.InstancedMesh(canopyGeoLow, canopyMat, treeCount);
  canopiesLow.castShadow = true;
  canopiesLow.receiveShadow = true;
  canopiesLow.userData.zoneId = 'E2';
  e2Group.add(canopiesLow);

  // Instanced upper foliage tiers
  const canopyGeoHigh = new THREE.ConeGeometry(0.26, 0.62, 7);
  canopyGeoHigh.translate(0, 1.05, 0);
  const canopiesHigh = new THREE.InstancedMesh(canopyGeoHigh, canopyMat, treeCount);
  canopiesHigh.castShadow = true;
  canopiesHigh.userData.zoneId = 'E2';
  e2Group.add(canopiesHigh);

  // Small ecological observation boardwalk pier along the estuary
  const boardMat = new THREE.MeshStandardMaterial({ color: '#9D734E', roughness: 0.8 });
  const boardwalk = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 2.2), boardMat);
  boardwalk.position.set(-2.3, 0.14, 4.9);
  boardwalk.rotation.y = 0.22;
  boardwalk.castShadow = true;
  boardwalk.receiveShadow = true;
  e2Group.add(boardwalk);

  const shelterRoof = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.95), boardMat);
  shelterRoof.position.set(-2.55, 0.78, 5.75);
  shelterRoof.castShadow = true;
  e2Group.add(shelterRoof);
  for (const ox of [-0.36, 0.36]) {
    for (const oz of [-0.36, 0.36]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 6), steelMat);
      post.position.set(-2.55 + ox, 0.36, 5.75 + oz);
      e2Group.add(post);
    }
  }

  addHitProxy(e2Group, 'E2', [5.2, 2.3, 5.6], [-4.2, 1.0, 4.0]);

  const dummy = new THREE.Object3D();
  const dryLeaf = new THREE.Color('#8E825B');
  const lushPine = new THREE.Color('#2E5F44');
  const currentLeaf = new THREE.Color();
  const smokeDirty = new THREE.Color('#4B4640');
  const smokeClean = new THREE.Color('#EAE6DE');

  let currentRest = 0.64;
  let currentRenew = 0.62;

  function update(time, dt, esgState) {
    const targetRenew = esgState.params.renewableMix / 100;
    const targetRest = esgState.params.restoration / 100;
    currentRenew = THREE.MathUtils.lerp(currentRenew, targetRenew, Math.min(1, dt * 3.5));
    currentRest = THREE.MathUtils.lerp(currentRest, targetRest, Math.min(1, dt * 3.0));

    // Spin wind turbines proportional to renewable mix
    const spinSpeed = 0.25 + currentRenew * 2.85;
    for (let i = 0; i < turbines.length; i++) {
      turbines[i].rotation.z -= spinSpeed * dt * (1 + i * 0.06);
    }

    // Deploy solar terrace panels smoothly
    for (const sp of solarPanels) {
      const factor = THREE.MathUtils.clamp((currentRenew - sp.threshold) / 0.25, 0.02, 1);
      sp.holder.scale.set(factor, factor, factor);
      sp.holder.visible = factor > 0.05;
    }

    // Raise BESS clean battery bank subtly as renewables rise
    batteryGroup.scale.y = THREE.MathUtils.lerp(0.28, 1.08, currentRenew);

    // Update chimney smoke sprites (intensity = 1 - renewableMix)
    const pollution = 1 - currentRenew;
    for (const p of smokePool) {
      p.phase = (p.phase + dt * p.speed * (0.55 + pollution * 0.85)) % 1;
      const t = p.phase;
      const rise = t * (0.85 + pollution * 2.55);
      const driftX = Math.sin(time * 0.6 + p.driftAngle) * 0.14 + t * (0.55 + pollution * 0.9);
      const driftZ = Math.cos(time * 0.5 + p.driftAngle) * 0.12 - t * 0.28;

      p.sprite.position.set(p.origin.x + driftX, p.origin.y + rise, p.origin.z + driftZ);
      const s = 0.24 + t * (0.65 + pollution * 0.95);
      p.sprite.scale.set(s, s, 1);

      const envelope = Math.sin(t * Math.PI);
      p.sprite.material.opacity = envelope * Math.pow(pollution, 1.05) * 0.58;
      p.sprite.material.color.copy(smokeClean).lerp(smokeDirty, pollution);
    }

    // Update instanced forest & mangroves
    currentLeaf.copy(dryLeaf).lerp(lushPine, THREE.MathUtils.smoothstep(currentRest, 0.1, 0.9));
    canopyMat.color.copy(currentLeaf);

    for (let i = 0; i < treeCount; i++) {
      const spec = treeSpecs[i];
      const growth = THREE.MathUtils.clamp((currentRest * 1.15 - spec.threshold) / 0.28, 0.0, 1.0);
      const ease = growth * growth * (3 - 2 * growth);
      const s = spec.scale * (spec.isMangrove ? Math.max(0.18, ease) : ease);

      dummy.position.set(spec.x, spec.y, spec.z);
      dummy.rotation.set(0, spec.rot, Math.sin(time * 0.9 + i) * 0.018 * ease);
      dummy.scale.set(s, s * (spec.isMangrove ? 0.78 : 1.0), s);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);
      canopiesLow.setMatrixAt(i, dummy.matrix);
      canopiesHigh.setMatrixAt(i, dummy.matrix);
    }
    trunks.instanceMatrix.needsUpdate = true;
    canopiesLow.instanceMatrix.needsUpdate = true;
    canopiesHigh.instanceMatrix.needsUpdate = true;
  }

  return { group, update };
}
