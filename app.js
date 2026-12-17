const state = {
  unit: "C",
  location: {
    lat: null,
    lon: null,
    name: "",
    source: "GPS",
  },
  weatherData: null,
  searchTimer: null,
};

const els = {
  body: document.body,
  citySearch: document.getElementById("city-search"),
  searchBtn: document.getElementById("search-btn"),
  searchResults: document.getElementById("search-results"),
  locateBtn: document.getElementById("locate-btn"),
  unitToggle: document.getElementById("unit-toggle"),
  refreshBtn: document.getElementById("refresh-btn"),
  statusBanner: document.getElementById("status-banner"),
  statusSpinner: document.getElementById("status-spinner"),
  statusText: document.getElementById("status-text"),
  quickCities: document.getElementById("quick-cities"),
  weatherMain: document.getElementById("weather-main"),
  locationName: document.getElementById("location-name"),
  locationSource: document.getElementById("location-source"),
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
      return `<svg viewBox="0 0 64 64" fill="none">
        <g transform="translate(8,-6) scale(0.75)">${sunOrMoon}</g>
        ${cloudShape}
      </svg>`;
    case "cloudy":
      return `<svg viewBox="0 0 64 64" fill="none">
        <path d="M24 38h22a8 8 0 0 0 1.5-15.8A10.5 10.5 0 0 0 27 20a8 8 0 0 0-3 18Z" fill="#CBD5E1" opacity="0.85"/>
        ${cloudShape}
      </svg>`;
    case "fog":
      return `<svg viewBox="0 0 64 64" fill="none">
        <path d="M18 36h28a9 9 0 0 0 1.5-17.8A12 12 0 0 0 24 16a8.5 8.5 0 0 0-6 20Z" fill="#E2E8F0"/>
        <g stroke="#E2E8F0" stroke-width="3" stroke-linecap="round">
          <line x1="14" y1="44" x2="50" y2="44"/>
          <line x1="18" y1="51" x2="46" y2="51"/>
        </g>
      </svg>`;
    case "rain":
    case "heavy-rain":
      return `<svg viewBox="0 0 64 64" fill="none">
        <path d="M18 40h28a9 9 0 0 0 1.5-17.8A12 12 0 0 0 24 20a8.5 8.5 0 0 0-6 20Z" fill="#E2E8F0"/>
        <g stroke="#7DD3FC" stroke-width="3" stroke-linecap="round">
          <line x1="22" y1="46" x2="19" y2="55"/>
          <line x1="32" y1="46" x2="29" y2="55"/>
          <line x1="42" y1="46" x2="39" y2="55"/>
        </g>
      </svg>`;
    case "snow":
      return `<svg viewBox="0 0 64 64" fill="none">
        <path d="M18 40h28a9 9 0 0 0 1.5-17.8A12 12 0 0 0 24 20a8.5 8.5 0 0 0-6 20Z" fill="#F8FAFC"/>
        <g fill="#E0F2FE">
          <circle cx="22" cy="49" r="2.8"/>
          <circle cx="32" cy="52" r="2.8"/>
          <circle cx="42" cy="49" r="2.8"/>
        </g>
      </svg>`;
    case "storm":
      return `<svg viewBox="0 0 64 64" fill="none">
        <path d="M18 38h28a9 9 0 0 0 1.5-17.8A12 12 0 0 0 24 18a8.5 8.5 0 0 0-6 20Z" fill="#CBD5E1"/>
        <polygon points="34,38 26,50 32,50 29,60 40,46 34,46" fill="#FACC15"/>
      </svg>`;
    default:
      return `<svg viewBox="0 0 64 64" fill="none">${cloudShape}</svg>`;
  }
}

function showStatus(message, { loading = false, isError = false, showQuickCities = false } = {}) {
  els.statusBanner.classList.remove("hidden", "error");
  if (isError) {
    els.statusBanner.classList.add("error");
  }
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

function getUvNote(uv) {
  if (uv <= 2) return "낮음";
  if (uv <= 5) return "보통";
  if (uv <= 7) return "높음";
  if (uv <= 10) return "매우 높음";
  return "위험";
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

async function reverseGeocode(lat, lon) {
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
    if (parts.length > 0) {
      return parts.join(" ");
    }
    if (data.countryName) {
      return data.countryName;
    }
  } catch {
    // 좌표 표시로 폴백
  }
  return `내 위치 (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`;
}

async function fetchWeatherByCoords(lat, lon, displayName = null, source = "GPS") {
  showStatus("기상 정보를 불러오는 중입니다...", { loading: true });

  const forecastUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}` +
    `&longitude=${encodeURIComponent(lon)}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure` +
    `&hourly=temperature_2m,weather_code,precipitation_probability,is_day` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max` +
    `&timezone=auto&forecast_days=7`;

  try {
    const [weatherRes, resolvedName] = await Promise.all([
      fetch(forecastUrl),
      displayName ? Promise.resolve(displayName) : reverseGeocode(lat, lon),
    ]);

    if (!weatherRes.ok) {
      throw new Error(`날씨 API 응답 오류 (${weatherRes.status})`);
    }

    const data = await weatherRes.json();
    state.location = { lat, lon, name: resolvedName, source };
    state.weatherData = data;
    renderWeather();
    hideStatus();
  } catch (err) {
    showStatus(`날씨 정보를 가져오지 못했습니다: ${err.message}`, {
      isError: true,
      showQuickCities: true,
    });
  }
}

