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
    position: [48, 30, 66],
    target: [2, 2.0, 2]
  },
  atlas: {
    position: [96, 72, 114],
    target: [0, 1.0, 4]
  },
  E: {
    position: [-66, 30, 38],
    target: [-32, 3.2, -6]
  },
  S: {
    position: [68, 28, 44],
    target: [30, 2.5, 4]
  },
  G: {
    position: [26, 34, -62],
    target: [-2, 6.2, -18]
  }
};

export const ZONES = [
  {
    id: 'E1',
    number: '01',
    pillar: 'E',
    pillarLabel: 'Environmental',
    title: 'Koridor Energi Regional',
    shortLabel: 'Energi',
    standards: 'GRI 302 · GRI 305 · IFRS S2',
    anchor: [-26, 13.5, -18],
    focusPosition: [-58, 27, 16],
    focusTarget: [-28, 3.5, -16],
    description:
      'Koridor energi kontinental membentang dari 16 turbin angin pegunungan barat laut hingga 8 turbin lepas pantai di laut selatan, taman surya 120 array, 18 unit BESS, 4 tangki hidrogen hijau, dan pembangkit 6 cerobong yang terus didekarbonisasi.',
    metrics: (state) => [
      { label: 'Bauran EBT', value: `${state.params.renewableMix}%` },
      { label: 'Scope 1 & 2', value: `${state.scope12.toLocaleString('id-ID')} t` },
      { label: 'Kapasitas Surya', value: `${Math.round(state.params.renewableMix * 12)} MWp` }
    ]
  },
  {
    id: 'E2',
    number: '02',
    pillar: 'E',
    pillarLabel: 'Environmental',
    title: 'Suaka Ekologi & Kepulauan',
    shortLabel: 'Ekologi',
    standards: 'GRI 303 · GRI 304 · TNFD',
    anchor: [-24, 9.5, 22],
    focusPosition: [-56, 22, 48],
    focusTarget: [-24, 2.0, 22],
    description:
      'Lebih dari 2.200 pohon konifer, tajuk lebar, dan mangrove pesisir menyelimuti perbukitan barat, punggungan utara, koridor sungai, serta 9 pulau kecil lepas pantai. Kolam retensi lahan basah menyaring limpasan sebelum mengalir ke teluk selatan.',
    metrics: (state) => [
      { label: 'Indeks Air', value: `${state.waterIndex}/100` },
      { label: 'Serapan Karbon', value: `${Math.round(state.params.restoration * 950)} t/thn` },
      { label: 'Tutupan Tajuk', value: `${Math.round(16 + state.params.restoration * 0.74)}%` }
    ]
  },
  {
    id: 'S1',
    number: '03',
    pillar: 'S',
    pillarLabel: 'Social',
    title: 'Metropolitan & Transit',
    shortLabel: 'Hunian',
    standards: 'GRI 413 · SDG 11 · POJK 51',
    anchor: [29.5, 11.2, 11.2],
    focusPosition: [60, 24, 40],
    focusTarget: [29.5, 2.5, 8.5],
    description:
      'Kawasan metropolitan ber-150 bangunan (24 menara pusat dan 126 blok permukiman pinggiran) mengelilingi taman kota dan jalur lingkar kereta listrik dengan 3 rangkaian 4 gerbong serta 3 stasiun kanopi yang terhubung ke jembatan kabel utama.',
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
    title: 'Kampus K3 & Vokasi',
    shortLabel: 'K3 & Warga',
    standards: 'GRI 403 · GRI 404 · ISO 45001',
    anchor: [28, 7.8, -21],
    focusPosition: [56, 22, -44],
    focusTarget: [28, 2.4, -21.5],
    description:
      'Kompleks vokasi beratap gergaji, klinik K3, asrama peneliti, dan amfiteater terbuka berkisi kayu. Program pelatihan keselamatan menekan kecelakaan kerja (LTIFR) dan menjaga kepercayaan warga di seluruh wilayah metropolitan.',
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
    anchor: [-3.5, 18.2, -22],
    focusPosition: [22, 24, -48],
    focusTarget: [-3.5, 7.5, -22],
    description:
      'Observatorium tata kelola di pulau delta utara memantau seluruh koridor lewat 8 busur keterlacakan data audit—mulai dari turbin pegunungan, kota metropolitan, hingga turbin lepas pantai. Empat cincin telemetri berputar selaras saat transparansi tinggi.',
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
    title: 'Pelabuhan Maritim Hijau',
    shortLabel: 'Logistik',
    standards: 'GRI 205 · GRI 308 · Scope 3',
    anchor: [24, 7.5, 37.5],
    focusPosition: [46, 20, 62],
    focusTarget: [24, 1.8, 37.5],
    description:
      'Pelabuhan laut dalam di semenanjung selatan dengan 5 derek gantry bergerak, ~80 peti kemas terverifikasi, 2 gudang beratap surya, pemecah gelombang bermercusuar, dan 4 kapal listrik untuk menekan emisi rantai pasok (Scope 3).',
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

  // Real-world illustrative continental corridor metrics
  const scope12 = Math.round(780000 * (1 - params.renewableMix * 0.0086));
  const scope3 = Math.round(1220000 * (1 - params.supplyChain * 0.0072));
  const carbonSink = Math.round(params.restoration * 950);
  const totalEmissions = Math.max(45000, scope12 + scope3 - carbonSink);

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
