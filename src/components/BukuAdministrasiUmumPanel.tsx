import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Lock,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { downloadExcelTemplate, printReportTemplate } from '../utils/exportTemplate';

export type BukuAdmUmumId =
  | 'peraturan-desa'
  | 'keputusan-kades'
  | 'inventaris-kekayaan'
  | 'pemerintah-desa'
  | 'tanah-kas-desa'
  | 'tanah-di-desa'
  | 'agenda-surat-keluar'
  | 'agenda-surat-masuk'
  | 'ekspedisi'
  | 'lembaran-berita-desa';

export interface BukuMenuDef {
  id: BukuAdmUmumId;
  label: string;
  shortTitle: string;
}

export const BUKU_ADM_UMUM_MENU: BukuMenuDef[] = [
  { id: 'peraturan-desa', label: 'Buku Peraturan di Desa', shortTitle: 'Peraturan di Desa' },
  { id: 'keputusan-kades', label: 'Buku Keputusan Kepala Desa', shortTitle: 'Keputusan Kepala Desa' },
  { id: 'inventaris-kekayaan', label: 'Buku Inventaris dan Kekayaan Desa', shortTitle: 'Inventaris & Kekayaan Desa' },
  { id: 'pemerintah-desa', label: 'Buku Pemerintah Desa', shortTitle: 'Pemerintah Desa' },
  { id: 'tanah-kas-desa', label: 'Buku Tanah Kas Desa', shortTitle: 'Tanah Kas Desa' },
  { id: 'tanah-di-desa', label: 'Buku Tanah di Desa', shortTitle: 'Tanah di Desa' },
  { id: 'agenda-surat-keluar', label: 'Buku Agenda - Surat Keluar', shortTitle: 'Agenda Surat Keluar' },
  { id: 'agenda-surat-masuk', label: 'Buku Agenda - Surat Masuk', shortTitle: 'Agenda Surat Masuk' },
  { id: 'ekspedisi', label: 'Buku Ekspedisi', shortTitle: 'Ekspedisi' },
  { id: 'lembaran-berita-desa', label: 'Buku Lembaran Desa dan Berita Desa', shortTitle: 'Lembaran & Berita Desa' },
];

export interface AparatDesaRecord {
  id: string;
  nama: string;
  nipd: string;
  nip: string;
  jenisKelamin: 'Laki-laki' | 'Perempuan';
  tempatLahir: string;
  tanggalLahir: string;
  agama: string;
  pangkatGolongan: string;
  jabatan: string;
  pendidikanTerakhir: string;
  nomorSkPengangkatan: string;
  tanggalSkPengangkatan: string;
  nomorSkPemberhentian: string;
  tanggalSkPemberhentian: string;
  keterangan: string;
  status: 'Aktif' | 'Tidak Aktif';
}

interface GenericBookColumn {
  key: string;
  label: string;
  mono?: boolean;
  align?: 'left' | 'center' | 'right';
}

interface GenericBookRecord {
  id: string;
  status: 'Aktif' | 'Tidak Aktif' | 'Nonaktif / Mutasi' | 'Nonaktif / Dihapuskan';
  values: Record<string, string>;
}

const APARAT_STORAGE_KEY = 'opensid_buku_pemerintah_desa_v1';
const GENERIC_BOOKS_STORAGE_KEY = 'opensid_buku_adm_umum_books_v1';

const AGAMA_OPTIONS = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu', 'Lainnya'];
const PENDIDIKAN_OPTIONS = [
  'SD/SEDERAJAT',
  'SLTP/SEDERAJAT',
  'SLTA/SEDERAJAT',
  'D1/D2',
  'D3',
  'S1/D4',
  'S2',
  'S3',
];

const DEFAULT_APARAT_DESA: AparatDesaRecord[] = [
  {
    id: 'apd-1',
    nama: 'H. Ahmad Suryadi',
    nipd: '1975041201',
    nip: '-',
    jenisKelamin: 'Laki-laki',
    tempatLahir: 'Subang',
    tanggalLahir: '1975-04-12',
    agama: 'Islam',
    pangkatGolongan: '-',
    jabatan: 'Kepala Desa',
    pendidikanTerakhir: 'S1/D4',
    nomorSkPengangkatan: '141.1/KEP.012-DPMD/2021',
    tanggalSkPengangkatan: '2021-12-20',
    nomorSkPemberhentian: '-',
    tanggalSkPemberhentian: '',
    keterangan: 'Periode 2021–2029 (Masa Jabatan 8 Tahun)',
    status: 'Aktif',
  },
  {
    id: 'apd-2',
    nama: 'Siti Rahmawati, S.AP',
    nipd: '1988091502',
    nip: '19880915 201503 2 004',
    jenisKelamin: 'Perempuan',
    tempatLahir: 'Bandung',
    tanggalLahir: '1988-09-15',
    agama: 'Islam',
    pangkatGolongan: 'Penata Muda / III-a',
    jabatan: 'Sekretaris Desa',
    pendidikanTerakhir: 'S1/D4',
    nomorSkPengangkatan: '141.2/SK.04/DS/2022',
    tanggalSkPengangkatan: '2022-01-10',
    nomorSkPemberhentian: '-',
    tanggalSkPemberhentian: '',
    keterangan: 'Periode 2022–Selesai (Perangkat Tetap)',
    status: 'Aktif',
  },
  {
    id: 'apd-3',
    nama: 'Dedi Kurniawan',
    nipd: '1982030303',
    nip: '-',
    jenisKelamin: 'Laki-laki',
    tempatLahir: 'Subang',
    tanggalLahir: '1982-03-03',
    agama: 'Islam',
    pangkatGolongan: '-',
    jabatan: 'Kaur Keuangan',
    pendidikanTerakhir: 'SLTA/SEDERAJAT',
    nomorSkPengangkatan: '141.2/SK.08/DS/2022',
    tanggalSkPengangkatan: '2022-02-01',
    nomorSkPemberhentian: '-',
    tanggalSkPemberhentian: '',
    keterangan: 'Periode 2022–2028',
    status: 'Aktif',
  },
];

const GENERIC_BOOK_SCHEMAS: Record<
  Exclude<BukuAdmUmumId, 'pemerintah-desa'>,
  { columns: GenericBookColumn[]; seed: GenericBookRecord[] }
> = {
  'peraturan-desa': {
    columns: [
      { key: 'judul', label: 'Judul / Tentang' },
      { key: 'jenis', label: 'Jenis Peraturan' },
      { key: 'nomorTgl', label: 'No. / Tgl Ditetapkan', mono: true },
      { key: 'uraian', label: 'Uraian Singkat' },
      { key: 'tahun', label: 'Tahun', align: 'center', mono: true },
    ],
    seed: [
      {
        id: 'per-1',
        status: 'Aktif',
        values: {
          judul: 'APBDes Tahun Anggaran 2026',
          jenis: 'Peraturan Desa',
          nomorTgl: '01/PERDES/2026 · 08-01-2026',
          uraian: 'Penetapan Anggaran Pendapatan dan Belanja Desa tahun 2026.',
          tahun: '2026',
        },
      },
      {
        id: 'per-2',
        status: 'Aktif',
        values: {
          judul: 'Penjabaran APBDes Tahun 2026',
          jenis: 'Peraturan Kepala Desa',
          nomorTgl: '02/PERKADES/2026 · 12-01-2026',
          uraian: 'Rincian teknis pelaksanaan anggaran tiap bidang kegiatan.',
          tahun: '2026',
        },
      },
    ],
  },
  'keputusan-kades': {
    columns: [
      { key: 'nomorTgl', label: 'No. & Tgl Keputusan', mono: true },
      { key: 'tentang', label: 'Tentang' },
      { key: 'uraian', label: 'Uraian Singkat' },
      { key: 'keterangan', label: 'Keterangan' },
    ],
    seed: [
      {
        id: 'sk-1',
        status: 'Aktif',
        values: {
          nomorTgl: '141.1/SK.05/2026 · 15-01-2026',
          tentang: 'Pembentukan Tim Pelaksana Kegiatan (TPK) Desa',
          uraian: 'Susunan pengurus TPK pembangunan fisik TA 2026.',
          keterangan: 'Berlaku selama TA 2026',
        },
      },
    ],
  },
  'inventaris-kekayaan': {
    columns: [
      { key: 'namaBarang', label: 'Jenis Barang / Bangunan' },
      { key: 'kode', label: 'Kode Barang', mono: true },
      { key: 'jumlah', label: 'Jumlah', align: 'center', mono: true },
      { key: 'asal', label: 'Asal Perolehan' },
      { key: 'kondisi', label: 'Keadaan', align: 'center' },
    ],
    seed: [
      {
        id: 'inv-1',
        status: 'Aktif',
        values: {
          namaBarang: 'Komputer PC Kantor Desa',
          kode: '02.06.03.02.01',
          jumlah: '3 Unit',
          asal: 'APBDes / DD 2025',
          kondisi: 'Baik',
          keterangan: '-',
        },
      },
      {
        id: 'inv-2',
        status: 'Aktif',
        values: {
          namaBarang: 'Komputer Layanan Anjungan Desa',
          kode: 'INV-001',
          jumlah: '1 Unit',
          asal: 'Belum dilengkapi',
          kondisi: 'Baik',
          keterangan: 'Nilai tercatat Rp 12.500.000 (tahun 2025) di Sekretariat → Inventaris. Lengkapi kode klasifikasi resmi & sumber pembelian.',
        },
      },
      {
        id: 'inv-3',
        status: 'Aktif',
        values: {
          namaBarang: 'Printer LaserJet Kantor Pelayanan',
          kode: 'INV-002',
          jumlah: '1 Unit',
          asal: 'Belum dilengkapi',
          kondisi: 'Baik',
          keterangan: 'Nilai tercatat Rp 4.200.000 (tahun 2024) di Sekretariat → Inventaris. Lengkapi kode klasifikasi resmi & sumber pembelian.',
        },
      },
    ],
  },
  'tanah-kas-desa': {
    columns: [
      { key: 'asal', label: 'Asal Tanah Kas Desa' },
      { key: 'sertifikat', label: 'No. Sertifikat / Kohir', mono: true },
      { key: 'luas', label: 'Luas (m²)', align: 'right', mono: true },
      { key: 'kelas', label: 'Kelas', align: 'center' },
      { key: 'peruntukan', label: 'Peruntukan / Lokasi' },
    ],
    seed: [
      {
        id: 'tkd-1',
        status: 'Aktif',
        values: {
          asal: 'Kekayaan Asli Desa',
          sertifikat: 'HP-00012 / Letter C No. 001 / Persil 001',
          luas: '12.000',
          kelas: 'S-I',
          peruntukan: 'Bengkok Kepala Desa (Sawah) / Blok Sawah Wetan',
          perolehanTkd: 'Asli Milik Desa',
          tanggalPerolehan: 'Belum diisi',
          jenisTkd: 'Sawah',
          patokBatas: 'Belum dicek',
          papanNama: 'Belum dicek',
          mutasi: '-',
          keterangan:
            'Tercatat di C-Desa No. 001 (Kas Desa Pringkasap). Pastikan kesesuaian Persil 001/S-I (12.000 m²) dengan sertifikat fisik di kantor desa.',
        },
      },
      {
        id: 'tkd-2',
        status: 'Aktif',
        values: {
          asal: 'Kekayaan Asli Desa',
          sertifikat: 'HP-00015 / Letter C No. 001',
          luas: '6.800',
          kelas: '-',
          peruntukan: 'Lapangan Olahraga & Balai Desa / Dusun Krajan',
          perolehanTkd: 'Asli Milik Desa',
          tanggalPerolehan: 'Belum diisi',
          jenisTkd: 'Tanah Kering/Darat',
          patokBatas: 'Belum dicek',
          papanNama: 'Belum dicek',
          mutasi: '-',
          keterangan:
            'Fasilitas umum lapangan olahraga & balai desa. Lengkapi nomor persil dan kelas tanah dari buku C-Desa.',
        },
      },
    ],
  },
  'tanah-di-desa': {
    columns: [
      { key: 'nama', label: 'Nama Perorangan / Badan Hukum' },
      { key: 'luas', label: 'Jumlah Luas (m²)', align: 'right', mono: true },
      { key: 'hakHm', label: 'HM', align: 'right', mono: true },
      { key: 'hakHgb', label: 'HGB', align: 'right', mono: true },
      { key: 'hakHp', label: 'HP', align: 'right', mono: true },
      { key: 'hakHgu', label: 'HGU', align: 'right', mono: true },
      { key: 'hakHpl', label: 'HPL', align: 'right', mono: true },
      { key: 'hakMa', label: 'MA', align: 'right', mono: true },
      { key: 'hakVi', label: 'VI', align: 'right', mono: true },
      { key: 'hakTn', label: 'TN', align: 'right', mono: true },
      { key: 'gunaPerumahan', label: 'Perumahan', align: 'right', mono: true },
      { key: 'gunaPerdagangan', label: 'Perdagangan dan Jasa', align: 'right', mono: true },
      { key: 'gunaPerkantoran', label: 'Perkantoran', align: 'right', mono: true },
      { key: 'gunaIndustri', label: 'Industri', align: 'right', mono: true },
      { key: 'gunaFasum', label: 'Fasilitas Umum', align: 'right', mono: true },
      { key: 'gunaSawah', label: 'Sawah', align: 'right', mono: true },
      { key: 'gunaTegalan', label: 'Tegalan', align: 'right', mono: true },
      { key: 'gunaPerkebunan', label: 'Perkebunan', align: 'right', mono: true },
      { key: 'gunaPeternakan', label: 'Peternakan / Perikanan', align: 'right', mono: true },
      { key: 'gunaHutanBelukar', label: 'Hutan Belukar', align: 'right', mono: true },
      { key: 'gunaHutanLindung', label: 'Hutan Lebat / Lindung', align: 'right', mono: true },
      { key: 'gunaMutasi', label: 'Mutasi Tanah di Desa', align: 'right', mono: true },
      { key: 'gunaKosong', label: 'Tanah Kosong', align: 'right', mono: true },
      { key: 'gunaLain', label: 'Lain-Lain', align: 'right', mono: true },
      { key: 'keterangan', label: 'Keterangan (Ket)' },
    ],
    seed: [
      {
        id: 'td-1',
        status: 'Aktif',
        values: {
          nama: 'H. Rahmat Hidayat',
          luas: '1.250',
          hakHm: '1.250',
          hakHgb: '0',
          hakHp: '0',
          hakHgu: '0',
          hakHpl: '0',
          hakMa: '0',
          hakVi: '0',
          hakTn: '0',
          gunaPerumahan: '1.250',
          gunaPerdagangan: '0',
          gunaPerkantoran: '0',
          gunaIndustri: '0',
          gunaFasum: '0',
          gunaSawah: '0',
          gunaTegalan: '0',
          gunaPerkebunan: '0',
          gunaPeternakan: '0',
          gunaHutanBelukar: '0',
          gunaHutanLindung: '0',
          gunaMutasi: '0',
          gunaKosong: '0',
          gunaLain: '0',
          keterangan: 'Dusun Krajan RT 001 / RW 001',
        },
      },
    ],
  },
  'agenda-surat-keluar': {
    columns: [
      { key: 'tglKirim', label: 'Tanggal Pengiriman', align: 'center', mono: true },
      { key: 'nomorSurat', label: 'Nomor Surat', mono: true },
      { key: 'tglSurat', label: 'Tanggal Surat', align: 'center', mono: true },
      { key: 'ditujukan', label: 'Ditujukan Kepada' },
      { key: 'isi', label: 'Isi Singkat' },
    ],
    seed: [
      {
        id: 'ask-1',
        status: 'Aktif',
        values: {
          tglKirim: '2026-02-15',
          nomorSurat: '470/028/DS/2026',
          tglSurat: '2026-02-14',
          ditujukan: 'Dinas PMD Kabupaten',
          isi: 'Laporan Penyaluran Dana Desa Tahap I',
        },
      },
    ],
  },
  'agenda-surat-masuk': {
    columns: [
      { key: 'tglTerima', label: 'Tanggal Penerimaan', align: 'center', mono: true },
      { key: 'nomorSurat', label: 'Nomor Surat', mono: true },
      { key: 'tglSurat', label: 'Tanggal Surat', align: 'center', mono: true },
      { key: 'pengirim', label: 'Pengirim' },
      { key: 'isi', label: 'Isi Singkat' },
    ],
    seed: [
      {
        id: 'asm-1',
        status: 'Aktif',
        values: {
          tglTerima: '2026-02-10',
          nomorSurat: '005/088/KEC/2026',
          tglSurat: '2026-02-10',
          pengirim: 'Kantor Kecamatan',
          isi: 'Undangan Rapat Koordinasi Evaluasi APBDes',
        },
      },
    ],
  },
  ekspedisi: {
    columns: [
      { key: 'tglKirim', label: 'Tgl Pengiriman', align: 'center', mono: true },
      { key: 'nomorTgl', label: 'No. & Tgl Surat', mono: true },
      { key: 'isi', label: 'Isi Singkat' },
      { key: 'ditujukan', label: 'Ditujukan Kepada' },
      { key: 'keterangan', label: 'Keterangan' },
    ],
    seed: [
      {
        id: 'eks-1',
        status: 'Aktif',
        values: {
          tglKirim: '2026-02-15',
          nomorTgl: '470/028/DS/2026 · 14-02-2026',
          isi: 'Laporan Penyaluran Dana Desa Tahap I',
          ditujukan: 'Dinas PMD Kabupaten',
          keterangan: 'Diterima oleh Bagian Arsip PMD',
        },
      },
    ],
  },
  'lembaran-berita-desa': {
    columns: [
      { key: 'jenis', label: 'Jenis Peraturan' },
      { key: 'nomorTgl', label: 'No. & Tgl Ditetapkan', mono: true },
      { key: 'tentang', label: 'Tentang' },
      { key: 'tglDiundangkan', label: 'Diundangkan', align: 'center', mono: true },
      { key: 'nomorLembaran', label: 'No. Lembaran', align: 'center', mono: true },
    ],
    seed: [
      {
        id: 'lbd-1',
        status: 'Aktif',
        values: {
          jenis: 'Peraturan Desa',
          nomorTgl: '01/PERDES/2026 · 08-01-2026',
          tentang: 'APBDes Tahun Anggaran 2026',
          tglDiundangkan: '2026-01-09',
          nomorLembaran: 'Lembaran Desa No. 01/2026',
        },
      },
    ],
  },
};

