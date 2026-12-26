import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SCENARIOS, CAMERA_VIEWS, ZONES, computeESGState } from './esgModel.js';
import { buildIsland } from './world/island.js';
import { buildEnvZones } from './world/envZones.js';
import { buildSocialZones } from './world/socialZones.js';
import { buildGovZones } from './world/govZones.js';
import { createUI } from './ui.js';

const stage = document.getElementById('webgl-stage');
const fallbackEl = document.getElementById('webgl-fallback');

// --- Core State ---
let params = { ...SCENARIOS.transition.params };
let esgState = computeESGState(params);
let lightingMode = 'day'; // 'day' | 'golden'
let selectedZoneId = null;

// --- Renderer ---
let renderer;
try {
  renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance'
  });
} catch {
  fallbackEl.hidden = false;
  throw new Error('WebGL unavailable');
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);

// --- Scene & Atmospheric Backdrop ---
const scene = new THREE.Scene();
const bgColor = new THREE.Color('#F3EFE6');
scene.background = bgColor.clone();
const fog = new THREE.FogExp2('#EDE7D9', 0.0034);
scene.fog = fog;

// --- Camera & Orbit Controls ---
const camera = new THREE.PerspectiveCamera(
  40,
  window.innerWidth / window.innerHeight,
  1.0,
  520
);
const initialAspect = window.innerWidth / window.innerHeight;
const portraitPullback = initialAspect < 0.85 ? 1.38 : 1.0;
camera.position.set(
  CAMERA_VIEWS.overview.position[0] * portraitPullback,
  CAMERA_VIEWS.overview.position[1] * (initialAspect < 0.85 ? 1.3 : 1.0),
  CAMERA_VIEWS.overview.position[2] * portraitPullback
);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = true;
controls.screenSpacePanning = false;
controls.target.set(...CAMERA_VIEWS.overview.target);
controls.minDistance = 12;
controls.maxDistance = 175;
controls.minPolarAngle = 0.2;
controls.maxPolarAngle = 1.42;
controls.update();

// --- Architectural Studio / Sun Lighting ---
const hemiLight = new THREE.HemisphereLight('#FFFDF7', '#B9B09B', 0.96);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#FFF3DC', 1.85);
sunLight.position.set(62, 78, 52);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 250;
sunLight.shadow.camera.left = -78;
sunLight.shadow.camera.right = 78;
sunLight.shadow.camera.top = 78;
sunLight.shadow.camera.bottom = -78;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.08;
scene.add(sunLight);

// Soft cool architectural fill from opposite side
const fillLight = new THREE.DirectionalLight('#CBD8E2', 0.56);
fillLight.position.set(-66, 36, -54);
scene.add(fillLight);

// Subtle warm rim
const rimLight = new THREE.DirectionalLight('#EFE1C6', 0.26);
rimLight.position.set(0, 18, -75);
scene.add(rimLight);

// --- Build Procedural Architectural World ---
const island = buildIsland();
scene.add(island.group);

const envZones = buildEnvZones();
scene.add(envZones.group);

const socialZones = buildSocialZones(island.tramCurve);
scene.add(socialZones.group);

const govZones = buildGovZones();
scene.add(govZones.group);

// Subtle selection highlight ring on the ground
const highlightRing = new THREE.Mesh(
  new THREE.RingGeometry(4.4, 5.1, 48),
  new THREE.MeshBasicMaterial({
    color: '#2D5A43',
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false
  })
);
highlightRing.rotation.x = -Math.PI / 2;
highlightRing.position.y = 1.38;
scene.add(highlightRing);

// Collect raycast targets across zones
const pickTargets = [];
for (const container of [envZones.group, socialZones.group, govZones.group]) {
  container.traverse((obj) => {
    if (obj.isMesh && obj.userData.zoneId) {
      pickTargets.push(obj);
    }
  });
}

// --- Camera Tweening ---
let activeTween = null;

function tweenCamera(posArr, targetArr, duration = 0.85) {
  activeTween = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...posArr),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(...targetArr),
    elapsed: 0,
    duration
  };
}

// Cancel camera tween if user drags/zooms manually
controls.addEventListener('start', () => {
  activeTween = null;
  ui.hideInteractionHint();
});

