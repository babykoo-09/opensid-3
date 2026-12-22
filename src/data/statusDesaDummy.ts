export type IdmDimensi = 'IKS' | 'IKE' | 'IKL';

export interface IdmIndikatorItem {
  no: number;
  dimensi: IdmDimensi;
  indikator: string;
  skor: number;
  keterangan: string;
  kegiatan: string;
  nilaiPlus: number;
  pusat: string;
  provinsi: string;
  kabupaten: string;
  desa: string;
  csr: string;
  lainnya: string;
}

export interface IdmYearData {
  tahun: number;
  iks: number;
  ike: number;
  ikl: number;
  skor: number;
  status: string;
  targetStatus: string;
  skorMinimal: number;
  penambahan: number;
  indikatorIks: IdmIndikatorItem[];
  indikatorIke: IdmIndikatorItem[];
  indikatorIkl: IdmIndikatorItem[];
}

export interface SdgsGoalItem {
  no: number;
  title: string;
  score: number;
}

export function getIdmYears(): number[] {
  const maxYear = Math.max(2026, new Date().getFullYear());
  const years: number[] = [];
  for (let y = 2020; y <= maxYear; y++) {
    years.push(y);
  }
  return years;
}

export const IDM_YEARS = getIdmYears();

/**
 * Daftar tahun simulasi error (dikosongkan agar seluruh tahun di dropdown IDM dapat dimuat dengan benar).
 */
export const IDM_SIMULATED_ERROR_YEARS = new Set<number>();


interface RawIndikator {
  dimensi: IdmDimensi;
  no: number;
  indikator: string;
  skor2021: number;
  keterangan: string;
  kegiatan: string;
  pusat?: string;
  provinsi?: string;
  kabupaten?: string;
  desa?: string;
  csr?: string;
  lainnya?: string;
}

