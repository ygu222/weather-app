const state = {
  unit: "C",
  datasets: {
    regions: null,
    climate: null,
    indices: null,
  },
  location: {
    lat: null,
    lon: null,
    accuracy: null,
    name: "",
    sido: null,
    sgg: null,
    dong: null,
    code: null,
    nx: null,
    ny: null,
    source: "GPS",
  },
  weatherData: null,
  airData: null,
  searchTimer: null,
};

const els = {
  body: document.body,
  datasetSummary: document.getElementById("dataset-summary"),
  citySearch: document.getElementById("city-search"),
  searchBtn: document.getElementById("search-btn"),
  searchResults: document.getElementById("search-results"),
  locateBtn: document.getElementById("locate-btn"),
  unitToggle: document.getElementById("unit-toggle"),
  refreshBtn: document.getElementById("refresh-btn"),
  selectSido: document.getElementById("select-sido"),
  selectSgg: document.getElementById("select-sgg"),
  selectDong: document.getElementById("select-dong"),
  applyRegionBtn: document.getElementById("apply-region-btn"),
  statusBanner: document.getElementById("status-banner"),
  statusSpinner: document.getElementById("status-spinner"),
  statusText: document.getElementById("status-text"),
  quickCities: document.getElementById("quick-cities"),
  weatherMain: document.getElementById("weather-main"),
  locationName: document.getElementById("location-name"),
  locationSource: document.getElementById("location-source"),
  locationMeta: document.getElementById("location-meta"),
  locationCoords: document.getElementById("location-coords"),
  updatedAt: document.getElementById("updated-at"),
  currentIcon: document.getElementById("current-icon"),
  currentTemp: document.getElementById("current-temp"),
  currentUnit: document.getElementById("current-unit"),
  weatherDesc: document.getElementById("weather-desc"),
  feelsLike: document.getElementById("feels-like"),
  todayRange: document.getElementById("today-range"),
  metricHumidity: document.getElementById("metric-humidity"),
  metricHumidityNote: document.getElementById("metric-humidity-note"),
  metricWind: document.getElementById("metric-wind"),
  metricWindDir: document.getElementById("metric-wind-dir"),
  metricPrecip: document.getElementById("metric-precip"),
  metricPrecipProb: document.getElementById("metric-precip-prob"),
  metricUv: document.getElementById("metric-uv"),
  metricUvNote: document.getElementById("metric-uv-note"),
  metricPressure: document.getElementById("metric-pressure"),
  metricSun: document.getElementById("metric-sun"),
  airOverallBadge: document.getElementById("air-overall-badge"),
  airPm10: document.getElementById("air-pm10"),
  airPm10Grade: document.getElementById("air-pm10-grade"),
  airPm25: document.getElementById("air-pm25"),
  airPm25Grade: document.getElementById("air-pm25-grade"),
  airO3: document.getElementById("air-o3"),
  airO3Grade: document.getElementById("air-o3-grade"),
  airNo2: document.getElementById("air-no2"),
  airAdvice: document.getElementById("air-advice"),
  outfitLabel: document.getElementById("outfit-label"),
  outfitItems: document.getElementById("outfit-items"),
  outfitTip: document.getElementById("outfit-tip"),
  uvAdvice: document.getElementById("uv-advice"),
  climateTitle: document.getElementById("climate-title"),
  climateDiffBadge: document.getElementById("climate-diff-badge"),
  climateCompareText: document.getElementById("climate-compare-text"),
  climatePrecipText: document.getElementById("climate-precip-text"),
  climateBars: document.getElementById("climate-bars"),
  hourlyList: document.getElementById("hourly-list"),
  dailyList: document.getElementById("daily-list"),
};

const WMO_CODES = {
  0: { label: "맑음", icon: "clear", theme: "clear" },
  1: { label: "대체로 맑음", icon: "partly", theme: "clear" },
  2: { label: "구름 조금", icon: "partly", theme: "cloudy" },
  3: { label: "흐림", icon: "cloudy", theme: "cloudy" },
  45: { label: "안개", icon: "fog", theme: "cloudy" },
  48: { label: "서리 안개", icon: "fog", theme: "cloudy" },
  51: { label: "가벼운 이슬비", icon: "rain", theme: "rain" },
  53: { label: "이슬비", icon: "rain", theme: "rain" },
  55: { label: "짙은 이슬비", icon: "rain", theme: "rain" },
  56: { label: "얼어붙는 이슬비", icon: "rain", theme: "rain" },
  57: { label: "강한 얼어붙는 이슬비", icon: "rain", theme: "rain" },
  61: { label: "약한 비", icon: "rain", theme: "rain" },
  63: { label: "비", icon: "rain", theme: "rain" },
  65: { label: "강한 비", icon: "heavy-rain", theme: "rain" },
  66: { label: "약한 어는 비", icon: "rain", theme: "rain" },
  67: { label: "강한 어는 비", icon: "heavy-rain", theme: "rain" },
  71: { label: "약한 눈", icon: "snow", theme: "snow" },
  73: { label: "눈", icon: "snow", theme: "snow" },
  75: { label: "강한 눈", icon: "snow", theme: "snow" },
  77: { label: "싸락눈", icon: "snow", theme: "snow" },
  80: { label: "약한 소나기", icon: "rain", theme: "rain" },
  81: { label: "소나기", icon: "heavy-rain", theme: "rain" },
  82: { label: "강한 소나기", icon: "heavy-rain", theme: "rain" },
  85: { label: "약한 눈 소나기", icon: "snow", theme: "snow" },
  86: { label: "강한 눈 소나기", icon: "snow", theme: "snow" },
  95: { label: "뇌우", icon: "storm", theme: "storm" },
  96: { label: "우박 동반 뇌우", icon: "storm", theme: "storm" },
  99: { label: "강한 우박 동반 뇌우", icon: "storm", theme: "storm" },
};