// --- UI Integration ---
const ui = createUI({
  onParamsChange(patch) {
    params = { ...params, ...patch };
    esgState = computeESGState(params);
    ui.syncState(esgState, false);
  },
  onScenarioSelect(scenarioId) {
    const preset = SCENARIOS[scenarioId];
    if (!preset) return;
    params = { ...preset.params };
    esgState = computeESGState(params);
    ui.syncState(esgState, true);
  },
  onZoneSelect(zoneId) {
    selectedZoneId = zoneId;
    ui.setActiveZone(zoneId);
    ui.hideInteractionHint();

    if (!zoneId) {
      highlightRing.material.opacity = 0;
      tweenCamera(CAMERA_VIEWS.overview.position, CAMERA_VIEWS.overview.target);
      return;
    }

    const z = ZONES.find((item) => item.id === zoneId);
    if (!z) return;
    const pillarColors = { E: '#2D5A43', S: '#C45A34', G: '#26466D' };
    highlightRing.material.color.set(pillarColors[z.pillar]);
    highlightRing.position.set(z.focusTarget[0], 1.38, z.focusTarget[2]);
    tweenCamera(z.focusPosition, z.focusTarget);
  },
  onViewSelect(viewKey) {
    const view = CAMERA_VIEWS[viewKey];
    if (!view) return;
    ui.hideInteractionHint();
    if (viewKey === 'overview' || viewKey === 'atlas') {
      selectedZoneId = null;
      ui.setActiveZone(null);
    }
    tweenCamera(view.position, view.target);
  },
  onResetCamera() {
    selectedZoneId = null;
    tweenCamera(CAMERA_VIEWS.overview.position, CAMERA_VIEWS.overview.target);
  },
  onLightingToggle() {
    lightingMode = lightingMode === 'day' ? 'golden' : 'day';
    return lightingMode;
  }
});

// Initial UI sync
ui.syncState(esgState, true);

// --- Raycasting (click vs drag detection) ---
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let downX = 0;
let downY = 0;
let hoveredZoneId = null;

function updatePointer(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNDC.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  downX = e.clientX;
  downY = e.clientY;
});

renderer.domElement.addEventListener('pointermove', (e) => {
  updatePointer(e);
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(pickTargets, false);
  hoveredZoneId = hits.length > 0 ? hits[0].object.userData.zoneId : null;
  stage.classList.toggle('is-hovering-zone', Boolean(hoveredZoneId));
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
  if (dist >= 6) return; // Dragging orbit, not clicking

  updatePointer(e);
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(pickTargets, false);
  if (hits.length > 0) {
    const zoneId = hits[0].object.userData.zoneId;
    selectedZoneId = zoneId;
    ui.setActiveZone(zoneId);
    ui.hideInteractionHint();
    const z = ZONES.find((item) => item.id === zoneId);
    if (z) {
      const pillarColors = { E: '#2D5A43', S: '#C45A34', G: '#26466D' };
      highlightRing.material.color.set(pillarColors[z.pillar]);
      highlightRing.position.set(z.focusTarget[0], 1.38, z.focusTarget[2]);
      tweenCamera(z.focusPosition, z.focusTarget);
    }
  }
});

// Keyboard navigation: Escape closes field note, WASD / Arrow keys pan across the 240×240 map
const keysDown = new Set();
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && selectedZoneId) {
    selectedZoneId = null;
    ui.setActiveZone(null);
    tweenCamera(CAMERA_VIEWS.overview.position, CAMERA_VIEWS.overview.target);
    return;
  }
  const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
    keysDown.add(k);
    activeTween = null;
    ui.hideInteractionHint();
  }
});
window.addEventListener('keyup', (e) => {
  keysDown.delete(e.key.toLowerCase());
});
const panForward = new THREE.Vector3();
const panRight = new THREE.Vector3();
const panDelta = new THREE.Vector3();
const upAxis = new THREE.Vector3(0, 1, 0);

// --- Resize Handling ---
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
});

// --- Atmospheric Color Palettes (Daylight / Golden Hour x Environmental Score) ---
const dayCleanBg = new THREE.Color('#F3EFE6');
const dayHazyBg = new THREE.Color('#DDD7C7');
const goldenCleanBg = new THREE.Color('#EFE1C6');
const goldenHazyBg = new THREE.Color('#CEBFA6');

const daySunColor = new THREE.Color('#FFF5E0');
const goldenSunColor = new THREE.Color('#FFBE78');

const targetBg = new THREE.Color();
const targetSunColor = new THREE.Color();
const projVec = new THREE.Vector3();