// Data lengkap 50 indikator resmi IDM (35 IKS + 12 IKE + 3 IKL) sesuai tampilan OpenSID
const RAW_IKS: RawIndikator[] = [
  { dimensi: 'IKS', no: 1, indikator: 'Skor Akses Sarkes', skor2021: 5, keterangan: 'Waktu tempuh dari ≤ 30 Menit', kegiatan: '-', kabupaten: 'Dinkes, PU' },
  { dimensi: 'IKS', no: 2, indikator: 'Skor Dokter', skor2021: 0, keterangan: 'Jumlah Dokter Tidak ada', kegiatan: 'Pengadaan Min 1 org Dokter', kabupaten: 'DINKES' },
  { dimensi: 'IKS', no: 3, indikator: 'Skor Bidan', skor2021: 1, keterangan: 'Jumlah bidan Tidak ada', kegiatan: 'Pengadaan Min 1 org Bidan', kabupaten: 'DINKES' },
  { dimensi: 'IKS', no: 4, indikator: 'Skor Nakes Lain', skor2021: 0, keterangan: 'Jumlah tenaga kesehatan lainnya tidak ada', kegiatan: 'Pengadaan Nakes Min 5 Org', kabupaten: 'DINKES' },
  { dimensi: 'IKS', no: 5, indikator: 'Skor Tingkat Kepesertaan BPJS', skor2021: 5, keterangan: 'Jumlah peserta BPJS/jumlah penduduk > 0,75', kegiatan: '-', kabupaten: 'DINKES', lainnya: 'BPJS' },
  { dimensi: 'IKS', no: 6, indikator: 'Skor Akses Poskesdes', skor2021: 1, keterangan: 'Jarak tempuh menuju Poskesdes > 3500 Meter', kegiatan: 'Pembangunan Poskesdes', kabupaten: 'DINKES' },
  { dimensi: 'IKS', no: 7, indikator: 'Skor Aktivitas Posyandu', skor2021: 5, keterangan: 'Jumlah Posyandu aktif 1 bulan sekali/ Jumlah Posyandu > 0,75', kegiatan: '-', provinsi: 'DPMD', kabupaten: 'DPMD, DINKES', desa: 'DD' },
  { dimensi: 'IKS', no: 8, indikator: 'Skor Akses SD/MI', skor2021: 5, keterangan: 'Jarak tempuh menuju SD atau MI = 3000 Meter', kegiatan: '-', kabupaten: 'DISDIK, PU' },
  { dimensi: 'IKS', no: 9, indikator: 'Skor Akses SMP/MTS', skor2021: 5, keterangan: 'Jarak tempuh menuju SMP atau MTs ≤ 6000 Meter', kegiatan: '-', kabupaten: 'DISDIK, PU' },
  { dimensi: 'IKS', no: 10, indikator: 'Skor Akses SMA/SMK', skor2021: 5, keterangan: 'Jarak tempuh menuju SMU atau SMK ≤ 6000 Meter', kegiatan: '-', provinsi: 'DISDIK', kabupaten: 'PU' },
  { dimensi: 'IKS', no: 11, indikator: 'Skor Ketersediaan PAUD', skor2021: 5, keterangan: 'Jumlah PAUD ≥ 1', kegiatan: '-', provinsi: 'DISDIK', kabupaten: 'DISDIK', desa: 'DD' },
  { dimensi: 'IKS', no: 12, indikator: 'Skor Ketersediaan PKBM/ Paket ABC', skor2021: 1, keterangan: 'Jumlah PKBM atau Paket ABC Tidak ada', kegiatan: 'Pelaksanaan Kegiatan PKBM/Kejar Paket A B C', kabupaten: 'DISDIK' },
  { dimensi: 'IKS', no: 13, indikator: 'Skor Ketersediaan Kursus', skor2021: 1, keterangan: 'Jumlah Pusat Keterampilan atau Kursus Tidak ada', kegiatan: 'Pengadaan Tempat Kursus/Pelatihan', csr: 'CSR', lainnya: 'Swasta, Perorangan' },
  { dimensi: 'IKS', no: 14, indikator: 'Skor Ketersediaan Taman Baca/ Perpus Desa', skor2021: 1, keterangan: 'Taman Bacaan Masyarakat atau perpustakaan Desa tidak tersedia', kegiatan: 'Pembangunan PerpusDes/Taman Bacaan Mayarakat', pusat: 'Kemenperpus Arsip', provinsi: 'Dinas Perpus', kabupaten: 'Dinas Perpus', desa: 'DD', csr: 'CSR' },
  { dimensi: 'IKS', no: 15, indikator: 'Skor Kebiasaan Goryong', skor2021: 5, keterangan: 'Terdapat Kebiasaan Gotong Royong', kegiatan: '-', desa: 'Desa' },
  { dimensi: 'IKS', no: 16, indikator: 'Skor Frekuensi Goryong', skor2021: 5, keterangan: 'Frekuensi Gotong Royong > 2', kegiatan: '-', desa: 'Desa' },
  { dimensi: 'IKS', no: 17, indikator: 'Skor Ketersediaan Ruang Publik', skor2021: 5, keterangan: 'Ruang Publik terdapat didesa', kegiatan: '-', kabupaten: 'PU', desa: 'DD' },
  { dimensi: 'IKS', no: 18, indikator: 'Skor Kelompok OR', skor2021: 2, keterangan: 'Jumlah kelompok kegiatan olahraga 2 s.d 3', kegiatan: 'Penambahan Min 6 Kelp Olahraga', provinsi: 'DISPORA', kabupaten: 'DISPORA', desa: 'Karang Taruna' },
  { dimensi: 'IKS', no: 19, indikator: 'Skor Kegiatan OR', skor2021: 2, keterangan: 'Jumlah kegiatan olahraga 2 s.d 3', kegiatan: 'Pembangunan Min 6 Lap Olahraga', pusat: 'Kemepora/ Kemendes', provinsi: 'DISPORA', kabupaten: 'DISPORA', desa: 'DD', csr: 'CSR', lainnya: 'Perorangan' },
  { dimensi: 'IKS', no: 20, indikator: 'Skor Keragaman Agama', skor2021: 1, keterangan: 'Jumlah Jenis Agama di Desa terdapat 1', kegiatan: 'Pendataan Jenis Agama Penduduk Desa', desa: 'Desa' },
  { dimensi: 'IKS', no: 21, indikator: 'Skor Keragaman Bahasa', skor2021: 5, keterangan: 'Jumlah Bahasa yang digunakan sehari-hari > 1', kegiatan: '-', desa: 'Desa' },
  { dimensi: 'IKS', no: 22, indikator: 'Skor Keragaman Komunikasi', skor2021: 1, keterangan: 'Warga Desa terdapat 1 Suku', kegiatan: 'Pendataan Jumlah Suku yang ada didesa', desa: 'Desa' },
  { dimensi: 'IKS', no: 23, indikator: 'Skor Poskamling', skor2021: 1, keterangan: 'Tidak terdapat di Pos Keamanan Desa', kegiatan: 'Pembangunan Poskamling', desa: 'DD' },
  { dimensi: 'IKS', no: 24, indikator: 'Skor Siskamling', skor2021: 1, keterangan: 'Tidak terdapat Sistem Keamanan Lingkungan warga di Desa', kegiatan: 'Mengaktifkan Siskamling', desa: 'Desa' },
  { dimensi: 'IKS', no: 25, indikator: 'Skor Konflik', skor2021: 5, keterangan: 'Tidak terdapat atau tidak ada Konflik di Desa', kegiatan: '-', kabupaten: 'Kesbangpol' },
  { dimensi: 'IKS', no: 26, indikator: 'Skor PMKS', skor2021: 5, keterangan: 'Jumlah PMKS tidak ada atau 0', kegiatan: '-', kabupaten: 'Dinsos' },
  { dimensi: 'IKS', no: 27, indikator: 'Skor SLB', skor2021: 5, keterangan: 'Jumlah Skor SLB = 0', kegiatan: '-', provinsi: 'DIKNAS' },
  { dimensi: 'IKS', no: 28, indikator: 'Skor Akses Listrik', skor2021: 5, keterangan: '(Jumlah Keluarga Memakai listrik + non Listrik/Jumlah keluarga memakai listrik) ≥ 0,9 )', kegiatan: '-', pusat: 'ESDM', provinsi: 'ESDM', desa: 'DD', csr: 'CSR', lainnya: 'Perorangan' },
  { dimensi: 'IKS', no: 29, indikator: 'Skor Sinyal Tlp', skor2021: 5, keterangan: 'Sinyal telepon seluler di Desa Kuat', kegiatan: '-', pusat: 'Kominfo', provinsi: 'Diskominfo', kabupaten: 'Diskominfo', lainnya: 'Operator Selular' },
  { dimensi: 'IKS', no: 30, indikator: 'Skor Internet Kantor Desa', skor2021: 1, keterangan: 'Tidak terdapat atau belum ada Fasilitas Internet di Kantor Desa', kegiatan: 'Pemasangan Internet Kantor Desa', pusat: 'Kominfo/ Kemendes', desa: 'Desa', csr: 'CSR' },
  { dimensi: 'IKS', no: 31, indikator: 'Skor Akses Internet Warga', skor2021: 5, keterangan: 'Terdapat Akses internet warga di Desa', kegiatan: '-', pusat: 'Kominfo', provinsi: 'Diskominfo', kabupaten: 'Diskominfo', lainnya: 'Operator Selular' },
  { dimensi: 'IKS', no: 32, indikator: 'Skor Akses Jamban', skor2021: 5, keterangan: 'Warga Desa BAB di Jamban Sendiri', kegiatan: '-', kabupaten: 'DINSOS, DINKES', csr: 'CSR', lainnya: 'Perorangan' },
  { dimensi: 'IKS', no: 33, indikator: 'Skor Sampah', skor2021: 1, keterangan: 'Warga desa membuang sampah di Sungai, Saluran Irigasi, Danau, Laut, Got, Selokan', kegiatan: 'Warga desa membuang sampah di Sungai, Saluran Irigasi, Danau, Laut, Got, Selokan', provinsi: 'DLH', kabupaten: 'DLH, DKPP', desa: 'DD', csr: 'CSR' },
  { dimensi: 'IKS', no: 34, indikator: 'Skor Air Minum', skor2021: 4, keterangan: 'Sumber air minum berasal dari Sumur Bor/pompa, Sumur', kegiatan: 'Pemasangan PDAM/Air Ledeng Tanpa Meteran', pusat: 'PAMSIMAS, PU', kabupaten: 'PU', desa: 'DD', csr: 'CSR', lainnya: 'PDAM' },
  { dimensi: 'IKS', no: 35, indikator: 'Skor Air Mandi & Cuci', skor2021: 4, keterangan: 'Sumber air mandi dan cuci berasal dari Sumur Bor/pompa, Sumur', kegiatan: 'Pemasangan PDAM/Air Ledeng Tanpa Meteran', pusat: 'PAMSIMAS, PU', kabupaten: 'PU', desa: 'DD', csr: 'CSR', lainnya: 'PDAM' },
];