function formatDateID(iso: string): string {
  if (!iso) return '-';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  const y = parts[0];
  const m = months[Number(parts[1]) - 1] ?? parts[1];
  const d = parts[2];
  return `${d} ${m} ${y}`;
}

function getInitials(name: string): string {
  return (
    name
      .replace(/[^a-zA-Z\s]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'PD'
  );
}

function loadAparat(): AparatDesaRecord[] {
  if (typeof window === 'undefined') return DEFAULT_APARAT_DESA;
  try {
    const raw = window.localStorage.getItem(APARAT_STORAGE_KEY);
    if (!raw) return DEFAULT_APARAT_DESA;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AparatDesaRecord[]) : DEFAULT_APARAT_DESA;
  } catch {
    return DEFAULT_APARAT_DESA;
  }
}

const TKD_PEROLEHAN_OPTIONS = [
  'Asli Milik Desa',
  'Bantuan Pemerintah',
  'Bantuan Provinsi',
  'Bantuan Kab/Kota',
  'Lain-Lain',
];

const TKD_JENIS_OPTIONS = [
  'Sawah',
  'Tegal',
  'Kebun',
  'Tambak/Kolam',
  'Tanah Kering/Darat',
];

const TKD_ADA_TIDAK_OPTIONS = ['Ada', 'Tidak', 'Belum dicek'];

interface TddFieldMeta {
  key: string;
  label: string;
  colNo: number;
}

const TDD_SERTIFIKAT_FIELDS: TddFieldMeta[] = [
  { key: 'hakHm', label: 'HM', colNo: 4 },
  { key: 'hakHgb', label: 'HGB', colNo: 5 },
  { key: 'hakHp', label: 'HP', colNo: 6 },
  { key: 'hakHgu', label: 'HGU', colNo: 7 },
  { key: 'hakHpl', label: 'HPL', colNo: 8 },
];

const TDD_BELUM_SERTIFIKAT_FIELDS: TddFieldMeta[] = [
  { key: 'hakMa', label: 'MA', colNo: 9 },
  { key: 'hakVi', label: 'VI', colNo: 10 },
  { key: 'hakTn', label: 'TN', colNo: 11 },
];

const TDD_NON_PERTANIAN_FIELDS: TddFieldMeta[] = [
  { key: 'gunaPerumahan', label: 'Perumahan', colNo: 12 },
  { key: 'gunaPerdagangan', label: 'Perdagangan dan Jasa', colNo: 13 },
  { key: 'gunaPerkantoran', label: 'Perkantoran', colNo: 14 },
  { key: 'gunaIndustri', label: 'Industri', colNo: 15 },
  { key: 'gunaFasum', label: 'Fasilitas Umum', colNo: 16 },
];

const TDD_PERTANIAN_FIELDS: TddFieldMeta[] = [
  { key: 'gunaSawah', label: 'Sawah', colNo: 17 },
  { key: 'gunaTegalan', label: 'Tegalan', colNo: 18 },
  { key: 'gunaPerkebunan', label: 'Perkebunan', colNo: 19 },
  { key: 'gunaPeternakan', label: 'Peternakan / Perikanan', colNo: 20 },
  { key: 'gunaHutanBelukar', label: 'Hutan Belukar', colNo: 21 },
  { key: 'gunaHutanLindung', label: 'Hutan Lebat / Lindung', colNo: 22 },
  { key: 'gunaMutasi', label: 'Mutasi Tanah di Desa', colNo: 23 },
  { key: 'gunaKosong', label: 'Tanah Kosong', colNo: 24 },
  { key: 'gunaLain', label: 'Lain-Lain', colNo: 25 },
];

const TDD_HAK_FIELDS = [...TDD_SERTIFIKAT_FIELDS, ...TDD_BELUM_SERTIFIKAT_FIELDS];
const TDD_GUNA_FIELDS = [...TDD_NON_PERTANIAN_FIELDS, ...TDD_PERTANIAN_FIELDS];
const TDD_NUMERIC_FIELDS = [...TDD_HAK_FIELDS, ...TDD_GUNA_FIELDS];

function emptyTddAreaValues(): Record<string, string> {
  const obj: Record<string, string> = { luas: '0' };
  for (const f of TDD_NUMERIC_FIELDS) obj[f.key] = '0';
  return obj;
}

function migrateLegacyTddRecord(r: GenericBookRecord): GenericBookRecord {
  if (r.values.hakHm !== undefined && r.values.gunaPerumahan !== undefined) {
    return r;
  }
  const base: Record<string, string> = {
    nama: r.values.nama || '',
    ...emptyTddAreaValues(),
    luas: r.values.luas || '0',
    keterangan: r.values.keterangan || '',
  };
  const luasNum = parseLuasID(r.values.luas);
  const luasStr = luasNum > 0 ? formatLuasID(luasNum) : '0';
  const hakRaw = (r.values.statusHak || '').toUpperCase();
  if (hakRaw.includes('HGB')) base.hakHgb = luasStr;
  else if (hakRaw.includes('HGU')) base.hakHgu = luasStr;
  else if (hakRaw.includes('HPL')) base.hakHpl = luasStr;
  else if (hakRaw.includes('HP')) base.hakHp = luasStr;
  else if (hakRaw.includes('HM')) base.hakHm = luasStr;
  else if (hakRaw.includes('MA')) base.hakMa = luasStr;
  else if (hakRaw.includes('VI')) base.hakVi = luasStr;
  else if (hakRaw.includes('TN')) base.hakTn = luasStr;

  const gunaRaw = (r.values.penggunaan || '').toLowerCase();
  if (gunaRaw.includes('perumahan') || gunaRaw.includes('pekarangan')) base.gunaPerumahan = luasStr;
  else if (gunaRaw.includes('perdagangan') || gunaRaw.includes('jasa')) base.gunaPerdagangan = luasStr;
  else if (gunaRaw.includes('kantor')) base.gunaPerkantoran = luasStr;
  else if (gunaRaw.includes('industri')) base.gunaIndustri = luasStr;
  else if (gunaRaw.includes('fasilitas') || gunaRaw.includes('umum')) base.gunaFasum = luasStr;
  else if (gunaRaw.includes('sawah')) base.gunaSawah = luasStr;
  else if (gunaRaw.includes('tegal')) base.gunaTegalan = luasStr;
  else if (gunaRaw.includes('kebun')) base.gunaPerkebunan = luasStr;
  else if (gunaRaw.includes('ternak') || gunaRaw.includes('ikan')) base.gunaPeternakan = luasStr;
  else if (gunaRaw.includes('belukar')) base.gunaHutanBelukar = luasStr;
  else if (gunaRaw.includes('lindung') || gunaRaw.includes('lebat')) base.gunaHutanLindung = luasStr;
  else if (gunaRaw.includes('mutasi')) base.gunaMutasi = luasStr;
  else if (gunaRaw.includes('kosong')) base.gunaKosong = luasStr;
  else if (gunaRaw) base.gunaLain = luasStr;

  return { ...r, values: base };
}

function parseLuasID(raw?: string): number {
  if (!raw) return 0;
  const normalized = raw.replace(/\./g, '').replace(/,/g, '.').replace(/[^0-9.]/g, '');
  const n = Number(normalized);
  return Number.isFinite(n) ? n : 0;
}

function formatLuasID(num: number): string {
  return num.toLocaleString('id-ID');
}

function cleanLegacyMarker(val?: string): string {
  if (!val) return '';
  return val
    .replace(/\s*\[Perlu Cek Arsip\]/gi, '')
    .replace(/\s*\[Perlu Cek Kode\]/gi, '')
    .trim();
}

function loadGenericBooks(): Record<string, GenericBookRecord[]> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(GENERIC_BOOKS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, GenericBookRecord[]>;
    const savedTkd = parsed['tanah-kas-desa'];
    if (Array.isArray(savedTkd)) {
      const isOldSingle =
        savedTkd.length === 1 &&
        savedTkd[0]?.id === 'tkd-1' &&
        savedTkd[0]?.values?.sertifikat === 'SHP No. 00012 / Persil 14';
      const missingRecap = savedTkd.some((r) => !r?.values?.jenisTkd);
      if (isOldSingle || missingRecap) {
        delete parsed['tanah-kas-desa'];
      } else {
        parsed['tanah-kas-desa'] = savedTkd.map((r) => ({
          ...r,
          values: {
            ...r.values,
            sertifikat: cleanLegacyMarker(r.values.sertifikat),
            tanggalPerolehan:
              r.values.tanggalPerolehan === '[Perlu Cek Arsip]'
                ? 'Belum diisi'
                : cleanLegacyMarker(r.values.tanggalPerolehan) || 'Belum diisi',
            patokBatas:
              r.values.patokBatas === '[Perlu Cek Arsip]'
                ? 'Belum dicek'
                : r.values.patokBatas || 'Belum dicek',
            papanNama:
              r.values.papanNama === '[Perlu Cek Arsip]'
                ? 'Belum dicek'
                : r.values.papanNama || 'Belum dicek',
            keterangan: cleanLegacyMarker(r.values.keterangan),
          },
        }));
      }
    }
    const savedInv = parsed['inventaris-kekayaan'];
    if (Array.isArray(savedInv)) {
      if (
        savedInv.length === 1 &&
        savedInv[0]?.id === 'inv-1' &&
        savedInv[0]?.values?.keterangan === undefined
      ) {
        delete parsed['inventaris-kekayaan'];
      } else {
        parsed['inventaris-kekayaan'] = savedInv.map((r) => {
          const rawAsal = r.values.asal || '';
          const asalClean = /\[Perlu Cek Arsip\]/i.test(rawAsal)
            ? 'Belum dilengkapi'
            : cleanLegacyMarker(rawAsal) || 'Belum dilengkapi';
          return {
            ...r,
            values: {
              ...r.values,
              kode: cleanLegacyMarker(r.values.kode),
              jumlah: cleanLegacyMarker(r.values.jumlah),
              asal: asalClean,
              keterangan: cleanLegacyMarker(r.values.keterangan) || '-',
            },
          };
        });
      }
    }
    const savedTdd = parsed['tanah-di-desa'];
    if (Array.isArray(savedTdd)) {
      parsed['tanah-di-desa'] = savedTdd.map(migrateLegacyTddRecord);
    }
    const savedAsm = parsed['agenda-surat-masuk'];
    if (Array.isArray(savedAsm)) {
      parsed['agenda-surat-masuk'] = savedAsm.map((r) => {
        if (r.values.nomorSurat !== undefined && r.values.tglSurat !== undefined) {
          return r;
        }
        const rawCombined = (r.values.nomorTgl || '').trim();
        const parts = rawCombined.split(/\s*[·|]\s*/);
        const nomorSurat = (parts[0] || '').trim();
        let tglSurat = (parts[1] || '').trim();
        const dmy = tglSurat.match(/^(\d{2})-(\d{2})-(\d{4})$/);
        if (dmy) tglSurat = `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
        return {
          ...r,
          values: {
            tglTerima: r.values.tglTerima || '',
            nomorSurat,
            tglSurat: tglSurat || r.values.tglTerima || '',
            pengirim: r.values.pengirim || '',
            isi: r.values.isi || '',
          },
        };
      });
    }
    const savedAsk = parsed['agenda-surat-keluar'];
    if (Array.isArray(savedAsk)) {
      parsed['agenda-surat-keluar'] = savedAsk.map((r) => {
        if (r.values.nomorSurat !== undefined && r.values.tglSurat !== undefined) {
          return r;
        }
        const rawCombined = (r.values.nomorTgl || '').trim();
        const parts = rawCombined.split(/\s*[·|]\s*/);
        const nomorSurat = (parts[0] || '').trim();
        let tglSurat = (parts[1] || '').trim();
        const dmy = tglSurat.match(/^(\d{2})-(\d{2})-(\d{4})$/);
        if (dmy) tglSurat = `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
        return {
          ...r,
          values: {
            tglKirim: r.values.tglKirim || '',
            nomorSurat,
            tglSurat: tglSurat || r.values.tglKirim || '',
            ditujukan: r.values.ditujukan || '',
            isi: r.values.isi || '',
          },
        };
      });
    }
    return parsed;
  } catch {
    return {};
  }
}

const INV_ASAL_OPTIONS = [
  'APBDes / DD',
  'Dibeli Sendiri',
  'Bantuan Pemerintah',
  'Bantuan Provinsi',
  'Bantuan Kab/Kota',
  'Sumbangan',
];

function parseInvAsal(raw?: string): { sumber: string; detail: string } {
  const val = (raw ?? '').trim();
  if (!val || val === '-' || val === 'Belum dilengkapi') {
    return { sumber: '', detail: '' };
  }
  for (const opt of INV_ASAL_OPTIONS) {
    if (val === opt) return { sumber: opt, detail: '' };
    if (val.startsWith(`${opt} `)) {
      return { sumber: opt, detail: val.slice(opt.length).trim() };
    }
  }
  return { sumber: 'Lainnya', detail: val };
}

function composeInvAsal(sumber: string, detail: string): string {
  const s = sumber.trim();
  const d = detail.trim();
  if (!s) return 'Belum dilengkapi';
  if (s === 'Lainnya') return d || 'Lainnya';
  return d ? `${s} ${d}` : s;
}

function getMissingHints(bookId: BukuAdmUmumId, rec: GenericBookRecord): string[] {
  const hints: string[] = [];
  if (bookId === 'inventaris-kekayaan') {
    const kode = (rec.values.kode || '').trim();
    if (!kode || kode === '-' || kode.toUpperCase().startsWith('INV-')) {
      hints.push('kode klasifikasi barang');
    }
    const asal = (rec.values.asal || '').trim();
    if (!asal || asal === '-' || asal === 'Belum dilengkapi') {
      hints.push('asal perolehan');
    }
  } else if (bookId === 'tanah-kas-desa') {
    const tgl = (rec.values.tanggalPerolehan || '').trim();
    if (!tgl || tgl === '-' || tgl === 'Belum diisi') {
      hints.push('tanggal perolehan');
    }
    if (!rec.values.patokBatas || rec.values.patokBatas === 'Belum dicek') {
      hints.push('patok tanda batas');
    }
    if (!rec.values.papanNama || rec.values.papanNama === 'Belum dicek') {
      hints.push('papan nama');
    }
    if (!rec.values.kelas || rec.values.kelas === '-') {
      hints.push('kelas tanah');
    }
  }
  return hints;
}

const INV_KONDISI_OPTIONS = ['Baik', 'Rusak Ringan', 'Rusak Berat'];

const EMPTY_APARAT_FORM: Omit<AparatDesaRecord, 'id'> = {
  nama: '',
  nipd: '',
  nip: '',
  jenisKelamin: 'Laki-laki',
  tempatLahir: '',
  tanggalLahir: '',
  agama: 'Islam',
  pangkatGolongan: '',
  jabatan: '',
  pendidikanTerakhir: 'SLTA/SEDERAJAT',
  nomorSkPengangkatan: '',
  tanggalSkPengangkatan: '',
  nomorSkPemberhentian: '',
  tanggalSkPemberhentian: '',
  keterangan: '',
  status: 'Aktif',
};

interface BukuAdministrasiUmumPanelProps {
  onOpenArsipTab?: () => void;
}

