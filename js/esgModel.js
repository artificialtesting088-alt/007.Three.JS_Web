/**
 * Model ESG LOKA — logika skor, skenario kebijakan, dan data 6 zona arsitektur.
 * Mengacu pada indikator standar GRI, IFRS S2 / TCFD, dan POJK 51/2017 (ilustratif).
 */

export const SCENARIOS = {
  bau: {
    id: 'bau',
    label: 'Ekstraktif (BAU)',
    params: {
      renewableMix: 14,
      restoration: 18,
      wellbeing: 32,
      mobility: 22,
      transparency: 24,
      supplyChain: 20
    }
  },
  transition: {
    id: 'transition',
    label: 'Transisi 2030',
    params: {
      renewableMix: 62,
      restoration: 64,
      wellbeing: 68,
      mobility: 60,
      transparency: 74,
      supplyChain: 68
    }
  },
  netzero: {
    id: 'netzero',
    label: 'Net-Zero 2050',
    params: {
      renewableMix: 94,
      restoration: 92,
      wellbeing: 90,
      mobility: 88,
      transparency: 95,
      supplyChain: 92
    }
  }
};

export const SLIDER_DEFS = [
  { key: 'renewableMix', pillar: 'E', label: 'Bauran Energi Bersih' },
  { key: 'restoration', pillar: 'E', label: 'Restorasi Lahan & Air' },
  { key: 'wellbeing', pillar: 'S', label: 'Kesejahteraan & K3' },
  { key: 'mobility', pillar: 'S', label: 'Mobilitas & Ruang Publik' },
  { key: 'transparency', pillar: 'G', label: 'Transparansi Audit' },
  { key: 'supplyChain', pillar: 'G', label: 'Rantai Pasok Hijau' }
];

export const CAMERA_VIEWS = {
  overview: {
    position: [50, 36, 56],
    target: [3.2, 0.8, 0.5]
  },
  E: {
    position: [-36, 23, 24],
    target: [-12, 1.8, -2]
  },
  S: {
    position: [36, 21, 28],
    target: [13, 1.4, 2]
  },
  G: {
    position: [12, 22, -36],
    target: [1, 3.0, -7]
  }
};

export const ZONES = [
  {
    id: 'E1',
    number: '01',
    pillar: 'E',
    pillarLabel: 'Environmental',
    title: 'Koridor Transisi Energi',
    shortLabel: 'Energi',
    standards: 'GRI 302 · GRI 305 · IFRS S2',
    anchor: [-13.5, 8.2, -10.5],
    focusPosition: [-31.0, 17.5, 8.5],
    focusTarget: [-13.5, 2.2, -10.5],
    description:
      'Koridor energi regional memadukan 9 turbin angin punggungan gunung, 3 turbin lepas pantai di teluk selatan, taman surya 48 modul, serta unit penyimpanan baterai (BESS) dan tangki hidrogen hijau untuk menggantikan beban pembangkit fosil ber-4 cerobong.',
    metrics: (state) => [
      { label: 'Bauran EBT', value: `${state.params.renewableMix}%` },
      { label: 'Scope 1 & 2', value: `${state.scope12.toLocaleString('id-ID')} t` },
      { label: 'Kapasitas Surya', value: `${Math.round(state.params.renewableMix * 4.8)} MWp` }
    ]
  },
  {
    id: 'E2',
    number: '02',
    pillar: 'E',
    pillarLabel: 'Environmental',
    title: 'Suaka Ekologi & DAS',
    shortLabel: 'Ekologi',
    standards: 'GRI 303 · GRI 304 · TNFD',
    anchor: [-12.5, 5.2, 13.5],
    focusPosition: [-28.5, 14.5, 27.5],
    focusTarget: [-12.0, 1.0, 13.0],
    description:
      'Lebih dari 650 pohon konifer, tajuk lebar, serta mangrove pesisir membentang di lembah barat dan 3 pulau kecil estuari. Kolam retensi lahan basah menyaring sedimen sebelum air masuk ke teluk selatan sekaligus menyerap karbon biru skala regional.',
    metrics: (state) => [
      { label: 'Indeks Air', value: `${state.waterIndex}/100` },
      { label: 'Serapan Karbon', value: `${Math.round(state.params.restoration * 360)} t/thn` },
      { label: 'Tutupan Tajuk', value: `${Math.round(16 + state.params.restoration * 0.72)}%` }
    ]
  },
  {
    id: 'S1',
    number: '03',
    pillar: 'S',
    pillarLabel: 'Social',
    title: 'Distrik Hunian & Transit',
    shortLabel: 'Hunian',
    standards: 'GRI 413 · SDG 11 · POJK 51',
    anchor: [14.2, 6.2, 7.6],
    focusPosition: [30.5, 14.8, 25.5],
    focusTarget: [14.2, 1.4, 7.2],
    description:
      'Kawasan metropolitan ber-32 gedung beragam ketinggian mengelilingi taman kota pusat dengan jalur lingkar trem listrik sepanjang wilayah timur. Dua rangkaian trem ber-4 gerbong terhubung ke 2 stasiun kanopi dan jembatan kabel utama.',
    metrics: (state) => [
      { label: 'Akses Transit', value: `${state.params.mobility}%` },
      { label: 'Atap Hijau', value: `${Math.round(state.params.wellbeing * 0.82)}%` },
      { label: 'Emisi Komuter', value: `-${Math.round(state.params.mobility * 0.64)}%` }
    ]
  },
  {
    id: 'S2',
    number: '04',
    pillar: 'S',
    pillarLabel: 'Social',
    title: 'Kampus K3 & Komunitas',
    shortLabel: 'K3 & Warga',
    standards: 'GRI 403 · GRI 404 · ISO 45001',
    anchor: [14.0, 4.8, -10.4],
    focusPosition: [30.0, 14.2, -23.5],
    focusTarget: [14.0, 1.4, -10.4],
    description:
      'Kompleks pelatihan vokasi, klinik kesehatan kerja, dan amfiteater warga dengan fasad kisi kayu serta atap gergaji (sawtooth skylight). Program K3 regional menekan angka kecelakaan kerja (LTIFR) dan menjaga lisensi sosial operasi.',
    metrics: (state) => [
      { label: 'LTIFR', value: state.ltifr.toFixed(2) },
      { label: 'Lisensi Sosial', value: `${state.socialLicense}/100` },
      { label: 'Jam Pelatihan', value: `${Math.round(12 + state.params.wellbeing * 0.42)} j/org` }
    ]
  },
  {
    id: 'G1',
    number: '05',
    pillar: 'G',
    pillarLabel: 'Governance',
    title: 'Citadel Transparansi & Audit',
    shortLabel: 'Audit',
    standards: 'GRI 2 · POJK 51/2017 · IFRS S1',
    anchor: [-2.0, 11.4, -11.5],
    focusPosition: [11.5, 16.5, -28.0],
    focusTarget: [-1.8, 4.2, -11.5],
    description:
      'Menara tata kelola monumental di semenanjung utara menghubungkan seluruh distrik dan turbin lepas pantai lewat 6 busur keterlacakan data audit. Empat cincin telemetri berputar selaras saat kepatuhan audit dan keterbukaan meningkat.',
    metrics: (state) => [
      { label: 'Kepatuhan Audit', value: `${state.params.transparency}%` },
      { label: 'Cakupan Data', value: `${Math.round(40 + state.params.transparency * 0.58)}%` },
      { label: 'Spread Modal', value: `${state.capitalSpread > 0 ? '+' : ''}${state.capitalSpread} bps` }
    ]
  },
  {
    id: 'G2',
    number: '06',
    pillar: 'G',
    pillarLabel: 'Governance',
    title: 'Pelabuhan Rantai Pasok Hijau',
    shortLabel: 'Logistik',
    standards: 'GRI 205 · GRI 308 · Scope 3',
    anchor: [6.5, 4.8, 19.2],
    focusPosition: [18.5, 12.2, 34.5],
    focusTarget: [6.2, 1.0, 19.4],
    description:
      'Pelabuhan laut dalam di estuari selatan dilengkapi 3 derek gantry bergerak, dermaga peti kemas terorganisir, mercusuar pemecah gelombang, serta 2 tongkang kargo listrik untuk memverifikasi rantai pasok dan menekan emisi Scope 3.',
    metrics: (state) => [
      { label: 'Pemasok Audit', value: `${state.params.supplyChain}%` },
      { label: 'Scope 3', value: `${state.scope3.toLocaleString('id-ID')} t` },
      { label: 'Risiko Kepatuhan', value: state.params.supplyChain >= 75 ? 'Rendah' : state.params.supplyChain >= 45 ? 'Sedang' : 'Tinggi' }
    ]
  }
];