const RAW_IKE: RawIndikator[] = [
  { dimensi: 'IKE', no: 1, indikator: 'Skor Keragaman Produksi', skor2021: 5, keterangan: 'Jumlah Industri Mikro/ Jumlah KK ≥ 0,004', kegiatan: '-', provinsi: 'DISPERINDAKOP UKM', kabupaten: 'DISPERINDAKOP UKM', desa: 'DD', csr: 'CSR', lainnya: 'Perorangan' },
  { dimensi: 'IKE', no: 2, indikator: 'Skor Pertokoan', skor2021: 5, keterangan: 'Jarak ke kelompok pertokoan terdekat ≤ 7 KM', kegiatan: '-', kabupaten: 'DISPERINDAKOP UKM', lainnya: 'Perorangan, Swasta' },
  { dimensi: 'IKE', no: 3, indikator: 'Skor Pasar', skor2021: 1, keterangan: '(Total KK/jumlah pasar(permanen)) = 0', kegiatan: 'Pembangunan Pasar Permanen', pusat: 'Kemenperind, Kemendes', provinsi: 'DISPERINDAKOP UKM', kabupaten: 'DISPERINDAKOP UKM' },
  { dimensi: 'IKE', no: 4, indikator: 'Skor Toko/ Warung Kelontong', skor2021: 4, keterangan: 'Jumlah Toko dan warung kelontong = 3', kegiatan: 'Pembangunan Toko dan warung kelontong 1 Unit', desa: 'DD', lainnya: 'Perorangan' },
  { dimensi: 'IKE', no: 5, indikator: 'Skor Kedai & Penginapan', skor2021: 3, keterangan: 'Jumlah Kedai dan Penginapan = 1', kegiatan: 'Pembangunan 1 Unit Penginapan', provinsi: 'Dinas Pariwisata', kabupaten: 'Dinas Pariwisata', desa: 'DD', lainnya: 'Perorangan, Swasta' },
  { dimensi: 'IKE', no: 6, indikator: 'Skor POS & Logistik', skor2021: 0, keterangan: 'Jumlah pos dan jasa logistik = 0', kegiatan: 'Pembangunan Jasa Logistik dan Kantor Pos', desa: 'BUMDES', lainnya: 'Kantor Pos, Swasta' },
  { dimensi: 'IKE', no: 7, indikator: 'Skor Bank & BPR', skor2021: 0, keterangan: 'Jumlah bank dan BPR = 0', kegiatan: 'Fasilitasi Pembangunan Bank Pemerintah, Swasta &/ BPR', lainnya: 'Perbankan' },
  { dimensi: 'IKE', no: 8, indikator: 'Skor Kredit', skor2021: 3, keterangan: 'Jumlah fasilitas kredit = 2', kegiatan: 'Penambahan 2 jenis Fasilitas Kredit (KUR/KKPE/KUK/Kredit lainnya) (Identifikasi kekurangan akses kredit)', kabupaten: 'DISPERINDAKOP UKM', desa: 'BUMDES/ Koperasi', lainnya: 'Bank, Swasta' },
  { dimensi: 'IKE', no: 9, indikator: 'Skor Lembaga Ekonomi', skor2021: 3, keterangan: 'Jumlah koperasi aktif dan BUMDESA = 1', kegiatan: 'Pembangunan 1 unit Koperasi / BUMDES (Identifikasi yang tidak ada di desa)', kabupaten: 'DISPERINDAKOP UKM', desa: 'Desa', csr: 'CSR' },
  { dimensi: 'IKE', no: 10, indikator: 'Skor Moda Transportasi Umum', skor2021: 5, keterangan: 'Transportasi Umum ada dengan trayek tetap', kegiatan: '-', kabupaten: 'DISHUB' },
  { dimensi: 'IKE', no: 11, indikator: 'Skor Keterbukaan Wilayah', skor2021: 5, keterangan: 'Jalan di Desa dilalui oleh kendaraan bermotor roda empat atau lebih Sepanjang Tahun', kegiatan: '-', kabupaten: 'PU', desa: 'DD', csr: 'CSR' },
  { dimensi: 'IKE', no: 12, indikator: 'Skor Kualitas Jalan', skor2021: 4, keterangan: 'Jenis permukaan jalan desa Diperkeras (kerikil, batu dan lain-lain)', kegiatan: 'Peningkatan Kualitas Jalan desa (Aspal/Beton)', kabupaten: 'PU', desa: 'DD', csr: 'CSR' },
];