export function BukuAdministrasiUmumPanel({
  onOpenArsipTab,
}: BukuAdministrasiUmumPanelProps = {}) {
  const { state } = usePortal();
  const navigate = useNavigate();
  const [activeBook, setActiveBook] = useState<BukuAdmUmumId>('pemerintah-desa');
  const navScrollRef = useRef<HTMLDivElement | null>(null);

  const slideBooks = (dir: 'left' | 'right') => {
    navScrollRef.current?.scrollBy({
      left: dir === 'left' ? -260 : 260,
      behavior: 'smooth',
    });
  };

  const [aparatList, setAparatList] = useState<AparatDesaRecord[]>(loadAparat);
  const [genericStore, setGenericStore] = useState<Record<string, GenericBookRecord[]>>(
    loadGenericBooks
  );

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'Semua' | 'Aktif' | 'Tidak Aktif' | 'Nonaktif / Mutasi' | 'Nonaktif / Dihapuskan'
  >('Semua');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const [asmSort, setAsmSort] = useState<{
    key: 'noUrut' | 'tglTerima' | 'pengirim';
    dir: 'asc' | 'desc';
  }>({ key: 'tglTerima', dir: 'desc' });

  const toggleAsmSort = (key: 'noUrut' | 'tglTerima' | 'pengirim') => {
    setAsmSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: key === 'tglTerima' ? 'desc' : 'asc' }
    );
    setPage(1);
  };

  const [askSort, setAskSort] = useState<{
    key: 'noUrut' | 'tglKirim' | 'ditujukan';
    dir: 'asc' | 'desc';
  }>({ key: 'tglKirim', dir: 'desc' });

  const toggleAskSort = (key: 'noUrut' | 'tglKirim' | 'ditujukan') => {
    setAskSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: key === 'tglKirim' ? 'desc' : 'asc' }
    );
    setPage(1);
  };

  // Modal state for Buku Pemerintah Desa
  const [aparatModalOpen, setAparatModalOpen] = useState(false);
  const [editingAparatId, setEditingAparatId] = useState<string | null>(null);
  const [aparatForm, setAparatForm] = useState<Omit<AparatDesaRecord, 'id'>>(EMPTY_APARAT_FORM);

  // Modal state for other 9 books
  const [genericModalOpen, setGenericModalOpen] = useState(false);
  const [editingGenericId, setEditingGenericId] = useState<string | null>(null);
  const [genericFormValues, setGenericFormValues] = useState<Record<string, string>>({});
  const [genericFormStatus, setGenericFormStatus] = useState<
    'Aktif' | 'Tidak Aktif' | 'Nonaktif / Mutasi' | 'Nonaktif / Dihapuskan'
  >('Aktif');

  useEffect(() => {
    try {
      window.localStorage.setItem(APARAT_STORAGE_KEY, JSON.stringify(aparatList));
    } catch {
      // ignore storage errors
    }
  }, [aparatList]);

  useEffect(() => {
    try {
      window.localStorage.setItem(GENERIC_BOOKS_STORAGE_KEY, JSON.stringify(genericStore));
    } catch {
      // ignore storage errors
    }
  }, [genericStore]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 3200);
  };

  const activeBookMeta =
    BUKU_ADM_UMUM_MENU.find((m) => m.id === activeBook) ?? BUKU_ADM_UMUM_MENU[3];

  const switchBook = (id: BukuAdmUmumId) => {
    setActiveBook(id);
    setSearch('');
    setStatusFilter('Semua');
    setPage(1);
    setSelectedIds([]);
  };

  // --- Filtered data ---
  const q = search.trim().toLowerCase();

  const filteredAparat = useMemo(
    () =>
      aparatList.filter((r) => {
        if (statusFilter !== 'Semua' && r.status !== statusFilter) return false;
        if (!q) return true;
        return (
          r.nama.toLowerCase().includes(q) ||
          r.nipd.toLowerCase().includes(q) ||
          r.nip.toLowerCase().includes(q) ||
          r.jabatan.toLowerCase().includes(q) ||
          r.tempatLahir.toLowerCase().includes(q) ||
          r.keterangan.toLowerCase().includes(q)
        );
      }),
    [aparatList, statusFilter, q]
  );

  const genericSchema =
    activeBook === 'pemerintah-desa' ? null : GENERIC_BOOK_SCHEMAS[activeBook];

  const currentGenericList = useMemo(() => {
    if (activeBook === 'pemerintah-desa') return [];
    return genericStore[activeBook] ?? GENERIC_BOOK_SCHEMAS[activeBook].seed;
  }, [activeBook, genericStore]);

  const filteredGeneric = useMemo(() => {
    const base = currentGenericList.filter((r) => {
      if (statusFilter !== 'Semua' && r.status !== statusFilter) return false;
      if (!q) return true;
      return Object.values(r.values).some((val) => val.toLowerCase().includes(q));
    });
    if (activeBook === 'agenda-surat-masuk') {
      const withNo = base.map((r, idx) => ({ r, no: idx + 1 }));
      withNo.sort((a, b) => {
        const mul = asmSort.dir === 'asc' ? 1 : -1;
        if (asmSort.key === 'noUrut') return (a.no - b.no) * mul;
        if (asmSort.key === 'tglTerima') {
          return (a.r.values.tglTerima || '').localeCompare(b.r.values.tglTerima || '') * mul;
        }
        return (a.r.values.pengirim || '').toLowerCase().localeCompare((b.r.values.pengirim || '').toLowerCase(), 'id') * mul;
      });
      return withNo.map((item) => item.r);
    }
    if (activeBook === 'agenda-surat-keluar') {
      const withNo = base.map((r, idx) => ({ r, no: idx + 1 }));
      withNo.sort((a, b) => {
        const mul = askSort.dir === 'asc' ? 1 : -1;
        if (askSort.key === 'noUrut') return (a.no - b.no) * mul;
        if (askSort.key === 'tglKirim') {
          return (a.r.values.tglKirim || '').localeCompare(b.r.values.tglKirim || '') * mul;
        }
        return (a.r.values.ditujukan || '').toLowerCase().localeCompare((b.r.values.ditujukan || '').toLowerCase(), 'id') * mul;
      });
      return withNo.map((item) => item.r);
    }
    return base;
  }, [currentGenericList, statusFilter, q, activeBook, asmSort, askSort]);

  const asmRowNoMap = useMemo(() => {
    const map = new Map<string, number>();
    if (activeBook === 'agenda-surat-masuk' || activeBook === 'agenda-surat-keluar') {
      currentGenericList.forEach((r, idx) => map.set(r.id, idx + 1));
    }
    return map;
  }, [activeBook, currentGenericList]);

  const totalItems =
    activeBook === 'pemerintah-desa' ? filteredAparat.length : filteredGeneric.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;

  const pagedAparat = filteredAparat.slice(startIdx, startIdx + pageSize);
  const pagedGeneric = filteredGeneric.slice(startIdx, startIdx + pageSize);

  const visibleIds =
    activeBook === 'pemerintah-desa'
      ? pagedAparat.map((r) => r.id)
      : pagedGeneric.map((r) => r.id);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleIds);
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (activeBook === 'pemerintah-desa') {
      setAparatList((prev) => prev.filter((r) => !selectedIds.includes(r.id)));
    } else {
      setGenericStore((prev) => ({
        ...prev,
        [activeBook]: currentGenericList.filter((r) => !selectedIds.includes(r.id)),
      }));
    }
    showNotice(`${selectedIds.length} data berhasil dihapus.`);
    setSelectedIds([]);
  };

  // --- Add / Edit Handlers ---
  const openAdd = () => {
    if (activeBook === 'pemerintah-desa') {
      setEditingAparatId(null);
      setAparatForm(EMPTY_APARAT_FORM);
      setAparatModalOpen(true);
    } else if (genericSchema) {
      setEditingGenericId(null);
      const init: Record<string, string> = {};
      for (const col of genericSchema.columns) init[col.key] = '';
      if (activeBook === 'tanah-kas-desa') {
        init.asal = 'Kekayaan Asli Desa';
        init.kelas = '-';
        init.perolehanTkd = 'Asli Milik Desa';
        init.tanggalPerolehan = 'Belum diisi';
        init.jenisTkd = 'Sawah';
        init.patokBatas = 'Belum dicek';
        init.papanNama = 'Belum dicek';
        init.mutasi = '-';
        init.keterangan = '';
      } else if (activeBook === 'inventaris-kekayaan') {
        init.kode = '';
        init.jumlah = '1 Unit';
        init.asal = 'APBDes / DD';
        init.kondisi = 'Baik';
        init.keterangan = '-';
      } else if (activeBook === 'tanah-di-desa') {
        Object.assign(init, emptyTddAreaValues());
        init.nama = '';
        init.keterangan = '';
      } else if (activeBook === 'agenda-surat-masuk') {
        const today = new Date().toISOString().slice(0, 10);
        init.tglTerima = today;
        init.nomorSurat = '';
        init.tglSurat = today;
        init.pengirim = '';
        init.isi = '';
      } else if (activeBook === 'agenda-surat-keluar') {
        const today = new Date().toISOString().slice(0, 10);
        init.tglKirim = today;
        init.nomorSurat = '';
        init.tglSurat = today;
        init.ditujukan = '';
        init.isi = '';
      }
      setGenericFormValues(init);
      setGenericFormStatus('Aktif');
      setGenericModalOpen(true);
    }
  };

  const openEditAparat = (rec: AparatDesaRecord) => {
    setEditingAparatId(rec.id);
    const { id: _id, ...rest } = rec;
    setAparatForm(rest);
    setAparatModalOpen(true);
  };

  const handleSaveAparat = (e: FormEvent) => {
    e.preventDefault();
    if (!aparatForm.nama.trim() || !aparatForm.jabatan.trim()) return;
    if (editingAparatId) {
      setAparatList((prev) =>
        prev.map((r) => (r.id === editingAparatId ? { id: r.id, ...aparatForm } : r))
      );
      showNotice('Data perangkat pada Buku Pemerintah Desa berhasil diperbarui.');
    } else {
      setAparatList((prev) => [
        { id: `apd-${Date.now()}`, ...aparatForm },
        ...prev,
      ]);
      showNotice('Data perangkat baru berhasil ditambahkan.');
    }
    setAparatModalOpen(false);
  };

  const openEditGeneric = (rec: GenericBookRecord) => {
    setEditingGenericId(rec.id);
    setGenericFormValues({ ...rec.values });
    setGenericFormStatus(rec.status);
    setGenericModalOpen(true);
  };

  const handleSaveGeneric = (e: FormEvent) => {
    e.preventDefault();
    if (activeBook === 'pemerintah-desa') return;
    const nextList = editingGenericId
      ? currentGenericList.map((r) =>
          r.id === editingGenericId
            ? { ...r, status: genericFormStatus, values: { ...genericFormValues } }
            : r
        )
      : [
          {
            id: `${activeBook}-${Date.now()}`,
            status: genericFormStatus,
            values: { ...genericFormValues },
          },
          ...currentGenericList,
        ];
    setGenericStore((prev) => ({ ...prev, [activeBook]: nextList }));
    setGenericModalOpen(false);
    showNotice(
      editingGenericId ? 'Data buku berhasil diperbarui.' : 'Data buku baru berhasil ditambahkan.'
    );
  };

  // --- Print & Excel (.xlsx) Templates ---
  const handlePrint = () => {
    if (activeBook === 'pemerintah-desa') {
      printReportTemplate({
        title: 'Buku Pemerintah Desa',
        subtitle: 'Buku Administrasi Umum — Data Aparatur Pemerintah Desa',
        identity: state.identity,
        officials: state.officials,
        orientation: 'landscape',
        columns: [
          { label: 'No', align: 'center', width: '3%', mono: true },
          { label: 'Nama', width: '11%' },
          { label: 'NIPD', width: '7%', mono: true },
          { label: 'NIP', width: '8%', mono: true },
          { label: 'JK', align: 'center', width: '6%' },
          { label: 'Tempat, Tgl Lahir', width: '10%' },
          { label: 'Agama', width: '5%' },
          { label: 'Pangkat / Gol', width: '7%' },
          { label: 'Jabatan', width: '8%' },
          { label: 'Pendidikan', width: '7%' },
          { label: 'No. & Tgl SK Pengangkatan', width: '10%' },
          { label: 'No. & Tgl SK Pemberhentian', width: '9%' },
          { label: 'Keterangan (Periode/Masa Jabatan)', width: '9%' },
        ],
        rows: filteredAparat.map((r, i) => [
          i + 1,
          r.nama,
          r.nipd || '-',
          r.nip || '-',
          r.jenisKelamin,
          `${r.tempatLahir || '-'}, ${r.tanggalLahir ? formatDateID(r.tanggalLahir) : '-'}`,
          r.agama || '-',
          r.pangkatGolongan || '-',
          r.jabatan,
          r.pendidikanTerakhir || '-',
          [r.nomorSkPengangkatan || '-', r.tanggalSkPengangkatan ? formatDateID(r.tanggalSkPengangkatan) : ''].filter(Boolean).join(' / '),
          [r.nomorSkPemberhentian || '-', r.tanggalSkPemberhentian ? formatDateID(r.tanggalSkPemberhentian) : ''].filter(Boolean).join(' / '),
          r.keterangan || '-',
        ]),
      });
    } else if (activeBook === 'tanah-kas-desa') {
      const totalLuas = filteredGeneric.reduce((acc, r) => acc + parseLuasID(r.values.luas), 0);
      printReportTemplate({
        title: 'Buku Tanah Kas Desa',
        subtitle: 'Buku Administrasi Umum — Sinkronisasi Rekap 24 Kolom',
        identity: state.identity,
        officials: state.officials,
        orientation: 'landscape',
        columns: [
          { label: 'No', align: 'center', width: '4%', mono: true },
          { label: 'Asal Tanah Kas Desa', width: '14%' },
          { label: 'No. Sertifikat / Kohir', width: '18%', mono: true },
          { label: 'Luas (m²)', align: 'right', width: '8%', mono: true },
          { label: 'Kelas', align: 'center', width: '6%' },
          { label: 'Peruntukan / Lokasi', width: '20%' },
          { label: 'Status', align: 'center', width: '10%' },
          { label: 'Mutasi & Keterangan', width: '20%' },
        ],
        rows: filteredGeneric.map((r, i) => [
          i + 1,
          r.values.asal || '-',
          r.values.sertifikat || '-',
          r.values.luas || '0',
          r.values.kelas || '-',
          r.values.peruntukan || '-',
          r.status,
          `Mutasi: ${r.values.mutasi || '-'} | ${r.values.keterangan || '-'}`,
        ]),
        footerRow: ['', 'TOTAL LUAS', '', formatLuasID(totalLuas), '', `${filteredGeneric.length} bidang`, '', ''],
      });
    } else if (activeBook === 'inventaris-kekayaan') {
      printReportTemplate({
        title: 'Buku Inventaris dan Kekayaan Desa',
        subtitle: 'Buku Administrasi Umum — Data Aset & Inventaris Akhir Tahun',
        identity: state.identity,
        officials: state.officials,
        orientation: 'landscape',
        columns: [
          { label: 'No', align: 'center', width: '4%', mono: true },
          { label: 'Jenis Barang / Bangunan', width: '21%' },
          { label: 'Kode Barang', width: '16%', mono: true },
          { label: 'Jumlah', align: 'center', width: '11%', mono: true },
          { label: 'Asal Perolehan', width: '14%' },
          { label: 'Keadaan', align: 'center', width: '10%' },
          { label: 'Status', align: 'center', width: '10%' },
          { label: 'Keterangan', width: '14%' },
        ],
        rows: filteredGeneric.map((r, i) => [
          i + 1,
          r.values.namaBarang || '-',
          r.values.kode || 'Belum diisi',
          r.values.jumlah || '-',
          r.values.asal || '-',
          r.values.kondisi || '-',
          r.status,
          r.values.keterangan || '-',
        ]),
        footerRow: ['', 'TOTAL ASET TERCATAT', `${filteredGeneric.length} jenis barang`, '', '', '', '', ''],
      });
    } else if (activeBook === 'tanah-di-desa') {
      const totals: Record<string, number> = { luas: 0 };
      for (const f of TDD_NUMERIC_FIELDS) totals[f.key] = 0;
      const rows = filteredGeneric.map((r, i) => {
        const l = parseLuasID(r.values.luas);
        totals.luas += l;
        const areaCells = TDD_NUMERIC_FIELDS.map((f) => {
          const n = parseLuasID(r.values[f.key]);
          totals[f.key] += n;
          return n > 0 ? formatLuasID(n) : '-';
        });
        return [
          i + 1,
          r.values.nama || '-',
          l > 0 ? formatLuasID(l) : '0',
          ...areaCells,
          r.values.keterangan || '-',
        ];
      });
      printReportTemplate({
        title: 'Buku Tanah di Desa',
        subtitle: 'Buku Administrasi Umum — Rekapitulasi Status Hak dan Penggunaan Tanah (m²)',
        identity: state.identity,
        officials: state.officials,
        orientation: 'landscape',
        compact: true,
        columns: [
          { label: 'No', align: 'center', mono: true },
          { label: 'Nama Perorangan / Badan Hukum', align: 'left' },
          { label: 'Jumlah Luas (m²)', align: 'right', mono: true },
          ...TDD_NUMERIC_FIELDS.map((f) => ({
            label: f.label,
            align: 'right' as const,
            mono: true,
          })),
          { label: 'Ket', align: 'left' },
        ],
        headerRows: [
          [
            { label: 'No', rowSpan: 3 },
            { label: 'Nama Perorangan / Badan Hukum', rowSpan: 3 },
            { label: 'Jumlah Luas (m²)', rowSpan: 3 },
            { label: 'Status Hak Tanah (m²)', colSpan: 8 },
            { label: 'Penggunaan Tanah (m²)', colSpan: 14 },
            { label: 'Ket', rowSpan: 3 },
          ],
          [
            { label: 'Sudah Bersertifikat', colSpan: 5 },
            { label: 'Belum Bersertifikat', colSpan: 3 },
            { label: 'Non Pertanian', colSpan: 5 },
            { label: 'Pertanian', colSpan: 9 },
          ],
          [
            ...TDD_NUMERIC_FIELDS.map((f) => ({ label: f.label })),
          ],
          Array.from({ length: 26 }, (_, idx) => ({ label: String(idx + 1) })),
        ],
        rows,
        footerRow: [
          '',
          'JUMLAH / TOTAL',
          formatLuasID(totals.luas),
          ...TDD_NUMERIC_FIELDS.map((f) =>
            totals[f.key] > 0 ? formatLuasID(totals[f.key]) : '0'
          ),
          '',
        ],
      });
    } else if (activeBook === 'agenda-surat-masuk') {
      printReportTemplate({
        title: 'Buku Agenda - Surat Masuk',
        subtitle: 'Buku Administrasi Umum — Registrasi Surat Masuk Desa',
        identity: state.identity,
        officials: state.officials,
        orientation: 'landscape',
        columns: [
          { label: 'No. Urut', align: 'center', width: '7%', mono: true },
          { label: 'Tanggal Penerimaan', align: 'center', width: '15%', mono: true },
          { label: 'Nomor Surat', width: '18%', mono: true },
          { label: 'Tanggal Surat', align: 'center', width: '14%', mono: true },
          { label: 'Pengirim', width: '20%' },
          { label: 'Isi Singkat', width: '26%' },
        ],
        headerRows: [
          [
            { label: 'No. Urut' },
            { label: 'Tanggal Penerimaan' },
            { label: 'Nomor Surat' },
            { label: 'Tanggal Surat' },
            { label: 'Pengirim' },
            { label: 'Isi Singkat' },
          ],
          Array.from({ length: 6 }, (_, idx) => ({ label: `(${idx + 1})` })),
        ],
        rows: filteredGeneric.map((r) => [
          asmRowNoMap.get(r.id) ?? '-',
          r.values.tglTerima ? formatDateID(r.values.tglTerima) : '-',
          r.values.nomorSurat || '-',
          r.values.tglSurat ? formatDateID(r.values.tglSurat) : '-',
          r.values.pengirim || '-',
          r.values.isi || '-',
        ]),
        footerRow: ['', 'JUMLAH / TOTAL', `${filteredGeneric.length} surat masuk`, '', '', ''],
      });
    } else if (activeBook === 'agenda-surat-keluar') {
      printReportTemplate({
        title: 'Buku Agenda - Surat Keluar',
        subtitle: 'Buku Administrasi Umum — Registrasi Surat Keluar Desa',
        identity: state.identity,
        officials: state.officials,
        orientation: 'landscape',
        columns: [
          { label: 'No. Urut', align: 'center', width: '7%', mono: true },
          { label: 'Tanggal Pengiriman', align: 'center', width: '15%', mono: true },
          { label: 'Nomor Surat', width: '18%', mono: true },
          { label: 'Tanggal Surat', align: 'center', width: '14%', mono: true },
          { label: 'Ditujukan Kepada', width: '20%' },
          { label: 'Isi Singkat', width: '26%' },
        ],
        headerRows: [
          [
            { label: 'No. Urut' },
            { label: 'Tanggal Pengiriman' },
            { label: 'Nomor Surat' },
            { label: 'Tanggal Surat' },
            { label: 'Ditujukan Kepada' },
            { label: 'Isi Singkat' },
          ],
          Array.from({ length: 6 }, (_, idx) => ({ label: `(${idx + 1})` })),
        ],
        rows: filteredGeneric.map((r) => [
          asmRowNoMap.get(r.id) ?? '-',
          r.values.tglKirim ? formatDateID(r.values.tglKirim) : '-',
          r.values.nomorSurat || '-',
          r.values.tglSurat ? formatDateID(r.values.tglSurat) : '-',
          r.values.ditujukan || '-',
          r.values.isi || '-',
        ]),
        footerRow: ['', 'JUMLAH / TOTAL', `${filteredGeneric.length} surat keluar`, '', '', ''],
      });
    } else if (genericSchema) {
      printReportTemplate({
        title: activeBookMeta.label,
        subtitle: 'Buku Administrasi Umum',
        identity: state.identity,
        officials: state.officials,
        orientation: 'landscape',
        columns: [
          { label: 'No', align: 'center', width: '5%', mono: true },
          ...genericSchema.columns.map((c) => ({
            label: c.label,
            align: c.align,
            mono: c.mono,
          })),
          { label: 'Status', align: 'center', width: '8%' },
        ],
        rows: filteredGeneric.map((r, i) => [
          i + 1,
          ...genericSchema.columns.map((c) => r.values[c.key] || '-'),
          r.status,
        ]),
      });
    }
  };

  const handleDownloadExcel = () => {
    if (activeBook === 'pemerintah-desa') {
      downloadExcelTemplate({
        filename: 'buku-pemerintah-desa',
        sheetName: 'Buku Pemerintah Desa',
        title: 'Buku Administrasi Umum - Buku Pemerintah Desa',
        identity: state.identity,
        headers: [
          'No',
          'Nama',
          'NIPD',
          'NIP',
          'Jenis Kelamin',
          'Tempat Tanggal Lahir',
          'Agama',
          'Pangkat/Golongan',
          'Jabatan',
          'Pendidikan Terakhir',
          'Nomor dan Tanggal Keputusan Pengangkatan',
          'Nomor dan Tanggal Keputusan Pemberhentian',
          'Keterangan (Periode/Masa Jabatan)',
          'Status',
        ],
        rows: filteredAparat.map((r, i) => [
          i + 1,
          r.nama,
          r.nipd || '-',
          r.nip || '-',
          r.jenisKelamin,
          `${r.tempatLahir || '-'}, ${r.tanggalLahir ? formatDateID(r.tanggalLahir) : '-'}`,
          r.agama || '-',
          r.pangkatGolongan || '-',
          r.jabatan,
          r.pendidikanTerakhir || '-',
          [r.nomorSkPengangkatan || '-', r.tanggalSkPengangkatan ? formatDateID(r.tanggalSkPengangkatan) : ''].filter(Boolean).join(' / '),
          [r.nomorSkPemberhentian || '-', r.tanggalSkPemberhentian ? formatDateID(r.tanggalSkPemberhentian) : ''].filter(Boolean).join(' / '),
          r.keterangan || '-',
          r.status,
        ]),
      });
    } else if (activeBook === 'tanah-kas-desa') {
      const totals = {
        luas: 0,
        sawah: 0,
        tegal: 0,
        kebun: 0,
        tambak: 0,
        darat: 0,
      };
      const recapRows = filteredGeneric.map((r, i) => {
        const l = parseLuasID(r.values.luas);
        const jenis = r.values.jenisTkd || 'Sawah';
        totals.luas += l;
        const sawah = jenis === 'Sawah' ? l : 0;
        const tegal = jenis === 'Tegal' ? l : 0;
        const kebun = jenis === 'Kebun' ? l : 0;
        const tambak = jenis === 'Tambak/Kolam' ? l : 0;
        const darat = jenis === 'Tanah Kering/Darat' ? l : 0;
        totals.sawah += sawah;
        totals.tegal += tegal;
        totals.kebun += kebun;
        totals.tambak += tambak;
        totals.darat += darat;
        return [
          i + 1,
          r.values.asal || '-',
          r.values.sertifikat || '-',
          formatLuasID(l),
          r.values.kelas || '-',
          r.values.peruntukan || '-',
          r.values.perolehanTkd || '-',
          r.values.tanggalPerolehan || 'Belum diisi',
          sawah > 0 ? formatLuasID(sawah) : 0,
          tegal > 0 ? formatLuasID(tegal) : 0,
          kebun > 0 ? formatLuasID(kebun) : 0,
          tambak > 0 ? formatLuasID(tambak) : 0,
          darat > 0 ? formatLuasID(darat) : 0,
          r.values.patokBatas || 'Belum dicek',
          r.values.papanNama || 'Belum dicek',
          r.values.mutasi || '-',
          r.values.keterangan || '-',
          r.status,
        ];
      });
      downloadExcelTemplate({
        filename: 'buku-tanah-kas-desa',
        sheetName: 'Buku Tanah Kas Desa',
        title: 'Buku Administrasi Umum - Buku Tanah Kas Desa',
        subtitle: 'Format Resmi Tabel Utama + Mutasi & Keterangan',
        identity: state.identity,
        headers: [
          'NO',
          'ASAL TANAH KAS DESA',
          'NO. SERTIFIKAT / KOHIR',
          'LUAS (M²)',
          'KELAS',
          'PERUNTUKAN / LOKASI',
          'STATUS',
          'MUTASI',
          'KETERANGAN',
        ],
        rows: filteredGeneric.map((r, i) => [
          i + 1,
          r.values.asal || '-',
          r.values.sertifikat || '-',
          r.values.luas || '0',
          r.values.kelas || '-',
          r.values.peruntukan || '-',
          r.status,
          r.values.mutasi || '-',
          r.values.keterangan || '-',
        ]),
        summaryRow: [
          '',
          'TOTAL',
          `${filteredGeneric.length} bidang`,
          formatLuasID(totals.luas),
          '',
          '',
          '',
          '',
          '',
        ],
        extraSheets: [
          {
            sheetName: 'Rekap 24 Kolom TKD',
            title: 'Detail Rekap 24 Kolom Tanah Kas Desa (Sinkronisasi Arsip)',
            subtitle: 'Perolehan, Jenis TKD, Patok Tanda Batas, Papan Nama, Mutasi, dan Keterangan',
            headers: [
              'NO',
              'ASAL TANAH KAS DESA',
              'NO. SERTIFIKAT / KOHIR',
              'LUAS (M²)',
              'KELAS',
              'PERUNTUKAN / LOKASI',
              'PEROLEHAN TKD',
              'TANGGAL PEROLEHAN',
              'SAWAH (M²)',
              'TEGAL (M²)',
              'KEBUN (M²)',
              'TAMBAK/KOLAM (M²)',
              'TANAH KERING/DARAT (M²)',
              'PATOK TANDA BATAS',
              'PAPAN NAMA',
              'MUTASI',
              'KETERANGAN',
              'STATUS',
            ],
            rows: recapRows,
            summaryRow: [
              '',
              'TOTAL',
              `${filteredGeneric.length} bidang`,
              formatLuasID(totals.luas),
              '',
              '',
              '',
              '',
              formatLuasID(totals.sawah),
              formatLuasID(totals.tegal),
              formatLuasID(totals.kebun),
              formatLuasID(totals.tambak),
              formatLuasID(totals.darat),
              '',
              '',
              '',
              '',
              '',
            ],
          },
        ],
      });
    } else if (activeBook === 'inventaris-kekayaan') {
      downloadExcelTemplate({
        filename: 'buku-inventaris-kekayaan-desa',
        sheetName: 'Inventaris & Kekayaan',
        title: 'Buku Administrasi Umum - Buku Inventaris dan Kekayaan Desa',
        subtitle: 'Daftar Aset & Kondisi Akhir Tahun',
        identity: state.identity,
        headers: [
          'NO',
          'JENIS BARANG / BANGUNAN',
          'KODE BARANG',
          'JUMLAH',
          'ASAL PEROLEHAN',
          'KEADAAN',
          'STATUS',
          'KETERANGAN',
        ],
        rows: filteredGeneric.map((r, i) => [
          i + 1,
          r.values.namaBarang || '-',
          r.values.kode || 'Belum diisi',
          r.values.jumlah || '-',
          r.values.asal || '-',
          r.values.kondisi || '-',
          r.status,
          r.values.keterangan || '-',
        ]),
        summaryRow: ['', 'TOTAL', `${filteredGeneric.length} jenis barang`, '', '', '', '', ''],
      });
    } else if (activeBook === 'tanah-di-desa') {
      const totals: Record<string, number> = { luas: 0 };
      for (const f of TDD_NUMERIC_FIELDS) totals[f.key] = 0;
      const rows = filteredGeneric.map((r, i) => {
        const l = parseLuasID(r.values.luas);
        totals.luas += l;
        const areaVals = TDD_NUMERIC_FIELDS.map((f) => {
          const n = parseLuasID(r.values[f.key]);
          totals[f.key] += n;
          return n > 0 ? n : 0;
        });
        return [
          i + 1,
          r.values.nama || '-',
          l,
          ...areaVals,
          r.values.keterangan || '-',
        ];
      });
      downloadExcelTemplate({
        filename: 'buku-tanah-di-desa',
        sheetName: 'Buku Tanah di Desa',
        title: 'Buku Administrasi Umum - Buku Tanah di Desa',
        subtitle: 'Rekapitulasi Status Hak Tanah dan Penggunaan Tanah (m²)',
        identity: state.identity,
        headers: [
          'Nomor Urut',
          'Nama Perorangan / Badan Hukum',
          'Jumlah Luas (m²)',
          ...TDD_NUMERIC_FIELDS.map((f) => f.label),
          'Keterangan (Ket)',
        ],
        headerRows: [
          [
            'Nomor Urut',
            'Nama Perorangan / Badan Hukum',
            'Jumlah Luas (m²)',
            'Status Hak Tanah (m²)', '', '', '', '', '', '', '',
            'Penggunaan Tanah (m²)', '', '', '', '', '', '', '', '', '', '', '', '', '',
            'Keterangan (Ket)',
          ],
          [
            '', '', '',
            'Sudah Bersertifikat', '', '', '', '',
            'Belum Bersertifikat', '', '',
            'Non Pertanian', '', '', '', '',
            'Pertanian', '', '', '', '', '', '', '', '',
            '',
          ],
          [
            '', '', '',
            ...TDD_NUMERIC_FIELDS.map((f) => f.label),
            '',
          ],
          Array.from({ length: 26 }, (_, idx) => idx + 1),
        ],
        headerMerges: [
          { r1: 0, c1: 0, r2: 2, c2: 0 }, // No
          { r1: 0, c1: 1, r2: 2, c2: 1 }, // Nama
          { r1: 0, c1: 2, r2: 2, c2: 2 }, // Jumlah Luas
          { r1: 0, c1: 3, r2: 0, c2: 10 }, // Status Hak Tanah
          { r1: 1, c1: 3, r2: 1, c2: 7 }, // Sudah Bersertifikat
          { r1: 1, c1: 8, r2: 1, c2: 10 }, // Belum Bersertifikat
          { r1: 0, c1: 11, r2: 0, c2: 24 }, // Penggunaan Tanah
          { r1: 1, c1: 11, r2: 1, c2: 15 }, // Non Pertanian
          { r1: 1, c1: 16, r2: 1, c2: 24 }, // Pertanian
          { r1: 0, c1: 25, r2: 2, c2: 25 }, // Keterangan
        ],
        rows,
        summaryRow: [
          '',
          'JUMLAH / TOTAL',
          totals.luas,
          ...TDD_NUMERIC_FIELDS.map((f) => totals[f.key]),
          '',
        ],
      });
    } else if (activeBook === 'agenda-surat-masuk') {
      downloadExcelTemplate({
        filename: 'buku-agenda-surat-masuk',
        sheetName: 'Agenda Surat Masuk',
        title: 'Buku Administrasi Umum - Buku Agenda - Surat Masuk',
        subtitle: 'Registrasi Surat Masuk Desa',
        identity: state.identity,
        headers: [
          'NO. URUT',
          'TANGGAL PENERIMAAN',
          'NOMOR SURAT',
          'TANGGAL SURAT',
          'PENGIRIM',
          'ISI SINGKAT',
        ],
        headerRows: [
          [
            'NO. URUT',
            'TANGGAL PENERIMAAN',
            'NOMOR SURAT',
            'TANGGAL SURAT',
            'PENGIRIM',
            'ISI SINGKAT',
          ],
          [1, 2, 3, 4, 5, 6],
        ],
        rows: filteredGeneric.map((r) => [
          asmRowNoMap.get(r.id) ?? '-',
          r.values.tglTerima ? formatDateID(r.values.tglTerima) : '-',
          r.values.nomorSurat || '-',
          r.values.tglSurat ? formatDateID(r.values.tglSurat) : '-',
          r.values.pengirim || '-',
          r.values.isi || '-',
        ]),
        summaryRow: ['', 'JUMLAH / TOTAL', `${filteredGeneric.length} surat masuk`, '', '', ''],
      });
    } else if (activeBook === 'agenda-surat-keluar') {
      downloadExcelTemplate({
        filename: 'buku-agenda-surat-keluar',
        sheetName: 'Agenda Surat Keluar',
        title: 'Buku Administrasi Umum - Buku Agenda - Surat Keluar',
        subtitle: 'Registrasi Surat Keluar Desa',
        identity: state.identity,
        headers: [
          'NO. URUT',
          'TANGGAL PENGIRIMAN',
          'NOMOR SURAT',
          'TANGGAL SURAT',
          'DITUJUKAN KEPADA',
          'ISI SINGKAT',
        ],
        headerRows: [
          [
            'NO. URUT',
            'TANGGAL PENGIRIMAN',
            'NOMOR SURAT',
            'TANGGAL SURAT',
            'DITUJUKAN KEPADA',
            'ISI SINGKAT',
          ],
          [1, 2, 3, 4, 5, 6],
        ],
        rows: filteredGeneric.map((r) => [
          asmRowNoMap.get(r.id) ?? '-',
          r.values.tglKirim ? formatDateID(r.values.tglKirim) : '-',
          r.values.nomorSurat || '-',
          r.values.tglSurat ? formatDateID(r.values.tglSurat) : '-',
          r.values.ditujukan || '-',
          r.values.isi || '-',
        ]),
        summaryRow: ['', 'JUMLAH / TOTAL', `${filteredGeneric.length} surat keluar`, '', '', ''],
      });
    } else if (genericSchema) {
      downloadExcelTemplate({
        filename: activeBook,
        sheetName: activeBookMeta.shortTitle,
        title: `Buku Administrasi Umum - ${activeBookMeta.label}`,
        identity: state.identity,
        headers: ['No', ...genericSchema.columns.map((c) => c.label), 'Status'],
        rows: filteredGeneric.map((r, i) => [
          i + 1,
          ...genericSchema.columns.map((c) => r.values[c.key] || '-'),
          r.status,
        ]),
      });
    }
    showNotice('Berkas Excel (.xlsx) berhasil diunduh.');
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2.5">
        <h3 className="font-display text-sm sm:text-base font-bold text-[#0F172A]">
          Buku Administrasi Umum &mdash;{' '}
          <span className="text-[#0077B6]">{activeBookMeta.label}</span>
        </h3>
        <span className="font-mono text-[11px] text-[#64748B]">
          {totalItems} entri tercatat
        </span>
      </div>

      {notice && (
        <div className="flex items-center justify-between rounded-lg bg-[#059669] px-3.5 py-2 text-xs font-medium text-white">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="text-white/80 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Full-Width Stacked Layout: Top 10-book horizontal navbar | Full-width data card */}
      <div className="space-y-3">
        {/* TOP NAVBAR: 10 Buku Administrasi Umum (Distinct dark-navy sticky sub-navbar) */}
        <nav
          className="sticky top-[98px] z-[35] flex items-center overflow-hidden rounded-lg border border-[#16304F] bg-[#1E3A5F] shadow-[0_3px_10px_rgba(15,23,42,0.12)]"
          aria-label="Daftar Buku Administrasi Umum"
        >
          <button
            type="button"
            onClick={() => slideBooks('left')}
            aria-label="Geser daftar buku ke kiri"
            className="inline-flex h-10 w-8 shrink-0 items-center justify-center border-r border-white/15 bg-[#162D4A] text-white/85 hover:bg-white/15 hover:text-white transition-colors"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div
            ref={navScrollRef}
            className="flex flex-1 items-center overflow-x-auto no-scrollbar scroll-smooth divide-x divide-white/10"
            role="tablist"
            aria-label="Pilih Buku Administrasi Umum"
          >
            {BUKU_ADM_UMUM_MENU.map((item) => {
              const active = activeBook === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => switchBook(item.id)}
                  className={`inline-flex h-10 shrink-0 items-center whitespace-nowrap px-3.5 text-[12.5px] transition-colors ${
                    active
                      ? 'bg-[#0284C7] font-semibold text-white shadow-[0_-2px_0_#7DD3FC_inset]'
                      : 'bg-transparent text-slate-100/90 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => slideBooks('right')}
            aria-label="Geser daftar buku ke kanan"
            className="inline-flex h-10 w-8 shrink-0 items-center justify-center border-l border-white/15 bg-[#162D4A] text-white/85 hover:bg-white/15 hover:text-white transition-colors"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>

        {/* FULL-WIDTH PANEL: Toolbar, Filters, Data Table, Pagination */}
        <div className="min-w-0 overflow-hidden rounded-lg border border-[#E2E8F0] border-t-[3px] border-t-[#0077B6] bg-[#FFFFFF] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {/* Guided Verification Banner (only when records need completion) */}
          {(activeBook === 'inventaris-kekayaan' || activeBook === 'tanah-kas-desa') && (() => {
            const incompleteItems = currentGenericList.filter(
              (rec) => getMissingHints(activeBook, rec).length > 0
            );
            if (incompleteItems.length === 0) return null;
            return (
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-xs text-[#92400E]">
                <div className="flex items-start gap-2 min-w-0">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
                  <div className="leading-relaxed">
                    <span className="font-semibold">
                      {incompleteItems.length} data belum lengkap.
                    </span>{' '}
                    {activeBook === 'inventaris-kekayaan' ? (
                      <>
                        Periksa kwitansi pembelian, kode klasifikasi barang, atau data aset di{' '}
                        <strong>Sekretariat → Inventaris</strong> dan <strong>Arsip Desa</strong>,
                        lalu klik tombol <strong>Ubah</strong> (ikon pensil) untuk melengkapi.
                      </>
                    ) : (
                      <>
                        Cocokkan tanggal perolehan, kelas tanah, patok batas, dan papan nama
                        dengan sertifikat fisik, <strong>Pertanahan → C-Desa / Persil</strong>,
                        atau <strong>Arsip Desa</strong>, lalu klik tombol <strong>Ubah</strong>{' '}
                        untuk memperbarui.
                      </>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {activeBook === 'inventaris-kekayaan' ? (
                    <button
                      type="button"
                      onClick={() => navigate('/siteman/modul/sekretariat/inventaris')}
                      className="inline-flex items-center gap-1 rounded-md border border-[#F59E0B] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#92400E] hover:bg-[#FEF3C7]"
                    >
                      <span>Buka Inventaris</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => navigate('/siteman/modul/pertanahan/daftar-persil')}
                        className="inline-flex items-center gap-1 rounded-md border border-[#F59E0B] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#92400E] hover:bg-[#FEF3C7]"
                      >
                        <span>Daftar Persil</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/siteman/modul/pertanahan/c-desa')}
                        className="inline-flex items-center gap-1 rounded-md border border-[#F59E0B] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#92400E] hover:bg-[#FEF3C7]"
                      >
                        <span>C-Desa</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </>
                  )}
                  {onOpenArsipTab && (
                    <button
                      type="button"
                      onClick={onOpenArsipTab}
                      className="inline-flex items-center gap-1 rounded-md border border-[#F59E0B] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#92400E] hover:bg-[#FEF3C7]"
                    >
                      <span>Cek Arsip Desa</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEditGeneric(incompleteItems[0])}
                    className="inline-flex items-center gap-1 rounded-md bg-[#D97706] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#B45309]"
                  >
                    <span>Lengkapi Sekarang</span>
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] px-4 py-3">
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#059669] px-3 text-xs font-semibold text-white hover:bg-[#047857] transition-colors"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tambah</span>
            </button>
            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={handleBulkDelete}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#DC2626] px-3 text-xs font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Hapus Data Terpilih{selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
              </span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#0077B6] px-3 text-xs font-semibold text-white hover:bg-[#006399] transition-colors"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cetak</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadExcel}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#0077B6] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#0077B6] hover:bg-[#F0F7FF] transition-colors"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Unduh Excel</span>
            </button>
          </div>

          {/* Filter Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E2E8F0] bg-[#FAFCFF] px-4 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(
                    e.target.value as
                      | 'Semua'
                      | 'Aktif'
                      | 'Tidak Aktif'
                      | 'Nonaktif / Mutasi'
                      | 'Nonaktif / Dihapuskan'
                  );
                  setPage(1);
                }}
                aria-label="Filter status"
                className="min-h-[32px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0F172A] focus:border-[#0077B6] focus:outline-none"
              >
                <option value="Semua">Semua Status</option>
                <option value="Aktif">Aktif</option>
                {activeBook === 'tanah-kas-desa' ? (
                  <option value="Nonaktif / Mutasi">Nonaktif / Mutasi</option>
                ) : activeBook === 'inventaris-kekayaan' ? (
                  <option value="Nonaktif / Dihapuskan">Nonaktif / Dihapuskan</option>
                ) : (
                  <option value="Tidak Aktif">Tidak Aktif</option>
                )}
              </select>

              <label className="inline-flex items-center gap-1.5 text-[#475569]">
                <span>Tampilkan</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="min-h-[32px] rounded-lg border border-[#CBD5E1] bg-white px-2 text-xs text-[#0F172A]"
                >
                  {[10, 25, 50].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                <span>entri</span>
              </label>
            </div>

            <div className="relative w-full sm:w-56">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="kata kunci pencarian"
                aria-label="Cari data buku"
                className="min-h-[32px] w-full rounded-lg border border-[#CBD5E1] bg-white pl-8 pr-3 text-xs text-[#0F172A] focus:border-[#0077B6] focus:outline-none"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            {activeBook === 'pemerintah-desa' ? (
              <table className="w-full min-w-[1480px] border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F0F7FF] text-[10.5px] font-bold uppercase tracking-[0.02em] text-[#334155]">
                    <th className="w-9 border border-[#CBD5E1] px-2 py-2.5 text-center">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        onChange={toggleSelectAll}
                        aria-label="Pilih semua data"
                        className="h-3.5 w-3.5 accent-[#0077B6]"
                      />
                    </th>
                    <th className="w-10 border border-[#CBD5E1] px-2 py-2.5 text-center">NO</th>
                    <th className="w-[112px] border border-[#CBD5E1] px-2 py-2.5 text-center">AKSI</th>
                    <th className="min-w-[180px] border border-[#CBD5E1] px-3 py-2.5 text-left">NAMA</th>
                    <th className="min-w-[110px] border border-[#CBD5E1] px-2.5 py-2.5 text-left">NIPD</th>
                    <th className="min-w-[130px] border border-[#CBD5E1] px-2.5 py-2.5 text-left">NIP</th>
                    <th className="min-w-[95px] border border-[#CBD5E1] px-2.5 py-2.5 text-center">
                      JENIS KELAMIN
                    </th>
                    <th className="min-w-[155px] border border-[#CBD5E1] px-2.5 py-2.5 text-left">
                      TEMPAT, TANGGAL LAHIR
                    </th>
                    <th className="min-w-[85px] border border-[#CBD5E1] px-2.5 py-2.5 text-left">AGAMA</th>
                    <th className="min-w-[125px] border border-[#CBD5E1] px-2.5 py-2.5 text-left">
                      PANGKAT / GOLONGAN
                    </th>
                    <th className="min-w-[125px] border border-[#CBD5E1] px-2.5 py-2.5 text-left">JABATAN</th>
                    <th className="min-w-[115px] border border-[#CBD5E1] px-2.5 py-2.5 text-left">
                      PENDIDIKAN TERAKHIR
                    </th>
                    <th className="min-w-[175px] border border-[#CBD5E1] px-2.5 py-2.5 text-left">
                      NOMOR &amp; TGL KEPUTUSAN PENGANGKATAN
                    </th>
                    <th className="min-w-[175px] border border-[#CBD5E1] px-2.5 py-2.5 text-left">
                      NOMOR &amp; TGL KEPUTUSAN PEMBERHENTIAN
                    </th>
                    <th className="min-w-[180px] border border-[#CBD5E1] px-2.5 py-2.5 text-left">
                      KETERANGAN (PERIODE / MASA JABATAN)
                    </th>
                  </tr>
                  <tr className="bg-[#E2E8F0]/55 text-[10px] font-mono font-semibold text-[#475569]">
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center" />
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center">(1)</th>
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center" />
                    {Array.from({ length: 12 }, (_, idx) => (
                      <th
                        key={`apd-col-${idx + 2}`}
                        className="border border-[#CBD5E1] px-1 py-1 text-center"
                      >
                        ({idx + 2})
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pagedAparat.length === 0 ? (
                    <tr>
                      <td
                        colSpan={15}
                        className="border border-[#E2E8F0] px-4 py-8 text-center text-[#64748B]"
                      >
                        Tidak ada data pada Buku Pemerintah Desa.
                      </td>
                    </tr>
                  ) : (
                    pagedAparat.map((r, i) => {
                      const isActive = r.status === 'Aktif';
                      const checked = selectedIds.includes(r.id);
                      return (
                        <tr
                          key={r.id}
                          className={`transition-colors ${
                            checked ? 'bg-[#F0F7FF]' : 'bg-white hover:bg-[#FAFCFF]'
                          }`}
                        >
                          <td className="border border-[#E2E8F0] px-2 py-2.5 text-center">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleSelectOne(r.id)}
                              aria-label={`Pilih ${r.nama}`}
                              className="h-3.5 w-3.5 accent-[#0077B6]"
                            />
                          </td>
                          <td className="border border-[#E2E8F0] px-2 py-2.5 text-center font-mono tabular-nums text-[#475569]">
                            {startIdx + i + 1}
                          </td>
                          <td className="border border-[#E2E8F0] px-2 py-2.5 text-center">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditAparat(r)}
                                title="Ubah"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#D97706] text-white hover:bg-[#B45309]"
                              >
                                <Pencil className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setAparatList((prev) =>
                                    prev.map((x) =>
                                      x.id === r.id
                                        ? { ...x, status: isActive ? 'Tidak Aktif' : 'Aktif' }
                                        : x
                                    )
                                  );
                                  showNotice(
                                    `Status ${r.nama} diubah menjadi ${isActive ? 'Tidak Aktif' : 'Aktif'}.`
                                  );
                                }}
                                title={isActive ? 'Nonaktifkan' : 'Aktifkan'}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#0F172A] text-white hover:bg-[#334155]"
                              >
                                {isActive ? (
                                  <Unlock className="h-3 w-3" aria-hidden="true" />
                                ) : (
                                  <Lock className="h-3 w-3" aria-hidden="true" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setAparatList((prev) => prev.filter((x) => x.id !== r.id));
                                  showNotice(`Data ${r.nama} dihapus.`);
                                }}
                                title="Hapus"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#DC2626] text-white hover:bg-[#B91C1C]"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                          <td className="border border-[#E2E8F0] px-3 py-2.5">
                            <div className="flex items-center gap-2.5">
                              <span
                                aria-hidden="true"
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0077B6]/10 text-[11px] font-bold text-[#0077B6]"
                              >
                                {getInitials(r.nama)}
                              </span>
                              <div className="min-w-0">
                                <div className="font-semibold text-[#0F172A] leading-snug">
                                  {r.nama}
                                </div>
                                <span
                                  className={`inline-block mt-0.5 rounded px-1.5 py-0 text-[9.5px] font-semibold ${
                                    isActive
                                      ? 'bg-[#ECFDF5] text-[#059669]'
                                      : 'bg-[#F1F5F9] text-[#64748B]'
                                  }`}
                                >
                                  {r.status}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="border border-[#E2E8F0] px-2.5 py-2.5 font-mono text-[11px] text-[#0F172A]">
                            {r.nipd || '-'}
                          </td>
                          <td className="border border-[#E2E8F0] px-2.5 py-2.5 font-mono text-[11px] text-[#0F172A]">
                            {r.nip || '-'}
                          </td>
                          <td className="border border-[#E2E8F0] px-2.5 py-2.5 text-center text-[#334155]">
                            {r.jenisKelamin}
                          </td>
                          <td className="border border-[#E2E8F0] px-2.5 py-2.5 text-[#334155]">
                            <div>{r.tempatLahir || '-'}</div>
                            <div className="text-[11px] text-[#64748B]">
                              {r.tanggalLahir ? formatDateID(r.tanggalLahir) : '-'}
                            </div>
                          </td>
                          <td className="border border-[#E2E8F0] px-2.5 py-2.5 text-[#334155]">
                            {r.agama || '-'}
                          </td>
                          <td className="border border-[#E2E8F0] px-2.5 py-2.5 text-[#334155]">
                            {r.pangkatGolongan || '-'}
                          </td>
                          <td className="border border-[#E2E8F0] px-2.5 py-2.5 font-semibold text-[#0F172A]">
                            {r.jabatan}
                          </td>
                          <td className="border border-[#E2E8F0] px-2.5 py-2.5 text-[#334155]">
                            {r.pendidikanTerakhir || '-'}
                          </td>
                          <td className="border border-[#E2E8F0] px-2.5 py-2.5">
                            <div className="font-mono text-[11px] text-[#0F172A]">
                              {r.nomorSkPengangkatan || '-'}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {r.tanggalSkPengangkatan ? formatDateID(r.tanggalSkPengangkatan) : '-'}
                            </div>
                          </td>
                          <td className="border border-[#E2E8F0] px-2.5 py-2.5">
                            <div className="font-mono text-[11px] text-[#0F172A]">
                              {r.nomorSkPemberhentian || '-'}
                            </div>
                            <div className="text-[11px] text-[#64748B]">
                              {r.tanggalSkPemberhentian ? formatDateID(r.tanggalSkPemberhentian) : '-'}
                            </div>
                          </td>
                          <td className="border border-[#E2E8F0] px-2.5 py-2.5 text-[#334155]">
                            {r.keterangan || '-'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-[#F0F7FF] text-[11px] font-bold text-[#0F172A]">
                    <td
                      colSpan={15}
                      className="border border-[#CBD5E1] px-3 py-2 text-left uppercase tracking-[0.03em] text-[#334155]"
                    >
                      Jumlah / Total:{' '}
                      <span className="font-mono text-[#0077B6]">
                        {filteredAparat.length}
                      </span>{' '}
                      perangkat desa
                    </td>
                  </tr>
                </tfoot>
              </table>
            ) : activeBook === 'tanah-di-desa' ? (
              (() => {
                const totals: Record<string, number> = { luas: 0 };
                for (const f of TDD_NUMERIC_FIELDS) totals[f.key] = 0;
                for (const rec of filteredGeneric) {
                  totals.luas += parseLuasID(rec.values.luas);
                  for (const f of TDD_NUMERIC_FIELDS) {
                    totals[f.key] += parseLuasID(rec.values[f.key]);
                  }
                }
                return (
                  <table className="w-full min-w-[2350px] border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F0F7FF] text-[10.5px] font-bold uppercase tracking-[0.02em] text-[#334155]">
                        <th rowSpan={3} className="w-9 border border-[#CBD5E1] px-2 py-2 text-center">
                          <input
                            type="checkbox"
                            checked={allVisibleSelected}
                            onChange={toggleSelectAll}
                            aria-label="Pilih semua data"
                            className="h-3.5 w-3.5 accent-[#0077B6]"
                          />
                        </th>
                        <th rowSpan={3} className="w-[74px] border border-[#CBD5E1] px-2 py-2 text-center">
                          AKSI
                        </th>
                        <th rowSpan={3} className="w-11 border border-[#CBD5E1] px-2 py-2 text-center">
                          NO
                        </th>
                        <th rowSpan={3} className="min-w-[190px] border border-[#CBD5E1] px-3 py-2 text-left">
                          Nama Perorangan / Badan Hukum
                        </th>
                        <th rowSpan={3} className="w-[96px] border border-[#CBD5E1] px-2 py-2 text-center">
                          Jumlah Luas (m²)
                        </th>
                        <th colSpan={8} className="border border-[#CBD5E1] bg-[#E0F2FE] px-2 py-1.5 text-center text-[#0369A1]">
                          Status Hak Tanah (m²)
                        </th>
                        <th colSpan={14} className="border border-[#CBD5E1] bg-[#ECFDF5] px-2 py-1.5 text-center text-[#047857]">
                          Penggunaan Tanah (m²)
                        </th>
                        <th rowSpan={3} className="min-w-[180px] border border-[#CBD5E1] px-3 py-2 text-left">
                          Keterangan (Ket)
                        </th>
                      </tr>
                      <tr className="text-[10px] font-bold uppercase tracking-[0.02em] text-[#334155]">
                        <th colSpan={5} className="border border-[#CBD5E1] bg-[#F0F9FF] px-2 py-1.5 text-center text-[#0369A1]">
                          Sudah Bersertifikat
                        </th>
                        <th colSpan={3} className="border border-[#CBD5E1] bg-[#FFFBEB] px-2 py-1.5 text-center text-[#B45309]">
                          Belum Bersertifikat
                        </th>
                        <th colSpan={5} className="border border-[#CBD5E1] bg-[#F1F5F9] px-2 py-1.5 text-center text-[#334155]">
                          Non Pertanian
                        </th>
                        <th colSpan={9} className="border border-[#CBD5E1] bg-[#F0FDF4] px-2 py-1.5 text-center text-[#047857]">
                          Pertanian
                        </th>
                      </tr>
                      <tr className="bg-[#FAFCFF] text-[10px] font-semibold text-[#334155]">
                        {TDD_NUMERIC_FIELDS.map((f) => (
                          <th
                            key={f.key}
                            className="min-w-[78px] border border-[#CBD5E1] px-2 py-1.5 text-center leading-tight"
                          >
                            {f.label}
                          </th>
                        ))}
                      </tr>
                      <tr className="bg-[#E2E8F0]/55 text-[10px] font-mono font-semibold text-[#475569]">
                        <th className="border border-[#CBD5E1] px-1 py-1 text-center" />
                        <th className="border border-[#CBD5E1] px-1 py-1 text-center" />
                        {Array.from({ length: 26 }, (_, idx) => (
                          <th
                            key={`col-no-${idx + 1}`}
                            className="border border-[#CBD5E1] px-1 py-1 text-center"
                          >
                            ({idx + 1})
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {pagedGeneric.length === 0 ? (
                        <tr>
                          <td
                            colSpan={28}
                            className="border border-[#E2E8F0] px-4 py-8 text-center text-[#64748B]"
                          >
                            Tidak ada data pada Buku Tanah di Desa.
                          </td>
                        </tr>
                      ) : (
                        pagedGeneric.map((r, i) => {
                          const checked = selectedIds.includes(r.id);
                          const luasNum = parseLuasID(r.values.luas);
                          return (
                            <tr
                              key={r.id}
                              className={`transition-colors ${
                                checked ? 'bg-[#F0F7FF]' : 'bg-white hover:bg-[#FAFCFF]'
                              }`}
                            >
                              <td className="border border-[#E2E8F0] px-2 py-2.5 text-center">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleSelectOne(r.id)}
                                  aria-label={`Pilih ${r.values.nama || 'data tanah'}`}
                                  className="h-3.5 w-3.5 accent-[#0077B6]"
                                />
                              </td>
                              <td className="border border-[#E2E8F0] px-2 py-2.5 text-center">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => openEditGeneric(r)}
                                    title="Ubah"
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#D97706] text-white hover:bg-[#B45309]"
                                  >
                                    <Pencil className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setGenericStore((prev) => ({
                                        ...prev,
                                        [activeBook]: currentGenericList.filter((x) => x.id !== r.id),
                                      }));
                                      showNotice('Data berhasil dihapus.');
                                    }}
                                    title="Hapus"
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#DC2626] text-white hover:bg-[#B91C1C]"
                                  >
                                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                </div>
                              </td>
                              <td className="border border-[#E2E8F0] px-2 py-2.5 text-center font-mono tabular-nums text-[#475569]">
                                {startIdx + i + 1}
                              </td>
                              <td className="border border-[#E2E8F0] px-3 py-2.5">
                                <div className="font-semibold text-[#0F172A]">
                                  {r.values.nama || '-'}
                                </div>
                                <span
                                  className={`mt-0.5 inline-block rounded px-1.5 py-0 text-[9.5px] font-semibold ${
                                    r.status === 'Aktif'
                                      ? 'bg-[#ECFDF5] text-[#059669]'
                                      : 'bg-[#F1F5F9] text-[#64748B]'
                                  }`}
                                >
                                  {r.status}
                                </span>
                              </td>
                              <td className="border border-[#E2E8F0] px-2.5 py-2.5 text-right font-mono font-semibold tabular-nums text-[#0F172A]">
                                {luasNum > 0 ? formatLuasID(luasNum) : '0'}
                              </td>
                              {TDD_NUMERIC_FIELDS.map((f) => {
                                const val = parseLuasID(r.values[f.key]);
                                return (
                                  <td
                                    key={`${r.id}-${f.key}`}
                                    className={`border border-[#E2E8F0] px-2 py-2.5 text-right font-mono tabular-nums ${
                                      val > 0 ? 'font-medium text-[#0F172A]' : 'text-[#94A3B8]'
                                    }`}
                                  >
                                    {val > 0 ? formatLuasID(val) : '-'}
                                  </td>
                                );
                              })}
                              <td className="border border-[#E2E8F0] px-3 py-2.5 text-[#334155]">
                                {r.values.keterangan || '-'}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                    <tfoot>
                      <tr className="bg-[#F0F7FF] text-[11px] font-bold text-[#0F172A]">
                        <td colSpan={4} className="border border-[#CBD5E1] px-3 py-2.5 text-right uppercase tracking-[0.03em]">
                          Jumlah / Total ({filteredGeneric.length} bidang)
                        </td>
                        <td className="border border-[#CBD5E1] px-2.5 py-2.5 text-right font-mono tabular-nums text-[#0077B6]">
                          {formatLuasID(totals.luas)}
                        </td>
                        {TDD_NUMERIC_FIELDS.map((f) => (
                          <td
                            key={`tot-${f.key}`}
                            className={`border border-[#CBD5E1] px-2 py-2.5 text-right font-mono tabular-nums ${
                              totals[f.key] > 0 ? 'text-[#0F172A]' : 'text-[#94A3B8]'
                            }`}
                          >
                            {totals[f.key] > 0 ? formatLuasID(totals[f.key]) : '0'}
                          </td>
                        ))}
                        <td className="border border-[#CBD5E1] px-3 py-2.5" />
                      </tr>
                    </tfoot>
                  </table>
                );
              })()
            ) : activeBook === 'agenda-surat-masuk' ? (
              <table className="w-full min-w-[960px] border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F0F7FF] text-[10.5px] font-bold uppercase tracking-[0.02em] text-[#334155]">
                    <th className="w-10 border border-[#CBD5E1] px-2 py-2.5 text-center">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        onChange={toggleSelectAll}
                        aria-label="Pilih semua surat masuk"
                        className="h-3.5 w-3.5 accent-[#0077B6]"
                      />
                    </th>
                    <th className="w-[104px] border border-[#CBD5E1] px-2.5 py-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => toggleAsmSort('noUrut')}
                        className="inline-flex items-center gap-1 uppercase tracking-[0.02em] hover:text-[#0077B6]"
                      >
                        <span>No. Urut</span>
                        {asmSort.key === 'noUrut' ? (
                          asmSort.dir === 'asc' ? (
                            <ArrowUp className="h-3 w-3 text-[#0077B6]" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="h-3 w-3 text-[#0077B6]" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 text-[#94A3B8]" aria-hidden="true" />
                        )}
                      </button>
                    </th>
                    <th className="w-[88px] border border-[#CBD5E1] px-2 py-2.5 text-center">
                      Aksi
                    </th>
                    <th className="w-[172px] border border-[#CBD5E1] px-3 py-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => toggleAsmSort('tglTerima')}
                        className="inline-flex items-center gap-1 uppercase tracking-[0.02em] hover:text-[#0077B6]"
                      >
                        <span>Tanggal Penerimaan</span>
                        {asmSort.key === 'tglTerima' ? (
                          asmSort.dir === 'asc' ? (
                            <ArrowUp className="h-3 w-3 text-[#0077B6]" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="h-3 w-3 text-[#0077B6]" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 text-[#94A3B8]" aria-hidden="true" />
                        )}
                      </button>
                    </th>
                    <th className="min-w-[160px] border border-[#CBD5E1] px-3 py-2.5 text-left">
                      Nomor Surat
                    </th>
                    <th className="w-[140px] border border-[#CBD5E1] px-3 py-2.5 text-center">
                      Tanggal Surat
                    </th>
                    <th className="min-w-[175px] border border-[#CBD5E1] px-3 py-2.5 text-left">
                      <button
                        type="button"
                        onClick={() => toggleAsmSort('pengirim')}
                        className="inline-flex items-center gap-1 uppercase tracking-[0.02em] hover:text-[#0077B6]"
                      >
                        <span>Pengirim</span>
                        {asmSort.key === 'pengirim' ? (
                          asmSort.dir === 'asc' ? (
                            <ArrowUp className="h-3 w-3 text-[#0077B6]" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="h-3 w-3 text-[#0077B6]" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 text-[#94A3B8]" aria-hidden="true" />
                        )}
                      </button>
                    </th>
                    <th className="min-w-[230px] border border-[#CBD5E1] px-3 py-2.5 text-left">
                      Isi Singkat
                    </th>
                  </tr>
                  <tr className="bg-[#E2E8F0]/55 text-[10px] font-mono font-semibold text-[#475569]">
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center" />
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center">(1)</th>
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center" />
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center">(2)</th>
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center">(3)</th>
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center">(4)</th>
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center">(5)</th>
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center">(6)</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedGeneric.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="border border-[#E2E8F0] px-4 py-8 text-center text-[#64748B]"
                      >
                        Tidak ada data yang tersedia pada tabel ini
                      </td>
                    </tr>
                  ) : (
                    pagedGeneric.map((r) => {
                      const checked = selectedIds.includes(r.id);
                      const rowNo = asmRowNoMap.get(r.id) ?? '-';
                      return (
                        <tr
                          key={r.id}
                          className={`transition-colors ${
                            checked ? 'bg-[#F0F7FF]' : 'bg-white hover:bg-[#FAFCFF]'
                          }`}
                        >
                          <td className="border border-[#E2E8F0] px-2 py-2.5 text-center">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleSelectOne(r.id)}
                              aria-label={`Pilih surat ${r.values.nomorSurat || rowNo}`}
                              className="h-3.5 w-3.5 accent-[#0077B6]"
                            />
                          </td>
                          <td className="border border-[#E2E8F0] px-2 py-2.5 text-center font-mono font-semibold tabular-nums text-[#0F172A]">
                            {rowNo}
                          </td>
                          <td className="border border-[#E2E8F0] px-2 py-2.5 text-center">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditGeneric(r)}
                                title="Ubah"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#D97706] text-white hover:bg-[#B45309]"
                              >
                                <Pencil className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setGenericStore((prev) => ({
                                    ...prev,
                                    [activeBook]: currentGenericList.filter((x) => x.id !== r.id),
                                  }));
                                  showNotice('Data berhasil dihapus.');
                                }}
                                title="Hapus"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#DC2626] text-white hover:bg-[#B91C1C]"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                          <td className="border border-[#E2E8F0] px-3 py-2.5 text-center font-mono text-[11px] text-[#0F172A]">
                            {r.values.tglTerima ? formatDateID(r.values.tglTerima) : '-'}
                          </td>
                          <td className="border border-[#E2E8F0] px-3 py-2.5 font-mono text-[11px] font-medium text-[#0F172A]">
                            {r.values.nomorSurat || '-'}
                          </td>
                          <td className="border border-[#E2E8F0] px-3 py-2.5 text-center font-mono text-[11px] text-[#334155]">
                            {r.values.tglSurat ? formatDateID(r.values.tglSurat) : '-'}
                          </td>
                          <td className="border border-[#E2E8F0] px-3 py-2.5">
                            <div className="font-semibold text-[#0F172A]">
                              {r.values.pengirim || '-'}
                            </div>
                            <span
                              className={`mt-0.5 inline-block rounded px-1.5 py-0 text-[9.5px] font-semibold ${
                                r.status === 'Aktif'
                                  ? 'bg-[#ECFDF5] text-[#059669]'
                                  : 'bg-[#F1F5F9] text-[#64748B]'
                              }`}
                            >
                              {r.status}
                            </span>
                          </td>
                          <td className="border border-[#E2E8F0] px-3 py-2.5 text-[#334155] leading-relaxed">
                            {r.values.isi || '-'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-[#F0F7FF] text-[11px] font-bold text-[#0F172A]">
                    <td
                      colSpan={8}
                      className="border border-[#CBD5E1] px-3 py-2 text-left uppercase tracking-[0.03em] text-[#334155]"
                    >
                      Jumlah / Total:{' '}
                      <span className="font-mono text-[#0077B6]">
                        {filteredGeneric.length}
                      </span>{' '}
                      surat masuk
                    </td>
                  </tr>
                </tfoot>
              </table>
            ) : activeBook === 'agenda-surat-keluar' ? (
              <table className="w-full min-w-[960px] border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F0F7FF] text-[10.5px] font-bold uppercase tracking-[0.02em] text-[#334155]">
                    <th className="w-10 border border-[#CBD5E1] px-2 py-2.5 text-center">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        onChange={toggleSelectAll}
                        aria-label="Pilih semua surat keluar"
                        className="h-3.5 w-3.5 accent-[#0077B6]"
                      />
                    </th>
                    <th className="w-[104px] border border-[#CBD5E1] px-2.5 py-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => toggleAskSort('noUrut')}
                        className="inline-flex items-center gap-1 uppercase tracking-[0.02em] hover:text-[#0077B6]"
                      >
                        <span>No. Urut</span>
                        {askSort.key === 'noUrut' ? (
                          askSort.dir === 'asc' ? (
                            <ArrowUp className="h-3 w-3 text-[#0077B6]" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="h-3 w-3 text-[#0077B6]" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 text-[#94A3B8]" aria-hidden="true" />
                        )}
                      </button>
                    </th>
                    <th className="w-[88px] border border-[#CBD5E1] px-2 py-2.5 text-center">
                      Aksi
                    </th>
                    <th className="w-[172px] border border-[#CBD5E1] px-3 py-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => toggleAskSort('tglKirim')}
                        className="inline-flex items-center gap-1 uppercase tracking-[0.02em] hover:text-[#0077B6]"
                      >
                        <span>Tanggal Pengiriman</span>
                        {askSort.key === 'tglKirim' ? (
                          askSort.dir === 'asc' ? (
                            <ArrowUp className="h-3 w-3 text-[#0077B6]" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="h-3 w-3 text-[#0077B6]" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 text-[#94A3B8]" aria-hidden="true" />
                        )}
                      </button>
                    </th>
                    <th className="min-w-[160px] border border-[#CBD5E1] px-3 py-2.5 text-left">
                      Nomor Surat
                    </th>
                    <th className="w-[140px] border border-[#CBD5E1] px-3 py-2.5 text-center">
                      Tanggal Surat
                    </th>
                    <th className="min-w-[180px] border border-[#CBD5E1] px-3 py-2.5 text-left">
                      <button
                        type="button"
                        onClick={() => toggleAskSort('ditujukan')}
                        className="inline-flex items-center gap-1 uppercase tracking-[0.02em] hover:text-[#0077B6]"
                      >
                        <span>Ditujukan Kepada</span>
                        {askSort.key === 'ditujukan' ? (
                          askSort.dir === 'asc' ? (
                            <ArrowUp className="h-3 w-3 text-[#0077B6]" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="h-3 w-3 text-[#0077B6]" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 text-[#94A3B8]" aria-hidden="true" />
                        )}
                      </button>
                    </th>
                    <th className="min-w-[230px] border border-[#CBD5E1] px-3 py-2.5 text-left">
                      Isi Singkat
                    </th>
                  </tr>
                  <tr className="bg-[#E2E8F0]/55 text-[10px] font-mono font-semibold text-[#475569]">
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center" />
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center">(1)</th>
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center" />
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center">(2)</th>
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center">(3)</th>
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center">(4)</th>
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center">(5)</th>
                    <th className="border border-[#CBD5E1] px-1 py-1 text-center">(6)</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedGeneric.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="border border-[#E2E8F0] px-4 py-8 text-center text-[#64748B]"
                      >
                        Tidak ada data yang tersedia pada tabel ini
                      </td>
                    </tr>
                  ) : (
                    pagedGeneric.map((r) => {
                      const checked = selectedIds.includes(r.id);
                      const rowNo = asmRowNoMap.get(r.id) ?? '-';
                      return (
                        <tr
                          key={r.id}
                          className={`transition-colors ${
                            checked ? 'bg-[#F0F7FF]' : 'bg-white hover:bg-[#FAFCFF]'
                          }`}
                        >
                          <td className="border border-[#E2E8F0] px-2 py-2.5 text-center">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleSelectOne(r.id)}
                              aria-label={`Pilih surat ${r.values.nomorSurat || rowNo}`}
                              className="h-3.5 w-3.5 accent-[#0077B6]"
                            />
                          </td>
                          <td className="border border-[#E2E8F0] px-2 py-2.5 text-center font-mono font-semibold tabular-nums text-[#0F172A]">
                            {rowNo}
                          </td>
                          <td className="border border-[#E2E8F0] px-2 py-2.5 text-center">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditGeneric(r)}
                                title="Ubah"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#D97706] text-white hover:bg-[#B45309]"
                              >
                                <Pencil className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setGenericStore((prev) => ({
                                    ...prev,
                                    [activeBook]: currentGenericList.filter((x) => x.id !== r.id),
                                  }));
                                  showNotice('Data berhasil dihapus.');
                                }}
                                title="Hapus"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#DC2626] text-white hover:bg-[#B91C1C]"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                          <td className="border border-[#E2E8F0] px-3 py-2.5 text-center font-mono text-[11px] text-[#0F172A]">
                            {r.values.tglKirim ? formatDateID(r.values.tglKirim) : '-'}
                          </td>
                          <td className="border border-[#E2E8F0] px-3 py-2.5 font-mono text-[11px] font-medium text-[#0F172A]">
                            {r.values.nomorSurat || '-'}
                          </td>
                          <td className="border border-[#E2E8F0] px-3 py-2.5 text-center font-mono text-[11px] text-[#334155]">
                            {r.values.tglSurat ? formatDateID(r.values.tglSurat) : '-'}
                          </td>
                          <td className="border border-[#E2E8F0] px-3 py-2.5">
                            <div className="font-semibold text-[#0F172A]">
                              {r.values.ditujukan || '-'}
                            </div>
                            <span
                              className={`mt-0.5 inline-block rounded px-1.5 py-0 text-[9.5px] font-semibold ${
                                r.status === 'Aktif'
                                  ? 'bg-[#ECFDF5] text-[#059669]'
                                  : 'bg-[#F1F5F9] text-[#64748B]'
                              }`}
                            >
                              {r.status}
                            </span>
                          </td>
                          <td className="border border-[#E2E8F0] px-3 py-2.5 text-[#334155] leading-relaxed">
                            {r.values.isi || '-'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-[#F0F7FF] text-[11px] font-bold text-[#0F172A]">
                    <td
                      colSpan={8}
                      className="border border-[#CBD5E1] px-3 py-2 text-left uppercase tracking-[0.03em] text-[#334155]"
                    >
                      Jumlah / Total:{' '}
                      <span className="font-mono text-[#0077B6]">
                        {filteredGeneric.length}
                      </span>{' '}
                      surat keluar
                    </td>
                  </tr>
                </tfoot>
              </table>
            ) : (
              genericSchema && (
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F0F7FF] text-[10.5px] font-bold uppercase tracking-[0.02em] text-[#334155]">
                      <th className="w-9 border border-[#CBD5E1] px-2 py-2.5 text-center">
                        <input
                          type="checkbox"
                          checked={allVisibleSelected}
                          onChange={toggleSelectAll}
                          aria-label="Pilih semua data"
                          className="h-3.5 w-3.5 accent-[#0077B6]"
                        />
                      </th>
                      <th className="w-10 border border-[#CBD5E1] px-2 py-2.5 text-center">NO</th>
                      <th className="w-[88px] border border-[#CBD5E1] px-2 py-2.5 text-center">AKSI</th>
                      {genericSchema.columns.map((col) => (
                        <th
                          key={col.key}
                          className={`border border-[#CBD5E1] px-3 py-2.5 ${
                            col.align === 'center'
                              ? 'text-center'
                              : col.align === 'right'
                                ? 'text-right'
                                : 'text-left'
                          }`}
                        >
                          {col.label}
                        </th>
                      ))}
                      <th className="w-28 border border-[#CBD5E1] px-2.5 py-2.5 text-center">
                        STATUS
                      </th>
                    </tr>
                    <tr className="bg-[#E2E8F0]/55 text-[10px] font-mono font-semibold text-[#475569]">
                      <th className="border border-[#CBD5E1] px-1 py-1 text-center" />
                      <th className="border border-[#CBD5E1] px-1 py-1 text-center">(1)</th>
                      <th className="border border-[#CBD5E1] px-1 py-1 text-center" />
                      {genericSchema.columns.map((col, idx) => (
                        <th
                          key={`idx-${col.key}`}
                          className="border border-[#CBD5E1] px-1 py-1 text-center"
                        >
                          ({idx + 2})
                        </th>
                      ))}
                      <th className="border border-[#CBD5E1] px-1 py-1 text-center">
                        ({genericSchema.columns.length + 2})
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedGeneric.length === 0 ? (
                      <tr>
                        <td
                          colSpan={genericSchema.columns.length + 4}
                          className="border border-[#E2E8F0] px-4 py-8 text-center text-[#64748B]"
                        >
                          Tidak ada data yang tersedia pada tabel ini
                        </td>
                      </tr>
                    ) : (
                      pagedGeneric.map((r, i) => {
                        const checked = selectedIds.includes(r.id);
                        return (
                          <tr
                            key={r.id}
                            className={`transition-colors ${
                              checked ? 'bg-[#F0F7FF]' : 'bg-white hover:bg-[#FAFCFF]'
                            }`}
                          >
                            <td className="border border-[#E2E8F0] px-2 py-2.5 text-center">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleSelectOne(r.id)}
                                className="h-3.5 w-3.5 accent-[#0077B6]"
                              />
                            </td>
                            <td className="border border-[#E2E8F0] px-2 py-2.5 text-center font-mono tabular-nums text-[#475569]">
                              {startIdx + i + 1}
                            </td>
                            <td className="border border-[#E2E8F0] px-2 py-2.5 text-center">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openEditGeneric(r)}
                                  title="Ubah"
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#D97706] text-white hover:bg-[#B45309]"
                                >
                                  <Pencil className="h-3 w-3" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setGenericStore((prev) => ({
                                      ...prev,
                                      [activeBook]: currentGenericList.filter((x) => x.id !== r.id),
                                    }));
                                    showNotice('Data berhasil dihapus.');
                                  }}
                                  title="Hapus"
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#DC2626] text-white hover:bg-[#B91C1C]"
                                >
                                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                                </button>
                              </div>
                            </td>
                            {genericSchema.columns.map((col) => (
                              <td
                                key={col.key}
                                className={`border border-[#E2E8F0] px-3 py-2.5 text-[#334155] ${
                                  col.mono ? 'font-mono text-[11px]' : ''
                                } ${
                                  col.align === 'center'
                                    ? 'text-center'
                                    : col.align === 'right'
                                      ? 'text-right'
                                      : 'text-left'
                                }`}
                              >
                                {r.values[col.key] || '-'}
                              </td>
                            ))}
                            <td className="border border-[#E2E8F0] px-2.5 py-2.5 text-center">
                              <span
                                className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                                  r.status === 'Aktif'
                                    ? 'bg-[#ECFDF5] text-[#059669]'
                                    : r.status === 'Nonaktif / Mutasi'
                                      ? 'bg-[#FEF3C7] text-[#B45309]'
                                      : r.status === 'Nonaktif / Dihapuskan'
                                        ? 'bg-[#FEE2E2] text-[#DC2626]'
                                        : 'bg-[#F1F5F9] text-[#64748B]'
                                }`}
                              >
                                {r.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#F0F7FF] text-[11px] font-bold text-[#0F172A]">
                      <td
                        colSpan={genericSchema.columns.length + 4}
                        className="border border-[#CBD5E1] px-3 py-2 text-left uppercase tracking-[0.03em] text-[#334155]"
                      >
                        Jumlah / Total:{' '}
                        <span className="font-mono text-[#0077B6]">
                          {filteredGeneric.length}
                        </span>{' '}
                        entri tercatat
                      </td>
                    </tr>
                  </tfoot>
                </table>
              )
            )}
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#FAFCFF] px-4 py-2.5 text-xs text-[#475569]">
            <span>
              Menampilkan {totalItems === 0 ? 0 : startIdx + 1} sampai{' '}
              {Math.min(startIdx + pageSize, totalItems)} dari {totalItems} entri
            </span>
            <div className="inline-flex items-center overflow-hidden rounded-lg border border-[#CBD5E1] bg-white">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F0F7FF] disabled:opacity-40"
              >
                Sebelumnya
              </button>
              <span className="border-x border-[#CBD5E1] bg-[#0077B6] px-3 py-1.5 text-xs font-bold text-white">
                {safePage}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F0F7FF] disabled:opacity-40"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        </div>

        {/* Synchronized 24-Column TKD Recap Reference (Dynamic from records) */}
        {activeBook === 'tanah-kas-desa' && (() => {
          const totalLuas = filteredGeneric.reduce((acc, r) => acc + parseLuasID(r.values.luas), 0);
          return (
            <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F0F7FF] px-4 py-2.5">
                <h4 className="font-display text-xs sm:text-[13px] font-bold text-[#0F172A]">
                  Detail Rekap 24 Kolom Tanah Kas Desa (Sinkronisasi Arsip)
                </h4>
                <span className="font-mono text-[11px] text-[#475569]">
                  Total Luas Terdata: {formatLuasID(totalLuas)} m²
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1040px] border-collapse text-[11.5px]">
                  <thead>
                    <tr className="bg-[#FAFCFF] text-[10.5px] font-bold uppercase tracking-[0.02em] text-[#475569]">
                      <th className="w-9 border border-[#E2E8F0] px-2 py-2 text-center">NO</th>
                      <th className="border border-[#E2E8F0] px-2.5 py-2 text-left">PERUNTUKAN / LOKASI</th>
                      <th className="border border-[#E2E8F0] px-2.5 py-2 text-left">PEROLEHAN TKD &amp; TGL</th>
                      <th className="border border-[#E2E8F0] px-2.5 py-2 text-left">JENIS TKD (M²)</th>
                      <th className="border border-[#E2E8F0] px-2.5 py-2 text-center">PATOK TANDA BATAS</th>
                      <th className="border border-[#E2E8F0] px-2.5 py-2 text-center">PAPAN NAMA</th>
                      <th className="border border-[#E2E8F0] px-2.5 py-2 text-left">MUTASI &amp; KETERANGAN</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredGeneric.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="border border-[#E2E8F0] px-4 py-6 text-center text-[#64748B]"
                        >
                          Belum ada data rekap Tanah Kas Desa.
                        </td>
                      </tr>
                    ) : (
                      filteredGeneric.map((r, idx) => {
                        const l = parseLuasID(r.values.luas);
                        const jenis = r.values.jenisTkd || 'Sawah';
                        const patok = r.values.patokBatas || 'Belum dicek';
                        const papan = r.values.papanNama || 'Belum dicek';
                        const mutasi = r.values.mutasi || '-';
                        const ket = r.values.keterangan || '-';
                        return (
                          <tr key={`rekap-${r.id}`} className="bg-white hover:bg-[#FAFCFF]">
                            <td className="border border-[#E2E8F0] px-2 py-2 text-center font-mono">
                              {idx + 1}
                            </td>
                            <td className="border border-[#E2E8F0] px-2.5 py-2 font-medium text-[#0F172A]">
                              {r.values.peruntukan || '-'}
                            </td>
                            <td className="border border-[#E2E8F0] px-2.5 py-2 text-[#475569]">
                              <div>{r.values.perolehanTkd || 'Asli Milik Desa'}</div>
                              <div className="text-[10.5px] text-[#64748B]">
                                Tgl: {r.values.tanggalPerolehan || 'Belum diisi'}
                              </div>
                            </td>
                            <td className="border border-[#E2E8F0] px-2.5 py-2 font-mono text-[11px] text-[#0F172A]">
                              {jenis}: {formatLuasID(l)} m²
                            </td>
                            <td
                              className={`border border-[#E2E8F0] px-2.5 py-2 text-center font-medium ${
                                patok === 'Ada'
                                  ? 'text-[#059669]'
                                  : patok === 'Tidak'
                                    ? 'text-[#DC2626]'
                                    : 'text-[#B45309]'
                              }`}
                            >
                              {patok}
                            </td>
                            <td
                              className={`border border-[#E2E8F0] px-2.5 py-2 text-center font-medium ${
                                papan === 'Ada'
                                  ? 'text-[#059669]'
                                  : papan === 'Tidak'
                                    ? 'text-[#DC2626]'
                                    : 'text-[#B45309]'
                              }`}
                            >
                              {papan}
                            </td>
                            <td className="border border-[#E2E8F0] px-2.5 py-2 text-[#475569]">
                              <div>
                                <strong className="text-[#0F172A]">Mutasi:</strong> {mutasi}
                              </div>
                              <div className="mt-0.5 text-[11px]">{ket}</div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-[#E2E8F0] bg-[#FAFCFF] px-4 py-2 text-[11px] text-[#64748B]">
                Seluruh rincian di atas (termasuk <strong>Mutasi</strong> &amp;{' '}
                <strong>Keterangan</strong>) ikut disertakan secara otomatis pada lembar kedua
                berkas <strong>Excel (.xlsx)</strong> saat klik <strong>Unduh Excel</strong>.
              </div>
            </div>
          );
        })()}
      </div>

      {/* Modal: Add / Edit Buku Pemerintah Desa */}
      {aparatModalOpen && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center bg-[#0F172A]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setAparatModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.12)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E2E8F0] bg-[#F0F7FF] px-5 py-3.5">
              <h4 className="font-display text-sm font-bold text-[#0F172A]">
                {editingAparatId ? 'Ubah' : 'Tambah'} Data Buku Pemerintah Desa
              </h4>
              <button
                type="button"
                onClick={() => setAparatModalOpen(false)}
                className="rounded-lg p-1 text-[#475569] hover:bg-[#E0EFFF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAparat} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#0F172A] mb-1">
                    Nama Lengkap <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={aparatForm.nama}
                    onChange={(e) => setAparatForm({ ...aparatForm, nama: e.target.value })}
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm focus:border-[#0077B6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">NIPD</label>
                  <input
                    type="text"
                    value={aparatForm.nipd}
                    onChange={(e) => setAparatForm({ ...aparatForm, nipd: e.target.value })}
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-xs focus:border-[#0077B6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">NIP</label>
                  <input
                    type="text"
                    value={aparatForm.nip}
                    onChange={(e) => setAparatForm({ ...aparatForm, nip: e.target.value })}
                    placeholder="-"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-xs focus:border-[#0077B6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">Jenis Kelamin</label>
                  <select
                    value={aparatForm.jenisKelamin}
                    onChange={(e) =>
                      setAparatForm({
                        ...aparatForm,
                        jenisKelamin: e.target.value as 'Laki-laki' | 'Perempuan',
                      })
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">Agama</label>
                  <select
                    value={aparatForm.agama}
                    onChange={(e) => setAparatForm({ ...aparatForm, agama: e.target.value })}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                  >
                    {AGAMA_OPTIONS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">Tempat Lahir</label>
                  <input
                    type="text"
                    value={aparatForm.tempatLahir}
                    onChange={(e) =>
                      setAparatForm({ ...aparatForm, tempatLahir: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">Tanggal Lahir</label>
                  <input
                    type="date"
                    value={aparatForm.tanggalLahir}
                    onChange={(e) =>
                      setAparatForm({ ...aparatForm, tanggalLahir: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">
                    Pangkat / Golongan
                  </label>
                  <input
                    type="text"
                    value={aparatForm.pangkatGolongan}
                    onChange={(e) =>
                      setAparatForm({ ...aparatForm, pangkatGolongan: e.target.value })
                    }
                    placeholder="Contoh: Penata Muda / III-a"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">
                    Jabatan <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={aparatForm.jabatan}
                    onChange={(e) => setAparatForm({ ...aparatForm, jabatan: e.target.value })}
                    placeholder="Contoh: Kepala Desa / Sekretaris Desa"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">
                    Pendidikan Terakhir
                  </label>
                  <select
                    value={aparatForm.pendidikanTerakhir}
                    onChange={(e) =>
                      setAparatForm({ ...aparatForm, pendidikanTerakhir: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                  >
                    {PENDIDIKAN_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">Status</label>
                  <select
                    value={aparatForm.status}
                    onChange={(e) =>
                      setAparatForm({
                        ...aparatForm,
                        status: e.target.value as 'Aktif' | 'Tidak Aktif',
                      })
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Tidak Aktif">Tidak Aktif</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">
                    Nomor Keputusan Pengangkatan
                  </label>
                  <input
                    type="text"
                    value={aparatForm.nomorSkPengangkatan}
                    onChange={(e) =>
                      setAparatForm({ ...aparatForm, nomorSkPengangkatan: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-xs focus:border-[#0077B6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">
                    Tanggal Keputusan Pengangkatan
                  </label>
                  <input
                    type="date"
                    value={aparatForm.tanggalSkPengangkatan}
                    onChange={(e) =>
                      setAparatForm({ ...aparatForm, tanggalSkPengangkatan: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">
                    Nomor Keputusan Pemberhentian
                  </label>
                  <input
                    type="text"
                    value={aparatForm.nomorSkPemberhentian}
                    onChange={(e) =>
                      setAparatForm({ ...aparatForm, nomorSkPemberhentian: e.target.value })
                    }
                    placeholder="-"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-xs focus:border-[#0077B6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">
                    Tanggal Keputusan Pemberhentian
                  </label>
                  <input
                    type="date"
                    value={aparatForm.tanggalSkPemberhentian}
                    onChange={(e) =>
                      setAparatForm({ ...aparatForm, tanggalSkPemberhentian: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#0F172A] mb-1">
                    Keterangan (Periode / Masa Jabatan)
                  </label>
                  <textarea
                    rows={2}
                    value={aparatForm.keterangan}
                    onChange={(e) =>
                      setAparatForm({ ...aparatForm, keterangan: e.target.value })
                    }
                    placeholder="Contoh: Periode 2021–2029 (Masa Jabatan 8 Tahun)"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-4">
                <button
                  type="button"
                  onClick={() => setAparatModalOpen(false)}
                  className="min-h-[38px] rounded-lg border border-[#CBD5E1] px-4 font-semibold text-[#475569] hover:bg-[#F8FAFC]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[38px] rounded-lg bg-[#0077B6] px-5 font-semibold text-white hover:bg-[#006399]"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add / Edit Other 9 Books */}
      {genericModalOpen && genericSchema && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center bg-[#0F172A]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setGenericModalOpen(false)}
        >
          <div
            className={`w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.12)] ${
              activeBook === 'tanah-di-desa'
                ? 'max-w-4xl'
                : activeBook === 'agenda-surat-masuk' || activeBook === 'agenda-surat-keluar'
                  ? 'max-w-2xl'
                  : 'max-w-lg'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F0F7FF] px-5 py-3.5">
              <h4 className="font-display text-sm font-bold text-[#0F172A]">
                {editingGenericId ? 'Ubah' : 'Tambah'} {activeBookMeta.shortTitle}
              </h4>
              <button
                type="button"
                onClick={() => setGenericModalOpen(false)}
                className="rounded-lg p-1 text-[#475569] hover:bg-[#E0EFFF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveGeneric} className="p-5 space-y-3 text-xs">
              <div className="max-h-[68vh] overflow-y-auto space-y-3 pr-1">
                {activeBook === 'tanah-di-desa' ? (
                  (() => {
                    const totalLuasInput = parseLuasID(genericFormValues.luas);
                    const totalHak = TDD_HAK_FIELDS.reduce(
                      (acc, f) => acc + parseLuasID(genericFormValues[f.key]),
                      0
                    );
                    const totalGuna = TDD_GUNA_FIELDS.reduce(
                      (acc, f) => acc + parseLuasID(genericFormValues[f.key]),
                      0
                    );
                    const hakMismatch = totalHak > 0 && totalHak !== totalLuasInput;
                    const gunaMismatch = totalGuna > 0 && totalGuna !== totalLuasInput;
                    return (
                      <div className="space-y-3.5">
                        {/* 1. Identitas & Total Luas */}
                        <div className="rounded-lg border border-[#E2E8F0] bg-[#FAFCFF] p-3">
                          <div className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#0077B6]">
                            Identitas &amp; Total Luas (Kolom 2–3)
                          </div>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="sm:col-span-2">
                              <label className="mb-1 block font-semibold text-[#0F172A]">
                                2. Nama Perorangan / Badan Hukum{' '}
                                <span className="text-[#DC2626]">*</span>
                              </label>
                              <input
                                type="text"
                                required
                                value={genericFormValues.nama ?? ''}
                                onChange={(e) =>
                                  setGenericFormValues((prev) => ({
                                    ...prev,
                                    nama: e.target.value,
                                  }))
                                }
                                placeholder="Contoh: H. Rahmat Hidayat / PT Maju Jaya"
                                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block font-semibold text-[#0F172A]">
                                3. Jumlah Luas (m²)
                              </label>
                              <input
                                type="text"
                                value={genericFormValues.luas ?? ''}
                                onChange={(e) =>
                                  setGenericFormValues((prev) => ({
                                    ...prev,
                                    luas: e.target.value,
                                  }))
                                }
                                placeholder="Contoh: 1.250"
                                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-right font-mono text-xs focus:border-[#0077B6] focus:outline-none"
                              />
                            </div>
                          </div>
                          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#E2E8F0] pt-2 text-[11px]">
                            <span className={hakMismatch ? 'font-semibold text-[#B45309]' : 'text-[#475569]'}>
                              Total Status Hak: <strong className="font-mono">{formatLuasID(totalHak)} m²</strong>
                            </span>
                            <span className={gunaMismatch ? 'font-semibold text-[#B45309]' : 'text-[#475569]'}>
                              Total Penggunaan: <strong className="font-mono">{formatLuasID(totalGuna)} m²</strong>
                            </span>
                            {(hakMismatch || gunaMismatch) && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {hakMismatch && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setGenericFormValues((prev) => ({
                                        ...prev,
                                        luas: formatLuasID(totalHak),
                                      }))
                                    }
                                    className="rounded border border-[#F59E0B] bg-white px-2 py-0.5 text-[10.5px] font-semibold text-[#92400E] hover:bg-[#FEF3C7]"
                                  >
                                    Samakan dgn Status Hak
                                  </button>
                                )}
                                {gunaMismatch && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setGenericFormValues((prev) => ({
                                        ...prev,
                                        luas: formatLuasID(totalGuna),
                                      }))
                                    }
                                    className="rounded border border-[#F59E0B] bg-white px-2 py-0.5 text-[10.5px] font-semibold text-[#92400E] hover:bg-[#FEF3C7]"
                                  >
                                    Samakan dgn Penggunaan
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* 2. Status Hak Tanah (m²) */}
                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                          <div className="rounded-lg border border-[#BAE6FD] bg-[#F0F9FF]/70 p-3">
                            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#0369A1]">
                              Status Hak — Sudah Bersertifikat (Kolom 4–8)
                            </div>
                            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                              {TDD_SERTIFIKAT_FIELDS.map((f) => (
                                <div key={f.key}>
                                  <label className="mb-1 block text-[11px] font-semibold text-[#0F172A]">
                                    {f.colNo}. {f.label} (m²)
                                  </label>
                                  <input
                                    type="text"
                                    value={genericFormValues[f.key] ?? '0'}
                                    onChange={(e) =>
                                      setGenericFormValues((prev) => ({
                                        ...prev,
                                        [f.key]: e.target.value,
                                      }))
                                    }
                                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-right font-mono text-xs focus:border-[#0077B6] focus:outline-none"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB]/70 p-3">
                            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                              Status Hak — Belum Bersertifikat (Kolom 9–11)
                            </div>
                            <div className="grid grid-cols-3 gap-2.5">
                              {TDD_BELUM_SERTIFIKAT_FIELDS.map((f) => (
                                <div key={f.key}>
                                  <label className="mb-1 block text-[11px] font-semibold text-[#0F172A]">
                                    {f.colNo}. {f.label} (m²)
                                  </label>
                                  <input
                                    type="text"
                                    value={genericFormValues[f.key] ?? '0'}
                                    onChange={(e) =>
                                      setGenericFormValues((prev) => ({
                                        ...prev,
                                        [f.key]: e.target.value,
                                      }))
                                    }
                                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-right font-mono text-xs focus:border-[#0077B6] focus:outline-none"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* 3. Penggunaan Tanah (m²) */}
                        <div className="rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-3">
                          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#334155]">
                            Penggunaan Tanah — Non Pertanian (Kolom 12–16)
                          </div>
                          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                            {TDD_NON_PERTANIAN_FIELDS.map((f) => (
                              <div key={f.key}>
                                <label className="mb-1 block text-[11px] font-semibold text-[#0F172A] leading-tight">
                                  {f.colNo}. {f.label}
                                </label>
                                <input
                                  type="text"
                                  value={genericFormValues[f.key] ?? '0'}
                                  onChange={(e) =>
                                    setGenericFormValues((prev) => ({
                                      ...prev,
                                      [f.key]: e.target.value,
                                    }))
                                  }
                                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-right font-mono text-xs focus:border-[#0077B6] focus:outline-none"
                                />
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5]/60 p-3">
                          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#047857]">
                            Penggunaan Tanah — Pertanian (Kolom 17–25)
                          </div>
                          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                            {TDD_PERTANIAN_FIELDS.map((f) => (
                              <div key={f.key}>
                                <label className="mb-1 block text-[11px] font-semibold text-[#0F172A] leading-tight">
                                  {f.colNo}. {f.label}
                                </label>
                                <input
                                  type="text"
                                  value={genericFormValues[f.key] ?? '0'}
                                  onChange={(e) =>
                                    setGenericFormValues((prev) => ({
                                      ...prev,
                                      [f.key]: e.target.value,
                                    }))
                                  }
                                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-right font-mono text-xs focus:border-[#0077B6] focus:outline-none"
                                />
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 4. Catatan */}
                        <div>
                          <label className="mb-1 block font-semibold text-[#0F172A]">
                            26. Keterangan (Ket)
                          </label>
                          <textarea
                            rows={2}
                            value={genericFormValues.keterangan ?? ''}
                            onChange={(e) =>
                              setGenericFormValues((prev) => ({
                                ...prev,
                                keterangan: e.target.value,
                              }))
                            }
                            placeholder="Contoh: Dusun Krajan RT 001 / RW 001, nomor sertifikat/persil bila ada"
                            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                          />
                        </div>
                      </div>
                    );
                  })()
                ) : activeBook === 'agenda-surat-masuk' ? (
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#FAFCFF] p-3.5 space-y-3">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#0077B6]">
                      Rincian Agenda Surat Masuk (Kolom 2–6)
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block font-semibold text-[#0F172A]">
                          2. Tanggal Penerimaan <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          type="date"
                          required
                          value={genericFormValues.tglTerima ?? ''}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({
                              ...prev,
                              tglTerima: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs focus:border-[#0077B6] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-semibold text-[#0F172A]">
                          4. Tanggal Surat
                        </label>
                        <input
                          type="date"
                          value={genericFormValues.tglSurat ?? ''}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({
                              ...prev,
                              tglSurat: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs focus:border-[#0077B6] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block font-semibold text-[#0F172A]">
                          3. Nomor Surat <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={genericFormValues.nomorSurat ?? ''}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({
                              ...prev,
                              nomorSurat: e.target.value,
                            }))
                          }
                          placeholder="Contoh: 005/088/KEC/2026"
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs focus:border-[#0077B6] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block font-semibold text-[#0F172A]">
                          5. Pengirim <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={genericFormValues.pengirim ?? ''}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({
                              ...prev,
                              pengirim: e.target.value,
                            }))
                          }
                          placeholder="Contoh: Kantor Kecamatan / Dinas PMD Kabupaten"
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block font-semibold text-[#0F172A]">
                          6. Isi Singkat <span className="text-[#DC2626]">*</span>
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={genericFormValues.isi ?? ''}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({
                              ...prev,
                              isi: e.target.value,
                            }))
                          }
                          placeholder="Ringkasan perihal / isi surat masuk"
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ) : activeBook === 'agenda-surat-keluar' ? (
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#FAFCFF] p-3.5 space-y-3">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#0077B6]">
                      Rincian Agenda Surat Keluar (Kolom 2–6)
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block font-semibold text-[#0F172A]">
                          2. Tanggal Pengiriman <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          type="date"
                          required
                          value={genericFormValues.tglKirim ?? ''}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({
                              ...prev,
                              tglKirim: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs focus:border-[#0077B6] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-semibold text-[#0F172A]">
                          4. Tanggal Surat
                        </label>
                        <input
                          type="date"
                          value={genericFormValues.tglSurat ?? ''}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({
                              ...prev,
                              tglSurat: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs focus:border-[#0077B6] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block font-semibold text-[#0F172A]">
                          3. Nomor Surat <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={genericFormValues.nomorSurat ?? ''}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({
                              ...prev,
                              nomorSurat: e.target.value,
                            }))
                          }
                          placeholder="Contoh: 470/028/DS/2026"
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 font-mono text-xs focus:border-[#0077B6] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block font-semibold text-[#0F172A]">
                          5. Ditujukan Kepada <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={genericFormValues.ditujukan ?? ''}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({
                              ...prev,
                              ditujukan: e.target.value,
                            }))
                          }
                          placeholder="Contoh: Dinas PMD Kabupaten / Kantor Kecamatan"
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block font-semibold text-[#0F172A]">
                          6. Isi Singkat <span className="text-[#DC2626]">*</span>
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={genericFormValues.isi ?? ''}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({
                              ...prev,
                              isi: e.target.value,
                            }))
                          }
                          placeholder="Ringkasan perihal / isi surat keluar"
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  genericSchema.columns
                    .filter(
                      (col) =>
                        !(
                          activeBook === 'inventaris-kekayaan' &&
                          (col.key === 'asal' || col.key === 'kondisi')
                        )
                    )
                    .map((col) => (
                      <div key={col.key}>
                        <label className="block font-semibold text-[#0F172A] mb-1">
                          {col.label}
                        </label>
                        <input
                          type="text"
                          value={genericFormValues[col.key] ?? ''}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({ ...prev, [col.key]: e.target.value }))
                          }
                          placeholder={
                            activeBook === 'inventaris-kekayaan' && col.key === 'kode'
                              ? 'Contoh: 02.06.03.02.01'
                              : undefined
                          }
                          className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                        />
                      </div>
                    ))
                )}

                {activeBook === 'tanah-kas-desa' && (
                  <div className="space-y-3 rounded-lg border border-[#E2E8F0] bg-[#FAFCFF] p-3">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#0077B6]">
                      Detail Rekap 24 Kolom (Sinkronisasi Arsip)
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block font-semibold text-[#0F172A] mb-1">
                          Perolehan TKD
                        </label>
                        <select
                          value={genericFormValues.perolehanTkd ?? 'Asli Milik Desa'}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({
                              ...prev,
                              perolehanTkd: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                        >
                          {TKD_PEROLEHAN_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-[#0F172A] mb-1">
                          Tanggal Perolehan
                        </label>
                        <input
                          type="text"
                          value={
                            genericFormValues.tanggalPerolehan === 'Belum diisi'
                              ? ''
                              : (genericFormValues.tanggalPerolehan ?? '')
                          }
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({
                              ...prev,
                              tanggalPerolehan: e.target.value || 'Belum diisi',
                            }))
                          }
                          placeholder="Contoh: 2021-12-20"
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-[#0F172A] mb-1">Jenis TKD</label>
                        <select
                          value={genericFormValues.jenisTkd ?? 'Sawah'}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({ ...prev, jenisTkd: e.target.value }))
                          }
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                        >
                          {TKD_JENIS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-[#0F172A] mb-1">
                          Patok Tanda Batas
                        </label>
                        <select
                          value={genericFormValues.patokBatas ?? 'Belum dicek'}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({
                              ...prev,
                              patokBatas: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                        >
                          {TKD_ADA_TIDAK_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-[#0F172A] mb-1">
                          Papan Nama
                        </label>
                        <select
                          value={genericFormValues.papanNama ?? 'Belum dicek'}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({
                              ...prev,
                              papanNama: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                        >
                          {TKD_ADA_TIDAK_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-[#0F172A] mb-1">Mutasi</label>
                        <input
                          type="text"
                          value={genericFormValues.mutasi ?? '-'}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({ ...prev, mutasi: e.target.value }))
                          }
                          placeholder="-"
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-semibold text-[#0F172A] mb-1">
                          Keterangan
                        </label>
                        <textarea
                          rows={2}
                          value={genericFormValues.keterangan ?? ''}
                          onChange={(e) =>
                            setGenericFormValues((prev) => ({
                              ...prev,
                              keterangan: e.target.value,
                            }))
                          }
                          placeholder="Catatan arsip / pelepasan / tukar guling"
                          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeBook === 'inventaris-kekayaan' && (() => {
                  const { sumber, detail } = parseInvAsal(genericFormValues.asal);
                  return (
                    <div className="space-y-3 rounded-lg border border-[#E2E8F0] bg-[#FAFCFF] p-3">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#0077B6]">
                        Asal Perolehan, Keadaan &amp; Catatan
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block font-semibold text-[#0F172A] mb-1">
                            Asal Perolehan
                          </label>
                          <select
                            value={sumber}
                            onChange={(e) => {
                              const nextSumber = e.target.value;
                              setGenericFormValues((prev) => ({
                                ...prev,
                                asal: composeInvAsal(nextSumber, detail),
                              }));
                            }}
                            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                          >
                            <option value="">Belum dilengkapi</option>
                            {INV_ASAL_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                            <option value="Lainnya">Lainnya (tulis manual)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-semibold text-[#0F172A] mb-1">
                            {sumber === 'Lainnya' ? 'Keterangan Sumber' : 'Tahun Perolehan (opsional)'}
                          </label>
                          <input
                            type="text"
                            value={detail}
                            disabled={!sumber}
                            onChange={(e) =>
                              setGenericFormValues((prev) => ({
                                ...prev,
                                asal: composeInvAsal(sumber, e.target.value),
                              }))
                            }
                            placeholder={
                              sumber === 'Lainnya'
                                ? 'Contoh: Hibah CSR Perusahaan'
                                : 'Contoh: 2025'
                            }
                            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none disabled:bg-[#F1F5F9] disabled:text-[#94A3B8]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block font-semibold text-[#0F172A] mb-1">
                            Keadaan Akhir Tahun
                          </label>
                          <select
                            value={genericFormValues.kondisi ?? 'Baik'}
                            onChange={(e) =>
                              setGenericFormValues((prev) => ({ ...prev, kondisi: e.target.value }))
                            }
                            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                          >
                            {INV_KONDISI_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block font-semibold text-[#0F172A] mb-1">
                            Keterangan / Catatan Penghapusan
                          </label>
                          <textarea
                            rows={2}
                            value={genericFormValues.keterangan ?? ''}
                            onChange={(e) =>
                              setGenericFormValues((prev) => ({
                                ...prev,
                                keterangan: e.target.value,
                              }))
                            }
                            placeholder="Catatan lokasi, nilai perolehan, atau berita acara penghapusan"
                            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">Status</label>
                  <select
                    value={genericFormStatus}
                    onChange={(e) =>
                      setGenericFormStatus(
                        e.target.value as
                          | 'Aktif'
                          | 'Tidak Aktif'
                          | 'Nonaktif / Mutasi'
                          | 'Nonaktif / Dihapuskan'
                      )
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs focus:border-[#0077B6] focus:outline-none"
                  >
                    <option value="Aktif">Aktif</option>
                    {activeBook === 'tanah-kas-desa' ? (
                      <option value="Nonaktif / Mutasi">Nonaktif / Mutasi</option>
                    ) : activeBook === 'inventaris-kekayaan' ? (
                      <option value="Nonaktif / Dihapuskan">Nonaktif / Dihapuskan</option>
                    ) : (
                      <option value="Tidak Aktif">Tidak Aktif</option>
                    )}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-4">
                <button
                  type="button"
                  onClick={() => setGenericModalOpen(false)}
                  className="min-h-[38px] rounded-lg border border-[#CBD5E1] px-4 font-semibold text-[#475569] hover:bg-[#F8FAFC]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[38px] rounded-lg bg-[#0077B6] px-5 font-semibold text-white hover:bg-[#006399]"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
