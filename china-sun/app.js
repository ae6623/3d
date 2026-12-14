// Main application: Earth-Sun 3D Globe, 2D Terminator Map, 24h Comparison Chart & UI

const state = {
  dateStr: '2026-12-13',
  bjtMinutes: 1050, // 17:30 BJT default so sunset across Beijing/Singapore/Urumqi is immediately vivid
  isPlaying: true,
  speed: 1, // 1x = 12 simulated minutes per real second
  viewMode: 'globe', // 'globe' | 'map'
  helixMode: false, // 太阳系3D螺旋前进模式（默认关闭）
  helixYaw: -0.42,  // 螺旋3D水平旋转角
  helixPitch: 0.28, // 螺旋3D俯仰角
  helixZoom: 1.0,   // 螺旋3D缩放
  mapTheme: 'political', // 默认 'political' (图1政区质感) | 'cyber' (图2赛博紫粉) | 'satellite' (深空卫星)
  refFrame: 'earth-fixed', // 默认：'earth-fixed' (地球不动太阳动) | 'sun-fixed' (太阳不动地球动)
  orbitTime: 0.6, // continuous orbital angle driver
  selectedCityId: 'beijing',
  activeTab: 'featured', // 'featured' | 'china' | 'world'
  // Globe camera center (default centered on Asia: Beijing, Urumqi, Singapore all in view)
  camLon: 105,
  camLat: 24,
  camZoom: 1.0,
  isDragging: false,
  dragStartX: 0,
  dragStartY: 0,
  dragStartLon: 105,
  dragStartLat: 24
};

// Pre-generated background stars
const STARS = Array.from({ length: 140 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: Math.random() * 1.3 + 0.3,
  a: Math.random() * 0.65 + 0.25
}));

// DOM elements
const simCanvas = document.getElementById('simCanvas');
const simCtx = simCanvas.getContext('2d');
const compCanvas = document.getElementById('comparisonCanvas');
const compCtx = compCanvas.getContext('2d');

const clockTimeEl = document.getElementById('clockTime');
const clockDateEl = document.getElementById('clockDate');
const subsolarTextEl = document.getElementById('subsolarText');
const declinationTextEl = document.getElementById('declinationText');
const timeSlider = document.getElementById('timeSlider');
const dateInput = document.getElementById('dateInput');
const playPauseBtn = document.getElementById('playPauseBtn');
const playIcon = document.getElementById('playIcon');
const playText = document.getElementById('playText');
const cityCardsEl = document.getElementById('cityCards');
const canvasHintEl = document.getElementById('canvasHint');
const zoomControlsEl = document.getElementById('zoomControls');
const zoomLabelEl = document.getElementById('zoomLabel');
const frameToggleBtn = document.getElementById('frameToggleBtn');
const helixToggleBtn = document.getElementById('helixToggleBtn');

// Solar system planets (excluding Earth, which is rendered as the interactive 3D globe)
const PLANETS = [
  { name: '水星', r: 4.5, orbit: 0.19, speed: 2.6,  phase: 0.4, color: '#cbd5e1', shade: '#64748b' },
  { name: '金星', r: 7.0, orbit: 0.30, speed: 1.55, phase: 2.1, color: '#fde047', shade: '#ca8a04' },
  { name: '火星', r: 6.2, orbit: 0.68, speed: 0.62, phase: 4.3, color: '#f97316', shade: '#9a3412' },
  { name: '木星', r: 12.5,orbit: 0.83, speed: 0.34, phase: 1.2, color: '#fdba74', shade: '#c2410c', stripes: true },
  { name: '土星', r: 10.5,orbit: 0.96, speed: 0.22, phase: 5.1, color: '#fcd34d', shade: '#a16207', ring: true }
];

function getTabCities() {
  if (state.activeTab === 'featured') return CITIES.filter(c => c.featured);
  if (state.activeTab === 'china') return CITIES.filter(c => c.group === 'china');
  return CITIES.filter(c => c.group === 'world');
}

let citySunCache = {};
let COUNTRY_FEATURES = null; // Loaded from assets/countries-110m.json

// Offscreen canvases for silky-smooth anti-aliased day/night terminator shading
const globeShadeCanvas = document.createElement('canvas');
globeShadeCanvas.width = 160;
globeShadeCanvas.height = 160;
const globeShadeCtx = globeShadeCanvas.getContext('2d');

const mapShadeCanvas = document.createElement('canvas');
mapShadeCanvas.width = 180;
mapShadeCanvas.height = 90;
const mapShadeCtx = mapShadeCanvas.getContext('2d');

// Three Earth visual themes: political (图1), cyber (图2), satellite (原深空卫星)
const MAP_THEMES = {
  political: {
    ocean: ['#0b122b', '#060a1a', '#02040c'],
    mapOcean: '#060a1a',
    atmo: ['rgba(56, 189, 248, 0.34)', 'rgba(129, 140, 248, 0.14)'],
    rim: 'rgba(125, 211, 252, 0.58)',
    grid: 'rgba(129, 140, 248, 0.22)',
    border: 'rgba(6, 10, 26, 0.82)',
    chinaBorder: 'rgba(254, 240, 138, 0.85)',
    palette: [
      '#38bdf8', '#818cf8', '#2dd4bf', '#a78bfa', '#34d399',
      '#60a5fa', '#c084fc', '#22d3ee', '#6366f1', '#fb7185',
      '#14b8a6', '#e879f9'
    ]
  },
  cyber: {
    ocean: ['#190b38', '#0d0521', '#050210'],
    mapOcean: '#0d0521',
    atmo: ['rgba(192, 132, 252, 0.36)', 'rgba(147, 51, 234, 0.14)'],
    rim: 'rgba(216, 180, 254, 0.55)',
    grid: 'rgba(168, 85, 247, 0.28)',
    border: 'rgba(216, 180, 254, 0.38)',
    chinaBorder: 'rgba(253, 164, 175, 0.85)',
    palette: [
      '#ec4899', '#9d174d', '#7e22ce', '#db2777', '#581c87',
      '#be185d', '#6b21a8', '#f43f5e', '#4c1d95', '#a21caf'
    ]
  },
  satellite: {
    ocean: ['#0f4173', '#092a4f', '#04142b'],
    mapOcean: '#0b335c',
    atmo: ['rgba(56, 189, 248, 0.22)', 'rgba(56, 189, 248, 0.08)'],
    rim: 'rgba(125, 211, 252, 0.35)',
    grid: 'rgba(148, 197, 255, 0.14)',
    border: 'rgba(148, 210, 240, 0.28)',
    chinaBorder: 'rgba(253, 224, 71, 0.52)',
    palette: [
      '#1f4e46', '#24584e', '#285e4b', '#1e4a52',
      '#2c5b48', '#255359', '#315a4a', '#214d42'
    ]
  }
};

function getTheme() {
  return MAP_THEMES[state.mapTheme] || MAP_THEMES.political;
}

function getCountryFill(id) {
  const theme = getTheme();
  const num = parseInt(id, 10) || 0;
  if (state.mapTheme === 'cyber') {
    // Highlight major countries in bright neon-pink like the Science Map reference
    const brightIds = ['156', '840', '036', '392', '276', '250', '826', '643', '076', '124'];
    if (brightIds.includes(id)) return '#ec4899';
    return theme.palette[(num * 7) % theme.palette.length];
  }
  if (state.mapTheme === 'satellite' && id === '156') return '#2d6a56';
  return theme.palette[(num * 11 + 3) % theme.palette.length];
}

function loadHighResCountries() {
  if (typeof topojson === 'undefined') return;
  fetch('assets/countries-110m.json')
    .then(r => r.json())
    .then(topo => {
      const geo = topojson.feature(topo, topo.objects.countries);
      COUNTRY_FEATURES = geo.features.map(f => {
        const rings = [];
        if (f.geometry.type === 'Polygon') {
          rings.push(...f.geometry.coordinates);
        } else if (f.geometry.type === 'MultiPolygon') {
          for (const poly of f.geometry.coordinates) {
            rings.push(...poly);
          }
        }
        return { id: String(f.id || ''), rings };
      });
      renderAll();
    })
    .catch(() => { /* fallback to built-in WORLD_POLYGONS */ });
}

function recomputeCitySunCache() {
  citySunCache = {};
  for (const c of CITIES) {
    citySunCache[c.id] = getSunriseSunsetBJT(c.lat, c.lon, state.dateStr);
  }
}

// Build hour ticks 00..24
function initHourTicks() {
  const ticksEl = document.getElementById('hourTicks');
  ticksEl.innerHTML = '';
  for (let h = 0; h <= 24; h += 2) {
    const span = document.createElement('span');
    span.textContent = `${String(h).padStart(2, '0')}:00`;
    ticksEl.appendChild(span);
  }
}

