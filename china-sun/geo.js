// City database & astronomical solar calculation engine + world coastline polygons

const CITIES = [
  // 重点对比（同时属于中国/世界，默认在对比条中展示）
  { id: 'beijing',   name: '北京',     en: 'Beijing',     lat: 39.9042,  lon: 116.4074, color: '#fbbf24', group: 'china', featured: true,  priority: 1 },
  { id: 'urumqi',    name: '乌鲁木齐', en: 'Ürümqi',      lat: 43.8256,  lon: 87.6168,  color: '#f472b6', group: 'china', featured: true,  priority: 1 },
  { id: 'singapore', name: '新加坡',   en: 'Singapore',   lat: 1.3521,   lon: 103.8198, color: '#34d399', group: 'world', featured: true,  priority: 1 },
  { id: 'london',    name: '伦敦',     en: 'London',      lat: 51.5074,  lon: -0.1278,  color: '#38bdf8', group: 'world', featured: true,  priority: 1 },
  { id: 'newyork',   name: '纽约',     en: 'New York',    lat: 40.7128,  lon: -74.0060, color: '#a78bfa', group: 'world', featured: true,  priority: 1 },
  { id: 'moscow',    name: '莫斯科',   en: 'Moscow',      lat: 55.7558,  lon: 37.6173,  color: '#fb7185', group: 'world', featured: true,  priority: 1 },

  // 世界主要国家核心城市（美国、欧洲、俄罗斯及全球）
  // 美国
  { id: 'losangeles',  name: '洛杉矶',     en: 'Los Angeles',   lat: 34.0522,  lon: -118.2437, color: '#c084fc', group: 'world', featured: false, priority: 1 },
  { id: 'chicago',     name: '芝加哥',     en: 'Chicago',       lat: 41.8781,  lon: -87.6298,  color: '#38bdf8', group: 'world', featured: false, priority: 1 },
  { id: 'washington',  name: '华盛顿',     en: 'Washington DC', lat: 38.9072,  lon: -77.0369,  color: '#f472b6', group: 'world', featured: false, priority: 2 },
  { id: 'sanfrancisco',name: '旧金山',     en: 'San Francisco', lat: 37.7749,  lon: -122.4194, color: '#fb923c', group: 'world', featured: false, priority: 2 },
  { id: 'seattle',     name: '西雅图',     en: 'Seattle',       lat: 47.6062,  lon: -122.3321, color: '#2dd4bf', group: 'world', featured: false, priority: 2 },
  { id: 'miami',       name: '迈阿密',     en: 'Miami',         lat: 25.7617,  lon: -80.1918,  color: '#facc15', group: 'world', featured: false, priority: 2 },
  { id: 'houston',     name: '休斯顿',     en: 'Houston',       lat: 29.7604,  lon: -95.3698,  color: '#fb7185', group: 'world', featured: false, priority: 2 },
  { id: 'boston',      name: '波士顿',     en: 'Boston',        lat: 42.3601,  lon: -71.0589,  color: '#818cf8', group: 'world', featured: false, priority: 3 },
  { id: 'denver',      name: '丹佛',       en: 'Denver',        lat: 39.7392,  lon: -104.9903, color: '#4ade80', group: 'world', featured: false, priority: 2 },
  { id: 'lasvegas',    name: '拉斯维加斯', en: 'Las Vegas',     lat: 36.1699,  lon: -115.1398, color: '#f59e0b', group: 'world', featured: false, priority: 3 },
  { id: 'honolulu',    name: '檀香山',     en: 'Honolulu',      lat: 21.3069,  lon: -157.8583, color: '#22d3ee', group: 'world', featured: false, priority: 2 },
  { id: 'anchorage',   name: '安克雷奇',   en: 'Anchorage',     lat: 61.2181,  lon: -149.9003, color: '#93c5fd', group: 'world', featured: false, priority: 2 },

  // 欧洲
  { id: 'paris',       name: '巴黎',       en: 'Paris',         lat: 48.8566,  lon: 2.3522,    color: '#f472b6', group: 'world', featured: false, priority: 1 },
  { id: 'berlin',      name: '柏林',       en: 'Berlin',        lat: 52.5200,  lon: 13.4050,   color: '#fbbf24', group: 'world', featured: false, priority: 1 },
  { id: 'madrid',      name: '马德里',     en: 'Madrid',        lat: 40.4168,  lon: -3.7038,   color: '#fb923c', group: 'world', featured: false, priority: 1 },
  { id: 'rome',        name: '罗马',       en: 'Rome',          lat: 41.9028,  lon: 12.4964,   color: '#34d399', group: 'world', featured: false, priority: 1 },
  { id: 'amsterdam',   name: '阿姆斯特丹', en: 'Amsterdam',     lat: 52.3676,  lon: 4.9041,    color: '#22d3ee', group: 'world', featured: false, priority: 2 },
  { id: 'zurich',      name: '苏黎世',     en: 'Zurich',        lat: 47.3769,  lon: 8.5417,    color: '#a78bfa', group: 'world', featured: false, priority: 3 },
  { id: 'vienna',      name: '维也纳',     en: 'Vienna',        lat: 48.2082,  lon: 16.3738,   color: '#f87171', group: 'world', featured: false, priority: 2 },
  { id: 'prague',      name: '布拉格',     en: 'Prague',        lat: 50.0755,  lon: 14.4378,   color: '#c084fc', group: 'world', featured: false, priority: 3 },
  { id: 'stockholm',   name: '斯德哥尔摩', en: 'Stockholm',     lat: 59.3293,  lon: 18.0686,   color: '#60a5fa', group: 'world', featured: false, priority: 2 },
  { id: 'oslo',        name: '奥斯陆',     en: 'Oslo',          lat: 59.9139,  lon: 10.7522,   color: '#38bdf8', group: 'world', featured: false, priority: 3 },
  { id: 'helsinki',    name: '赫尔辛基',   en: 'Helsinki',      lat: 60.1699,  lon: 24.9384,   color: '#67e8f9', group: 'world', featured: false, priority: 2 },
  { id: 'warsaw',      name: '华沙',       en: 'Warsaw',        lat: 52.2297,  lon: 21.0122,   color: '#fb7185', group: 'world', featured: false, priority: 2 },
  { id: 'athens',      name: '雅典',       en: 'Athens',        lat: 37.9838,  lon: 23.7275,   color: '#2dd4bf', group: 'world', featured: false, priority: 2 },
  { id: 'lisbon',      name: '里斯本',     en: 'Lisbon',        lat: 38.7223,  lon: -9.1393,   color: '#facc15', group: 'world', featured: false, priority: 2 },
  { id: 'dublin',      name: '都柏林',     en: 'Dublin',        lat: 53.3498,  lon: -6.2603,   color: '#4ade80', group: 'world', featured: false, priority: 2 },
  { id: 'munich',      name: '慕尼黑',     en: 'Munich',        lat: 48.1351,  lon: 11.5820,   color: '#fcd34d', group: 'world', featured: false, priority: 3 },
  { id: 'milan',       name: '米兰',       en: 'Milan',         lat: 45.4642,  lon: 9.1900,    color: '#86efac', group: 'world', featured: false, priority: 3 },
  { id: 'barcelona',   name: '巴塞罗那',   en: 'Barcelona',     lat: 41.3874,  lon: 2.1686,    color: '#fdba74', group: 'world', featured: false, priority: 3 },
  { id: 'reykjavik',   name: '雷克雅未克', en: 'Reykjavik',     lat: 64.1466,  lon: -21.9426,  color: '#7dd3fc', group: 'world', featured: false, priority: 2 },
  { id: 'stpetersburg',name: '圣彼得堡',   en: 'St. Petersburg',lat: 59.9311,  lon: 30.3609,   color: '#f43f5e', group: 'world', featured: false, priority: 2 },
  { id: 'istanbul',    name: '伊斯坦布尔', en: 'Istanbul',      lat: 41.0082,  lon: 28.9784,   color: '#f59e0b', group: 'world', featured: false, priority: 2 },

  // 亚太 / 中东 / 非洲 / 拉美 / 大洋洲
  { id: 'tokyo',       name: '东京',         en: 'Tokyo',         lat: 35.6762,  lon: 139.6503,  color: '#f87171', group: 'world', featured: false, priority: 1 },
  { id: 'sydney',      name: '悉尼',         en: 'Sydney',        lat: -33.8688, lon: 151.2093,  color: '#2dd4bf', group: 'world', featured: false, priority: 1 },
  { id: 'melbourne',   name: '墨尔本',       en: 'Melbourne',     lat: -37.8136, lon: 144.9631,  color: '#5eead4', group: 'world', featured: false, priority: 2 },
  { id: 'auckland',    name: '奥克兰',       en: 'Auckland',      lat: -36.8485, lon: 174.7633,  color: '#38bdf8', group: 'world', featured: false, priority: 1 },
  { id: 'delhi',       name: '新德里',       en: 'New Delhi',     lat: 28.6139,  lon: 77.2090,   color: '#facc15', group: 'world', featured: false, priority: 1 },
  { id: 'dubai',       name: '迪拜',         en: 'Dubai',         lat: 25.2048,  lon: 55.2708,   color: '#fbbf24', group: 'world', featured: false, priority: 1 },
  { id: 'riyadh',      name: '利雅得',       en: 'Riyadh',        lat: 24.7136,  lon: 46.6753,   color: '#fde047', group: 'world', featured: false, priority: 2 },
  { id: 'vladivostok', name: '海参崴',       en: 'Vladivostok',   lat: 43.1155,  lon: 131.8855,  color: '#f43f5e', group: 'world', featured: false, priority: 2 },

  // 非洲核心城市
  { id: 'cairo',       name: '开罗',         en: 'Cairo',         lat: 30.0444,  lon: 31.2357,   color: '#fb923c', group: 'world', featured: false, priority: 1 },
  { id: 'casablanca',  name: '卡萨布兰卡',   en: 'Casablanca',    lat: 33.5731,  lon: -7.5898,   color: '#facc15', group: 'world', featured: false, priority: 1 },
  { id: 'algiers',     name: '阿尔及尔',     en: 'Algiers',       lat: 36.7538,  lon: 3.0588,    color: '#fdba74', group: 'world', featured: false, priority: 2 },
  { id: 'lagos',       name: '拉各斯',       en: 'Lagos',         lat: 6.5244,   lon: 3.3792,    color: '#34d399', group: 'world', featured: false, priority: 1 },
  { id: 'dakar',       name: '达喀尔',       en: 'Dakar',         lat: 14.7167,  lon: -17.4677,  color: '#fbbf24', group: 'world', featured: false, priority: 2 },
  { id: 'nairobi',     name: '内罗毕',       en: 'Nairobi',       lat: -1.2921,  lon: 36.8219,   color: '#22d3ee', group: 'world', featured: false, priority: 1 },
  { id: 'addisababa',  name: '亚的斯亚贝巴', en: 'Addis Ababa',   lat: 9.0320,   lon: 38.7469,   color: '#f472b6', group: 'world', featured: false, priority: 2 },
  { id: 'kinshasa',    name: '金沙萨',       en: 'Kinshasa',      lat: -4.4419,  lon: 15.2663,   color: '#a78bfa', group: 'world', featured: false, priority: 2 },
  { id: 'johannesburg',name: '约翰内斯堡',   en: 'Johannesburg',  lat: -26.2041, lon: 28.0473,   color: '#fb7185', group: 'world', featured: false, priority: 1 },
  { id: 'capetown',    name: '开普敦',       en: 'Cape Town',     lat: -33.9249, lon: 18.4241,   color: '#38bdf8', group: 'world', featured: false, priority: 1 },

  // 拉丁美洲核心城市
  { id: 'saopaulo',    name: '圣保罗',       en: 'São Paulo',     lat: -23.5505, lon: -46.6333,  color: '#4ade80', group: 'world', featured: false, priority: 1 },
  { id: 'buenosaires', name: '布宜诺斯艾利斯',en:'Buenos Aires',  lat: -34.6037, lon: -58.3816,  color: '#60a5fa', group: 'world', featured: false, priority: 1 },
  { id: 'lima',        name: '利马',         en: 'Lima',          lat: -12.0464, lon: -77.0428,  color: '#fbbf24', group: 'world', featured: false, priority: 1 },
  { id: 'bogota',      name: '波哥大',       en: 'Bogotá',        lat: 4.7110,   lon: -74.0721,  color: '#f472b6', group: 'world', featured: false, priority: 1 },
  { id: 'santiago',    name: '圣地亚哥',     en: 'Santiago',      lat: -33.4489, lon: -70.6693,  color: '#c084fc', group: 'world', featured: false, priority: 2 },
  { id: 'mexicocity',  name: '墨西哥城',     en: 'Mexico City',   lat: 19.4326,  lon: -99.1332,  color: '#fb923c', group: 'world', featured: false, priority: 1 },

  // 中国省会 / 直辖市 / 特别行政区
  { id: 'harbin',    name: '哈尔滨',   en: 'Harbin',      lat: 45.8038,  lon: 126.5350, color: '#60a5fa', group: 'china', featured: false, priority: 1 },
  { id: 'changchun', name: '长春',     en: 'Changchun',   lat: 43.8171,  lon: 125.3235, color: '#93c5fd', group: 'china', featured: false, priority: 3 },
  { id: 'shenyang',  name: '沈阳',     en: 'Shenyang',    lat: 41.8057,  lon: 123.4315, color: '#93c5fd', group: 'china', featured: false, priority: 2 },
  { id: 'hohhot',    name: '呼和浩特', en: 'Hohhot',      lat: 40.8426,  lon: 111.7492, color: '#fcd34d', group: 'china', featured: false, priority: 3 },
  { id: 'shijiazhuang',name:'石家庄',  en: 'Shijiazhuang',lat: 38.0428,  lon: 114.5149, color: '#fcd34d', group: 'china', featured: false, priority: 3 },
  { id: 'taiyuan',   name: '太原',     en: 'Taiyuan',     lat: 37.8706,  lon: 112.5489, color: '#fcd34d', group: 'china', featured: false, priority: 3 },
  { id: 'jinan',     name: '济南',     en: 'Jinan',       lat: 36.6512,  lon: 117.1201, color: '#fcd34d', group: 'china', featured: false, priority: 3 },
  { id: 'zhengzhou', name: '郑州',     en: 'Zhengzhou',   lat: 34.7466,  lon: 113.6253, color: '#fcd34d', group: 'china', featured: false, priority: 3 },
  { id: 'xian',      name: '西安',     en: 'Xi\'an',      lat: 34.3416,  lon: 108.9398, color: '#fbbf24', group: 'china', featured: false, priority: 2 },
  { id: 'lanzhou',   name: '兰州',     en: 'Lanzhou',     lat: 36.0611,  lon: 103.8343, color: '#fdba74', group: 'china', featured: false, priority: 3 },
  { id: 'yinchuan',  name: '银川',     en: 'Yinchuan',    lat: 38.4872,  lon: 106.2309, color: '#fdba74', group: 'china', featured: false, priority: 3 },
  { id: 'xining',    name: '西宁',     en: 'Xining',      lat: 36.6171,  lon: 101.7782, color: '#fdba74', group: 'china', featured: false, priority: 3 },
  { id: 'lhasa',     name: '拉萨',     en: 'Lhasa',       lat: 29.6500,  lon: 91.1000,  color: '#fb923c', group: 'china', featured: false, priority: 1 },
  { id: 'shanghai',  name: '上海',     en: 'Shanghai',    lat: 31.2304,  lon: 121.4737, color: '#a78bfa', group: 'china', featured: false, priority: 1 },
  { id: 'nanjing',   name: '南京',     en: 'Nanjing',     lat: 32.0603,  lon: 118.7969, color: '#c4b5fd', group: 'china', featured: false, priority: 3 },
  { id: 'hangzhou',  name: '杭州',     en: 'Hangzhou',    lat: 30.2741,  lon: 120.1551, color: '#c4b5fd', group: 'china', featured: false, priority: 3 },
  { id: 'hefei',     name: '合肥',     en: 'Hefei',       lat: 31.8206,  lon: 117.2272, color: '#c4b5fd', group: 'china', featured: false, priority: 3 },
  { id: 'wuhan',     name: '武汉',     en: 'Wuhan',       lat: 30.5928,  lon: 114.3055, color: '#93c5fd', group: 'china', featured: false, priority: 2 },
  { id: 'changsha',  name: '长沙',     en: 'Changsha',    lat: 28.2282,  lon: 112.9388, color: '#93c5fd', group: 'china', featured: false, priority: 3 },
  { id: 'nanchang',  name: '南昌',     en: 'Nanchang',    lat: 28.6820,  lon: 115.8579, color: '#93c5fd', group: 'china', featured: false, priority: 3 },
  { id: 'fuzhou',    name: '福州',     en: 'Fuzhou',      lat: 26.0745,  lon: 119.2965, color: '#67e8f9', group: 'china', featured: false, priority: 3 },
  { id: 'taipei',    name: '台北',     en: 'Taipei',      lat: 25.0330,  lon: 121.5654, color: '#67e8f9', group: 'china', featured: false, priority: 2 },
  { id: 'chengdu',   name: '成都',     en: 'Chengdu',     lat: 30.5728,  lon: 104.0668, color: '#fbbf24', group: 'china', featured: false, priority: 2 },
  { id: 'chongqing', name: '重庆',     en: 'Chongqing',   lat: 29.4316,  lon: 106.9123, color: '#fcd34d', group: 'china', featured: false, priority: 3 },
  { id: 'guiyang',   name: '贵阳',     en: 'Guiyang',     lat: 26.6470,  lon: 106.6302, color: '#86efac', group: 'china', featured: false, priority: 3 },
  { id: 'kunming',   name: '昆明',     en: 'Kunming',     lat: 24.8801,  lon: 102.8329, color: '#86efac', group: 'china', featured: false, priority: 2 },
  { id: 'guangzhou', name: '广州',     en: 'Guangzhou',   lat: 23.1291,  lon: 113.2644, color: '#34d399', group: 'china', featured: false, priority: 2 },
  { id: 'nanning',   name: '南宁',     en: 'Nanning',     lat: 22.8170,  lon: 108.3665, color: '#6ee7b7', group: 'china', featured: false, priority: 3 },
  { id: 'haikou',    name: '海口',     en: 'Haikou',      lat: 20.0440,  lon: 110.1999, color: '#6ee7b7', group: 'china', featured: false, priority: 3 }
];

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * Compute day of year (1..366) from YYYY-MM-DD string
 */
