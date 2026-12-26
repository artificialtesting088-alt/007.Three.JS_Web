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
    position: [15.5, 11.4, 15.8],
    target: [0, 0.35, 0]
  },
  E: {
    position: [-12.5, 8.8, 8.5],
    target: [-3.2, 0.7, -1.6]
  },
  S: {
    position: [11.8, 7.6, 10.6],
    target: [2.8, 0.6, 1.8]
  },
  G: {
    position: [3.2, 8.2, -13.2],
    target: [0.6, 1.2, -1.4]
  }
};

export const ZONES = [
  {
    id: 'E1',
    number: '01',
    pillar: 'E',
    pillarLabel: 'Environmental',
    title: 'Transisi Energi',
    shortLabel: 'Energi',
    standards: 'GRI 302 · GRI 305 · IFRS S2',
    anchor: [-4.1, 3.05, -2.5],
    focusPosition: [-10.8, 6.4, 3.4],
    focusTarget: [-4.0, 1.2, -2.3],
    description:
      'Kawasan ini memperlihatkan pergeseran beban dasar dari pembangkit berbahan bakar fosil menuju kombinasi turbin angin punggungan, teras surya fotovoltaik, dan modul penyimpanan baterai. Semakin tinggi bauran energi bersih, intensitas asap cerobong dan risiko karbon Scope 1 & 2 turun tajam.',
    metrics: (state) => [
      { label: 'Bauran EBT', value: `${state.params.renewableMix}%` },
      { label: 'Scope 1 & 2', value: `${state.scope12.toLocaleString('id-ID')} t` },
      { label: 'Kapasitas Surya', value: `${Math.round(state.params.renewableMix * 0.48)} MWp` }
    ]
  },
  {
    id: 'E2',
    number: '02',
    pillar: 'E',
    pillarLabel: 'Environmental',
    title: 'Koridor Ekologi & Air',
    shortLabel: 'Ekologi',
    standards: 'GRI 303 · GRI 304 · TNFD',
    anchor: [-3.4, 1.9, 3.1],
    focusPosition: [-9.2, 5.2, 9.2],
    focusTarget: [-3.1, 0.35, 3.0],
    description:
      'Lanskap riparian dan zona mangrove berfungsi sebagai penyaring alami sedimen serta penyimpan karbon biru (blue carbon). Ketika restorasi menurun, kekeruhan sungai meningkat dan keanekaragaman hayati terkikis akibat limpasan industri.',
    metrics: (state) => [
      { label: 'Indeks Air', value: `${state.waterIndex}/100` },
      { label: 'Serapan Karbon', value: `${Math.round(state.params.restoration * 36)} t/thn` },
      { label: 'Tutupan Tajuk', value: `${Math.round(18 + state.params.restoration * 0.68)}%` }
    ]
  },
  {
    id: 'S1',
    number: '03',
    pillar: 'S',
    pillarLabel: 'Social',
    title: 'Hunian & Mobilitas Publik',
    shortLabel: 'Hunian',
    standards: 'GRI 413 · SDG 11 · POJK 51',
    anchor: [3.2, 2.35, 2.8],
    focusPosition: [9.8, 5.4, 9.1],
    focusTarget: [3.0, 0.65, 2.6],
    description:
      'Blok hunian rendah emisi mengelilingi alun-alun teduh dan jalur trem listrik lingkar pulau. Investasi mobilitas publik menurunkan ketergantungan kendaraan pribadi sekaligus memperluas akses ruang hijau bagi pekerja dan warga sekitar.',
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
    title: 'Pusat K3 & Komunitas',
    shortLabel: 'K3 & Warga',
    standards: 'GRI 403 · GRI 404 · ISO 45001',
    anchor: [4.2, 1.9, -2.5],
    focusPosition: [10.4, 5.2, -7.2],
    focusTarget: [3.8, 0.55, -2.2],
    description:
      'Kampus pelatihan berkisi kayu (timber louver) menjadi ruang keselamatan kerja, peningkatan keterampilan hijau, serta dialog warga. Standar K3 yang kuat menekan angka kecelakaan kerja (LTIFR) dan menjaga lisensi sosial operasi.',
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
    title: 'Menara Transparansi & Audit',
    shortLabel: 'Audit',
    standards: 'GRI 2 · POJK 51/2017 · IFRS S1',
    anchor: [0.3, 4.15, -3.5],
    focusPosition: [4.6, 6.2, -10.4],
    focusTarget: [0.25, 1.8, -3.3],
    description:
      'Observatorium tata kelola menghubungkan seluruh zona lewat jalur keterlacakan data audit. Ketika transparansi meningkat, cincin telemetri berputar selaras dan risiko greenwashing maupun biaya modal (cost of capital) menurun.',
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
    anchor: [1.85, 2.15, 5.15],
    focusPosition: [6.4, 5.0, 11.4],
    focusTarget: [1.65, 0.35, 5.0],
    description:
      'Dermaga logistik estuari menguji pemasok dengan jejak karbon terverifikasi dan tongkang listrik berkecepatan rendah. Audit rantai pasok yang ketat mengurangi eksposur emisi tidak langsung (Scope 3) dan risiko pelanggaran etika.',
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

  // Real-world illustrative derived metrics
  const scope12 = Math.round(28500 * (1 - params.renewableMix * 0.0086));
  const scope3 = Math.round(44000 * (1 - params.supplyChain * 0.0072));
  const carbonSink = Math.round(params.restoration * 36);
  const totalEmissions = Math.max(1200, scope12 + scope3 - carbonSink);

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
