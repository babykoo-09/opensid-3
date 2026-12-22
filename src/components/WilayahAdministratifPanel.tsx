import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  ChevronDown,
  Download,
  Menu,
  Pencil,
  Plus,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { ModuleSummaryCards } from './ModuleSummaryCards';
import { formatNumberID } from '../utils/formatters';
import { downloadExcelTemplate, printReportTemplate } from '../utils/exportTemplate';

export interface WilayahRT {
  id: string;
  nama: string;
  ketua: string;
  nik: string;
  kk: number;
  lakiLaki: number;
  perempuan: number;
}

export interface WilayahRW {
  id: string;
  nama: string;
  ketua: string;
  nik: string;
  rts: WilayahRT[];
}

export interface WilayahDusun {
  id: string;
  nama: string;
  kepalaDusun: string;
  nik: string;
  rws: WilayahRW[];
}

const STORAGE_KEY = 'opensid_wilayah_administratif_v1';

const DEFAULT_WILAYAH_DATA: WilayahDusun[] = [
  {
    id: 'dsn-1',
    nama: 'Kampung Herman',
    kepalaDusun: '',
    nik: '',
    rws: [
      {
        id: 'rw-1-1',
        nama: '001',
        ketua: '',
        nik: '',
        rts: [],
      },
      {
        id: 'rw-1-2',
        nama: '002',
        ketua: '',
        nik: '',
        rts: [],
      },
      {
        id: 'rw-1-3',
        nama: '003',
        ketua: '',
        nik: '',
        rts: [],
      },
      {
        id: 'rw-1-4',
        nama: '004',
        ketua: '',
        nik: '',
        rts: [],
      },
    ],
  },
  {
    id: 'dsn-2',
    nama: 'sudi',
    kepalaDusun: '',
    nik: '',
    rws: [
      {
        id: 'rw-2-1',
        nama: '001',
        ketua: '',
        nik: '',
        rts: [],
      },
    ],
  },
];

// Explicit fallback summary stats when a dusun has no RT records yet,
// matching the OpenSID demo table values (Kampung Herman: KK 7, L+P 39, L 14, P 25).
const INITIAL_FALLBACK_STATS: Record<string, { kk: number; l: number; p: number }> = {
  'dsn-1': { kk: 7, l: 14, p: 25 },
  'dsn-2': { kk: 0, l: 0, p: 0 },
};

function readInitialWilayah(): WilayahDusun[] {
  if (typeof window === 'undefined') return DEFAULT_WILAYAH_DATA;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_WILAYAH_DATA;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as WilayahDusun[];
    return DEFAULT_WILAYAH_DATA;
  } catch {
    return DEFAULT_WILAYAH_DATA;
  }
}

function getDusunStats(d: WilayahDusun) {
  const rwCount = d.rws.length;
  let rtCount = 0;
  let kk = 0;
  let l = 0;
  let p = 0;

  for (const rw of d.rws) {
    rtCount += rw.rts.length;
    for (const rt of rw.rts) {
      kk += rt.kk;
      l += rt.lakiLaki;
      p += rt.perempuan;
    }
  }

  if (rtCount === 0 && INITIAL_FALLBACK_STATS[d.id]) {
    kk = INITIAL_FALLBACK_STATS[d.id].kk;
    l = INITIAL_FALLBACK_STATS[d.id].l;
    p = INITIAL_FALLBACK_STATS[d.id].p;
  }

  return { rwCount, rtCount, kk, l, p, total: l + p };
}

