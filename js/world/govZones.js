import * as THREE from 'three';
import { createStoneGrainTexture } from './textures.js';
import { riverCenterX } from './island.js';

function addHitProxy(group, zoneId, size, offset) {
  const geo = new THREE.BoxGeometry(size[0], size[1], size[2]);
  const mat = new THREE.MeshBasicMaterial({ visible: false });
  const proxy = new THREE.Mesh(geo, mat);
  proxy.position.set(offset[0], offset[1], offset[2]);
  proxy.userData.zoneId = zoneId;
  group.add(proxy);
}

/**
 * Governance Zones:
 * - G1: Menara Transparansi & Audit (limestone observatory + kinetic brass/slate rings + audit arcs)
 * - G2: Pelabuhan Rantai Pasok Hijau (estuary dock, animated gantry crane, containers, electric barge)
 */
export function buildGovZones() {
  const group = new THREE.Group();
  group.name = 'gov-zones';

  const stoneTex = createStoneGrainTexture('#EAE3D3', 256, 2);

  const limestoneMat = new THREE.MeshStandardMaterial({
    color: '#EDE6D6',
    map: stoneTex,
    roughness: 0.85
  });
  const indigoMat = new THREE.MeshStandardMaterial({
    color: '#26466D',
    roughness: 0.42,
    metalness: 0.25
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#BC9F65',
    roughness: 0.34,
    metalness: 0.72
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#9CB8CC',
    roughness: 0.14,
    metalness: 0.1,
    transmission: 0.42,
    transparent: true,
    opacity: 0.78
  });

  // =========================================================================
  // ZONE G1: Menara Transparansi & Audit (North Central Axis)
  // =========================================================================
  const g1Group = new THREE.Group();
  g1Group.name = 'zone-G1';
  g1Group.userData.zoneId = 'G1';
  group.add(g1Group);

  const g1X = riverCenterX(-3.3) + 0.1;
  const g1Z = -3.35;

  // Stepped circular podium
  const podium1 = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.22, 24), limestoneMat);
  podium1.position.set(g1X, 0.22, g1Z);
  podium1.receiveShadow = true;
  podium1.castShadow = true;
  podium1.userData.zoneId = 'G1';
  g1Group.add(podium1);

  const podium2 = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.92, 0.18, 24), indigoMat);
  podium2.position.set(g1X, 0.42, g1Z);
  podium2.castShadow = true;
  g1Group.add(podium2);

  // Fluted limestone colonnade fins around a frosted glass core
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 2.25, 16), glassMat);
  core.position.set(g1X, 1.62, g1Z);
  core.castShadow = true;
  core.userData.zoneId = 'G1';
  g1Group.add(core);

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.35, 0.24), limestoneMat);
    fin.position.set(
      g1X + Math.cos(angle) * 0.58,
      1.66,
      g1Z + Math.sin(angle) * 0.58
    );
    fin.rotation.y = -angle;
    fin.castShadow = true;
    g1Group.add(fin);
  }

  // Crown ring collar
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 10, 28), brassMat);
  crown.rotation.x = Math.PI / 2;
  crown.position.set(g1X, 2.86, g1Z);
  crown.castShadow = true;
  g1Group.add(crown);

  // 3 Concentric Kinetic Telemetry Rings (align in harmony at high transparency)
  const rings = [];
  const ringConfigs = [
    { radius: 0.72, tube: 0.032, mat: brassMat },
    { radius: 0.52, tube: 0.028, mat: indigoMat },
    { radius: 0.34, tube: 0.026, mat: brassMat }
  ];
  const ringPivot = new THREE.Group();
  ringPivot.position.set(g1X, 3.45, g1Z);
  g1Group.add(ringPivot);

  for (const cfg of ringConfigs) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(cfg.radius, cfg.tube, 10, 36), cfg.mat);
    r.castShadow = true;
    ringPivot.add(r);
    rings.push(r);
  }

  // Central beacon sphere (matte slate-gold, no sci-fi glow)
  const coreOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.14, 1),
    new THREE.MeshStandardMaterial({
      color: '#26466D',
      roughness: 0.28,
      metalness: 0.55,
      emissive: new THREE.Color('#3B6EA5'),
      emissiveIntensity: 0.22
    })
  );
  ringPivot.add(coreOrb);

  // Audit Traceability Arcs linking G1 to E1, E2, S1, S2, G2
  const arcTargets = [
    new THREE.Vector3(-4.0, 1.35, -2.2), // E1
    new THREE.Vector3(-3.3, 0.65, 3.2),  // E2
    new THREE.Vector3(3.6, 1.3, 2.4),    // S1
    new THREE.Vector3(3.85, 1.15, -2.3), // S2
    new THREE.Vector3(0.25, 0.45, 4.7)   // G2
  ];

  const arcOrigin = new THREE.Vector3(g1X, 3.45, g1Z);
  const arcMat = new THREE.MeshStandardMaterial({
    color: '#26466D',
    roughness: 0.4,
    transparent: true,
    opacity: 0.48,
    depthWrite: false
  });
  const pulseMat = new THREE.MeshBasicMaterial({
    color: '#D4B475',
    transparent: true,
    opacity: 0.9
  });
  const pulseGeo = new THREE.SphereGeometry(0.065, 10, 10);

  const traceArcs = [];
  for (let i = 0; i < arcTargets.length; i++) {
    const end = arcTargets[i];
    const mid = arcOrigin.clone().lerp(end, 0.5);
    mid.y += 1.45 + (i % 2) * 0.4;
    const curve = new THREE.QuadraticBezierCurve3(arcOrigin, mid, end);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.014, 6, false), arcMat);
    g1Group.add(tube);

    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    g1Group.add(pulse);

    traceArcs.push({ curve, pulse, phase: i * 0.21 });
  }

  addHitProxy(g1Group, 'G1', [2.6, 4.6, 2.6], [g1X, 2.1, g1Z]);

  // =========================================================================
  // ZONE G2: Pelabuhan Rantai Pasok Hijau (South Estuary Dock)
  // =========================================================================
  const g2Group = new THREE.Group();
  g2Group.name = 'zone-G2';
  g2Group.userData.zoneId = 'G2';
  group.add(g2Group);

  const dockX = riverCenterX(5.2) + 1.42;
  const dockZ = 5.15;

  const dockMat = new THREE.MeshStandardMaterial({
    color: '#CFC7B5',
    map: stoneTex,
    roughness: 0.9
  });
  const dockDeck = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.36, 3.0), dockMat);
  dockDeck.position.set(dockX, -0.02, dockZ);
  dockDeck.receiveShadow = true;
  dockDeck.castShadow = true;
  dockDeck.userData.zoneId = 'G2';
  g2Group.add(dockDeck);

  // Modular color-coded shipping containers (terracotta, slate-indigo, botanical sage)
  const containerColors = ['#26466D', '#C45A34', '#2D5A43', '#D4B475'];
  const containerGeo = new THREE.BoxGeometry(0.4, 0.28, 0.86);
  const cSpecs = [
    [dockX + 0.32, 0.3, dockZ - 0.85, 0],
    [dockX + 0.32, 0.3, dockZ + 0.12, 2],
    [dockX + 0.32, 0.58, dockZ - 0.85, 1],
    [dockX - 0.18, 0.3, dockZ - 0.92, 3],
    [dockX + 0.32, 0.3, dockZ + 1.04, 0]
  ];
  for (const [cx, cy, cz, ci] of cSpecs) {
    const cMat = new THREE.MeshStandardMaterial({ color: containerColors[ci], roughness: 0.65 });
    const box = new THREE.Mesh(containerGeo, cMat);
    box.position.set(cx, cy, cz);
    box.castShadow = true;
    box.receiveShadow = true;
    box.userData.zoneId = 'G2';
    g2Group.add(box);
  }

  // Minimalist gantry crane straddling the quay edge
  const craneGroup = new THREE.Group();
  craneGroup.position.set(dockX - 0.32, 0.16, dockZ + 0.35);
  const craneMat = new THREE.MeshStandardMaterial({ color: '#26466D', roughness: 0.45, metalness: 0.4 });
  for (const lx of [-0.36, 0.36]) {
    for (const lz of [-0.52, 0.52]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.38, 0.065), craneMat);
      leg.position.set(lx, 0.69, lz);
      leg.castShadow = true;
      craneGroup.add(leg);
    }
  }
  const boom = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.09, 0.14), craneMat);
  boom.position.set(-0.42, 1.38, 0);
  boom.castShadow = true;
  craneGroup.add(boom);

  const trolley = new THREE.Group();
  trolley.position.set(-0.55, 1.3, 0);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.18), brassMat);
  trolley.add(cab);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 6), craneMat);
  cable.position.y = -0.3;
  trolley.add(cable);
  const load = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.2, 0.52),
    new THREE.MeshStandardMaterial({ color: '#2D5A43', roughness: 0.62 })
  );
  load.position.y = -0.62;
  load.castShadow = true;
  trolley.add(load);
  craneGroup.add(trolley);
  g2Group.add(craneGroup);

  // Small electric supply barge floating gently on the estuary water
  const barge = new THREE.Group();
  const bargeX = riverCenterX(5.2) - 0.12;
  barge.position.set(bargeX, -0.15, 5.15);

  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.2, 1.85),
    new THREE.MeshStandardMaterial({ color: '#3B4849', roughness: 0.55 })
  );
  hull.castShadow = true;
  barge.add(hull);

  const deckHouse = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.28, 0.42),
    limestoneMat
  );
  deckHouse.position.set(0, 0.22, -0.58);
  deckHouse.castShadow = true;
  barge.add(deckHouse);

  const cargo1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.22, 0.72),
    new THREE.MeshStandardMaterial({ color: '#C45A34', roughness: 0.68 })
  );
  cargo1.position.set(0, 0.21, 0.18);
  cargo1.castShadow = true;
  barge.add(cargo1);

  const cargo2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.22, 0.36),
    new THREE.MeshStandardMaterial({ color: '#2D5A43', roughness: 0.68 })
  );
  cargo2.position.set(0, 0.43, 0.18);
  cargo2.castShadow = true;
  barge.add(cargo2);

  g2Group.add(barge);

  addHitProxy(g2Group, 'G2', [3.3, 2.2, 3.6], [dockX - 0.6, 0.9, dockZ]);

  const tmpPt = new THREE.Vector3();

  function update(time, dt, esgState) {
    const transNorm = esgState.params.transparency / 100;
    const supplyNorm = esgState.params.supplyChain / 100;

    // Kinetic telemetry rings: harmonic alignment when transparency is high, slight wobble when low
    const disorder = 1 - transNorm;
    const alignLerp = Math.min(1, dt * 3.0);

    rings[0].rotation.x = THREE.MathUtils.lerp(
      rings[0].rotation.x,
      Math.PI / 2 + Math.sin(time * 0.9) * disorder * 0.55,
      alignLerp
    );
    rings[0].rotation.y += dt * (0.28 + transNorm * 0.45);

    rings[1].rotation.x = THREE.MathUtils.lerp(
      rings[1].rotation.x,
      0.38 + Math.cos(time * 1.1) * disorder * 0.5,
      alignLerp
    );
    rings[1].rotation.z -= dt * (0.35 + transNorm * 0.55);

    rings[2].rotation.y = THREE.MathUtils.lerp(
      rings[2].rotation.y,
      time * (0.4 + transNorm * 0.65),
      alignLerp
    );
    rings[2].rotation.x = Math.sin(time * 0.7) * (0.25 + disorder * 0.4);

    coreOrb.rotation.y += dt * 0.6;
    coreOrb.position.y = Math.sin(time * 1.8) * 0.035;

    // Audit traceability arcs opacity & pulse speed
    const linkStrength = transNorm * 0.62 + supplyNorm * 0.38;
    arcMat.opacity = THREE.MathUtils.lerp(arcMat.opacity, 0.08 + linkStrength * 0.52, dt * 3.0);

    for (const a of traceArcs) {
      a.pulse.visible = linkStrength > 0.2;
      const t = (time * (0.2 + linkStrength * 0.38) + a.phase) % 1;
      a.curve.getPointAt(t, tmpPt);
      a.pulse.position.copy(tmpPt);
      const s = 0.7 + Math.sin(t * Math.PI) * 0.65;
      a.pulse.scale.set(s, s, s);
    }

    // Gentle gantry trolley movement along the boom
    trolley.position.x = -0.58 + Math.sin(time * (0.35 + supplyNorm * 0.4)) * 0.55;
    cable.scale.y = 0.78 + Math.sin(time * 0.9) * 0.22;
    load.position.y = -0.35 - cable.scale.y * 0.28;

    // Electric barge gentle bobbing on estuary water
    barge.position.y = -0.16 + Math.sin(time * 1.45) * 0.025;
    barge.rotation.z = Math.sin(time * 1.1) * 0.022;
    barge.rotation.x = Math.cos(time * 0.85) * 0.014;
  }

  return { group, update };
}
