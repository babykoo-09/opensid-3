import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  Eye,
  Home,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { ModuleSummaryCards } from './ModuleSummaryCards';
import { formatNumberID } from '../utils/formatters';
import { downloadExcelTemplate, printReportTemplate } from '../utils/exportTemplate';

export interface RumahTanggaRecord {
  id: string;
  noRumahTangga: string;
  kepalaRumahTangga: string;
  nik: string;
  jk: 'L' | 'P';
  dtks: 'Terdaftar' | 'Tidak Terdaftar';
  jumlahKk: number;
  jumlahAnggota: number;
  alamat: string;
  dusun: string;
  rw: string;
  rt: string;
  tglTerdaftar: string;
}

export const RUMAH_TANGGA_STORAGE_KEY = 'opensid_rumah_tangga_v1';

export const DEFAULT_RUMAH_TANGGA: RumahTanggaRecord[] = [
  {
    id: 'rtm-1',
    noRumahTangga: 'RTM-001',
    kepalaRumahTangga: 'Budi Santoso',
    nik: '3213051504850001',
    jk: 'L',
    dtks: 'Tidak Terdaftar',
    jumlahKk: 1,
    jumlahAnggota: 4,
    alamat: 'Jl. Melati No. 12',
    dusun: 'Dusun Krajan',
    rw: '001',
    rt: '002',
    tglTerdaftar: '2018-04-12',
  },
  {
    id: 'rtm-2',
    noRumahTangga: 'RTM-002',
    kepalaRumahTangga: 'Slamet Riyadi',
    nik: '3213050911740003',
    jk: 'L',
    dtks: 'Terdaftar',
    jumlahKk: 2,
    jumlahAnggota: 5,
    alamat: 'Kp. Sawah Kidul No. 4',
    dusun: 'Dusun Sawah Kidul',
    rw: '003',
    rt: '001',
    tglTerdaftar: '2015-08-21',
  },
  {
    id: 'rtm-3',
    noRumahTangga: 'RTM-003',
    kepalaRumahTangga: 'Rina Marlina',
    nik: '3213054405920004',
    jk: 'P',
    dtks: 'Terdaftar',
    jumlahKk: 1,
    jumlahAnggota: 2,
    alamat: 'Jl. Pasar Baru No. 8',
    dusun: 'Dusun Wetan',
    rw: '002',
    rt: '003',
    tglTerdaftar: '2019-05-12',
  },
  {
    id: 'rtm-4',
    noRumahTangga: 'RTM-004',
    kepalaRumahTangga: 'Agus Setiawan',
    nik: '3213051907840005',
    jk: 'L',
    dtks: 'Tidak Terdaftar',
    jumlahKk: 1,
    jumlahAnggota: 2,
    alamat: 'Dusun Kulon RT 001',
    dusun: 'Dusun Kulon',
    rw: '004',
    rt: '001',
    tglTerdaftar: '2020-02-10',
  },
  {
    id: 'rtm-5',
    noRumahTangga: 'RTM-005',
    kepalaRumahTangga: 'Herman Susanto',
    nik: '3213051703800012',
    jk: 'L',
    dtks: 'Terdaftar',
    jumlahKk: 1,
    jumlahAnggota: 3,
    alamat: 'Kampung Herman Blok B',
    dusun: 'Kampung Herman',
    rw: '002',
    rt: '001',
    tglTerdaftar: '2021-10-03',
  },
];

type SortKey = 'noRumahTangga' | 'kepalaRumahTangga' | 'tglTerdaftar';

