// Main application: Earth-Sun 3D Globe, 2D Terminator Map, 24h Comparison Chart & UI

const state = {
  dateStr: '2026-12-13',
  bjtMinutes: 1050, // 17:30 BJT default so sunset across Beijing/Singapore/Urumqi is immediately vivid
  isPlaying: true,
  speed: 1, // 1x = 12 simulated minutes per real second
  viewMode: 'globe', // 'globe' | 'map'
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

function getTabCities() {
  if (state.activeTab === 'featured') return CITIES.filter(c => c.featured);
  if (state.activeTab === 'china') return CITIES.filter(c => c.group === 'china');
  return CITIES.filter(c => c.group === 'world');
}

let citySunCache = {};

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

function drawGlobeView(ctx, w, h, solar) {
  ctx.clearRect(0, 0, w, h);

  // Deep space background
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
  bg.addColorStop(0, '#0d1933');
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

  // Sun vector in world space -> camera space
  const sunWorld = latLonToVec3(solar.subsolarLat, solar.subsolarLon);
  const sunCam = rotateToCamera(sunWorld, state.camLon, state.camLat);

  // Globe center & radius (scaled by camZoom)
  const cx = w * 0.5;
  const cy = h * 0.5;
  const baseR = Math.min(w, h) * 0.37;
  const R = baseR * state.camZoom;

  // Draw Sun indicator orb in space (projected direction from Earth)
  const sunDirLen = Math.hypot(sunCam.x, sunCam.y) || 1;
  const sunDist = Math.min(R * 1.48, Math.min(w, h) * 0.44);
  const sunX = cx + (sunCam.x / sunDirLen) * Math.min(sunDist, w * 0.44);
  const sunY = cy - (sunCam.y / sunDirLen) * Math.min(sunDist, h * 0.42);

  // Sunlight rays from Sun toward Earth
  ctx.save();
  const rayGrad = ctx.createLinearGradient(sunX, sunY, cx, cy);
  rayGrad.addColorStop(0, 'rgba(251, 191, 36, 0.28)');
  rayGrad.addColorStop(0.65, 'rgba(251, 191, 36, 0.06)');
  rayGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.strokeStyle = rayGrad;
  ctx.lineWidth = 1.5;
  const perpX = -(cy - sunY) / (Math.hypot(cx - sunX, cy - sunY) || 1);
  const perpY = (cx - sunX) / (Math.hypot(cx - sunX, cy - sunY) || 1);
  for (let i = -3; i <= 3; i++) {
    const off = i * (R * 0.24);
    ctx.beginPath();
    ctx.moveTo(sunX + perpX * off * 0.35, sunY + perpY * off * 0.35);
    ctx.lineTo(cx + perpX * off, cy + perpY * off);
    ctx.stroke();
  }
  ctx.restore();

  // Draw the Sun orb (behind or in front feel via opacity/size)
  const sunRadius = sunCam.z > 0 ? 22 : 16;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, sunRadius * 3.4);
  sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  sunGlow.addColorStop(0.25, 'rgba(251, 191, 36, 0.65)');
  sunGlow.addColorStop(0.6, 'rgba(249, 115, 22, 0.18)');
  sunGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunRadius * 3.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunRadius * 0.62, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(254, 243, 199, 0.9)';
  ctx.font = '600 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('太阳方向', sunX, sunY + sunRadius + 14);

  // Atmosphere outer halo
  const atmo = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.12);
  atmo.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  atmo.addColorStop(0.6, 'rgba(56, 189, 248, 0.08)');
  atmo.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = atmo;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 1.12, 0, Math.PI * 2);
  ctx.fill();

  // Clip to Earth sphere
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();

  // Base ocean fill (day ocean)
  const oceanGrad = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.2, R * 0.1, cx, cy, R);
  oceanGrad.addColorStop(0, '#124e89');
  oceanGrad.addColorStop(1, '#082548');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

  // Graticule (lat/lon grid)
  ctx.strokeStyle = 'rgba(148, 197, 255, 0.14)';
  ctx.lineWidth = 0.8;
  for (let lat = -60; lat <= 60; lat += 30) {
    ctx.beginPath();
    let started = false;
    for (let lon = -180; lon <= 180; lon += 6) {
      const p = rotateToCamera(latLonToVec3(lat, lon), state.camLon, state.camLat);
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
      const p = rotateToCamera(latLonToVec3(lat, lon), state.camLon, state.camLat);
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

  // Continents with rich natural regional colors
  WORLD_POLYGONS.forEach((poly, idx) => {
    const style = CONTINENT_STYLES[idx] || CONTINENT_STYLES[0];
    ctx.beginPath();
    let hasVisible = false;
    let started = false;
    for (let i = 0; i < poly.length; i++) {
      const [lon, lat] = poly[i];
      const p = rotateToCamera(latLonToVec3(lat, lon), state.camLon, state.camLat);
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

  // Per-pixel / coarse-grid real-time Day/Night Terminator & Twilight Shading overlay
  // Clip iteration bounds to canvas viewport so zooming in stays fast & 60fps
  const step = state.camZoom > 1.8 ? 6 : 4;
  const x0 = Math.max(0, Math.floor(cx - R));
  const y0 = Math.max(0, Math.floor(cy - R));
  const x1 = Math.min(w, Math.ceil(cx + R));
  const y1 = Math.min(h, Math.ceil(cy + R));

  for (let py = y0; py <= y1; py += step) {
    const ny = -(py - cy) / R;
    const ny2 = ny * ny;
    for (let px = x0; px <= x1; px += step) {
      const nx = (px - cx) / R;
      const r2 = nx * nx + ny2;
      if (r2 > 1.02) continue;
      const nz = Math.sqrt(Math.max(0, 1 - r2));
      // Dot product with sun vector in camera space = sin(solar elevation)
      const dot = nx * sunCam.x + ny * sunCam.y + nz * sunCam.z;

      if (dot < -0.18) {
        // Deep night
        ctx.fillStyle = 'rgba(3, 8, 22, 0.78)';
        ctx.fillRect(px, py, step, step);
      } else if (dot < 0.08) {
        // Twilight / Sunset-Sunrise golden band
        const t = (dot + 0.18) / 0.26; // 0 at night edge, 1 at day edge
        const darkAlpha = (1 - t) * 0.74;
        ctx.fillStyle = `rgba(3, 8, 22, ${darkAlpha.toFixed(2)})`;
        ctx.fillRect(px, py, step, step);

        // Warm sunset glow (magenta-orange-gold) peaking around dot = -0.02
        const glow = Math.exp(-Math.pow((dot + 0.02) / 0.075, 2));
        if (glow > 0.06) {
          const rCol = dot < -0.04 ? 236 : 249;
          const gCol = dot < -0.04 ? 72 : 115;
          const bCol = dot < -0.04 ? 153 : 22;
          ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${(glow * 0.48).toFixed(2)})`;
          ctx.fillRect(px, py, step, step);
        }
      } else if (dot > 0.75) {
        // Subtle warm solar highlight near subsolar point
        const hi = (dot - 0.75) / 0.25;
        ctx.fillStyle = `rgba(254, 240, 138, ${(hi * 0.16).toFixed(2)})`;
        ctx.fillRect(px, py, step, step);
      }
    }
  }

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
    const p = rotateToCamera(latLonToVec3(city.lat, city.lon), state.camLon, state.camLat);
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
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();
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

  // Ocean base
  ctx.fillStyle = '#0d3b66';
  ctx.fillRect(padX, padY, mapW, mapH);

  // Grid
  ctx.strokeStyle = 'rgba(148, 197, 255, 0.14)';
  ctx.lineWidth = 0.8;
  for (let lat = -60; lat <= 60; lat += 30) {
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

  // Continents on 2D map with rich regional colors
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

  // Day/Night Terminator shading
  const stepX = 5;
  const stepY = 5;
  for (let py = padY; py < padY + mapH; py += stepY) {
    const lat = 90 - ((py - padY) / mapH) * 180;
    for (let px = padX; px < padX + mapW; px += stepX) {
      const lon = ((px - padX) / mapW) * 360 - 180;
      const elev = getSolarElevation(lat, lon, solar);
      if (elev < -10) {
        ctx.fillStyle = 'rgba(3, 8, 22, 0.74)';
        ctx.fillRect(px, py, stepX, stepY);
      } else if (elev < 4) {
        const t = (elev + 10) / 14;
        ctx.fillStyle = `rgba(3, 8, 22, ${((1 - t) * 0.7).toFixed(2)})`;
        ctx.fillRect(px, py, stepX, stepY);
        const glow = Math.exp(-Math.pow((elev + 1.5) / 3.5, 2));
        if (glow > 0.1) {
          ctx.fillStyle = `rgba(249, 115, 22, ${(glow * 0.42).toFixed(2)})`;
          ctx.fillRect(px, py, stepX, stepY);
        }
      }
    }
  }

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
  const rect = compCanvas.getBoundingClientRect();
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

function renderAll() {
  const dpr = window.devicePixelRatio || 1;
  const rect = simCanvas.getBoundingClientRect();
  simCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
  simCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
  simCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const solar = getSolarParams(state.dateStr, state.bjtMinutes);
  updateUI(solar);

  if (state.viewMode === 'globe') {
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

  // Zoom controls
  const setZoom = z => {
    state.camZoom = Math.max(0.7, Math.min(3.8, z));
    zoomLabelEl.textContent = `${state.camZoom.toFixed(1)}×`;
    renderAll();
  };

  document.getElementById('zoomInBtn').addEventListener('click', () => setZoom(state.camZoom * 1.25));
  document.getElementById('zoomOutBtn').addEventListener('click', () => setZoom(state.camZoom / 1.25));
  document.getElementById('zoomResetBtn').addEventListener('click', () => {
    state.camLon = 105;
    state.camLat = 24;
    setZoom(1.0);
  });

  simCanvas.addEventListener('wheel', e => {
    if (state.viewMode !== 'globe') return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
    setZoom(state.camZoom * factor);
  }, { passive: false });

  // Drag to rotate 3D globe
  simCanvas.addEventListener('pointerdown', e => {
    if (state.viewMode !== 'globe') return;
    state.isDragging = true;
    state.dragStartX = e.clientX;
    state.dragStartY = e.clientY;
    state.dragStartLon = state.camLon;
    state.dragStartLat = state.camLat;
    simCanvas.setPointerCapture(e.pointerId);
  });

  simCanvas.addEventListener('pointermove', e => {
    if (!state.isDragging) return;
    const dx = e.clientX - state.dragStartX;
    const dy = e.clientY - state.dragStartY;
    const sens = 0.35 / state.camZoom;
    state.camLon = ((state.dragStartLon - dx * sens + 540) % 360) - 180;
    state.camLat = Math.max(-75, Math.min(75, state.dragStartLat + dy * sens));
    renderAll();
  });

  simCanvas.addEventListener('pointerup', () => { state.isDragging = false; });
  simCanvas.addEventListener('pointercancel', () => { state.isDragging = false; });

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
    renderAll();
  }
  requestAnimationFrame(loop);
}

// Init
initHourTicks();
initCityCards();
recomputeCitySunCache();
bindEvents();
renderAll();
requestAnimationFrame(loop);