function renderWeather() {
  const data = state.weatherData;
  if (!data || !data.current) return;

  const { current, hourly, daily } = data;
  const info = getWeatherInfo(current.weather_code, current.is_day);

  els.body.className = info.themeClass;
  els.weatherMain.classList.remove("hidden");

  els.locationName.textContent = state.location.name;
  els.locationSource.textContent = state.location.source;
  els.locationCoords.textContent = `위도 ${state.location.lat.toFixed(4)}° · 경도 ${state.location.lon.toFixed(4)}°`;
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
  els.metricUv.textContent = todayUv.toFixed(1);
  els.metricUvNote.textContent = getUvNote(todayUv);

  els.metricPressure.textContent = `${Math.round(current.surface_pressure)} hPa`;
  els.metricSun.textContent = `${formatClockTime(daily.sunrise?.[0])} / ${formatClockTime(daily.sunset?.[0])}`;

  renderHourly(hourly, current.time);
  renderDaily(daily);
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

function requestCurrentLocation() {
  if (!("geolocation" in navigator)) {
    showStatus("이 브라우저는 위치 정보(Geolocation)를 지원하지 않습니다. 도시를 검색해 주세요.", {
      isError: true,
      showQuickCities: true,
    });
    return;
  }

  showStatus("현재 위치(GPS) 권한과 좌표를 확인하고 있습니다...", { loading: true });

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      fetchWeatherByCoords(latitude, longitude, null, "GPS 내 위치");
    },
    (error) => {
      const messages = {
        1: "위치 접근 권한이 거부되었습니다. 브라우저 위치 권한을 허용하거나 아래에서 도시를 선택하세요.",
        2: "현재 위치 정보를 확인할 수 없습니다. 도시를 검색하거나 빠른 선택을 이용해 주세요.",
        3: "위치 확인 시간이 초과되었습니다. 다시 시도하거나 도시를 선택해 주세요.",
      };
      showStatus(messages[error.code] || "위치 정보를 가져오지 못했습니다.", {
        isError: true,
        showQuickCities: true,
      });
    },
    {
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 300000,
    }
  );
}

async function searchCities(query) {
  const trimmed = query.trim();
  if (trimmed.length < 1) {
    els.searchResults.classList.add("hidden");
    els.searchResults.innerHTML = "";
    return;
  }

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      trimmed
    )}&count=6&language=ko&format=json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Search failed");
    const data = await res.json();
    renderSearchResults(data.results || []);
  } catch {
    els.searchResults.classList.add("hidden");
  }
}

function renderSearchResults(results) {
  els.searchResults.innerHTML = "";
  if (results.length === 0) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.disabled = true;
    btn.textContent = "검색 결과가 없습니다";
    li.appendChild(btn);
    els.searchResults.appendChild(li);
    els.searchResults.classList.remove("hidden");
    return;
  }

  results.forEach((place) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";

    const nameSpan = document.createElement("span");
    nameSpan.textContent = place.name;

    const subSpan = document.createElement("span");
    subSpan.className = "region-sub";
    subSpan.textContent = [place.admin1, place.country].filter(Boolean).join(", ");

    btn.append(nameSpan, subSpan);
    btn.addEventListener("click", () => {
      els.searchResults.classList.add("hidden");
      els.citySearch.value = place.name;
      const fullName = place.admin1 && place.admin1 !== place.name
        ? `${place.name} (${place.admin1})`
        : place.name;
      fetchWeatherByCoords(place.latitude, place.longitude, fullName, "도시 검색");
    });

    li.appendChild(btn);
    els.searchResults.appendChild(li);
  });

  els.searchResults.classList.remove("hidden");
}

function bindEvents() {
  els.locateBtn.addEventListener("click", requestCurrentLocation);

  els.refreshBtn.addEventListener("click", () => {
    if (state.location.lat !== null && state.location.lon !== null) {
      fetchWeatherByCoords(
        state.location.lat,
        state.location.lon,
        state.location.name,
        state.location.source
      );
    } else {
      requestCurrentLocation();
    }
  });

  els.unitToggle.addEventListener("click", () => {
    state.unit = state.unit === "C" ? "F" : "C";
    els.unitToggle.textContent = `°${state.unit}`;
    renderWeather();
  });

  els.citySearch.addEventListener("input", (e) => {
    clearTimeout(state.searchTimer);
    const val = e.target.value;
    if (!val.trim()) {
      els.searchResults.classList.add("hidden");
      return;
    }
    state.searchTimer = setTimeout(() => searchCities(val), 280);
  });

  els.citySearch.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      clearTimeout(state.searchTimer);
      searchCities(els.citySearch.value);
    }
  });

  els.searchBtn.addEventListener("click", () => {
    clearTimeout(state.searchTimer);
    searchCities(els.citySearch.value);
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-box")) {
      els.searchResults.classList.add("hidden");
    }
  });

  els.quickCities.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const lat = Number(chip.dataset.lat);
      const lon = Number(chip.dataset.lon);
      const name = chip.dataset.name;
      fetchWeatherByCoords(lat, lon, name, "빠른 선택");
    });
  });
}

bindEvents();
requestCurrentLocation();
