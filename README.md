# Sistem Informasi Geografis (GIS Web Application)

Aplikasi web Sistem Informasi Geografis yang dibangun dengan React untuk visualisasi dan manajemen data geospasial.

## Fitur

- ✅ Upload file GeoJSON, JSON, dan CSV
- ✅ Visualisasi data di peta interaktif menggunakan Leaflet
- ✅ Auto-detect kolom koordinat pada file CSV
- ✅ Manajemen layer (show/hide, info, export, delete)
- ✅ Popup informasi untuk setiap fitur
- ✅ Auto-fit bounds ke extent data
- ✅ Export layer ke format GeoJSON
- ✅ UI modern dengan Tailwind CSS

## Tech Stack

- React 18+ dengan Hooks
- Leaflet.js (via CDN) untuk peta interaktif
- Papaparse untuk parsing CSV
- Tailwind CSS untuk styling
- Lucide React untuk icons
- Vite sebagai build tool

## Instalasi

1. Install dependencies:
```bash
npm install
```

2. Jalankan development server:
```bash
npm run dev
```

3. Buka browser di `http://localhost:5173`

## Build untuk Production

```bash
npm run build
```

## Format File yang Didukung

### GeoJSON/JSON
- FeatureCollection
- Feature
- GeometryCollection

### CSV
File CSV harus memiliki kolom koordinat dengan nama:
- **Latitude**: `lat`, `latitude`, atau `y`
- **Longitude**: `lon`, `lng`, `longitude`, atau `x`

Contoh struktur CSV:
```csv
name,lat,lng,population
Jakarta,-6.2088,106.8456,10000000
Bandung,-6.9175,107.6191,2500000
```

## Penggunaan

1. **Upload File**: Klik tombol "Upload File" di sidebar dan pilih file GeoJSON, JSON, atau CSV
2. **Toggle Visibility**: Klik ikon mata untuk menampilkan/menyembunyikan layer
3. **Info Layer**: Klik ikon info untuk melihat detail layer
4. **Export**: Klik ikon download untuk mengekspor layer ke GeoJSON
5. **Hapus Layer**: Klik ikon trash untuk menghapus layer dari peta

## Struktur Proyek

```
├── src/
│   ├── App.jsx          # Komponen utama dengan semua logic
│   ├── main.jsx         # Entry point React
│   └── index.css        # Tailwind CSS imports
├── index.html           # HTML template
├── package.json         # Dependencies
├── vite.config.js       # Vite configuration
├── tailwind.config.js   # Tailwind configuration
└── postcss.config.js    # PostCSS configuration
```

## Catatan

- Leaflet dimuat via CDN, tidak perlu install via npm
- Semua state disimpan di memory (tidak menggunakan localStorage)
- Peta menggunakan OpenStreetMap sebagai basemap
- Default center peta: Indonesia (-2.5489, 118.0149) dengan zoom level 5



