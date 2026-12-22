import imgJalanRabat from '../assets/images/desa_jalan_rabat_1797654589315.jpg';
import imgKantorBalai from '../assets/images/desa_kantor_balai_1797654589789.jpg';
import imgMusrenbang from '../assets/images/desa_musrenbang_1797654588699.jpg';
import imgPanenRaya from '../assets/images/desa_panen_raya_1797654588718.jpg';
import imgPosyandu from '../assets/images/desa_posyandu_1797654587686.jpg';
import imgUmkmKerajinan from '../assets/images/desa_umkm_kerajinan_1797654588698.jpg';

export interface VillageIdentity {
  namaDesa: string;
  kodeDesa: string;
  kodeBpsDesa: string;
  subjudul: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  alamatKantor: string;
  telepon: string;
  email: string;
  jamLayanan: string;
  kodePos: string;
  namaKepalaDesa: string;
  nipKepalaDesa: string;
  luasWilayah: string;
  topografi: string;
  visi: string;
  misi: string;
  sejarah: string;
  koordinat: [number, number];
  batasWilayah: [number, number][];
  // Extended OpenSID Identitas Desa fields (demosid.opendesa.id/identitas_desa)
  logoUrl?: string;
  dimensiLogo?: string;
  kantorUrl?: string;
  nomorPonsel?: string;
  website?: string;
  kodeKecamatan?: string;
  namaCamat?: string;
  nipCamat?: string;
  kodeKabupaten?: string;
  kodeProvinsi?: string;
  kontakNama?: string;
  kontakHp?: string;
  kontakJabatan?: string;
  // Profil Desa: Ekologi
  jenisTanah?: string;
  sumberDayaAlam?: string;
  floraFauna?: string;
  rawanBencana?: string;
  kearifanLokal?: string;
  // Profil Desa: Internet
  jenisJaringan?: string;
  providerInternet?: string;
  cakupanWilayahInternet?: string;
  kecepatanInternet?: string;
  aksesPublikInternet?: string;
  // Profil Desa: Adat
  statusDesaAdat?: string;
  lembagaAdat?: string;
  strukturAdat?: string;
  wilayahAdat?: string;
  peraturanAdat?: string;
  regulasiDesaAdat?: string;
  dokumenRegulasiAdatNama?: string;
  dokumenRegulasiAdatUrl?: string;
}

export interface ArticleCategory {
  id: string;
  slug: string;
  name: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string; // YYYY-MM-DD
  author: string;
  excerpt: string;
  content: string[];
  imageUrl?: string;
  views: number;
}

export interface PopulationStats {
  total: number;
  lakiLaki: number;
  perempuan: number;
  kepalaKeluarga: number;
  kelompokUsia: {
    label: string;
    jumlah: number;
  }[];
  dusun: {
    nama: string;
    jumlah: number;
  }[];
}

export interface Official {
  id: string;
  nama: string;
  jabatan: string;
  niap: string;
  status: 'Hadir' | 'Dinas Luar' | 'Libur';
}

export interface GalleryItem {
  id: string;
  judul: string;
  tanggal: string;
  imageUrl: string;
}

export interface ProgramSynergy {
  id: string;
  nama: string;
  singkatan: string;
  url: string;
}

export interface CommentItem {
  id: string;
  articleSlug: string;
  articleTitle: string;
  author: string;
  date: string;
  text: string;
}

export interface LetterRequest {
  id: string;
  nomorTiket: string;
  nik: string;
  namaPemohon: string;
  jenisSurat: string;
  keperluan: string;
  tanggalAjuan: string;
  status: 'Menunggu Verifikasi' | 'Diproses' | 'Siap Diambil';
}

export interface SocialLinks {
  facebook: string;
  instagram: string;
  youtube: string;
  twitter: string;
  whatsapp: string;
}

export interface PortalState {
  mode: 'fresh' | 'dummy';
  identity: VillageIdentity;
  categories: ArticleCategory[];
  articles: Article[];
  population: PopulationStats;
  officials: Official[];
  gallery: GalleryItem[];
  synergies: ProgramSynergy[];
  comments: CommentItem[];
  letterRequests: LetterRequest[];
  socialLinks: SocialLinks;
}