function getWeatherInfo(code, isDay = 1) {
  const base = WMO_CODES[code] || { label: "알 수 없음", icon: "cloudy", theme: "cloudy" };
  let themeClass = `theme-${base.theme}`;
  if (base.theme === "clear") {
    themeClass = isDay ? "theme-clear-day" : "theme-clear-night";
  }
  return { ...base, themeClass, isDay: Boolean(isDay) };
}

function getWeatherSvg(iconType, isDay = true) {
  const sunOrMoon = isDay
    ? `<circle cx="32" cy="32" r="12" fill="#FDE047"/>
       <g stroke="#FDE047" stroke-width="3" stroke-linecap="round">
         <line x1="32" y1="8" x2="32" y2="14"/>
         <line x1="32" y1="50" x2="32" y2="56"/>
         <line x1="8" y1="32" x2="14" y2="32"/>
         <line x1="50" y1="32" x2="56" y2="32"/>
         <line x1="15" y1="15" x2="19" y2="19"/>
         <line x1="45" y1="45" x2="49" y2="49"/>
         <line x1="49" y1="15" x2="45" y2="19"/>
         <line x1="19" y1="45" x2="15" y2="49"/>
       </g>`
    : `<path d="M40 16a15 15 0 1 0 10 26 13 13 0 0 1-10-26Z" fill="#FEF08A"/>`;

  const cloudShape = `<path d="M20 46h26a10 10 0 0 0 2-19.8A13 13 0 0 0 22.8 23 9.5 9.5 0 0 0 20 46Z" fill="#F8FAFC"/>`;

  switch (iconType) {
    case "clear":
      return `<svg viewBox="0 0 64 64" fill="none">${sunOrMoon}</svg>`;
    case "partly":
      return `<svg viewBox="0 0 64 64" fill="none"><g transform="translate(8,-6) scale(0.75)">${sunOrMoon}</g>${cloudShape}</svg>`;
    case "cloudy":
      return `<svg viewBox="0 0 64 64" fill="none"><path d="M24 38h22a8 8 0 0 0 1.5-15.8A10.5 10.5 0 0 0 27 20a8 8 0 0 0-3 18Z" fill="#CBD5E1" opacity="0.85"/>${cloudShape}</svg>`;
    case "fog":
      return `<svg viewBox="0 0 64 64" fill="none"><path d="M18 36h28a9 9 0 0 0 1.5-17.8A12 12 0 0 0 24 16a8.5 8.5 0 0 0-6 20Z" fill="#E2E8F0"/><g stroke="#E2E8F0" stroke-width="3" stroke-linecap="round"><line x1="14" y1="44" x2="50" y2="44"/><line x1="18" y1="51" x2="46" y2="51"/></g></svg>`;
    case "rain":
    case "heavy-rain":
      return `<svg viewBox="0 0 64 64" fill="none"><path d="M18 40h28a9 9 0 0 0 1.5-17.8A12 12 0 0 0 24 20a8.5 8.5 0 0 0-6 20Z" fill="#E2E8F0"/><g stroke="#7DD3FC" stroke-width="3" stroke-linecap="round"><line x1="22" y1="46" x2="19" y2="55"/><line x1="32" y1="46" x2="29" y2="55"/><line x1="42" y1="46" x2="39" y2="55"/></g></svg>`;
    case "snow":
      return `<svg viewBox="0 0 64 64" fill="none"><path d="M18 40h28a9 9 0 0 0 1.5-17.8A12 12 0 0 0 24 20a8.5 8.5 0 0 0-6 20Z" fill="#F8FAFC"/><g fill="#E0F2FE"><circle cx="22" cy="49" r="2.8"/><circle cx="32" cy="52" r="2.8"/><circle cx="42" cy="49" r="2.8"/></g></svg>`;
    case "storm":
      return `<svg viewBox="0 0 64 64" fill="none"><path d="M18 38h28a9 9 0 0 0 1.5-17.8A12 12 0 0 0 24 18a8.5 8.5 0 0 0-6 20Z" fill="#CBD5E1"/><polygon points="34,38 26,50 32,50 29,60 40,46 34,46" fill="#FACC15"/></svg>`;
    default:
      return `<svg viewBox="0 0 64 64" fill="none">${cloudShape}</svg>`;
  }
}

function showStatus(message, { loading = false, isError = false, showQuickCities = false } = {}) {
  els.statusBanner.classList.remove("hidden", "error");
  if (isError) els.statusBanner.classList.add("error");
  els.statusSpinner.classList.toggle("hidden", !loading);
  els.quickCities.classList.toggle("hidden", !showQuickCities);
  els.statusText.textContent = message;
}