// --- Main Animation Loop ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const time = clock.elapsedTime;

  // Smooth camera tween
  if (activeTween) {
    activeTween.elapsed += dt;
    const rawT = Math.min(1, activeTween.elapsed / activeTween.duration);
    const ease = rawT < 0.5
      ? 4 * rawT * rawT * rawT
      : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

    camera.position.lerpVectors(activeTween.startPos, activeTween.endPos, ease);
    controls.target.lerpVectors(activeTween.startTarget, activeTween.endTarget, ease);
    if (rawT >= 1) activeTween = null;
  }

  // Smooth WASD / Arrow key ground-plane exploration
  if (keysDown.size > 0) {
    camera.getWorldDirection(panForward);
    panForward.y = 0;
    if (panForward.lengthSq() > 0.0001) panForward.normalize();
    panRight.crossVectors(panForward, upAxis).normalize();

    const moveSpeed = 38 * dt;
    panDelta.set(0, 0, 0);
    if (keysDown.has('w') || keysDown.has('arrowup')) panDelta.addScaledVector(panForward, moveSpeed);
    if (keysDown.has('s') || keysDown.has('arrowdown')) panDelta.addScaledVector(panForward, -moveSpeed);
    if (keysDown.has('d') || keysDown.has('arrowright')) panDelta.addScaledVector(panRight, moveSpeed);
    if (keysDown.has('a') || keysDown.has('arrowleft')) panDelta.addScaledVector(panRight, -moveSpeed);

    controls.target.add(panDelta);
    camera.position.add(panDelta);
  }

  controls.update();

  // Softly clamp pan target inside vast 240×240 regional basin
  controls.target.x = THREE.MathUtils.clamp(controls.target.x, -82, 82);
  controls.target.z = THREE.MathUtils.clamp(controls.target.z, -82, 82);
  controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0, 18);

  // Smooth atmospheric interpolation based on Environmental score + lighting mode
  const eNorm = esgState.eScore / 100;
  const isGolden = lightingMode === 'golden';
  if (isGolden) {
    targetBg.copy(goldenHazyBg).lerp(goldenCleanBg, eNorm);
    targetSunColor.copy(goldenSunColor);
    sunLight.position.lerp(new THREE.Vector3(-68, 34, 58), dt * 2.5);
    sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, 1.95, dt * 2.5);
    hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, 0.74, dt * 2.5);
  } else {
    targetBg.copy(dayHazyBg).lerp(dayCleanBg, eNorm);
    targetSunColor.copy(daySunColor);
    sunLight.position.lerp(new THREE.Vector3(62, 78, 52), dt * 2.5);
    sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, 1.85, dt * 2.5);
    hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, 0.96, dt * 2.5);
  }

  scene.background.lerp(targetBg, Math.min(1, dt * 2.4));
  fog.color.copy(scene.background);
  const targetFog = THREE.MathUtils.lerp(0.0058, 0.0032, eNorm);
  fog.density = THREE.MathUtils.lerp(fog.density, targetFog, Math.min(1, dt * 2.4));
  sunLight.color.lerp(targetSunColor, Math.min(1, dt * 2.5));

  // Update world subsystems
  island.update(time, dt, esgState);
  envZones.update(time, dt, esgState);
  socialZones.update(time, dt, esgState, lightingMode);
  govZones.update(time, dt, esgState);

  // Subtle highlight ring pulse when a zone is selected
  if (selectedZoneId) {
    highlightRing.material.opacity = THREE.MathUtils.lerp(highlightRing.material.opacity, 0.55, dt * 5);
    const pulse = 1 + Math.sin(time * 2.6) * 0.05;
    highlightRing.scale.set(pulse, pulse, 1);
  } else {
    highlightRing.material.opacity = THREE.MathUtils.lerp(highlightRing.material.opacity, 0, dt * 6);
  }

  renderer.render(scene, camera);

  // Project 3D zone anchors to 2D architectural pin coordinates
  const w = window.innerWidth;
  const h = window.innerHeight;
  const projected = ZONES.map((z) => {
    projVec.set(z.anchor[0], z.anchor[1], z.anchor[2]);
    projVec.project(camera);
    const x = (projVec.x * 0.5 + 0.5) * w;
    const y = (-projVec.y * 0.5 + 0.5) * h;
    const inFront = projVec.z >= -1 && projVec.z <= 1;
    const inBounds = x > 24 && x < w - 24 && y > 62 && y < h - 24;
    return {
      id: z.id,
      x,
      y,
      visible: inFront && inBounds
    };
  });
  ui.updatePins(projected);
}

animate();
