import {
  BarChart3,
  Building2,
  ClipboardList,
  Clock,
  Database,
  FileText,
  Globe,
  HeartPulse,
  Home,
  Landmark,
  Mail,
  MessageSquareWarning,
  Network,
  Package,
  Settings,
  ShoppingBag,
  UserCheck,
  Users,
  Wallet,
  Wrench,
  BookUser,
  type LucideIcon,
} from 'lucide-react';

export interface AdminSubMenu {
  id: string;
  label: string;
  path: string;
}

export interface AdminMenuGroup {
  id: string;
  label: string;
  icon: LucideIcon;
  path?: string;
  children?: AdminSubMenu[];
}

/**
 * Struktur lengkap menu sidebar Administrator OpenSID 2607.0.1 (sesuai demosid.opendesa.id).
 */
export const ADMIN_SIDEBAR_MENU: AdminMenuGroup[] = [
  {
    id: 'beranda',
    label: 'Beranda',
    icon: Home,
    path: '/siteman',
  },
  {
    id: 'info-desa',
    label: 'Info Desa',
    icon: Building2,
    children: [
      { id: 'identitas-desa', label: 'Identitas Desa', path: '/siteman/identitas-desa' },
      { id: 'wilayah-administratif', label: 'Wilayah Administratif', path: '/siteman/identitas-desa?tab=wilayah-administratif' },
      { id: 'pemerintah-desa', label: 'Pemerintah Desa', path: '/siteman/identitas-desa?tab=pemerintah-desa' },
      { id: 'status-desa', label: 'Status Desa', path: '/siteman/identitas-desa?tab=status-desa' },
      { id: 'lembaga-desa', label: 'Lembaga Desa', path: '/siteman/identitas-desa?tab=lembaga-desa' },
      { id: 'pendaftaran-kerjasama', label: 'Pendaftaran Kerjasama', path: '/siteman/identitas-desa?tab=pendaftaran-kerjasama' },
    ],
  },
  {
    id: 'kependudukan',
    label: 'Kependudukan',
    icon: Users,
    children: [
      { id: 'penduduk', label: 'Penduduk', path: '/siteman/modul/kependudukan/penduduk' },
      { id: 'keluarga', label: 'Keluarga', path: '/siteman/modul/kependudukan/keluarga' },
      { id: 'rumah-tangga', label: 'Rumah Tangga', path: '/siteman/modul/kependudukan/rumah-tangga' },
      { id: 'kelompok', label: 'Kelompok', path: '/siteman/modul/kependudukan/kelompok' },
      { id: 'data-suplemen', label: 'Data Suplemen', path: '/siteman/modul/kependudukan/data-suplemen' },
      { id: 'calon-pemilih', label: 'Calon Pemilih', path: '/siteman/modul/kependudukan/calon-pemilih' },
    ],
  },
  {
    id: 'sekretariat',
    label: 'Sekretariat',
    icon: ClipboardList,
    children: [
      { id: 'informasi-publik', label: 'Informasi Publik', path: '/siteman/modul/sekretariat/informasi-publik' },
      { id: 'inventaris', label: 'Inventaris', path: '/siteman/modul/sekretariat/inventaris' },
      { id: 'klasifikasi-surat', label: 'Klasifikasi Surat', path: '/siteman/modul/sekretariat/klasifikasi-surat' },
      { id: 'produk-hukum', label: 'Produk Hukum', path: '/siteman/modul/sekretariat/produk-hukum' },
      { id: 'surat-masuk', label: 'Surat Masuk', path: '/siteman/modul/sekretariat/surat-masuk' },
      { id: 'surat-keluar', label: 'Surat Keluar', path: '/siteman/modul/sekretariat/surat-keluar' },
    ],
  },
  {
    id: 'statistik',
    label: 'Statistik',
    icon: BarChart3,
    children: [
      { id: 'statistik-kependudukan', label: 'Statistik Kependudukan', path: '/siteman/modul/statistik/statistik-kependudukan' },
      { id: 'laporan-bulanan', label: 'Laporan Bulanan', path: '/siteman/modul/statistik/laporan-bulanan' },
      { id: 'laporan-kelompok-rentan', label: 'Laporan Kelompok Rentan', path: '/siteman/modul/statistik/laporan-kelompok-rentan' },
    ],
  },
  {
    id: 'kehadiran',
    label: 'Kehadiran',
    icon: Clock,
    children: [
      { id: 'jadwal-libur', label: 'Jadwal & Libur', path: '/siteman/modul/kehadiran/jadwal-libur' },
      { id: 'izin-persetujuan', label: 'Izin & Persetujuan', path: '/siteman/modul/kehadiran/izin-persetujuan' },
      { id: 'rekapitulasi', label: 'Rekapitulasi & Pengaduan', path: '/siteman/modul/kehadiran/rekapitulasi' },
    ],
  },
  {
    id: 'layanan-surat',
    label: 'Layanan Surat',
    icon: FileText,
    children: [
      { id: 'cetak-permohonan', label: 'Cetak & Permohonan', path: '/siteman/modul/layanan-surat/cetak-permohonan' },
      { id: 'arsip-layanan', label: 'Arsip Layanan', path: '/siteman/modul/layanan-surat/arsip-layanan' },
      { id: 'pengaturan-surat', label: 'Pengaturan & Panduan', path: '/siteman/modul/layanan-surat/pengaturan-surat' },
    ],
  },
  {
    id: 'keuangan',
    label: 'Keuangan',
    icon: Wallet,
    children: [
      { id: 'laporan-manual', label: 'Laporan Manual', path: '/siteman/modul/keuangan/laporan-manual' },
      { id: 'laporan-apbdes', label: 'Laporan APBDes', path: '/siteman/modul/keuangan/laporan-apbdes' },
    ],
  },
  {
    id: 'analisis',
    label: 'Analisis',
    icon: BarChart3,
    children: [
      { id: 'master-analisis', label: 'Master Analisis', path: '/siteman/modul/analisis/master-analisis' },
      { id: 'pengaturan-analisis', label: 'Pengaturan', path: '/siteman/modul/analisis/pengaturan-analisis' },
      { id: 'input-data-analisis', label: 'Input Data', path: '/siteman/modul/analisis/input-data-analisis' },
      { id: 'laporan-analisis', label: 'Laporan', path: '/siteman/modul/analisis/laporan-analisis' },
    ],
  },
  {
    id: 'bantuan',
    label: 'Bantuan',
    icon: Package,
    path: '/siteman/modul/bantuan/program-bantuan',
  },
  {
    id: 'kesehatan',
    label: 'Kesehatan',
    icon: HeartPulse,
    children: [
      { id: 'posyandu', label: 'Posyandu', path: '/siteman/modul/kesehatan/posyandu' },
      { id: 'vaksin', label: 'Vaksin', path: '/siteman/modul/kesehatan/vaksin' },
      { id: 'pemantauan-kesehatan', label: 'Pemantauan Kesehatan', path: '/siteman/modul/kesehatan/pemantauan-kesehatan' },
    ],
  },
  {
    id: 'pertanahan',
    label: 'Pertanahan',
    icon: Landmark,
    children: [
      { id: 'daftar-persil', label: 'Daftar Persil', path: '/siteman/modul/pertanahan/daftar-persil' },
      { id: 'c-desa', label: 'C-Desa', path: '/siteman/modul/pertanahan/c-desa' },
    ],
  },
  {
    id: 'pembangunan',
    label: 'Pembangunan',
    icon: Wrench,
    path: '/siteman/modul/pembangunan/daftar-pembangunan',
  },
  {
    id: 'lapak',
    label: 'Lapak',
    icon: ShoppingBag,
    path: '/siteman/modul/lapak/pelapak',
  },
  {
    id: 'opendk',
    label: 'OpenDK',
    icon: Network,
    children: [
      { id: 'pesan-opendk', label: 'Pesan', path: '/siteman/modul/opendk/pesan-opendk' },
      { id: 'sinkronisasi', label: 'Sinkronisasi', path: '/siteman/modul/opendk/sinkronisasi' },
    ],
  },
  {
    id: 'pengaduan',
    label: 'Pengaduan',
    icon: MessageSquareWarning,
    path: '/siteman/modul/pengaduan/daftar-pengaduan',
  },
  {
    id: 'hubung-warga',
    label: 'Hubung Warga',
    icon: Mail,
    path: '/siteman/modul/hubung-warga/daftar-kontak',
  },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    icon: Settings,
    children: [
      { id: 'modul', label: 'Modul', path: '/siteman/modul/pengaturan/modul' },
      { id: 'pengguna', label: 'Pengguna', path: '/siteman/modul/pengaturan/pengguna' },
      { id: 'info-sistem', label: 'Info Sistem', path: '/siteman/modul/pengaturan/info-sistem' },
      { id: 'qr-code', label: 'QR Code', path: '/siteman/modul/pengaturan/qr-code' },
    ],
  },
  {
    id: 'admin-web',
    label: 'Admin Web',
    icon: Globe,
    children: [
      { id: 'konten', label: 'Konten', path: '/siteman/modul/admin-web/konten' },
      { id: 'tampilan', label: 'Tampilan', path: '/siteman/modul/admin-web/tampilan' },
      { id: 'navigasi', label: 'Navigasi & Widget', path: '/siteman/modul/admin-web/navigasi' },
    ],
  },
  {
    id: 'layanan-mandiri',
    label: 'Layanan Mandiri',
    icon: UserCheck,
    children: [
      { id: 'kotak-pesan', label: 'Kotak Pesan', path: '/siteman/modul/layanan-mandiri/kotak-pesan' },
      { id: 'pendaftar', label: 'Pendaftar Layanan Mandiri', path: '/siteman/modul/layanan-mandiri/pendaftar' },
    ],
  },
  {
    id: 'satu-data',
    label: 'Satu Data',
    icon: Database,
    children: [
      { id: 'katalog-data', label: 'Katalog Data', path: '/siteman/modul/satu-data/katalog-data' },
      { id: 'token-api', label: 'Token & Akses API', path: '/siteman/modul/satu-data/token-api' },
      { id: 'pengaturan-satu-data', label: 'Pengaturan Satu Data', path: '/siteman/modul/satu-data/pengaturan-satu-data' },
    ],
  },
  {
    id: 'buku-tamu',
    label: 'Buku Tamu',
    icon: BookUser,
    path: '/siteman/modul/buku-tamu/data-tamu',
  },
];