function hideStatus() {
  els.statusBanner.classList.add("hidden");
}

function formatTemp(celsius) {
  if (celsius === null || celsius === undefined || Number.isNaN(celsius)) return "--";
  const value = state.unit === "F" ? (celsius * 9) / 5 + 32 : celsius;
  return Math.round(value);
}

function formatTempDecimal(celsius) {
  if (celsius === null || celsius === undefined || Number.isNaN(celsius)) return "--";
  const value = state.unit === "F" ? (celsius * 9) / 5 + 32 : celsius;
  return value.toFixed(1);
}

function formatWindDirection(deg) {
  if (deg === null || deg === undefined) return "정보 없음";
  const dirs = ["북", "북동", "동", "남동", "남", "남서", "서", "북서"];
  const idx = Math.round(((deg % 360) / 45)) % 8;
  return `${dirs[idx]}풍 (${Math.round(deg)}°)`;
}

function getHumidityNote(humidity) {
  if (humidity < 30) return "건조함";
  if (humidity <= 60) return "쾌적함";
  if (humidity <= 75) return "다소 습함";
  return "매우 습함";
}

function formatClockTime(isoString) {
  if (!isoString) return "--:--";
  const timePart = isoString.split("T")[1];
  return timePart ? timePart.slice(0, 5) : "--:--";
}

function formatDayLabel(isoDate, index) {
  if (index === 0) return "오늘";
  if (index === 1) return "내일";
  const date = new Date(`${isoDate}T00:00:00`);
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  return `${date.getMonth() + 1}/${date.getDate()} (${weekdays[date.getDay()]})`;
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function isInsideKorea(lat, lon) {
  return lat >= 32.5 && lat <= 39.0 && lon >= 124.0 && lon <= 132.0;
}

function findNearestKoreanDong(lat, lon) {
  const dongs = state.datasets.regions?.dongs;
  if (!dongs || dongs.length === 0) return null;

  let best = null;
  let bestDist = Infinity;
  for (let i = 0; i < dongs.length; i += 1) {
    const d = dongs[i];
    const dist = haversineKm(lat, lon, d.lat, d.lon);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return best ? { ...best, distanceKm: bestDist } : null;
}

function formatAccuracy(meters) {
  if (meters === null || meters === undefined || Number.isNaN(meters)) return "";
  if (meters >= 1000) return ` · 추정 오차 ±${(meters / 1000).toFixed(1)}km`;
  return ` · 추정 오차 ±${Math.round(meters)}m`;
}

function matchThresholdRule(value, rules) {
  if (!rules || value === null || value === undefined || Number.isNaN(value)) {
    return { grade: "정보 없음", level: "moderate", advice: "" };
  }
  return rules.find((r) => value <= r.max) || rules[rules.length - 1];
}

async function loadBundledDatasets() {
  try {
    const [regionsRes, climateRes, indicesRes] = await Promise.all([
      fetch("data/korea-regions.json"),
      fetch("data/korea-climate-normals.json"),
      fetch("data/living-indices.json"),
    ]);

    if (!regionsRes.ok || !climateRes.ok || !indicesRes.ok) {
      throw new Error("적재 데이터 파일을 불러오지 못했습니다.");
    }

    const [regions, climate, indices] = await Promise.all([
      regionsRes.json(),
      climateRes.json(),
      indicesRes.json(),
    ]);

    state.datasets.regions = regions;
    state.datasets.climate = climate;
    state.datasets.indices = indices;

    els.datasetSummary.textContent =
      `공식 행정구역 ${regions.meta.dongCount.toLocaleString()}동 · ` +
      `${climate.meta.sidoCount}개 시·도 5년 평년기후 · 생활기상 기준표 적재 완료`;

    initRegionPicker();
  } catch (err) {
    els.datasetSummary.textContent = `적재 데이터 로드 실패: ${err.message}`;
  }
}

function initRegionPicker() {
  const regions = state.datasets.regions;
  if (!regions) return;

  const sidos = [...regions.sidos].sort((a, b) => a.sido.localeCompare(b.sido, "ko"));
  els.selectSido.innerHTML = '<option value="">시·도 선택</option>';
  sidos.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s.sido;
    opt.textContent = s.sido;
    els.selectSido.appendChild(opt);
  });
}

function populateSggSelect(sidoName) {
  const regions = state.datasets.regions;
  els.selectSgg.innerHTML = '<option value="">시·군·구 선택</option>';
  els.selectDong.innerHTML = '<option value="">읍·면·동 선택</option>';
  els.selectDong.disabled = true;

  if (!sidoName || !regions) {
    els.selectSgg.disabled = true;
    els.applyRegionBtn.disabled = true;
    return;
  }

  const sggs = regions.sggs
    .filter((item) => item.sido === sidoName)
    .sort((a, b) => a.sgg.localeCompare(b.sgg, "ko"));

  sggs.forEach((item) => {
    const opt = document.createElement("option");
    opt.value = item.sgg;
    opt.textContent = item.sgg;
    els.selectSgg.appendChild(opt);
  });

  els.selectSgg.disabled = false;
  els.applyRegionBtn.disabled = false;
}