// Build city cards for active tab
function initCityCards() {
  cityCardsEl.innerHTML = '';
  const list = getTabCities();
  for (const city of list) {
    const card = document.createElement('div');
    card.className = `city-card${city.id === state.selectedCityId ? ' selected' : ''}`;
    card.dataset.cityId = city.id;
    const latStr = `${Math.abs(city.lat).toFixed(1)}°${city.lat >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(city.lon).toFixed(1)}°${city.lon >= 0 ? 'E' : 'W'}`;
    card.innerHTML = `
      <div class="city-sky-bar" id="skybar-${city.id}"></div>
      <div class="city-top">
        <div class="city-name-wrap">
          <span class="city-name" style="color:${city.color}">${city.name}</span>
          <span class="city-coord">${latStr}, ${lonStr}</span>
        </div>
        <span class="status-badge" id="badge-${city.id}">--</span>
      </div>
      <div class="city-metrics">
        <div class="metric-box">
          <span class="metric-label">太阳高度角</span>
          <span class="metric-val" id="elev-${city.id}">--</span>
        </div>
        <div class="metric-box">
          <span class="metric-label">日出 / 日落</span>
          <span class="metric-val" id="rise-set-${city.id}">--</span>
        </div>
        <div class="metric-box">
          <span class="metric-label">昼长</span>
          <span class="metric-val" id="daylen-${city.id}">--</span>
        </div>
      </div>
    `;
    card.addEventListener('click', () => {
      state.selectedCityId = city.id;
      document.querySelectorAll('.city-card').forEach(el => {
        el.classList.toggle('selected', el.dataset.cityId === city.id);
      });
      if (state.viewMode === 'globe') {
        state.camLon = city.lon;
        state.camLat = Math.max(-55, Math.min(60, city.lat));
        if (city.group === 'china' && state.camZoom < 1.8) {
          state.camZoom = 2.0;
          zoomLabelEl.textContent = `${state.camZoom.toFixed(1)}×`;
        }
      }
      renderAll();
    });
    cityCardsEl.appendChild(card);
  }
}

function updateUI(solar) {
  clockTimeEl.textContent = formatMinutes(state.bjtMinutes);
  const [y, m, d] = state.dateStr.split('-');
  clockDateEl.textContent = `${y}年${Number(m)}月${Number(d)}日`;

  const latDir = solar.subsolarLat >= 0 ? 'N' : 'S';
  const lonDir = solar.subsolarLon >= 0 ? 'E' : 'W';
  subsolarTextEl.textContent = `${Math.abs(solar.subsolarLat).toFixed(1)}°${latDir}, ${Math.abs(solar.subsolarLon).toFixed(1)}°${lonDir}`;
  declinationTextEl.textContent = `${solar.declDeg >= 0 ? '+' : ''}${solar.declDeg.toFixed(1)}°`;

  timeSlider.value = Math.floor(state.bjtMinutes) % 1440;

  for (const city of getTabCities()) {
    const elev = getSolarElevation(city.lat, city.lon, solar);
    const info = citySunCache[city.id];
    const isAfternoon = state.bjtMinutes > (info.solarNoon || 720);
    const phase = getSkyPhase(elev, isAfternoon);

    const badge = document.getElementById(`badge-${city.id}`);
    if (!badge) continue;
    badge.textContent = phase.label;
    badge.className = `status-badge ${phase.badgeClass}`;

    const skybar = document.getElementById(`skybar-${city.id}`);
    skybar.style.background = phase.color;

    document.getElementById(`elev-${city.id}`).textContent = `${elev >= 0 ? '+' : ''}${elev.toFixed(1)}°`;
    document.getElementById(`rise-set-${city.id}`).textContent =
      `${formatMinutes(info.sunrise)} / ${formatMinutes(info.sunset)}`;
    document.getElementById(`daylen-${city.id}`).textContent = formatDuration(info.dayLength);
  }
}

// ============================================================
// 3D ORTHOGRAPHIC GLOBE + SUN SIMULATION
// ============================================================
function latLonToVec3(latDeg, lonDeg) {
  const lat = latDeg * DEG2RAD;
  const lon = lonDeg * DEG2RAD;
  return {
    x: Math.cos(lat) * Math.sin(lon),
    y: Math.sin(lat),
    z: Math.cos(lat) * Math.cos(lon)
  };
}

function rotateToCamera(v, camLonDeg, camLatDeg) {
  // Rotate around Y by -camLon
  const lon = -camLonDeg * DEG2RAD;
  const x1 = v.x * Math.cos(lon) + v.z * Math.sin(lon);
  const y1 = v.y;
  const z1 = -v.x * Math.sin(lon) + v.z * Math.cos(lon);

  // Rotate around X by camLat
  const lat = camLatDeg * DEG2RAD;
  const x2 = x1;
  const y2 = y1 * Math.cos(lat) - z1 * Math.sin(lat);
  const z2 = y1 * Math.sin(lat) + z1 * Math.cos(lat);

  return { x: x2, y: y2, z: z2 };
}

// Continent color palette (index corresponds to WORLD_POLYGONS in geo.js)
const CONTINENT_STYLES = [
  { fill: '#228b68', stroke: 'rgba(110, 231, 183, 0.55)' }, // Eurasia
  { fill: '#2dd4bf', stroke: 'rgba(153, 246, 228, 0.55)' }, // Japan
  { fill: '#34d399', stroke: 'rgba(167, 243, 208, 0.55)' }, // Taiwan
  { fill: '#10b981', stroke: 'rgba(110, 231, 183, 0.5)' },  // Sumatra
  { fill: '#10b981', stroke: 'rgba(110, 231, 183, 0.5)' },  // Java
  { fill: '#10b981', stroke: 'rgba(110, 231, 183, 0.5)' },  // Borneo
  { fill: '#14b8a6', stroke: 'rgba(153, 246, 228, 0.5)' },  // Philippines
  { fill: '#34d399', stroke: 'rgba(167, 243, 208, 0.55)' }, // UK
  { fill: '#c28538', stroke: 'rgba(253, 224, 71, 0.45)' },  // Africa
  { fill: '#b47832', stroke: 'rgba(253, 224, 71, 0.4)' },   // Madagascar
  { fill: '#c96a3a', stroke: 'rgba(253, 186, 116, 0.5)' },  // Australia
  { fill: '#22c55e', stroke: 'rgba(134, 239, 172, 0.5)' },  // New Zealand
  { fill: '#2f9e66', stroke: 'rgba(134, 239, 172, 0.5)' },  // North America
  { fill: '#7dd3fc', stroke: 'rgba(224, 242, 254, 0.65)' }, // Greenland
  { fill: '#16a34a', stroke: 'rgba(134, 239, 172, 0.5)' }   // South America
];

function drawSunOrb(ctx, x, y, radius) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, radius * 3.4);
  glow.addColorStop(0, 'rgba(255, 251, 200, 1)');
  glow.addColorStop(0.25, 'rgba(251, 191, 36, 0.72)');
  glow.addColorStop(0.6, 'rgba(249, 115, 22, 0.22)');
  glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius * 3.4, 0, Math.PI * 2);
  ctx.fill();

  const core = ctx.createRadialGradient(x - radius * 0.2, y - radius * 0.2, 2, x, y, radius);
  core.addColorStop(0, '#fffbeb');
  core.addColorStop(0.65, '#fde047');
  core.addColorStop(1, '#f59e0b');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(254, 243, 199, 0.92)';
  ctx.font = '700 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('太阳', x, y + radius + 15);
}

function drawOrbitEllipse(ctx, cx, cy, rx, ry, color = 'rgba(148, 163, 184, 0.16)', dashed = false) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  if (dashed) ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPlanetBody(ctx, x, y, p, sunX, sunY) {
  // Saturn ring (back half)
  if (p.ring) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.32);
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r * 2.15, p.r * 0.62, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Light direction from sun
  const dx = sunX - x;
  const dy = sunY - y;
  const d = Math.hypot(dx, dy) || 1;
  const gx = x + (dx / d) * p.r * 0.45;
  const gy = y + (dy / d) * p.r * 0.45;

  const grad = ctx.createRadialGradient(gx, gy, p.r * 0.12, x, y, p.r);
  grad.addColorStop(0, p.color);
  grad.addColorStop(1, p.shade);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, p.r, 0, Math.PI * 2);
  ctx.fill();

  // Jupiter atmospheric bands
  if (p.stripes) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, p.r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(154, 52, 18, 0.35)';
    ctx.fillRect(x - p.r, y - p.r * 0.45, p.r * 2, p.r * 0.25);
    ctx.fillRect(x - p.r, y + p.r * 0.15, p.r * 2, p.r * 0.22);
    ctx.restore();
  }

  // Saturn ring (front half)
  if (p.ring) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.32);
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r * 2.15, p.r * 0.62, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
  ctx.font = '600 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(p.name, x, y + p.r + 12);
}

