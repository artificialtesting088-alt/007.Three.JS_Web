# LOKA — Maket Interaktif ESG

Maket arsitektur 3D interaktif berbasis **Three.js** (ES Module murni, tanpa bundler) untuk mengeksplorasi dampak keputusan **Environmental, Social, dan Governance (ESG)** secara visual dan terukur.

🔗 **Live Demo (GitHub Pages):** https://artificialtesting088-alt.github.io/007.Three.JS_Web/

## Konsep Desain

Alih-alih estetika gelap bernuansa neon, **LOKA** dirancang seperti **maket arsitektur museum di atas meja gambar** — menggunakan warna batu kapur hangat (`#F3EFE6`), garis batas tipis (`1px`), tipografi editorial (`Instrument Serif`, `Plus Jakarta Sans`, `IBM Plex Mono`), serta aksen material alami untuk tiap pilar:

- **E · Environmental** (`#2D5A43` — hijau pinus botani)
- **S · Social** (`#C45A34` — terakota)
- **G · Governance** (`#26466D` — biru arsitektur slate-indigo)

## 6 Zona Interaktif (Lanskap Pesisir & Kepulauan 240×240 hingga Cakrawala)

Peta relief topografi **240×240 unit** membentang tanpa tepi meja melayang hingga pegunungan dan laut selatan — menampilkan **9 pulau lepas pantai**, jembatan kabel utama (*cable-stayed bridge*), jembatan lengkung kayu, jalur lingkar kereta listrik **195 unit**, awan tipis arsitektur, serta navigasi eksplorasi **WASD / Arrow / klik kanan geser** dan tab **Peta Luas**.

| No | Kode | Zona | Acuan Standar |
| --- | --- | --- | --- |
| 01 | `E1` | Koridor Energi Regional (16 turbin pegunungan, 8 turbin lepas pantai, 120 panel surya `InstancedMesh`, 18 BESS, 4 H₂, 6 cerobong) | GRI 302 · GRI 305 · IFRS S2 |
| 02 | `E2` | Suaka Ekologi & Kepulauan (2.200+ pohon konifer/tajuk lebar/mangrove di benua & 9 pulau, kolam retensi, menara pantau) | GRI 303 · GRI 304 · TNFD |
| 03 | `S1` | Metropolitan & Transit (~150 gedung: 24 menara pusat + 126 blok pinggiran, 3 kereta listrik 4 gerbong, 3 stasiun) | GRI 413 · SDG 11 · POJK 51 |
| 04 | `S2` | Kampus K3 & Vokasi (kompleks kisi kayu, atap gergaji, amfiteater warga, klinik K3) | GRI 403 · GRI 404 · ISO 45001 |
| 05 | `G1` | Citadel Transparansi & Audit (pulau delta utara, 12 sirip kolonade, 4 cincin telemetri, 8 busur keterlacakan data) | GRI 2 · POJK 51/2017 · IFRS S1 |
| 06 | `G2` | Pelabuhan Maritim Hijau (5 derek gantry, ~80 kontainer `InstancedMesh`, 2 gudang surya, mercusuar, 4 kapal listrik) | GRI 205 · GRI 308 · Scope 3 |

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