const RAW_IKL: RawIndikator[] = [
  { dimensi: 'IKL', no: 1, indikator: 'Skor Kualitas Lingkungan', skor2021: 5, keterangan: 'Pencemaran (air, udara, tanah, limbah disungai) di desa [jumlah pencemaran/4] = 0', kegiatan: '-', provinsi: 'DLH', kabupaten: 'DLH, DINKES' },
  { dimensi: 'IKL', no: 2, indikator: 'Skor Rawan Bencana', skor2021: 4, keterangan: 'Jenis bencana (longsor, banjir, kebakaran hutan) jenis bencana di desa = 1', kegiatan: 'Identifikasi 1 Jenis bencana (longsor, banjir, kebakaran hutan) untuk penanganan pencegahan', provinsi: 'DISHUT/KPH, BPBD', kabupaten: 'BPBD' },
  { dimensi: 'IKL', no: 3, indikator: 'Skor Tanggap Bencana', skor2021: 0, keterangan: 'Fasilitas mitigasi/tanggap bencana (peringatan dini bencana alam, peringatan dini tsunami, perlengkapan keselamatan, jalur evakuasi) jumlah fasilitas mitigasi / tanggap bencana = 0', kegiatan: 'Pembangunan/Pengadaan 3 Fasilitas Mitigasi Bencana Sesuai karakteristik wilayah (Kebutuhan sesuai hasil identifikasi kerawanan/potensi bencana)', pusat: 'BNPB, Kemendes', provinsi: 'DISHUT/KPH, BPBD, DINSOS', kabupaten: 'DPBD, DINSOS', desa: 'DD', csr: 'CSR' },
];

