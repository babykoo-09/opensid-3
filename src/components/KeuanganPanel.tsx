import { type ChangeEvent, type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  Pencil,
  Plus,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { recordSidebarUpdate } from '../utils/sidebarNotifications';
import { usePortal } from '../context/PortalContext';
import { ModuleSummaryCards } from './ModuleSummaryCards';
import { downloadExcelTemplate } from '../utils/exportTemplate';

const STORAGE_MANUAL_KEY = 'opensid_keuangan_manual_v1';
const STORAGE_DOCS_KEY = 'opensid_keuangan_apbdes_docs_v1';

export type KeuanganJenis = 'Pendapatan' | 'Belanja' | 'Pembiayaan';

export interface KeuanganManualItem {
  id: string;
  tahun: number;
  jenis: KeuanganJenis;
  kode: string;
  uraian: string;
  anggaran: number;
  realisasi: number;
}

export interface ApbdesDocumentItem {
  id: string;
  judul: string;
  tahun: number;
  semester: 'Semester 1' | 'Semester 2' | 'Tahunan';
  tanggalTerbit: string;
  tanggalUpload?: string;
  tanggalKirim?: string;
  namaFile?: string;
  fileDataUrl?: string;
  status: 'Aktif' | 'Tidak Aktif';
}

const DEFAULT_YEARS = [2026, 2025, 2024, 2023];

const STANDARD_TEMPLATE_ITEMS: Omit<KeuanganManualItem, 'id' | 'tahun'>[] = [
  { jenis: 'Pendapatan', kode: '4.1.1', uraian: 'Hasil Usaha Desa', anggaran: 0, realisasi: 0 },
  { jenis: 'Pendapatan', kode: '4.1.2', uraian: 'Hasil Aset Desa', anggaran: 0, realisasi: 0 },
  { jenis: 'Pendapatan', kode: '4.2.1', uraian: 'Dana Desa (DD)', anggaran: 0, realisasi: 0 },
  { jenis: 'Pendapatan', kode: '4.2.2', uraian: 'Alokasi Dana Desa (ADD)', anggaran: 0, realisasi: 0 },
  { jenis: 'Pendapatan', kode: '4.2.3', uraian: 'Bagi Hasil Pajak & Retribusi', anggaran: 0, realisasi: 0 },
  { jenis: 'Belanja', kode: '5.1', uraian: 'Bidang Penyelenggaraan Pemerintahan Desa', anggaran: 0, realisasi: 0 },
  { jenis: 'Belanja', kode: '5.2', uraian: 'Bidang Pelaksanaan Pembangunan Desa', anggaran: 0, realisasi: 0 },
  { jenis: 'Belanja', kode: '5.3', uraian: 'Bidang Pembinaan Kemasyarakatan', anggaran: 0, realisasi: 0 },
  { jenis: 'Belanja', kode: '5.4', uraian: 'Bidang Pemberdayaan Masyarakat', anggaran: 0, realisasi: 0 },
  { jenis: 'Belanja', kode: '5.5', uraian: 'Bidang Penanggulangan Bencana, Darurat dan Mendesak', anggaran: 0, realisasi: 0 },
  { jenis: 'Pembiayaan', kode: '6.1', uraian: 'Penerimaan Pembiayaan (SiLPA Tahun Sebelumnya)', anggaran: 0, realisasi: 0 },
  { jenis: 'Pembiayaan', kode: '6.2', uraian: 'Pengeluaran Pembiayaan', anggaran: 0, realisasi: 0 },
];

const SEED_MANUAL: KeuanganManualItem[] = [
  { id: 'km-1', tahun: 2026, jenis: 'Pendapatan', kode: '4.1.1', uraian: 'Hasil Usaha Desa (BUMDes)', anggaran: 45000000, realisasi: 41200000 },
  { id: 'km-2', tahun: 2026, jenis: 'Pendapatan', kode: '4.1.2', uraian: 'Hasil Aset Desa', anggaran: 40000000, realisasi: 37200000 },
  { id: 'km-3', tahun: 2026, jenis: 'Pendapatan', kode: '4.2.1', uraian: 'Dana Desa (DD)', anggaran: 942000000, realisasi: 865500000 },
  { id: 'km-4', tahun: 2026, jenis: 'Pendapatan', kode: '4.2.2', uraian: 'Alokasi Dana Desa (ADD)', anggaran: 418000000, realisasi: 418000000 },
  { id: 'km-5', tahun: 2026, jenis: 'Pendapatan', kode: '4.2.3', uraian: 'Bagi Hasil Pajak & Retribusi (BHPR)', anggaran: 76000000, realisasi: 64800000 },
  { id: 'km-6', tahun: 2026, jenis: 'Belanja', kode: '5.1', uraian: 'Bidang Penyelenggaraan Pemerintahan Desa', anggaran: 485000000, realisasi: 441000000 },
  { id: 'km-7', tahun: 2026, jenis: 'Belanja', kode: '5.2', uraian: 'Bidang Pelaksanaan Pembangunan Desa', anggaran: 640000000, realisasi: 592300000 },
  { id: 'km-8', tahun: 2026, jenis: 'Belanja', kode: '5.3', uraian: 'Bidang Pembinaan Kemasyarakatan', anggaran: 145000000, realisasi: 118500000 },
  { id: 'km-9', tahun: 2026, jenis: 'Belanja', kode: '5.4', uraian: 'Bidang Pemberdayaan Masyarakat', anggaran: 162000000, realisasi: 132000000 },
  { id: 'km-10', tahun: 2026, jenis: 'Belanja', kode: '5.5', uraian: 'Bidang Penanggulangan Bencana & Darurat', anggaran: 78000000, realisasi: 54000000 },
  { id: 'km-11', tahun: 2026, jenis: 'Pembiayaan', kode: '6.1', uraian: 'Penerimaan Pembiayaan (SiLPA Tahun Sebelumnya)', anggaran: 52000000, realisasi: 52000000 },
  { id: 'km-12', tahun: 2026, jenis: 'Pembiayaan', kode: '6.2', uraian: 'Pengeluaran Pembiayaan (Penyertaan Modal BUMDes)', anggaran: 35000000, realisasi: 35000000 },
  { id: 'km-13', tahun: 2025, jenis: 'Pendapatan', kode: '4.2.1', uraian: 'Dana Desa (DD)', anggaran: 895000000, realisasi: 895000000 },
  { id: 'km-14', tahun: 2025, jenis: 'Belanja', kode: '5.2', uraian: 'Bidang Pelaksanaan Pembangunan Desa', anggaran: 560000000, realisasi: 548200000 },
];

const SEED_DOCS: ApbdesDocumentItem[] = [
  {
    id: 'doc-1',
    judul: 'Laporan Realisasi Pelaksanaan APBDes Semester I 2026',
    tahun: 2026,
    semester: 'Semester 1',
    tanggalTerbit: '2026-07-15',
    tanggalUpload: '2026-07-15',
    tanggalKirim: '2026-07-18',
    status: 'Aktif',
  },
  {
    id: 'doc-2',
    judul: 'Laporan Akhir Realisasi APBDes Tahun Anggaran 2025',
    tahun: 2025,
    semester: 'Tahunan',
    tanggalTerbit: '2026-01-20',
    tanggalUpload: '2026-01-20',
    status: 'Aktif',
  },
];

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatRp(val: number): string {
  const abs = Math.abs(Math.round(val)).toLocaleString('id-ID');
  return val < 0 ? `(Rp ${abs})` : `Rp ${abs}`;
}

function formatDisplayDate(iso?: string): string {
  if (!iso) return '-';
  const parts = iso.slice(0, 10).split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function inferJenisFromKode(kode: string, fallback: KeuanganJenis = 'Pendapatan'): KeuanganJenis {
  const trimmed = kode.trim();
  if (trimmed.startsWith('4')) return 'Pendapatan';
  if (trimmed.startsWith('5')) return 'Belanja';
  if (trimmed.startsWith('6')) return 'Pembiayaan';
  return fallback;
}

function parseNumber(val: unknown): number {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  const cleaned = String(val ?? '')
    .replace(/rp/gi, '')
    .replace(/\./g, '')
    .replace(/,/g, '.')
    .replace(/[^0-9.-]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

type DocSortKey = 'judul' | 'semester' | 'tahun' | 'tanggalUpload' | 'tanggalKirim';
type ManualSortKey = 'kode' | 'uraian' | 'anggaran' | 'realisasi';
type SortDir = 'asc' | 'desc';

interface SortHeaderProps {
  label: string;
  active: boolean;
  dir: SortDir;
  onClick: () => void;
  align?: 'left' | 'center' | 'right';
}

function SortHeader({ label, active, dir, onClick, align = 'left' }: SortHeaderProps) {
  const justify =
    align === 'center' ? 'justify-center' : align === 'right' ? 'justify-end' : 'justify-between';
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-1.5 font-bold text-[#333333] hover:text-slate-950 ${justify}`}
    >
      <span>{label}</span>
      {active ? (
        dir === 'asc' ? (
          <ArrowUp className="h-3 w-3 shrink-0 text-[#3c8dbc]" aria-hidden="true" />
        ) : (
          <ArrowDown className="h-3 w-3 shrink-0 text-[#3c8dbc]" aria-hidden="true" />
        )
      ) : (
        <ArrowUpDown className="h-3 w-3 shrink-0 text-slate-500/70" aria-hidden="true" />
      )}
    </button>
  );
}

interface KeuanganPanelProps {
  mode: 'manual' | 'apbdes';
  onNotify: (msg: string) => void;
}

export function KeuanganPanel({ mode, onNotify }: KeuanganPanelProps) {
  const { state } = usePortal();
  const [items, setItems] = useState<KeuanganManualItem[]>(() =>
    readJson(STORAGE_MANUAL_KEY, SEED_MANUAL)
  );
  const [docs, setDocs] = useState<ApbdesDocumentItem[]>(() =>
    readJson(STORAGE_DOCS_KEY, SEED_DOCS).map((d) => ({
      ...d,
      tanggalUpload: d.tanggalUpload || d.tanggalTerbit || getTodayIso(),
    }))
  );

  // === APBDes state ===
  const [docYearFilter, setDocYearFilter] = useState<string>('');
  const [docSearch, setDocSearch] = useState('');
  const [docPageSize, setDocPageSize] = useState<number>(10);
  const [docPage, setDocPage] = useState<number>(1);
  const [docSortKey, setDocSortKey] = useState<DocSortKey>('tanggalUpload');
  const [docSortDir, setDocSortDir] = useState<SortDir>('desc');
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<ApbdesDocumentItem | null>(null);
  const [docForm, setDocForm] = useState<{
    judul: string;
    tahun: number;
    semester: ApbdesDocumentItem['semester'];
    tanggalUpload: string;
    namaFile: string;
    fileDataUrl: string;
    status: ApbdesDocumentItem['status'];
  }>({
    judul: '',
    tahun: 2026,
    semester: 'Semester 1',
    tanggalUpload: getTodayIso(),
    namaFile: '',
    fileDataUrl: '',
    status: 'Aktif',
  });

  // === Manual state ===
  const [manualJenisFilter, setManualJenisFilter] = useState<string>('');
  const [manualYearFilter, setManualYearFilter] = useState<string>('');
  const [manualSearch, setManualSearch] = useState('');
  const [manualSortKey, setManualSortKey] = useState<ManualSortKey>('kode');
  const [manualSortDir, setManualSortDir] = useState<SortDir>('asc');
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [manualModalTab, setManualModalTab] = useState<'single' | 'template'>('single');
  const [editingItem, setEditingItem] = useState<KeuanganManualItem | null>(null);
  const [templateYear, setTemplateYear] = useState<number>(2026);
  const [manualForm, setManualForm] = useState<Omit<KeuanganManualItem, 'id'>>({
    tahun: 2026,
    jenis: 'Pendapatan',
    kode: '4.1.1',
    uraian: '',
    anggaran: 0,
    realisasi: 0,
  });

  // === Impor modal state ===
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importYear, setImportYear] = useState<number>(2026);
  const [importPreview, setImportPreview] = useState<Omit<KeuanganManualItem, 'id'>[]>([]);
  const [importFileName, setImportFileName] = useState('');
  const [importError, setImportError] = useState('');
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const docFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_MANUAL_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_DOCS_KEY, JSON.stringify(docs));
    } catch {
      // Ignore storage quota errors
    }
  }, [docs]);

  // Reset pagination/selection when filters change
  useEffect(() => {
    setDocPage(1);
    setSelectedDocIds([]);
  }, [docYearFilter, docSearch, docPageSize]);

  const availableDocYears = useMemo(() => {
    const set = new Set<number>(DEFAULT_YEARS);
    docs.forEach((d) => set.add(d.tahun));
    return Array.from(set).sort((a, b) => b - a);
  }, [docs]);

  const availableManualYears = useMemo(() => {
    const set = new Set<number>(DEFAULT_YEARS);
    items.forEach((i) => set.add(i.tahun));
    return Array.from(set).sort((a, b) => b - a);
  }, [items]);

  // === APBDes filtered & sorted ===
  const filteredDocs = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    const list = docs.filter((d) => {
      if (docYearFilter && String(d.tahun) !== docYearFilter) return false;
      if (!q) return true;
      return (
        d.judul.toLowerCase().includes(q) ||
        d.semester.toLowerCase().includes(q) ||
        String(d.tahun).includes(q) ||
        (d.tanggalUpload ?? d.tanggalTerbit ?? '').toLowerCase().includes(q) ||
        (d.tanggalKirim ?? '').toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      const mul = docSortDir === 'asc' ? 1 : -1;
      if (docSortKey === 'tahun') return (a.tahun - b.tahun) * mul;
      const valA =
        docSortKey === 'tanggalUpload'
          ? a.tanggalUpload || a.tanggalTerbit || ''
          : docSortKey === 'tanggalKirim'
            ? a.tanggalKirim || ''
            : String(a[docSortKey] ?? '');
      const valB =
        docSortKey === 'tanggalUpload'
          ? b.tanggalUpload || b.tanggalTerbit || ''
          : docSortKey === 'tanggalKirim'
            ? b.tanggalKirim || ''
            : String(b[docSortKey] ?? '');
      return valA.localeCompare(valB, 'id') * mul;
    });
  }, [docs, docYearFilter, docSearch, docSortKey, docSortDir]);

  const docTotalPages = Math.max(1, Math.ceil(filteredDocs.length / docPageSize));
  const safeDocPage = Math.min(docPage, docTotalPages);
  const paginatedDocs = useMemo(() => {
    const start = (safeDocPage - 1) * docPageSize;
    return filteredDocs.slice(start, start + docPageSize);
  }, [filteredDocs, safeDocPage, docPageSize]);

  const allVisibleDocsSelected =
    paginatedDocs.length > 0 && paginatedDocs.every((d) => selectedDocIds.includes(d.id));

  const toggleDocSort = (key: DocSortKey) => {
    if (docSortKey === key) {
      setDocSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setDocSortKey(key);
      setDocSortDir('asc');
    }
  };

  const toggleSelectAllDocs = () => {
    if (allVisibleDocsSelected) {
      const visibleIds = new Set(paginatedDocs.map((d) => d.id));
      setSelectedDocIds((prev) => prev.filter((id) => !visibleIds.has(id)));
    } else {
      const merged = new Set([...selectedDocIds, ...paginatedDocs.map((d) => d.id)]);
      setSelectedDocIds(Array.from(merged));
    }
  };

  const toggleSelectDoc = (id: string) => {
    setSelectedDocIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const openAddDoc = () => {
    setEditingDoc(null);
    const yr = docYearFilter ? Number(docYearFilter) : 2026;
    setDocForm({
      judul: '',
      tahun: yr,
      semester: 'Semester 1',
      tanggalUpload: getTodayIso(),
      namaFile: '',
      fileDataUrl: '',
      status: 'Aktif',
    });
    setDocModalOpen(true);
  };

  const openEditDoc = (doc: ApbdesDocumentItem) => {
    setEditingDoc(doc);
    setDocForm({
      judul: doc.judul,
      tahun: doc.tahun,
      semester: doc.semester,
      tanggalUpload: doc.tanggalUpload || doc.tanggalTerbit || getTodayIso(),
      namaFile: doc.namaFile || '',
      fileDataUrl: doc.fileDataUrl || '',
      status: doc.status,
    });
    setDocModalOpen(true);
  };

  const handleDocFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      onNotify('Ukuran file maksimal 3 MB agar dapat disimpan secara lokal.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDocForm((prev) => ({
        ...prev,
        namaFile: file.name,
        fileDataUrl: typeof reader.result === 'string' ? reader.result : '',
      }));
    };
    reader.readAsDataURL(file);
  };

  const submitDoc = (e: FormEvent) => {
    e.preventDefault();
    if (!docForm.judul.trim()) return;
    if (editingDoc) {
      setDocs((prev) =>
        prev.map((d) =>
          d.id === editingDoc.id
            ? {
                ...d,
                judul: docForm.judul.trim(),
                tahun: docForm.tahun,
                semester: docForm.semester,
                tanggalTerbit: docForm.tanggalUpload,
                tanggalUpload: docForm.tanggalUpload,
                namaFile: docForm.namaFile || undefined,
                fileDataUrl: docForm.fileDataUrl || undefined,
                status: docForm.status,
              }
            : d
        )
      );
      onNotify(`Laporan APBDes "${docForm.judul.trim()}" diperbarui.`);
    } else {
      const next: ApbdesDocumentItem = {
        id: `doc-${Date.now()}`,
        judul: docForm.judul.trim(),
        tahun: docForm.tahun,
        semester: docForm.semester,
        tanggalTerbit: docForm.tanggalUpload,
        tanggalUpload: docForm.tanggalUpload,
        namaFile: docForm.namaFile || undefined,
        fileDataUrl: docForm.fileDataUrl || undefined,
        status: docForm.status,
      };
      setDocs((prev) => [next, ...prev]);
      onNotify(`Laporan APBDes "${next.judul}" ditambahkan.`);
    }
    recordSidebarUpdate('keuangan', 'laporan-apbdes');
    setDocModalOpen(false);
  };

  const deleteSelectedDocs = () => {
    if (selectedDocIds.length === 0) return;
    const idSet = new Set(selectedDocIds);
    setDocs((prev) => prev.filter((d) => !idSet.has(d.id)));
    recordSidebarUpdate('keuangan', 'laporan-apbdes');
    onNotify(`${selectedDocIds.length} laporan APBDes berhasil dihapus.`);
    setSelectedDocIds([]);
  };

  const sendSelectedDocsToOpenDk = () => {
    if (selectedDocIds.length === 0) return;
    const idSet = new Set(selectedDocIds);
    const today = getTodayIso();
    setDocs((prev) =>
      prev.map((d) => (idSet.has(d.id) ? { ...d, tanggalKirim: today } : d))
    );
    recordSidebarUpdate('keuangan', 'laporan-apbdes');
    onNotify(`${selectedDocIds.length} laporan APBDes berhasil dikirim ke OpenDK.`);
    setSelectedDocIds([]);
  };

  const sendSingleDocToOpenDk = (doc: ApbdesDocumentItem) => {
    const today = getTodayIso();
    setDocs((prev) =>
      prev.map((d) => (d.id === doc.id ? { ...d, tanggalKirim: today } : d))
    );
    recordSidebarUpdate('keuangan', 'laporan-apbdes');
    onNotify(`"${doc.judul}" berhasil dikirim ke OpenDK.`);
  };

  const downloadDocFile = (doc: ApbdesDocumentItem) => {
    if (!doc.fileDataUrl) {
      onNotify('Belum ada lampiran berkas pada dokumen ini.');
      return;
    }
    const link = document.createElement('a');
    link.href = doc.fileDataUrl;
    link.download = doc.namaFile || `${doc.judul}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // === Manual filtered & sorted ===
  const filteredManual = useMemo(() => {
    const q = manualSearch.trim().toLowerCase();
    const list = items.filter((item) => {
      if (manualJenisFilter && item.jenis !== manualJenisFilter) return false;
      if (manualYearFilter && String(item.tahun) !== manualYearFilter) return false;
      if (!q) return true;
      return (
        item.kode.toLowerCase().includes(q) ||
        item.uraian.toLowerCase().includes(q) ||
        item.jenis.toLowerCase().includes(q) ||
        String(item.tahun).includes(q)
      );
    });
    return [...list].sort((a, b) => {
      const mul = manualSortDir === 'asc' ? 1 : -1;
      if (manualSortKey === 'anggaran') return (a.anggaran - b.anggaran) * mul;
      if (manualSortKey === 'realisasi') return (a.realisasi - b.realisasi) * mul;
      return a[manualSortKey].localeCompare(b[manualSortKey], 'id', { numeric: true }) * mul;
    });
  }, [items, manualJenisFilter, manualYearFilter, manualSearch, manualSortKey, manualSortDir]);

  const manualTotals = useMemo(
    () => ({
      anggaran: filteredManual.reduce((sum, r) => sum + r.anggaran, 0),
      realisasi: filteredManual.reduce((sum, r) => sum + r.realisasi, 0),
    }),
    [filteredManual]
  );

  const toggleManualSort = (key: ManualSortKey) => {
    if (manualSortKey === key) {
      setManualSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setManualSortKey(key);
      setManualSortDir('asc');
    }
  };

  const openAddTemplateModal = () => {
    setEditingItem(null);
    setManualModalTab('single');
    const yr = manualYearFilter ? Number(manualYearFilter) : 2026;
    const jns = (manualJenisFilter as KeuanganJenis) || 'Pendapatan';
    setTemplateYear(yr);
    setManualForm({
      tahun: yr,
      jenis: jns,
      kode: jns === 'Belanja' ? '5.2.1' : jns === 'Pembiayaan' ? '6.1.1' : '4.1.3',
      uraian: '',
      anggaran: 0,
      realisasi: 0,
    });
    setManualModalOpen(true);
  };

  const openEditManual = (item: KeuanganManualItem) => {
    setEditingItem(item);
    setManualModalTab('single');
    setManualForm({
      tahun: item.tahun,
      jenis: item.jenis,
      kode: item.kode,
      uraian: item.uraian,
      anggaran: item.anggaran,
      realisasi: item.realisasi,
    });
    setManualModalOpen(true);
  };

  const submitManual = (e: FormEvent) => {
    e.preventDefault();
    if (!manualForm.kode.trim() || !manualForm.uraian.trim()) return;
    const cleanKode = manualForm.kode.trim();
    const cleanUraian = manualForm.uraian.trim();
    if (editingItem) {
      setItems((prev) =>
        prev.map((i) =>
          i.id === editingItem.id
            ? { ...i, ...manualForm, kode: cleanKode, uraian: cleanUraian }
            : i
        )
      );
      onNotify(`Data "${cleanUraian}" berhasil diperbarui.`);
    } else {
      setItems((prev) => [
        ...prev,
        {
          ...manualForm,
          kode: cleanKode,
          uraian: cleanUraian,
          id: `km-${Date.now()}`,
        },
      ]);
      onNotify(`Pos anggaran "${cleanUraian}" berhasil ditambahkan.`);
    }
    recordSidebarUpdate('keuangan', 'laporan-manual');
    setManualModalOpen(false);
  };

  const handleLoadStandardTemplate = () => {
    const existingKeys = new Set(
      items.filter((i) => i.tahun === templateYear).map((i) => i.kode.trim())
    );
    const additions: KeuanganManualItem[] = STANDARD_TEMPLATE_ITEMS.filter(
      (t) => !existingKeys.has(t.kode)
    ).map((t, idx) => ({
      ...t,
      tahun: templateYear,
      id: `km-tpl-${templateYear}-${Date.now()}-${idx}`,
    }));
    if (additions.length === 0) {
      onNotify(`Seluruh kode template standar tahun ${templateYear} sudah tersedia.`);
    } else {
      setItems((prev) => [...prev, ...additions]);
      recordSidebarUpdate('keuangan', 'laporan-manual');
      onNotify(`${additions.length} pos template APBDes tahun ${templateYear} ditambahkan.`);
    }
    setManualYearFilter(String(templateYear));
    setManualModalOpen(false);
  };

  const deleteManual = (item: KeuanganManualItem) => {
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    recordSidebarUpdate('keuangan', 'laporan-manual');
    onNotify(`Pos "${item.uraian}" dihapus.`);
  };

  const handleDownloadImportSample = () => {
    downloadExcelTemplate({
      filename: `template-laporan-manual-${importYear}`,
      sheetName: 'Template APBDes',
      title: `Template Impor Laporan Keuangan Manual Tahun ${importYear}`,
      identity: state.identity,
      includeHeader: false,
      headers: ['KODE REKENING', 'URAIAN', 'ANGGARAN', 'REALISASI', 'JENIS', 'TAHUN'],
      rows: STANDARD_TEMPLATE_ITEMS.map((t) => [
        t.kode,
        t.uraian,
        t.anggaran,
        t.realisasi,
        t.jenis,
        importYear,
      ]),
    });
    onNotify('Template Excel untuk impor berhasil diunduh.');
  };

  const handleImportFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    setImportFileName(file.name);

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1 });
        if (rows.length === 0) {
          setImportError('File tidak berisi data.');
          setImportPreview([]);
          return;
        }
        // Detect header row index
        const firstRowStr = (rows[0] || []).map((c) => String(c ?? '').toLowerCase()).join(' ');
        const startIdx =
          firstRowStr.includes('kode') || firstRowStr.includes('uraian') ? 1 : 0;

        const parsed: Omit<KeuanganManualItem, 'id'>[] = [];
        for (let i = startIdx; i < rows.length; i++) {
          const r = rows[i];
          if (!r || r.length < 2) continue;
          const kode = String(r[0] ?? '').trim();
          const uraian = String(r[1] ?? '').trim();
          if (!kode || !uraian) continue;
          const anggaran = parseNumber(r[2]);
          const realisasi = parseNumber(r[3]);
          const jenisRaw = String(r[4] ?? '').trim().toLowerCase();
          const jenis: KeuanganJenis = jenisRaw.includes('belanja')
            ? 'Belanja'
            : jenisRaw.includes('pembiayaan')
              ? 'Pembiayaan'
              : jenisRaw.includes('pendapatan')
                ? 'Pendapatan'
                : inferJenisFromKode(kode);
          const yrVal = parseNumber(r[5]);
          const tahun = yrVal >= 2000 && yrVal <= 2100 ? yrVal : importYear;
          parsed.push({ kode, uraian, anggaran, realisasi, jenis, tahun });
        }

        if (parsed.length === 0) {
          setImportError(
            'Tidak ada baris valid yang ditemukan. Pastikan kolom minimal: Kode Rekening, Uraian, Anggaran, Realisasi.'
          );
        }
        setImportPreview(parsed);
      } catch {
        setImportError('Gagal membaca file. Gunakan format .xlsx, .xls, atau .csv.');
        setImportPreview([]);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const confirmImport = () => {
    if (importPreview.length === 0) return;
    const timestamp = Date.now();
    const newItems: KeuanganManualItem[] = importPreview.map((row, idx) => ({
      ...row,
      id: `km-imp-${timestamp}-${idx}`,
    }));
    setItems((prev) => [...prev, ...newItems]);
    recordSidebarUpdate('keuangan', 'laporan-manual');
    onNotify(`${newItems.length} baris anggaran berhasil diimpor.`);
    setImportPreview([]);
    setImportFileName('');
    setImportModalOpen(false);
  };

  // =========================================================
  // MODE: LAPORAN APBDES
  // =========================================================
  if (mode === 'apbdes') {
    const startEntry = filteredDocs.length === 0 ? 0 : (safeDocPage - 1) * docPageSize + 1;
    const endEntry = Math.min(safeDocPage * docPageSize, filteredDocs.length);

    const sem1Count = filteredDocs.filter((d) => d.semester === 'Semester 1').length;
    const sem2Count = filteredDocs.filter((d) => d.semester === 'Semester 2').length;
    const sentOpenDkCount = filteredDocs.filter((d) => Boolean(d.tanggalKirim)).length;

    return (
      <div className="space-y-4">
        <ModuleSummaryCards
          items={[
            {
              label: 'Total Laporan APBDes',
              value: filteredDocs.length,
              subtitle: `dari ${docs.length} dokumen tersimpan`,
              accent: 'green',
            },
            {
              label: 'Semester 1',
              value: sem1Count,
              subtitle: docYearFilter ? `tahun anggaran ${docYearFilter}` : 'semua tahun anggaran',
              accent: 'blue',
              highlight: true,
            },
            {
              label: 'Semester 2',
              value: sem2Count,
              subtitle: docYearFilter ? `tahun anggaran ${docYearFilter}` : 'semua tahun anggaran',
              accent: 'purple',
            },
            {
              label: 'Terkirim ke OpenDK',
              value: sentOpenDkCount,
              subtitle: `${filteredDocs.length - sentOpenDkCount} belum terkirim`,
              accent: sentOpenDkCount > 0 ? 'amber' : 'slate',
            },
          ]}
        />
        <section className="rounded-sm border border-[#d2d6de] border-t-[3px] border-t-[#00c0ef] bg-white shadow-[0_1px_1px_rgba(0,0,0,0.06)]">
          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[#f0f0f0] px-4 py-3">
            <button
              type="button"
              onClick={openAddDoc}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#00a65a] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#008d4c]"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
              <span>Tambah</span>
            </button>
            <button
              type="button"
              disabled={selectedDocIds.length === 0}
              onClick={deleteSelectedDocs}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#dd4b39] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#c23321] disabled:cursor-not-allowed disabled:opacity-65"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hapus</span>
            </button>
            <button
              type="button"
              disabled={selectedDocIds.length === 0}
              onClick={sendSelectedDocsToOpenDk}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#5b9bd5] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#4285c4] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kirim Ke OpenDK</span>
            </button>
          </div>

          {/* Filter Row */}
          <div className="border-b border-[#f0f0f0] px-4 py-3">
            <select
              value={docYearFilter}
              onChange={(e) => setDocYearFilter(e.target.value)}
              aria-label="Pilih Tahun"
              className="min-w-[200px] rounded-sm border border-[#d2d6de] bg-white px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-[#3c8dbc]"
            >
              <option value="">Pilih Tahun</option>
              {availableDocYears.map((y) => (
                <option key={y} value={String(y)}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Controls + Table */}
          <div className="p-4">
            <div className="mb-3 flex flex-col gap-2 text-xs text-slate-700 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-1.5">
                <span>Tampilkan</span>
                <select
                  value={docPageSize}
                  onChange={(e) => setDocPageSize(Number(e.target.value))}
                  aria-label="Jumlah entri per halaman"
                  className="rounded-sm border border-[#d2d6de] bg-white px-2 py-1 text-xs outline-none focus:border-[#3c8dbc]"
                >
                  {[10, 25, 50, 100].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                <span>entri</span>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="apbdes-search">Cari:</label>
                <input
                  id="apbdes-search"
                  type="text"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  placeholder="kata kunci pencarian"
                  className="w-52 rounded-sm border border-[#d2d6de] bg-white px-2.5 py-1 text-xs text-slate-800 outline-none focus:border-[#3c8dbc]"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-[#dcdcdc] text-xs">
                <thead className="bg-[#cfd4da] text-[#333333]">
                  <tr>
                    <th className="w-9 border border-[#c5cbd2] px-2 py-2.5 text-center">
                      <input
                        type="checkbox"
                        checked={allVisibleDocsSelected}
                        onChange={toggleSelectAllDocs}
                        aria-label="Pilih semua baris"
                        className="h-3.5 w-3.5 accent-[#3c8dbc]"
                      />
                    </th>
                    <th className="w-11 border border-[#c5cbd2] px-2 py-2.5 text-center font-bold">
                      NO
                    </th>
                    <th className="w-32 border border-[#c5cbd2] px-2.5 py-2.5 text-center font-bold">
                      AKSI
                    </th>
                    <th className="border border-[#c5cbd2] px-3 py-2.5 text-left">
                      <SortHeader
                        label="JUDUL"
                        active={docSortKey === 'judul'}
                        dir={docSortDir}
                        onClick={() => toggleDocSort('judul')}
                      />
                    </th>
                    <th className="w-32 border border-[#c5cbd2] px-3 py-2.5 text-center">
                      <SortHeader
                        label="SEMESTER"
                        active={docSortKey === 'semester'}
                        dir={docSortDir}
                        onClick={() => toggleDocSort('semester')}
                        align="center"
                      />
                    </th>
                    <th className="w-24 border border-[#c5cbd2] px-3 py-2.5 text-center">
                      <SortHeader
                        label="TAHUN"
                        active={docSortKey === 'tahun'}
                        dir={docSortDir}
                        onClick={() => toggleDocSort('tahun')}
                        align="center"
                      />
                    </th>
                    <th className="w-36 border border-[#c5cbd2] px-3 py-2.5 text-center">
                      <SortHeader
                        label="TANGGAL UPLOAD"
                        active={docSortKey === 'tanggalUpload'}
                        dir={docSortDir}
                        onClick={() => toggleDocSort('tanggalUpload')}
                        align="center"
                      />
                    </th>
                    <th className="w-36 border border-[#c5cbd2] px-3 py-2.5 text-center">
                      <SortHeader
                        label="TANGGAL KIRIM"
                        active={docSortKey === 'tanggalKirim'}
                        dir={docSortDir}
                        onClick={() => toggleDocSort('tanggalKirim')}
                        align="center"
                      />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedDocs.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="border border-[#e5e5e5] py-5 text-center text-xs text-slate-600"
                      >
                        Tidak ada data yang tersedia pada tabel ini
                      </td>
                    </tr>
                  ) : (
                    paginatedDocs.map((doc, idx) => {
                      const checked = selectedDocIds.includes(doc.id);
                      const rowNum = (safeDocPage - 1) * docPageSize + idx + 1;
                      return (
                        <tr
                          key={doc.id}
                          className={
                            checked
                              ? 'bg-[#eaf4fb]'
                              : idx % 2 === 1
                                ? 'bg-[#f9f9f9] hover:bg-[#f1f6fa]'
                                : 'bg-white hover:bg-[#f1f6fa]'
                          }
                        >
                          <td className="border border-[#e5e5e5] px-2 py-2 text-center">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleSelectDoc(doc.id)}
                              aria-label={`Pilih ${doc.judul}`}
                              className="h-3.5 w-3.5 accent-[#3c8dbc]"
                            />
                          </td>
                          <td className="border border-[#e5e5e5] px-2 py-2 text-center font-mono text-slate-700">
                            {rowNum}
                          </td>
                          <td className="border border-[#e5e5e5] px-2 py-2">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditDoc(doc)}
                                title="Ubah"
                                className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-[#f39c12] text-white hover:bg-[#d68910]"
                              >
                                <Pencil className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => downloadDocFile(doc)}
                                title={doc.namaFile ? `Unduh ${doc.namaFile}` : 'Belum ada lampiran'}
                                className={`inline-flex h-6 w-6 items-center justify-center rounded-sm text-white ${
                                  doc.fileDataUrl
                                    ? 'bg-[#0073b7] hover:bg-[#005b92]'
                                    : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                                }`}
                              >
                                <Download className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => sendSingleDocToOpenDk(doc)}
                                title="Kirim ke OpenDK"
                                className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-[#00c0ef] text-white hover:bg-[#00a7d0]"
                              >
                                <Send className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDocs((prev) => prev.filter((item) => item.id !== doc.id));
                                  setSelectedDocIds((prev) => prev.filter((id) => id !== doc.id));
                                  recordSidebarUpdate('keuangan', 'laporan-apbdes');
                                  onNotify('Laporan APBDes dihapus.');
                                }}
                                title="Hapus"
                                className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-[#dd4b39] text-white hover:bg-[#c23321]"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </td>
                          <td className="border border-[#e5e5e5] px-3 py-2 text-slate-800">
                            <div className="font-medium">{doc.judul}</div>
                            {doc.namaFile && (
                              <div className="mt-0.5 text-[11px] text-slate-500">
                                Lampiran: {doc.namaFile}
                              </div>
                            )}
                          </td>
                          <td className="border border-[#e5e5e5] px-3 py-2 text-center text-slate-700">
                            {doc.semester}
                          </td>
                          <td className="border border-[#e5e5e5] px-3 py-2 text-center font-mono text-slate-700">
                            {doc.tahun}
                          </td>
                          <td className="border border-[#e5e5e5] px-3 py-2 text-center font-mono text-slate-700 whitespace-nowrap">
                            {formatDisplayDate(doc.tanggalUpload || doc.tanggalTerbit)}
                          </td>
                          <td className="border border-[#e5e5e5] px-3 py-2 text-center font-mono whitespace-nowrap">
                            {doc.tanggalKirim ? (
                              <span className="text-emerald-700 font-semibold">
                                {formatDisplayDate(doc.tanggalKirim)}
                              </span>
                            ) : (
                              <span className="text-slate-400">Belum dikirim</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="mt-3 flex flex-col gap-2 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
              <div>
                Menampilkan {startEntry} sampai {endEntry} dari {filteredDocs.length} entri
              </div>
              <div className="inline-flex items-center">
                <button
                  type="button"
                  disabled={safeDocPage <= 1}
                  onClick={() => setDocPage((p) => Math.max(1, p - 1))}
                  className="rounded-l-sm border border-[#d2d6de] bg-white px-2.5 py-1 text-xs hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Sebelumnya
                </button>
                <span className="border-y border-[#3c8dbc] bg-[#3c8dbc] px-2.5 py-1 text-xs font-semibold text-white">
                  {safeDocPage}
                </span>
                <button
                  type="button"
                  disabled={safeDocPage >= docTotalPages}
                  onClick={() => setDocPage((p) => Math.min(docTotalPages, p + 1))}
                  className="rounded-r-sm border border-[#d2d6de] bg-white px-2.5 py-1 text-xs hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Selanjutnya
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Modal Tambah / Ubah Laporan APBDes */}
        {docModalOpen && (
          <div
            className="fixed inset-0 z-[300] flex items-center justify-center bg-slate-900/50 p-4"
            onClick={() => setDocModalOpen(false)}
          >
            <form
              onSubmit={submitDoc}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-sm border border-[#d2d6de] bg-white shadow-xl"
            >
              <div className="flex items-center justify-between bg-[#3c8dbc] px-4 py-2.5 text-white">
                <span className="text-sm font-bold">
                  {editingDoc ? 'Ubah Laporan APBDes' : 'Tambah Laporan APBDes'}
                </span>
                <button
                  type="button"
                  onClick={() => setDocModalOpen(false)}
                  aria-label="Tutup modal"
                  className="rounded p-0.5 hover:bg-white/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-3 p-4 text-xs">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Judul *</label>
                  <input
                    type="text"
                    required
                    value={docForm.judul}
                    onChange={(e) => setDocForm((p) => ({ ...p, judul: e.target.value }))}
                    placeholder="Contoh: Laporan Realisasi APBDes Semester I 2026"
                    className="w-full rounded-sm border border-[#d2d6de] px-2.5 py-1.5 outline-none focus:border-[#3c8dbc]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block font-bold text-slate-700">Semester</label>
                    <select
                      value={docForm.semester}
                      onChange={(e) =>
                        setDocForm((p) => ({
                          ...p,
                          semester: e.target.value as ApbdesDocumentItem['semester'],
                        }))
                      }
                      className="w-full rounded-sm border border-[#d2d6de] bg-white px-2.5 py-1.5 outline-none focus:border-[#3c8dbc]"
                    >
                      <option value="Semester 1">Semester 1</option>
                      <option value="Semester 2">Semester 2</option>
                      <option value="Tahunan">Tahunan</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-slate-700">Tahun</label>
                    <input
                      type="number"
                      min="2000"
                      max="2100"
                      required
                      value={docForm.tahun}
                      onChange={(e) =>
                        setDocForm((p) => ({ ...p, tahun: Number(e.target.value) || 2026 }))
                      }
                      className="w-full rounded-sm border border-[#d2d6de] px-2.5 py-1.5 font-mono outline-none focus:border-[#3c8dbc]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Tanggal Upload</label>
                  <input
                    type="date"
                    value={docForm.tanggalUpload}
                    onChange={(e) =>
                      setDocForm((p) => ({ ...p, tanggalUpload: e.target.value }))
                    }
                    className="w-full rounded-sm border border-[#d2d6de] px-2.5 py-1.5 font-mono outline-none focus:border-[#3c8dbc]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    File Laporan (opsional, PDF/Excel, maks. 3 MB)
                  </label>
                  <input
                    ref={docFileInputRef}
                    type="file"
                    accept=".pdf,.xlsx,.xls,.doc,.docx"
                    onChange={handleDocFileChange}
                    className="w-full rounded-sm border border-[#d2d6de] bg-slate-50 px-2 py-1.5 text-[11px]"
                  />
                  {docForm.namaFile && (
                    <p className="mt-1 text-[11px] text-emerald-700">
                      Berkas dipilih: {docForm.namaFile}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-[#e5e5e5] bg-slate-50 px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => setDocModalOpen(false)}
                  className="rounded-sm border border-[#d2d6de] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-sm bg-[#00a65a] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#008d4c]"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // =========================================================
  // MODE: LAPORAN MANUAL
  // =========================================================
  const serapanPct =
    manualTotals.anggaran > 0
      ? Math.round((manualTotals.realisasi / manualTotals.anggaran) * 100)
      : 0;
  const formatCompactRp = (val: number) => {
    if (val >= 1_000_000_000) return `Rp ${(val / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
    if (val >= 1_000_000) return `Rp ${(val / 1_000_000).toFixed(1).replace('.', ',')} Jt`;
    return `Rp ${val.toLocaleString('id-ID')}`;
  };

  return (
    <div className="space-y-4">
      <ModuleSummaryCards
        items={[
          {
            label: 'Total Akun Rekening',
            value: filteredManual.length,
            subtitle: `dari ${items.length} baris anggaran`,
            accent: 'green',
          },
          {
            label: 'Total Anggaran',
            value: formatCompactRp(manualTotals.anggaran),
            subtitle: `Rp ${manualTotals.anggaran.toLocaleString('id-ID')}`,
            accent: 'blue',
            highlight: true,
          },
          {
            label: 'Total Realisasi',
            value: formatCompactRp(manualTotals.realisasi),
            subtitle: `Rp ${manualTotals.realisasi.toLocaleString('id-ID')}`,
            accent: 'purple',
          },
          {
            label: 'Capaian Serapan',
            value: `${serapanPct}%`,
            subtitle: manualJenisFilter || (manualYearFilter ? `tahun ${manualYearFilter}` : 'seluruh jenis anggaran'),
            accent: serapanPct >= 70 ? 'green' : serapanPct >= 40 ? 'amber' : 'red',
          },
        ]}
      />
      <section className="rounded-sm border border-[#d2d6de] border-t-[3px] border-t-[#00c0ef] bg-white shadow-[0_1px_1px_rgba(0,0,0,0.06)]">
        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#f0f0f0] px-4 py-3">
          <button
            type="button"
            onClick={openAddTemplateModal}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#00a65a] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#008d4c]"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
            <span>Tambah Template</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setImportError('');
              setImportPreview([]);
              setImportFileName('');
              setImportYear(manualYearFilter ? Number(manualYearFilter) : 2026);
              setImportModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#001f3f] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#00152b]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Impor</span>
          </button>
        </div>

        {/* Filter Row */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#f0f0f0] px-4 py-3">
          <select
            value={manualJenisFilter}
            onChange={(e) => setManualJenisFilter(e.target.value)}
            aria-label="Pilih Jenis Anggaran"
            className="min-w-[230px] rounded-sm border border-[#d2d6de] bg-white px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-[#3c8dbc]"
          >
            <option value="">Pilih Jenis Anggaran</option>
            <option value="Pendapatan">4. Pendapatan</option>
            <option value="Belanja">5. Belanja</option>
            <option value="Pembiayaan">6. Pembiayaan</option>
          </select>
          <select
            value={manualYearFilter}
            onChange={(e) => setManualYearFilter(e.target.value)}
            aria-label="Pilih Tahun Anggaran"
            className="min-w-[200px] rounded-sm border border-[#d2d6de] bg-white px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-[#3c8dbc]"
          >
            <option value="">Pilih Tahun Anggaran</option>
            {availableManualYears.map((y) => (
              <option key={y} value={String(y)}>
                {y}
              </option>
            ))}
          </select>
        </div>

        {/* Search + Table */}
        <div className="p-4">
          <div className="mb-3 flex justify-end text-xs text-slate-700">
            <div className="flex items-center gap-2">
              <label htmlFor="manual-search">Cari:</label>
              <input
                id="manual-search"
                type="text"
                value={manualSearch}
                onChange={(e) => setManualSearch(e.target.value)}
                placeholder="kata kunci pencarian"
                className="w-52 rounded-sm border border-[#d2d6de] bg-white px-2.5 py-1 text-xs text-slate-800 outline-none focus:border-[#3c8dbc]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-[#dcdcdc] text-xs">
              <thead className="bg-[#cfd4da] text-[#333333]">
                <tr>
                  <th className="w-11 border border-[#c5cbd2] px-2 py-2.5 text-center font-bold">
                    NO
                  </th>
                  <th className="w-20 border border-[#c5cbd2] px-2 py-2.5 text-center font-bold">
                    AKSI
                  </th>
                  <th className="w-36 border border-[#c5cbd2] px-3 py-2.5 text-left">
                    <SortHeader
                      label="KODE REKENING"
                      active={manualSortKey === 'kode'}
                      dir={manualSortDir}
                      onClick={() => toggleManualSort('kode')}
                    />
                  </th>
                  <th className="border border-[#c5cbd2] px-3 py-2.5 text-left">
                    <SortHeader
                      label="URAIAN"
                      active={manualSortKey === 'uraian'}
                      dir={manualSortDir}
                      onClick={() => toggleManualSort('uraian')}
                    />
                  </th>
                  <th className="w-56 border border-[#c5cbd2] px-3 py-2.5 text-right">
                    <SortHeader
                      label="ANGGARAN"
                      active={manualSortKey === 'anggaran'}
                      dir={manualSortDir}
                      onClick={() => toggleManualSort('anggaran')}
                    />
                  </th>
                  <th className="w-56 border border-[#c5cbd2] px-3 py-2.5 text-right">
                    <SortHeader
                      label="REALISASI"
                      active={manualSortKey === 'realisasi'}
                      dir={manualSortDir}
                      onClick={() => toggleManualSort('realisasi')}
                    />
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredManual.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="border border-[#e5e5e5] py-5 text-center text-xs text-slate-600"
                    >
                      Tidak ada data yang tersedia pada tabel ini
                    </td>
                  </tr>
                ) : (
                  filteredManual.map((row, idx) => (
                    <tr
                      key={row.id}
                      className={
                        idx % 2 === 1
                          ? 'bg-[#f9f9f9] hover:bg-[#f1f6fa]'
                          : 'bg-white hover:bg-[#f1f6fa]'
                      }
                    >
                      <td className="border border-[#e5e5e5] px-2 py-2 text-center font-mono text-slate-700">
                        {idx + 1}
                      </td>
                      <td className="border border-[#e5e5e5] px-2 py-2">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditManual(row)}
                            title="Ubah"
                            className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-[#f39c12] text-white hover:bg-[#d68910]"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteManual(row)}
                            title="Hapus"
                            className="inline-flex h-6 w-6 items-center justify-center rounded-sm bg-[#dd4b39] text-white hover:bg-[#c23321]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                      <td className="border border-[#e5e5e5] px-3 py-2 font-mono font-semibold text-slate-800 whitespace-nowrap">
                        {row.kode}
                      </td>
                      <td className="border border-[#e5e5e5] px-3 py-2 text-slate-800">
                        <span>{row.uraian}</span>
                        {!manualYearFilter && (
                          <span className="ml-2 text-[11px] font-mono text-slate-400">
                            ({row.tahun})
                          </span>
                        )}
                      </td>
                      <td className="border border-[#e5e5e5] px-3 py-2 text-right font-mono text-slate-800 whitespace-nowrap">
                        {formatRp(row.anggaran)}
                      </td>
                      <td className="border border-[#e5e5e5] px-3 py-2 text-right font-mono text-slate-800 whitespace-nowrap">
                        {formatRp(row.realisasi)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {filteredManual.length > 0 && (
                <tfoot>
                  <tr className="bg-[#f4f6f9] font-bold text-slate-900">
                    <td
                      colSpan={4}
                      className="border border-[#dcdcdc] px-3 py-2 text-right"
                    >
                      Total
                    </td>
                    <td className="border border-[#dcdcdc] px-3 py-2 text-right font-mono whitespace-nowrap">
                      {formatRp(manualTotals.anggaran)}
                    </td>
                    <td className="border border-[#dcdcdc] px-3 py-2 text-right font-mono whitespace-nowrap">
                      {formatRp(manualTotals.realisasi)}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      </section>

      {/* Modal Tambah Template / Ubah Pos */}
      {manualModalOpen && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setManualModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-sm border border-[#d2d6de] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between bg-[#3c8dbc] px-4 py-2.5 text-white">
              <span className="text-sm font-bold">
                {editingItem ? 'Ubah Pos Anggaran Manual' : 'Tambah Template Anggaran'}
              </span>
              <button
                type="button"
                onClick={() => setManualModalOpen(false)}
                aria-label="Tutup modal"
                className="rounded p-0.5 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!editingItem && (
              <div className="flex border-b border-[#e5e5e5] bg-slate-50 text-xs">
                <button
                  type="button"
                  onClick={() => setManualModalTab('single')}
                  className={`flex-1 px-3 py-2 font-semibold ${
                    manualModalTab === 'single'
                      ? 'border-b-2 border-[#3c8dbc] bg-white text-[#3c8dbc]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tambah Pos Baru
                </button>
                <button
                  type="button"
                  onClick={() => setManualModalTab('template')}
                  className={`flex-1 px-3 py-2 font-semibold ${
                    manualModalTab === 'template'
                      ? 'border-b-2 border-[#3c8dbc] bg-white text-[#3c8dbc]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Muat Template Standar
                </button>
              </div>
            )}

            {manualModalTab === 'template' && !editingItem ? (
              <div className="space-y-3 p-4 text-xs">
                <p className="text-slate-600">
                  Buat otomatis 12 kode rekening standar APBDes (Pendapatan, Belanja, dan Pembiayaan) untuk tahun anggaran yang dipilih. Kode yang sudah ada tidak akan ditimpa.
                </p>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Tahun Anggaran</label>
                  <input
                    type="number"
                    min="2000"
                    max="2100"
                    value={templateYear}
                    onChange={(e) => setTemplateYear(Number(e.target.value) || 2026)}
                    className="w-full rounded-sm border border-[#d2d6de] px-2.5 py-1.5 font-mono outline-none focus:border-[#3c8dbc]"
                  />
                </div>
                <div className="flex justify-end gap-2 border-t border-[#e5e5e5] pt-3">
                  <button
                    type="button"
                    onClick={() => setManualModalOpen(false)}
                    className="rounded-sm border border-[#d2d6de] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadStandardTemplate}
                    className="rounded-sm bg-[#00a65a] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#008d4c]"
                  >
                    Muat Template
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submitManual}>
                <div className="space-y-3 p-4 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-bold text-slate-700">Tahun Anggaran</label>
                      <input
                        type="number"
                        min="2000"
                        max="2100"
                        required
                        value={manualForm.tahun}
                        onChange={(e) =>
                          setManualForm((p) => ({
                            ...p,
                            tahun: Number(e.target.value) || 2026,
                          }))
                        }
                        className="w-full rounded-sm border border-[#d2d6de] px-2.5 py-1.5 font-mono outline-none focus:border-[#3c8dbc]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-bold text-slate-700">Jenis Anggaran</label>
                      <select
                        value={manualForm.jenis}
                        onChange={(e) =>
                          setManualForm((p) => ({
                            ...p,
                            jenis: e.target.value as KeuanganJenis,
                          }))
                        }
                        className="w-full rounded-sm border border-[#d2d6de] bg-white px-2.5 py-1.5 outline-none focus:border-[#3c8dbc]"
                      >
                        <option value="Pendapatan">4. Pendapatan</option>
                        <option value="Belanja">5. Belanja</option>
                        <option value="Pembiayaan">6. Pembiayaan</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-slate-700">Kode Rekening *</label>
                    <input
                      type="text"
                      required
                      value={manualForm.kode}
                      onChange={(e) =>
                        setManualForm((p) => ({
                          ...p,
                          kode: e.target.value,
                          jenis: inferJenisFromKode(e.target.value, p.jenis),
                        }))
                      }
                      placeholder="Contoh: 4.2.1"
                      className="w-full rounded-sm border border-[#d2d6de] px-2.5 py-1.5 font-mono outline-none focus:border-[#3c8dbc]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-bold text-slate-700">Uraian *</label>
                    <input
                      type="text"
                      required
                      value={manualForm.uraian}
                      onChange={(e) =>
                        setManualForm((p) => ({ ...p, uraian: e.target.value }))
                      }
                      placeholder="Contoh: Dana Desa (DD)"
                      className="w-full rounded-sm border border-[#d2d6de] px-2.5 py-1.5 outline-none focus:border-[#3c8dbc]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-bold text-slate-700">Anggaran (Rp)</label>
                      <input
                        type="number"
                        min="0"
                        value={manualForm.anggaran}
                        onChange={(e) =>
                          setManualForm((p) => ({
                            ...p,
                            anggaran: Number(e.target.value) || 0,
                          }))
                        }
                        className="w-full rounded-sm border border-[#d2d6de] px-2.5 py-1.5 font-mono outline-none focus:border-[#3c8dbc]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-bold text-slate-700">Realisasi (Rp)</label>
                      <input
                        type="number"
                        min="0"
                        value={manualForm.realisasi}
                        onChange={(e) =>
                          setManualForm((p) => ({
                            ...p,
                            realisasi: Number(e.target.value) || 0,
                          }))
                        }
                        className="w-full rounded-sm border border-[#d2d6de] px-2.5 py-1.5 font-mono outline-none focus:border-[#3c8dbc]"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 border-t border-[#e5e5e5] bg-slate-50 px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => setManualModalOpen(false)}
                    className="rounded-sm border border-[#d2d6de] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-sm bg-[#00a65a] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#008d4c]"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal Impor Excel / CSV */}
      {importModalOpen && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setImportModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-sm border border-[#d2d6de] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between bg-[#001f3f] px-4 py-2.5 text-white">
              <span className="text-sm font-bold">Impor Laporan Keuangan Manual</span>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                aria-label="Tutup modal impor"
                className="rounded p-0.5 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[#d2d6de] bg-slate-50 p-2.5">
                <span className="text-slate-600">
                  Format kolom: <strong>Kode Rekening, Uraian, Anggaran, Realisasi</strong>
                </span>
                <button
                  type="button"
                  onClick={handleDownloadImportSample}
                  className="inline-flex items-center gap-1 rounded-sm bg-[#3c8dbc] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#367fa9]"
                >
                  <Download className="h-3 w-3" />
                  Unduh Contoh Excel
                </button>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Tahun Anggaran Default
                </label>
                <input
                  type="number"
                  min="2000"
                  max="2100"
                  value={importYear}
                  onChange={(e) => setImportYear(Number(e.target.value) || 2026)}
                  className="w-36 rounded-sm border border-[#d2d6de] px-2.5 py-1.5 font-mono outline-none focus:border-[#3c8dbc]"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Pilih File (.xlsx, .xls, .csv)
                </label>
                <input
                  ref={importInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleImportFileChange}
                  className="w-full rounded-sm border border-[#d2d6de] bg-white px-2 py-1.5 text-[11px]"
                />
                {importFileName && (
                  <p className="mt-1 text-[11px] text-slate-600">File: {importFileName}</p>
                )}
              </div>

              {importError && (
                <div className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                  {importError}
                </div>
              )}

              {importPreview.length > 0 && (
                <div className="rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-800">
                  Siap mengimpor <strong>{importPreview.length}</strong> baris rekening ke Laporan Manual.
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 border-t border-[#e5e5e5] bg-slate-50 px-4 py-2.5">
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="rounded-sm border border-[#d2d6de] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={importPreview.length === 0}
                onClick={confirmImport}
                className="rounded-sm bg-[#001f3f] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#00152b] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Impor Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
