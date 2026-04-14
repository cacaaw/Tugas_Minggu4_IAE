# Laporan Implementasi API pada Aplikasi Monolith

## Identitas

- Nama:
- NIM:
- Kelas:
- Mata Kuliah:

## 1. Ringkasan Aplikasi

Judul aplikasi: **Aplikasi Cuaca Sederhana**

Deskripsi singkat:

Aplikasi web monolith sederhana untuk menampilkan cuaca saat ini dan ramalan 7 hari berdasarkan nama kota atau lokasi GPS pengguna. Backend dibangun dengan Node.js + Express, frontend menggunakan HTML/CSS/JavaScript.

## 2. Link GitHub Source Code

- Repository: [isi link repository GitHub di sini]
- Branch utama: [main/master]

## 3. Public API yang Digunakan

Nama API: **Open-Meteo**

Dokumentasi resmi:

- https://open-meteo.com/en/docs

Alasan pemilihan:

- Gratis dan tidak butuh API key
- Endpoint geocoding dan weather lengkap
- Cocok untuk tugas implementasi API dasar

Endpoint Open-Meteo yang dipakai:

- Geocoding:
  - https://geocoding-api.open-meteo.com/v1/search
- Reverse Geocoding:
  - https://geocoding-api.open-meteo.com/v1/reverse
- Forecast:
  - https://api.open-meteo.com/v1/forecast

## 4. Endpoint pada Aplikasi yang Dibuat

### 4.1 GET /api/health

Tujuan:

- Mengecek status server.

Spesifikasi REST request:

- HTTP Method: GET
- Endpoint: /api/health
- Headers:
  - Accept: application/json
- Query parameter: tidak ada
- Body: tidak ada

Contoh request:

```http
GET /api/health HTTP/1.1
Host: localhost:3000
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

### 4.2 GET /api/weather?city=Bandung

Tujuan:

- Mengambil cuaca saat ini + ramalan 7 hari berdasarkan nama kota.

Spesifikasi REST request:

- HTTP Method: GET
- Endpoint: /api/weather
- Headers:
  - Accept: application/json
- Query parameter:
  - city: string (wajib)
- Body: tidak ada

Contoh request:

```http
GET /api/weather?city=Bandung HTTP/1.1
Host: localhost:3000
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
      "weatherCode": 3,
      "tempMax": 29.2,
      "tempMin": 20.7,
      "precipitationProbability": 33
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

### 4.3 GET /api/weather/by-coords?lat=-6.9&lon=107.6

Tujuan:

- Mengambil cuaca saat ini + ramalan 7 hari berdasarkan koordinat GPS pengguna.

Spesifikasi REST request:

- HTTP Method: GET
- Endpoint: /api/weather/by-coords
- Headers:
  - Accept: application/json
- Query parameter:
  - lat: number (wajib)
  - lon: number (wajib)
- Body: tidak ada

Contoh request:

```http
GET /api/weather/by-coords?lat=-6.9&lon=107.6 HTTP/1.1
Host: localhost:3000
```

Contoh response sukses (200):

- Struktur response sama dengan endpoint /api/weather.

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

## 5. Tampilan Aplikasi

Tambahkan screenshot berikut:

- Halaman utama aplikasi
- Hasil pencarian cuaca berdasarkan kota
- Hasil cuaca berdasarkan lokasi GPS

Contoh format penyisipan gambar di markdown:

```md
![Halaman Utama](./screenshots/home.png)
![Hasil Bandung](./screenshots/bandung.png)
![Hasil Lokasi GPS](./screenshots/gps.png)
```

Penjelasan singkat UI:

- Form input kota untuk pencarian manual.
- Tombol Gunakan Lokasi Saya untuk geolocation browser.
- Kartu cuaca saat ini (suhu, kelembapan, angin, presipitasi, kondisi).
- Kartu forecast 7 hari.

## 6. Kesimpulan

Tulis kesimpulan pribadi, misalnya:

- Integrasi API pada aplikasi monolith berhasil dilakukan.
- Endpoint internal berhasil menjembatani frontend dan public API.
- Data cuaca dapat ditampilkan real-time berdasarkan kota maupun GPS.