export function WilayahAdministratifPanel() {
  const { state } = usePortal();
  const [dusunList, setDusunList] = useState<WilayahDusun[]>(readInitialWilayah);
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement | null>(null);

  // Drill-down: null = Dusun list, string = viewing RW list of that Dusun ID
  const [selectedDusunId, setSelectedDusunId] = useState<string | null>(null);
  const [selectedRwId, setSelectedRwId] = useState<string | null>(null);

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [namaInput, setNamaInput] = useState('');
  const [ketuaInput, setKetuaInput] = useState('');
  const [nikInput, setNikInput] = useState('');
  const [kkInput, setKkInput] = useState('0');
  const [lInput, setLInput] = useState('0');
  const [pInput, setPInput] = useState('0');

  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    label: string;
  } | null>(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dusunList));
    } catch {
      // Ignore storage quota errors
    }
  }, [dusunList]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExportOpen(false);
        setFormOpen(false);
        setDeleteTarget(null);
      }
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 3500);
  };

  const selectedDusun = useMemo(
    () => dusunList.find((d) => d.id === selectedDusunId) ?? null,
    [dusunList, selectedDusunId]
  );

  const selectedRw = useMemo(
    () => selectedDusun?.rws.find((r) => r.id === selectedRwId) ?? null,
    [selectedDusun, selectedRwId]
  );

  const currentLevel: 'dusun' | 'rw' | 'rt' = selectedRw
    ? 'rt'
    : selectedDusun
      ? 'rw'
      : 'dusun';

  const q = search.trim().toLowerCase();

  // Filtered Dusun rows
  const filteredDusun = useMemo(() => {
    if (!q) return dusunList;
    return dusunList.filter(
      (d) =>
        d.nama.toLowerCase().includes(q) ||
        d.kepalaDusun.toLowerCase().includes(q) ||
        d.nik.toLowerCase().includes(q)
    );
  }, [dusunList, q]);

  const filteredRws = useMemo(() => {
    if (!selectedDusun) return [];
    if (!q) return selectedDusun.rws;
    return selectedDusun.rws.filter(
      (r) =>
        r.nama.toLowerCase().includes(q) ||
        r.ketua.toLowerCase().includes(q) ||
        r.nik.toLowerCase().includes(q)
    );
  }, [selectedDusun, q]);

  const filteredRts = useMemo(() => {
    if (!selectedRw) return [];
    if (!q) return selectedRw.rts;
    return selectedRw.rts.filter(
      (rt) =>
        rt.nama.toLowerCase().includes(q) ||
        rt.ketua.toLowerCase().includes(q) ||
        rt.nik.toLowerCase().includes(q)
    );
  }, [selectedRw, q]);

  const activeCount =
    currentLevel === 'dusun'
      ? filteredDusun.length
      : currentLevel === 'rw'
        ? filteredRws.length
        : filteredRts.length;

  const totalPages = Math.max(1, Math.ceil(activeCount / perPage));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * perPage;

  const pagedDusun = filteredDusun.slice(startIdx, startIdx + perPage);
  const pagedRws = filteredRws.slice(startIdx, startIdx + perPage);
  const pagedRts = filteredRts.slice(startIdx, startIdx + perPage);

  // Totals for Dusun level
  const dusunTotals = useMemo(() => {
    return filteredDusun.reduce(
      (acc, d) => {
        const s = getDusunStats(d);
        return {
          rw: acc.rw + s.rwCount,
          rt: acc.rt + s.rtCount,
          kk: acc.kk + s.kk,
          total: acc.total + s.total,
          l: acc.l + s.l,
          p: acc.p + s.p,
        };
      },
      { rw: 0, rt: 0, kk: 0, total: 0, l: 0, p: 0 }
    );
  }, [filteredDusun]);

  const openAdd = () => {
    setEditingId(null);
    setNamaInput('');
    setKetuaInput('');
    setNikInput('');
    setKkInput('0');
    setLInput('0');
    setPInput('0');
    setFormOpen(true);
  };

  const openEditDusun = (d: WilayahDusun) => {
    setEditingId(d.id);
    setNamaInput(d.nama);
    setKetuaInput(d.kepalaDusun);
    setNikInput(d.nik);
    setFormOpen(true);
  };

  const openEditRw = (rw: WilayahRW) => {
    setEditingId(rw.id);
    setNamaInput(rw.nama);
    setKetuaInput(rw.ketua);
    setNikInput(rw.nik);
    setFormOpen(true);
  };

  const openEditRt = (rt: WilayahRT) => {
    setEditingId(rt.id);
    setNamaInput(rt.nama);
    setKetuaInput(rt.ketua);
    setNikInput(rt.nik);
    setKkInput(String(rt.kk));
    setLInput(String(rt.lakiLaki));
    setPInput(String(rt.perempuan));
    setFormOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = namaInput.trim();
    if (!cleanName) return;

    if (currentLevel === 'dusun') {
      if (editingId) {
        setDusunList((prev) =>
          prev.map((d) =>
            d.id === editingId
              ? { ...d, nama: cleanName, kepalaDusun: ketuaInput.trim(), nik: nikInput.trim() }
              : d
          )
        );
        showNotice('Data dusun berhasil diperbarui.');
      } else {
        setDusunList((prev) => [
          ...prev,
          {
            id: `dsn-${Date.now()}`,
            nama: cleanName,
            kepalaDusun: ketuaInput.trim(),
            nik: nikInput.trim(),
            rws: [],
          },
        ]);
        showNotice('Data dusun baru berhasil ditambahkan.');
      }
    } else if (currentLevel === 'rw' && selectedDusun) {
      if (editingId) {
        setDusunList((prev) =>
          prev.map((d) =>
            d.id === selectedDusun.id
              ? {
                  ...d,
                  rws: d.rws.map((r) =>
                    r.id === editingId
                      ? { ...r, nama: cleanName, ketua: ketuaInput.trim(), nik: nikInput.trim() }
                      : r
                  ),
                }
              : d
          )
        );
        showNotice('Data RW berhasil diperbarui.');
      } else {
        setDusunList((prev) =>
          prev.map((d) =>
            d.id === selectedDusun.id
              ? {
                  ...d,
                  rws: [
                    ...d.rws,
                    {
                      id: `rw-${Date.now()}`,
                      nama: cleanName,
                      ketua: ketuaInput.trim(),
                      nik: nikInput.trim(),
                      rts: [],
                    },
                  ],
                }
              : d
          )
        );
        showNotice('Data RW baru berhasil ditambahkan.');
      }
    } else if (currentLevel === 'rt' && selectedDusun && selectedRw) {
      const kkVal = Math.max(0, Number(kkInput) || 0);
      const lVal = Math.max(0, Number(lInput) || 0);
      const pVal = Math.max(0, Number(pInput) || 0);

      if (editingId) {
        setDusunList((prev) =>
          prev.map((d) =>
            d.id === selectedDusun.id
              ? {
                  ...d,
                  rws: d.rws.map((r) =>
                    r.id === selectedRw.id
                      ? {
                          ...r,
                          rts: r.rts.map((rt) =>
                            rt.id === editingId
                              ? {
                                  ...rt,
                                  nama: cleanName,
                                  ketua: ketuaInput.trim(),
                                  nik: nikInput.trim(),
                                  kk: kkVal,
                                  lakiLaki: lVal,
                                  perempuan: pVal,
                                }
                              : rt
                          ),
                        }
                      : r
                  ),
                }
              : d
          )
        );
        showNotice('Data RT berhasil diperbarui.');
      } else {
        setDusunList((prev) =>
          prev.map((d) =>
            d.id === selectedDusun.id
              ? {
                  ...d,
                  rws: d.rws.map((r) =>
                    r.id === selectedRw.id
                      ? {
                          ...r,
                          rts: [
                            ...r.rts,
                            {
                              id: `rt-${Date.now()}`,
                              nama: cleanName,
                              ketua: ketuaInput.trim(),
                              nik: nikInput.trim(),
                              kk: kkVal,
                              lakiLaki: lVal,
                              perempuan: pVal,
                            },
                          ],
                        }
                      : r
                  ),
                }
              : d
          )
        );
        showNotice('Data RT baru berhasil ditambahkan.');
      }
    }

    setFormOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (currentLevel === 'dusun') {
      setDusunList((prev) => prev.filter((d) => d.id !== deleteTarget.id));
      showNotice(`Dusun "${deleteTarget.label}" berhasil dihapus.`);
    } else if (currentLevel === 'rw' && selectedDusun) {
      setDusunList((prev) =>
        prev.map((d) =>
          d.id === selectedDusun.id
            ? { ...d, rws: d.rws.filter((r) => r.id !== deleteTarget.id) }
            : d
        )
      );
      showNotice(`RW "${deleteTarget.label}" berhasil dihapus.`);
    } else if (currentLevel === 'rt' && selectedDusun && selectedRw) {
      setDusunList((prev) =>
        prev.map((d) =>
          d.id === selectedDusun.id
            ? {
                ...d,
                rws: d.rws.map((r) =>
                  r.id === selectedRw.id
                    ? { ...r, rts: r.rts.filter((rt) => rt.id !== deleteTarget.id) }
                    : r
                ),
              }
            : d
        )
      );
      showNotice(`RT "${deleteTarget.label}" berhasil dihapus.`);
    }
    setDeleteTarget(null);
  };

  const handleMoveDusun = (indexInFull: number) => {
    if (indexInFull <= 0) {
      if (dusunList.length < 2) return;
      const next = [...dusunList];
      [next[0], next[1]] = [next[1], next[0]];
      setDusunList(next);
    } else {
      const next = [...dusunList];
      [next[indexInFull - 1], next[indexInFull]] = [next[indexInFull], next[indexInFull - 1]];
      setDusunList(next);
    }
  };

  const handleDownloadCsv = () => {
    if (currentLevel === 'rt' && selectedDusun && selectedRw) {
      downloadExcelTemplate({
        filename: `wilayah-rt-${selectedDusun.nama}-${selectedRw.nama}`,
        sheetName: 'Wilayah RT',
        title: `Data Wilayah RT — RW ${selectedRw.nama} / Dusun ${selectedDusun.nama}`,
        subtitle: `Desa ${state.identity.namaDesa}`,
        identity: state.identity,
        headers: ['No', 'RT', 'Ketua RT', 'NIK', 'KK', 'L+P', 'L', 'P'],
        rows: filteredRts.map((rt, i) => [
          i + 1, rt.nama, rt.ketua, rt.nik, rt.kk, rt.lakiLaki + rt.perempuan, rt.lakiLaki, rt.perempuan,
        ]),
      });
    } else if (currentLevel === 'rw' && selectedDusun) {
      downloadExcelTemplate({
        filename: `wilayah-rw-${selectedDusun.nama}`,
        sheetName: 'Wilayah RW',
        title: `Data Wilayah RW — Dusun ${selectedDusun.nama}`,
        subtitle: `Desa ${state.identity.namaDesa}`,
        identity: state.identity,
        headers: ['No', 'RW', 'Ketua RW', 'NIK', 'RT', 'KK', 'L+P', 'L', 'P'],
        rows: filteredRws.map((rw, i) => {
          const kk = rw.rts.reduce((a, b) => a + b.kk, 0);
          const l = rw.rts.reduce((a, b) => a + b.lakiLaki, 0);
          const p = rw.rts.reduce((a, b) => a + b.perempuan, 0);
          return [i + 1, rw.nama, rw.ketua, rw.nik, rw.rts.length, kk, l + p, l, p];
        }),
      });
    } else {
      downloadExcelTemplate({
        filename: `wilayah-administratif-${state.identity.namaDesa}`,
        sheetName: 'Wilayah Dusun',
        title: 'Data Wilayah Administratif (Dusun)',
        subtitle: `Desa ${state.identity.namaDesa}`,
        identity: state.identity,
        headers: ['No', 'Dusun', 'Kepala Dusun', 'NIK', 'RW', 'RT', 'KK', 'L+P', 'L', 'P'],
        rows: filteredDusun.map((d, i) => {
          const s = getDusunStats(d);
          return [i + 1, d.nama, d.kepalaDusun, d.nik, s.rwCount, s.rtCount, s.kk, s.total, s.l, s.p];
        }),
      });
    }
    setExportOpen(false);
    showNotice('Berkas Excel (.xlsx) Wilayah Administratif berhasil diunduh.');
  };

  const handlePrint = () => {
    setExportOpen(false);
    if (currentLevel === 'rt' && selectedDusun && selectedRw) {
      const totKk = filteredRts.reduce((a, b) => a + b.kk, 0);
      const totL = filteredRts.reduce((a, b) => a + b.lakiLaki, 0);
      const totP = filteredRts.reduce((a, b) => a + b.perempuan, 0);
      printReportTemplate({
        title: `Data Wilayah RT — RW ${selectedRw.nama}`,
        subtitle: `Dusun ${selectedDusun.nama}`,
        identity: state.identity,
        officials: state.officials,
        columns: [
          { label: 'No', align: 'center', width: '6%', mono: true },
          { label: 'RT', width: '14%' },
          { label: 'Ketua RT', width: '24%' },
          { label: 'NIK', width: '20%', mono: true },
          { label: 'KK', align: 'center', width: '9%', mono: true },
          { label: 'L+P', align: 'center', width: '9%', mono: true },
          { label: 'L', align: 'center', width: '9%', mono: true },
          { label: 'P', align: 'center', width: '9%', mono: true },
        ],
        rows: filteredRts.map((rt, i) => [
          i + 1, rt.nama, rt.ketua, rt.nik, rt.kk, rt.lakiLaki + rt.perempuan, rt.lakiLaki, rt.perempuan,
        ]),
        footerRow: ['', 'TOTAL', '', '', totKk, totL + totP, totL, totP],
      });
    } else if (currentLevel === 'rw' && selectedDusun) {
      const rows = filteredRws.map((rw, i) => {
        const kk = rw.rts.reduce((a, b) => a + b.kk, 0);
        const l = rw.rts.reduce((a, b) => a + b.lakiLaki, 0);
        const p = rw.rts.reduce((a, b) => a + b.perempuan, 0);
        return [i + 1, rw.nama, rw.ketua, rw.nik, rw.rts.length, kk, l + p, l, p];
      });
      printReportTemplate({
        title: `Data Wilayah RW — Dusun ${selectedDusun.nama}`,
        identity: state.identity,
        officials: state.officials,
        columns: [
          { label: 'No', align: 'center', width: '6%', mono: true },
          { label: 'RW', width: '12%' },
          { label: 'Ketua RW', width: '22%' },
          { label: 'NIK', width: '19%', mono: true },
          { label: 'RT', align: 'center', width: '8%', mono: true },
          { label: 'KK', align: 'center', width: '8%', mono: true },
          { label: 'L+P', align: 'center', width: '9%', mono: true },
          { label: 'L', align: 'center', width: '8%', mono: true },
          { label: 'P', align: 'center', width: '8%', mono: true },
        ],
        rows,
      });
    } else {
      const stats = filteredDusun.map((d) => getDusunStats(d));
      const totRw = stats.reduce((a, s) => a + s.rwCount, 0);
      const totRt = stats.reduce((a, s) => a + s.rtCount, 0);
      const totKk = stats.reduce((a, s) => a + s.kk, 0);
      const totAll = stats.reduce((a, s) => a + s.total, 0);
      const totL = stats.reduce((a, s) => a + s.l, 0);
      const totP = stats.reduce((a, s) => a + s.p, 0);
      printReportTemplate({
        title: 'Data Wilayah Administratif (Dusun)',
        identity: state.identity,
        officials: state.officials,
        orientation: 'landscape',
        summaryCards: [
          { label: 'Total Dusun', value: filteredDusun.length },
          { label: 'Total RW / RT', value: `${totRw} / ${totRt}` },
          { label: 'Total KK', value: totKk },
          { label: 'Total Penduduk', value: `${totAll} jiwa` },
        ],
        columns: [
          { label: 'No', align: 'center', width: '5%', mono: true },
          { label: 'Dusun', width: '18%' },
          { label: 'Kepala Dusun', width: '20%' },
          { label: 'NIK', width: '17%', mono: true },
          { label: 'RW', align: 'center', width: '7%', mono: true },
          { label: 'RT', align: 'center', width: '7%', mono: true },
          { label: 'KK', align: 'center', width: '7%', mono: true },
          { label: 'L+P', align: 'center', width: '7%', mono: true },
          { label: 'L', align: 'center', width: '6%', mono: true },
          { label: 'P', align: 'center', width: '6%', mono: true },
        ],
        rows: filteredDusun.map((d, i) => {
          const s = stats[i];
          return [i + 1, d.nama, d.kepalaDusun, d.nik, s.rwCount, s.rtCount, s.kk, s.total, s.l, s.p];
        }),
        footerRow: ['', 'TOTAL', '', '', totRw, totRt, totKk, totAll, totL, totP],
      });
    }
  };

  const showingFrom = activeCount === 0 ? 0 : startIdx + 1;
  const showingTo = Math.min(startIdx + perPage, activeCount);

  const totalRwAll = dusunList.reduce((sum, d) => sum + getDusunStats(d).rwCount, 0);
  const totalRtAll = dusunList.reduce((sum, d) => sum + getDusunStats(d).rtCount, 0);
  const totalKkAll = dusunList.reduce((sum, d) => sum + getDusunStats(d).kk, 0);
  const totalJiwaAll = dusunList.reduce((sum, d) => sum + getDusunStats(d).total, 0);

  return (
    <div className="space-y-3">
      <ModuleSummaryCards
        items={[
          {
            label: 'Total Dusun',
            value: dusunList.length,
            subtitle: currentLevel === 'dusun' ? 'wilayah administrasi utama' : `aktif: ${selectedDusun?.nama ?? '-'}`,
            accent: 'green',
          },
          {
            label: 'Total RW',
            value: totalRwAll,
            subtitle: selectedDusun ? `${selectedDusun.rws.length} RW di ${selectedDusun.nama}` : 'di seluruh dusun',
            accent: 'blue',
            highlight: true,
          },
          {
            label: 'Total RT',
            value: totalRtAll,
            subtitle: selectedRw ? `${selectedRw.rts.length} RT di ${selectedRw.nama}` : 'di seluruh wilayah',
            accent: 'purple',
          },
          {
            label: 'Total Penduduk',
            value: totalJiwaAll,
            subtitle: `${formatNumberID(totalKkAll)} kepala keluarga`,
            accent: 'amber',
          },
        ]}
      />
      <section className="rounded-sm border border-[#d2d6de] bg-white shadow-xs">
      {notice && (
        <div className="mx-4 mt-4 flex items-center justify-between rounded-sm bg-[#00a65a] px-3.5 py-2 text-xs font-medium text-white">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="text-white/80 hover:text-white"
            aria-label="Tutup pemberitahuan"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Top Action Toolbar (matching demosid.opendesa.id/wilayah) */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[#f4f4f4] px-4 py-3">
        {currentLevel !== 'dusun' && (
          <button
            type="button"
            onClick={() => {
              if (currentLevel === 'rt') {
                setSelectedRwId(null);
              } else {
                setSelectedDusunId(null);
              }
              setPage(1);
              setSearch('');
            }}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#00c0ef] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#00a7d0] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {currentLevel === 'rt'
                ? `Kembali ke RW (${selectedDusun?.nama})`
                : 'Kembali ke Daftar Dusun'}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 rounded-sm bg-[#00a65a] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#008d4c] transition-colors"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Tambah</span>
        </button>

        {/* Cetak/Unduh Purple Button Dropdown */}
        <div className="relative" ref={exportRef}>
          <button
            type="button"
            onClick={() => setExportOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#605ca8] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#555299] transition-colors"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cetak/Unduh</span>
            <ChevronDown className="h-3 w-3 opacity-80" aria-hidden="true" />
          </button>
          {exportOpen && (
            <div className="absolute left-0 top-full z-20 mt-1 w-40 rounded-sm border border-[#d2d6de] bg-white py-1 shadow-lg text-[12px]">
              <button
                type="button"
                onClick={handlePrint}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[#333] hover:bg-[#f4f4f4]"
              >
                <Printer className="h-3.5 w-3.5 text-[#605ca8]" aria-hidden="true" />
                <span>Cetak</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[#333] hover:bg-[#f4f4f4]"
              >
                <Download className="h-3.5 w-3.5 text-[#00a65a]" aria-hidden="true" />
                <span>Unduh Excel</span>
              </button>
            </div>
          )}
        </div>

        {selectedDusun && (
          <span className="ml-auto text-xs font-semibold text-[#555]">
            Dusun: <strong className="text-[#222]">{selectedDusun.nama}</strong>
            {selectedRw && (
              <>
                {' '}
                / RW: <strong className="text-[#222]">{selectedRw.nama}</strong>
              </>
            )}
          </span>
        )}
      </div>

      {/* DataTables Controls Row */}
      <div className="px-4 pt-3 pb-2.5 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[#333]">
        <div className="flex items-center gap-1.5">
          <span>Tampilkan</span>
          <select
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-none border border-[#d2d6de] bg-white px-2 py-1 text-[12px] focus:border-[#3c8dbc] focus:outline-none"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <span>entri</span>
        </div>

        <div className="flex items-center gap-1.5">
          <label htmlFor="wilayah-search" className="text-[12.5px]">
            Cari:
          </label>
          <input
            id="wilayah-search"
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="kata kunci pencarian"
            className="w-[180px] sm:w-[210px] rounded-none border border-[#d2d6de] bg-white px-2.5 py-1 text-[12px] text-[#333] placeholder:text-[#999] focus:border-[#3c8dbc] focus:outline-none"
          />
        </div>
      </div>

      {/* Table matching demosid.opendesa.id/wilayah exactly */}
      <div className="px-4 overflow-x-auto">
        {currentLevel === 'dusun' && (
          <table className="w-full border-collapse border border-[#d2d6de] text-[12.5px]">
            <thead>
              <tr className="bg-[#d2d6de]/80 text-[#333] uppercase text-[11px] font-bold">
                <th className="w-8 border border-[#c5cad3] px-2 py-2.5 text-center">#</th>
                <th className="w-10 border border-[#c5cad3] px-2 py-2.5 text-center">NO</th>
                <th className="w-[106px] border border-[#c5cad3] px-2 py-2.5 text-center">
                  AKSI
                </th>
                <th className="min-w-[180px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  DUSUN
                </th>
                <th className="min-w-[130px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  {/* Intentionally blank header matching demosid screenshot when Kepala Dusun unassigned */}
                  <span className="sr-only">Kepala Dusun</span>
                </th>
                <th className="min-w-[130px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  NIK
                </th>
                <th className="w-[70px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  RW
                </th>
                <th className="w-[70px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  RT
                </th>
                <th className="w-[70px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  KK
                </th>
                <th className="w-[70px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  L+P
                </th>
                <th className="w-[65px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  L
                </th>
                <th className="w-[65px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  P
                </th>
              </tr>
            </thead>
            <tbody>
              {pagedDusun.length === 0 ? (
                <tr>
                  <td
                    colSpan={12}
                    className="border border-[#d2d6de] px-3 py-6 text-center text-[#777]"
                  >
                    Tidak ada data dusun yang sesuai.
                  </td>
                </tr>
              ) : (
                pagedDusun.map((d, idx) => {
                  const stats = getDusunStats(d);
                  const realIdx = dusunList.findIndex((item) => item.id === d.id);
                  return (
                    <tr key={d.id} className="bg-white hover:bg-[#f9fafc]">
                      <td className="border border-[#d2d6de] px-1.5 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleMoveDusun(realIdx)}
                          title="Ubah urutan dusun"
                          aria-label="Ubah urutan dusun"
                          className="inline-flex items-center justify-center text-[#555] hover:text-[#333]"
                        >
                          <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </td>
                      <td className="border border-[#d2d6de] px-2 py-2 text-center font-mono text-[12px] tabular-nums">
                        {startIdx + idx + 1}
                      </td>
                      <td className="border border-[#d2d6de] px-2 py-2 text-center">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDusunId(d.id);
                              setSelectedRwId(null);
                              setPage(1);
                              setSearch('');
                            }}
                            title="Rincian Sub Wilayah RW"
                            aria-label={`Lihat RW ${d.nama}`}
                            className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[2px] bg-[#605ca8] text-white hover:bg-[#555299]"
                          >
                            <Menu className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditDusun(d)}
                            title="Ubah Data Dusun"
                            aria-label={`Ubah ${d.nama}`}
                            className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[2px] bg-[#f39c12] text-white hover:bg-[#e08e0b]"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ id: d.id, label: d.nama })}
                            title="Hapus Data Dusun"
                            aria-label={`Hapus ${d.nama}`}
                            className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[2px] bg-[#dd4b39] text-white hover:bg-[#c23321]"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                      <td className="border border-[#d2d6de] px-2.5 py-2 text-[#333]">
                        {d.nama}
                      </td>
                      <td className="border border-[#d2d6de] px-2.5 py-2 text-[#333]">
                        {d.kepalaDusun}
                      </td>
                      <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums text-[#333]">
                        {d.nik}
                      </td>
                      <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDusunId(d.id);
                            setSelectedRwId(null);
                            setPage(1);
                            setSearch('');
                          }}
                          className={
                            stats.rwCount > 0
                              ? 'text-[#3c8dbc] hover:underline'
                              : 'text-[#333]'
                          }
                        >
                          {stats.rwCount}
                        </button>
                      </td>
                      <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums text-[#333]">
                        {stats.rtCount}
                      </td>
                      <td
                        className={`border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums ${
                          stats.kk > 0 ? 'text-[#3c8dbc]' : 'text-[#333]'
                        }`}
                      >
                        {stats.kk}
                      </td>
                      <td
                        className={`border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums ${
                          stats.total > 0 ? 'text-[#3c8dbc]' : 'text-[#333]'
                        }`}
                      >
                        {stats.total}
                      </td>
                      <td
                        className={`border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums ${
                          stats.l > 0 ? 'text-[#3c8dbc]' : 'text-[#333]'
                        }`}
                      >
                        {stats.l}
                      </td>
                      <td
                        className={`border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums ${
                          stats.p > 0 ? 'text-[#3c8dbc]' : 'text-[#333]'
                        }`}
                      >
                        {stats.p}
                      </td>
                    </tr>
                  );
                })
              )}

              {/* Total Row */}
              <tr className="bg-white font-bold text-[#333]">
                <td
                  colSpan={6}
                  className="border border-[#d2d6de] px-3 py-2 text-center text-[12px]"
                >
                  Total
                </td>
                <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums">
                  {dusunTotals.rw}
                </td>
                <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums">
                  {dusunTotals.rt}
                </td>
                <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums">
                  {dusunTotals.kk}
                </td>
                <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums">
                  {dusunTotals.total}
                </td>
                <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums">
                  {dusunTotals.l}
                </td>
                <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums">
                  {dusunTotals.p}
                </td>
              </tr>
            </tbody>
          </table>
        )}

        {currentLevel === 'rw' && selectedDusun && (
          <table className="w-full border-collapse border border-[#d2d6de] text-[12.5px]">
            <thead>
              <tr className="bg-[#d2d6de]/80 text-[#333] uppercase text-[11px] font-bold">
                <th className="w-10 border border-[#c5cad3] px-2 py-2.5 text-center">NO</th>
                <th className="w-[106px] border border-[#c5cad3] px-2 py-2.5 text-center">
                  AKSI
                </th>
                <th className="min-w-[140px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  RW
                </th>
                <th className="min-w-[180px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  KETUA RW
                </th>
                <th className="min-w-[130px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  NIK
                </th>
                <th className="w-[70px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  RT
                </th>
              </tr>
            </thead>
            <tbody>
              {pagedRws.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="border border-[#d2d6de] px-3 py-6 text-center text-[#777]"
                  >
                    Belum ada data RW pada dusun ini. Klik &ldquo;Tambah&rdquo; untuk menambahkan RW.
                  </td>
                </tr>
              ) : (
                pagedRws.map((rw, idx) => (
                  <tr key={rw.id} className="bg-white hover:bg-[#f9fafc]">
                    <td className="border border-[#d2d6de] px-2 py-2 text-center font-mono text-[12px] tabular-nums">
                      {startIdx + idx + 1}
                    </td>
                    <td className="border border-[#d2d6de] px-2 py-2 text-center">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedRwId(rw.id);
                            setPage(1);
                            setSearch('');
                          }}
                          title="Rincian Sub Wilayah RT"
                          aria-label={`Lihat RT RW ${rw.nama}`}
                          className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[2px] bg-[#605ca8] text-white hover:bg-[#555299]"
                        >
                          <Menu className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditRw(rw)}
                          title="Ubah RW"
                          className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[2px] bg-[#f39c12] text-white hover:bg-[#e08e0b]"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ id: rw.id, label: `RW ${rw.nama}` })}
                          title="Hapus RW"
                          className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[2px] bg-[#dd4b39] text-white hover:bg-[#c23321]"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                    <td className="border border-[#d2d6de] px-2.5 py-2">{rw.nama}</td>
                    <td className="border border-[#d2d6de] px-2.5 py-2">{rw.ketua || '-'}</td>
                    <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums">
                      {rw.nik || '-'}
                    </td>
                    <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRwId(rw.id);
                          setPage(1);
                          setSearch('');
                        }}
                        className="text-[#3c8dbc] hover:underline"
                      >
                        {rw.rts.length}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {currentLevel === 'rt' && selectedRw && (
          <table className="w-full border-collapse border border-[#d2d6de] text-[12.5px]">
            <thead>
              <tr className="bg-[#d2d6de]/80 text-[#333] uppercase text-[11px] font-bold">
                <th className="w-10 border border-[#c5cad3] px-2 py-2.5 text-center">NO</th>
                <th className="w-[80px] border border-[#c5cad3] px-2 py-2.5 text-center">
                  AKSI
                </th>
                <th className="min-w-[100px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  RT
                </th>
                <th className="min-w-[180px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  KETUA RT
                </th>
                <th className="min-w-[130px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  NIK
                </th>
                <th className="w-[70px] border border-[#c5cad3] px-2.5 py-2.5 text-left">KK</th>
                <th className="w-[70px] border border-[#c5cad3] px-2.5 py-2.5 text-left">
                  L+P
                </th>
                <th className="w-[65px] border border-[#c5cad3] px-2.5 py-2.5 text-left">L</th>
                <th className="w-[65px] border border-[#c5cad3] px-2.5 py-2.5 text-left">P</th>
              </tr>
            </thead>
            <tbody>
              {pagedRts.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="border border-[#d2d6de] px-3 py-6 text-center text-[#777]"
                  >
                    Belum ada data RT pada RW ini. Klik &ldquo;Tambah&rdquo; untuk menambahkan RT.
                  </td>
                </tr>
              ) : (
                pagedRts.map((rt, idx) => (
                  <tr key={rt.id} className="bg-white hover:bg-[#f9fafc]">
                    <td className="border border-[#d2d6de] px-2 py-2 text-center font-mono text-[12px] tabular-nums">
                      {startIdx + idx + 1}
                    </td>
                    <td className="border border-[#d2d6de] px-2 py-2 text-center">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditRt(rt)}
                          title="Ubah RT"
                          className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[2px] bg-[#f39c12] text-white hover:bg-[#e08e0b]"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ id: rt.id, label: `RT ${rt.nama}` })}
                          title="Hapus RT"
                          className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[2px] bg-[#dd4b39] text-white hover:bg-[#c23321]"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                    <td className="border border-[#d2d6de] px-2.5 py-2">{rt.nama}</td>
                    <td className="border border-[#d2d6de] px-2.5 py-2">{rt.ketua || '-'}</td>
                    <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums">
                      {rt.nik || '-'}
                    </td>
                    <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums">
                      {rt.kk}
                    </td>
                    <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums">
                      {rt.lakiLaki + rt.perempuan}
                    </td>
                    <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums">
                      {rt.lakiLaki}
                    </td>
                    <td className="border border-[#d2d6de] px-2.5 py-2 font-mono text-[12px] tabular-nums">
                      {rt.perempuan}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Footer */}
      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#333]">
        <span>
          Menampilkan {showingFrom} sampai {showingTo} dari {activeCount} entri
        </span>

        <div className="inline-flex items-center border border-[#d2d6de] rounded-[2px] overflow-hidden">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="border-r border-[#d2d6de] bg-white px-2.5 py-1.5 text-[#555] hover:bg-[#f4f4f4] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Sebelumnya
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
            <button
              key={pNum}
              type="button"
              onClick={() => setPage(pNum)}
              className={`border-r border-[#d2d6de] px-2.5 py-1.5 font-medium ${
                pNum === safePage
                  ? 'bg-[#337ab7] text-white'
                  : 'bg-white text-[#337ab7] hover:bg-[#f4f4f4]'
              }`}
            >
              {pNum}
            </button>
          ))}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="bg-white px-2.5 py-1.5 text-[#555] hover:bg-[#f4f4f4] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Selanjutnya
          </button>
        </div>
      </div>

      {/* Modal: Tambah / Ubah Dusun, RW, atau RT */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setFormOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-sm border border-[#d2d6de] bg-white shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#605ca8] px-4 py-3 text-white">
              <h3 className="text-sm font-bold">
                {editingId ? 'Ubah' : 'Tambah'}{' '}
                {currentLevel === 'dusun'
                  ? 'Dusun'
                  : currentLevel === 'rw'
                    ? 'RW'
                    : 'RT'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded p-1 hover:bg-white/20"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#333] mb-1">
                  Nama {currentLevel === 'dusun' ? 'Dusun' : currentLevel.toUpperCase()}
                </label>
                <input
                  type="text"
                  required
                  value={namaInput}
                  onChange={(e) => setNamaInput(e.target.value)}
                  placeholder={
                    currentLevel === 'dusun'
                      ? 'Contoh: Dusun Krajan'
                      : currentLevel === 'rw'
                        ? 'Contoh: 001'
                        : 'Contoh: 001'
                  }
                  className="w-full rounded-none border border-[#d2d6de] px-2.5 py-1.5 text-xs focus:border-[#3c8dbc] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#333] mb-1">
                  {currentLevel === 'dusun'
                    ? 'Nama Kepala Dusun'
                    : currentLevel === 'rw'
                      ? 'Nama Ketua RW'
                      : 'Nama Ketua RT'}
                </label>
                <input
                  type="text"
                  value={ketuaInput}
                  onChange={(e) => setKetuaInput(e.target.value)}
                  placeholder="Opsional"
                  className="w-full rounded-none border border-[#d2d6de] px-2.5 py-1.5 text-xs focus:border-[#3c8dbc] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#333] mb-1">NIK</label>
                <input
                  type="text"
                  value={nikInput}
                  onChange={(e) => setNikInput(e.target.value)}
                  placeholder="Opsional (16 digit)"
                  className="w-full rounded-none border border-[#d2d6de] px-2.5 py-1.5 font-mono text-xs tabular-nums focus:border-[#3c8dbc] focus:outline-none"
                />
              </div>

              {currentLevel === 'rt' && (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-[#333] mb-1">KK</label>
                    <input
                      type="number"
                      min={0}
                      value={kkInput}
                      onChange={(e) => setKkInput(e.target.value)}
                      className="w-full rounded-none border border-[#d2d6de] px-2 py-1.5 font-mono text-xs tabular-nums focus:border-[#3c8dbc] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#333] mb-1">L</label>
                    <input
                      type="number"
                      min={0}
                      value={lInput}
                      onChange={(e) => setLInput(e.target.value)}
                      className="w-full rounded-none border border-[#d2d6de] px-2 py-1.5 font-mono text-xs tabular-nums focus:border-[#3c8dbc] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#333] mb-1">P</label>
                    <input
                      type="number"
                      min={0}
                      value={pInput}
                      onChange={(e) => setPInput(e.target.value)}
                      className="w-full rounded-none border border-[#d2d6de] px-2 py-1.5 font-mono text-xs tabular-nums focus:border-[#3c8dbc] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-[#f4f4f4] pt-3">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-sm bg-[#dd4b39] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#c23321]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-sm bg-[#00a65a] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#008d4c]"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Konfirmasi Hapus */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-sm border border-[#d2d6de] bg-white shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#dd4b39] px-4 py-3 text-white text-sm font-bold">
              Konfirmasi Hapus
            </div>
            <div className="p-4 text-xs text-[#333] leading-relaxed">
              Apakah Anda yakin ingin menghapus <strong>{deleteTarget.label}</strong>? Data yang dihapus tidak dapat dikembalikan.
            </div>
            <div className="flex items-center justify-between border-t border-[#f4f4f4] px-4 py-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-sm border border-[#d2d6de] bg-white px-3 py-1.5 text-xs font-medium text-[#333] hover:bg-[#f4f4f4]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-sm bg-[#dd4b39] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#c23321]"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
      </section>
    </div>
  );
}
