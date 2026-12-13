// ============================================================
// 宇宙多尺度缩放（螺旋3D模式）
// 太阳系螺旋 → 外太阳系 → 恒星际邻域 → 银河系 → 本星系群 → 拉尼亚凯亚超星系团 → 可观测宇宙
// 用对数尺度 L = -log10(helixZoom) 平滑交叉淡入淡出，地球光点始终标注
// ============================================================
(function () {
  const TAU = Math.PI * 2;
  const MIN_ZOOM = 5e-9;
  const MAX_ZOOM = 6;

  state.helixYaw = -0.75;
  state.helixPitch = 0.32;

  const rand = Math.random;
  const gauss = () => {
    let u = 0, v = 0;
    while (u === 0) u = rand();
    while (v === 0) v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
  };
  const smooth = (a, b, x) => {
    if (a === b) return x >= b ? 1 : 0;
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  // ---------------- 尺度层级定义 ----------------
  const LEVELS = [
    { name: '地球',             L: -0.75, extent: '直径 12742 km · 我们的家园' },
    { name: '太阳系螺旋',       L: 0.0,  extent: '太阳带领行星以约 220 km/s 螺旋前进' },
    { name: '太阳系',           L: 1.0,  extent: '约 100 AU · 八大行星与柯伊伯带' },
    { name: '恒星际邻域',       L: 2.3,  extent: '约 30 光年 · 比邻星、天狼星' },
    { name: '拉德克利夫波',     L: 3.2,  extent: '约 9000 光年 · 波浪状恒星形成带' },
    { name: '猎户座臂',         L: 3.7,  extent: '约 1 万光年 · 太阳所在的本地臂' },
    { name: '银河系',           L: 4.2,  extent: '直径约 10 万光年 · 棒旋星系' },
    { name: '本地组',           L: 5.3,  extent: '约 1000 万光年 · 仙女座星系 M31' },
    { name: '处女座超星系团',   L: 6.2,  extent: '约 1.1 亿光年 · 室女座星系团' },
    { name: '拉尼亚凯亚',       L: 6.95, extent: '约 5.2 亿光年 · 巨引源' },
    { name: '我们的宇宙',       L: 8.0,  extent: '直径约 930 亿光年 · 宇宙网' }
  ];

  // 拉德克利夫波（单位 = 5000 光年，太阳在原点）
  const RADCLIFFE = [];
  for (let i = 0; i < 900; i++) {
    const u = rand() * 2 - 1;
    RADCLIFFE.push({
      x: u * 0.95 + gauss() * 0.03,
      y: 0.16 * Math.sin(u * Math.PI * 1.6) + gauss() * 0.025,
      z: 0.18 + u * 0.32 + gauss() * 0.04,
      c: rand() < 0.6 ? '#ff7aa8' : '#ffb38a'
    });
  }
  const RAD_CLOUDS = [
    { name: '猎户座云', u: -0.75 }, { name: '金牛座云', u: -0.35 }, { name: '英仙座云', u: -0.05 },
    { name: '仙王座云', u: 0.4 }, { name: '天鹅座X', u: 0.85 }
  ];

  // 处女座超星系团（单位 = 1 亿光年）
  const VIRGO_GROUPS = [
    { name: 'M81 星系群', x: 0.1, y: 0.06, z: -0.04, d: '1200万光年' },
    { name: '半人马A/M83 群', x: 0.1, y: -0.08, z: 0.07, d: '1200万光年' },
    { name: '玉夫座群', x: -0.08, y: -0.05, z: -0.04, d: '1100万光年' },
    { name: 'M101 星系群', x: 0.2, y: 0.14, z: -0.08, d: '2400万光年' },
    { name: '狮子座I群', x: 0.26, y: 0.08, z: 0.18, d: '3600万光年' },
    { name: 'M96 星系群', x: 0.3, y: -0.04, z: 0.14, d: '3800万光年' },
    { name: '大熊座星系群', x: 0.45, y: 0.32, z: -0.1, d: '5500万光年' },
    { name: '室女座星系团', x: 0.42, y: -0.12, z: 0.3, d: '5400万光年', big: true },
    { name: '天炉座星系团', x: -0.5, y: -0.3, z: 0.25, d: '6200万光年' }
  ];
  const VIRGO_PTS = [];
  VIRGO_GROUPS.forEach(gp => {
    const n = gp.big ? 260 : 40, sp = gp.big ? 0.05 : 0.018;
    for (let i = 0; i < n; i++) VIRGO_PTS.push({ x: gp.x + gauss() * sp, y: gp.y + gauss() * sp, z: gp.z + gauss() * sp });
  });

  // ---------------- 预生成数据 ----------------
  const PLANETS9 = [
    { name: '水星',   kind: 'mercury', a: 0.085, size: 0.008, trail: 'rgba(203,213,225,' },
    { name: '金星',   kind: 'venus',   a: 0.12,  size: 0.015, trail: 'rgba(253,224,71,' },
    { name: '地球',   kind: 'earth',   a: 0.16,  size: 0.016, trail: 'rgba(56,189,248,', isEarth: true },
    { name: '火星',   kind: 'mars',    a: 0.21,  size: 0.011, trail: 'rgba(249,115,22,' },
    { name: '木星',   kind: 'jupiter', a: 0.34,  size: 0.036, trail: 'rgba(251,191,140,' },
    { name: '土星',   kind: 'saturn',  a: 0.48,  size: 0.030, trail: 'rgba(252,211,77,', ring: true },
    { name: '天王星', kind: 'uranus',  a: 0.66,  size: 0.022, trail: 'rgba(103,232,249,' },
    { name: '海王星', kind: 'neptune', a: 0.84,  size: 0.021, trail: 'rgba(96,165,250,' },
    { name: '冥王星', kind: 'pluto',   a: 1.0,   size: 0.006, trail: 'rgba(214,190,160,' }
  ].map((p, i) => ({ ...p, speed: 0.08 / Math.pow(p.a, 1.5), phase: i * 1.7 + 0.4 }));

  const ASTEROIDS = Array.from({ length: 220 }, () => ({ a: 0.255 + rand() * 0.04, ang: rand() * TAU, x: gauss() * 0.004 }));
  const KUIPER = Array.from({ length: 320 }, () => ({ a: 0.9 + rand() * 0.28, ang: rand() * TAU, x: gauss() * 0.03 }));

  const SUN_SPOTS = Array.from({ length: 46 }, () => {
    const r = Math.sqrt(rand()) * 0.85, a = rand() * TAU;
    return { u: Math.cos(a) * r, v: Math.sin(a) * r, s: 0.03 + rand() * 0.07, dark: rand() < 0.12 };
  });

  // 恒星际邻域（单位 = 30 光年）
  const NEAR_STARS = [
    { name: '比邻星 / 半人马α', d: 4.24,  dir: [0.35, -0.6, 0.72], color: '#fde68a', mag: 2.2 },
    { name: '巴纳德星',         d: 5.96,  dir: [-0.1, 0.25, 0.96], color: '#fca5a5', mag: 1.2 },
    { name: '天狼星',           d: 8.6,   dir: [-0.5, -0.3, -0.8], color: '#e0f2fe', mag: 3.2 },
    { name: '天苑四',           d: 10.5,  dir: [-0.8, -0.2, 0.55], color: '#fed7aa', mag: 1.6 },
    { name: '南河三',           d: 11.4,  dir: [-0.6, 0.15, -0.78], color: '#fef9c3', mag: 2.4 },
    { name: '鲸鱼座τ',          d: 11.9,  dir: [-0.9, -0.35, 0.2], color: '#fef3c7', mag: 1.5 },
    { name: '牛郎星',           d: 16.7,  dir: [0.65, 0.35, 0.67], color: '#f8fafc', mag: 2.6 },
    { name: '织女星',           d: 25,    dir: [0.4, 0.85, 0.35], color: '#dbeafe', mag: 3.0 },
    { name: '北落师门',         d: 25.1,  dir: [0.2, -0.75, -0.62], color: '#e0f2fe', mag: 2.4 },
    { name: '北河三',           d: 33.8,  dir: [-0.5, 0.6, -0.6], color: '#fdba74', mag: 2.6 },
    { name: '大角星',           d: 36.7,  dir: [0.85, 0.3, -0.42], color: '#fb923c', mag: 3.0 }
  ].map(s => {
    const n = Math.hypot(...s.dir), k = s.d / 30 / n;
    return { ...s, x: s.dir[0] * k, y: s.dir[1] * k, z: s.dir[2] * k };
  });
  const FIELD_STARS = Array.from({ length: 420 }, () => {
    const r = Math.cbrt(rand()) * 1.5, th = rand() * TAU, ph = Math.acos(2 * rand() - 1);
    const c = ['#ffffff', '#dbeafe', '#fde68a', '#fecaca', '#bfdbfe'][Math.floor(rand() * 5)];
    return { x: r * Math.sin(ph) * Math.cos(th), y: r * Math.cos(ph), z: r * Math.sin(ph) * Math.sin(th), s: 0.5 + rand() * 1.3, c };
  });
  const OORT = Array.from({ length: 260 }, () => {
    const th = rand() * TAU, ph = Math.acos(2 * rand() - 1), r = 0.045 + rand() * 0.012;
    return { x: r * Math.sin(ph) * Math.cos(th), y: r * Math.cos(ph), z: r * Math.sin(ph) * Math.sin(th) };
  });

  // 银河系（单位 = 5 万光年，银心位于 (-0.52,0,0)，太阳在原点）
  const GAL_CX = -0.52;
  const GALAXY = [];
  for (let i = 0; i < 3200; i++) {
    const arm = i % 4;
    const t = Math.pow(rand(), 0.85);
    const r = 0.07 + t * 0.93;
    let th = arm * (Math.PI / 2) + Math.log(r / 0.07) / Math.tan(0.24) + gauss() * 0.16;
    const rr = r * (1 + gauss() * 0.045);
    const pinkHII = rand() < 0.05;
    GALAXY.push({
      x: Math.cos(th) * rr, z: Math.sin(th) * rr, y: gauss() * 0.012 * (1 - t * 0.4),
      c: pinkHII ? '#ff8fc7' : t < 0.22 ? '#ffe7b0' : ['#dbe7ff', '#b9d2ff', '#ffffff', '#cfe0ff'][i % 4],
      s: 0.6 + rand() * 1.4, a: 0.35 + rand() * 0.5
    });
  }
  for (let i = 0; i < 1100; i++) {
    const bx = gauss() * 0.11, bz = gauss() * 0.045, ba = 0.45;
    GALAXY.push({
      x: bx * Math.cos(ba) - bz * Math.sin(ba), z: bx * Math.sin(ba) + bz * Math.cos(ba), y: gauss() * 0.035,
      c: rand() < 0.5 ? '#ffe2a8' : '#fff3d6', s: 0.7 + rand() * 1.4, a: 0.5 + rand() * 0.4
    });
  }
  // 猎户座臂（本地臂）：穿过太阳的旋臂支流
  for (let i = 0; i < 420; i++) {
    const tt = rand() * 2 - 1;
    GALAXY.push({ x: 0.52 + tt * 0.12 + gauss() * 0.018, z: tt * 0.34 + gauss() * 0.018, y: gauss() * 0.008, c: rand() < 0.08 ? '#ff8fc7' : '#c8dcff', s: 0.6 + rand() * 1.3, a: 0.4 + rand() * 0.5 });
  }
  const ARM_LABELS = [
    { name: '英仙臂', arm: 0, r: 0.8 }, { name: '人马臂', arm: 1, r: 0.62 },
    { name: '盾牌-半人马臂', arm: 2, r: 0.7 }, { name: '矩尺臂', arm: 3, r: 0.55 }
  ];

  // 本星系群（单位 = 500 万光年，银河系在原点）
  const LOCAL_GALAXIES = [
    { name: '银河系', x: 0, y: 0, z: 0, R: 0.022, tilt: 0.3, color: '255,226,170', major: true, home: true },
    { name: '仙女座星系 M31', x: 0.44, y: 0.16, z: -0.22, R: 0.048, tilt: -0.7, color: '255,214,170', major: true },
    { name: '三角座星系 M33', x: 0.5, y: 0.04, z: -0.08, R: 0.014, tilt: 0.5, color: '200,220,255', major: true },
    { name: '大麦哲伦云', x: 0.03, y: -0.03, z: 0.02, R: 0.005, tilt: 0, color: '210,225,255' },
    { name: '小麦哲伦云', x: 0.038, y: -0.04, z: 0.01, R: 0.0035, tilt: 0, color: '210,225,255' },
    { name: 'NGC 6822', x: 0.06, y: -0.16, z: 0.08, R: 0.004, tilt: 0.2, color: '190,210,255' },
    { name: 'IC 10', x: 0.4, y: 0.24, z: -0.05, R: 0.004, tilt: 0.1, color: '190,210,255' },
    { name: 'NGC 3109', x: -0.52, y: 0.12, z: 0.3, R: 0.006, tilt: 1.0, color: '190,210,255' },
    { name: '六分仪座A', x: -0.56, y: 0.2, z: 0.25, R: 0.003, tilt: 0, color: '190,210,255' },
    { name: '狮子座A', x: -0.3, y: 0.34, z: -0.35, R: 0.003, tilt: 0, color: '190,210,255' },
    { name: 'WLM', x: 0.15, y: -0.38, z: 0.28, R: 0.003, tilt: 0, color: '190,210,255' }
  ];
  const DWARFS = Array.from({ length: 70 }, (_, i) => {
    const host = i % 2 === 0 ? LOCAL_GALAXIES[0] : LOCAL_GALAXIES[1];
    return { x: host.x + gauss() * 0.08, y: host.y + gauss() * 0.07, z: host.z + gauss() * 0.08 };
  });

  // 拉尼亚凯亚（单位 = 2.5 亿光年，本星系群在原点）
  const CLUSTERS = [
    { name: '本星系群', x: 0, y: 0, z: 0, n: 40, sp: 0.012, home: true },
    { name: '室女座星系团', x: 0.22, y: 0.1, z: 0.05, n: 360, sp: 0.05 },
    { name: '大熊座星系团', x: 0.26, y: 0.32, z: -0.1, n: 130, sp: 0.04 },
    { name: '半人马座星系团', x: 0.58, y: -0.05, z: 0.22, n: 380, sp: 0.07 },
    { name: '长蛇座星系团', x: 0.5, y: 0.18, z: 0.38, n: 260, sp: 0.06 },
    { name: '矩尺座星系团 (巨引源)', x: 0.66, y: -0.22, z: 0.02, n: 320, sp: 0.06 },
    { name: '天炉座星系团', x: -0.22, y: -0.26, z: 0.12, n: 160, sp: 0.04 },
    { name: '波江座星系团', x: -0.32, y: -0.34, z: 0.28, n: 130, sp: 0.04 },
    { name: '孔雀-印第安超星系团', x: -0.42, y: 0.3, z: -0.32, n: 240, sp: 0.07 },
    { name: '剑鱼座星系群', x: -0.1, y: -0.45, z: -0.1, n: 120, sp: 0.04 }
  ];
  const CLUSTER_PTS = [];
  CLUSTERS.forEach(c => {
    for (let i = 0; i < c.n; i++) {
      CLUSTER_PTS.push({ x: c.x + gauss() * c.sp, y: c.y + gauss() * c.sp, z: c.z + gauss() * c.sp, c: rand() < 0.3 ? '#ffe7c2' : '#dbe7ff' });
    }
  });
  for (let i = 0; i < CLUSTERS.length; i++) {
    for (let j = i + 1; j < CLUSTERS.length; j++) {
      const A = CLUSTERS[i], B = CLUSTERS[j];
      if (Math.hypot(A.x - B.x, A.y - B.y, A.z - B.z) > 0.5) continue;
      for (let k = 0; k < 70; k++) {
        const t = rand();
        CLUSTER_PTS.push({ x: A.x + (B.x - A.x) * t + gauss() * 0.02, y: A.y + (B.y - A.y) * t + gauss() * 0.02, z: A.z + (B.z - A.z) * t + gauss() * 0.02, c: '#c7d7ff' });
      }
    }
  }

  // 可观测宇宙（单位 = 465 亿光年半径）宇宙网
  const WEB = [];
  {
    const nodes = Array.from({ length: 150 }, () => {
      const r = Math.cbrt(rand()) * 0.97, th = rand() * TAU, ph = Math.acos(2 * rand() - 1);
      return { x: r * Math.sin(ph) * Math.cos(th), y: r * Math.cos(ph), z: r * Math.sin(ph) * Math.sin(th) };
    });
    nodes.forEach((n, i) => {
      for (let k = 0; k < 16; k++) WEB.push({ x: n.x + gauss() * 0.025, y: n.y + gauss() * 0.025, z: n.z + gauss() * 0.025, b: 1 });
      const near = nodes.map((m, j) => ({ j, d: Math.hypot(m.x - n.x, m.y - n.y, m.z - n.z) }))
        .filter(o => o.j !== i).sort((a, b) => a.d - b.d).slice(0, 2);
      near.forEach(o => {
        const m = nodes[o.j];
        for (let k = 0; k < 20; k++) {
          const t = rand();
          WEB.push({ x: n.x + (m.x - n.x) * t + gauss() * 0.012, y: n.y + (m.y - n.y) * t + gauss() * 0.012, z: n.z + (m.z - n.z) * t + gauss() * 0.012, b: 0 });
        }
      });
    });
    for (let k = 0; k < 700; k++) {
      const r = Math.cbrt(rand()), th = rand() * TAU, ph = Math.acos(2 * rand() - 1);
      WEB.push({ x: r * Math.sin(ph) * Math.cos(th), y: r * Math.cos(ph), z: r * Math.sin(ph) * Math.sin(th), b: -1 });
    }
  }

  // ---------------- 精美星球渲染 ----------------
  const PAL = {
    mercury: { base: ['#e5e1dc', '#9b958e', '#4b4744'] },
    venus:   { base: ['#fff3c9', '#e8c37a', '#9a6b2c'], atmo: 'rgba(253,230,138,0.55)' },
    earth:   { base: ['#7cc4ff', '#1e6fd0', '#0b2f6b'], atmo: 'rgba(125,211,252,0.75)' },
    mars:    { base: ['#ffb38a', '#d0562a', '#6b1f0c'], atmo: 'rgba(253,164,120,0.35)' },
    jupiter: { base: ['#fbe8cf', '#d6a571', '#7a4a26'], bands: ['#c58b55', '#f3dcbc', '#a86a3c', '#ead2ae', '#b97c4a'] },
    saturn:  { base: ['#fff1cc', '#e3c78b', '#8a6a35'], bands: ['#d9b878', '#f6e5bd', '#c9a463', '#efdcae'] },
    uranus:  { base: ['#e0fbff', '#7fdbe6', '#2b7f8f'], atmo: 'rgba(165,243,252,0.55)' },
    neptune: { base: ['#a9c8ff', '#3b6fe0', '#14286e'], atmo: 'rgba(147,197,253,0.6)' },
    pluto:   { base: ['#f2e3cf', '#b9987a', '#5c4636'] }
  };
  const EARTH_LAND = [
    { u: -0.9, v: -0.35, rx: 0.32, ry: 0.28 }, { u: -0.55, v: 0.25, rx: 0.18, ry: 0.4 },
    { u: 0.05, v: -0.3, rx: 0.2, ry: 0.22 }, { u: 0.12, v: 0.15, rx: 0.2, ry: 0.32 },
    { u: 0.6, v: -0.35, rx: 0.45, ry: 0.25 }, { u: 0.95, v: 0.45, rx: 0.2, ry: 0.13 }
  ];
  const EARTH_CLOUDS = [
    { u: -0.7, v: -0.05, rx: 0.4, ry: 0.06 }, { u: 0.2, v: -0.55, rx: 0.5, ry: 0.05 },
    { u: 0.5, v: 0.2, rx: 0.35, ry: 0.05 }, { u: -0.2, v: 0.55, rx: 0.45, ry: 0.05 }
  ];

  function wrapU(u) { return ((u + 1.4) % 2.8 + 2.8) % 2.8 - 1.4; }

  function drawBlobs(ctx, x, y, r, list, shift, color) {
    ctx.fillStyle = color;
    for (const b of list) {
      const u = wrapU(b.u + shift);
      if (Math.abs(u) > 1.15) continue;
      const squash = Math.max(0.15, Math.sqrt(Math.max(0, 1 - u * u)));
      ctx.beginPath();
      ctx.ellipse(x + u * r, y + b.v * r, b.rx * r * squash, b.ry * r, 0, 0, TAU);
      ctx.fill();
    }
  }

  function saturnRings(ctx, x, y, r, half) {
    const bands = [
      [1.32, 'rgba(190,165,120,0.35)', 0.08], [1.48, 'rgba(232,210,165,0.8)', 0.16],
      [1.7, 'rgba(214,188,140,0.7)', 0.14], [1.9, 'rgba(120,100,70,0.25)', 0.05],
      [2.05, 'rgba(200,178,135,0.55)', 0.13], [2.25, 'rgba(170,150,115,0.3)', 0.08]
    ];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.38);
    for (const [f, c, wdt] of bands) {
      ctx.strokeStyle = c;
      ctx.lineWidth = Math.max(0.6, wdt * r);
      ctx.beginPath();
      ctx.ellipse(0, 0, f * r, f * r * 0.3, 0, half === 'back' ? Math.PI : 0, half === 'back' ? TAU : Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  }

  function fancyPlanet(ctx, x, y, r, kind, sx, sy, t) {
    const P = PAL[kind];
    if (r < 2.2) {
      ctx.fillStyle = P.base[1];
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.2, r), 0, TAU);
      ctx.fill();
      return;
    }
    const dx = sx - x, dy = sy - y, d = Math.hypot(dx, dy) || 1, lx = dx / d, ly = dy / d;
    if (kind === 'saturn') saturnRings(ctx, x, y, r, 'back');

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.clip();
    const g = ctx.createRadialGradient(x + lx * r * 0.35, y + ly * r * 0.35, r * 0.08, x, y, r * 1.05);
    g.addColorStop(0, P.base[0]);
    g.addColorStop(0.55, P.base[1]);
    g.addColorStop(1, P.base[2]);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);

    if (P.bands) {
      const n = kind === 'jupiter' ? 13 : 10;
      for (let i = 0; i < n; i++) {
        const yy = y - r + (i / n) * 2 * r;
        ctx.globalAlpha = kind === 'jupiter' ? 0.55 : 0.35;
        ctx.fillStyle = P.bands[i % P.bands.length];
        ctx.fillRect(x - r, yy, r * 2, (2 * r / n) * (0.6 + ((i * 7) % 5) * 0.12));
      }
      ctx.globalAlpha = 1;
      if (kind === 'jupiter') {
        const u = wrapU(0.3 + t * 0.06);
        if (Math.abs(u) < 1) {
          ctx.fillStyle = 'rgba(194,65,12,0.85)';
          ctx.beginPath();
          ctx.ellipse(x + u * r, y + r * 0.32, r * 0.2 * Math.sqrt(1 - u * u), r * 0.11, 0, 0, TAU);
          ctx.fill();
        }
      }
    } else if (kind === 'earth') {
      const sh = t * 0.05;
      drawBlobs(ctx, x, y, r, EARTH_LAND, sh, 'rgba(74,145,72,0.95)');
      drawBlobs(ctx, x, y, r, EARTH_LAND.map(b => ({ ...b, rx: b.rx * 0.45, ry: b.ry * 0.4, v: b.v + 0.05 })), sh, 'rgba(176,142,88,0.75)');
      drawBlobs(ctx, x, y, r, EARTH_CLOUDS, t * 0.08, 'rgba(255,255,255,0.55)');
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.ellipse(x, y - r * 0.96, r * 0.5, r * 0.12, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.97, r * 0.55, r * 0.12, 0, 0, TAU); ctx.fill();
    } else if (kind === 'mars') {
      drawBlobs(ctx, x, y, r, EARTH_LAND, t * 0.05 + 0.7, 'rgba(110,35,15,0.4)');
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.ellipse(x, y - r * 0.93, r * 0.28, r * 0.1, 0, 0, TAU); ctx.fill();
    } else if (kind === 'venus') {
      ctx.strokeStyle = 'rgba(255,248,220,0.35)';
      ctx.lineWidth = r * 0.12;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(x, y + i * r * 0.32, r * 1.1, r * 0.22, 0.2, 0, Math.PI);
        ctx.stroke();
      }
    } else if (kind === 'mercury' || kind === 'pluto') {
      ctx.strokeStyle = 'rgba(40,35,30,0.35)';
      ctx.lineWidth = Math.max(0.6, r * 0.05);
      [[-0.3, -0.2, 0.18], [0.35, 0.1, 0.14], [-0.05, 0.45, 0.12], [0.2, -0.45, 0.1]].forEach(([u, v, s]) => {
        ctx.beginPath(); ctx.arc(x + u * r, y + v * r, s * r, 0, TAU); ctx.stroke();
      });
      if (kind === 'pluto') {
        ctx.fillStyle = 'rgba(255,245,230,0.6)';
        ctx.beginPath(); ctx.ellipse(x + r * 0.15, y + r * 0.2, r * 0.32, r * 0.26, 0.3, 0, TAU); ctx.fill();
      }
    } else if (kind === 'neptune' || kind === 'uranus') {
      ctx.fillStyle = kind === 'neptune' ? 'rgba(30,58,138,0.45)' : 'rgba(255,255,255,0.18)';
      ctx.fillRect(x - r, y - r * 0.15, r * 2, r * 0.22);
      if (kind === 'neptune') {
        ctx.fillStyle = 'rgba(15,23,42,0.55)';
        ctx.beginPath(); ctx.ellipse(x + r * 0.25, y - r * 0.35, r * 0.18, r * 0.1, 0, 0, TAU); ctx.fill();
      }
    }

    // 昼夜明暗交界
    const sg = ctx.createLinearGradient(x + lx * r, y + ly * r, x - lx * r, y - ly * r);
    sg.addColorStop(0, 'rgba(0,0,0,0)');
    sg.addColorStop(0.42, 'rgba(0,0,0,0.04)');
    sg.addColorStop(0.62, 'rgba(0,0,8,0.6)');
    sg.addColorStop(1, 'rgba(0,0,8,0.94)');
    ctx.fillStyle = sg;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    // 高光
    const hg = ctx.createRadialGradient(x + lx * r * 0.45, y + ly * r * 0.45, 0, x + lx * r * 0.45, y + ly * r * 0.45, r * 0.6);
    hg.addColorStop(0, 'rgba(255,255,255,0.28)');
    hg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hg;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();

    if (P.atmo) {
      ctx.save();
      ctx.strokeStyle = P.atmo;
      ctx.lineWidth = Math.max(1, r * 0.1);
      ctx.shadowColor = P.atmo;
      ctx.shadowBlur = r * 0.5;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.02, Math.atan2(ly, lx) - 1.5, Math.atan2(ly, lx) + 1.5);
      ctx.stroke();
      ctx.restore();
    }
    if (kind === 'saturn') saturnRings(ctx, x, y, r, 'front');
  }

  function fancySun(ctx, x, y, r, t, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    // Soft radiant corona
    const cor = ctx.createRadialGradient(x, y, r * 0.65, x, y, r * 3.8);
    cor.addColorStop(0, 'rgba(255, 250, 210, 0.95)');
    cor.addColorStop(0.22, 'rgba(253, 224, 71, 0.58)');
    cor.addColorStop(0.55, 'rgba(249, 115, 22, 0.22)');
    cor.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = cor;
    ctx.beginPath(); ctx.arc(x, y, r * 3.8, 0, TAU); ctx.fill();

    // Solar core sphere
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
    const body = ctx.createRadialGradient(x - r * 0.2, y - r * 0.2, r * 0.05, x, y, r);
    body.addColorStop(0, '#fffef2');
    body.addColorStop(0.48, '#fde047');
    body.addColorStop(0.85, '#f59e0b');
    body.addColorStop(1, '#ea580c');
    ctx.fillStyle = body;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);

    // Solar self-rotation (granulation & sunspots drifting across the disk)
    if (r > 6) {
      const rotShift = t * 0.18;
      for (const s of SUN_SPOTS) {
        const u = wrapU(s.u + rotShift);
        if (Math.abs(u) > 1.05) continue;
        const squash = Math.max(0.15, Math.sqrt(Math.max(0, 1 - u * u)));
        ctx.fillStyle = s.dark ? 'rgba(154, 52, 18, 0.36)' : 'rgba(255, 251, 220, 0.22)';
        ctx.beginPath();
        ctx.ellipse(x + u * r, y + s.v * r, s.s * r * squash * (s.dark ? 0.55 : 0.9), s.s * r * 0.65, 0, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.restore();
  }

  function label(ctx, text, x, y, color = '#e2e8f0', alpha = 1, font = '600 11px sans-serif') {
    if (alpha < 0.05) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 4;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function homeMarker(ctx, x, y, t, alpha, text) {
    if (alpha < 0.05) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const f = (t * 0.9) % 1;
    ctx.strokeStyle = `rgba(56,189,248,${1 - f})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, y, 6 + f * 18, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(56,189,248,0.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#7dd3fc';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(x, y, 2.8, 0, TAU); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(125,211,252,0.6)';
    ctx.beginPath(); ctx.moveTo(x + 6, y - 6); ctx.lineTo(x + 26, y - 22); ctx.lineTo(x + 34, y - 22); ctx.stroke();
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7dd3fc';
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 4;
    ctx.fillText(text, x + 37, y - 18);
    ctx.restore();
  }

  function galaxySprite(ctx, x, y, R, tilt, color, alpha) {
    if (R < 1.2) {
      ctx.fillStyle = `rgba(${color},${alpha})`;
      ctx.fillRect(x - 1, y - 1, 2, 2);
      return;
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(1, 0.4);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
    g.addColorStop(0, 'rgba(255,250,235,1)');
    g.addColorStop(0.18, `rgba(${color},0.85)`);
    g.addColorStop(0.55, `rgba(${color},0.25)`);
    g.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
    if (R > 10) {
      ctx.strokeStyle = `rgba(${color},0.35)`;
      ctx.lineWidth = R * 0.06;
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const tt = i / 40, rr = R * (0.15 + tt * 0.8), a = k * Math.PI + tt * 4;
          const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ---------------- 主渲染 ----------------
  function getL() { return -Math.log10(Math.max(MIN_ZOOM, state.helixZoom)); }

  window.drawHelixView = function (ctx, w, h) {
    const L = getL();
    const t = state.orbitTime;
    const cx = w * 0.5, cy = h * 0.5;
    const base = Math.min(w, h) * 0.42;
    const cosY = Math.cos(state.helixYaw), sinY = Math.sin(state.helixYaw);
    const cosP = Math.cos(state.helixPitch), sinP = Math.sin(state.helixPitch);

    function mk(s) {
      const U = base * s;
      return (x, y, z) => {
        const x1 = x * cosY + z * sinY;
        const z1 = -x * sinY + z * cosY;
        const y2 = y * cosP - z1 * sinP;
        const z2 = y * sinP + z1 * cosP;
        const d = 1 + 0.16 * Math.max(-2.5, Math.min(2.5, z2 * s));
        return { x: cx + x1 * U * d, y: cy - y2 * U * d, z: z2, k: U * d };
      };
    }

    // 背景
    ctx.clearRect(0, 0, w, h);
    const deep = smooth(1, 4, L);
    const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.8);
    bg.addColorStop(0, deep > 0.5 ? '#0a0a1c' : '#120e30');
    bg.addColorStop(0.5, '#070a1c');
    bg.addColorStop(1, '#010208');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const stream = 1 - smooth(0.6, 1.6, L);
    const shift = (t * 42) % 1000;
    for (const s of STARS) {
      const sx = ((s.x * w - shift * (0.4 + s.r * 0.45) * stream) % w + w) % w;
      const sy = ((s.y * h + shift * (0.18 + s.r * 0.2) * stream) % h + h) % h;
      ctx.fillStyle = `rgba(226,232,240,${s.a * (1 - smooth(6, 7.5, L) * 0.8)})`;
      ctx.fillRect(sx, sy, s.r * 1.3, s.r * 1.3);
    }

    let homeX = cx, homeY = cy;
    let homeText = '地球 · 你在这里';

    // ===== 1. 太阳系（地球特写 → 螺旋 → 外太阳系）=====
    const aSolar = 1 - smooth(1.5, 2.0, L);
    if (aSolar > 0.01) {
      const s = Math.pow(10, 0.3 - L);
      const P0 = mk(s);
      const ePl = PLANETS9[2];
      const eA = t * ePl.speed + ePl.phase;
      // 当顶部切换为「地球不动·太阳动」时，螺旋模式也以地球为中心视角；否则仅在特写时聚焦地球
      const focus = state.refFrame === 'earth-fixed' ? 1 : (1 - smooth(-0.7, 0, L));
      const fy = Math.cos(eA) * ePl.a * focus, fz = Math.sin(eA) * ePl.a * focus;
      const P = (x, y, z) => P0(x, y - fy, z - fz);
      const helixOn = 1 - smooth(0.7, 1.5, L); // 远离后螺旋尾迹渐隐，呈现标准轨道俯视
      const v = 0.11;
      const sunP = P(0, 0, 0);
      ctx.save();
      ctx.globalAlpha = aSolar;

      // 太阳运动方向尾迹
      if (helixOn > 0.02) {
        const tail = P(-1.5, 0, 0);
        const wg = ctx.createLinearGradient(sunP.x, sunP.y, tail.x, tail.y);
        wg.addColorStop(0, `rgba(254,240,138,${0.7 * helixOn})`);
        wg.addColorStop(1, 'rgba(249,115,22,0)');
        ctx.strokeStyle = wg;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(sunP.x, sunP.y); ctx.lineTo(tail.x, tail.y); ctx.stroke();
      }

      // 轨道环
      for (const p of PLANETS9) {
        ctx.strokeStyle = p.trail + (0.12 + 0.18 * (1 - helixOn)) + ')';
        ctx.lineWidth = p.isEarth ? 1.3 : 0.9;
        ctx.beginPath();
        for (let i = 0; i <= 90; i++) {
          const a = i / 90 * TAU;
          const q = P(0, Math.cos(a) * p.a, Math.sin(a) * p.a);
          if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
        }
        ctx.stroke();
      }
      // 小行星带 & 柯伊伯带
      ctx.fillStyle = 'rgba(203,190,170,0.55)';
      for (const b of ASTEROIDS) {
        const a = b.ang + t * 0.05;
        const q = P(b.x, Math.cos(a) * b.a, Math.sin(a) * b.a);
        ctx.fillRect(q.x, q.y, 1, 1);
      }
      ctx.fillStyle = 'rgba(165,180,252,0.45)';
      for (const b of KUIPER) {
        const a = b.ang + t * 0.01;
        const q = P(b.x, Math.cos(a) * b.a, Math.sin(a) * b.a);
        ctx.fillRect(q.x, q.y, 1.2, 1.2);
      }

      // 螺旋尾迹
      if (helixOn > 0.02) {
        for (const p of PLANETS9) {
          const a0 = t * p.speed + p.phase;
          const steps = 200, tauMax = 12;
          for (let seg = 0; seg < 4; seg++) {
            ctx.strokeStyle = p.trail + (helixOn * (p.isEarth ? 0.85 : 0.6) * (1 - seg / 4)) + ')';
            ctx.lineWidth = p.isEarth ? 2 : 1.2;
            ctx.beginPath();
            for (let i = seg * steps / 4; i <= (seg + 1) * steps / 4; i++) {
              const tau = i / steps * tauMax;
              const a = a0 - p.speed * tau;
              const q = P(-v * tau, Math.cos(a) * p.a, Math.sin(a) * p.a);
              if (i === seg * steps / 4) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
            }
            ctx.stroke();
          }
        }
      }

      // 深度排序绘制太阳与行星
      const items = [{ sun: true, q: sunP }];
      for (const p of PLANETS9) {
        const a = t * p.speed + p.phase;
        items.push({ p, a, q: P(0, Math.cos(a) * p.a, Math.sin(a) * p.a) });
      }
      items.sort((A, B) => A.q.z - B.q.z);
      const labelA = aSolar * (1 - smooth(1.3, 1.8, L));
      for (const it of items) {
        if (it.sun) {
          fancySun(ctx, sunP.x, sunP.y, Math.max(3, 0.05 * sunP.k), t, aSolar);
          label(ctx, '太阳', sunP.x, sunP.y + Math.max(3, 0.05 * sunP.k) + 16, '#fde68a', labelA);
        } else {
          const r = Math.min(70, it.p.size * it.q.k);
          fancyPlanet(ctx, it.q.x, it.q.y, r, it.p.kind, sunP.x, sunP.y, t);
          if (it.p.isEarth) {
            const m = (t * 0.6) % TAU;
            const mq = P(Math.cos(m) * 0.028, Math.cos(it.a) * it.p.a + Math.sin(m) * 0.028 * 0.4, Math.sin(it.a) * it.p.a + Math.sin(m) * 0.028);
            fancyPlanet(ctx, mq.x, mq.y, Math.min(18, 0.0045 * mq.k), 'mercury', sunP.x, sunP.y, t);
            homeX = it.q.x; homeY = it.q.y;
          }
          label(ctx, it.p.name, it.q.x, it.q.y + Math.max(r, 2) + 13, it.p.isEarth ? '#7dd3fc' : '#e2e8f0', labelA, it.p.isEarth && r > 20 ? '700 14px sans-serif' : '600 11px sans-serif');
        }
      }
      ctx.restore();
    }

    // ===== 2. 恒星际邻域 =====
    const aStars = smooth(1.5, 2.0, L) * (1 - smooth(2.6, 3.0, L));
    if (aStars > 0.01) {
      const s = Math.pow(10, 2.5 - L);
      const P = mk(s);
      ctx.save();
      for (const f of FIELD_STARS) {
        const q = P(f.x, f.y, f.z);
        if (q.x < 0 || q.x > w || q.y < 0 || q.y > h) continue;
        ctx.globalAlpha = aStars * 0.75;
        ctx.fillStyle = f.c;
        ctx.fillRect(q.x, q.y, f.s, f.s);
      }
      ctx.globalAlpha = aStars * 0.5;
      ctx.fillStyle = '#a5b4fc';
      for (const o of OORT) {
        const q = P(o.x, o.y, o.z);
        ctx.fillRect(q.x, q.y, 1, 1);
      }
      const o0 = P(0, 0, 0);
      const oortR = 0.05 * o0.k;
      if (oortR > 30 && oortR < Math.max(w, h)) label(ctx, '奥尔特云 (约 1.5 光年)', o0.x, o0.y - oortR - 6, '#c7d2fe', aStars * 0.8, '500 10px sans-serif');
      for (const st of NEAR_STARS) {
        const q = P(st.x, st.y, st.z);
        ctx.globalAlpha = aStars;
        ctx.strokeStyle = 'rgba(148,163,184,0.18)';
        ctx.setLineDash([2, 4]);
        ctx.beginPath(); ctx.moveTo(o0.x, o0.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        ctx.setLineDash([]);
        const gr = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, st.mag * 4);
        gr.addColorStop(0, st.color);
        gr.addColorStop(0.3, st.color + '88');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(q.x, q.y, st.mag * 4, 0, TAU); ctx.fill();
        label(ctx, `${st.name} ${st.d}光年`, q.x, q.y - st.mag * 3 - 4, '#e2e8f0', aStars, '500 10px sans-serif');
      }
      fancySun(ctx, o0.x, o0.y, 3, t, aStars);
      ctx.restore();
      if (L > 1.9) homeText = '太阳系 · 地球在此';
    }

    // ===== 2.5 拉德克利夫波 =====
    const aRad = smooth(2.6, 3.0, L) * (1 - smooth(3.4, 3.8, L));
    if (aRad > 0.01) {
      const s = Math.pow(10, 3.4 - L);
      const P = mk(s);
      ctx.save();
      for (const f of FIELD_STARS) {
        const q = P(f.x * 1.3, f.y * 0.6, f.z * 1.3);
        ctx.globalAlpha = aRad * 0.5;
        ctx.fillStyle = f.c;
        ctx.fillRect(q.x, q.y, f.s * 0.8, f.s * 0.8);
      }
      ctx.globalCompositeOperation = 'lighter';
      for (const p of RADCLIFFE) {
        const q = P(p.x, p.y, p.z);
        ctx.globalAlpha = aRad * 0.55;
        ctx.fillStyle = p.c;
        ctx.fillRect(q.x, q.y, 1.8, 1.8);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = aRad;
      ctx.strokeStyle = 'rgba(226,232,240,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const u = i / 80 * 2 - 1;
        const q = P(u * 0.95, 0.16 * Math.sin(u * Math.PI * 1.6), 0.18 + u * 0.32);
        if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
      }
      ctx.stroke();
      for (const c of RAD_CLOUDS) {
        const q = P(c.u * 0.95, 0.16 * Math.sin(c.u * Math.PI * 1.6), 0.18 + c.u * 0.32);
        label(ctx, c.name, q.x, q.y - 10, '#fbcfe8', aRad, '500 10px sans-serif');
      }
      const lq = P(0, 0.3, 0.2);
      label(ctx, 'RADCLIFFE WAVE · 拉德克利夫波', lq.x, lq.y, '#f9a8d4', aRad, '700 13px sans-serif');
      ctx.restore();
      homeText = '太阳系 · 地球在此';
    }

    // ===== 3. 银河系（含猎户座臂）=====
    const aGal = smooth(3.4, 3.8, L) * (1 - smooth(4.7, 5.1, L));
    if (aGal > 0.01) {
      const s = Math.pow(10, 4.3 - L);
      const P = mk(s);
      const gc = P(GAL_CX, 0, 0);
      ctx.save();
      ctx.globalAlpha = aGal;
      const halo = ctx.createRadialGradient(gc.x, gc.y, 0, gc.x, gc.y, gc.k * 1.1);
      halo.addColorStop(0, 'rgba(120,110,200,0.12)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(gc.x, gc.y, gc.k * 1.1, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      for (const g of GALAXY) {
        const q = P(GAL_CX + g.x, g.y, g.z);
        if (q.x < -4 || q.x > w + 4 || q.y < -4 || q.y > h + 4) continue;
        ctx.globalAlpha = aGal * g.a;
        ctx.fillStyle = g.c;
        const sz = g.s * Math.min(2.2, Math.max(0.7, q.k / 300));
        ctx.fillRect(q.x, q.y, sz, sz);
      }
      const core = ctx.createRadialGradient(gc.x, gc.y, 0, gc.x, gc.y, gc.k * 0.22);
      core.addColorStop(0, 'rgba(255,248,220,0.9)');
      core.addColorStop(0.35, 'rgba(255,214,140,0.4)');
      core.addColorStop(1, 'rgba(255,180,90,0)');
      ctx.globalAlpha = aGal;
      ctx.fillStyle = core;
      ctx.beginPath(); ctx.arc(gc.x, gc.y, gc.k * 0.22, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      label(ctx, '银心 · 人马座A*', gc.x, gc.y + 4, '#fde68a', aGal, '700 12px sans-serif');
      for (const al of ARM_LABELS) {
        const th = al.arm * (Math.PI / 2) + Math.log(al.r / 0.07) / Math.tan(0.24);
        const q = P(GAL_CX + Math.cos(th) * al.r, 0, Math.sin(th) * al.r);
        label(ctx, al.name, q.x, q.y, '#c4b5fd', aGal * 0.9, '600 11px sans-serif');
      }
      // 太阳绕银心公转轨道
      ctx.strokeStyle = 'rgba(251,191,36,0.3)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      for (let i = 0; i <= 90; i++) {
        const a = i / 90 * TAU;
        const q = P(GAL_CX + Math.cos(a) * 0.52, 0, Math.sin(a) * 0.52);
        if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      const oa = P(0.52 - 0.1, 0, 0.3);
      label(ctx, '猎户座臂 (本地臂)', oa.x, oa.y, '#93c5fd', aGal * (1 - smooth(4.0, 4.5, L) * 0.5), '700 12px sans-serif');
      label(ctx, '距银心约 2.6 万光年', cx, cy + 34, '#fcd34d', aGal, '500 11px sans-serif');
      ctx.restore();
      if (L > 3.3) homeText = '太阳系 · 地球在此';
    }

    // ===== 4. 本星系群 =====
    const aLocal = smooth(4.7, 5.1, L) * (1 - smooth(5.7, 6.0, L));
    if (aLocal > 0.01) {
      const s = Math.pow(10, 5.6 - L);
      const P = mk(s);
      ctx.save();
      ctx.globalAlpha = aLocal;
      [0.4, 0.8, 1.2].forEach((rr, i) => {
        ctx.strokeStyle = `rgba(56,189,248,${0.32 - i * 0.07})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let k = 0; k <= 100; k++) {
          const a = k / 100 * TAU;
          const q = P(Math.cos(a) * rr, 0, Math.sin(a) * rr);
          if (k === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
        }
        ctx.stroke();
        const lq = P(rr * 0.71, 0, rr * 0.71);
        label(ctx, `${(i + 1) * 200}万光年`, lq.x, lq.y, '#7dd3fc', aLocal * 0.8, '500 10px sans-serif');
      });
      ctx.strokeStyle = 'rgba(56,189,248,0.12)';
      for (let k = 0; k < 6; k++) {
        const a = k / 6 * TAU;
        const q0 = P(0, 0, 0), q1 = P(Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2);
        ctx.beginPath(); ctx.moveTo(q0.x, q0.y); ctx.lineTo(q1.x, q1.y); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(191,219,254,0.7)';
      for (const d of DWARFS) {
        const q = P(d.x, d.y, d.z);
        ctx.fillRect(q.x, q.y, 1.5, 1.5);
      }
      for (const gx of LOCAL_GALAXIES) {
        const q = P(gx.x, gx.y, gx.z);
        const base0 = P(gx.x, 0, gx.z);
        ctx.strokeStyle = 'rgba(125,211,252,0.25)';
        ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(base0.x, base0.y); ctx.stroke();
        galaxySprite(ctx, q.x, q.y, gx.R * q.k, gx.tilt, gx.color, aLocal);
        if (!gx.home) label(ctx, gx.name, q.x, q.y - Math.max(6, gx.R * q.k * 0.5) - 4, gx.major ? '#fde68a' : '#cbd5e1', aLocal, gx.major ? '700 12px sans-serif' : '500 10px sans-serif');
      }
      ctx.restore();
      if (L > 4.9) homeText = '银河系 · 地球在此';
    }

    // ===== 4.5 处女座超星系团 =====
    const aVir = smooth(5.7, 6.0, L) * (1 - smooth(6.5, 6.8, L));
    if (aVir > 0.01) {
      const s = Math.pow(10, 6.3 - L);
      const P = mk(s);
      const o = P(0, 0, 0);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = '#dbe7ff';
      for (const p of VIRGO_PTS) {
        const q = P(p.x, p.y, p.z);
        ctx.globalAlpha = aVir * 0.6;
        ctx.fillRect(q.x, q.y, 1.5, 1.5);
      }
      ctx.globalCompositeOperation = 'source-over';
      for (const gp of VIRGO_GROUPS) {
        const q = P(gp.x, gp.y, gp.z);
        ctx.globalAlpha = aVir;
        ctx.strokeStyle = 'rgba(226,232,240,0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        const ang = Math.atan2(q.y - o.y, q.x - o.x);
        ctx.beginPath();
        ctx.moveTo(q.x, q.y);
        ctx.lineTo(q.x - Math.cos(ang - 0.4) * 8, q.y - Math.sin(ang - 0.4) * 8);
        ctx.moveTo(q.x, q.y);
        ctx.lineTo(q.x - Math.cos(ang + 0.4) * 8, q.y - Math.sin(ang + 0.4) * 8);
        ctx.stroke();
        galaxySprite(ctx, q.x, q.y, gp.big ? 14 : 6, 0.4, '230,235,255', aVir);
        label(ctx, gp.name, q.x, q.y - 12, gp.big ? '#fde68a' : '#e2e8f0', aVir, gp.big ? '700 12px sans-serif' : '600 11px sans-serif');
        label(ctx, gp.d, (o.x + q.x) / 2, (o.y + q.y) / 2 - 4, '#94a3b8', aVir * 0.85, '500 9px sans-serif');
      }
      label(ctx, 'VIRGO SUPERCLUSTER · 处女座超星系团', cx, 26, '#7dd3fc', aVir, '700 13px sans-serif');
      ctx.restore();
      homeText = '本地组 · 地球在此';
    }

    // ===== 5. 拉尼亚凯亚超星系团 =====
    const aLan = smooth(6.5, 6.8, L) * (1 - smooth(7.25, 7.7, L));
    if (aLan > 0.01) {
      const s = Math.pow(10, 7.0 - L);
      const P = mk(s);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const p of CLUSTER_PTS) {
        const q = P(p.x, p.y, p.z);
        if (q.x < 0 || q.x > w || q.y < 0 || q.y > h) continue;
        ctx.globalAlpha = aLan * 0.55;
        ctx.fillStyle = p.c;
        ctx.fillRect(q.x, q.y, 1.4, 1.4);
      }
      ctx.globalCompositeOperation = 'source-over';
      for (const c of CLUSTERS) {
        if (c.home) continue;
        const q = P(c.x, c.y, c.z);
        label(ctx, c.name, q.x, q.y - c.sp * q.k - 4, '#e2e8f0', aLan, '600 11px sans-serif');
      }
      const o = P(0.15, 0, 0.05);
      ctx.globalAlpha = aLan * 0.5;
      ctx.strokeStyle = 'rgba(56,189,248,0.6)';
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.ellipse(o.x, o.y, o.k * 0.95, o.k * 0.7, -0.2, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
      label(ctx, 'LANIAKEA · 拉尼亚凯亚超星系团', o.x, o.y - o.k * 0.7 - 8, '#7dd3fc', aLan, '700 13px sans-serif');
      ctx.restore();
      if (L > 6.2) homeText = '本星系群 · 地球在此';
    }

    // ===== 6. 可观测宇宙 =====
    const aUni = smooth(7.25, 7.7, L);
    if (aUni > 0.01) {
      const s = Math.pow(10, 7.9 - L);
      const P = mk(s);
      const o = P(0, 0, 0);
      ctx.save();
      const glow = ctx.createRadialGradient(o.x, o.y, o.k * 0.7, o.x, o.y, o.k * 1.08);
      glow.addColorStop(0, 'rgba(60,80,160,0)');
      glow.addColorStop(0.85, `rgba(90,120,220,${0.18 * aUni})`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.k * 1.08, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      for (const p of WEB) {
        const q = P(p.x, p.y, p.z);
        if (q.x < 0 || q.x > w || q.y < 0 || q.y > h) continue;
        ctx.globalAlpha = aUni * (p.b === 1 ? 0.7 : p.b === 0 ? 0.45 : 0.2);
        ctx.fillStyle = p.b === 1 ? '#eef2ff' : '#9fb8ff';
        ctx.fillRect(q.x, q.y, p.b === 1 ? 1.6 : 1.1, p.b === 1 ? 1.6 : 1.1);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = aUni;
      ctx.strokeStyle = 'rgba(147,197,253,0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.k, 0, TAU); ctx.stroke();
      label(ctx, '可观测宇宙边界 · 半径约 465 亿光年', o.x, o.y - o.k - 10, '#93c5fd', aUni, '700 13px sans-serif');
      ctx.restore();
      if (L > 7.4) homeText = '银河系 · 我们在这里';
    }

    // ===== 地球光点（始终标注）=====
    homeMarker(ctx, homeX, homeY, t, smooth(0.5, 1.1, L), homeText);

    updateHud(L);
  };

  // ---------------- HUD：尺度阶梯 ----------------
  const wrap = document.getElementById('canvasWrap');
  const ladder = document.createElement('div');
  ladder.className = 'cosmos-ladder';
  ladder.innerHTML = '<div class="cosmos-ladder-title">宇宙尺度</div>' +
    LEVELS.map((lv, i) => `<button data-i="${i}"><i></i>${lv.name}</button>`).join('');
  wrap.appendChild(ladder);
  const scaleTag = document.createElement('div');
  scaleTag.className = 'cosmos-scale';
  wrap.appendChild(scaleTag);

  let tweenTarget = null;
  ladder.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    tweenTarget = LEVELS[+b.dataset.i].L;
    tweenStep();
  });
  ladder.addEventListener('pointerdown', e => e.stopPropagation());

  function tweenStep() {
    if (tweenTarget == null || !state.helixMode) return;
    const L = getL();
    const nL = L + (tweenTarget - L) * 0.07 + Math.sign(tweenTarget - L) * 0.004;
    if (Math.abs(tweenTarget - L) < 0.01) {
      state.helixZoom = Math.pow(10, -tweenTarget);
      tweenTarget = null;
      renderAll();
      return;
    }
    state.helixZoom = Math.pow(10, -nL);
    renderAll();
    requestAnimationFrame(tweenStep);
  }

  function updateHud(L) {
    let idx = 0;
    LEVELS.forEach((lv, i) => { if (Math.abs(lv.L - L) < Math.abs(LEVELS[idx].L - L)) idx = i; });
    ladder.querySelectorAll('button').forEach((b, i) => b.classList.toggle('active', i === idx));
    scaleTag.innerHTML = `<b>${LEVELS[idx].name}</b><span>${LEVELS[idx].extent}</span>`;
    const z = state.helixZoom;
    zoomLabelEl.textContent = z >= 0.01 ? `${z.toFixed(2)}×` : `10^${(-L).toFixed(1)}`;
    canvasHintEl.textContent = '🌀 滚轮/双指缩放层层远离：太阳系 → 银河系 → 可观测宇宙 · 拖动 360° 旋转';
  }

  // 包装 renderAll：控制 HUD 显隐
  const origRender = window.renderAll;
  window.renderAll = function () {
    const on = !!state.helixMode;
    ladder.style.display = on ? 'flex' : 'none';
    scaleTag.style.display = on ? 'flex' : 'none';
    origRender();
  };
  window.COSMOS_ZOOM = { MIN_ZOOM, MAX_ZOOM };
})();