function getDayOfYear(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const start = new Date(Date.UTC(y, 0, 0));
  const cur = new Date(Date.UTC(y, m - 1, d));
  return Math.floor((cur - start) / 86400000);
}

/**
 * Solar declination (deg) and Equation of Time (minutes) for a given day of year
 */
function getSolarParams(dateStr, bjtMinutes) {
  const doy = getDayOfYear(dateStr);
  // Fractional year gamma in radians (UTC time = BJT - 8h)
  const utcHours = bjtMinutes / 60 - 8;
  const gamma = ((2 * Math.PI) / 365) * (doy - 1 + (utcHours - 12) / 24);

  // Equation of time (minutes)
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  // Solar declination (radians -> degrees)
  const declRad =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const declDeg = declRad * RAD2DEG;

  // Subsolar longitude: at 12:00 UTC (plus EoT), sun is at 0° lon
  // utcMinutes in [0, 1440)
  const utcMinutes = ((bjtMinutes - 480) % 1440 + 1440) % 1440;
  let subsolarLon = -(utcMinutes + eqTime - 720) / 4;
  // Normalize to [-180, 180]
  subsolarLon = ((subsolarLon + 540) % 360) - 180;

  return {
    doy,
    declRad,
    declDeg,
    eqTime,
    subsolarLat: declDeg,
    subsolarLon
  };
}

