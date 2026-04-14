# Aplikasi Cuaca Sederhana

Aplikasi web monolith sederhana menggunakan **Node.js + Express** yang mengonsumsi **Public API Open-Meteo** untuk menampilkan cuaca kota secara real-time.

## Fitur

- Input nama kota dari UI
- Cek cuaca berdasarkan GPS browser (lokasi saat ini)
- Ramalan cuaca 7 hari
- Endpoint backend internal:
  - `/api/weather?city=<nama_kota>`
  - `/api/weather/by-coords?lat=<latitude>&lon=<longitude>`
- Integrasi public API:
  - Geocoding API Open-Meteo
  - Reverse Geocoding API Open-Meteo
  - Forecast API Open-Meteo
- UI responsif (desktop dan mobile)

## Stack

- Backend: Node.js, Express
- Frontend: HTML, CSS, Vanilla JavaScript
- Public API: Open-Meteo (tanpa API key)

## Cara Menjalankan

1. Install dependency

```bash
npm install
```

2. Jalankan aplikasi

```bash
npm start
```

3. Buka browser

- http://localhost:3000

## Endpoint yang Digunakan

### 1) GET /api/health

REST API Request:

- HTTP Method: GET
- Endpoint: /api/health
- Headers:
  - Accept: application/json
- Query Params: tidak ada
- Body: tidak ada

Contoh HTTP request:

```http
GET /api/health HTTP/1.1
Host: localhost:3000
Accept: application/json
```

Contoh response sukses (200):

```json
{
  "status": "ok",
  "message": "Weather app server is running",
  "_links": {
    "self": "http://localhost:3000/api/health",
    "weatherByCity": "http://localhost:3000/api/weather?city=Bandung",
    "weatherByCoords": "http://localhost:3000/api/weather/by-coords?lat=-6.92222&lon=107.60694"
  }
}
```

### 2) GET /api/weather?city=Bandung

REST API Request:

- HTTP Method: GET
- Endpoint: /api/weather
- Headers:
  - Accept: application/json
- Query Params:
  - city (string, wajib)
- Body: tidak ada

Contoh HTTP request:

```http
GET /api/weather?city=Bandung HTTP/1.1
Host: localhost:3000
Accept: application/json
```

Contoh response sukses (200):

```json
{
  "city": "Bandung",
  "region": "Provinsi Jawa Barat",
  "country": "Indonesia",
  "latitude": -6.92222,
  "longitude": 107.60694,
  "timezone": "Asia/Jakarta",
  "current": {
    "time": "2026-04-10T14:00",
    "temperature": 28.5,
    "apparentTemperature": 32,
    "humidity": 66,
    "windSpeed": 11.2,
    "precipitation": 0,
    "weatherCode": 3,
    "isDay": 1
  },
  "forecast": [
    {
      "date": "2026-04-10",
      "weatherCode": 95,
      "tempMax": 28.7,
      "tempMin": 22,
      "precipitationProbability": 80
    }
  ],
  "_links": {
    "self": "http://localhost:3000/api/health",
    "weatherByCity": "http://localhost:3000/api/weather?city=Bandung",
    "weatherByCoords": "http://localhost:3000/api/weather/by-coords?lat=-6.92222&lon=107.60694"
  }
}
```

Contoh response error (400):

```json
{
  "error": "Parameter 'city' wajib diisi. Contoh: /api/weather?city=Bandung",
  "_links": {
    "self": "http://localhost:3000/api/health",
    "weatherByCity": "http://localhost:3000/api/weather?city=Bandung",
    "weatherByCoords": "http://localhost:3000/api/weather/by-coords?lat=-6.92222&lon=107.60694"
  }
}
```

### 3) GET /api/weather/by-coords?lat=-6.9&lon=107.6

REST API Request:

- HTTP Method: GET
- Endpoint: /api/weather/by-coords
- Headers:
  - Accept: application/json
- Query Params:
  - lat (number, wajib)
  - lon (number, wajib)
- Body: tidak ada

Contoh HTTP request:

```http
GET /api/weather/by-coords?lat=-6.9&lon=107.6 HTTP/1.1
Host: localhost:3000
Accept: application/json
```

Contoh response sukses (200):

- Struktur field sama seperti endpoint /api/weather, termasuk _links.

Contoh response error (400):

```json
{
  "error": "Parameter 'lat' dan 'lon' wajib berupa angka. Contoh: /api/weather/by-coords?lat=-6.9&lon=107.6",
  "_links": {
    "self": "http://localhost:3000/api/health",
    "weatherByCity": "http://localhost:3000/api/weather?city=Bandung",
    "weatherByCoords": "http://localhost:3000/api/weather/by-coords?lat=-6.92222&lon=107.60694"
  }
}
```

## Catatan Laporan Tugas

Agar sesuai format tugas, kamu bisa memasukkan:

- Link GitHub repository project ini
- Penjelasan public API yang digunakan (Open-Meteo)
- Daftar endpoint (`/api/health`, `/api/weather`, `/api/weather/by-coords`), bentuk request dan response
- Screenshot tampilan aplikasi + penjelasan singkat

Template laporan siap pakai ada di file `LAPORAN_TUGAS.md`.
