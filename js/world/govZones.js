import * as THREE from 'three';
import { createStoneGrainTexture } from './textures.js';
import { riverCenterX, WATER_LEVEL } from './island.js';

function addHitProxy(group, zoneId, size, offset) {
  const geo = new THREE.BoxGeometry(size[0], size[1], size[2]);
  const mat = new THREE.MeshBasicMaterial({ visible: false });
  const proxy = new THREE.Mesh(geo, mat);
  proxy.position.set(offset[0], offset[1], offset[2]);
  proxy.userData.zoneId = zoneId;
  group.add(proxy);
}

/**
 * Continental 240×240 Governance Zones:
 * - G1: Monumental Delta Citadel (12-fin limestone colonnade, 4 huge concentric telemetry rings,
 *       8 sweeping continental audit traceability arcs reaching across the entire region)
 * - G2: Deep-Water Maritime Port Peninsula (concrete quay, curved breakwater & tall lighthouse,
 *       2 solar warehouses, 5 animated gantry cranes, ~80 instanced shipping containers, 4 vessels)
 */
export function buildGovZones() {
  const group = new THREE.Group();
  group.name = 'gov-zones-240';

  const stoneTex = createStoneGrainTexture('#EAE3D3', 256, 3);
  const limestoneMat = new THREE.MeshStandardMaterial({ color: '#EDE6D6', map: stoneTex, roughness: 0.85 });
  const indigoMat = new THREE.MeshStandardMaterial({ color: '#26466D', roughness: 0.42, metalness: 0.25 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#BC9F65', roughness: 0.34, metalness: 0.72 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#9CB8CC',
    roughness: 0.14,
    metalness: 0.1,
    transmission: 0.42,
    transparent: true,
    opacity: 0.78
  });

  // =========================================================================
  // ZONE G1: Monumental Governance Citadel (North-Central Delta Island)
  // =========================================================================
  const g1Group = new THREE.Group();
  g1Group.name = 'zone-G1';
  g1Group.userData.zoneId = 'G1';
  group.add(g1Group);

  const g1X = riverCenterX(-22);
  const g1Z = -22;
  const g1BaseY = 1.25;

  const podium1 = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.2, 0.72, 32), limestoneMat);
  podium1.position.set(g1X, g1BaseY + 0.3, g1Z);
  podium1.receiveShadow = true;
  podium1.castShadow = true;
  podium1.userData.zoneId = 'G1';
  g1Group.add(podium1);

  const podium2 = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 4.25, 0.65, 32), indigoMat);
  podium2.position.set(g1X, g1BaseY + 0.98, g1Z);
  podium2.castShadow = true;
  g1Group.add(podium2);

  const core = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.25, 9.6, 24), glassMat);
  core.position.set(g1X, g1BaseY + 6.0, g1Z);
  core.castShadow = true;
  core.userData.zoneId = 'G1';
  g1Group.add(core);

  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.38, 10.0, 0.88), limestoneMat);
    fin.position.set(g1X + Math.cos(angle) * 2.48, g1BaseY + 6.1, g1Z + Math.sin(angle) * 2.48);
    fin.rotation.y = -angle;
    fin.castShadow = true;
    g1Group.add(fin);
  }

  const crown = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.22, 12, 36), brassMat);
  crown.rotation.x = Math.PI / 2;
  crown.position.set(g1X, g1BaseY + 11.15, g1Z);
  crown.castShadow = true;
  g1Group.add(crown);

  // 4 Huge Concentric Kinetic Telemetry Rings
  const ringPivot = new THREE.Group();
  ringPivot.position.set(g1X, g1BaseY + 14.0, g1Z);
  g1Group.add(ringPivot);

  const rings = [];
  const ringConfigs = [
    { radius: 3.4, tube: 0.12, mat: brassMat },
    { radius: 2.6, tube: 0.1, mat: indigoMat },
    { radius: 1.9, tube: 0.085, mat: brassMat },
    { radius: 1.25, tube: 0.075, mat: indigoMat }
  ];
  for (const cfg of ringConfigs) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(cfg.radius, cfg.tube, 10, 44), cfg.mat);
    r.castShadow = true;
    ringPivot.add(r);
    rings.push(r);
  }

  const coreOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 1),
    new THREE.MeshStandardMaterial({
      color: '#26466D',
      roughness: 0.28,
      metalness: 0.55,
      emissive: new THREE.Color('#3B6EA5'),
      emissiveIntensity: 0.24
    })
  );
  ringPivot.add(coreOrb);

  // 8 Sweeping Continental Audit Traceability Arcs
  const arcOrigin = new THREE.Vector3(g1X, g1BaseY + 14.0, g1Z);
  const arcTargets = [
    new THREE.Vector3(-24, 5.2, -18),  // E1 power complex
    new THREE.Vector3(-56, 8.8, -32),  // NW mountain wind farm
    new THREE.Vector3(-24, 7.2, 22),   // E2 ecological watchtower
    new THREE.Vector3(29.5, 4.5, 11.2),// S1 metro civic square
    new THREE.Vector3(52, 4.2, 4.0),   // Eastern suburbs & rail
    new THREE.Vector3(28, 4.5, -21.2), // S2 K3 campus
    new THREE.Vector3(24, 3.8, 38),    // G2 maritime port
    new THREE.Vector3(8, 9.8, 50)      // Offshore wind array
  ];

  const arcMat = new THREE.MeshStandardMaterial({
    color: '#26466D',
    roughness: 0.4,
    transparent: true,
    opacity: 0.42,
    depthWrite: false
  });
  const pulseMat = new THREE.MeshBasicMaterial({ color: '#D4B475', transparent: true, opacity: 0.92 });
  const pulseGeo = new THREE.SphereGeometry(0.32, 10, 10);

  const traceArcs = [];
  for (let i = 0; i < arcTargets.length; i++) {
    const end = arcTargets[i];
    const mid = arcOrigin.clone().lerp(end, 0.5);
    mid.y += 7.5 + (i % 3) * 2.5;
    const curve = new THREE.QuadraticBezierCurve3(arcOrigin, mid, end);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.065, 6, false), arcMat);
    g1Group.add(tube);

    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    g1Group.add(pulse);

    traceArcs.push({ curve, pulse, phase: i * 0.125 });
  }

  addHitProxy(g1Group, 'G1', [13, 20, 13], [g1X, 9.5, g1Z]);

  // =========================================================================
  // ZONE G2: Deep-Water Maritime Port Peninsula (x: 16..40, z: 30..46)
  // =========================================================================
  const g2Group = new THREE.Group();
  g2Group.name = 'zone-G2';
  g2Group.userData.zoneId = 'G2';
  group.add(g2Group);

  const dockMat = new THREE.MeshStandardMaterial({ color: '#CFC7B5', map: stoneTex, roughness: 0.9 });
  const quay = new THREE.Mesh(new THREE.BoxGeometry(24, 1.8, 14), dockMat);
  quay.position.set(28, 0.25, 37.5);
  quay.receiveShadow = true;
  quay.castShadow = true;
  quay.userData.zoneId = 'G2';
  g2Group.add(quay);

  // Curved Breakwater Jetty + Tall Coastal Lighthouse
  const jetty = new THREE.Mesh(new THREE.BoxGeometry(16, 1.2, 2.2), dockMat);
  jetty.position.set(10, 0.1, 43.2);
  jetty.rotation.y = 0.22;
  jetty.receiveShadow = true;
  g2Group.add(jetty);

  const lighthouse = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.78, 5.8, 16), limestoneMat);
  lighthouse.position.set(2.5, 3.0, 44.8);
  lighthouse.castShadow = true;
  g2Group.add(lighthouse);
  const lhBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.62, 0.85, 16),
    new THREE.MeshStandardMaterial({ color: '#C45A34', roughness: 0.6 })
  );
  lhBand.position.set(2.5, 4.6, 44.8);
  g2Group.add(lhBand);

  // 2 Solar-Roofed Green Logistics Warehouses
  for (const [wx, wz] of [[34.5, 34.0], [34.5, 40.5]]) {
    const wh = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.4, 4.6), limestoneMat);
    wh.position.set(wx, 2.35, wz);
    wh.castShadow = true;
    wh.receiveShadow = true;
    wh.userData.zoneId = 'G2';
    g2Group.add(wh);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.22, 4.9), indigoMat);
    roof.position.set(wx, 3.65, wz);
    g2Group.add(roof);
  }

  // ~80 Stacked Shipping Containers (InstancedMesh with per-instance colors!)
  const containerColors = [
    new THREE.Color('#26466D'),
    new THREE.Color('#C45A34'),
    new THREE.Color('#2D5A43'),
    new THREE.Color('#D4B475')
  ];
  const cSpots = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      const layers = 2 + ((row * 3 + col) % 3); // 2..4 stacks high (~72-80 containers)
      for (let l = 0; l < layers; l++) {
        cSpots.push({
          x: 20.5 + col * 1.65,
          y: 1.55 + l * 0.78,
          z: 33.2 + row * 2.65,
          colorIdx: (row + col + l) % containerColors.length
        });
      }
    }
  }
  const cGeo = new THREE.BoxGeometry(1.1, 0.75, 2.15);
  const cMat = new THREE.MeshStandardMaterial({ roughness: 0.65 });
  const containerInst = new THREE.InstancedMesh(cGeo, cMat, cSpots.length);
  containerInst.castShadow = true;
  containerInst.receiveShadow = true;
  containerInst.userData.zoneId = 'G2';

  const dummy = new THREE.Object3D();
  for (let i = 0; i < cSpots.length; i++) {
    const s = cSpots[i];
    dummy.position.set(s.x, s.y, s.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    containerInst.setMatrixAt(i, dummy.matrix);
    containerInst.setColorAt(i, containerColors[s.colorIdx]);
  }
  containerInst.instanceMatrix.needsUpdate = true;
  if (containerInst.instanceColor) containerInst.instanceColor.needsUpdate = true;
  g2Group.add(containerInst);

  // 5 Animated Gantry Cranes along western port quay edge
  const craneMat = new THREE.MeshStandardMaterial({ color: '#26466D', roughness: 0.45, metalness: 0.4 });
  const cranes = [];
  for (let i = 0; i < 5; i++) {
    const cz = 32.0 + i * 2.75;
    const cg = new THREE.Group();
    cg.position.set(16.8, 1.15, cz);
    for (const lx of [-0.85, 0.85]) {
      for (const lz of [-0.85, 0.85]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.4, 0.18), craneMat);
        leg.position.set(lx, 2.2, lz);
        leg.castShadow = true;
        cg.add(leg);
      }
    }
    const boom = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.28, 0.4), craneMat);
    boom.position.set(-1.35, 4.4, 0);
    boom.castShadow = true;
    cg.add(boom);

    const trolley = new THREE.Group();
    trolley.position.set(-1.6, 4.15, 0);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.46), brassMat);
    trolley.add(cab);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), craneMat);
    cable.position.y = -0.82;
    trolley.add(cable);
    const load = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.6, 1.55),
      new THREE.MeshStandardMaterial({ color: containerColors[i % 3], roughness: 0.62 })
    );
    load.position.y = -1.7;
    load.castShadow = true;
    trolley.add(load);
    cg.add(trolley);
    g2Group.add(cg);

    cranes.push({ trolley, cable, load, phase: i * 1.4 });
  }

  // 4 Electric Maritime Vessels
  function makeBarge(scale = 1.0, cargoColor = '#C45A34') {
    const b = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(2.1 * scale, 0.65 * scale, 5.4 * scale),
      new THREE.MeshStandardMaterial({ color: '#3B4849', roughness: 0.55 })
    );
    hull.castShadow = true;
    b.add(hull);
    const house = new THREE.Mesh(
      new THREE.BoxGeometry(1.6 * scale, 0.9 * scale, 1.3 * scale),
      limestoneMat
    );
    house.position.set(0, 0.68 * scale, -1.7 * scale);
    house.castShadow = true;
    b.add(house);
    const c1 = new THREE.Mesh(
      new THREE.BoxGeometry(1.4 * scale, 0.68 * scale, 2.2 * scale),
      new THREE.MeshStandardMaterial({ color: cargoColor, roughness: 0.66 })
    );
    c1.position.set(0, 0.65 * scale, 0.45 * scale);
    c1.castShadow = true;
    b.add(c1);
    const c2 = new THREE.Mesh(
      new THREE.BoxGeometry(1.4 * scale, 0.68 * scale, 1.1 * scale),
      new THREE.MeshStandardMaterial({ color: '#2D5A43', roughness: 0.66 })
    );
    c2.position.set(0, 1.32 * scale, 0.45 * scale);
    c2.castShadow = true;
    b.add(c2);
    return b;
  }

  const barge1 = makeBarge(1.05, '#C45A34');
  barge1.position.set(13.2, WATER_LEVEL + 0.12, 34.5);
  g2Group.add(barge1);

  const barge2 = makeBarge(1.0, '#26466D');
  barge2.position.set(13.2, WATER_LEVEL + 0.12, 41.2);
  g2Group.add(barge2);

  const bargeRiver = makeBarge(0.85, '#D4B475');
  g2Group.add(bargeRiver);

  const patrolBoat = makeBarge(0.55, '#2D5A43');
  g2Group.add(patrolBoat);

  addHitProxy(g2Group, 'G2', [32, 9, 20], [26, 3.5, 38]);

  const tmpPt = new THREE.Vector3();

  function update(time, dt, esgState) {
    const transNorm = esgState.params.transparency / 100;
    const supplyNorm = esgState.params.supplyChain / 100;

    const disorder = 1 - transNorm;
    const alignLerp = Math.min(1, dt * 3.0);

    rings[0].rotation.x = THREE.MathUtils.lerp(
      rings[0].rotation.x,
      Math.PI / 2 + Math.sin(time * 0.8) * disorder * 0.55,
      alignLerp
    );
    rings[0].rotation.y += dt * (0.24 + transNorm * 0.42);

    rings[1].rotation.x = THREE.MathUtils.lerp(
      rings[1].rotation.x,
      0.4 + Math.cos(time * 1.0) * disorder * 0.5,
      alignLerp
    );
    rings[1].rotation.z -= dt * (0.3 + transNorm * 0.5);

    rings[2].rotation.y = time * (0.35 + transNorm * 0.58);
    rings[2].rotation.x = Math.sin(time * 0.65) * (0.22 + disorder * 0.4);
    rings[3].rotation.z = time * (0.5 + transNorm * 0.7);
    rings[3].rotation.y = Math.cos(time * 0.9) * 0.4;

    coreOrb.rotation.y += dt * 0.6;
    coreOrb.position.y = Math.sin(time * 1.8) * 0.14;

    const linkStrength = transNorm * 0.62 + supplyNorm * 0.38;
    arcMat.opacity = THREE.MathUtils.lerp(arcMat.opacity, 0.08 + linkStrength * 0.48, dt * 3.0);
    for (const a of traceArcs) {
      a.pulse.visible = linkStrength > 0.2;
      const t = (time * (0.12 + linkStrength * 0.25) + a.phase) % 1;
      a.curve.getPointAt(t, tmpPt);
      a.pulse.position.copy(tmpPt);
      const s = 0.75 + Math.sin(t * Math.PI) * 0.6;
      a.pulse.scale.set(s, s, s);
    }

    for (const c of cranes) {
      c.trolley.position.x = -1.6 + Math.sin(time * (0.3 + supplyNorm * 0.35) + c.phase) * 1.45;
      c.cable.scale.y = 0.8 + Math.sin(time * 0.85 + c.phase) * 0.2;
      c.load.position.y = -0.95 - c.cable.scale.y * 0.78;
    }

    barge1.position.y = WATER_LEVEL + 0.12 + Math.sin(time * 1.3) * 0.08;
    barge2.position.y = WATER_LEVEL + 0.12 + Math.cos(time * 1.2) * 0.08;

    // Electric cargo barge cruising smoothly up & down the wide main river
    const rz = 16 + Math.sin(time * 0.09) * 12;
    const rx = riverCenterX(rz) + 1.4;
    bargeRiver.position.set(rx, WATER_LEVEL + 0.12 + Math.sin(time * 1.5) * 0.07, rz);
    bargeRiver.rotation.y = Math.cos(time * 0.09) > 0 ? 0 : Math.PI;

    // Patrol/survey vessel curving out through the coastal archipelago sea
    const ang = time * 0.12;
    const px = 4 + Math.cos(ang) * 28;
    const pz = 56 + Math.sin(ang) * 10;
    patrolBoat.position.set(px, WATER_LEVEL + 0.1 + Math.sin(time * 1.8) * 0.06, pz);
    patrolBoat.rotation.y = -ang;
  }

  return { group, update };
}