/**
 * Solar elevation angle (degrees) at (lat, lon) for given solarParams
 */
function getSolarElevation(lat, lon, solarParams) {
  const latRad = lat * DEG2RAD;
  const declRad = solarParams.declRad;
  const hourAngleRad = (lon - solarParams.subsolarLon) * DEG2RAD;
  const sinAlt =
    Math.sin(latRad) * Math.sin(declRad) +
    Math.cos(latRad) * Math.cos(declRad) * Math.cos(hourAngleRad);
  return Math.asin(Math.max(-1, Math.min(1, sinAlt))) * RAD2DEG;
}

/**
 * Compute sunrise & sunset in Beijing Time (UTC+8 minutes from midnight)
 */
function getSunriseSunsetBJT(lat, lon, dateStr) {
  const params = getSolarParams(dateStr, 720);
  const latRad = lat * DEG2RAD;
  const declRad = params.declRad;
  // Standard refraction + solar radius = -0.833 deg
  const zenithRad = 90.833 * DEG2RAD;
  const cosH =
    (Math.cos(zenithRad) - Math.sin(latRad) * Math.sin(declRad)) /
    (Math.cos(latRad) * Math.cos(declRad));

  if (cosH > 1) return { sunrise: null, sunset: null, polar: 'night', dayLength: 0 };
  if (cosH < -1) return { sunrise: null, sunset: null, polar: 'day', dayLength: 1440 };

  const Hdeg = Math.acos(cosH) * RAD2DEG;
  // Solar noon in BJT (UTC+8): 720 + 4*(120 - lon) - eqTime
  const solarNoonBJT = 720 + 4 * (120 - lon) - params.eqTime;
  const halfDay = Hdeg * 4;
  const sunrise = (solarNoonBJT - halfDay + 1440) % 1440;
  const sunset = (solarNoonBJT + halfDay + 1440) % 1440;

  return {
    sunrise,
    sunset,
    solarNoon: (solarNoonBJT + 1440) % 1440,
    dayLength: halfDay * 2,
    polar: null
  };
}

