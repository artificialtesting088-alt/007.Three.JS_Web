import { SCENARIOS, SLIDER_DEFS, ZONES } from './esgModel.js';

const PILLAR_COLORS = {
  E: '#2D5A43',
  S: '#C45A34',
  G: '#26466D'
};

export function createUI(callbacks) {
  const {
    onParamsChange,
    onScenarioSelect,
    onZoneSelect,
    onViewSelect,
    onResetCamera,
    onLightingToggle
  } = callbacks;

  const pinLayer = document.getElementById('pin-layer');
  const railList = document.getElementById('zone-rail-list');
  const slidersContainer = document.getElementById('sliders-container');
  const controlDesk = document.getElementById('control-desk');
  const btnPanelToggle = document.getElementById('btn-panel-toggle');
  const btnDeskClose = document.getElementById('btn-desk-close');
  const btnLighting = document.getElementById('btn-lighting');
  const lightingLabel = document.getElementById('lighting-label');
  const btnReset = document.getElementById('btn-reset');
  const hintEl = document.getElementById('interaction-hint');

  const ratingStamp = document.getElementById('rating-stamp');
  const stampGrade = document.getElementById('stamp-grade');
  const stampScore = document.getElementById('stamp-score');

  const barE = document.getElementById('bar-e');
  const barS = document.getElementById('bar-s');
  const barG = document.getElementById('bar-g');
  const valE = document.getElementById('val-e');
  const valS = document.getElementById('val-s');
  const valG = document.getElementById('val-g');

  const kpiEmissions = document.getElementById('kpi-emissions');
  const kpiWater = document.getElementById('kpi-water');
  const kpiSocial = document.getElementById('kpi-social');
  const kpiSpread = document.getElementById('kpi-spread');

  const fieldNote = document.getElementById('field-note');
  const noteCode = document.getElementById('note-code');
  const notePillar = document.getElementById('note-pillar');
  const noteTitle = document.getElementById('note-title');
  const noteStandard = document.getElementById('note-standard');
  const noteMetrics = document.getElementById('note-metrics');
  const noteBody = document.getElementById('note-body');
  const notePrev = document.getElementById('note-prev');
  const noteNext = document.getElementById('note-next');
  const noteClose = document.getElementById('note-close');

  const scenarioBtns = Array.from(document.querySelectorAll('.scenario-btn'));
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));

  let activeZoneId = null;
  let lastState = null;

  // --- Collapse control desk by default on small viewports ---
  function setDeskOpen(isOpen) {
    controlDesk.classList.toggle('is-collapsed', !isOpen);
    document.body.classList.toggle('desk-is-collapsed', !isOpen);
    btnPanelToggle.setAttribute('aria-expanded', String(isOpen));
  }
  setDeskOpen(window.innerWidth > 900);

  btnPanelToggle.addEventListener('click', () => {
    const currentlyOpen = !controlDesk.classList.contains('is-collapsed');
    setDeskOpen(!currentlyOpen);
  });

  btnDeskClose.addEventListener('click', () => setDeskOpen(false));

  // --- Build 6 Sliders ---
  const sliderRefs = {};
  for (const def of SLIDER_DEFS) {
    const item = document.createElement('div');
    item.className = 'slider-item';

    const top = document.createElement('div');
    top.className = 'slider-top';

    const label = document.createElement('label');
    label.className = 'slider-label';
    label.htmlFor = `slider-${def.key}`;

    const tag = document.createElement('span');
    tag.className = `slider-pillar-tag tag-${def.pillar}`;
    tag.textContent = def.pillar;

    const text = document.createElement('span');
    text.textContent = def.label;

    label.appendChild(tag);
    label.appendChild(text);

    const valueEl = document.createElement('span');
    valueEl.className = 'slider-value';
    valueEl.textContent = '0%';

    top.appendChild(label);
    top.appendChild(valueEl);

    const input = document.createElement('input');
    input.type = 'range';
    input.min = '0';
    input.max = '100';
    input.step = '1';
    input.id = `slider-${def.key}`;
    input.className = 'slider-input';
    input.dataset.pillar = def.pillar;
    input.style.setProperty('--thumb-color', PILLAR_COLORS[def.pillar]);

    input.addEventListener('input', () => {
      const val = Number(input.value);
      valueEl.textContent = `${val}%`;
      updateSliderTrack(input, val, PILLAR_COLORS[def.pillar]);
      clearActiveScenarioHighlight();
      onParamsChange({ [def.key]: val });
    });

    item.appendChild(top);
    item.appendChild(input);
    slidersContainer.appendChild(item);

    sliderRefs[def.key] = { input, valueEl, color: PILLAR_COLORS[def.pillar] };
  }

  function updateSliderTrack(input, val, color) {
    input.style.background = `linear-gradient(to right, ${color} 0%, ${color} ${val}%, rgba(28,36,33,0.14) ${val}%, rgba(28,36,33,0.14) 100%)`;
  }

  // --- Build Left Zone Index Rail & 2D Projected Map Pins ---
  const railRefs = {};
  const pinRefs = {};

  for (const z of ZONES) {
    // Left Rail Item
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rail-item';
    btn.dataset.pillar = z.pillar;
    btn.dataset.zoneId = z.id;
    btn.innerHTML = `
      <span class="rail-num">${z.number}</span>
      <span class="rail-meta">
        <span class="rail-title">${z.shortLabel}</span>
        <span class="rail-sub">${z.id} · ${z.pillarLabel}</span>
      </span>
    `;
    btn.addEventListener('click', () => {
      if (window.innerWidth <= 900) {
        setDeskOpen(false);
      }
      onZoneSelect(z.id);
    });
    li.appendChild(btn);
    railList.appendChild(li);
    railRefs[z.id] = btn;

    // 2D Projected Architectural Pin
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'map-pin';
    pin.dataset.pillar = z.pillar;
    pin.dataset.zoneId = z.id;
    pin.setAttribute('aria-label', `${z.number} ${z.title}`);
    pin.innerHTML = `
      <span class="pin-circle">${z.number}</span>
      <span class="pin-label">${z.shortLabel}</span>
    `;
    pin.addEventListener('click', (e) => {
      e.stopPropagation();
      if (window.innerWidth <= 900) {
        setDeskOpen(false);
      }
      onZoneSelect(z.id);
    });
    pinLayer.appendChild(pin);
    pinRefs[z.id] = pin;
  }

  // --- Scenario Preset Buttons ---
  function clearActiveScenarioHighlight() {
    for (const b of scenarioBtns) b.classList.remove('is-active');
  }

  for (const btn of scenarioBtns) {
    btn.addEventListener('click', () => {
      const id = btn.dataset.scenario;
      const preset = SCENARIOS[id];
      if (!preset) return;
      for (const b of scenarioBtns) b.classList.toggle('is-active', b === btn);
      onScenarioSelect(id);
    });
  }

  // --- Camera Perspective Tabs ---
  for (const btn of tabBtns) {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      for (const b of tabBtns) b.classList.toggle('is-active', b === btn);
      onViewSelect(view);
    });
  }

  // --- Lighting Toggle & Reset Camera ---
  btnLighting.addEventListener('click', () => {
    const mode = onLightingToggle();
    lightingLabel.textContent = mode === 'golden' ? 'Sore' : 'Siang';
  });

  btnReset.addEventListener('click', () => {
    for (const b of tabBtns) b.classList.toggle('is-active', b.dataset.view === 'overview');
    setActiveZone(null);
    onResetCamera();
  });

  // --- Field Note Navigation ---
  noteClose.addEventListener('click', () => {
    setActiveZone(null);
    onZoneSelect(null);
  });

  notePrev.addEventListener('click', () => stepZone(-1));
  noteNext.addEventListener('click', () => stepZone(1));

  function stepZone(delta) {
    if (!activeZoneId) return;
    const idx = ZONES.findIndex((z) => z.id === activeZoneId);
    const nextIdx = (idx + delta + ZONES.length) % ZONES.length;
    onZoneSelect(ZONES[nextIdx].id);
  }

  function renderFieldNote(zone, state) {
    noteCode.textContent = `${zone.number} · ${zone.id}`;
    notePillar.textContent = zone.pillarLabel;
    notePillar.className = `note-pillar pillar-${zone.pillar}`;
    noteTitle.textContent = zone.title;
    noteStandard.textContent = zone.standards;
    noteBody.textContent = zone.description;

    noteMetrics.innerHTML = '';
    for (const m of zone.metrics(state)) {
      const cell = document.createElement('div');
      cell.className = 'note-metric-cell';
      cell.innerHTML = `
        <span class="note-metric-label">${m.label}</span>
        <span class="note-metric-val">${m.value}</span>
      `;
      noteMetrics.appendChild(cell);
    }
  }

  function setActiveZone(zoneId) {
    activeZoneId = zoneId;
    for (const z of ZONES) {
      const active = z.id === zoneId;
      railRefs[z.id].classList.toggle('is-active', active);
      pinRefs[z.id].classList.toggle('is-active', active);
    }

    if (!zoneId) {
      fieldNote.hidden = true;
      return;
    }

    const zone = ZONES.find((z) => z.id === zoneId);
    if (!zone || !lastState) return;
    renderFieldNote(zone, lastState);
    fieldNote.hidden = false;

    // Highlight matching pillar perspective tab subtly
    for (const b of tabBtns) {
      b.classList.toggle('is-active', b.dataset.view === zone.pillar);
    }
  }

  function syncState(state, syncSliders = true) {
    lastState = state;

    if (syncSliders) {
      for (const def of SLIDER_DEFS) {
        const val = state.params[def.key];
        const ref = sliderRefs[def.key];
        ref.input.value = String(val);
        ref.valueEl.textContent = `${val}%`;
        updateSliderTrack(ref.input, val, ref.color);
      }
    }

    // Masthead Rating Stamp
    stampGrade.textContent = state.rating;
    stampScore.textContent = `${state.total}/100`;
    ratingStamp.classList.remove('is-low', 'is-mid', 'is-high');
    if (state.total < 46) ratingStamp.classList.add('is-low');
    else if (state.total < 70) ratingStamp.classList.add('is-mid');
    else ratingStamp.classList.add('is-high');

    // Pillar bars
    barE.style.width = `${state.eScore}%`;
    barS.style.width = `${state.sScore}%`;
    barG.style.width = `${state.gScore}%`;
    valE.textContent = String(state.eScore);
    valS.textContent = String(state.sScore);
    valG.textContent = String(state.gScore);

    // KPI grid
    kpiEmissions.textContent = state.totalEmissions.toLocaleString('id-ID');
    kpiWater.textContent = `${state.waterIndex}`;
    kpiSocial.textContent = `${state.socialLicense}`;
    const spreadSign = state.capitalSpread > 0 ? '+' : '';
    kpiSpread.textContent = `${spreadSign}${state.capitalSpread}`;

    // Keep open field note live-updated
    if (activeZoneId) {
      const zone = ZONES.find((z) => z.id === activeZoneId);
      if (zone) renderFieldNote(zone, state);
    }
  }

  function updatePins(projectedCoords) {
    for (const item of projectedCoords) {
      const el = pinRefs[item.id];
      if (!el) continue;
      if (item.visible) {
        el.classList.remove('is-hidden');
        el.style.transform = `translate(-50%, -50%) translate3d(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px, 0)`;
      } else {
        el.classList.add('is-hidden');
      }
    }
  }

  function hideInteractionHint() {
    if (hintEl) hintEl.classList.add('is-faded');
  }

  return {
    syncState,
    setActiveZone,
    updatePins,
    hideInteractionHint
  };
}
