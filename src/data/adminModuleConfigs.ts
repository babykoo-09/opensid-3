import type { DataTableRecord } from '../components/AdminDataTable';

export interface TableColumnDef {
  key: string;
  label: string;
  mono?: boolean;
  align?: 'left' | 'center' | 'right';
}

export interface TableFieldDef {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'textarea' | 'select';
  placeholder?: string;
  required?: boolean;
  options?: string[];
}

export interface ModuleTableSchema {
  key: string;
  addButtonLabel?: string;
  statusLabels?: { active: string; inactive: string };
  columns: TableColumnDef[];
  formFields: TableFieldDef[];
  seedRecords: DataTableRecord[];
  description?: string;
}

function makeRec(
  id: string,
  nama: string,
  status: 'Aktif' | 'Tidak Aktif',
  fields: Record<string, string>
): DataTableRecord {
  return { id, nama, status, fields };
}

/**
 * Konfigurasi kolom, formulir, dan data awal sesuai modul & sub-menu OpenSID 2607.0.1 (demosid.opendesa.id).
 */
export const MODULE_TABLE_SCHEMAS: Record<string, ModuleTableSchema> = {
  // === KEPENDUDUKAN ===
  'kependudukan/penduduk': {
    key: 'kependudukan/penduduk',
    addButtonLabel: 'Tambah Penduduk',
    columns: [
      { key: 'nik', label: 'NIK', mono: true },
      { key: 'nama', label: 'NAMA LENGKAP' },
      { key: 'noKk', label: 'NO. KK', mono: true },
      { key: 'jenisKelamin', label: 'JK', align: 'center' },
      { key: 'dusun', label: 'DUSUN / ALAMAT' },
      { key: 'pekerjaan', label: 'PEKERJAAN' },
    ],
    formFields: [
      { key: 'nik', label: 'NIK (16 Digit)', required: true, placeholder: '350712...' },
      { key: 'nama', label: 'Nama Lengkap', required: true },
      { key: 'noKk', label: 'Nomor KK', placeholder: '350712...' },
      { key: 'jenisKelamin', label: 'Jenis Kelamin', type: 'select', options: ['L', 'P'] },
      { key: 'dusun', label: 'Dusun / Alamat', placeholder: 'Dusun Krajan RT 001/RW 001' },
      { key: 'pekerjaan', label: 'Pekerjaan' },
    ],
    seedRecords: [
      makeRec('pdk-1', 'Budi Santoso', 'Aktif', { nik: '3507121504850001', noKk: '3507120101100021', jenisKelamin: 'L', dusun: 'Dusun Krajan RT 002/RW 001', pekerjaan: 'Wiraswasta' }),
      makeRec('pdk-2', 'Siti Aminah', 'Aktif', { nik: '3507125208890002', noKk: '3507120101100021', jenisKelamin: 'P', dusun: 'Dusun Krajan RT 002/RW 001', pekerjaan: 'Perangkat Desa' }),
      makeRec('pdk-3', 'Slamet Riyadi', 'Aktif', { nik: '3507120911740003', noKk: '3507120403080015', jenisKelamin: 'L', dusun: 'Dusun Sawah Kidul RT 001/RW 003', pekerjaan: 'Petani' }),
      makeRec('pdk-4', 'Rina Marlina', 'Aktif', { nik: '3507124405920004', noKk: '3507121205190042', jenisKelamin: 'P', dusun: 'Dusun Wetan RT 003/RW 002', pekerjaan: 'Pedagang' }),
      makeRec('pdk-5', 'Agus Setiawan', 'Aktif', { nik: '3507121907840005', noKk: '3507120909120008', jenisKelamin: 'L', dusun: 'Dusun Kulon RT 001/RW 004', pekerjaan: 'Karyawan Swasta' }),
    ],
  },
  'kependudukan/keluarga': {
    key: 'kependudukan/keluarga',
    addButtonLabel: 'Tambah KK',
    columns: [
      { key: 'noKk', label: 'NOMOR KK', mono: true },
      { key: 'nama', label: 'KEPALA KELUARGA' },
      { key: 'jumlahAnggota', label: 'ANGGOTA', mono: true, align: 'center' },
      { key: 'dusun', label: 'DUSUN / WILAYAH' },
      { key: 'tglTerbit', label: 'TGL TERDAFTAR', mono: true },
    ],
    formFields: [
      { key: 'noKk', label: 'Nomor Kartu Keluarga', required: true },
      { key: 'nama', label: 'Nama Kepala Keluarga', required: true },
      { key: 'jumlahAnggota', label: 'Jumlah Anggota', type: 'number' },
      { key: 'dusun', label: 'Dusun / RT / RW' },
      { key: 'tglTerbit', label: 'Tanggal Terdaftar', type: 'date' },
    ],
    seedRecords: [
      makeRec('kk-1', 'Budi Santoso', 'Aktif', { noKk: '3507120101100021', jumlahAnggota: '4', dusun: 'Dusun Krajan RT 002/RW 001', tglTerbit: '2018-04-12' }),
      makeRec('kk-2', 'Slamet Riyadi', 'Aktif', { noKk: '3507120403080015', jumlahAnggota: '5', dusun: 'Dusun Sawah Kidul RT 001/RW 003', tglTerbit: '2015-08-21' }),
      makeRec('kk-3', 'Agus Setiawan', 'Aktif', { noKk: '3507120909120008', jumlahAnggota: '3', dusun: 'Dusun Kulon RT 001/RW 004', tglTerbit: '2020-02-10' }),
    ],
  },
  'kependudukan/rumah-tangga': {
    key: 'kependudukan/rumah-tangga',
    addButtonLabel: 'Tambah Rumah Tangga',
    columns: [
      { key: 'noRtm', label: 'NO. RUMAH TANGGA', mono: true },
      { key: 'nama', label: 'KEPALA RUMAH TANGGA' },
      { key: 'jumlahKk', label: 'JML KK', mono: true, align: 'center' },
      { key: 'desil', label: 'KLASIFIKASI DTKS', align: 'center' },
      { key: 'dusun', label: 'DUSUN' },
    ],
    formFields: [
      { key: 'noRtm', label: 'Nomor Rumah Tangga', required: true },
      { key: 'nama', label: 'Kepala Rumah Tangga', required: true },
      { key: 'jumlahKk', label: 'Jumlah KK', type: 'number' },
      { key: 'desil', label: 'Klasifikasi DTKS', type: 'select', options: ['Desil 1', 'Desil 2', 'Desil 3', 'Desil 4', 'Mandiri'] },
      { key: 'dusun', label: 'Dusun' },
    ],
    seedRecords: [
      makeRec('rtm-1', 'Budi Santoso', 'Aktif', { noRtm: '350712-001', jumlahKk: '1', desil: 'Mandiri', dusun: 'Dusun Krajan' }),
      makeRec('rtm-2', 'Slamet Riyadi', 'Aktif', { noRtm: '350712-002', jumlahKk: '2', desil: 'Desil 2', dusun: 'Dusun Sawah Kidul' }),
    ],
  },
  'kependudukan/kelompok': {
    key: 'kependudukan/kelompok',
    addButtonLabel: 'Tambah Kelompok',
    columns: [
      { key: 'kode', label: 'KODE', mono: true },
      { key: 'nama', label: 'NAMA KELOMPOK' },
      { key: 'kategori', label: 'KATEGORI' },
      { key: 'ketua', label: 'KETUA' },
      { key: 'anggota', label: 'ANGGOTA', mono: true, align: 'center' },
    ],
    formFields: [
      { key: 'kode', label: 'Kode Kelompok', required: true },
      { key: 'nama', label: 'Nama Kelompok', required: true },
      { key: 'kategori', label: 'Kategori', type: 'select', options: ['Kelompok Tani', 'PKK', 'Karang Taruna', 'UMKM', 'Keagamaan'] },
      { key: 'ketua', label: 'Nama Ketua' },
      { key: 'anggota', label: 'Jumlah Anggota', type: 'number' },
    ],
    seedRecords: [
      makeRec('klp-1', 'Kelompok Tani Maju Makmur', 'Aktif', { kode: 'KTP-01', kategori: 'Kelompok Tani', ketua: 'Slamet Riyadi', anggota: '42' }),
      makeRec('klp-2', 'Karang Taruna Bhakti Mandiri', 'Aktif', { kode: 'KTR-01', kategori: 'Karang Taruna', ketua: 'Darmawan Putra', anggota: '36' }),
      makeRec('klp-3', 'TP PKK Desa Karangsari', 'Aktif', { kode: 'PKK-01', kategori: 'PKK', ketua: 'Siti Aminah', anggota: '28' }),
    ],
  },
  'kependudukan/data-suplemen': {
    key: 'kependudukan/data-suplemen',
    addButtonLabel: 'Tambah Data Suplemen',
    columns: [
      { key: 'nama', label: 'NAMA DATA SUPLEMEN' },
      { key: 'sasaran', label: 'SASARAN' },
      { key: 'terdata', label: 'JUMLAH TERDATA', mono: true, align: 'center' },
      { key: 'keterangan', label: 'KETERANGAN' },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Data Suplemen', required: true },
      { key: 'sasaran', label: 'Sasaran', type: 'select', options: ['Penduduk', 'Keluarga'] },
      { key: 'terdata', label: 'Jumlah Terdata', type: 'number' },
      { key: 'keterangan', label: 'Keterangan', type: 'textarea' },
    ],
    seedRecords: [
      makeRec('sup-1', 'Ibu Hamil Risiko Tinggi 2026', 'Aktif', { sasaran: 'Penduduk', terdata: '14', keterangan: 'Pendampingan Posyandu & Bidan Desa' }),
      makeRec('sup-2', 'Rumah Tidak Layak Huni (RTLH)', 'Aktif', { sasaran: 'Keluarga', terdata: '19', keterangan: 'Usulan program bedah rumah 2027' }),
    ],
  },
  'kependudukan/calon-pemilih': {
    key: 'kependudukan/calon-pemilih',
    addButtonLabel: 'Tambah Calon Pemilih',
    columns: [
      { key: 'nik', label: 'NIK', mono: true },
      { key: 'nama', label: 'NAMA PEMILIH' },
      { key: 'umur', label: 'USIA', mono: true, align: 'center' },
      { key: 'dusun', label: 'DUSUN / TPS' },
    ],
    formFields: [
      { key: 'nik', label: 'NIK', required: true },
      { key: 'nama', label: 'Nama Pemilih', required: true },
      { key: 'umur', label: 'Usia', type: 'number' },
      { key: 'dusun', label: 'Dusun / TPS' },
    ],
    seedRecords: [
      makeRec('dpt-1', 'Budi Santoso', 'Aktif', { nik: '3507121504850001', umur: '41', dusun: 'Dusun Krajan / TPS 01' }),
      makeRec('dpt-2', 'Rina Marlina', 'Aktif', { nik: '3507124405920004', umur: '34', dusun: 'Dusun Wetan / TPS 02' }),
    ],
  },

  // === KEHADIRAN ===
  'kehadiran/jam-kerja': {
    key: 'kehadiran/jam-kerja',
    addButtonLabel: 'Tambah Jam Kerja',
    columns: [
      { key: 'nama', label: 'HARI' },
      { key: 'jamMasuk', label: 'JAM MASUK', mono: true, align: 'center' },
      { key: 'jamKeluar', label: 'JAM KELUAR', mono: true, align: 'center' },
      { key: 'keterangan', label: 'KETERANGAN' },
    ],
    formFields: [
      { key: 'nama', label: 'Hari', required: true },
      { key: 'jamMasuk', label: 'Jam Masuk', placeholder: '08:00' },
      { key: 'jamKeluar', label: 'Jam Keluar', placeholder: '15:00' },
      { key: 'keterangan', label: 'Keterangan' },
    ],
    seedRecords: [
      makeRec('jk-1', 'Senin', 'Aktif', { jamMasuk: '08:00', jamKeluar: '15:00', keterangan: 'Hari kerja normal' }),
      makeRec('jk-2', 'Selasa', 'Aktif', { jamMasuk: '08:00', jamKeluar: '15:00', keterangan: 'Hari kerja normal' }),
      makeRec('jk-3', 'Rabu', 'Aktif', { jamMasuk: '08:00', jamKeluar: '15:00', keterangan: 'Hari kerja normal' }),
      makeRec('jk-4', 'Kamis', 'Aktif', { jamMasuk: '08:00', jamKeluar: '15:00', keterangan: 'Hari kerja normal' }),
      makeRec('jk-5', 'Jumat', 'Aktif', { jamMasuk: '08:00', jamKeluar: '11:30', keterangan: 'Pelayanan pagi' }),
    ],
  },
  'kehadiran/hari-libur': {
    key: 'kehadiran/hari-libur',
    addButtonLabel: 'Tambah Hari Libur',
    columns: [
      { key: 'tanggal', label: 'TANGGAL', mono: true },
      { key: 'nama', label: 'NAMA HARI LIBUR' },
      { key: 'keterangan', label: 'KETERANGAN' },
    ],
    formFields: [
      { key: 'tanggal', label: 'Tanggal', type: 'date', required: true },
      { key: 'nama', label: 'Nama Hari Libur', required: true },
      { key: 'keterangan', label: 'Keterangan' },
    ],
    seedRecords: [
      makeRec('hl-1', 'Hari Raya Natal', 'Aktif', { tanggal: '2026-12-25', keterangan: 'Libur Nasional' }),
      makeRec('hl-2', 'Tahun Baru 2027', 'Aktif', { tanggal: '2027-01-01', keterangan: 'Libur Nasional' }),
    ],
  },
  'kehadiran/pengajuan-izin': {
    key: 'kehadiran/pengajuan-izin',
    addButtonLabel: 'Ajukan Izin',
    statusLabels: { active: 'Disetujui', inactive: 'Menunggu' },
    columns: [
      { key: 'nama', label: 'NAMA PERANGKAT' },
      { key: 'jenis', label: 'JENIS IZIN' },
      { key: 'tanggal', label: 'TANGGAL', mono: true },
      { key: 'alasan', label: 'KETERANGAN' },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Perangkat', required: true },
      { key: 'jenis', label: 'Jenis Izin', type: 'select', options: ['Cuti Tahunan', 'Sakit', 'Dinas Luar', 'Izin Penting'] },
      { key: 'tanggal', label: 'Tanggal', type: 'date', required: true },
      { key: 'alasan', label: 'Alasan / Keterangan', type: 'textarea' },
    ],
    seedRecords: [
      makeRec('iz-1', 'Siti Aminah', 'Aktif', { jenis: 'Dinas Luar', tanggal: '2026-12-18', alasan: 'Rapat koordinasi di Kantor Kecamatan' }),
      makeRec('iz-2', 'Darmawan Putra', 'Tidak Aktif', { jenis: 'Izin Penting', tanggal: '2026-12-22', alasan: 'Keperluan keluarga' }),
    ],
  },
  'kehadiran/rekapitulasi': {
    key: 'kehadiran/rekapitulasi',
    addButtonLabel: 'Catat Absensi',
    columns: [
      { key: 'nama', label: 'NAMA PERANGKAT' },
      { key: 'jabatan', label: 'JABATAN' },
      { key: 'hadir', label: 'HADIR', mono: true, align: 'center' },
      { key: 'izin', label: 'IZIN / DINAS', mono: true, align: 'center' },
      { key: 'alpa', label: 'ALPA', mono: true, align: 'center' },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Perangkat', required: true },
      { key: 'jabatan', label: 'Jabatan' },
      { key: 'hadir', label: 'Jumlah Hadir', type: 'number' },
      { key: 'izin', label: 'Jumlah Izin/Dinas', type: 'number' },
      { key: 'alpa', label: 'Jumlah Alpa', type: 'number' },
    ],
    seedRecords: [
      makeRec('rk-1', 'H. Sutrisno, S.Sos.', 'Aktif', { jabatan: 'Kepala Desa', hadir: '21', izin: '1', alpa: '0' }),
      makeRec('rk-2', 'Rahmawati, S.AP.', 'Aktif', { jabatan: 'Sekretaris Desa', hadir: '22', izin: '0', alpa: '0' }),
      makeRec('rk-3', 'Siti Aminah', 'Aktif', { jabatan: 'Kasi Pelayanan', hadir: '20', izin: '2', alpa: '0' }),
    ],
  },
  'kehadiran/pengaduan-kehadiran': {
    key: 'kehadiran/pengaduan-kehadiran',
    addButtonLabel: 'Tambah Pengaduan',
    columns: [
      { key: 'tanggal', label: 'TANGGAL', mono: true },
      { key: 'nama', label: 'PELAPOR' },
      { key: 'alasan', label: 'ISI PENGADUAN' },
    ],
    formFields: [
      { key: 'tanggal', label: 'Tanggal', type: 'date' },
      { key: 'nama', label: 'Nama Pelapor', required: true },
      { key: 'alasan', label: 'Isi Pengaduan', type: 'textarea' },
    ],
    seedRecords: [
      makeRec('pkh-1', 'Darmawan Putra', 'Aktif', { tanggal: '2026-12-12', alasan: 'Mesin finger print sempat gagal membaca saat masuk pagi.' }),
    ],
  },
  'kehadiran/alasan-keluar': {
    key: 'kehadiran/alasan-keluar',
    addButtonLabel: 'Tambah Alasan',
    columns: [
      { key: 'nama', label: 'ALASAN KELUAR' },
      { key: 'keterangan', label: 'KETERANGAN' },
    ],
    formFields: [
      { key: 'nama', label: 'Alasan Keluar', required: true },
      { key: 'keterangan', label: 'Keterangan' },
    ],
    seedRecords: [
      makeRec('ak-1', 'Rapat Kecamatan', 'Aktif', { keterangan: 'Koordinasi pemerintahan di kecamatan' }),
      makeRec('ak-2', 'Kunjungan Lapangan', 'Aktif', { keterangan: 'Monitoring fisik pembangunan dusun' }),
    ],
  },

  // === LAYANAN SURAT ===
  'layanan-surat/pengaturan-surat': {
    key: 'layanan-surat/pengaturan-surat',
    addButtonLabel: 'Tambah Template',
    columns: [
      { key: 'kodeSurat', label: 'KODE', mono: true },
      { key: 'nama', label: 'NAMA LAYANAN SURAT' },
      { key: 'masaBerlaku', label: 'MASA BERLAKU', align: 'center' },
      { key: 'jenis', label: 'JENIS' },
    ],
    formFields: [
      { key: 'kodeSurat', label: 'Kode Surat', required: true, placeholder: 'S-01' },
      { key: 'nama', label: 'Nama Layanan Surat', required: true },
      { key: 'masaBerlaku', label: 'Masa Berlaku', placeholder: '1 Bulan' },
      { key: 'jenis', label: 'Jenis', type: 'select', options: ['TinyMCE', 'RTF / Sistem'] },
    ],
    seedRecords: [
      makeRec('ps-1', 'Surat Keterangan Domisili', 'Aktif', { kodeSurat: 'S-01', masaBerlaku: '3 Bulan', jenis: 'TinyMCE' }),
      makeRec('ps-2', 'Surat Keterangan Usaha', 'Aktif', { kodeSurat: 'S-02', masaBerlaku: '6 Bulan', jenis: 'TinyMCE' }),
      makeRec('ps-3', 'Surat Pengantar SKCK', 'Aktif', { kodeSurat: 'S-03', masaBerlaku: '1 Bulan', jenis: 'TinyMCE' }),
      makeRec('ps-4', 'Surat Keterangan Tidak Mampu', 'Aktif', { kodeSurat: 'S-04', masaBerlaku: '3 Bulan', jenis: 'TinyMCE' }),
    ],
  },
  'layanan-surat/daftar-persyaratan': {
    key: 'layanan-surat/daftar-persyaratan',
    addButtonLabel: 'Tambah Persyaratan',
    columns: [
      { key: 'nama', label: 'NAMA DOKUMEN PERSYARATAN' },
      { key: 'keterangan', label: 'CATATAN' },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Dokumen', required: true },
      { key: 'keterangan', label: 'Catatan' },
    ],
    seedRecords: [
      makeRec('pr-1', 'Fotokopi KTP Elektronik', 'Aktif', { keterangan: 'Wajib untuk seluruh permohonan surat' }),
      makeRec('pr-2', 'Fotokopi Kartu Keluarga (KK)', 'Aktif', { keterangan: 'Menyesuaikan data penduduk terbaru' }),
      makeRec('pr-3', 'Surat Pengantar RT / RW', 'Aktif', { keterangan: 'Ditandatangani Ketua RT setempat' }),
    ],
  },

  // === SEKRETARIAT ===
  'sekretariat/informasi-publik': {
    key: 'sekretariat/informasi-publik',
    addButtonLabel: 'Tambah Informasi',
    columns: [
      { key: 'nama', label: 'JUDUL DOKUMEN' },
      { key: 'kategori', label: 'KATEGORI PPID' },
      { key: 'tahun', label: 'TAHUN', mono: true, align: 'center' },
      { key: 'tanggal', label: 'TGL UPLOAD', mono: true },
    ],
    formFields: [
      { key: 'nama', label: 'Judul Dokumen', required: true },
      { key: 'kategori', label: 'Kategori PPID', type: 'select', options: ['Informasi Berkala', 'Informasi Serta Merta', 'Setiap Saat'] },
      { key: 'tahun', label: 'Tahun', type: 'number' },
      { key: 'tanggal', label: 'Tanggal Upload', type: 'date' },
    ],
    seedRecords: [
      makeRec('ip-1', 'Laporan Penyelenggaraan Pemerintahan Desa (LPPD) 2026', 'Aktif', { kategori: 'Informasi Berkala', tahun: '2026', tanggal: '2026-12-01' }),
      makeRec('ip-2', 'Infografis Realisasi APBDes Semester II', 'Aktif', { kategori: 'Informasi Berkala', tahun: '2026', tanggal: '2026-11-15' }),
    ],
  },
  'sekretariat/inventaris': {
    key: 'sekretariat/inventaris',
    addButtonLabel: 'Tambah Inventaris',
    columns: [
      { key: 'kode', label: 'KODE BARANG', mono: true },
      { key: 'nama', label: 'NAMA ASET / INVENTARIS' },
      { key: 'tahun', label: 'THN PEROLEHAN', mono: true, align: 'center' },
      { key: 'kondisi', label: 'KONDISI', align: 'center' },
      { key: 'nilai', label: 'NILAI (RP)', mono: true, align: 'right' },
    ],
    formFields: [
      { key: 'kode', label: 'Kode Barang', required: true },
      { key: 'nama', label: 'Nama Aset', required: true },
      { key: 'tahun', label: 'Tahun Perolehan', type: 'number' },
      { key: 'kondisi', label: 'Kondisi', type: 'select', options: ['Baik', 'Rusak Ringan', 'Rusak Berat'] },
      { key: 'nilai', label: 'Nilai Aset (Rp)', placeholder: '12.500.000' },
    ],
    seedRecords: [
      makeRec('inv-1', 'Komputer Layanan Anjungan Desa', 'Aktif', { kode: 'INV-001', tahun: '2025', kondisi: 'Baik', nilai: '12.500.000' }),
      makeRec('inv-2', 'Printer LaserJet Kantor Pelayanan', 'Aktif', { kode: 'INV-002', tahun: '2024', kondisi: 'Baik', nilai: '4.200.000' }),
    ],
  },
  'sekretariat/klasifikasi-surat': {
    key: 'sekretariat/klasifikasi-surat',
    addButtonLabel: 'Tambah Kode',
    columns: [
      { key: 'kode', label: 'KODE', mono: true },
      { key: 'nama', label: 'NAMA KLASIFIKASI' },
      { key: 'keterangan', label: 'URAIAN' },
    ],
    formFields: [
      { key: 'kode', label: 'Kode Klasifikasi', required: true, placeholder: '140' },
      { key: 'nama', label: 'Nama Klasifikasi', required: true },
      { key: 'keterangan', label: 'Uraian', type: 'textarea' },
    ],
    seedRecords: [
      makeRec('ks-1', 'Pemerintahan Desa', 'Aktif', { kode: '140', keterangan: 'Urusan umum pemerintahan desa dan kelembagaan' }),
      makeRec('ks-2', 'Kependudukan & Catatan Sipil', 'Aktif', { kode: '470', keterangan: 'KTP, KK, kelahiran, kematian, dan pindah' }),
      makeRec('ks-3', 'Keuangan Desa', 'Aktif', { kode: '900', keterangan: 'APBDes, LPJ, dan perbendaharaan desa' }),
    ],
  },
  'sekretariat/produk-hukum': {
    key: 'sekretariat/produk-hukum',
    addButtonLabel: 'Tambah Produk Hukum',
    columns: [
      { key: 'nomor', label: 'NOMOR / TAHUN', mono: true },
      { key: 'nama', label: 'JUDUL PERATURAN' },
      { key: 'jenis', label: 'JENIS' },
      { key: 'tanggal', label: 'TGL DITETAPKAN', mono: true },
    ],
    formFields: [
      { key: 'nomor', label: 'Nomor / Tahun', required: true, placeholder: 'No. 05 Tahun 2026' },
      { key: 'nama', label: 'Judul Peraturan', required: true },
      { key: 'jenis', label: 'Jenis', type: 'select', options: ['Perdes', 'Perkades', 'SK Kepala Desa'] },
      { key: 'tanggal', label: 'Tanggal Ditetapkan', type: 'date' },
    ],
    seedRecords: [
      makeRec('ph-1', 'Rencana Kerja Pemerintah Desa (RKPDes) Tahun 2027', 'Aktif', { nomor: 'No. 05 Tahun 2026', jenis: 'Perdes', tanggal: '2026-10-18' }),
      makeRec('ph-2', 'Penetapan Keluarga Penerima Manfaat BLT Dana Desa', 'Aktif', { nomor: 'No. 12 Tahun 2026', jenis: 'Perkades', tanggal: '2026-02-04' }),
    ],
  },
  'sekretariat/surat-masuk': {
    key: 'sekretariat/surat-masuk',
    addButtonLabel: 'Tambah Surat Masuk',
    columns: [
      { key: 'nomor', label: 'NO. SURAT', mono: true },
      { key: 'tanggal', label: 'TGL TERIMA', mono: true },
      { key: 'nama', label: 'PERIHAL' },
      { key: 'pengirim', label: 'PENGIRIM' },
    ],
    formFields: [
      { key: 'nomor', label: 'Nomor Surat', required: true },
      { key: 'tanggal', label: 'Tanggal Terima', type: 'date' },
      { key: 'nama', label: 'Perihal / Isi Singkat', required: true },
      { key: 'pengirim', label: 'Instansi Pengirim' },
    ],
    seedRecords: [
      makeRec('sm-1', 'Undangan Rapat Evaluasi Dana Desa Triwulan IV', 'Aktif', { nomor: '005/128/KEC/2026', tanggal: '2026-12-10', pengirim: 'Kantor Kecamatan Sukaresmi' }),
    ],
  },
  'sekretariat/surat-keluar': {
    key: 'sekretariat/surat-keluar',
    addButtonLabel: 'Tambah Surat Keluar',
    columns: [
      { key: 'nomor', label: 'NO. SURAT', mono: true },
      { key: 'tanggal', label: 'TGL SURAT', mono: true },
      { key: 'nama', label: 'PERIHAL' },
      { key: 'tujuan', label: 'TUJUAN' },
    ],
    formFields: [
      { key: 'nomor', label: 'Nomor Surat', required: true },
      { key: 'tanggal', label: 'Tanggal Surat', type: 'date' },
      { key: 'nama', label: 'Perihal', required: true },
      { key: 'tujuan', label: 'Tujuan Pengiriman' },
    ],
    seedRecords: [
      makeRec('sk-1', 'Pengantar Proposal Peningkatan Irigasi Tersier', 'Aktif', { nomor: '140/042/DS/2026', tanggal: '2026-12-03', tujuan: 'Dinas PUPR Kabupaten' }),
    ],
  },

  // === KEUANGAN ===
  'keuangan/laporan-apbdes': {
    key: 'keuangan/laporan-apbdes',
    addButtonLabel: 'Tambah Pos APBDes',
    columns: [
      { key: 'kode', label: 'KODE REK', mono: true },
      { key: 'nama', label: 'URAIAN APBDES' },
      { key: 'anggaran', label: 'ANGGARAN (RP)', mono: true, align: 'right' },
      { key: 'realisasi', label: 'REALISASI (RP)', mono: true, align: 'right' },
      { key: 'tahun', label: 'TAHUN', mono: true, align: 'center' },
    ],
    formFields: [
      { key: 'kode', label: 'Kode Rekening', required: true, placeholder: '4.1.1' },
      { key: 'nama', label: 'Uraian', required: true },
      { key: 'anggaran', label: 'Anggaran (Rp)' },
      { key: 'realisasi', label: 'Realisasi (Rp)' },
      { key: 'tahun', label: 'Tahun', type: 'number' },
    ],
    seedRecords: [
      makeRec('apb-1', 'Pendapatan Asli Desa (PADesa)', 'Aktif', { kode: '4.1', anggaran: '85.000.000', realisasi: '78.400.000', tahun: '2026' }),
      makeRec('apb-2', 'Dana Desa (DD)', 'Aktif', { kode: '4.2.1', anggaran: '942.000.000', realisasi: '865.500.000', tahun: '2026' }),
      makeRec('apb-3', 'Alokasi Dana Desa (ADD)', 'Aktif', { kode: '4.2.2', anggaran: '418.000.000', realisasi: '418.000.000', tahun: '2026' }),
      makeRec('apb-4', 'Belanja Bidang Pelaksanaan Pembangunan Desa', 'Aktif', { kode: '5.2', anggaran: '640.000.000', realisasi: '592.300.000', tahun: '2026' }),
    ],
  },

  // === ANALISIS ===
  'analisis/master-analisis': {
    key: 'analisis/master-analisis',
    addButtonLabel: 'Tambah Analisis',
    columns: [
      { key: 'nama', label: 'NAMA MASTER ANALISIS' },
      { key: 'subjek', label: 'SUBJEK' },
      { key: 'periode', label: 'PERIODE AKTIF', mono: true, align: 'center' },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Master Analisis', required: true },
      { key: 'subjek', label: 'Subjek', type: 'select', options: ['Penduduk', 'Keluarga', 'Rumah Tangga', 'Kelompok'] },
      { key: 'periode', label: 'Periode Aktif' },
    ],
    seedRecords: [
      makeRec('an-1', 'Pendataan Kemiskinan & DTKS Desa', 'Aktif', { subjek: 'Rumah Tangga', periode: '2026' }),
      makeRec('an-2', 'SDGs Desa – Kualitas Kesehatan & Sanitasi', 'Aktif', { subjek: 'Keluarga', periode: '2026' }),
    ],
  },

  // === BANTUAN ===
  'bantuan/program-bantuan': {
    key: 'bantuan/program-bantuan',
    addButtonLabel: 'Tambah Program',
    columns: [
      { key: 'nama', label: 'NAMA PROGRAM BANTUAN' },
      { key: 'asalDana', label: 'ASAL DANA' },
      { key: 'sasaran', label: 'SASARAN' },
      { key: 'jumlahPeserta', label: 'PESERTA', mono: true, align: 'center' },
      { key: 'periode', label: 'MASA BERLAKU', mono: true },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Program Bantuan', required: true },
      { key: 'asalDana', label: 'Asal Dana', type: 'select', options: ['Pusat', 'Provinsi', 'Kabupaten', 'Dana Desa'] },
      { key: 'sasaran', label: 'Sasaran', type: 'select', options: ['Penduduk', 'Keluarga', 'Rumah Tangga', 'Kelompok'] },
      { key: 'jumlahPeserta', label: 'Jumlah Peserta', type: 'number' },
      { key: 'periode', label: 'Masa Berlaku', placeholder: '2026' },
    ],
    seedRecords: [
      makeRec('bn-1', 'BLT Dana Desa 2026', 'Aktif', { asalDana: 'Dana Desa', sasaran: 'Rumah Tangga', jumlahPeserta: '65', periode: 'Jan - Des 2026' }),
      makeRec('bn-2', 'Program Keluarga Harapan (PKH)', 'Aktif', { asalDana: 'Pusat', sasaran: 'Keluarga', jumlahPeserta: '112', periode: '2026' }),
      makeRec('bn-3', 'Bantuan Pangan Non Tunai (BPNT)', 'Aktif', { asalDana: 'Pusat', sasaran: 'Keluarga', jumlahPeserta: '148', periode: '2026' }),
    ],
  },

  // === PERTANAHAN ===
  'pertanahan/daftar-persil': {
    key: 'pertanahan/daftar-persil',
    addButtonLabel: 'Tambah Persil',
    columns: [
      { key: 'noPersil', label: 'NO. PERSIL', mono: true },
      { key: 'kelas', label: 'KELAS TANAH', align: 'center' },
      { key: 'luas', label: 'LUAS (M²)', mono: true, align: 'right' },
      { key: 'nama', label: 'NAMA PEMILIK' },
      { key: 'lokasi', label: 'LOKASI' },
    ],
    formFields: [
      { key: 'noPersil', label: 'No. Persil', required: true },
      { key: 'kelas', label: 'Kelas Tanah', placeholder: 'S.I / D.II' },
      { key: 'luas', label: 'Luas (m²)', type: 'number' },
      { key: 'nama', label: 'Nama Pemilik', required: true },
      { key: 'lokasi', label: 'Dusun / Blok' },
    ],
    seedRecords: [
      makeRec('psl-1', 'Slamet Riyadi', 'Aktif', { noPersil: '012 / S.I', kelas: 'S.I', luas: '2.450', lokasi: 'Blok Sawah Kidul' }),
      makeRec('psl-2', 'Budi Santoso', 'Aktif', { noPersil: '045 / D.II', kelas: 'D.II', luas: '420', lokasi: 'Dusun Krajan' }),
    ],
  },
  'pertanahan/c-desa': {
    key: 'pertanahan/c-desa',
    addButtonLabel: 'Tambah C-Desa',
    columns: [
      { key: 'noC', label: 'NO. C-DESA', mono: true },
      { key: 'nama', label: 'NAMA PEMILIK' },
      { key: 'jumlahPersil', label: 'JML PERSIL', mono: true, align: 'center' },
      { key: 'lokasi', label: 'JENIS PEMILIK' },
    ],
    formFields: [
      { key: 'noC', label: 'Nomor C-Desa', required: true },
      { key: 'nama', label: 'Nama Pemilik', required: true },
      { key: 'jumlahPersil', label: 'Jumlah Persil', type: 'number' },
      { key: 'lokasi', label: 'Jenis Pemilik', type: 'select', options: ['Warga Desa', 'Luar Desa', 'Kas Desa'] },
    ],
    seedRecords: [
      makeRec('cd-1', 'Slamet Riyadi', 'Aktif', { noC: '104', jumlahPersil: '3', lokasi: 'Warga Desa' }),
      makeRec('cd-2', 'Kas Desa Karangsari', 'Aktif', { noC: '001', jumlahPersil: '5', lokasi: 'Kas Desa' }),
    ],
  },
  'pertanahan/tanah-kas-desa': {
    key: 'pertanahan/tanah-kas-desa',
    addButtonLabel: 'Tambah TKD',
    columns: [
      { key: 'noPersil', label: 'NO. SERTIFIKAT', mono: true },
      { key: 'nama', label: 'PERUNTUKAN' },
      { key: 'luas', label: 'LUAS (M²)', mono: true, align: 'right' },
      { key: 'lokasi', label: 'LOKASI' },
    ],
    formFields: [
      { key: 'noPersil', label: 'Nomor Sertifikat', required: true },
      { key: 'nama', label: 'Peruntukan Tanah', required: true },
      { key: 'luas', label: 'Luas (m²)', type: 'number' },
      { key: 'lokasi', label: 'Lokasi' },
    ],
    seedRecords: [
      makeRec('tkd-1', 'Bengkok Kepala Desa', 'Aktif', { noPersil: 'HP-00012', luas: '12.000', lokasi: 'Blok Sawah Wetan' }),
      makeRec('tkd-2', 'Lapangan Olahraga & Balai Desa', 'Aktif', { noPersil: 'HP-00015', luas: '6.800', lokasi: 'Dusun Krajan' }),
    ],
  },

  // === PEMBANGUNAN ===
  'pembangunan/daftar-pembangunan': {
    key: 'pembangunan/daftar-pembangunan',
    addButtonLabel: 'Tambah Pembangunan',
    columns: [
      { key: 'nama', label: 'NAMA KEGIATAN' },
      { key: 'sumberDana', label: 'SUMBER DANA' },
      { key: 'anggaran', label: 'ANGGARAN (RP)', mono: true, align: 'right' },
      { key: 'progres', label: 'PROGRES', mono: true, align: 'center' },
      { key: 'tahun', label: 'TAHUN', mono: true, align: 'center' },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Kegiatan Pembangunan', required: true },
      { key: 'sumberDana', label: 'Sumber Dana', type: 'select', options: ['Dana Desa', 'ADD', 'Bantuan Provinsi', 'PADesa', 'Swadaya'] },
      { key: 'anggaran', label: 'Anggaran (Rp)', placeholder: '185.000.000' },
      { key: 'progres', label: 'Progres (%)', placeholder: '100%' },
      { key: 'tahun', label: 'Tahun Anggaran', type: 'number' },
    ],
    seedRecords: [
      makeRec('pb-1', 'Rabat Beton Jalan Usaha Tani Dusun Sawah Kidul', 'Aktif', { sumberDana: 'Dana Desa', anggaran: '185.000.000', progres: '100%', tahun: '2026' }),
      makeRec('pb-2', 'Renovasi Saluran Irigasi Tersier Dusun Wetan', 'Aktif', { sumberDana: 'ADD', anggaran: '94.500.000', progres: '75%', tahun: '2026' }),
      makeRec('pb-3', 'Pembangunan Gedung Posyandu Terpadu Krajan', 'Aktif', { sumberDana: 'Bantuan Provinsi', anggaran: '120.000.000', progres: '40%', tahun: '2026' }),
    ],
  },

  // === LAPAK ===
  'lapak/produk': {
    key: 'lapak/produk',
    addButtonLabel: 'Tambah Produk',
    columns: [
      { key: 'nama', label: 'NAMA PRODUK' },
      { key: 'kategori', label: 'KATEGORI' },
      { key: 'pelapak', label: 'PELAPAK' },
      { key: 'harga', label: 'HARGA (RP)', mono: true, align: 'right' },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Produk', required: true },
      { key: 'kategori', label: 'Kategori', type: 'select', options: ['Kerajinan', 'Makanan & Minuman', 'Pertanian', 'Fashion'] },
      { key: 'pelapak', label: 'Nama Pelapak' },
      { key: 'harga', label: 'Harga (Rp)', placeholder: '45.000' },
    ],
    seedRecords: [
      makeRec('lp-1', 'Keranjang Anyaman Bambu Serbaguna', 'Aktif', { kategori: 'Kerajinan', pelapak: 'UMKM Bambu Jaya', harga: '45.000' }),
      makeRec('lp-2', 'Kopi Robusta Sangrai 250g', 'Aktif', { kategori: 'Makanan & Minuman', pelapak: 'Tani Makmur', harga: '35.000' }),
    ],
  },
  'lapak/pelapak': {
    key: 'lapak/pelapak',
    addButtonLabel: 'Tambah Pelapak',
    columns: [
      { key: 'nama', label: 'NAMA USAHA / PELAPAK' },
      { key: 'pemilik', label: 'PEMILIK' },
      { key: 'telepon', label: 'NO. WHATSAPP', mono: true },
      { key: 'jumlahProduk', label: 'PRODUK', mono: true, align: 'center' },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Usaha / Pelapak', required: true },
      { key: 'pemilik', label: 'Nama Pemilik' },
      { key: 'telepon', label: 'No. WhatsApp' },
      { key: 'jumlahProduk', label: 'Jumlah Produk', type: 'number' },
    ],
    seedRecords: [
      makeRec('pl-1', 'UMKM Bambu Jaya', 'Aktif', { pemilik: 'Rina Marlina', telepon: '0812-3456-7788', jumlahProduk: '8' }),
      makeRec('pl-2', 'Tani Makmur', 'Aktif', { pemilik: 'Slamet Riyadi', telepon: '0813-2211-9900', jumlahProduk: '4' }),
    ],
  },
  'lapak/kategori-lapak': {
    key: 'lapak/kategori-lapak',
    addButtonLabel: 'Tambah Kategori',
    columns: [
      { key: 'nama', label: 'NAMA KATEGORI' },
      { key: 'keterangan', label: 'SLUG' },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Kategori', required: true },
      { key: 'keterangan', label: 'Slug' },
    ],
    seedRecords: [
      makeRec('kl-1', 'Kerajinan', 'Aktif', { keterangan: 'kerajinan' }),
      makeRec('kl-2', 'Makanan & Minuman', 'Aktif', { keterangan: 'makanan-minuman' }),
      makeRec('kl-3', 'Pertanian', 'Aktif', { keterangan: 'pertanian' }),
    ],
  },

  // === OPENDK ===
  'opendk/pesan-opendk': {
    key: 'opendk/pesan-opendk',
    addButtonLabel: 'Tulis Pesan',
    columns: [
      { key: 'tanggal', label: 'TANGGAL', mono: true },
      { key: 'nama', label: 'JUDUL PESAN' },
      { key: 'arah', label: 'ARAH', align: 'center' },
    ],
    formFields: [
      { key: 'tanggal', label: 'Tanggal', type: 'date' },
      { key: 'nama', label: 'Judul Pesan', required: true },
      { key: 'arah', label: 'Arah', type: 'select', options: ['Masuk (Kecamatan)', 'Keluar (Desa)'] },
    ],
    seedRecords: [
      makeRec('dk-1', 'Permintaan Rekap Data Penduduk Triwulan IV', 'Aktif', { tanggal: '2026-12-12', arah: 'Masuk (Kecamatan)' }),
    ],
  },

  // === PENGADUAN ===
  'pengaduan/daftar-pengaduan': {
    key: 'pengaduan/daftar-pengaduan',
    addButtonLabel: 'Tambah Pengaduan',
    statusLabels: { active: 'Diproses', inactive: 'Menunggu' },
    columns: [
      { key: 'tanggal', label: 'TANGGAL', mono: true },
      { key: 'pelapor', label: 'PELAPOR' },
      { key: 'nama', label: 'JUDUL PENGADUAN' },
      { key: 'tindakLanjut', label: 'TINDAK LANJUT' },
    ],
    formFields: [
      { key: 'tanggal', label: 'Tanggal', type: 'date' },
      { key: 'pelapor', label: 'Nama Pelapor', required: true },
      { key: 'nama', label: 'Judul Pengaduan', required: true },
      { key: 'tindakLanjut', label: 'Catatan Tindak Lanjut', type: 'textarea' },
    ],
    seedRecords: [
      makeRec('pg-1', 'Lampu Penerangan Jalan RT 03 Padam', 'Aktif', { tanggal: '2026-12-14', pelapor: 'Warga Dusun Krajan', tindakLanjut: 'Dijadwalkan penggantian oleh tim teknis.' }),
      makeRec('pg-2', 'Saluran Drainase Tersumbat Pasca Hujan', 'Tidak Aktif', { tanggal: '2026-12-16', pelapor: 'Slamet Riyadi', tindakLanjut: 'Menunggu survei lokasi.' }),
    ],
  },

  // === HUBUNG WARGA (Daftar Kontak Pengurus / Kepala Desa) ===
  'hubung-warga/daftar-kontak': {
    key: 'hubung-warga/daftar-kontak',
    addButtonLabel: 'Tambah Kontak Pengurus',
    columns: [
      { key: 'nama', label: 'NAMA LENGKAP' },
      { key: 'jabatan', label: 'JABATAN' },
      { key: 'telepon', label: 'NO. HP / WA', mono: true },
      { key: 'email', label: 'EMAIL' },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Lengkap', required: true },
      { key: 'jabatan', label: 'Jabatan', type: 'select', options: ['Kepala Desa', 'Sekretaris Desa', 'Kasi Pemerintahan', 'Kasi Kesejahteraan', 'Kaur Keuangan', 'Ketua BPD', 'Kepala Dusun'] },
      { key: 'telepon', label: 'No. HP / WhatsApp', required: true },
      { key: 'email', label: 'Email' },
    ],
    seedRecords: [
      makeRec('hw-1', 'H. Sutrisno, S.Sos.', 'Aktif', { jabatan: 'Kepala Desa', telepon: '0812-3456-7890', email: 'kades@desa.id' }),
      makeRec('hw-2', 'Ahmad Fauzi, S.AP.', 'Aktif', { jabatan: 'Sekretaris Desa', telepon: '0812-3456-7891', email: 'sekdes@desa.id' }),
      makeRec('hw-3', 'H. Rahmat Hidayat', 'Aktif', { jabatan: 'Ketua BPD', telepon: '0813-9876-5432', email: 'bpd@desa.id' }),
      makeRec('hw-4', 'Herman Susanto', 'Aktif', { jabatan: 'Kepala Dusun', telepon: '0852-1122-3344', email: 'kadus.herman@desa.id' }),
    ],
  },

  // === PENGATURAN ===
  'pengaturan/pengguna': {
    key: 'pengaturan/pengguna',
    addButtonLabel: 'Tambah Pengguna',
    columns: [
      { key: 'username', label: 'USERNAME', mono: true },
      { key: 'nama', label: 'NAMA LENGKAP' },
      { key: 'grup', label: 'GRUP HAK AKSES' },
      { key: 'email', label: 'EMAIL' },
    ],
    formFields: [
      { key: 'username', label: 'Username', required: true },
      { key: 'nama', label: 'Nama Lengkap', required: true },
      { key: 'grup', label: 'Grup', type: 'select', options: ['Administrator', 'Operator', 'Redaksi', 'Kontributor'] },
      { key: 'email', label: 'Email' },
    ],
    seedRecords: [
      makeRec('usr-1', 'Administrator Desa', 'Aktif', { username: 'admin', grup: 'Administrator', email: 'admin@desa.id' }),
      makeRec('usr-2', 'Operator Layanan', 'Aktif', { username: 'operator', grup: 'Operator', email: 'operator@desa.id' }),
    ],
  },
  'pengaturan/grup': {
    key: 'pengaturan/grup',
    addButtonLabel: 'Tambah Grup',
    columns: [
      { key: 'nama', label: 'NAMA GRUP PENGGUNA' },
      { key: 'jenis', label: 'JENIS', align: 'center' },
      { key: 'keterangan', label: 'HAK AKSES' },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Grup', required: true },
      { key: 'jenis', label: 'Jenis', type: 'select', options: ['Sistem', 'Tambahan'] },
      { key: 'keterangan', label: 'Ringkasan Hak Akses' },
    ],
    seedRecords: [
      makeRec('grp-1', 'Administrator', 'Aktif', { jenis: 'Sistem', keterangan: 'Akses penuh seluruh modul' }),
      makeRec('grp-2', 'Operator', 'Aktif', { jenis: 'Sistem', keterangan: 'Kependudukan, Layanan Surat & Buku Desa' }),
      makeRec('grp-3', 'Redaksi', 'Aktif', { jenis: 'Sistem', keterangan: 'Admin Web, Artikel, Galeri & Komentar' }),
    ],
  },

  // === ADMIN WEB ===
  'admin-web/kategori': {
    key: 'admin-web/kategori',
    addButtonLabel: 'Tambah',
    columns: [
      { key: 'nama', label: 'NAMA KATEGORI' },
      { key: 'keterangan', label: 'SLUG', mono: true },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Kategori', required: true },
      { key: 'keterangan', label: 'Slug' },
    ],
    seedRecords: [
      makeRec('kat-1', 'Berita Desa', 'Aktif', { keterangan: 'berita-desa' }),
      makeRec('kat-2', 'Pengumuman', 'Aktif', { keterangan: 'pengumuman' }),
      makeRec('kat-3', 'Pembangunan', 'Aktif', { keterangan: 'pembangunan' }),
      makeRec('kat-4', 'Potensi Desa', 'Aktif', { keterangan: 'potensi-desa' }),
    ],
  },
  'admin-web/widget': {
    key: 'admin-web/widget',
    addButtonLabel: 'Tambah',
    columns: [
      { key: 'nama', label: 'JUDUL WIDGET' },
      { key: 'keterangan', label: 'JENIS WIDGET' },
    ],
    formFields: [
      { key: 'nama', label: 'Judul Widget', required: true },
      { key: 'keterangan', label: 'Jenis Widget', type: 'select', options: ['Widget Sistem', 'Widget Statis', 'Widget Dinamis'] },
    ],
    seedRecords: [
      makeRec('wid-1', 'Layanan Mandiri / Masuk', 'Aktif', { keterangan: 'Widget Sistem' }),
      makeRec('wid-2', 'Menu Kategori', 'Aktif', { keterangan: 'Widget Sistem' }),
      makeRec('wid-3', 'Statistik Penduduk', 'Aktif', { keterangan: 'Widget Sistem' }),
      makeRec('wid-4', 'Peta Wilayah Desa', 'Aktif', { keterangan: 'Widget Sistem' }),
      makeRec('wid-5', 'Peta Lokasi Kantor', 'Aktif', { keterangan: 'Widget Sistem' }),
      makeRec('wid-6', 'Aparatur Desa', 'Aktif', { keterangan: 'Widget Sistem' }),
      makeRec('wid-7', 'Media Sosial', 'Aktif', { keterangan: 'Widget Sistem' }),
    ],
  },
  'admin-web/menu': {
    key: 'admin-web/menu',
    addButtonLabel: 'Tambah',
    columns: [
      { key: 'nama', label: 'NAMA MENU' },
      { key: 'url', label: 'LINK', mono: true },
      { key: 'keterangan', label: 'JENIS' },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Menu', required: true },
      { key: 'url', label: 'Tautan / URL', placeholder: '/profil-desa' },
      { key: 'keterangan', label: 'Jenis', type: 'select', options: ['Menu Statis', 'Eksternal'] },
    ],
    seedRecords: [
      makeRec('mn-1', 'Beranda', 'Aktif', { url: '/', keterangan: 'Menu Statis' }),
      makeRec('mn-2', 'Profil Desa', 'Aktif', { url: '/profil-desa', keterangan: 'Menu Statis' }),
      makeRec('mn-3', 'Data Statistik', 'Aktif', { url: '/data-statistik', keterangan: 'Menu Statis' }),
      makeRec('mn-4', 'Layanan Mandiri', 'Aktif', { url: '/layanan-mandiri', keterangan: 'Menu Statis' }),
    ],
  },
  'admin-web/sinergi-program': {
    key: 'admin-web/sinergi-program',
    addButtonLabel: 'Tambah',
    columns: [
      { key: 'nama', label: 'JUDUL' },
      { key: 'url', label: 'TAUTAN', mono: true },
      { key: 'keterangan', label: 'KATEGORI' },
    ],
    formFields: [
      { key: 'nama', label: 'Judul Program', required: true },
      { key: 'url', label: 'Tautan URL' },
      { key: 'keterangan', label: 'Kategori' },
    ],
    seedRecords: [
      makeRec('sp-1', 'Kementerian Desa PDTT', 'Aktif', { url: 'https://kemendesa.go.id', keterangan: 'Pemerintah Pusat' }),
      makeRec('sp-2', 'OpenDesa & Komunitas OpenSID', 'Aktif', { url: 'https://github.com/OpenSID/OpenSID', keterangan: 'Komunitas' }),
      makeRec('sp-3', 'Portal Satu Data Indonesia', 'Aktif', { url: 'https://data.go.id', keterangan: 'Data Terbuka' }),
    ],
  },
  'admin-web/tema': {
    key: 'admin-web/tema',
    addButtonLabel: 'Tambah',
    columns: [
      { key: 'nama', label: 'NAMA TEMA' },
      { key: 'keterangan', label: 'KETERANGAN' },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Tema', required: true },
      { key: 'keterangan', label: 'Keterangan' },
    ],
    seedRecords: [
      makeRec('tm-1', 'Natra v2409.0.0', 'Aktif', { keterangan: 'Tema Publik Bawaan' }),
      makeRec('tm-2', 'Klasik', 'Tidak Aktif', { keterangan: 'Tema Alternatif' }),
      makeRec('tm-3', 'Esensi', 'Tidak Aktif', { keterangan: 'Tema Modern' }),
    ],
  },
  'admin-web/slider': {
    key: 'admin-web/slider',
    addButtonLabel: 'Tambah',
    columns: [
      { key: 'nama', label: 'JUDUL SLIDER' },
      { key: 'keterangan', label: 'POSISI' },
    ],
    formFields: [
      { key: 'nama', label: 'Judul Slider', required: true },
      { key: 'keterangan', label: 'Posisi' },
    ],
    seedRecords: [
      makeRec('sl-1', 'Banner Selamat Datang Website Desa', 'Aktif', { keterangan: 'Slider Utama' }),
      makeRec('sl-2', 'Layanan Mandiri Online Warga', 'Aktif', { keterangan: 'Slider Informasi' }),
    ],
  },
  'admin-web/teks-berjalan': {
    key: 'admin-web/teks-berjalan',
    addButtonLabel: 'Tambah',
    columns: [
      { key: 'nama', label: 'TEKS' },
      { key: 'keterangan', label: 'POSISI' },
    ],
    formFields: [
      { key: 'nama', label: 'Isi Teks Berjalan', required: true },
      { key: 'keterangan', label: 'Posisi', type: 'select', options: ['Atas', 'Bawah'] },
    ],
    seedRecords: [
      makeRec('tb-1', 'Selamat datang di Website Resmi Pemerintah Desa.', 'Aktif', { keterangan: 'Atas' }),
      makeRec('tb-2', 'Jam pelayanan Kantor Desa: Senin - Jumat, 08:00 - 15:00 WIB.', 'Aktif', { keterangan: 'Atas' }),
    ],
  },

  // === LAYANAN MANDIRI ===
  'layanan-mandiri/pendaftar': {
    key: 'layanan-mandiri/pendaftar',
    addButtonLabel: 'Tambah Pendaftar',
    columns: [
      { key: 'nik', label: 'NIK', mono: true },
      { key: 'nama', label: 'NAMA PENDUDUK' },
      { key: 'telepon', label: 'NO. WHATSAPP', mono: true },
      { key: 'pinStatus', label: 'AKSES PIN', align: 'center' },
    ],
    formFields: [
      { key: 'nik', label: 'NIK (16 Digit)', required: true },
      { key: 'nama', label: 'Nama Penduduk', required: true },
      { key: 'telepon', label: 'No. WhatsApp' },
      { key: 'pinStatus', label: 'Status PIN', type: 'select', options: ['Terverifikasi', 'Reset Diminta'] },
    ],
    seedRecords: [
      makeRec('lm-1', 'Budi Santoso', 'Aktif', { nik: '3507121504850001', telepon: '0812-3456-7890', pinStatus: 'Terverifikasi' }),
      makeRec('lm-2', 'Rina Marlina', 'Aktif', { nik: '3507124405920004', telepon: '0812-9876-5432', pinStatus: 'Terverifikasi' }),
    ],
  },

  // === SATU DATA ===
  'satu-data/katalog-data': {
    key: 'satu-data/katalog-data',
    addButtonLabel: 'Tambah Dataset',
    columns: [
      { key: 'nama', label: 'NAMA DATASET' },
      { key: 'format', label: 'FORMAT', mono: true, align: 'center' },
      { key: 'frekuensi', label: 'PEMBARUAN', align: 'center' },
      { key: 'keterangan', label: 'KATEGORI' },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Dataset', required: true },
      { key: 'format', label: 'Format', type: 'select', options: ['JSON / CSV', 'GeoJSON', 'PDF / XLS'] },
      { key: 'frekuensi', label: 'Frekuensi Pembaruan', type: 'select', options: ['Bulanan', 'Triwulan', 'Tahunan'] },
      { key: 'keterangan', label: 'Kategori' },
    ],
    seedRecords: [
      makeRec('sd-1', 'Dataset Kependudukan per Dusun', 'Aktif', { format: 'JSON / CSV', frekuensi: 'Bulanan', keterangan: 'Kependudukan' }),
      makeRec('sd-2', 'Dataset Realisasi APBDes 2026', 'Aktif', { format: 'JSON / CSV', frekuensi: 'Triwulan', keterangan: 'Keuangan' }),
      makeRec('sd-3', 'Batas Wilayah Administratif Desa', 'Aktif', { format: 'GeoJSON', frekuensi: 'Tahunan', keterangan: 'Geospasial' }),
    ],
  },

  // === BUKU TAMU ===
  'buku-tamu/data-tamu': {
    key: 'buku-tamu/data-tamu',
    addButtonLabel: 'Catat Tamu',
    columns: [
      { key: 'tanggal', label: 'TANGGAL', mono: true },
      { key: 'nama', label: 'NAMA TAMU' },
      { key: 'instansi', label: 'ASAL / INSTANSI' },
      { key: 'tujuan', label: 'BERTEMU' },
      { key: 'keperluan', label: 'KEPERLUAN' },
    ],
    formFields: [
      { key: 'tanggal', label: 'Tanggal Kunjungan', type: 'date' },
      { key: 'nama', label: 'Nama Tamu', required: true },
      { key: 'instansi', label: 'Asal / Instansi' },
      { key: 'tujuan', label: 'Pihak yang Dituju', placeholder: 'Kepala Desa / Sekretaris Desa' },
      { key: 'keperluan', label: 'Keperluan', type: 'textarea' },
    ],
    seedRecords: [
      makeRec('bt-1', 'Ahmad Fauzi', 'Aktif', { tanggal: '2026-12-16', instansi: 'Dinas PMD Kabupaten', tujuan: 'Sekretaris Desa', keperluan: 'Koordinasi verifikasi RKPDes 2027' }),
      makeRec('bt-2', 'Dr. Lestari Wulandari', 'Aktif', { tanggal: '2026-12-12', instansi: 'Puskesmas Sukaresmi', tujuan: 'Kasi Kesejahteraan', keperluan: 'Sinkronisasi data Posyandu lansia' }),
    ],
  },
  'buku-tamu/pertanyaan': {
    key: 'buku-tamu/pertanyaan',
    addButtonLabel: 'Tambah Pertanyaan',
    columns: [
      { key: 'nama', label: 'PERTANYAAN SURVEI KEPUASAN' },
      { key: 'keterangan', label: 'ASPEK PENILAIAN' },
    ],
    formFields: [
      { key: 'nama', label: 'Pertanyaan Survei', required: true },
      { key: 'keterangan', label: 'Aspek Penilaian' },
    ],
    seedRecords: [
      makeRec('bp-1', 'Bagaimana penilaian Anda terhadap kecepatan pelayanan kantor desa?', 'Aktif', { keterangan: 'Kecepatan Layanan' }),
      makeRec('bp-2', 'Bagaimana keramahan aparatur desa saat memberikan layanan?', 'Aktif', { keterangan: 'Keramahan Petugas' }),
    ],
  },
  'buku-tamu/keperluan': {
    key: 'buku-tamu/keperluan',
    addButtonLabel: 'Tambah Keperluan',
    columns: [
      { key: 'nama', label: 'NAMA KEPERLUAN' },
      { key: 'keterangan', label: 'KETERANGAN' },
    ],
    formFields: [
      { key: 'nama', label: 'Nama Keperluan', required: true },
      { key: 'keterangan', label: 'Keterangan' },
    ],
    seedRecords: [
      makeRec('bk-1', 'Pengurusan Surat Keterangan', 'Aktif', { keterangan: 'Layanan administrasi warga' }),
      makeRec('bk-2', 'Koordinasi Instansi / Dinas', 'Aktif', { keterangan: 'Kunjungan kedinasan' }),
      makeRec('bk-3', 'Konsultasi Program Desa', 'Aktif', { keterangan: 'Musyawarah & aspirasi warga' }),
    ],
  },
};