// Faktor nilai+ per 1 poin kekurangan: IKS = 1/(35*5*3) = 1/525, IKE = 1/(12*5*3) = 1/180, IKL = 1/(3*5*3) = 1/45
const NILAI_PLUS_UNIT: Record<IdmDimensi, number> = {
  IKS: 1 / (35 * 5 * 3),
  IKE: 1 / (12 * 5 * 3),
  IKL: 1 / (3 * 5 * 3),
};

// Penyesuaian skor per indikator untuk simulasi tahun 2020–2026 agar progres IDM realistis
function adjustScoreForYear(raw: RawIndikator, year: number): number {
  if (year < 2021) {
    const drop =
      raw.dimensi === 'IKS' && [7, 15, 17, 29, 31, 34, 35].includes(raw.no)
        ? 1
        : raw.dimensi === 'IKE' && [4, 5, 8, 9, 12].includes(raw.no)
          ? 1
          : raw.dimensi === 'IKL' && raw.no === 2
            ? 1
            : 0;
    return Math.max(0, raw.skor2021 - drop * (2021 - year));
  }
  if (year === 2021) return raw.skor2021;
  const offset = year - 2021; // 1..5
  if (raw.skor2021 >= 5) return 5;
  // Indikator keragaman agama/suku tetap konservatif
  if (raw.dimensi === 'IKS' && (raw.no === 20 || raw.no === 22)) {
    return Math.min(5, raw.skor2021 + (offset >= 4 ? 1 : 0));
  }
  const bump =
    raw.dimensi === 'IKS' && [3, 6, 14, 23, 24, 30, 33, 34, 35].includes(raw.no)
      ? Math.min(5 - raw.skor2021, Math.ceil(offset * 0.8))
      : raw.dimensi === 'IKE' && [3, 4, 5, 8, 9, 12].includes(raw.no)
        ? Math.min(5 - raw.skor2021, Math.ceil(offset * 0.5))
        : raw.dimensi === 'IKL' && raw.no === 3
          ? Math.min(5 - raw.skor2021, Math.ceil(offset * 0.7))
          : offset >= 3 && raw.skor2021 < 4
            ? 1
            : 0;
  return Math.min(5, raw.skor2021 + bump);
}