export function scoreToRating(score) {
  if (score >= 86) return 'AAA';
  if (score >= 76) return 'AA';
  if (score >= 66) return 'A';
  if (score >= 56) return 'BBB';
  if (score >= 46) return 'BB';
  if (score >= 35) return 'B';
  return 'CCC';
}

export function computeESGState(rawParams) {
  const params = {
    renewableMix: clamp(rawParams.renewableMix),
    restoration: clamp(rawParams.restoration),
    wellbeing: clamp(rawParams.wellbeing),
    mobility: clamp(rawParams.mobility),
    transparency: clamp(rawParams.transparency),
    supplyChain: clamp(rawParams.supplyChain)
  };

  // Weighted pillar scores (0-100)
  const eScore = Math.round(params.renewableMix * 0.56 + params.restoration * 0.44);
  const sScore = Math.round(params.wellbeing * 0.58 + params.mobility * 0.42);
  const gScore = Math.round(params.transparency * 0.55 + params.supplyChain * 0.45);

  // Governance multiplies execution reliability subtly
  const baseTotal = eScore * 0.38 + sScore * 0.31 + gScore * 0.31;
  const govSynergy = (gScore - 50) * 0.06;
  const total = Math.round(clamp(baseTotal + govSynergy));
  const rating = scoreToRating(total);

  // Real-world illustrative regional derived metrics (~10x metropolitan watershed scale)
  const scope12 = Math.round(285000 * (1 - params.renewableMix * 0.0086));
  const scope3 = Math.round(440000 * (1 - params.supplyChain * 0.0072));
  const carbonSink = Math.round(params.restoration * 360);
  const totalEmissions = Math.max(12000, scope12 + scope3 - carbonSink);

  const waterIndex = Math.round(clamp(16 + params.restoration * 0.68 + params.transparency * 0.14));
  const socialLicense = Math.round(clamp(18 + params.wellbeing * 0.45 + params.mobility * 0.22 + params.transparency * 0.15));
  const ltifr = Math.max(0.08, 3.4 - params.wellbeing * 0.031);

  // Basis points spread vs neutral baseline (score 60 = 0 bps)
  const capitalSpread = Math.round((60 - total) * 2.4);

  return {
    params,
    eScore,
    sScore,
    gScore,
    total,
    rating,
    scope12,
    scope3,
    totalEmissions,
    waterIndex,
    socialLicense,
    ltifr,
    capitalSpread
  };
}

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Number(v) || 0));
}
