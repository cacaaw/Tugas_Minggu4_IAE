const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function buildBaseUrl(req) {
  return `${req.protocol}://${req.get("host")}`;
}

function buildApiLinks(baseUrl, city, lat, lon) {
  const safeCity = encodeURIComponent(city || "Bandung");
  const safeLat = Number.isFinite(lat) ? lat : -6.92222;
  const safeLon = Number.isFinite(lon) ? lon : 107.60694;

  return {
    self: `${baseUrl}/api/health`,
    weatherByCity: `${baseUrl}/api/weather?city=${safeCity}`,
    weatherByCoords: `${baseUrl}/api/weather/by-coords?lat=${safeLat}&lon=${safeLon}`
  };
}

async function getWeatherByCoordinates(latitude, longitude) {
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;
  const weatherResponse = await fetch(weatherUrl);

  if (!weatherResponse.ok) {
    throw new Error("Gagal mengakses weather API");
  }

  const weatherData = await weatherResponse.json();
  const current = weatherData.current || {};
  const daily = weatherData.daily || {};
  const dailyLength = Array.isArray(daily.time) ? daily.time.length : 0;
  const forecast = [];

  for (let i = 0; i < dailyLength; i += 1) {
    forecast.push({
      date: daily.time[i],
      weatherCode: daily.weather_code ? daily.weather_code[i] : null,
      tempMax: daily.temperature_2m_max ? daily.temperature_2m_max[i] : null,
      tempMin: daily.temperature_2m_min ? daily.temperature_2m_min[i] : null,
      precipitationProbability: daily.precipitation_probability_max
        ? daily.precipitation_probability_max[i]
        : null
    });
  }

  return {
    timezone: weatherData.timezone,
    current: {
      time: current.time,
      temperature: current.temperature_2m,
      apparentTemperature: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      precipitation: current.precipitation,
      weatherCode: current.weather_code,
      isDay: current.is_day
    },
    forecast
  };
}

// Health check sederhana.
app.get("/api/health", (req, res) => {
  const baseUrl = buildBaseUrl(req);

  res.json({
    status: "ok",
    message: "Weather app server is running",
    _links: buildApiLinks(baseUrl)
  });
});

// Endpoint monolith internal yang memanggil public API Open-Meteo.
app.get("/api/weather", async (req, res) => {
  const baseUrl = buildBaseUrl(req);
  const city = (req.query.city || "").trim();

  if (!city) {
    return res.status(400).json({
      error: "Parameter 'city' wajib diisi. Contoh: /api/weather?city=Bandung",
      _links: buildApiLinks(baseUrl)
    });
  }

  try {
    const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=id&format=json`;
    const geocodeResponse = await fetch(geocodeUrl);

    if (!geocodeResponse.ok) {
      return res.status(502).json({
        error: "Gagal mengakses geocoding API",
        _links: buildApiLinks(baseUrl, city)
      });
    }

    const geocodeData = await geocodeResponse.json();
    const place = geocodeData.results && geocodeData.results[0];

    if (!place) {
      return res.status(404).json({
        error: `Kota '${city}' tidak ditemukan.`,
        _links: buildApiLinks(baseUrl, city)
      });
    }

    const weather = await getWeatherByCoordinates(place.latitude, place.longitude);

    return res.json({
      city: place.name,
      region: place.admin1 || "-",
      country: place.country || "-",
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: weather.timezone,
      current: weather.current,
      forecast: weather.forecast,
      _links: buildApiLinks(baseUrl, city, place.latitude, place.longitude)
    });
  } catch (error) {
    const statusCode = error.message === "Gagal mengakses weather API" ? 502 : 500;

    return res.status(statusCode).json({
      error: "Terjadi kesalahan internal saat mengambil data cuaca.",
      detail: error.message,
      _links: buildApiLinks(baseUrl, city)
    });
  }
});

app.get("/api/weather/by-coords", async (req, res) => {
  const baseUrl = buildBaseUrl(req);
  const latitude = Number(req.query.lat);
  const longitude = Number(req.query.lon);

  if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
    return res.status(400).json({
      error: "Parameter 'lat' dan 'lon' wajib berupa angka. Contoh: /api/weather/by-coords?lat=-6.9&lon=107.6",
      _links: buildApiLinks(baseUrl)
    });
  }

  try {
    let place = null;

    try {
      const reverseGeocodeUrl = `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${latitude}&longitude=${longitude}&language=id`;
      const reverseGeocodeResponse = await fetch(reverseGeocodeUrl);

      if (reverseGeocodeResponse.ok) {
        const reverseData = await reverseGeocodeResponse.json();
        place = reverseData.results && reverseData.results[0];
      }
    } catch (_error) {
      place = null;
    }

    const weather = await getWeatherByCoordinates(latitude, longitude);

    return res.json({
      city: place ? place.name : "Lokasi Anda",
      region: place && place.admin1 ? place.admin1 : "-",
      country: place && place.country ? place.country : "-",
      latitude,
      longitude,
      timezone: weather.timezone,
      current: weather.current,
      forecast: weather.forecast,
      _links: buildApiLinks(baseUrl, place ? place.name : "", latitude, longitude)
    });
  } catch (error) {
    const statusCode = error.message === "Gagal mengakses weather API" ? 502 : 500;

    return res.status(statusCode).json({
      error: "Terjadi kesalahan internal saat mengambil data cuaca.",
      detail: error.message,
      _links: buildApiLinks(baseUrl, "", latitude, longitude)
    });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