function drawMoonLayer(ctx, ex, ey, earthR, moonAngle, sunX, sunY, layer) {
  const orbitRx = earthR * 1.48;
  const orbitRy = earthR * 0.46;
  const tilt = -0.18;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);

  // Draw back half (PI..2PI) or front half (0..PI) of tilted lunar orbit
  ctx.save();
  ctx.translate(ex, ey);
  ctx.rotate(tilt);
  ctx.strokeStyle = layer === 'front' ? 'rgba(226, 232, 240, 0.34)' : 'rgba(203, 213, 225, 0.16)';
  ctx.lineWidth = layer === 'front' ? 1.15 : 0.9;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  if (layer === 'back') {
    ctx.ellipse(0, 0, orbitRx, orbitRy, 0, Math.PI, Math.PI * 2);
  } else {
    ctx.ellipse(0, 0, orbitRx, orbitRy, 0, 0, Math.PI);
  }
  ctx.stroke();
  ctx.restore();

  // Check whether Moon is on front half (sin(moonAngle) >= 0) or back half (< 0)
  const isFront = Math.sin(moonAngle) >= 0;
  if ((layer === 'front' && !isFront) || (layer === 'back' && isFront)) return;

  const lx = Math.cos(moonAngle) * orbitRx;
  const ly = Math.sin(moonAngle) * orbitRy;
  const mx = ex + lx * cosT - ly * sinT;
  const my = ey + lx * sinT + ly * cosT;
  const depthScale = isFront ? 1.08 : 0.88;
  const mr = Math.max(5, Math.min(9.5, earthR * 0.085)) * depthScale;

  const dx = sunX - mx;
  const dy = sunY - my;
  const d = Math.hypot(dx, dy) || 1;
  const grad = ctx.createRadialGradient(mx + (dx / d) * mr * 0.4, my + (dy / d) * mr * 0.4, 1, mx, my, mr);
  grad.addColorStop(0, '#f8fafc');
  grad.addColorStop(0.6, '#cbd5e1');
  grad.addColorStop(1, '#334155');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('月球', mx, my + mr + 11);
}