interface RumahTanggaPanelProps {
  onNotify: (msg: string) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function loadRumahTangga(): RumahTanggaRecord[] {
  try {
    const raw = localStorage.getItem(RUMAH_TANGGA_STORAGE_KEY);
    if (!raw) return DEFAULT_RUMAH_TANGGA;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return DEFAULT_RUMAH_TANGGA;
  } catch {
    return DEFAULT_RUMAH_TANGGA;
  }
}

function formatDateID(iso: string): string {
  if (!iso) return '-';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

export function RumahTanggaPanel({ onNotify }: RumahTanggaPanelProps) {
  const { state } = usePortal();
  const [records, setRecords] = useState<RumahTanggaRecord[]>(loadRumahTangga);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDtks, setFilterDtks] = useState('');
  const [filterDusun, setFilterDusun] = useState('');
  const [search, setSearch] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>('noRumahTangga');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [detailItem, setDetailItem] = useState<RumahTanggaRecord | null>(null);
  const [confirmDeleteIds, setConfirmDeleteIds] = useState<string[] | null>(null);

  const [formNo, setFormNo] = useState('');
  const [formKepala, setFormKepala] = useState('');
  const [formNik, setFormNik] = useState('');
  const [formJk, setFormJk] = useState<'L' | 'P'>('L');
  const [formDtks, setFormDtks] = useState<'Terdaftar' | 'Tidak Terdaftar'>('Tidak Terdaftar');
  const [formJumlahKk, setFormJumlahKk] = useState('1');
  const [formJumlahAnggota, setFormJumlahAnggota] = useState('1');
  const [formAlamat, setFormAlamat] = useState('');
  const [formDusun, setFormDusun] = useState('');
  const [formRw, setFormRw] = useState('001');
  const [formRt, setFormRt] = useState('001');
  const [formTglTerdaftar, setFormTglTerdaftar] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [formError, setFormError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(RUMAH_TANGGA_STORAGE_KEY, JSON.stringify(records));
      window.dispatchEvent(new CustomEvent('opensid:data-updated'));
    } catch {
      // ignore storage errors
    }
  }, [records]);

  const dusunOptions = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => {
      if (r.dusun.trim()) set.add(r.dusun.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
  }, [records]);

  const stats = useMemo(() => {
    const total = records.length;
    const dtksCount = records.filter((r) => r.dtks === 'Terdaftar').length;
    const totalKk = records.reduce((acc, r) => acc + (Number(r.jumlahKk) || 0), 0);
    const totalAnggota = records.reduce((acc, r) => acc + (Number(r.jumlahAnggota) || 0), 0);
    return { total, dtksCount, totalKk, totalAnggota };
  }, [records]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = records.filter((r) => {
      if (filterDtks && r.dtks !== filterDtks) return false;
      if (filterDusun && r.dusun !== filterDusun) return false;
      if (!q) return true;
      return (
        r.noRumahTangga.toLowerCase().includes(q) ||
        r.kepalaRumahTangga.toLowerCase().includes(q) ||
        r.nik.toLowerCase().includes(q) ||
        r.alamat.toLowerCase().includes(q) ||
        r.dusun.toLowerCase().includes(q) ||
        r.dtks.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const av = (a[sortKey] ?? '').toString().toLowerCase();
      const bv = (b[sortKey] ?? '').toString().toLowerCase();
      const cmp = av.localeCompare(bv, 'id', { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [records, filterDtks, filterDusun, search, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageRows = filtered.slice(startIdx, startIdx + pageSize);

  const allPageSelected =
    pageRows.length > 0 && pageRows.every((r) => selectedIds.includes(r.id));

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) {
      return <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-[#7a828f]" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 shrink-0 text-[#222d32]" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 shrink-0 text-[#222d32]" />
    );
  };

  const toggleAllOnPage = () => {
    const ids = pageRows.map((r) => r.id);
    if (allPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...ids])));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const openAddModal = () => {
    const nextNum = String(records.length + 1).padStart(3, '0');
    setEditingId(null);
    setFormNo(`RTM-${nextNum}`);
    setFormKepala('');
    setFormNik('');
    setFormJk('L');
    setFormDtks('Tidak Terdaftar');
    setFormJumlahKk('1');
    setFormJumlahAnggota('1');
    setFormAlamat('');
    setFormDusun(dusunOptions[0] ?? 'Dusun Krajan');
    setFormRw('001');
    setFormRt('001');
    setFormTglTerdaftar(new Date().toISOString().slice(0, 10));
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (item: RumahTanggaRecord) => {
    setEditingId(item.id);
    setFormNo(item.noRumahTangga);
    setFormKepala(item.kepalaRumahTangga);
    setFormNik(item.nik);
    setFormJk(item.jk);
    setFormDtks(item.dtks);
    setFormJumlahKk(String(item.jumlahKk));
    setFormJumlahAnggota(String(item.jumlahAnggota));
    setFormAlamat(item.alamat);
    setFormDusun(item.dusun);
    setFormRw(item.rw);
    setFormRt(item.rt);
    setFormTglTerdaftar(item.tglTerdaftar);
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const no = formNo.trim();
    const kepala = formKepala.trim();
    const nik = formNik.trim();
    const alamat = formAlamat.trim();
    const dusun = formDusun.trim();
    const kk = Math.max(0, Number.parseInt(formJumlahKk, 10) || 0);
    const anggota = Math.max(0, Number.parseInt(formJumlahAnggota, 10) || 0);

    if (!no || !kepala || !nik) {
      setFormError('Nomor Rumah Tangga, Kepala Rumah Tangga, dan NIK wajib diisi.');
      return;
    }
    if (!/^\d{16}$/.test(nik)) {
      setFormError('NIK harus terdiri dari 16 digit angka.');
      return;
    }

    if (editingId) {
      setRecords((prev) =>
        prev.map((r) =>
          r.id === editingId
            ? {
                ...r,
                noRumahTangga: no,
                kepalaRumahTangga: kepala,
                nik,
                jk: formJk,
                dtks: formDtks,
                jumlahKk: kk,
                jumlahAnggota: anggota,
                alamat,
                dusun,
                rw: formRw.trim() || '001',
                rt: formRt.trim() || '001',
                tglTerdaftar: formTglTerdaftar,
              }
            : r
        )
      );
      onNotify(`Data rumah tangga "${no}" berhasil diperbarui.`);
    } else {
      const next: RumahTanggaRecord = {
        id: `rtm-${Date.now()}`,
        noRumahTangga: no,
        kepalaRumahTangga: kepala,
        nik,
        jk: formJk,
        dtks: formDtks,
        jumlahKk: kk,
        jumlahAnggota: anggota,
        alamat,
        dusun,
        rw: formRw.trim() || '001',
        rt: formRt.trim() || '001',
        tglTerdaftar: formTglTerdaftar,
      };
      setRecords((prev) => [next, ...prev]);
      onNotify(`Data rumah tangga "${no}" berhasil ditambahkan.`);
    }
    setFormOpen(false);
  };

  const executeDelete = () => {
    if (!confirmDeleteIds || confirmDeleteIds.length === 0) return;
    setRecords((prev) => prev.filter((r) => !confirmDeleteIds.includes(r.id)));
    setSelectedIds((prev) => prev.filter((id) => !confirmDeleteIds.includes(id)));
    onNotify(`${confirmDeleteIds.length} data rumah tangga berhasil dihapus.`);
    setConfirmDeleteIds(null);
  };

  const handleResetFilters = () => {
    setFilterDtks('');
    setFilterDusun('');
    setSearch('');
    setPage(1);
    onNotify('Filter Rumah Tangga dibersihkan.');
  };

  const handleExportExcel = () => {
    downloadExcelTemplate({
      filename: 'data-rumah-tangga',
      sheetName: 'Rumah Tangga',
      title: 'Daftar Rumah Tangga',
      subtitle: `Filter: ${filterDtks || 'Semua DTKS'} | ${filterDusun || 'Semua Dusun'}`,
      identity: state.identity,
      headers: [
        'NO',
        'NOMOR RUMAH TANGGA',
        'KEPALA RUMAH TANGGA',
        'NIK',
        'DTKS',
        'JUMLAH KK',
        'JUMLAH ANGGOTA',
        'ALAMAT',
        'DUSUN',
        'RW',
        'RT',
        'TANGGAL TERDAFTAR',
      ],
      rows: filtered.map((r, i) => [
        i + 1,
        r.noRumahTangga,
        r.kepalaRumahTangga,
        r.nik,
        r.dtks,
        r.jumlahKk,
        r.jumlahAnggota,
        r.alamat,
        r.dusun,
        r.rw,
        r.rt,
        formatDateID(r.tglTerdaftar),
      ]),
      summaryRow: [
        '',
        'TOTAL',
        `${filtered.length} Rumah Tangga`,
        '',
        `${filtered.filter((r) => r.dtks === 'Terdaftar').length} DTKS`,
        filtered.reduce((a, r) => a + r.jumlahKk, 0),
        filtered.reduce((a, r) => a + r.jumlahAnggota, 0),
        '',
        '',
        '',
        '',
        '',
      ],
    });
    onNotify('Berkas Excel Rumah Tangga berhasil diunduh.');
  };

  const handlePrint = () => {
    printReportTemplate({
      title: 'Daftar Rumah Tangga',
      subtitle: `Filter: ${filterDtks || 'Semua DTKS'} • ${filterDusun || 'Semua Dusun'}`,
      identity: state.identity,
      officials: state.officials,
      orientation: 'landscape',
      compact: true,
      summaryCards: [
        { label: 'Total Rumah Tangga', value: formatNumberID(filtered.length) },
        {
          label: 'Terdaftar DTKS',
          value: formatNumberID(filtered.filter((r) => r.dtks === 'Terdaftar').length),
        },
        {
          label: 'Jumlah KK',
          value: formatNumberID(filtered.reduce((a, r) => a + r.jumlahKk, 0)),
        },
        {
          label: 'Jumlah Anggota',
          value: formatNumberID(filtered.reduce((a, r) => a + r.jumlahAnggota, 0)),
        },
      ],
      columns: [
        { label: 'NO', align: 'center', width: '4%' },
        { label: 'NOMOR RUMAH TANGGA', mono: true },
        { label: 'KEPALA RUMAH TANGGA' },
        { label: 'NIK', mono: true },
        { label: 'DTKS', align: 'center' },
        { label: 'JML KK', align: 'center' },
        { label: 'JML ANGGOTA', align: 'center' },
        { label: 'ALAMAT' },
        { label: 'DUSUN' },
        { label: 'RW', align: 'center' },
        { label: 'RT', align: 'center' },
        { label: 'TANGGAL TERDAFTAR', align: 'center' },
      ],
      rows: filtered.map((r, i) => [
        i + 1,
        r.noRumahTangga,
        r.kepalaRumahTangga,
        r.nik,
        r.dtks,
        r.jumlahKk,
        r.jumlahAnggota,
        r.alamat,
        r.dusun,
        r.rw,
        r.rt,
        formatDateID(r.tglTerdaftar),
      ]),
    });
  };

  return (
    <div className="space-y-4">
      <ModuleSummaryCards
        items={[
          {
            label: 'Total Rumah Tangga',
            value: stats.total,
            subtitle: 'kelompok rumah tangga terdaftar',
            accent: 'green',
          },
          {
            label: 'Terdaftar DTKS',
            value: stats.dtksCount,
            subtitle:
              stats.total > 0
                ? `${Math.round((stats.dtksCount / stats.total) * 100)}% masuk basis DTKS`
                : 'belum ada data',
            accent: 'blue',
            highlight: true,
          },
          {
            label: 'Total KK Tercakup',
            value: stats.totalKk,
            subtitle: 'kartu keluarga tergabung',
            accent: 'amber',
          },
          {
            label: 'Total Anggota',
            value: stats.totalAnggota,
            subtitle:
              stats.total > 0
                ? `rata-rata ${(stats.totalAnggota / stats.total).toFixed(1).replace('.', ',')} jiwa / RTM`
                : 'belum ada anggota',
            accent: 'purple',
          },
        ]}
      />

      {/* Main Card */}
      <div className="rounded-sm border border-[#d2d6de] border-t-[3px] border-t-[#00c0ef] bg-white shadow-xs">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#e5e7eb] px-4 py-3">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#00a65a] px-3 py-1.5 text-[12px] font-semibold text-white transition hover:bg-[#008d4c]"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Rumah Tangga
          </button>
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={() => setConfirmDeleteIds(selectedIds)}
            className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#dd4b39] px-3 py-1.5 text-[12px] font-semibold text-white transition hover:bg-[#c23321] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Hapus{selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#605ca8] px-3 py-1.5 text-[12px] font-semibold text-white transition hover:bg-[#524e91]"
          >
            <Printer className="h-3.5 w-3.5" />
            Cetak
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#0073b7] px-3 py-1.5 text-[12px] font-semibold text-white transition hover:bg-[#005e96]"
          >
            <Download className="h-3.5 w-3.5" />
            Unduh
          </button>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#6c757d] px-3 py-1.5 text-[12px] font-semibold text-white transition hover:bg-[#5a6268]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Bersihkan
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#e5e7eb] px-4 py-2.5">
          <select
            value={filterDtks}
            onChange={(e) => {
              setFilterDtks(e.target.value);
              setPage(1);
            }}
            aria-label="Filter Status DTKS"
            className="h-8 rounded-[3px] border border-[#d2d6de] bg-white px-2.5 text-[12px] text-[#333] focus:border-[#3c8dbc] focus:outline-none"
          >
            <option value="">-- Status DTKS --</option>
            <option value="Terdaftar">Terdaftar</option>
            <option value="Tidak Terdaftar">Tidak Terdaftar</option>
          </select>

          <select
            value={filterDusun}
            onChange={(e) => {
              setFilterDusun(e.target.value);
              setPage(1);
            }}
            aria-label="Filter Dusun"
            className="h-8 rounded-[3px] border border-[#d2d6de] bg-white px-2.5 text-[12px] text-[#333] focus:border-[#3c8dbc] focus:outline-none"
          >
            <option value="">-- Pilih Dusun --</option>
            {dusunOptions.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Length & Search */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[12px] text-[#333]">
          <label className="inline-flex items-center gap-1.5">
            <span>Tampilkan</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="h-7 rounded-[3px] border border-[#d2d6de] bg-white px-2 text-[12px] focus:border-[#3c8dbc] focus:outline-none"
            >
              {[10, 25, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <span>entri</span>
          </label>

          <label className="inline-flex items-center gap-1.5">
            <span>Cari:</span>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="kata kunci pencarian"
              className="h-7 w-48 rounded-[3px] border border-[#d2d6de] bg-white px-2.5 text-[12px] focus:border-[#3c8dbc] focus:outline-none sm:w-56"
            />
          </label>
        </div>

        {/* Table */}
        <div className="overflow-x-auto px-4">
          <table className="w-full min-w-[1180px] border-collapse text-[12px] text-[#222d32]">
            <thead>
              <tr className="bg-[#D5D9E2] text-[11px] font-bold uppercase tracking-wide text-[#222d32]">
                <th className="w-9 border border-white px-2 py-2.5 text-center">
                  <input
                    type="checkbox"
                    checked={allPageSelected}
                    onChange={toggleAllOnPage}
                    aria-label="Pilih semua baris pada halaman"
                    className="h-3.5 w-3.5 cursor-pointer rounded-[2px] border-[#999]"
                  />
                </th>
                <th className="w-11 border border-white px-2 py-2.5 text-center">NO</th>
                <th className="w-28 border border-white px-2 py-2.5 text-center">AKSI</th>
                <th className="w-16 border border-white px-2 py-2.5 text-center">FOTO</th>
                <th className="border border-white px-2.5 py-2.5 text-left whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('noRumahTangga')}
                    className="inline-flex w-full items-center justify-between gap-2 font-bold uppercase"
                  >
                    <span>NOMOR RUMAH TANGGA</span>
                    {renderSortIcon('noRumahTangga')}
                  </button>
                </th>
                <th className="border border-white px-2.5 py-2.5 text-left whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('kepalaRumahTangga')}
                    className="inline-flex w-full items-center justify-between gap-2 font-bold uppercase"
                  >
                    <span>KEPALA RUMAH TANGGA</span>
                    {renderSortIcon('kepalaRumahTangga')}
                  </button>
                </th>
                <th className="border border-white px-2.5 py-2.5 text-left whitespace-nowrap">
                  NIK
                </th>
                <th className="border border-white px-2.5 py-2.5 text-center whitespace-nowrap">
                  DTKS
                </th>
                <th className="border border-white px-2.5 py-2.5 text-center whitespace-nowrap">
                  JUMLAH KK
                </th>
                <th className="border border-white px-2.5 py-2.5 text-center whitespace-nowrap">
                  JUMLAH ANGGOTA
                </th>
                <th className="border border-white px-2.5 py-2.5 text-left whitespace-nowrap">
                  ALAMAT
                </th>
                <th className="border border-white px-2.5 py-2.5 text-left whitespace-nowrap">
                  DUSUN
                </th>
                <th className="border border-white px-2.5 py-2.5 text-center whitespace-nowrap">
                  RW
                </th>
                <th className="border border-white px-2.5 py-2.5 text-center whitespace-nowrap">
                  RT
                </th>
                <th className="border border-white px-2.5 py-2.5 text-left whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('tglTerdaftar')}
                    className="inline-flex w-full items-center justify-between gap-2 font-bold uppercase"
                  >
                    <span>TANGGAL TERDAFTAR</span>
                    {renderSortIcon('tglTerdaftar')}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr className="bg-[#f4f4f4]">
                  <td
                    colSpan={15}
                    className="border border-[#e5e7eb] px-4 py-6 text-center text-[12px] text-[#555]"
                  >
                    Tidak ada data yang tersedia pada tabel ini
                  </td>
                </tr>
              ) : (
                pageRows.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={
                      idx % 2 === 1
                        ? 'bg-[#f9fafb] hover:bg-[#eef6fc]'
                        : 'bg-white hover:bg-[#eef6fc]'
                    }
                  >
                    <td className="border border-[#e5e7eb] px-2 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(row.id)}
                        onChange={() => toggleOne(row.id)}
                        aria-label={`Pilih rumah tangga ${row.noRumahTangga}`}
                        className="h-3.5 w-3.5 cursor-pointer"
                      />
                    </td>
                    <td className="border border-[#e5e7eb] px-2 py-2 text-center tabular-nums">
                      {startIdx + idx + 1}
                    </td>
                    <td className="border border-[#e5e7eb] px-2 py-2 text-center">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailItem(row)}
                          title="Lihat Detail Rumah Tangga"
                          className="inline-flex h-6 w-6 items-center justify-center rounded-[2px] bg-[#605ca8] text-white hover:bg-[#4f4b90]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(row)}
                          title="Ubah Data"
                          className="inline-flex h-6 w-6 items-center justify-center rounded-[2px] bg-[#f39c12] text-white hover:bg-[#d68910]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteIds([row.id])}
                          title="Hapus Data"
                          className="inline-flex h-6 w-6 items-center justify-center rounded-[2px] bg-[#dd4b39] text-white hover:bg-[#c23321]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="border border-[#e5e7eb] px-2 py-2 text-center">
                      <div
                        className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                          row.jk === 'P' ? 'bg-[#d81b60]' : 'bg-[#3c8dbc]'
                        }`}
                      >
                        {getInitials(row.kepalaRumahTangga)}
                      </div>
                    </td>
                    <td className="border border-[#e5e7eb] px-2.5 py-2 font-mono font-semibold text-[#0073b7] whitespace-nowrap">
                      {row.noRumahTangga}
                    </td>
                    <td className="border border-[#e5e7eb] px-2.5 py-2 font-medium text-[#222d32] whitespace-nowrap">
                      {row.kepalaRumahTangga}
                    </td>
                    <td className="border border-[#e5e7eb] px-2.5 py-2 font-mono text-[11px] whitespace-nowrap">
                      {row.nik}
                    </td>
                    <td className="border border-[#e5e7eb] px-2.5 py-2 text-center whitespace-nowrap">
                      <span
                        className={`inline-block rounded-[2px] px-2 py-0.5 text-[11px] font-semibold ${
                          row.dtks === 'Terdaftar'
                            ? 'bg-[#d4edda] text-[#155724]'
                            : 'bg-[#e9ecef] text-[#495057]'
                        }`}
                      >
                        {row.dtks}
                      </span>
                    </td>
                    <td className="border border-[#e5e7eb] px-2.5 py-2 text-center tabular-nums font-semibold">
                      {row.jumlahKk}
                    </td>
                    <td className="border border-[#e5e7eb] px-2.5 py-2 text-center tabular-nums font-semibold">
                      {row.jumlahAnggota}
                    </td>
                    <td className="border border-[#e5e7eb] px-2.5 py-2 min-w-[160px]">
                      {row.alamat || '-'}
                    </td>
                    <td className="border border-[#e5e7eb] px-2.5 py-2 whitespace-nowrap">
                      {row.dusun || '-'}
                    </td>
                    <td className="border border-[#e5e7eb] px-2.5 py-2 text-center font-mono">
                      {row.rw}
                    </td>
                    <td className="border border-[#e5e7eb] px-2.5 py-2 text-center font-mono">
                      {row.rt}
                    </td>
                    <td className="border border-[#e5e7eb] px-2.5 py-2 font-mono text-[11px] whitespace-nowrap">
                      {formatDateID(row.tglTerdaftar)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[12px] text-[#333]">
          <div>
            Menampilkan {filtered.length === 0 ? 0 : startIdx + 1} sampai{' '}
            {Math.min(startIdx + pageSize, filtered.length)} dari {filtered.length} entri
          </div>
          <div className="inline-flex">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-l-[3px] border border-[#d2d6de] bg-white px-3 py-1 text-[12px] text-[#555] hover:bg-[#f4f4f4] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-r-[3px] border border-l-0 border-[#d2d6de] bg-white px-3 py-1 text-[12px] text-[#555] hover:bg-[#f4f4f4] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-sm border border-[#d2d6de] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#e5e7eb] bg-[#3c8dbc] px-4 py-3 text-white">
              <div className="flex items-center gap-2 text-[14px] font-bold">
                <Home className="h-4 w-4" />
                <span>{editingId ? 'Ubah Data Rumah Tangga' : 'Tambah Rumah Tangga'}</span>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded p-1 hover:bg-white/20"
                aria-label="Tutup modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="max-h-[80vh] space-y-3 overflow-y-auto p-4 text-[12px]">
              {formError && (
                <div className="rounded-sm border border-[#ebccd1] bg-[#f2dede] px-3 py-2 text-[#a94442]">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="font-semibold text-[#333]">Nomor Rumah Tangga *</span>
                  <input
                    type="text"
                    value={formNo}
                    onChange={(e) => setFormNo(e.target.value)}
                    placeholder="Contoh: RTM-006"
                    className="mt-1 h-8 w-full rounded-[3px] border border-[#d2d6de] px-2.5 focus:border-[#3c8dbc] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#333]">Tanggal Terdaftar</span>
                  <input
                    type="date"
                    value={formTglTerdaftar}
                    onChange={(e) => setFormTglTerdaftar(e.target.value)}
                    className="mt-1 h-8 w-full rounded-[3px] border border-[#d2d6de] px-2.5 focus:border-[#3c8dbc] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#333]">Kepala Rumah Tangga *</span>
                  <input
                    type="text"
                    value={formKepala}
                    onChange={(e) => setFormKepala(e.target.value)}
                    placeholder="Nama lengkap kepala rumah tangga"
                    className="mt-1 h-8 w-full rounded-[3px] border border-[#d2d6de] px-2.5 focus:border-[#3c8dbc] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#333]">NIK Kepala Rumah Tangga *</span>
                  <input
                    type="text"
                    maxLength={16}
                    value={formNik}
                    onChange={(e) => setFormNik(e.target.value.replace(/\D/g, ''))}
                    placeholder="16 digit NIK"
                    className="mt-1 h-8 w-full rounded-[3px] border border-[#d2d6de] px-2.5 font-mono focus:border-[#3c8dbc] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#333]">Jenis Kelamin</span>
                  <select
                    value={formJk}
                    onChange={(e) => setFormJk(e.target.value as 'L' | 'P')}
                    className="mt-1 h-8 w-full rounded-[3px] border border-[#d2d6de] bg-white px-2.5 focus:border-[#3c8dbc] focus:outline-none"
                  >
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </label>
                <label className="block">
                  <span className="font-semibold text-[#333]">Status DTKS</span>
                  <select
                    value={formDtks}
                    onChange={(e) =>
                      setFormDtks(e.target.value as 'Terdaftar' | 'Tidak Terdaftar')
                    }
                    className="mt-1 h-8 w-full rounded-[3px] border border-[#d2d6de] bg-white px-2.5 focus:border-[#3c8dbc] focus:outline-none"
                  >
                    <option value="Tidak Terdaftar">Tidak Terdaftar</option>
                    <option value="Terdaftar">Terdaftar</option>
                  </select>
                </label>
                <label className="block">
                  <span className="font-semibold text-[#333]">Jumlah KK</span>
                  <input
                    type="number"
                    min={0}
                    value={formJumlahKk}
                    onChange={(e) => setFormJumlahKk(e.target.value)}
                    className="mt-1 h-8 w-full rounded-[3px] border border-[#d2d6de] px-2.5 focus:border-[#3c8dbc] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#333]">Jumlah Anggota</span>
                  <input
                    type="number"
                    min={0}
                    value={formJumlahAnggota}
                    onChange={(e) => setFormJumlahAnggota(e.target.value)}
                    className="mt-1 h-8 w-full rounded-[3px] border border-[#d2d6de] px-2.5 focus:border-[#3c8dbc] focus:outline-none"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="font-semibold text-[#333]">Alamat</span>
                  <input
                    type="text"
                    value={formAlamat}
                    onChange={(e) => setFormAlamat(e.target.value)}
                    placeholder="Jalan / Kampung / Nomor Rumah"
                    className="mt-1 h-8 w-full rounded-[3px] border border-[#d2d6de] px-2.5 focus:border-[#3c8dbc] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#333]">Dusun</span>
                  <input
                    type="text"
                    value={formDusun}
                    onChange={(e) => setFormDusun(e.target.value)}
                    placeholder="Nama dusun"
                    className="mt-1 h-8 w-full rounded-[3px] border border-[#d2d6de] px-2.5 focus:border-[#3c8dbc] focus:outline-none"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="font-semibold text-[#333]">RW</span>
                    <input
                      type="text"
                      value={formRw}
                      onChange={(e) => setFormRw(e.target.value)}
                      placeholder="001"
                      className="mt-1 h-8 w-full rounded-[3px] border border-[#d2d6de] px-2.5 font-mono focus:border-[#3c8dbc] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold text-[#333]">RT</span>
                    <input
                      type="text"
                      value={formRt}
                      onChange={(e) => setFormRt(e.target.value)}
                      placeholder="001"
                      className="mt-1 h-8 w-full rounded-[3px] border border-[#d2d6de] px-2.5 font-mono focus:border-[#3c8dbc] focus:outline-none"
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#e5e7eb] pt-3">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-[3px] border border-[#d2d6de] bg-white px-3 py-1.5 font-semibold text-[#333] hover:bg-[#f4f4f4]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-[3px] bg-[#00a65a] px-4 py-1.5 font-semibold text-white hover:bg-[#008d4c]"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-sm border border-[#d2d6de] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#e5e7eb] bg-[#605ca8] px-4 py-3 text-white">
              <div className="text-[14px] font-bold">
                Detail Rumah Tangga: {detailItem.noRumahTangga}
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="rounded p-1 hover:bg-white/20"
                aria-label="Tutup detail"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 p-4 text-[12px]">
              {[
                ['Nomor Rumah Tangga', detailItem.noRumahTangga],
                ['Kepala Rumah Tangga', detailItem.kepalaRumahTangga],
                ['NIK', detailItem.nik],
                ['Status DTKS', detailItem.dtks],
                ['Jumlah KK', String(detailItem.jumlahKk)],
                ['Jumlah Anggota', String(detailItem.jumlahAnggota)],
                ['Alamat', detailItem.alamat || '-'],
                ['Dusun / RW / RT', `${detailItem.dusun} / RW ${detailItem.rw} / RT ${detailItem.rt}`],
                ['Tanggal Terdaftar', formatDateID(detailItem.tglTerdaftar)],
              ].map(([label, val]) => (
                <div key={label} className="grid grid-cols-3 border-b border-[#f1f5f9] pb-1.5">
                  <span className="font-semibold text-[#64748b]">{label}</span>
                  <span className="col-span-2 text-[#1e293b]">{val}</span>
                </div>
              ))}
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setDetailItem(null)}
                  className="rounded-[3px] bg-[#3c8dbc] px-4 py-1.5 font-semibold text-white hover:bg-[#367fa9]"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteIds && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-sm border border-[#d2d6de] bg-white shadow-xl">
            <div className="border-b border-[#e5e7eb] bg-[#dd4b39] px-4 py-3 text-[14px] font-bold text-white">
              Konfirmasi Hapus
            </div>
            <div className="p-4 text-[13px] text-[#333]">
              Hapus <strong>{confirmDeleteIds.length}</strong> data rumah tangga yang dipilih?
              Tindakan ini tidak dapat dibatalkan.
            </div>
            <div className="flex justify-end gap-2 border-t border-[#e5e7eb] px-4 py-3 text-[12px]">
              <button
                type="button"
                onClick={() => setConfirmDeleteIds(null)}
                className="rounded-[3px] border border-[#d2d6de] bg-white px-3 py-1.5 font-semibold text-[#333] hover:bg-[#f4f4f4]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={executeDelete}
                className="rounded-[3px] bg-[#dd4b39] px-4 py-1.5 font-semibold text-white hover:bg-[#c23321]"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
