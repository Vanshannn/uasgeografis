# Laporan Proyek: Sistem Informasi Geografis (UASIVAN)

## Ringkasan
Proyek ini adalah aplikasi web GIS sederhana yang dibuat dengan React dan Vite. Pengguna dapat meng-upload file GeoJSON/JSON atau CSV berisi koordinat untuk menampilkan layer pada peta (Leaflet via CDN). Antarmuka menyediakan manajemen layer (tampilkan/sembunyikan, info, export, hapus).

## Fitur Utama
- Upload file: `.geojson`, `.json`, `.csv` (multiple)
- Visualisasi GeoJSON dan titik CSV di peta (Leaflet)
- Toggle visibility, tampilan informasi layer, eksport ke GeoJSON, hapus layer
- Auto-detect kolom koordinat pada CSV (lat/lon/x/y, case-insensitive)

## Teknologi
- Frontend: React 18
- Bundler/dev: Vite
- Map: Leaflet (dimuat via CDN di runtime)
- CSV parsing: PapaParse
- Ikon: lucide-react
- Styling: Tailwind CSS

## Struktur Proyek (inti)
- `index.html` — entry HTML
- `src/main.jsx` — entry React
- `src/App.jsx` — komponen utama aplikasi (map, upload, layer management)
- `src/index.css` — styling Tailwind
- `package.json` — dependensi & script (`npm run dev`, `build`, `preview`)

## Cara Menjalankan (lokal)
1. Pastikan Node.js & git terinstall.
2. Di folder proyek jalankan:

```bash
npm install
npm run dev
```

3. Buka: http://localhost:5173/

Catatan: Leaflet dimuat dari CDN, pastikan koneksi internet agar tiles dan ikon dapat muncul.

## Catatan Teknis & Potensi Perbaikan
- Saat ini Leaflet dimuat via CDN dalam `App.jsx`. Untuk produksi sebaiknya pasang Leaflet sebagai dependency agar paket lebih terkontrol.
- `src/App.jsx` memuat banyak logika; mempertimbangkan refactor menjadi beberapa komponen (Upload, LayerList, MapContainer) akan meningkatkan keterbacaan.
- Tambahkan validasi UI untuk error parsing file yang lebih ramah pengguna.
- Tambahkan `.gitignore` aturan untuk node_modules (jika belum lengkap).

## Cara Verifikasi
- Jalankan dev server lalu upload contoh file GeoJSON atau CSV.
- Periksa panel `Layer Management` muncul dan peta menampilkan titik/fitur.

## Repository
Proyek telah di-push ke: https://github.com/Vanshannn/uasgeografis

---

Jika Anda mau, saya bisa:
- Menambahkan contoh file data (`examples/`) dan panduan pemakaian singkat.
- Memecah `App.jsx` menjadi komponen lebih kecil.
- Menambahkan CI sederhana (lint/build) dan `.gitignore` jika perlu.