function populateDongSelect(sidoName, sggName) {
  const regions = state.datasets.regions;
  els.selectDong.innerHTML = '<option value="">읍·면·동 선택</option>';

  if (!sidoName || !sggName || !regions) {
    els.selectDong.disabled = true;
    return;
  }

  const dongs = regions.dongs
    .filter((item) => item.sido === sidoName && item.sgg === sggName)
    .sort((a, b) => a.dong.localeCompare(b.dong, "ko"));

  dongs.forEach((item) => {
    const opt = document.createElement("option");
    opt.value = item.dong;
    opt.textContent = item.dong;
    els.selectDong.appendChild(opt);
  });

  els.selectDong.disabled = false;
}

function syncRegionPicker(sido, sgg, dong) {
  if (!state.datasets.regions || !sido) return;
  els.selectSido.value = sido;
  populateSggSelect(sido);
  if (sgg) {
    els.selectSgg.value = sgg;
    populateDongSelect(sido, sgg);
    if (dong) {
      els.selectDong.value = dong;
    }
  }
}

async function reverseGeocodeOverseas(lat, lon) {
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
    lat
  )}&longitude=${encodeURIComponent(lon)}&localityLanguage=ko`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Reverse geocode failed");
    const data = await res.json();
    const parts = [data.city || data.principalSubdivision, data.locality]
      .filter(Boolean)
      .filter((item, idx, arr) => arr.indexOf(item) === idx);
    if (parts.length > 0) return parts.join(" ");
    if (data.countryName) return data.countryName;
  } catch {
    // 좌표 폴백
  }
  return `내 위치 (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`;
}

async function loadWeatherForLocation(locConfig) {
  showStatus("기상 및 대기질 정보를 불러오는 중입니다...", { loading: true });

  const { lat, lon } = locConfig;
  const forecastUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}` +
    `&longitude=${encodeURIComponent(lon)}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure` +
    `&hourly=temperature_2m,weather_code,precipitation_probability,is_day` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max` +
    `&timezone=auto&forecast_days=7`;

  const airUrl =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${encodeURIComponent(lat)}` +
    `&longitude=${encodeURIComponent(lon)}` +
    `&current=pm10,pm2_5,ozone,nitrogen_dioxide&timezone=auto`;

  try {
    const [weatherRes, airRes] = await Promise.all([
      fetch(forecastUrl),
      fetch(airUrl).catch(() => null),
    ]);

    if (!weatherRes.ok) {
      throw new Error(`날씨 API 응답 오류 (${weatherRes.status})`);
    }

    const weatherData = await weatherRes.json();
    let airData = null;
    if (airRes && airRes.ok) {
      airData = await airRes.json();
    }

    state.location = { ...locConfig };
    state.weatherData = weatherData;
    state.airData = airData;

    if (locConfig.sido) {
      syncRegionPicker(locConfig.sido, locConfig.sgg, locConfig.dong);
    }

    renderAll();
    hideStatus();
  } catch (err) {
    showStatus(`데이터를 가져오지 못했습니다: ${err.message}`, {
      isError: true,
      showQuickCities: true,
    });
  }
}

