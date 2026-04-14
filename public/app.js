const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const resultEl = document.getElementById("result");
const locateBtn = document.getElementById("locateBtn");

function weatherLabel(code) {
  const map = {
    0: "Cerah",
    1: "Sebagian cerah",
    2: "Berawan",
    3: "Mendung",
    45: "Kabut",
    48: "Kabut beku",
    51: "Gerimis ringan",
    53: "Gerimis",
    55: "Gerimis lebat",
    61: "Hujan ringan",
    63: "Hujan",
    65: "Hujan lebat",
    71: "Salju ringan",
    80: "Hujan lokal",
    95: "Badai petir"
  };

  return map[code] || `Kode cuaca ${code}`;
}

function card(label, value, suffix = "") {
  return `
    <article class="card">
      <div class="label">${label}</div>
      <div class="value">${value}${suffix}</div>
    </article>
  `;
}

function dayLabel(dateString) {
  const date = new Date(dateString);

  return date.toLocaleDateString("id-ID", {
    weekday: "short",
    day: "2-digit",
    month: "short"
  });
}

function forecastCard(item) {
  const minTemp = item.tempMin ?? "-";
  const maxTemp = item.tempMax ?? "-";
  const rainChance = item.precipitationProbability ?? 0;

  return `
    <article class="forecast-day">
      <div class="day">${dayLabel(item.date)}</div>
      <div class="desc">${weatherLabel(item.weatherCode)}</div>
      <div class="temp">${minTemp} C - ${maxTemp} C</div>
      <div class="desc">Peluang hujan: ${rainChance}%</div>
    </article>
  `;
}

function renderWeather(data) {
  const forecastHtml = Array.isArray(data.forecast)
    ? data.forecast.map((item) => forecastCard(item)).join("")
    : "";

  resultEl.innerHTML = `
    <h2>${data.city}, ${data.country}</h2>
    <p class="meta">${data.region} | Zona waktu: ${data.timezone}</p>
    <div class="grid">
      ${card("Suhu", data.current.temperature, " C")}
      ${card("Terasa seperti", data.current.apparentTemperature, " C")}
      ${card("Kelembapan", data.current.humidity, " %")}
      ${card("Kecepatan angin", data.current.windSpeed, " km/jam")}
      ${card("Presipitasi", data.current.precipitation, " mm")}
      ${card("Kondisi", weatherLabel(data.current.weatherCode))}
    </div>
    <p class="section-title">Ramalan 7 Hari</p>
    <div class="forecast-grid">${forecastHtml}</div>
  `;
}

async function fetchAndRender(url) {
  resultEl.classList.remove("result-hidden");
  resultEl.innerHTML = "<p>Mengambil data cuaca...</p>";

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    resultEl.innerHTML = `<p>Gagal: ${data.error || "Terjadi kesalahan"}</p>`;
    return;
  }

  renderWeather(data);
}

weatherForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();
  if (!city) return;

  try {
    await fetchAndRender(`/api/weather?city=${encodeURIComponent(city)}`);
  } catch (error) {
    resultEl.innerHTML = `<p>Terjadi kesalahan jaringan: ${error.message}</p>`;
  }
});

locateBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    resultEl.classList.remove("result-hidden");
    resultEl.innerHTML = "<p>Browser tidak mendukung geolocation.</p>";
    return;
  }

  locateBtn.disabled = true;
  locateBtn.textContent = "Mencari Lokasi...";

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;

      try {
        await fetchAndRender(`/api/weather/by-coords?lat=${latitude}&lon=${longitude}`);
      } catch (error) {
        resultEl.classList.remove("result-hidden");
        resultEl.innerHTML = `<p>Terjadi kesalahan jaringan: ${error.message}</p>`;
      } finally {
        locateBtn.disabled = false;
        locateBtn.textContent = "Gunakan Lokasi Saya";
      }
    },
    (error) => {
      resultEl.classList.remove("result-hidden");
      resultEl.innerHTML = `<p>Gagal mengambil lokasi: ${error.message}</p>`;
      locateBtn.disabled = false;
      locateBtn.textContent = "Gunakan Lokasi Saya";
    },
    {
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 60000
    }
  );
});