export const DEFAULT_ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'sid304',
};

export const DEFAULT_CITIZEN_ACCOUNT = {
  nik: '3507121504850001',
  pin: '123456',
  nama: 'Budi Santoso',
  alamat: 'RT 002 / RW 001, Dusun Krajan',
  tempatTglLahir: '15 April 1985',
  pekerjaan: 'Wiraswasta',
};

/**
 * Kondisi awal fresh install OpenSID (sebelum diisi konten desa).
 * Tampil secara default pada kunjungan pertama ke /.
 */
export const initialEmptyState: PortalState = {
  mode: 'fresh',
  identity: {
    namaDesa: 'Website Resmi Desa',
    kodeDesa: '-',
    kodeBpsDesa: '-',
    subjudul: 'Portal Informasi & Layanan Pemerintahan Desa',
    kecamatan: '-',
    kabupaten: '-',
    provinsi: '-',
    alamatKantor: 'Alamat kantor desa belum diatur',
    telepon: '-',
    email: '-',
    jamLayanan: 'Senin - Jumat, 08:00 - 15:00 WIB',
    kodePos: '-',
    namaKepalaDesa: '-',
    nipKepalaDesa: '-',
    luasWilayah: '-',
    topografi: '-',
    visi: '',
    misi: '',
    sejarah: '',
    koordinat: [-7.79558, 110.36949],
    batasWilayah: [
      [-7.7915, 110.3645],
      [-7.7912, 110.3735],
      [-7.7988, 110.3742],
      [-7.7996, 110.3652],
    ],
    logoUrl: '',
    dimensiLogo: '',
    kantorUrl: '',
    nomorPonsel: '',
    website: '',
    kodeKecamatan: '-',
    namaCamat: '-',
    nipCamat: '',
    kodeKabupaten: '-',
    kodeProvinsi: '-',
    kontakNama: '',
    kontakHp: '',
    kontakJabatan: '',
    jenisTanah: '',
    sumberDayaAlam: '',
    floraFauna: '',
    rawanBencana: '',
    kearifanLokal: '',
    jenisJaringan: '',
    providerInternet: '',
    cakupanWilayahInternet: '',
    kecepatanInternet: '',
    aksesPublikInternet: '',
    statusDesaAdat: 'Adat',
    lembagaAdat: '',
    strukturAdat: '',
    wilayahAdat: '',
    peraturanAdat: '',
    regulasiDesaAdat: '',
    dokumenRegulasiAdatNama: '',
    dokumenRegulasiAdatUrl: '',
  },
  categories: [
    { id: 'cat-berita', slug: 'berita-desa', name: 'Berita Desa' },
  ],
  articles: [],
  population: {
    total: 0,
    lakiLaki: 0,
    perempuan: 0,
    kepalaKeluarga: 0,
    kelompokUsia: [],
    dusun: [],
  },
  officials: [],
  gallery: [],
  synergies: [],
  comments: [],
  letterRequests: [],
  socialLinks: {
    facebook: '',
    instagram: '',
    youtube: '',
    twitter: '',
    whatsapp: '',
  },
};

/**
 * Contoh data dummy realistis untuk pengujian tampilan terisi.
 * Hanya aktif saat pengguna menekan tombol "Muat Contoh Data Dummy".
 */