function renderAll() {
  const data = state.weatherData;
  if (!data || !data.current) return;

  const { current, hourly, daily } = data;
  const info = getWeatherInfo(current.weather_code, current.is_day);

  els.body.className = info.themeClass;
  els.weatherMain.classList.remove("hidden");

  els.locationName.textContent = state.location.name;
  els.locationSource.textContent = state.location.source;

  if (state.location.code && state.location.nx !== null) {
    els.locationMeta.textContent = `행정코드 ${state.location.code} · 기상청 격자 (X:${state.location.nx}, Y:${state.location.ny})`;
  } else if (state.location.nx !== null) {
    els.locationMeta.textContent = `기상청 격자 (X:${state.location.nx}, Y:${state.location.ny})`;
  } else {
    els.locationMeta.textContent = "해외 위치";
  }

  els.locationCoords.textContent =
    `위도 ${state.location.lat.toFixed(4)}° · 경도 ${state.location.lon.toFixed(4)}°` +
    formatAccuracy(state.location.accuracy);

  els.updatedAt.textContent = `업데이트: ${new Date().toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;

  els.currentIcon.innerHTML = getWeatherSvg(info.icon, info.isDay);
  els.currentTemp.textContent = formatTemp(current.temperature_2m);
  els.currentUnit.textContent = `°${state.unit}`;
  els.weatherDesc.textContent = info.label;
  els.feelsLike.textContent = `체감 ${formatTemp(current.apparent_temperature)}°${state.unit}`;

  const todayMax = daily.temperature_2m_max[0];
  const todayMin = daily.temperature_2m_min[0];
  els.todayRange.textContent = `최고 ${formatTemp(todayMax)}° / 최저 ${formatTemp(todayMin)}°`;

  // Metrics
  els.metricHumidity.textContent = `${Math.round(current.relative_humidity_2m)}%`;
  els.metricHumidityNote.textContent = getHumidityNote(current.relative_humidity_2m);

  els.metricWind.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  els.metricWindDir.textContent = formatWindDirection(current.wind_direction_10m);

  const todayPrecipProb = daily.precipitation_probability_max?.[0] ?? 0;
  els.metricPrecip.textContent = `${current.precipitation.toFixed(1)} mm`;
  els.metricPrecipProb.textContent = `오늘 최대 강수확률 ${todayPrecipProb}%`;

  const todayUv = daily.uv_index_max?.[0] ?? 0;
  const uvRule = matchThresholdRule(todayUv, state.datasets.indices?.uvIndex);
  els.metricUv.textContent = todayUv.toFixed(1);
  els.metricUvNote.textContent = uvRule.grade;

  els.metricPressure.textContent = `${Math.round(current.surface_pressure)} hPa`;
  els.metricSun.textContent = `${formatClockTime(daily.sunrise?.[0])} / ${formatClockTime(daily.sunset?.[0])}`;

  renderAirQuality();
  renderLivingGuides(current.temperature_2m, uvRule);
  renderClimateNormals(current.temperature_2m);
  renderHourly(hourly, current.time);
  renderDaily(daily);
}

function setGradePill(el, rule) {
  el.textContent = rule.grade;
  el.classList.remove("good", "moderate", "bad", "very-bad");
  if (rule.level) el.classList.add(rule.level);
}

function renderAirQuality() {
  const air = state.airData?.current;
  const rules = state.datasets.indices?.airQuality;
  if (!air || !rules) {
    els.airOverallBadge.textContent = "대기질 정보 없음";
    els.airAdvice.textContent = "대기질 관측 데이터를 불러오지 못했습니다.";
    return;
  }

  const pm10Rule = matchThresholdRule(air.pm10, rules.pm10);
  const pm25Rule = matchThresholdRule(air.pm2_5, rules.pm25);
  const o3Rule = matchThresholdRule(air.ozone, rules.ozone);

  els.airPm10.textContent = `${air.pm10.toFixed(1)} ㎍/㎥`;
  els.airPm25.textContent = `${air.pm2_5.toFixed(1)} ㎍/㎥`;
  els.airO3.textContent = `${air.ozone.toFixed(1)} ㎍/㎥`;
  els.airNo2.textContent = `${air.nitrogen_dioxide.toFixed(1)} ㎍/㎥`;

  setGradePill(els.airPm10Grade, pm10Rule);
  setGradePill(els.airPm25Grade, pm25Rule);
  setGradePill(els.airO3Grade, o3Rule);

  const severity = { good: 1, moderate: 2, bad: 3, "very-bad": 4 };
  const worst = [pm10Rule, pm25Rule, o3Rule].sort(
    (a, b) => (severity[b.level] || 0) - (severity[a.level] || 0)
  )[0];
  setGradePill(els.airOverallBadge, worst);
  els.airAdvice.textContent = pm25Rule.advice || pm10Rule.advice || "대기질 상태를 확인하세요.";
}

function renderLivingGuides(tempC, uvRule) {
  const outfits = state.datasets.indices?.outfitByTemp;
  if (!outfits) return;

  const matched =
    outfits.find((item) => tempC >= item.min && tempC <= item.max) || outfits[outfits.length - 1];
  els.outfitLabel.textContent = matched.label;
  els.outfitItems.textContent = matched.items;
  els.outfitTip.textContent = `생활 팁: ${matched.tip}`;
  els.uvAdvice.textContent = `자외선(${uvRule.grade}): ${uvRule.advice || ""}`;
}

function renderClimateNormals(currentTempC) {
  const climate = state.datasets.climate;
  const sido = state.location.sido;
  els.climateBars.innerHTML = "";

  if (!climate || !sido || !climate.bySido?.[sido]) {
    els.climateTitle.textContent = "평년 기후 비교 (대한민국 시·도 선택 시 표시)";
    els.climateDiffBadge.textContent = "해외/미매칭";
    els.climateCompareText.textContent = "대한민국 행정구역을 선택하면 해당 시·도의 5년(2021~2025) 평년 기후와 비교합니다.";
    els.climatePrecipText.textContent = "";
    return;
  }

  const monthNum = new Date().getMonth() + 1;
  const monthlyMap = climate.bySido[sido];
  const thisMonth = monthlyMap[String(monthNum)];

  els.climateTitle.textContent = `${sido} ${monthNum}월 평년 기후 비교 (2021~2025 5년 평균)`;

  const diffC = currentTempC - thisMonth.tempMean;
  const diffDisplay = state.unit === "F" ? (diffC * 9) / 5 : diffC;
  const absDiff = Math.abs(diffDisplay).toFixed(1);
  const signWord = diffC >= 0 ? "높음" : "낮음";

  els.climateDiffBadge.textContent = `평년 대비 ${diffC >= 0 ? "+" : "-"}${absDiff}°${state.unit}`;
  els.climateCompareText.textContent =
    `${sido} ${monthNum}월 평년 평균 기온은 ${formatTempDecimal(thisMonth.tempMean)}°${state.unit} ` +
    `(평균 최고 ${formatTempDecimal(thisMonth.tempMax)}° / 최저 ${formatTempDecimal(thisMonth.tempMin)}°)이며, ` +
    `현재 기온은 평년보다 ${absDiff}°${state.unit} ${signWord} 상태입니다.`;
  els.climatePrecipText.textContent = `${monthNum}월 평균 강수량: ${thisMonth.precipMean} mm`;

  const temps = [];
  for (let m = 1; m <= 12; m += 1) {
    temps.push(monthlyMap[String(m)].tempMean);
  }
  const minT = Math.min(...temps);
  const maxT = Math.max(...temps);
  const span = Math.max(maxT - minT, 1);

  for (let m = 1; m <= 12; m += 1) {
    const mData = monthlyMap[String(m)];
    const col = document.createElement("div");
    col.className = `climate-col${m === monthNum ? " current" : ""}`;

    const tLabel = document.createElement("span");
    tLabel.className = "climate-col-temp";
    tLabel.textContent = `${formatTemp(mData.tempMean)}°`;

    const barWrap = document.createElement("div");
    barWrap.className = "climate-col-bar-wrap";
    const bar = document.createElement("div");
    bar.className = "climate-col-bar";
    const pct = Math.max(((mData.tempMean - minT) / span) * 85 + 15, 12);
    bar.style.height = `${pct}%`;
    barWrap.appendChild(bar);

    const mLabel = document.createElement("span");
    mLabel.className = "climate-col-month";
    mLabel.textContent = `${m}월`;

    col.append(tLabel, barWrap, mLabel);
    els.climateBars.appendChild(col);
  }
}

function renderHourly(hourly, currentTimeIso) {
  els.hourlyList.innerHTML = "";
  const currentHourPrefix = currentTimeIso ? currentTimeIso.slice(0, 13) : "";
  let startIndex = hourly.time.findIndex((t) => t.startsWith(currentHourPrefix));
  if (startIndex < 0) startIndex = 0;

  const sliceEnd = Math.min(startIndex + 24, hourly.time.length);
  for (let i = startIndex; i < sliceEnd; i += 1) {
    const item = document.createElement("div");
    item.className = `hour-item${i === startIndex ? " now" : ""}`;

    const timeEl = document.createElement("span");
    timeEl.className = "hour-time";
    timeEl.textContent = i === startIndex ? "지금" : `${hourly.time[i].slice(11, 13)}시`;

    const hourInfo = getWeatherInfo(hourly.weather_code[i], hourly.is_day[i]);
    const iconEl = document.createElement("div");
    iconEl.className = "hour-icon";
    iconEl.innerHTML = getWeatherSvg(hourInfo.icon, hourInfo.isDay);

    const tempEl = document.createElement("span");
    tempEl.className = "hour-temp";
    tempEl.textContent = `${formatTemp(hourly.temperature_2m[i])}°`;

    const rainEl = document.createElement("span");
    rainEl.className = "hour-rain";
    const prob = hourly.precipitation_probability?.[i] ?? 0;
    rainEl.textContent = prob > 0 ? `💧 ${prob}%` : "";

    item.append(timeEl, iconEl, tempEl, rainEl);
    els.hourlyList.appendChild(item);
  }
}

function renderDaily(daily) {
  els.dailyList.innerHTML = "";
  const globalMin = Math.min(...daily.temperature_2m_min);
  const globalMax = Math.max(...daily.temperature_2m_max);
  const span = Math.max(globalMax - globalMin, 1);

  daily.time.forEach((dateStr, idx) => {
    const row = document.createElement("div");
    row.className = "daily-row";

    const dayName = document.createElement("span");
    dayName.className = "day-name";
    dayName.textContent = formatDayLabel(dateStr, idx);

    const dayInfo = getWeatherInfo(daily.weather_code[idx], 1);
    const iconEl = document.createElement("div");
    iconEl.className = "day-icon";
    iconEl.innerHTML = getWeatherSvg(dayInfo.icon, true);

    const rainEl = document.createElement("span");
    rainEl.className = "day-rain";
    const rainProb = daily.precipitation_probability_max?.[idx] ?? 0;
    rainEl.textContent = rainProb > 0 ? `💧 ${rainProb}%` : "—";

    const minC = daily.temperature_2m_min[idx];
    const maxC = daily.temperature_2m_max[idx];

    const minEl = document.createElement("span");
    minEl.className = "day-min";
    minEl.textContent = `${formatTemp(minC)}°`;

    const barTrack = document.createElement("div");
    barTrack.className = "temp-bar-track";
    const barFill = document.createElement("div");
    barFill.className = "temp-bar-fill";
    const leftPct = ((minC - globalMin) / span) * 100;
    const widthPct = Math.max(((maxC - minC) / span) * 100, 6);
    barFill.style.left = `${leftPct}%`;
    barFill.style.width = `${widthPct}%`;
    barTrack.appendChild(barFill);

    const maxEl = document.createElement("span");
    maxEl.className = "day-max";
    maxEl.textContent = `${formatTemp(maxC)}°`;

    row.append(dayName, iconEl, rainEl, minEl, barTrack, maxEl);
    els.dailyList.appendChild(row);
  });
}

async function handleCoordinatesFromGps(lat, lon, accuracy) {
  if (isInsideKorea(lat, lon) && state.datasets.regions) {
    const nearest = findNearestKoreanDong(lat, lon);
    if (nearest) {
      const displayName =
        nearest.sgg === nearest.sido
          ? `${nearest.sido} ${nearest.dong}`
          : `${nearest.sido} ${nearest.sgg} ${nearest.dong}`;

      await loadWeatherForLocation({
        lat,
        lon,
        accuracy,
        name: displayName,
        sido: nearest.sido,
        sgg: nearest.sgg,
        dong: nearest.dong,
        code: nearest.code,
        nx: nearest.nx,
        ny: nearest.ny,
        source: "GPS · 공식 행정동 매칭",
      });
      return;
    }
  }

  const overseasName = await reverseGeocodeOverseas(lat, lon);
  await loadWeatherForLocation({
    lat,
    lon,
    accuracy,
    name: overseasName,
    sido: null,
    sgg: null,
    dong: null,
    code: null,
    nx: null,
    ny: null,
    source: "GPS 내 위치",
  });
}

function requestCurrentLocation() {
  if (!("geolocation" in navigator)) {
    showStatus("이 브라우저는 위치 정보(Geolocation)를 지원하지 않습니다. 상단 행정구역을 선택하세요.", {
      isError: true,
      showQuickCities: true,
    });
    return;
  }

  showStatus("현재 위치(정밀 GPS/Wi-Fi) 좌표를 확인하고 있습니다...", { loading: true });

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude, accuracy } = position.coords;
      handleCoordinatesFromGps(latitude, longitude, accuracy);
    },
    (error) => {
      const messages = {
        1: "위치 권한이 거부되었습니다. 위 행정구역 선택기 또는 검색창에서 지역을 선택해 주세요.",
        2: "현재 위치 정보를 확인할 수 없습니다. 위 행정구역 선택기에서 지역을 선택해 주세요.",
        3: "위치 확인 시간이 초과되었습니다. 다시 시도하거나 행정구역을 선택해 주세요.",
      };
      showStatus(messages[error.code] || "위치 정보를 가져오지 못했습니다.", {
        isError: true,
        showQuickCities: true,
      });
    },
    {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 60000,
    }
  );
}

function searchOfficialKoreaRegions(query) {
  const regions = state.datasets.regions;
  if (!regions) return [];

  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return [];

  const matches = [];

  regions.sidos.forEach((s) => {
    const label = s.sido;
    const lower = label.toLowerCase();
    if (tokens.every((t) => lower.includes(t))) {
      matches.push({
        score: lower.startsWith(tokens[0]) ? 100 : 80,
        title: label,
        sub: "시·도",
        loc: {
          lat: s.lat,
          lon: s.lon,
          accuracy: null,
          name: label,
          sido: s.sido,
          sgg: null,
          dong: null,
          code: null,
          nx: s.nx,
          ny: s.ny,
          source: "공식 행정구역",
        },
      });
    }
  });

  regions.sggs.forEach((g) => {
    const full = g.sgg === g.sido ? g.sido : `${g.sido} ${g.sgg}`;
    const lower = full.toLowerCase();
    if (tokens.every((t) => lower.includes(t))) {
      const sggLower = g.sgg.toLowerCase();
      matches.push({
        score: sggLower.startsWith(tokens[0]) ? 95 : 75,
        title: full,
        sub: "시·군·구",
        loc: {
          lat: g.lat,
          lon: g.lon,
          accuracy: null,
          name: full,
          sido: g.sido,
          sgg: g.sgg,
          dong: null,
          code: null,
          nx: g.nx,
          ny: g.ny,
          source: "공식 행정구역",
        },
      });
    }
  });

  regions.dongs.forEach((d) => {
    const full = d.sgg === d.sido ? `${d.sido} ${d.dong}` : `${d.sido} ${d.sgg} ${d.dong}`;
    const lower = full.toLowerCase();
    if (tokens.every((t) => lower.includes(t))) {
      const dongLower = d.dong.toLowerCase();
      matches.push({
        score: dongLower.startsWith(tokens[0]) ? 90 : 60,
        title: full,
        sub: `격자 ${d.nx},${d.ny}`,
        loc: {
          lat: d.lat,
          lon: d.lon,
          accuracy: null,
          name: full,
          sido: d.sido,
          sgg: d.sgg,
          dong: d.dong,
          code: d.code,
          nx: d.nx,
          ny: d.ny,
          source: "공식 행정구역",
        },
      });
    }
  });

  matches.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, "ko"));
  return matches.slice(0, 12);
}

async function searchLocations(query, allowGlobalFallback = false) {
  const trimmed = query.trim();
  if (!trimmed) {
    els.searchResults.classList.add("hidden");
    els.searchResults.innerHTML = "";
    return;
  }

  const localMatches = searchOfficialKoreaRegions(trimmed);
  if (localMatches.length > 0 || !allowGlobalFallback) {
    renderSearchResults(localMatches, trimmed);
    return;
  }

  // 한국 행정구역에 없는 해외 도시 검색 시 Open-Meteo 지오코딩 폴백
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      trimmed
    )}&count=5&language=ko&format=json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Global search failed");
    const data = await res.json();
    const globalMatches = (data.results || []).map((place) => ({
      title: place.name,
      sub: [place.admin1, place.country].filter(Boolean).join(", "),
      loc: {
        lat: place.latitude,
        lon: place.longitude,
        accuracy: null,
        name: place.admin1 && place.admin1 !== place.name ? `${place.name} (${place.admin1})` : place.name,
        sido: null,
        sgg: null,
        dong: null,
        code: null,
        nx: null,
        ny: null,
        source: "해외 도시 검색",
      },
    }));
    renderSearchResults(globalMatches, trimmed);
  } catch {
    renderSearchResults([], trimmed);
  }
}

function renderSearchResults(results, query) {
  els.searchResults.innerHTML = "";

  if (results.length === 0) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = `"${query}" 국내 행정구역 없음 — 해외 도시로 검색`;
    btn.addEventListener("click", () => searchLocations(query, true));
    li.appendChild(btn);
    els.searchResults.appendChild(li);
    els.searchResults.classList.remove("hidden");
    return;
  }

  results.forEach((item) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";

    const nameSpan = document.createElement("span");
    nameSpan.textContent = item.title;

    const subSpan = document.createElement("span");
    subSpan.className = "region-sub";
    subSpan.textContent = item.sub;

    btn.append(nameSpan, subSpan);
    btn.addEventListener("click", () => {
      els.searchResults.classList.add("hidden");
      els.citySearch.value = item.title;
      loadWeatherForLocation(item.loc);
    });

    li.appendChild(btn);
    els.searchResults.appendChild(li);
  });

  els.searchResults.classList.remove("hidden");
}

function applyDropdownRegion() {
  const regions = state.datasets.regions;
  if (!regions) return;

  const sido = els.selectSido.value;
  const sgg = els.selectSgg.value;
  const dong = els.selectDong.value;
  if (!sido) return;

  if (dong) {
    const match = regions.dongs.find(
      (d) => d.sido === sido && d.sgg === sgg && d.dong === dong
    );
    if (match) {
      const name = match.sgg === match.sido ? `${match.sido} ${match.dong}` : `${match.sido} ${match.sgg} ${match.dong}`;
      loadWeatherForLocation({
        lat: match.lat,
        lon: match.lon,
        accuracy: null,
        name,
        sido: match.sido,
        sgg: match.sgg,
        dong: match.dong,
        code: match.code,
        nx: match.nx,
        ny: match.ny,
        source: "행정구역 선택",
      });
      return;
    }
  }

  if (sgg) {
    const match = regions.sggs.find((g) => g.sido === sido && g.sgg === sgg);
    if (match) {
      const name = match.sgg === match.sido ? match.sido : `${match.sido} ${match.sgg}`;
      loadWeatherForLocation({
        lat: match.lat,
        lon: match.lon,
        accuracy: null,
        name,
        sido: match.sido,
        sgg: match.sgg,
        dong: null,
        code: null,
        nx: match.nx,
        ny: match.ny,
        source: "행정구역 선택",
      });
      return;
    }
  }

  const sidoMatch = regions.sidos.find((s) => s.sido === sido);
  if (sidoMatch) {
    loadWeatherForLocation({
      lat: sidoMatch.lat,
      lon: sidoMatch.lon,
      accuracy: null,
      name: sidoMatch.sido,
      sido: sidoMatch.sido,
      sgg: null,
      dong: null,
      code: null,
      nx: sidoMatch.nx,
      ny: sidoMatch.ny,
      source: "행정구역 선택",
    });
  }
}

function bindEvents() {
  els.locateBtn.addEventListener("click", requestCurrentLocation);

  els.refreshBtn.addEventListener("click", () => {
    if (state.location.lat !== null && state.location.lon !== null) {
      loadWeatherForLocation(state.location);
    } else {
      requestCurrentLocation();
    }
  });

  els.unitToggle.addEventListener("click", () => {
    state.unit = state.unit === "C" ? "F" : "C";
    els.unitToggle.textContent = `°${state.unit}`;
    renderAll();
  });

  els.selectSido.addEventListener("change", (e) => {
    populateSggSelect(e.target.value);
  });

  els.selectSgg.addEventListener("change", (e) => {
    populateDongSelect(els.selectSido.value, e.target.value);
  });

  els.selectDong.addEventListener("change", () => {
    if (els.selectDong.value) applyDropdownRegion();
  });

  els.applyRegionBtn.addEventListener("click", applyDropdownRegion);

  els.citySearch.addEventListener("input", (e) => {
    clearTimeout(state.searchTimer);
    const val = e.target.value;
    if (!val.trim()) {
      els.searchResults.classList.add("hidden");
      return;
    }
    state.searchTimer = setTimeout(() => searchLocations(val, false), 150);
  });

  els.citySearch.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      clearTimeout(state.searchTimer);
      searchLocations(els.citySearch.value, true);
    }
  });

  els.searchBtn.addEventListener("click", () => {
    clearTimeout(state.searchTimer);
    searchLocations(els.citySearch.value, true);
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-box")) {
      els.searchResults.classList.add("hidden");
    }
  });

  els.quickCities.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const { sido, sgg, dong } = chip.dataset;
      const match = state.datasets.regions?.dongs.find(
        (d) => d.sido === sido && d.sgg === sgg && d.dong === dong
      );
      if (match) {
        loadWeatherForLocation({
          lat: match.lat,
          lon: match.lon,
          accuracy: null,
          name: `${match.sido} ${match.sgg} ${match.dong}`,
          sido: match.sido,
          sgg: match.sgg,
          dong: match.dong,
          code: match.code,
          nx: match.nx,
          ny: match.ny,
          source: "빠른 선택",
        });
      }
    });
  });
}

async function init() {
  bindEvents();
  await loadBundledDatasets();
  requestCurrentLocation();
}

init();