function drawGlobeView(ctx, w, h, solar) {
  ctx.clearRect(0, 0, w, h);

  // Deep space background
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  bg.addColorStop(0, '#0f1c38');
  bg.addColorStop(1, '#040812');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Stars
  for (const s of STARS) {
    ctx.fillStyle = `rgba(226, 232, 240, ${s.a})`;
    ctx.beginPath();
    ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Earth self-rotation: Earth rotates 360° per 1440 BJT minutes + user drag offset
  // At default 17:30 (1050 min), offset is 0 so Asia starts facing front
  const spinDeg = ((state.bjtMinutes - 1050) / 1440) * 360;
  const effCamLon = ((state.camLon - spinDeg + 540) % 360) - 180;
  const effCamLat = state.camLat;

  // Sun vector in world space -> camera space (astronomically accurate day/night)
  const sunWorld = latLonToVec3(solar.subsolarLat, solar.subsolarLon);
  const sunCam = rotateToCamera(sunWorld, effCamLon, effCamLat);

  const minDim = Math.min(w, h);
  const maxOrbitRx = w * 0.44;
  const maxOrbitRy = h * 0.40;
  const earthOrbitRx = maxOrbitRx * 0.50;
  const earthOrbitRy = maxOrbitRy * 0.50;

  let sunX, sunY, cx, cy, R;

  if (state.refFrame === 'sun-fixed') {
    // 默认模式：太阳不动在中心，地球与其他行星绕太阳公转
    const baseSunX = w * 0.5;
    const baseSunY = h * 0.5;
    const earthAngle = state.orbitTime * 0.42;
    const rawEx = baseSunX + Math.cos(earthAngle) * earthOrbitRx;
    const rawEy = baseSunY + Math.sin(earthAngle) * earthOrbitRy;

    // When user zooms in (camZoom > 1), smoothly center camera on Earth so cities are easy to inspect
    const focusT = Math.max(0, Math.min(1, (state.camZoom - 1.0) / 0.8));
    const shiftX = (w * 0.5 - rawEx) * focusT;
    const shiftY = (h * 0.5 - rawEy) * focusT;

    sunX = baseSunX + shiftX;
    sunY = baseSunY + shiftY;
    cx = rawEx + shiftX;
    cy = rawEy + shiftY;
    R = minDim * 0.19 * state.camZoom;

    // Draw planetary orbits around fixed Sun
    for (const p of PLANETS) {
      drawOrbitEllipse(ctx, sunX, sunY, maxOrbitRx * p.orbit, maxOrbitRy * p.orbit);
    }
    drawOrbitEllipse(ctx, sunX, sunY, earthOrbitRx, earthOrbitRy, 'rgba(56, 189, 248, 0.32)');

    // Draw Sun
    drawSunOrb(ctx, sunX, sunY, 46);

    // Draw other planets orbiting fixed Sun
    for (const p of PLANETS) {
      const a = state.orbitTime * p.speed + p.phase;
      const px = sunX + Math.cos(a) * maxOrbitRx * p.orbit;
      const py = sunY + Math.sin(a) * maxOrbitRy * p.orbit;
      drawPlanetBody(ctx, px, py, p, sunX, sunY);
    }
  } else {
    // 切换模式：地球不动在中心，太阳、月球及其他行星跟着动
    cx = w * 0.5;
    cy = h * 0.5;
    R = minDim * 0.19 * state.camZoom;

    const sunOrbitRx = w * 0.39;
    const sunOrbitRy = h * 0.37;
    const sunAngle = state.orbitTime * 0.42 + Math.PI;
    sunX = cx + Math.cos(sunAngle) * sunOrbitRx;
    sunY = cy + Math.sin(sunAngle) * sunOrbitRy;

    // Draw Sun's apparent orbit around Earth
    drawOrbitEllipse(ctx, cx, cy, sunOrbitRx, sunOrbitRy, 'rgba(251, 191, 36, 0.24)', true);

    // Draw other planets following the moving Sun (Tychonic / geocentric motion)
    for (const p of PLANETS) {
      const prx = maxOrbitRx * p.orbit * 0.48;
      const pry = maxOrbitRy * p.orbit * 0.48;
      drawOrbitEllipse(ctx, sunX, sunY, prx, pry, 'rgba(148, 163, 184, 0.13)');
      const a = state.orbitTime * p.speed + p.phase;
      const px = sunX + Math.cos(a) * prx;
      const py = sunY + Math.sin(a) * pry;
      drawPlanetBody(ctx, px, py, p, sunX, sunY);
    }

    // Draw moving Sun (larger & more radiant)
    drawSunOrb(ctx, sunX, sunY, 44);
  }

  // Sunlight rays from Sun toward Earth
  ctx.save();
  const rayGrad = ctx.createLinearGradient(sunX, sunY, cx, cy);
  rayGrad.addColorStop(0, 'rgba(251, 191, 36, 0.28)');
  rayGrad.addColorStop(0.65, 'rgba(251, 191, 36, 0.06)');
  rayGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.strokeStyle = rayGrad;
  ctx.lineWidth = 1.4;
  const distSE = Math.hypot(cx - sunX, cy - sunY) || 1;
  const perpX = -(cy - sunY) / distSE;
  const perpY = (cx - sunX) / distSE;
  for (let i = -3; i <= 3; i++) {
    const off = i * (R * 0.24);
    ctx.beginPath();
    ctx.moveTo(sunX + perpX * off * 0.3, sunY + perpY * off * 0.3);
    ctx.lineTo(cx + perpX * off, cy + perpY * off);
    ctx.stroke();
  }
  ctx.restore();

  // Moon orbiting Earth (gentle, realistic-feeling pace)
  const moonAngle = state.orbitTime * 0.22;
  drawMoonLayer(ctx, cx, cy, R, moonAngle, sunX, sunY, 'back');

  const theme = getTheme();

  // Atmosphere outer halo
  const atmo = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.14);
  atmo.addColorStop(0, theme.atmo[0]);
  atmo.addColorStop(0.6, theme.atmo[1]);
  atmo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = atmo;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 1.14, 0, Math.PI * 2);
  ctx.fill();

  // Clip to Earth sphere
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();

  // Base ocean fill (themed)
  const oceanGrad = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.25, R * 0.08, cx, cy, R);
  oceanGrad.addColorStop(0, theme.ocean[0]);
  oceanGrad.addColorStop(0.55, theme.ocean[1]);
  oceanGrad.addColorStop(1, theme.ocean[2]);
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

  // Graticule (subtle light dashed lat/lon grid)
  ctx.save();
  ctx.strokeStyle = theme.grid;
  ctx.lineWidth = 0.75;
  ctx.setLineDash([3, 4]);
  for (let lat = -60; lat <= 60; lat += 30) {
    if (lat === 0) continue; // Equator drawn separately below
    ctx.beginPath();
    let started = false;
    for (let lon = -180; lon <= 180; lon += 6) {
      const p = rotateToCamera(latLonToVec3(lat, lon), effCamLon, effCamLat);
      if (p.z > 0) {
        const px = cx + p.x * R;
        const py = cy - p.y * R;
        if (!started) { ctx.moveTo(px, py); started = true; }
        else ctx.lineTo(px, py);
      } else {
        started = false;
      }
    }
    ctx.stroke();
  }
  for (let lon = -180; lon < 180; lon += 30) {
    ctx.beginPath();
    let started = false;
    for (let lat = -84; lat <= 84; lat += 6) {
      const p = rotateToCamera(latLonToVec3(lat, lon), effCamLon, effCamLat);
      if (p.z > 0) {
        const px = cx + p.x * R;
        const py = cy - p.y * R;
        if (!started) { ctx.moveTo(px, py); started = true; }
        else ctx.lineTo(px, py);
      } else {
        started = false;
      }
    }
    ctx.stroke();
  }

  // Equator (0°), Tropic of Cancer (23.44°N), Tropic of Capricorn (23.44°S) — light dashed lines
  const specialLats = [
    { lat: 0,      label: '赤道 0°',        color: 'rgba(254, 240, 138, 0.42)', dash: [6, 4], width: 1.05 },
    { lat: 23.44,  label: '北回归线 23.4°N', color: 'rgba(253, 186, 116, 0.38)', dash: [5, 4], width: 0.95 },
    { lat: -23.44, label: '南回归线 23.4°S', color: 'rgba(186, 230, 253, 0.30)', dash: [5, 4], width: 0.85 }
  ];
  for (const sp of specialLats) {
    ctx.strokeStyle = sp.color;
    ctx.lineWidth = sp.width;
    ctx.setLineDash(sp.dash);
    ctx.beginPath();
    let started = false;
    let labelPt = null;
    for (let lon = -180; lon <= 180; lon += 4) {
      const p = rotateToCamera(latLonToVec3(sp.lat, lon), effCamLon, effCamLat);
      if (p.z > 0) {
        const px = cx + p.x * R;
        const py = cy - p.y * R;
        if (!started) { ctx.moveTo(px, py); started = true; }
        else ctx.lineTo(px, py);
        // Pick a clean point near the left-center of the visible arc for the subtle label
        if (!labelPt && p.z > 0.55 && p.x > -0.55 && p.x < -0.15) {
          labelPt = { x: px, y: py };
        }
      } else {
        started = false;
      }
    }
    ctx.stroke();
    if (labelPt) {
      ctx.setLineDash([]);
      ctx.font = '500 10px sans-serif';
      ctx.fillStyle = sp.color;
      ctx.textAlign = 'left';
      ctx.fillText(sp.label, labelPt.x, labelPt.y - 3);
    }
  }
  ctx.restore();

  // High-res Natural Earth countries with crisp national borders (fallback to WORLD_POLYGONS)
  if (COUNTRY_FEATURES) {
    ctx.lineJoin = 'round';
    for (const country of COUNTRY_FEATURES) {
      ctx.beginPath();
      let hasVisible = false;
      for (const ring of country.rings) {
        let started = false;
        for (let i = 0; i < ring.length; i++) {
          const [lon, lat] = ring[i];
          const p = rotateToCamera(latLonToVec3(lat, lon), effCamLon, effCamLat);
          if (p.z > -0.02) {
            hasVisible = true;
            const px = cx + p.x * R;
            const py = cy - p.y * R;
            if (!started) { ctx.moveTo(px, py); started = true; }
            else ctx.lineTo(px, py);
          } else {
            started = false;
          }
        }
      }
      if (hasVisible) {
        ctx.fillStyle = getCountryFill(country.id);
        ctx.fill();
        ctx.strokeStyle = country.id === '156' ? theme.chinaBorder : theme.border;
        ctx.lineWidth = country.id === '156' ? 1.15 : 0.7;
        ctx.stroke();
      }
    }
  } else {
    WORLD_POLYGONS.forEach((poly, idx) => {
      const style = CONTINENT_STYLES[idx] || CONTINENT_STYLES[0];
      ctx.beginPath();
      let hasVisible = false;
      let started = false;
      for (let i = 0; i < poly.length; i++) {
        const [lon, lat] = poly[i];
        const p = rotateToCamera(latLonToVec3(lat, lon), effCamLon, effCamLat);
        if (p.z > -0.05) {
          hasVisible = true;
          const px = cx + p.x * R;
          const py = cy - p.y * R;
          if (!started) { ctx.moveTo(px, py); started = true; }
          else ctx.lineTo(px, py);
        } else {
          started = false;
        }
      }
      if (hasVisible) {
        ctx.fillStyle = style.fill;
        ctx.strokeStyle = style.stroke;
        ctx.lineWidth = 1.1;
        ctx.fill();
        ctx.stroke();
      }
    });
  }

  // Special meridians & subtle dashed meridian overlay on top of land (3D globe)
  ctx.save();
  ctx.strokeStyle = theme.grid;
  ctx.lineWidth = 0.65;
  ctx.setLineDash([3, 4]);
  for (let lon = -180; lon < 180; lon += 30) {
    if (lon === 0 || lon === 120 || lon === -180) continue;
    ctx.beginPath();
    let started = false;
    for (let lat = -84; lat <= 84; lat += 6) {
      const p = rotateToCamera(latLonToVec3(lat, lon), effCamLon, effCamLat);
      if (p.z > 0) {
        const px = cx + p.x * R;
        const py = cy - p.y * R;
        if (!started) { ctx.moveTo(px, py); started = true; }
        else ctx.lineTo(px, py);
      } else {
        started = false;
      }
    }
    ctx.stroke();
  }

  const specialLons = [
    { lon: 0,    label: '本初子午线 0°',  color: 'rgba(196, 181, 253, 0.45)', dash: [6, 4], width: 1.0 },
    { lon: 120,  label: '120°E 北京时间', color: 'rgba(254, 240, 138, 0.42)', dash: [5, 4], width: 0.95 },
    { lon: -180, label: '日界线 180°',    color: 'rgba(148, 163, 184, 0.38)', dash: [4, 4], width: 0.9 }
  ];
  for (const sp of specialLons) {
    ctx.strokeStyle = sp.color;
    ctx.lineWidth = sp.width;
    ctx.setLineDash(sp.dash);
    ctx.beginPath();
    let started = false;
    let labelPt = null;
    for (let lat = -84; lat <= 84; lat += 4) {
      const p = rotateToCamera(latLonToVec3(lat, sp.lon), effCamLon, effCamLat);
      if (p.z > 0) {
        const px = cx + p.x * R;
        const py = cy - p.y * R;
        if (!started) { ctx.moveTo(px, py); started = true; }
        else ctx.lineTo(px, py);
        if (!labelPt && p.z > 0.5 && lat >= -18 && lat <= -8) {
          labelPt = { x: px, y: py };
        }
      } else {
        started = false;
      }
    }
    ctx.stroke();
    if (labelPt) {
      ctx.setLineDash([]);
      ctx.font = '500 10px sans-serif';
      ctx.fillStyle = sp.color;
      ctx.textAlign = 'left';
      ctx.fillText(sp.label, labelPt.x + 4, labelPt.y);
    }
  }
  ctx.restore();

  // Silky-smooth anti-aliased Day/Night Terminator & Twilight Shading via offscreen ImageData
  const sw = globeShadeCanvas.width;
  const sh = globeShadeCanvas.height;
  const imgData = globeShadeCtx.createImageData(sw, sh);
  const data = imgData.data;
  const half = sw * 0.5;

  for (let y = 0; y < sh; y++) {
    const ny = -(y + 0.5 - half) / half;
    const ny2 = ny * ny;
    for (let x = 0; x < sw; x++) {
      const nx = (x + 0.5 - half) / half;
      const r2 = nx * nx + ny2;
      if (r2 > 1.0) continue;
      const nz = Math.sqrt(1 - r2);
      const dot = nx * sunCam.x + ny * sunCam.y + nz * sunCam.z;
      const idx = (y * sw + x) * 4;

      if (dot < -0.18) {
        data[idx] = 2; data[idx + 1] = 6; data[idx + 2] = 18; data[idx + 3] = 202;
      } else if (dot < 0.12) {
        const t = (dot + 0.18) / 0.30; // 0..1
        const darkA = (1 - t) * 195;
        const glow = Math.exp(-Math.pow((dot + 0.015) / 0.068, 2));
        // Blend deep night blue with warm amber-rose twilight
        const r = Math.min(255, 2 + glow * 245);
        const g = Math.min(255, 6 + glow * (dot < -0.04 ? 75 : 130));
        const b = Math.min(255, 18 + glow * (dot < -0.04 ? 120 : 30));
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = Math.min(225, darkA + glow * 110);
      } else if (dot > 0.72) {
        const hi = (dot - 0.72) / 0.28;
        data[idx] = 254; data[idx + 1] = 243; data[idx + 2] = 199;
        data[idx + 3] = Math.round(hi * 36);
      }
    }
  }
  globeShadeCtx.putImageData(imgData, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(globeShadeCanvas, cx - R, cy - R, R * 2, R * 2);

  // Subsolar point marker on globe (if facing camera)
  if (sunCam.z > 0) {
    const spx = cx + sunCam.x * R;
    const spy = cy - sunCam.y * R;
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(spx, spy, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(spx, spy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // City markers on globe with zoom-aware LOD & label collision avoidance
  const maxPriority = state.camZoom >= 2.0 ? 3 : state.camZoom >= 1.35 ? 2 : 1;
  const placedLabels = [];
  const sortedCities = [...CITIES].sort((a, b) => {
    if (a.id === state.selectedCityId) return -1;
    if (b.id === state.selectedCityId) return 1;
    return a.priority - b.priority;
  });

  for (const city of sortedCities) {
    const p = rotateToCamera(latLonToVec3(city.lat, city.lon), effCamLon, effCamLat);
    if (p.z <= 0) continue;

    const px = cx + p.x * R;
    const py = cy - p.y * R;
    if (px < -20 || px > w + 20 || py < -20 || py > h + 20) continue;

    const elev = getSolarElevation(city.lat, city.lon, solar);
    const isSel = city.id === state.selectedCityId;

    // Outer pulse ring for selected or twilight city
    if (isSel || (city.priority === 1 && elev > -6 && elev < 6)) {
      ctx.strokeStyle = isSel ? '#fbbf24' : '#f97316';
      ctx.lineWidth = isSel ? 2 : 1.3;
      ctx.beginPath();
      ctx.arc(px, py, isSel ? 9 : 7, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Nighttime city light glow
    if (elev < -4) {
      const glowR = isSel ? 12 : city.priority === 1 ? 8 : 5;
      const ng = ctx.createRadialGradient(px, py, 1, px, py, glowR);
      ng.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
      ng.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(px, py, glowR, 0, Math.PI * 2);
      ctx.fill();
    }

    // City dot
    const dotR = isSel ? 4.5 : city.priority === 1 ? 3.5 : 2.6;
    ctx.fillStyle = city.color;
    ctx.beginPath();
    ctx.arc(px, py, dotR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#040812';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Label LOD + overlap check
    if (!isSel && city.priority > maxPriority) continue;

    ctx.font = `${isSel ? '700 12px' : city.priority === 1 ? '600 11px' : '500 10px'} sans-serif`;
    ctx.textAlign = 'left';
    const label = `${city.name} ${elev >= 0 ? '☀' : '☾'}`;
    const lx = px + 7;
    const ly = py + 4;
    const tw = ctx.measureText(label).width;
    const box = { x1: lx - 3, y1: ly - 10, x2: lx + tw + 3, y2: ly + 4 };

    const overlaps = !isSel && placedLabels.some(
      b => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2)
    );
    if (overlaps) continue;
    placedLabels.push(box);

    ctx.fillStyle = 'rgba(4, 8, 18, 0.78)';
    ctx.fillRect(box.x1, box.y1, tw + 6, 14);
    ctx.fillStyle = isSel ? '#fef08a' : city.color;
    ctx.fillText(label, lx, ly);
  }

  ctx.restore();

  // Crisp Earth rim border
  ctx.strokeStyle = theme.rim;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();

  // North & South Pole axis markers (N / S) with true 3D perspective foreshortening
  const np = rotateToCamera(latLonToVec3(90, 0), effCamLon, effCamLat);
  const sp = rotateToCamera(latLonToVec3(-90, 0), effCamLon, effCamLat);
  const nx = np.x;
  const ny = -np.y;
  const sx = sp.x;
  const sy = -sp.y;

  ctx.save();
  ctx.lineWidth = 1.2;
  ctx.font = '700 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Draw North Pole axis & label (visible when facing front or extending outside limb)
  ctx.strokeStyle = np.z >= 0 ? 'rgba(125, 211, 252, 0.7)' : 'rgba(125, 211, 252, 0.32)';
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(cx + nx * R, cy + ny * R);
  ctx.lineTo(cx + nx * R * 1.18, cy + ny * R * 1.18);
  ctx.stroke();
  ctx.setLineDash([]);
  if (np.z >= -0.05) {
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.arc(cx + nx * R, cy + ny * R, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = np.z >= 0 ? '#7dd3fc' : 'rgba(125, 211, 252, 0.55)';
  ctx.fillText('N 北极', cx + nx * R * 1.26, cy + ny * R * 1.26);

  // Draw South Pole axis & label
  ctx.strokeStyle = sp.z >= 0 ? 'rgba(203, 213, 225, 0.7)' : 'rgba(203, 213, 225, 0.32)';
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(cx + sx * R, cy + sy * R);
  ctx.lineTo(cx + sx * R * 1.18, cy + sy * R * 1.18);
  ctx.stroke();
  ctx.setLineDash([]);
  if (sp.z >= -0.05) {
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(cx + sx * R, cy + sy * R, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = sp.z >= 0 ? '#cbd5e1' : 'rgba(203, 213, 225, 0.55)';
  ctx.fillText('S 南极', cx + sx * R * 1.26, cy + sy * R * 1.26);
  ctx.restore();

  // Moon orbiting Earth (front half drawn over Earth so it passes in front of the globe)
  drawMoonLayer(ctx, cx, cy, R, moonAngle, sunX, sunY, 'front');
}

// ============================================================
// 2D GLOBAL TERMINATOR MAP
// ============================================================
function drawMapView(ctx, w, h, solar) {
  ctx.clearRect(0, 0, w, h);

  const padX = 16;
  const padY = 18;
  const mapW = w - padX * 2;
  const mapH = h - padY * 2;

  const lonToX = lon => padX + ((lon + 180) / 360) * mapW;
  const latToY = lat => padY + ((90 - lat) / 180) * mapH;

  const theme = getTheme();

  // Ocean base
  ctx.fillStyle = theme.mapOcean;
  ctx.fillRect(padX, padY, mapW, mapH);

  // Grid (subtle light dashed lat/lon + Equator & Tropics)
  ctx.save();
  ctx.strokeStyle = theme.grid;
  ctx.lineWidth = 0.75;
  ctx.setLineDash([3, 4]);
  for (let lat = -60; lat <= 60; lat += 30) {
    if (lat === 0) continue;
    const y = latToY(lat);
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(padX + mapW, y);
    ctx.stroke();
  }
  for (let lon = -150; lon <= 150; lon += 30) {
    const x = lonToX(lon);
    ctx.beginPath();
    ctx.moveTo(x, padY);
    ctx.lineTo(x, padY + mapH);
    ctx.stroke();
  }

  const mapSpecialLats = [
    { lat: 0,      label: '赤道 0°',        color: 'rgba(254, 240, 138, 0.45)', dash: [6, 4] },
    { lat: 23.44,  label: '北回归线 23.4°N', color: 'rgba(253, 186, 116, 0.42)', dash: [5, 4] },
    { lat: -23.44, label: '南回归线 23.4°S', color: 'rgba(186, 230, 253, 0.34)', dash: [5, 4] }
  ];
  for (const sp of mapSpecialLats) {
    const y = latToY(sp.lat);
    ctx.strokeStyle = sp.color;
    ctx.lineWidth = sp.lat === 0 ? 1.05 : 0.9;
    ctx.setLineDash(sp.dash);
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(padX + mapW, y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '500 10px sans-serif';
    ctx.fillStyle = sp.color;
    ctx.textAlign = 'left';
    ctx.fillText(sp.label, padX + 8, y - 3);
  }
  ctx.restore();

  // High-res countries on 2D map with crisp national borders
  if (COUNTRY_FEATURES) {
    for (const country of COUNTRY_FEATURES) {
      ctx.beginPath();
      for (const ring of country.rings) {
        for (let i = 0; i < ring.length; i++) {
          const [lon, lat] = ring[i];
          const x = lonToX(lon);
          const y = latToY(lat);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
      }
      ctx.fillStyle = getCountryFill(country.id);
      ctx.fill();
      ctx.strokeStyle = country.id === '156' ? theme.chinaBorder : theme.border;
      ctx.lineWidth = country.id === '156' ? 1.1 : 0.65;
      ctx.stroke();
    }
  } else {
    WORLD_POLYGONS.forEach((poly, idx) => {
      const style = CONTINENT_STYLES[idx] || CONTINENT_STYLES[0];
      ctx.beginPath();
      poly.forEach(([lon, lat], i) => {
        const x = lonToX(lon);
        const y = latToY(lat);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = style.fill;
      ctx.strokeStyle = style.stroke;
      ctx.lineWidth = 1;
      ctx.fill();
      ctx.stroke();
    });
  }

  // Subtle dashed meridians overlay on top of land (2D map)
  ctx.save();
  ctx.strokeStyle = theme.grid;
  ctx.lineWidth = 0.65;
  ctx.setLineDash([3, 4]);
  for (let lon = -150; lon <= 150; lon += 30) {
    if (lon === 0 || lon === 120) continue;
    const x = lonToX(lon);
    ctx.beginPath();
    ctx.moveTo(x, padY);
    ctx.lineTo(x, padY + mapH);
    ctx.stroke();
  }
  const mapSpecialLons = [
    { lon: 0,   label: '0° 本初子午线', color: 'rgba(196, 181, 253, 0.48)', dash: [6, 4] },
    { lon: 120, label: '120°E',         color: 'rgba(254, 240, 138, 0.45)', dash: [5, 4] }
  ];
  for (const sp of mapSpecialLons) {
    const x = lonToX(sp.lon);
    ctx.strokeStyle = sp.color;
    ctx.lineWidth = 0.95;
    ctx.setLineDash(sp.dash);
    ctx.beginPath();
    ctx.moveTo(x, padY);
    ctx.lineTo(x, padY + mapH);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '500 10px sans-serif';
    ctx.fillStyle = sp.color;
    ctx.textAlign = 'left';
    ctx.fillText(sp.label, x + 4, padY + mapH - 8);
  }
  ctx.restore();

  // Smooth Day/Night Terminator shading on 2D map via offscreen ImageData
  const mw = mapShadeCanvas.width;
  const mh = mapShadeCanvas.height;
  const mImg = mapShadeCtx.createImageData(mw, mh);
  const md = mImg.data;
  for (let y = 0; y < mh; y++) {
    const lat = 90 - ((y + 0.5) / mh) * 180;
    for (let x = 0; x < mw; x++) {
      const lon = ((x + 0.5) / mw) * 360 - 180;
      const elev = getSolarElevation(lat, lon, solar);
      const idx = (y * mw + x) * 4;
      if (elev < -10) {
        md[idx] = 2; md[idx + 1] = 6; md[idx + 2] = 18; md[idx + 3] = 192;
      } else if (elev < 6) {
        const t = (elev + 10) / 16;
        const darkA = (1 - t) * 185;
        const glow = Math.exp(-Math.pow((elev + 1.2) / 3.8, 2));
        md[idx] = Math.min(255, 2 + glow * 245);
        md[idx + 1] = Math.min(255, 6 + glow * 120);
        md[idx + 2] = Math.min(255, 18 + glow * 45);
        md[idx + 3] = Math.min(215, darkA + glow * 95);
      }
    }
  }
  mapShadeCtx.putImageData(mImg, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(mapShadeCanvas, padX, padY, mapW, mapH);

  // Subsolar point
  const sx = lonToX(solar.subsolarLon);
  const sy = latToY(solar.subsolarLat);
  const sunGlow = ctx.createRadialGradient(sx, sy, 2, sx, sy, 24);
  sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  sunGlow.addColorStop(0.5, 'rgba(251, 191, 36, 0.35)');
  sunGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sx, sy, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(sx, sy, 4, 0, Math.PI * 2);
  ctx.fill();

  // Cities on 2D map (all dots, priority 1 + selected labels with collision avoidance)
  const placedMapLabels = [];
  const sortedMapCities = [...CITIES].sort((a, b) => {
    if (a.id === state.selectedCityId) return -1;
    if (b.id === state.selectedCityId) return 1;
    return a.priority - b.priority;
  });

  for (const city of sortedMapCities) {
    const cx = lonToX(city.lon);
    const cy = latToY(city.lat);
    const elev = getSolarElevation(city.lat, city.lon, solar);
    const isSel = city.id === state.selectedCityId;

    ctx.fillStyle = city.color;
    ctx.beginPath();
    ctx.arc(cx, cy, isSel ? 4.8 : city.priority === 1 ? 3.5 : 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#040812';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (!isSel && city.priority > 1) continue;

    ctx.font = `${isSel ? '700 11px' : '600 10px'} sans-serif`;
    ctx.textAlign = 'left';
    const label = `${city.name}`;
    const tw = ctx.measureText(label).width;
    const box = { x1: cx + 5, y1: cy - 9, x2: cx + 11 + tw, y2: cy + 5 };
    const overlaps = !isSel && placedMapLabels.some(
      b => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2)
    );
    if (overlaps) continue;
    placedMapLabels.push(box);

    ctx.fillStyle = 'rgba(4, 8, 18, 0.78)';
    ctx.fillRect(box.x1, box.y1, tw + 6, 13);
    ctx.fillStyle = isSel ? '#fef08a' : '#eef3ff';
    ctx.fillText(label, cx + 8, cy + 1);
  }

  // Border
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(padX, padY, mapW, mapH);
}

// ============================================================
// 24-HOUR COMPARISON TIMELINE CHART
// ============================================================
function elevToColor(elev) {
  if (elev <= -10) return '#0b1326';
  if (elev <= -4) return '#431407';
  if (elev <= 2) return '#ea580c';
  if (elev <= 15) return '#0284c7';
  if (elev <= 40) return '#38bdf8';
  return '#fbbf24';
}

function drawComparisonChart() {
  const dpr = window.devicePixelRatio || 1;
  const rect = { width: compCanvas.offsetWidth, height: compCanvas.offsetHeight };
  compCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
  compCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
  compCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const w = rect.width;
  const h = rect.height;
  compCtx.clearRect(0, 0, w, h);

  const leftPad = 82;
  const rightPad = 18;
  const topPad = 24;
  const bottomPad = 24;
  const chartW = w - leftPad - rightPad;
  const chartH = h - topPad - bottomPad;
  const chartCities = CITIES.filter(c => c.featured);
  const rowH = chartH / chartCities.length;

  // Hour grid lines & top labels
  compCtx.font = '11px sans-serif';
  compCtx.textAlign = 'center';
  for (let hr = 0; hr <= 24; hr += 2) {
    const x = leftPad + (hr / 24) * chartW;
    compCtx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    compCtx.lineWidth = 1;
    compCtx.beginPath();
    compCtx.moveTo(x, topPad);
    compCtx.lineTo(x, topPad + chartH);
    compCtx.stroke();

    compCtx.fillStyle = '#94a3c4';
    compCtx.fillText(`${String(hr).padStart(2, '0')}:00`, x, 14);
  }

  // City rows
  const steps = 144; // every 10 minutes
  const segW = chartW / steps;

  chartCities.forEach((city, idx) => {
    const y = topPad + idx * rowH;
    const barY = y + 4;
    const barH = Math.max(12, rowH - 10);

    // City label
    compCtx.textAlign = 'right';
    compCtx.font = city.id === state.selectedCityId ? '700 12px sans-serif' : '600 12px sans-serif';
    compCtx.fillStyle = city.color;
    compCtx.fillText(city.name, leftPad - 10, barY + barH * 0.68);

    // Draw color strip across 24h
    for (let s = 0; s < steps; s++) {
      const m = (s + 0.5) * 10;
      const solar = getSolarParams(state.dateStr, m);
      const elev = getSolarElevation(city.lat, city.lon, solar);
      compCtx.fillStyle = elevToColor(elev);
      compCtx.fillRect(leftPad + s * segW, barY, segW + 0.6, barH);
    }

    // Sunrise / Sunset markers on bar
    const info = citySunCache[city.id];
    if (info.sunrise != null && info.sunset != null) {
      const rx = leftPad + (info.sunrise / 1440) * chartW;
      const sx = leftPad + (info.sunset / 1440) * chartW;
      compCtx.font = '600 10px sans-serif';
      compCtx.fillStyle = '#fff';
      compCtx.textAlign = 'left';
      compCtx.fillText(`☀${formatMinutes(info.sunrise)}`, rx + 3, barY + barH * 0.68);
      compCtx.textAlign = 'right';
      compCtx.fillText(`${formatMinutes(info.sunset)}☾`, sx - 3, barY + barH * 0.68);
    }
  });

  // Current time cursor line
  const curX = leftPad + ((state.bjtMinutes % 1440) / 1440) * chartW;
  compCtx.strokeStyle = '#fef08a';
  compCtx.lineWidth = 2;
  compCtx.beginPath();
  compCtx.moveTo(curX, topPad - 4);
  compCtx.lineTo(curX, topPad + chartH + 4);
  compCtx.stroke();

  compCtx.fillStyle = '#fef08a';
  compCtx.beginPath();
  compCtx.arc(curX, topPad - 4, 4, 0, Math.PI * 2);
  compCtx.fill();
}

// ============================================================
// 3D HELICAL SOLAR SYSTEM VORTEX MODE (太阳带着各位行星螺旋前进)
// ============================================================
// Pre-generated Milky Way spiral-arm stars for Galactic zoom-out in Helix 3D mode
const GALAXY_STARS = (() => {
  const pts = [];
  const arms = 4;
  const total = 520;
  for (let i = 0; i < total; i++) {
    const arm = i % arms;
    const t = Math.pow(Math.random(), 0.78); // 0 (center) -> 1 (rim)
    const r = 140 + t * 2200;
    const armAngle = (arm / arms) * Math.PI * 2 + t * 3.4;
    const scatter = (Math.random() - 0.5) * (0.45 + t * 0.55);
    const ang = armAngle + scatter;
    const yOff = (Math.random() - 0.5) * (1 - t * 0.65) * 140;
    const colors = ['#e0f2fe', '#c4b5fd', '#fde68a', '#93c5fd', '#f9a8d4'];
    pts.push({
      x: Math.cos(ang) * r,
      y: yOff,
      z: Math.sin(ang) * r,
      size: Math.random() * 1.9 + 0.7,
      alpha: (1 - t * 0.45) * (0.35 + Math.random() * 0.55),
      color: t < 0.16 ? '#fef08a' : colors[i % colors.length]
    });
  }
  return pts;
})();

function drawHelixView(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);

  // Deep galactic nebula background
  const bg = ctx.createRadialGradient(w * 0.72, h * 0.32, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
  bg.addColorStop(0, '#181038');
  bg.addColorStop(0.45, '#090e24');
  bg.addColorStop(1, '#02040a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Moving starfield (streaming backward opposite to Sun's velocity)
  const starShift = (state.orbitTime * 42) % 1000;
  for (const s of STARS) {
    const sx = ((s.x * w - starShift * (0.4 + s.r * 0.45)) % w + w) % w;
    const sy = ((s.y * h + starShift * (0.18 + s.r * 0.2)) % h + h) % h;
    ctx.fillStyle = `rgba(226, 232, 240, ${s.a})`;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Real 3D projection with interactive Yaw + Pitch + Zoom
  const cosY = Math.cos(state.helixYaw);
  const sinY = Math.sin(state.helixYaw);
  const cosP = Math.cos(state.helixPitch);
  const sinP = Math.sin(state.helixPitch);
  const fov = 900;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const scaleBase = Math.min(w, h) / 560 * state.helixZoom;
  const helixLen = Math.min(w * 0.85, 760);

  function project3D(x3, y3, z3) {
    // Rotate around Y (yaw)
    const x1 = x3 * cosY + z3 * sinY;
    const z1 = -x3 * sinY + z3 * cosY;
    // Rotate around X (pitch)
    const y2 = y3 * cosP - z1 * sinP;
    const z2 = y3 * sinP + z1 * cosP;
    const depth = fov / Math.max(180, fov - z2);
    return {
      x: cx + x1 * scaleBase * depth,
      y: cy - y2 * scaleBase * depth,
      z: z2,
      scale: depth * scaleBase
    };
  }

  // Milky Way Galaxy layer: fades in smoothly when zooming out (helixZoom < 0.75)
  const galaxyAlpha = Math.max(0, Math.min(1, (0.75 - state.helixZoom) / 0.45));
  if (galaxyAlpha > 0.02) {
    // Galactic Center sits at (-900, 0, -1100) relative to Solar System so Sun orbits at ~26,000 ly
    const gcX = -750;
    const gcY = -40;
    const gcZ = -1150;
    const gcPt = project3D(gcX, gcY, gcZ);

    ctx.save();
    ctx.globalAlpha = galaxyAlpha;

    // Galactic Core glow
    const coreR = Math.max(22, 190 * gcPt.scale);
    const coreGrad = ctx.createRadialGradient(gcPt.x, gcPt.y, 2, gcPt.x, gcPt.y, coreR);
    coreGrad.addColorStop(0, 'rgba(255, 251, 220, 0.95)');
    coreGrad.addColorStop(0.28, 'rgba(253, 224, 71, 0.55)');
    coreGrad.addColorStop(0.65, 'rgba(168, 85, 247, 0.18)');
    coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(gcPt.x, gcPt.y, coreR, 0, Math.PI * 2);
    ctx.fill();

    // Solar System's galactic orbit ring around the Galactic Center
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    const orbitR = Math.hypot(gcX, gcZ);
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const op = project3D(gcX + Math.cos(a) * orbitR, gcY, gcZ + Math.sin(a) * orbitR);
      if (i === 0) ctx.moveTo(op.x, op.y);
      else ctx.lineTo(op.x, op.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Spiral arm stars
    const galRot = state.orbitTime * 0.025;
    const cosG = Math.cos(galRot);
    const sinG = Math.sin(galRot);
    for (const gs of GALAXY_STARS) {
      const rx = gs.x * cosG - gs.z * sinG;
      const rz = gs.x * sinG + gs.z * cosG;
      const gp = project3D(gcX + rx, gcY + gs.y, gcZ + rz);
      if (gp.x < -10 || gp.x > w + 10 || gp.y < -10 || gp.y > h + 10) continue;
      ctx.fillStyle = gs.color;
      ctx.globalAlpha = galaxyAlpha * gs.alpha;
      ctx.beginPath();
      ctx.arc(gp.x, gp.y, Math.max(0.8, gs.size * Math.min(1.5, gp.scale * 2.2)), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = galaxyAlpha;
    ctx.fillStyle = '#fde68a';
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ 银河系中心 (银心)', gcPt.x, gcPt.y + Math.min(48, coreR * 0.45) + 14);
    ctx.fillStyle = 'rgba(196, 181, 253, 0.85)';
    ctx.font = '500 11px sans-serif';
    ctx.fillText('猎户座旋臂 · 太阳系距银心约 2.6 万光年', sunPt.x, sunPt.y + 42);
    ctx.restore();
  }

  // Sun head at x = +helixLen*0.42, tail at x = -helixLen*0.52
  const sunPt = project3D(helixLen * 0.42, 0, 0);
  const tailPt = project3D(-helixLen * 0.52, 0, 0);
  const sunX = sunPt.x;
  const sunY = sunPt.y;

  // Draw glowing golden Sun trajectory wake
  const wakeGrad = ctx.createLinearGradient(sunX, sunY, tailPt.x, tailPt.y);
  wakeGrad.addColorStop(0, 'rgba(254, 240, 138, 0.78)');
  wakeGrad.addColorStop(0.35, 'rgba(251, 191, 36, 0.30)');
  wakeGrad.addColorStop(1, 'rgba(249, 115, 22, 0.03)');
  ctx.save();
  ctx.strokeStyle = wakeGrad;
  ctx.lineWidth = 3 * Math.max(0.7, sunPt.scale);
  ctx.beginPath();
  ctx.moveTo(sunX, sunY);
  ctx.lineTo(tailPt.x, tailPt.y);
  ctx.stroke();
  ctx.restore();

  const helixBodies = [
    { name: '水星', r: 4.5, radius: 34,  speed: 4.8, phase: 0.4, color: '#cbd5e1', shade: '#64748b', trail: 'rgba(203, 213, 225, 0.45)', lag: 0.05 },
    { name: '金星', r: 7.0, radius: 58,  speed: 3.1, phase: 2.0, color: '#fde047', shade: '#ca8a04', trail: 'rgba(253, 224, 71, 0.48)',  lag: 0.09 },
    { name: '地球', r: 9.5, radius: 92,  speed: 2.2, phase: 3.6, color: '#38bdf8', shade: '#1d4ed8', trail: 'rgba(56, 189, 248, 0.75)',  lag: 0.13, isEarth: true },
    { name: '火星', r: 6.5, radius: 124, speed: 1.55,phase: 5.0, color: '#fb923c', shade: '#9a3412', trail: 'rgba(249, 115, 22, 0.52)',  lag: 0.17 },
    { name: '木星', r: 14,  radius: 170, speed: 0.95,phase: 1.1, color: '#fdba74', shade: '#c2410c', trail: 'rgba(251, 146, 60, 0.46)',  lag: 0.22, stripes: true },
    { name: '土星', r: 11.5,radius: 215, speed: 0.68,phase: 4.4, color: '#fcd34d', shade: '#a16207', trail: 'rgba(252, 211, 77, 0.44)',  lag: 0.27, ring: true }
  ];

  const tNow = state.orbitTime * 1.4;

  function projectHelix(s, rad, angle) {
    const x3 = helixLen * (0.42 - s * 0.94);
    const y3 = Math.cos(angle) * rad;
    const z3 = Math.sin(angle) * rad;
    return project3D(x3, y3, z3);
  }

  // 1. Draw glowing 3D spiral ribbon trails for each planet
  const trailSteps = 110;
  for (const b of helixBodies) {
    ctx.save();
    ctx.strokeStyle = b.trail;
    ctx.lineWidth = b.isEarth ? 2.1 : 1.3;
    ctx.beginPath();
    for (let i = 0; i <= trailSteps; i++) {
      const frac = i / trailSteps;
      const s = b.lag + frac * (0.96 - b.lag);
      const ang = (tNow - frac * 6.5) * b.speed + b.phase;
      const pt = projectHelix(s, b.radius, ang);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  // 2. Depth-sort Sun + all planets by 3D z so front objects always overlap back ones
  const drawItems = [
    { kind: 'sun', pt: sunPt }
  ];
  for (const b of helixBodies) {
    const ang = tNow * b.speed + b.phase;
    drawItems.push({ kind: 'planet', b, pt: projectHelix(b.lag, b.radius, ang), ang });
  }
  drawItems.sort((a, c) => a.pt.z - c.pt.z);

  for (const item of drawItems) {
    if (item.kind === 'sun') {
      const sr = Math.max(18, 32 * item.pt.scale);
      drawSunOrb(ctx, sunX, sunY, sr);
      ctx.fillStyle = 'rgba(254, 243, 199, 0.72)';
      ctx.font = '500 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('拖动可 360° 旋转螺旋视角 · 约 220 km/s', sunX, sunY - sr - 14);
    } else {
      const { b, pt } = item;
      const scaled = { ...b, r: Math.max(3, b.r * pt.scale) };
      drawPlanetBody(ctx, pt.x, pt.y, scaled, sunX, sunY);

      if (b.isEarth) {
        const moonAng = tNow * 3.2;
        const mPt = project3D(
          helixLen * (0.42 - b.lag * 0.94),
          Math.cos(item.ang) * b.radius + Math.cos(moonAng) * 24,
          Math.sin(item.ang) * b.radius + Math.sin(moonAng) * 24
        );
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(mPt.x, mPt.y, Math.max(2.2, 3.4 * mPt.scale), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function renderAll() {
  const dpr = window.devicePixelRatio || 1;
  // 使用布局尺寸（offsetWidth/Height）：与 getBoundingClientRect 在无变换时一致，
  // 且在横屏模式的 CSS 旋转兜底下不会宽高颠倒
  const rect = { width: simCanvas.offsetWidth, height: simCanvas.offsetHeight };
  simCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
  simCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
  simCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const solar = getSolarParams(state.dateStr, state.bjtMinutes);
  updateUI(solar);

  if (state.helixMode) {
    drawHelixView(simCtx, rect.width, rect.height);
  } else if (state.viewMode === 'globe') {
    drawGlobeView(simCtx, rect.width, rect.height, solar);
  } else {
    drawMapView(simCtx, rect.width, rect.height, solar);
  }
  drawComparisonChart();
}

// ============================================================
// EVENTS & ANIMATION LOOP
// ============================================================
function bindEvents() {
  timeSlider.addEventListener('input', e => {
    state.bjtMinutes = Number(e.target.value);
    renderAll();
  });

  dateInput.addEventListener('change', e => {
    if (!e.target.value) return;
    state.dateStr = e.target.value;
    document.querySelectorAll('.pill').forEach(p => p.classList.toggle('active', p.dataset.date === state.dateStr));
    recomputeCitySunCache();
    renderAll();
  });

  document.querySelectorAll('.pill').forEach(btn => {
    btn.addEventListener('click', () => {
      state.dateStr = btn.dataset.date;
      dateInput.value = state.dateStr;
      document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      recomputeCitySunCache();
      renderAll();
    });
  });

  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.helixMode = false;
      helixToggleBtn.classList.remove('active');
      state.viewMode = btn.dataset.view;
      document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      canvasHintEl.textContent = state.viewMode === 'globe'
        ? '拖动旋转 · 滚轮缩放（放大可看全部中国省会与世界名城）'
        : '2D 全球晨昏线展开图 · 直观查看东西经度日落差';
      zoomControlsEl.style.display = state.viewMode === 'globe' ? 'inline-flex' : 'none';
      renderAll();
    });
  });

  playPauseBtn.addEventListener('click', () => {
    state.isPlaying = !state.isPlaying;
    playIcon.textContent = state.isPlaying ? '⏸' : '▶';
    playText.textContent = state.isPlaying ? '暂停' : '播放';
  });

  document.querySelectorAll('.speed-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.speed = Number(btn.dataset.speed);
      document.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  document.querySelectorAll('.jump-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.jump;
      const cityId = target.split('-')[0];
      const info = citySunCache[cityId];
      if (info && info.sunset != null) {
        state.bjtMinutes = info.sunset;
        state.selectedCityId = cityId;
        document.querySelectorAll('.city-card').forEach(el => {
          el.classList.toggle('selected', el.dataset.cityId === cityId);
        });
        renderAll();
      }
    });
  });

  // Earth map theme switcher (政区质感 / 赛博紫粉 / 深空卫星)
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.mapTheme = btn.dataset.theme;
      document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderAll();
    });
  });

  // Reference frame toggle (太阳不动地球动 <-> 地球不动太阳动, also applies to Helix 3D)
  frameToggleBtn.addEventListener('click', () => {
    state.refFrame = state.refFrame === 'sun-fixed' ? 'earth-fixed' : 'sun-fixed';
    const isEarthFixed = state.refFrame === 'earth-fixed';
    frameToggleBtn.classList.toggle('earth-fixed', isEarthFixed);
    frameToggleBtn.textContent = isEarthFixed ? '🌍 地球不动 · 太阳动' : '☀ 太阳不动 · 地球动';
    renderAll();
  });

  // Helical 3D solar system vortex toggle (默认关闭，点开开启)
  helixToggleBtn.addEventListener('click', () => {
    state.helixMode = !state.helixMode;
    helixToggleBtn.classList.toggle('active', state.helixMode);
    canvasHintEl.textContent = state.helixMode
      ? '太阳系 3D 螺旋前进 · 拖动360°旋转 · 缩小可进入银河系全景尺度'
      : '拖动旋转 · 滚轮缩放（放大可看全部中国省会与世界名城）';
    zoomControlsEl.style.display = !state.helixMode && state.viewMode !== 'globe' ? 'none' : 'inline-flex';
    zoomLabelEl.textContent = `${(state.helixMode ? state.helixZoom : state.camZoom).toFixed(1)}×`;
    renderAll();
  });

  // Sidebar city category tabs
  document.querySelectorAll('.city-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      state.activeTab = tab.dataset.tab;
      document.querySelectorAll('.city-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      initCityCards();
      renderAll();
    });
  });

  // Zoom controls (works for both 3D Globe and 3D Helix Galactic scale)
  const setZoom = z => {
    if (state.helixMode) {
      state.helixZoom = Math.max(5e-9, Math.min(6, z));
    } else {
      state.camZoom = Math.max(0.7, Math.min(3.8, z));
      zoomLabelEl.textContent = `${state.camZoom.toFixed(1)}×`;
    }
    renderAll();
  };

  document.getElementById('zoomInBtn').addEventListener('click', () =>
    setZoom((state.helixMode ? state.helixZoom : state.camZoom) * 1.25));
  document.getElementById('zoomOutBtn').addEventListener('click', () =>
    setZoom((state.helixMode ? state.helixZoom : state.camZoom) / 1.25));
  document.getElementById('zoomResetBtn').addEventListener('click', () => {
    if (state.helixMode) {
      state.helixYaw = -0.75;
      state.helixPitch = 0.32;
      setZoom(1.0);
    } else {
      state.camLon = 105;
      state.camLat = 24;
      setZoom(1.0);
    }
  });

  simCanvas.addEventListener('wheel', e => {
    if (!state.helixMode && state.viewMode !== 'globe') return;
    e.preventDefault();
    const step = state.helixMode ? 1.3 : 1.14;
    const factor = e.deltaY < 0 ? step : 1 / step;
    if (state.helixMode) {
      setZoom(state.helixZoom * factor);
    } else {
      setZoom(state.camZoom * factor);
    }
  }, { passive: false });

  // Unified mouse + multi-touch pointer handler (drag to rotate 3D globe & 3D helix + 2-finger pinch zoom)
  const activePointers = new Map();
  let pinchStartDist = 0;
  let pinchStartZoom = 1;
  let dragStartYaw = 0;
  let dragStartPitch = 0;

  function getPinchDist() {
    const pts = Array.from(activePointers.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }

  simCanvas.addEventListener('pointerdown', e => {
    if (!state.helixMode && state.viewMode !== 'globe') return;
    simCanvas.setPointerCapture(e.pointerId);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1) {
      state.isDragging = true;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.dragStartLon = state.camLon;
      state.dragStartLat = state.camLat;
      dragStartYaw = state.helixYaw;
      dragStartPitch = state.helixPitch;
    } else if (activePointers.size === 2) {
      state.isDragging = false;
      pinchStartDist = getPinchDist();
      pinchStartZoom = state.helixMode ? state.helixZoom : state.camZoom;
    }
  });

  simCanvas.addEventListener('pointermove', e => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 2 && pinchStartDist > 0) {
      const dist = getPinchDist();
      const ratio = dist / pinchStartDist;
      if (state.helixMode) {
        setZoom(pinchStartZoom * ratio);
      } else {
        setZoom(pinchStartZoom * ratio);
      }
      return;
    }

    if (!state.isDragging || activePointers.size !== 1) return;
    const dx = e.clientX - state.dragStartX;
    const dy = e.clientY - state.dragStartY;

    if (state.helixMode) {
      state.helixYaw = dragStartYaw + dx * 0.007;
      state.helixPitch = Math.max(-1.45, Math.min(1.45, dragStartPitch + dy * 0.007));
      renderAll();
    } else {
      const sens = 0.35 / state.camZoom;
      state.camLon = ((state.dragStartLon - dx * sens + 540) % 360) - 180;
      state.camLat = Math.max(-75, Math.min(75, state.dragStartLat + dy * sens));
      renderAll();
    }
  });

  const endPointer = e => {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) pinchStartDist = 0;
    if (activePointers.size === 0) {
      state.isDragging = false;
    } else if (activePointers.size === 1) {
      const [pt] = Array.from(activePointers.values());
      state.isDragging = true;
      state.dragStartX = pt.x;
      state.dragStartY = pt.y;
      state.dragStartLon = state.camLon;
      state.dragStartLat = state.camLat;
      dragStartYaw = state.helixYaw;
      dragStartPitch = state.helixPitch;
    }
  };
  simCanvas.addEventListener('pointerup', endPointer);
  simCanvas.addEventListener('pointercancel', endPointer);

  // Click/drag on comparison chart to scrub time
  const scrubComparison = e => {
    const rect = compCanvas.getBoundingClientRect();
    const leftPad = 82;
    const rightPad = 18;
    const chartW = rect.width - leftPad - rightPad;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left - leftPad) / chartW));
    state.bjtMinutes = ratio * 1439;
    renderAll();
  };
  let compDragging = false;
  compCanvas.addEventListener('pointerdown', e => { compDragging = true; scrubComparison(e); });
  compCanvas.addEventListener('pointermove', e => { if (compDragging) scrubComparison(e); });
  window.addEventListener('pointerup', () => { compDragging = false; });

  window.addEventListener('resize', renderAll);
}

let lastTs = 0;
function loop(ts) {
  if (!lastTs) lastTs = ts;
  const dt = (ts - lastTs) / 1000;
  lastTs = ts;

  if (state.isPlaying && !state.isDragging) {
    // 1x = 24 simulated minutes per second (full day in 60s)
    state.bjtMinutes = (state.bjtMinutes + dt * 24 * state.speed) % 1440;
    state.orbitTime += dt * 0.45 * state.speed;
    renderAll();
  }
  requestAnimationFrame(loop);
}

// Init
initHourTicks();
initCityCards();
recomputeCitySunCache();
loadHighResCountries();
bindEvents();
renderAll();
requestAnimationFrame(loop);