function mapRawList(list: RawIndikator[], year: number): IdmIndikatorItem[] {
  return list.map((raw) => {
    const skor = adjustScoreForYear(raw, year);
    const deficit = Math.max(0, 5 - skor);
    const nilaiPlus = deficit > 0 ? Number((deficit * NILAI_PLUS_UNIT[raw.dimensi]).toFixed(8)) : 0;
    return {
      no: raw.no,
      dimensi: raw.dimensi,
      indikator: raw.indikator,
      skor,
      keterangan: raw.keterangan,
      kegiatan: skor >= 5 ? '-' : raw.kegiatan,
      nilaiPlus,
      pusat: raw.pusat || '',
      provinsi: raw.provinsi || '',
      kabupaten: raw.kabupaten || '',
      desa: raw.desa || '',
      csr: raw.csr || '',
      lainnya: raw.lainnya || '',
    };
  });
}

export function resolveIdmStatus(skor: number): {
  status: string;
  targetStatus: string;
  skorMinimal: number;
} {
  if (skor > 0.8155) {
    return { status: 'MANDIRI', targetStatus: 'MANDIRI', skorMinimal: 0.8156 };
  }
  if (skor > 0.7072) {
    return { status: 'MAJU', targetStatus: 'MANDIRI', skorMinimal: 0.8156 };
  }
  if (skor > 0.5989) {
    return { status: 'BERKEMBANG', targetStatus: 'MAJU', skorMinimal: 0.7073 };
  }
  if (skor > 0.4907) {
    return { status: 'TERTINGGAL', targetStatus: 'BERKEMBANG', skorMinimal: 0.5990 };
  }
  return { status: 'SANGAT TERTINGGAL', targetStatus: 'TERTINGGAL', skorMinimal: 0.4908 };
}

export function computeIdmDerived(iks: number, ike: number, ikl: number) {
  const safeIks = Number.isFinite(iks) ? Math.max(0, Math.min(1, iks)) : 0;
  const safeIke = Number.isFinite(ike) ? Math.max(0, Math.min(1, ike)) : 0;
  const safeIkl = Number.isFinite(ikl) ? Math.max(0, Math.min(1, ikl)) : 0;
  const skor = Number(((safeIks + safeIke + safeIkl) / 3).toFixed(14));
  const meta = resolveIdmStatus(skor);
  const penambahan = Number(Math.max(0, meta.skorMinimal - skor).toFixed(4));
  return {
    iks: Number(safeIks.toFixed(14)),
    ike: Number(safeIke.toFixed(14)),
    ikl: Number(safeIkl.toFixed(14)),
    skor,
    status: meta.status,
    targetStatus: meta.targetStatus,
    skorMinimal: meta.skorMinimal,
    penambahan,
  };
}

export function recalculateIdmData(data: IdmYearData): IdmYearData {
  const updateItems = (items: IdmIndikatorItem[]) => {
    const unit = items.length > 0 ? 1 / (items.length * 5 * 3) : 0;
    return items.map((item) => {
      const clampedSkor = Math.max(0, Math.min(5, Number.isFinite(item.skor) ? item.skor : 0));
      const deficit = Math.max(0, 5 - clampedSkor);
      return {
        ...item,
        skor: clampedSkor,
        nilaiPlus: deficit > 0 ? Number((deficit * unit).toFixed(8)) : 0,
      };
    });
  };

  const indikatorIks = updateItems(data.indikatorIks);
  const indikatorIke = updateItems(data.indikatorIke);
  const indikatorIkl = updateItems(data.indikatorIkl);

  const iks =
    indikatorIks.length > 0
      ? indikatorIks.reduce((a, b) => a + b.skor, 0) / (indikatorIks.length * 5)
      : data.iks;
  const ike =
    indikatorIke.length > 0
      ? indikatorIke.reduce((a, b) => a + b.skor, 0) / (indikatorIke.length * 5)
      : data.ike;
  const ikl =
    indikatorIkl.length > 0
      ? indikatorIkl.reduce((a, b) => a + b.skor, 0) / (indikatorIkl.length * 5)
      : data.ikl;

  const derived = computeIdmDerived(iks, ike, ikl);
  return {
    ...data,
    ...derived,
    indikatorIks,
    indikatorIke,
    indikatorIkl,
  };
}