export const sampleDummyData: PortalState = {
  mode: 'dummy',
  identity: {
    namaDesa: 'Desa Karangsari',
    kodeDesa: '3308012004',
    kodeBpsDesa: '3308010004',
    subjudul: 'Kec. Sukaresmi, Kab. Magelang, Jawa Tengah',
    kecamatan: 'Sukaresmi',
    kabupaten: 'Magelang',
    provinsi: 'Jawa Tengah',
    alamatKantor: 'Jl. Balai Desa No. 01, Dusun Krajan, Karangsari',
    telepon: '(0293) 555-0148',
    email: 'pemdes@karangsari.desa.id',
    jamLayanan: 'Senin - Jumat, 08:00 - 15:00 WIB',
    kodePos: '56151',
    namaKepalaDesa: 'H. Sutrisno, S.Sos.',
    nipKepalaDesa: '19750412 201901 1 001',
    luasWilayah: '418,50 Ha',
    topografi: 'Dataran tinggi dan persawahan terasering',
    visi: 'Terwujudnya Desa Karangsari yang maju, mandiri, transparan, dan sejahtera berbasis pertanian serta ekonomi kreatif masyarakat.',
    misi: '1. Meningkatkan kualitas pelayanan publik desa secara cepat dan transparan.\n2. Memperkuat infrastruktur pertanian dan akses jalan antardusun.\n3. Mengembangkan potensi UMKM anyaman bambu, kopi rakyat, dan BUMDes.',
    sejarah: 'Desa Karangsari berdiri sejak penggabungan beberapa wilayah dusun agraris di kaki perbukitan bagian barat pada tahun 1954 dan terus berkembang sebagai sentra pangan dan kerajinan bambu di Kecamatan Sukaresmi.',
    koordinat: [-7.5162, 110.2288],
    batasWilayah: [
      [-7.5112, 110.2225],
      [-7.5108, 110.2348],
      [-7.5198, 110.2362],
      [-7.5215, 110.2254],
      [-7.5172, 110.2212],
    ],
    logoUrl: '',
    dimensiLogo: '',
    kantorUrl: imgKantorBalai,
    nomorPonsel: '082123456789',
    website: 'https://karangsari.desa.id',
    kodeKecamatan: '330801',
    namaCamat: 'Drs. Bambang Hermawan',
    nipCamat: '19720814 199803 1 004',
    kodeKabupaten: '3308',
    kodeProvinsi: '33',
    kontakNama: 'Rahmawati, S.AP.',
    kontakHp: '082123456789',
    kontakJabatan: 'Sekretaris Desa',
    jenisTanah: 'Tanah Vulkanik / Lempung Subur',
    sumberDayaAlam: 'Lahan pertanian padi, bambu, mata air pegunungan, dan kopi rakyat',
    floraFauna: 'Bambu petung, kopi robusta, durian lokal, burung kutilang, dan ayam kampung',
    rawanBencana: 'Longsor ringan pada tebing utara saat curah hujan tinggi',
    kearifanLokal: 'Gotong royong bersih dusun (Gugur Gunung) dan sedekah bumi tahunan',
    jenisJaringan: 'Fiber Optik & 4G LTE',
    providerInternet: 'IndiHome, Telkomsel, XL Axiata',
    cakupanWilayahInternet: 'Seluruh dusun (4 dari 4 dusun terjangkau)',
    kecepatanInternet: 'Hingga 50 Mbps di kantor desa',
    aksesPublikInternet: 'Wi-Fi gratis area Balai Desa & Taman Baca Masyarakat',
    statusDesaAdat: 'Adat',
    lembagaAdat: 'Lembaga Adat Desa Karangsari',
    strukturAdat: 'Pemangku Adat, Tetua Dusun, Juru Kunci, dan Pengurus Kesenian Tradisional',
    wilayahAdat: 'Meliputi 4 dusun adat (Krajan, Sawah Kidul, Sawah Wetan, Lereng Barat)',
    peraturanAdat: 'Tata tertib gotong royong, pelestarian mata air, dan aturan kenduri dusun',
    regulasiDesaAdat: 'Perda Kabupaten Magelang tentang Penetapan dan Pelestarian Desa Adat',
    dokumenRegulasiAdatNama: '',
    dokumenRegulasiAdatUrl: '',
  },
  categories: [
    { id: 'cat-berita', slug: 'berita-desa', name: 'Berita Desa' },
    { id: 'cat-pengumuman', slug: 'pengumuman', name: 'Pengumuman' },
    { id: 'cat-pembangunan', slug: 'pembangunan', name: 'Pembangunan' },
    { id: 'cat-potensi', slug: 'potensi-desa', name: 'Potensi Desa' },
  ],
  articles: [
    {
      id: 'art-1',
      slug: 'musrenbangdes-penyusunan-rkpdes-2027',
      title: 'Musrenbangdes Penyusunan RKPDes Tahun Anggaran 2027 Berjalan Lancar',
      category: 'Berita Desa',
      date: '2026-12-16',
      author: 'Sekretaris Desa',
      excerpt:
        'Pemerintah Desa Karangsari bersama BPD, tokoh masyarakat, dan perwakilan dusun menetapkan prioritas pembangunan fisik serta pemberdayaan ekonomi tahun 2027.',
      content: [
        'Bertempat di pendopo Balai Desa Karangsari, Musyawarah Perencanaan Pembangunan Desa (Musrenbangdes) untuk penyusunan Rencana Kerja Pemerintah Desa (RKPDes) Tahun Anggaran 2027 resmi dilaksanakan pada Rabu pagi dengan dihadiri unsur BPD, ketua RT/RW, kader PKK, Karang Taruna, dan perwakilan kelompok tani.',
        'Fokus utama usulan masyarakat tahun ini meliputi peningkatan saluran irigasi tersier di kawasan persawahan Dusun Wetan, lanjutan pengerasan jalan penghubung antardusun, penguatan modal usaha kelompok UMKM berbasis bambu dan kopi rakyat, serta perluasan layanan Posyandu balita dan lansia.',
        'Kepala Desa menyampaikan bahwa seluruh daftar usulan akan diselaraskan dengan pagu indikatif Dana Desa dan Alokasi Dana Desa (ADD) sebelum disahkan melalui Peraturan Desa. Notulen lengkap dan rancangan prioritas tersedia di papan pengumuman kantor desa untuk ditinjau warga.',
      ],
      imageUrl: imgMusrenbang,
      views: 342,
    },
    {
      id: 'art-2',
      slug: 'pembangunan-jalan-rabat-beton-sawah-kidul',
      title: 'Pembangunan Jalan Rabat Beton Dusun Sawah Kidul Rampung Tepat Waktu',
      category: 'Pembangunan',
      date: '2026-12-11',
      author: 'Tim Pelaksana Kegiatan',
      excerpt:
        'Akses usaha tani sepanjang 620 meter kini dapat dilalui kendaraan angkut hasil panen dengan aman beserta saluran drainase di sisi kiri jalan.',
      content: [
        'Pekerjaan fisik peningkatan jalan rabat beton yang menghubungkan permukiman Dusun Sawah Kidul menuju area persawahan produktif telah selesai dikerjakan melalui program Padat Karya Tunai Desa (PKTD) sepanjang 620 meter dengan lebar 3 meter.',
        'Selain pengecoran mutu K-250, tim pelaksana juga membangun pasangan batu saluran drainase untuk mengalirkan limpasan air hujan agar badan jalan tidak cepat tergerus saat musim penghujan.',
        'Warga menyambut baik selesainya akses tersebut karena memangkas biaya angkut gabah dan sayur dari lahan pertanian menuju titik pengumpulan desa.',
      ],
      imageUrl: imgJalanRabat,
      views: 289,
    },
    {
      id: 'art-3',
      slug: 'jadwal-posyandu-balita-dan-lansia-desember',
      title: 'Pengumuman Jadwal Pelayanan Posyandu Balita dan Lansia Bulan Desember',
      category: 'Pengumuman',
      date: '2026-12-08',
      author: 'Kasi Kesejahteraan',
      excerpt:
        'Seluruh kader kesehatan desa mengundang orang tua balita serta warga lanjut usia hadir membawa buku KIA pada jadwal pelayanan tiap dusun.',
      content: [
        'Pemerintah Desa Karangsari bekerja sama dengan bidan desa dan Puskesmas Kecamatan menginformasikan jadwal pelayanan rutin Posyandu Balita, Ibu Hamil, dan Lansia untuk bulan Desember 2026.',
        'Pelayanan meliputi penimbangan berat badan, pengukuran tinggi dan lingkar kepala balita, pemberian makanan tambahan (PMT) bergizi berbahan pangan lokal, serta pemeriksaan tekanan darah dan gula darah bagi lansia.',
        'Dusun Krajan dilaksanakan tanggal 14 Desember, Dusun Wetan tanggal 16 Desember, Dusun Sawah Kidul tanggal 18 Desember, dan Dusun Kulon tanggal 20 Desember mulai pukul 08.00 hingga 11.30 WIB.',
      ],
      imageUrl: imgPosyandu,
      views: 415,
    },
    {
      id: 'art-4',
      slug: 'geliat-umkm-anyaman-bambu-dan-kopi-desa',
      title: 'Geliat UMKM Anyaman Bambu dan Kopi Olahan Warga Menembus Pasar Regional',
      category: 'Potensi Desa',
      date: '2026-12-04',
      author: 'Admin Desa',
      excerpt:
        'Melalui pendampingan pengemasan dan pemasaran digital BUMDes, produk kerajinan bambu serta kopi robusta lokal mulai rutin dipasok ke luar daerah.',
      content: [
        'Kelompok perajin anyaman bambu dan pengolah kopi rakyat di Desa Karangsari mencatatkan peningkatan pesanan menjelang akhir tahun berkat pembaruan standar pengemasan dan kerja sama distribusi bersama BUMDes.',
        'Produk yang paling banyak diminati antara lain keranjang serbaguna ramah lingkungan, kemasan kopi sangrai 200–250 gram, serta dompet kain batik tulis karya ibu-ibu PKK.',
        'Pemerintah desa membuka ruang galeri pameran produk lokal di sisi pendopo balai desa setiap hari kerja agar tamu dan wisatawan dapat membeli langsung dari perajin.',
      ],
      imageUrl: imgUmkmKerajinan,
      views: 508,
    },
    {
      id: 'art-5',
      slug: 'panen-raya-padi-musim-tanam-ketiga',
      title: 'Panen Raya Padi Musim Tanam Ketiga Mencapai Rata-Rata 6,4 Ton per Hektare',
      category: 'Potensi Desa',
      date: '2026-11-29',
      author: 'Admin Desa',
      excerpt:
        'Stabilitas debit saluran irigasi dan penggunaan benih unggul mendorong hasil panen kelompok tani meningkat dibandingkan musim yang sama tahun lalu.',
      content: [
        'Kelompok Tani Maju Makmur di hamparan persawahan terasering Desa Karangsari memulai panen raya padi varietas unggulan pada akhir November dengan hasil ubinan rata-rata 6,4 ton gabah kering panen per hektare.',
        'Pendamping penyuluh pertanian mencatat keberhasilan ini ditopang oleh pola tanam serentak untuk menekan serangan hama serta pemeliharaan berkala saluran air desa.',
        'Sebagian hasil panen langsung diserap lumbung pangan desa guna menjaga ketersediaan beras bagi warga dengan harga stabil sepanjang awal tahun mendatang.',
      ],
      imageUrl: imgPanenRaya,
      views: 264,
    },
    {
      id: 'art-6',
      slug: 'peningkatan-pelayanan-surat-online-balai-desa',
      title: 'Pelayanan Surat Keterangan Warga Kini Dapat Diajukan Melalui Layanan Mandiri',
      category: 'Pengumuman',
      date: '2026-11-21',
      author: 'Kasi Pelayanan',
      excerpt:
        'Warga cukup masuk ke menu Layanan Mandiri menggunakan NIK dan PIN terdaftar untuk mengajukan permohonan surat sebelum pengambilan di Balai Desa.',
      content: [
        'Dalam rangka mempercepat layanan administrasi kependudukan, Pemerintah Desa Karangsari mengaktifkan formulir pengajuan surat mandiri melalui website resmi desa.',
        'Jenis surat yang dapat diajukan meliputi Surat Keterangan Domisili, Surat Keterangan Usaha, Surat Pengantar SKCK, dan Surat Keterangan Tidak Mampu. Setelah diverifikasi operator, warga menerima nomor tiket pengambilan.',
        'Bagi warga yang belum memiliki PIN layanan mandiri, silakan datang ke loket pelayanan Balai Desa pada jam kerja dengan membawa KTP elektronik dan Kartu Keluarga.',
      ],
      imageUrl: imgKantorBalai,
      views: 378,
    },
  ],
  population: {
    total: 3428,
    lakiLaki: 1736,
    perempuan: 1692,
    kepalaKeluarga: 1084,
    kelompokUsia: [
      { label: '0 - 14 th', jumlah: 742 },
      { label: '15 - 24 th', jumlah: 528 },
      { label: '25 - 44 th', jumlah: 1094 },
      { label: '45 - 64 th', jumlah: 786 },
      { label: '65+ th', jumlah: 278 },
    ],
    dusun: [
      { nama: 'Dusun Krajan', jumlah: 1040 },
      { nama: 'Dusun Wetan', jumlah: 865 },
      { nama: 'Dusun Sawah Kidul', jumlah: 792 },
      { nama: 'Dusun Kulon', jumlah: 731 },
    ],
  },
  officials: [
    { id: 'off-1', nama: 'H. Sutrisno, S.Sos.', jabatan: 'Kepala Desa', niap: '19750412 201901 1 001', status: 'Hadir' },
    { id: 'off-2', nama: 'Rahmawati, S.AP.', jabatan: 'Sekretaris Desa', niap: '19860821 201406 2 002', status: 'Hadir' },
    { id: 'off-3', nama: 'Darmawan Putra', jabatan: 'Kaur Keuangan', niap: '19900215 201803 1 003', status: 'Hadir' },
    { id: 'off-4', nama: 'Siti Aminah', jabatan: 'Kasi Pelayanan', niap: '19891103 201701 2 004', status: 'Dinas Luar' },
    { id: 'off-5', nama: 'Agus Setiawan', jabatan: 'Kasi Kesejahteraan', niap: '19840719 201604 1 005', status: 'Hadir' },
  ],
  gallery: [
    { id: 'gal-1', judul: 'Musrenbangdes 2027', tanggal: '16 Des 2026', imageUrl: imgMusrenbang },
    { id: 'gal-2', judul: 'Rabat Beton Sawah Kidul', tanggal: '11 Des 2026', imageUrl: imgJalanRabat },
    { id: 'gal-3', judul: 'Produk UMKM Lokal', tanggal: '04 Des 2026', imageUrl: imgUmkmKerajinan },
    { id: 'gal-4', judul: 'Panen Raya Terasering', tanggal: '29 Nov 2026', imageUrl: imgPanenRaya },
  ],
  synergies: [
    { id: 'syn-1', nama: 'Kementerian Desa PDTT', singkatan: 'Kemendesa', url: 'https://kemendesa.go.id' },
    { id: 'syn-2', nama: 'OpenDesa & Komunitas OpenSID', singkatan: 'OpenSID', url: 'https://github.com/OpenSID/OpenSID' },
    { id: 'syn-3', nama: 'Portal Satu Data Indonesia', singkatan: 'Satu Data', url: 'https://data.go.id' },
    { id: 'syn-4', nama: 'Layanan Aspirasi Warga', singkatan: 'LAPOR!', url: 'https://lapor.go.id' },
  ],
  comments: [
    {
      id: 'com-1',
      articleSlug: 'pembangunan-jalan-rabat-beton-sawah-kidul',
      articleTitle: 'Pembangunan Jalan Rabat Beton Dusun Sawah Kidul Rampung Tepat Waktu',
      author: 'Slamet Riyadi',
      date: '2026-12-13',
      text: 'Terima kasih pemerintah desa, jalan menuju sawah sekarang jauh lebih aman saat membawa hasil panen pagi hari.',
    },
    {
      id: 'com-2',
      articleSlug: 'jadwal-posyandu-balita-dan-lansia-desember',
      articleTitle: 'Pengumuman Jadwal Pelayanan Posyandu Balita dan Lansia Bulan Desember',
      author: 'Rina Marlina',
      date: '2026-12-10',
      text: 'Sangat membantu jadwal lengkap tiap dusun langsung dicantumkan di halaman depan.',
    },
  ],
  letterRequests: [
    {
      id: 'ltr-1',
      nomorTiket: 'SKD-2026-014',
      nik: '3507121504850001',
      namaPemohon: 'Budi Santoso',
      jenisSurat: 'Surat Keterangan Domisili',
      keperluan: 'Persyaratan administrasi perpanjangan rekening bank',
      tanggalAjuan: '2026-12-15',
      status: 'Siap Diambil',
    },
  ],
  socialLinks: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    youtube: 'https://youtube.com',
    twitter: 'https://x.com',
    whatsapp: 'https://wa.me/6281234567890',
  },
};
