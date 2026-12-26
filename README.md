# LOKA — Maket Interaktif ESG

Maket arsitektur 3D interaktif berbasis **Three.js** (ES Module murni, tanpa bundler) untuk mengeksplorasi dampak keputusan **Environmental, Social, dan Governance (ESG)** secara visual dan terukur.

🔗 **Live Demo (GitHub Pages):** https://artificialtesting088-alt.github.io/007.Three.JS_Web/

## Konsep Desain

Alih-alih estetika gelap bernuansa neon, **LOKA** dirancang seperti **maket arsitektur museum di atas meja gambar** — menggunakan warna batu kapur hangat (`#F3EFE6`), garis batas tipis (`1px`), tipografi editorial (`Instrument Serif`, `Plus Jakarta Sans`, `IBM Plex Mono`), serta aksen material alami untuk tiap pilar:

- **E · Environmental** (`#2D5A43` — hijau pinus botani)
- **S · Social** (`#C45A34` — terakota)
- **G · Governance** (`#26466D` — biru arsitektur slate-indigo)

## 6 Zona Interaktif (Skala Regional 50×50 — 10× Lebih Luas)

Maket regional **50×50 unit** (≈10,2× luas awal) menampilkan daerah aliran sungai, teluk estuari selatan dengan 3 pulau mangrove kecil, jembatan kabel utama (*cable-stayed bridge*), jembatan kayu pejalan kaki, jalur lingkar trem regional, serta lebih dari **650 pohon `InstancedMesh`**.

| No | Kode | Zona | Acuan Standar |
| --- | --- | --- | --- |
| 01 | `E1` | Koridor Transisi Energi (9 turbin bukit, 3 turbin lepas pantai, 48 panel surya, BESS & H₂, 4 cerobong) | GRI 302 · GRI 305 · IFRS S2 |
| 02 | `E2` | Suaka Ekologi & DAS (650+ pohon konifer/tajuk lebar/mangrove, kolam retensi, menara pantau) | GRI 303 · GRI 304 · TNFD |
| 03 | `S1` | Distrik Hunian & Transit (32 gedung kota, taman pusat, 2 trem listrik 4 gerbong, 2 stasiun) | GRI 413 · SDG 11 · POJK 51 |
| 04 | `S2` | Kampus K3 & Komunitas (4 sayap kisi kayu, amfiteater warga, klinik K3) | GRI 403 · GRI 404 · ISO 45001 |
| 05 | `G1` | Citadel Transparansi & Audit (kolonade 12 sirip, 4 cincin telemetri, 6 busur keterlacakan) | GRI 2 · POJK 51/2017 · IFRS S1 |
| 06 | `G2` | Pelabuhan Rantai Pasok Hijau (3 derek gantry, 30+ kontainer, mercusuar, 2 tongkang listrik) | GRI 205 · GRI 308 · Scope 3 |

## Fitur Utama

- **3 Preset Skenario:** `Ekstraktif (BAU)`, `Transisi 2030`, dan `Net-Zero 2050`.
- **6 Kendali Kebijakan Langsung:** memengaruhi kepadatan asap, kecepatan turbin, pertumbuhan 100+ pohon `InstancedMesh`, kejernihan sungai, atap hijau, jumlah gerbong trem, keselarasan cincin tata kelola, hingga busur audit data antar-zona.
- **Pencahayaan Siang & Sore:** peralihan sudut matahari, kabut atmosfer, dan hangatnya cahaya jendela.
- **Siap Hosting GitHub Pages:** memakai path relatif (`./`), `.nojekyll`, dan `importmap` Three.js v0.170.0 dari CDN sehingga tidak membutuhkan proses build.

## Menjalankan Secara Lokal

```bash
cd 007.Three.JS_Web
python3 -m http.server 8765
```

Kemudian buka `http://localhost:8765/` di peramban modern.
