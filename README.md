# Live Weather Dashboard with Fetch API

A real-time weather web app built with HTML, CSS, and asynchronous JavaScript using the free **Open-Meteo API** (no API key required).

## Features
- **Asynchronous JavaScript (`fetch` / `async-await`):** Fetches geocoding coordinates and live weather + 5-day forecast data asynchronously.
- **Dynamic DOM Injection:** Updates current temperature, humidity, wind speed, feels-like temperature, weather icons, and 5-day forecast cards safely using DOM APIs (`createElement` & `textContent`).
- **Search Validation & Error States:** Handles empty inputs, unknown cities, loading indicators, and network failures gracefully.
