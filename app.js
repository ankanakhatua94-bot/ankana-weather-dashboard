const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const statusMessage = document.getElementById("status-message");
const weatherContent = document.getElementById("weather-content");

const currentIcon = document.getElementById("current-icon");
const cityNameEl = document.getElementById("city-name");
const weatherDescEl = document.getElementById("weather-desc");
const currentTempEl = document.getElementById("current-temp");
const humidityEl = document.getElementById("humidity");
const windSpeedEl = document.getElementById("wind-speed");
const feelsLikeEl = document.getElementById("feels-like");
const forecastGrid = document.getElementById("forecast-grid");

// Map Open-Meteo WMO weather codes to readable text & icons
function getWeatherInfo(code) {
  const map = {
    0: { label: "Clear sky", icon: "☀️" },
    1: { label: "Mainly clear", icon: "🌤️" },
    2: { label: "Partly cloudy", icon: "⛅" },
    3: { label: "Overcast", icon: "☁️" },
    45: { label: "Foggy", icon: "🌫️" },
    48: { label: "Depositing rime fog", icon: "🌫️" },
    51: { label: "Light drizzle", icon: "🌦️" },
    53: { label: "Moderate drizzle", icon: "🌦️" },
    55: { label: "Dense drizzle", icon: "🌧️" },
    61: { label: "Slight rain", icon: "🌦️" },
    63: { label: "Moderate rain", icon: "🌧️" },
    65: { label: "Heavy rain", icon: "🌧️" },
    71: { label: "Slight snow", icon: "🌨️" },
    73: { label: "Moderate snow", icon: "❄️" },
    75: { label: "Heavy snow", icon: "❄️" },
    80: { label: "Rain showers", icon: "🌦️" },
    81: { label: "Moderate showers", icon: "🌧️" },
    82: { label: "Violent showers", icon: "⛈️" },
    95: { label: "Thunderstorm", icon: "⛈️" },
    96: { label: "Thunderstorm & hail", icon: "⛈️" },
    99: { label: "Severe thunderstorm", icon: "⛈️" },
  };
  return map[code] || { label: "Variable weather", icon: "🌡️" };
}

function showStatus(text, type) {
  statusMessage.textContent = text;
  statusMessage.className = `status-message ${type}`;
}

function hideStatus() {
  statusMessage.className = "status-message hidden";
  statusMessage.textContent = "";
}

function formatDayName(dateString, index) {
  if (index === 0) return "Today";
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function renderWeather(locationLabel, current, daily) {
  const info = getWeatherInfo(current.weather_code);

  cityNameEl.textContent = locationLabel;
  currentIcon.textContent = info.icon;
  weatherDescEl.textContent = info.label;
  currentTempEl.textContent = `${Math.round(current.temperature_2m)}°C`;
  humidityEl.textContent = `${Math.round(current.relative_humidity_2m)}%`;
  windSpeedEl.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  feelsLikeEl.textContent = `${Math.round(current.apparent_temperature)}°C`;

  // Rebuild 5-day forecast safely using DOM APIs
  forecastGrid.textContent = "";

  const days = Math.min(5, daily.time.length);
  for (let i = 0; i < days; i++) {
    const dayInfo = getWeatherInfo(daily.weather_code[i]);

    const card = document.createElement("div");
    card.className = "forecast-card";

    const dayEl = document.createElement("div");
    dayEl.className = "forecast-day";
    dayEl.textContent = formatDayName(daily.time[i], i);

    const iconEl = document.createElement("div");
    iconEl.className = "forecast-icon";
    iconEl.textContent = dayInfo.icon;

    const descEl = document.createElement("div");
    descEl.className = "forecast-desc";
    descEl.textContent = dayInfo.label;

    const tempsEl = document.createElement("div");
    tempsEl.className = "forecast-temps";

    const maxSpan = document.createElement("span");
    maxSpan.textContent = `${Math.round(daily.temperature_2m_max[i])}°`;

    const minSpan = document.createElement("span");
    minSpan.className = "min-temp";
    minSpan.textContent = `${Math.round(daily.temperature_2m_min[i])}°`;

    tempsEl.appendChild(maxSpan);
    tempsEl.appendChild(minSpan);

    card.appendChild(dayEl);
    card.appendChild(iconEl);
    card.appendChild(descEl);
    card.appendChild(tempsEl);
    forecastGrid.appendChild(card);
  }

  weatherContent.classList.remove("hidden");
}

async function fetchWeatherByCity(city) {
  showStatus("Loading weather data...", "loading");
  weatherContent.classList.add("hidden");

  try {
    // 1. Geocode city name to latitude/longitude using Open-Meteo (no API key needed)
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      city
    )}&count=1&language=en&format=json`;
    const geoRes = await fetch(geoUrl);
    if (!geoRes.ok) {
      throw new Error("Unable to reach location service. Please try again.");
    }
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`City "${city}" not found. Please check the spelling and try again.`);
    }

    const place = geoData.results[0];
    const locationLabel = place.country
      ? `${place.name}, ${place.country}`
      : place.name;

    // 2. Fetch current weather and 5-day daily forecast
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;
    const weatherRes = await fetch(weatherUrl);
    if (!weatherRes.ok) {
      throw new Error("Unable to fetch weather forecast right now.");
    }
    const weatherData = await weatherRes.json();

    hideStatus();
    renderWeather(locationLabel, weatherData.current, weatherData.daily);
  } catch (error) {
    showStatus(error.message || "Something went wrong. Please try again.", "error");
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();

  if (!city) {
    showStatus("Please enter a city name before searching.", "error");
    weatherContent.classList.add("hidden");
    cityInput.focus();
    return;
  }

  fetchWeatherByCity(city);
});

// Load a default city on startup
fetchWeatherByCity("Kolkata");
