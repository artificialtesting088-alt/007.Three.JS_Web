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
 * Expanded 50×50 Governance Zones:
 * - G1: Monumental Governance Citadel on the north-central peninsula (12-fin colonnade,
 *       4 concentric kinetic telemetry rings, 6 sweeping regional audit traceability arcs)
 * - G2: Deep-Water Green Supply Port (wide concrete quay, breakwater lighthouse, 3 gantry cranes,
 *       ~32 stacked containers, green warehouse, 2 electric barges, 1 bay survey boat)
 */
export function buildGovZones() {
  const group = new THREE.Group();
  group.name = 'gov-zones-50';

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
  // ZONE G1: Monumental Governance Citadel (North-Central Peninsula)
  // =========================================================================
  const g1Group = new THREE.Group();
  g1Group.name = 'zone-G1';
  g1Group.userData.zoneId = 'G1';
  group.add(g1Group);

  const g1X = riverCenterX(-11.5);
  const g1Z = -11.5;

  // Stepped circular civic podium
  const podium1 = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.85, 0.48, 32), limestoneMat);
  podium1.position.set(g1X, 0.4, g1Z);
  podium1.receiveShadow = true;
  podium1.castShadow = true;
  podium1.userData.zoneId = 'G1';
  g1Group.add(podium1);

  const podium2 = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.68, 0.42, 32), indigoMat);
  podium2.position.set(g1X, 0.84, g1Z);
  podium2.castShadow = true;
  g1Group.add(podium2);

  // Frosted glass inner core tower
  const core = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.42, 6.2, 24), glassMat);
  core.position.set(g1X, 4.15, g1Z);
  core.castShadow = true;
  core.userData.zoneId = 'G1';
  g1Group.add(core);

  // 12 Fluted limestone colonnade fins
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 6.4, 0.56), limestoneMat);
    fin.position.set(
      g1X + Math.cos(angle) * 1.56,
      4.25,
      g1Z + Math.sin(angle) * 1.56
    );
    fin.rotation.y = -angle;
    fin.castShadow = true;
    g1Group.add(fin);
  }

  // Brass architectural crown ring collar
  const crown = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.14, 12, 36), brassMat);
  crown.rotation.x = Math.PI / 2;
  crown.position.set(g1X, 7.42, g1Z);
  crown.castShadow = true;
  g1Group.add(crown);

  // 4 Concentric Kinetic Telemetry Rings
  const ringPivot = new THREE.Group();
  ringPivot.position.set(g1X, 9.25, g1Z);
  g1Group.add(ringPivot);

  const rings = [];
  const ringConfigs = [
    { radius: 2.25, tube: 0.08, mat: brassMat },
    { radius: 1.72, tube: 0.07, mat: indigoMat },
    { radius: 1.24, tube: 0.06, mat: brassMat },
    { radius: 0.82, tube: 0.055, mat: indigoMat }
  ];
  for (const cfg of ringConfigs) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(cfg.radius, cfg.tube, 10, 42), cfg.mat);
    r.castShadow = true;
    ringPivot.add(r);
    rings.push(r);
  }

  const coreOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.36, 1),
    new THREE.MeshStandardMaterial({
      color: '#26466D',
      roughness: 0.28,
      metalness: 0.55,
      emissive: new THREE.Color('#3B6EA5'),
      emissiveIntensity: 0.24
    })
  );
  ringPivot.add(coreOrb);

  // 6 Sweeping Regional Audit Traceability Arcs linking G1 to all districts + offshore wind
  const arcOrigin = new THREE.Vector3(g1X, 9.25, g1Z);
  const arcTargets = [
    new THREE.Vector3(-12.2, 3.6, -8.8),  // E1 thermal/solar corridor
    new THREE.Vector3(-13.5, 2.2, 13.5),  // E2 sanctuary watchtower
    new THREE.Vector3(14.2, 3.5, 7.6),    // S1 metropolitan civic square
    new THREE.Vector3(14.0, 2.6, -10.2),  // S2 K3 campus
    new THREE.Vector3(8.5, 2.0, 19.2),    // G2 deep-water port
    new THREE.Vector3(-0.6, 5.4, 16.5)    // Offshore wind array
  ];

  const arcMat = new THREE.MeshStandardMaterial({
    color: '#26466D',
    roughness: 0.4,
    transparent: true,
    opacity: 0.42,
    depthWrite: false
  });
  const pulseMat = new THREE.MeshBasicMaterial({
    color: '#D4B475',
    transparent: true,
    opacity: 0.92
  });
  const pulseGeo = new THREE.SphereGeometry(0.18, 10, 10);

  const traceArcs = [];
  for (let i = 0; i < arcTargets.length; i++) {
    const end = arcTargets[i];
    const mid = arcOrigin.clone().lerp(end, 0.5);
    mid.y += 4.2 + (i % 3) * 1.4;
    const curve = new THREE.QuadraticBezierCurve3(arcOrigin, mid, end);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 44, 0.036, 6, false), arcMat);
    g1Group.add(tube);

    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    g1Group.add(pulse);

    traceArcs.push({ curve, pulse, phase: i * 0.17 });
  }

  addHitProxy(g1Group, 'G1', [7.8, 12.2, 7.8], [g1X, 5.8, g1Z]);

  // =========================================================================
  // ZONE G2: Deep-Water Green Supply Port (South Estuary Bay)
  // =========================================================================
  const g2Group = new THREE.Group();
  g2Group.name = 'zone-G2';
  g2Group.userData.zoneId = 'G2';
  group.add(g2Group);

  const dockMat = new THREE.MeshStandardMaterial({ color: '#CFC7B5', map: stoneTex, roughness: 0.9 });
  const quay = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.05, 5.6), dockMat);
  quay.position.set(9.2, -0.25, 19.6);
  quay.receiveShadow = true;
  quay.castShadow = true;
  quay.userData.zoneId = 'G2';
  g2Group.add(quay);

  // Breakwater stone jetty + coastal lighthouse beacon
  const jetty = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.65, 1.25), dockMat);
  jetty.position.set(1.2, -0.35, 22.8);
  jetty.rotation.y = 0.25;
  jetty.receiveShadow = true;
  jetty.castShadow = true;
  g2Group.add(jetty);

  const lighthouse = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.42, 2.6, 14),
    limestoneMat
  );
  lighthouse.position.set(-1.7, 1.1, 23.6);
  lighthouse.castShadow = true;
  g2Group.add(lighthouse);
  const lhBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.32, 0.4, 14),
    new THREE.MeshStandardMaterial({ color: '#C45A34', roughness: 0.6 })
  );
  lhBand.position.set(-1.7, 1.85, 23.6);
  g2Group.add(lhBand);

  // Solar-roofed green logistics warehouse on eastern quay edge
  const warehouse = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.4, 3.2), limestoneMat);
  warehouse.position.set(12.2, 0.98, 19.6);
  warehouse.castShadow = true;
  warehouse.receiveShadow = true;
  warehouse.userData.zoneId = 'G2';
  g2Group.add(warehouse);

  const wRoof = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.14, 3.4),
    indigoMat
  );
  wRoof.position.set(12.2, 1.72, 19.6);
  g2Group.add(wRoof);

  // ~32 Stacked Modular Shipping Containers in organized bays
  const containerColors = ['#26466D', '#C45A34', '#2D5A43', '#D4B475'];
  const cGeo = new THREE.BoxGeometry(0.75, 0.5, 1.55);
  const bayCoords = [
    [6.6, 18.2], [7.5, 18.2], [8.4, 18.2], [9.3, 18.2],
    [6.6, 20.4], [7.5, 20.4], [8.4, 20.4], [9.3, 20.4]
  ];
  bayCoords.forEach(([bx, bz], idx) => {
    const stackH = 1 + (idx % 3 === 0 ? 2 : idx % 2 === 0 ? 1 : 0);
    for (let layer = 0; layer < stackH; layer++) {
      const cMat = new THREE.MeshStandardMaterial({
        color: containerColors[(idx + layer) % containerColors.length],
        roughness: 0.65
      });
      const box = new THREE.Mesh(cGeo, cMat);
      box.position.set(bx, 0.52 + layer * 0.5, bz);
      box.castShadow = true;
      box.receiveShadow = true;
      box.userData.zoneId = 'G2';
      g2Group.add(box);
    }
  });

  // 3 Animated Gantry Cranes along western quay face
  const craneMat = new THREE.MeshStandardMaterial({ color: '#26466D', roughness: 0.45, metalness: 0.4 });
  const cranes = [];
  for (let i = 0; i < 3; i++) {
    const cz = 17.5 + i * 2.1;
    const cg = new THREE.Group();
    cg.position.set(4.55, 0.28, cz);
    for (const lx of [-0.6, 0.6]) {
      for (const lz of [-0.65, 0.65]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.75, 0.12), craneMat);
        leg.position.set(lx, 1.38, lz);
        leg.castShadow = true;
        cg.add(leg);
      }
    }
    const boom = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.18, 0.26), craneMat);
    boom.position.set(-0.85, 2.75, 0);
    boom.castShadow = true;
    cg.add(boom);

    const trolley = new THREE.Group();
    trolley.position.set(-1.1, 2.6, 0);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.3), brassMat);
    trolley.add(cab);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 6), craneMat);
    cable.position.y = -0.55;
    trolley.add(cable);
    const load = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.38, 1.05),
      new THREE.MeshStandardMaterial({ color: containerColors[i % 3], roughness: 0.62 })
    );
    load.position.y = -1.15;
    load.castShadow = true;
    trolley.add(load);
    cg.add(trolley);
    g2Group.add(cg);

    cranes.push({ trolley, cable, load, phase: i * 1.9 });
  }

  // 2 Electric Cargo Barges + 1 Small Survey Boat
  function makeBarge(scale = 1.0, cargoColor = '#C45A34') {
    const b = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(1.4 * scale, 0.42 * scale, 3.6 * scale),
      new THREE.MeshStandardMaterial({ color: '#3B4849', roughness: 0.55 })
    );
    hull.castShadow = true;
    b.add(hull);

    const house = new THREE.Mesh(
      new THREE.BoxGeometry(1.08 * scale, 0.58 * scale, 0.85 * scale),
      limestoneMat
    );
    house.position.set(0, 0.44 * scale, -1.15 * scale);
    house.castShadow = true;
    b.add(house);

    const c1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.95 * scale, 0.44 * scale, 1.45 * scale),
      new THREE.MeshStandardMaterial({ color: cargoColor, roughness: 0.66 })
    );
    c1.position.set(0, 0.42 * scale, 0.32 * scale);
    c1.castShadow = true;
    b.add(c1);

    const c2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.95 * scale, 0.44 * scale, 0.72 * scale),
      new THREE.MeshStandardMaterial({ color: '#2D5A43', roughness: 0.66 })
    );
    c2.position.set(0, 0.85 * scale, 0.32 * scale);
    c2.castShadow = true;
    b.add(c2);
    return b;
  }

  const bargeMoored = makeBarge(1.0, '#C45A34');
  bargeMoored.position.set(2.3, -0.32, 19.6);
  g2Group.add(bargeMoored);

  const bargeMoving = makeBarge(0.82, '#26466D');
  bargeMoving.position.set(0.2, -0.32, 13.0);
  g2Group.add(bargeMoving);

  // Small survey boat
  const surveyBoat = new THREE.Group();
  const sHull = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.24, 1.45), limestoneMat);
  sHull.castShadow = true;
  surveyBoat.add(sHull);
  const sCab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.5), indigoMat);
  sCab.position.set(0, 0.26, -0.15);
  surveyBoat.add(sCab);
  surveyBoat.position.set(-1.1, -0.35, 11.2);
  g2Group.add(surveyBoat);

  addHitProxy(g2Group, 'G2', [13.5, 4.5, 9.5], [8.0, 1.8, 19.8]);

  const tmpPt = new THREE.Vector3();

  function update(time, dt, esgState) {
    const transNorm = esgState.params.transparency / 100;
    const supplyNorm = esgState.params.supplyChain / 100;

    // 4 Kinetic telemetry rings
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
    coreOrb.position.y = Math.sin(time * 1.8) * 0.08;

    // 6 Audit traceability arcs & pulses
    const linkStrength = transNorm * 0.62 + supplyNorm * 0.38;
    arcMat.opacity = THREE.MathUtils.lerp(arcMat.opacity, 0.08 + linkStrength * 0.48, dt * 3.0);
    for (const a of traceArcs) {
      a.pulse.visible = linkStrength > 0.2;
      const t = (time * (0.14 + linkStrength * 0.28) + a.phase) % 1;
      a.curve.getPointAt(t, tmpPt);
      a.pulse.position.copy(tmpPt);
      const s = 0.7 + Math.sin(t * Math.PI) * 0.65;
      a.pulse.scale.set(s, s, s);
    }

    // 3 Gantry cranes operating gently
    for (const c of cranes) {
      c.trolley.position.x = -0.95 + Math.sin(time * (0.32 + supplyNorm * 0.35) + c.phase) * 0.95;
      c.cable.scale.y = 0.8 + Math.sin(time * 0.85 + c.phase) * 0.22;
      c.load.position.y = -0.62 - c.cable.scale.y * 0.55;
    }

    // Moored barge gentle bobbing
    bargeMoored.position.y = -0.32 + Math.sin(time * 1.35) * 0.045;
    bargeMoored.rotation.z = Math.sin(time * 1.05) * 0.02;

    // Cruising electric barge along southern river channel (z: 10..17)
    const cruiseZ = 12.6 + Math.sin(time * 0.14) * 3.6;
    const cruiseX = riverCenterX(cruiseZ) + 0.55;
    bargeMoving.position.set(cruiseX, -0.32 + Math.sin(time * 1.6) * 0.04, cruiseZ);
    bargeMoving.rotation.y = Math.cos(time * 0.14) > 0 ? 0 : Math.PI;

    // Survey boat gentle drift in estuary
    surveyBoat.position.y = -0.35 + Math.cos(time * 1.8) * 0.035;
    surveyBoat.rotation.y = Math.sin(time * 0.28) * 0.25;
  }

  return { group, update };
}