function buildYearData(year: number): IdmYearData {
  const indikatorIks = mapRawList(RAW_IKS, year);
  const indikatorIke = mapRawList(RAW_IKE, year);
  const indikatorIkl = mapRawList(RAW_IKL, year);

  const sumIks = indikatorIks.reduce((a, b) => a + b.skor, 0);
  const sumIke = indikatorIke.reduce((a, b) => a + b.skor, 0);
  const sumIkl = indikatorIkl.reduce((a, b) => a + b.skor, 0);

  const derived = computeIdmDerived(
    sumIks / (35 * 5),
    sumIke / (12 * 5),
    sumIkl / (3 * 5)
  );

  return {
    tahun: year,
    ...derived,
    indikatorIks,
    indikatorIke,
    indikatorIkl,
  };
}

export const DUMMY_IDM_DATA: Record<number, IdmYearData> = {
  2020: buildYearData(2020),
  2021: buildYearData(2021),
  2022: buildYearData(2022),
  2023: buildYearData(2023),
  2024: buildYearData(2024),
  2025: buildYearData(2025),
  2026: buildYearData(2026),
};

export function getDummyIdmForYear(year: number): IdmYearData {
  return DUMMY_IDM_DATA[year] ?? buildYearData(year);
}


// Skor 18 tujuan SDGs Desa persis mengikuti gambar referensi (rata-rata = 36.32)
export const DUMMY_SDGS_GOALS: SdgsGoalItem[] = [
  { no: 1, title: 'Desa Tanpa Kemiskinan', score: 53.98 },
  { no: 2, title: 'Desa Tanpa Kelaparan', score: 53.57 },
  { no: 3, title: 'Desa Sehat dan Sejahtera', score: 72.53 },
  { no: 4, title: 'Pendidikan Desa Berkualitas', score: 20.36 },
  { no: 5, title: 'Keterlibatan Perempuan Desa', score: 0 },
  { no: 6, title: 'Desa Layak Air Bersih dan Sanitasi', score: 76.65 },
  { no: 7, title: 'Desa Berenergi Bersih dan Terbarukan', score: 100 },
  { no: 8, title: 'Pertumbuhan Ekonomi Desa Merata', score: 40.23 },
  { no: 9, title: 'Infrastruktur dan Inovasi Desa Sesuai Kebutuhan', score: 0 },
  { no: 10, title: 'Desa Tanpa Kesenjangan', score: 44.75 },
  { no: 11, title: 'Kawasan Permukiman Desa Aman dan Nyaman', score: 90.38 },
  { no: 12, title: 'Konsumsi dan Produksi Desa Sadar Lingkungan', score: 0 },
  { no: 13, title: 'Desa Tanggap Perubahan Iklim', score: 0 },
  { no: 14, title: 'Desa Peduli Lingkungan Laut', score: 0 },
  { no: 15, title: 'Desa Peduli Lingkungan Darat', score: 0 },
  { no: 16, title: 'Desa Damai Berkeadilan', score: 79.62 },
  { no: 17, title: 'Kemitraan Untuk Pembangunan Desa', score: 0 },
  { no: 18, title: 'Kelembagaan Desa Dinamis dan Budaya Desa Adaptif', score: 21.65 },
];

export const DUMMY_SDGS_AVERAGE: number = Number(
  (
    DUMMY_SDGS_GOALS.reduce((sum, g) => sum + g.score, 0) /
    DUMMY_SDGS_GOALS.length
  ).toFixed(2)
);