function formatMinutes(mins) {
  if (mins == null || Number.isNaN(mins)) return '--:--';
  const total = ((Math.round(mins) % 1440) + 1440) % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function formatDuration(mins) {
  if (!mins) return '0h 00m';
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

function getSkyPhase(elev, isAfternoon) {
  if (elev > 15) return { key: 'day', label: '白天', color: '#38bdf8', badgeClass: 'status-day' };
  if (elev > 0) return { key: 'day', label: isAfternoon ? '夕阳西下' : '清晨朝阳', color: '#fbbf24', badgeClass: 'status-twilight' };
  if (elev > -6) return { key: 'twilight', label: isAfternoon ? '黄昏日落' : '拂晓晨光', color: '#f97316', badgeClass: 'status-twilight' };
  if (elev > -12) return { key: 'twilight', label: isAfternoon ? '暮色降临' : '黎明微光', color: '#c2410c', badgeClass: 'status-night' };
  return { key: 'night', label: '黑夜', color: '#475569', badgeClass: 'status-night' };
}

// Simplified but recognizable world continent polygons [lon, lat]
const WORLD_POLYGONS = [
  // Eurasia (focus on clear Asia / China / India / SE Asia / Europe)
  [
    [-9, 38], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 58], [5, 61], [15, 68],
    [28, 71], [42, 68], [60, 70], [75, 73], [105, 77], [135, 71], [170, 66], [162, 59],
    [156, 51], [142, 54], [136, 44], [130, 42], [129, 35], [126, 35], [124, 40], [121, 39],
    [118, 39], [122, 37], [120, 34], [122, 31], [120, 26], [116, 23], [110, 20], [108, 21],
    [109, 12], [105, 9], [100, 13], [102, 5], [104, 1.3], [100, 5], [98, 16], [90, 22],
    [85, 20], [80, 13], [77, 8], [73, 19], [68, 23], [61, 25], [56, 26], [49, 30], [51, 24],
    [59, 22], [53, 16], [44, 13], [39, 21], [35, 30], [36, 36], [27, 37], [26, 41], [20, 40],
    [14, 45], [16, 40], [12, 42], [8, 44], [3, 42], [-5, 36], [-9, 38]
  ],
  // Japan
  [[130, 31], [134, 34], [140, 36], [141, 41], [145, 44], [141, 45], [139, 38], [135, 35], [130, 33], [130, 31]],
  // Taiwan
  [[120.2, 22.5], [121.5, 25.2], [121.9, 24.5], [120.9, 22.0], [120.2, 22.5]],
  // Sumatra & Java
  [[95, 5.5], [100, 1], [105, -5.8], [104, -6], [98, -1], [95, 5.5]],
  [[106, -6.2], [114, -7.8], [114, -8.5], [106, -7], [106, -6.2]],
  // Borneo
  [[109, 1], [117, 6.5], [119, 4], [116, -3.5], [110, -3], [109, 1]],
  // Philippines
  [[120, 18], [122.5, 18], [126, 7], [122, 7], [120, 14], [120, 18]],
  // UK
  [[-5, 50], [1, 51], [-2, 58], [-6, 56], [-5, 50]],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [15, 32], [25, 32], [33, 31], [38, 22],
    [43, 12], [51, 11], [41, -2], [40, -15], [33, -26], [28, -33], [18, -34], [14, -22],
    [12, -6], [9, 4], [2, 6], [-8, 5], [-16, 11], [-17, 15]
  ],
  // Madagascar
  [[44, -25], [49, -13], [50, -16], [47, -25], [44, -25]],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [142, -11], [146, -19], [153, -27],
    [150, -37], [140, -38], [132, -32], [122, -34], [115, -34], [113, -26], [114, -22]
  ],
  // New Zealand
  [[167, -46], [174, -41], [178, -37], [174, -35], [171, -43], [167, -46]],
  // North America
  [
    [-168, 66], [-156, 71], [-135, 69], [-110, 70], [-82, 68], [-64, 60], [-55, 52],
    [-66, 44], [-75, 35], [-81, 25], [-84, 30], [-97, 26], [-96, 19], [-87, 21], [-83, 10],
    [-78, 8], [-85, 11], [-93, 15], [-105, 20], [-117, 32], [-124, 42], [-130, 54],
    [-145, 60], [-162, 55], [-166, 61], [-168, 66]
  ],
  // Greenland
  [[-44, 60], [-22, 70], [-18, 81], [-52, 82], [-70, 77], [-53, 68], [-44, 60]],
  // South America
  [
    [-78, 9], [-72, 12], [-61, 10], [-50, 1], [-35, -6], [-39, -18], [-48, -26],
    [-58, -38], [-66, -45], [-68, -55], [-74, -52], [-72, -36], [-71, -18], [-81, -5],
    [-79, 2], [-78, 9]
  ]
];
