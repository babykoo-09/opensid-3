import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  MailCheck,
  Printer,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';

type KerjasamaStatus = 'Belum Terdaftar' | 'Menunggu Verifikasi' | 'Terdaftar';

interface KerjasamaRecord {
  status: KerjasamaStatus;
  namaDesa: string;
  kodeDesa: string;
  namaKepalaDesa: string;
  email: string;
  domain: string;
  telepon: string;
  dokumenNama: string;
  dokumenDataUrl: string;
  dokumenUkuran: string;
  tanggalDaftar: string;
  emailTerverifikasi: boolean;
  setujuSk: boolean;
}

const STORAGE_KEY = 'opensid_pendaftaran_kerjasama_v1';

function readStoredKerjasama(): KerjasamaRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as KerjasamaRecord;
  } catch {
    return null;
  }
}

export function PendaftaranKerjasamaPanel() {
  const { state } = usePortal();
  const id = state.identity;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [record, setRecord] = useState<KerjasamaRecord | null>(readStoredKerjasama);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);

  const buildFormFromIdentity = () => ({
    namaKepalaDesa: id.namaKepalaDesa === '-' ? '' : id.namaKepalaDesa,
    email: id.email === '-' ? '' : id.email,
    domain:
      id.website ||
      (typeof window !== 'undefined' ? window.location.host : 'desa.id'),
    telepon: id.kontakHp || (id.telepon === '-' ? '' : id.telepon),
    dokumenNama: record?.dokumenNama ?? '',
    dokumenDataUrl: record?.dokumenDataUrl ?? '',
    dokumenUkuran: record?.dokumenUkuran ?? '',
    setujuSk: record?.setujuSk ?? false,
  });

  const [form, setForm] = useState(buildFormFromIdentity);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      namaKepalaDesa: prev.namaKepalaDesa || (id.namaKepalaDesa === '-' ? '' : id.namaKepalaDesa),
      email: prev.email || (id.email === '-' ? '' : id.email),
      domain: prev.domain || id.website || '',
      telepon: prev.telepon || id.kontakHp || (id.telepon === '-' ? '' : id.telepon),
    }));
  }, [id.namaKepalaDesa, id.email, id.website, id.kontakHp, id.telepon]);

  useEffect(() => {
    try {
      if (record) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore quota errors
    }
  }, [record]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDocModalOpen(false);
        setTermsModalOpen(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, []);

  const showNotice = (msg: string) => {
    setErrorMsg('');
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 4000);
  };

  const showError = (msg: string) => {
    setNotice('');
    setErrorMsg(msg);
    window.setTimeout(() => setErrorMsg(''), 4500);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      showError('Format dokumen harus berupa PDF, JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showError('Ukuran dokumen maksimal 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const kb = Math.max(1, Math.round(file.size / 1024));
      setForm((prev) => ({
        ...prev,
        dokumenNama: file.name,
        dokumenDataUrl: dataUrl,
        dokumenUkuran: `${kb} KB`,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.email.trim()) {
      showError('Alamat email desa wajib diisi.');
      return;
    }
    if (!form.dokumenNama) {
      showError('Silakan unggah hasil pindai Dokumen Kesepakatan Kerjasama terlebih dahulu.');
      return;
    }
    if (!form.setujuSk) {
      showError('Harap centang persetujuan Syarat dan Ketentuan sebelum mengirim.');
      return;
    }

    const nextRecord: KerjasamaRecord = {
      status: 'Menunggu Verifikasi',
      namaDesa: id.namaDesa,
      kodeDesa: id.kodeDesa,
      namaKepalaDesa: form.namaKepalaDesa.trim() || '-',
      email: form.email.trim(),
      domain: form.domain.trim(),
      telepon: form.telepon.trim(),
      dokumenNama: form.dokumenNama,
      dokumenDataUrl: form.dokumenDataUrl,
      dokumenUkuran: form.dokumenUkuran,
      tanggalDaftar: new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
      emailTerverifikasi: false,
      setujuSk: true,
    };

    setRecord(nextRecord);
    showNotice(
      'Pendaftaran kerjasama berhasil dikirim. Silakan lanjutkan verifikasi email untuk mengaktifkan status kerjasama.'
    );
  };

  const handleVerifyEmail = () => {
    if (!record) return;
    setRecord({
      ...record,
      emailTerverifikasi: true,
      status: 'Terdaftar',
    });
    showNotice('Email berhasil diverifikasi. Status desa kini Terdaftar Kerjasama.');
  };

  const handleReset = () => {
    setRecord(null);
    setForm({
      namaKepalaDesa: id.namaKepalaDesa === '-' ? '' : id.namaKepalaDesa,
      email: id.email === '-' ? '' : id.email,
      domain: id.website || (typeof window !== 'undefined' ? window.location.host : ''),
      telepon: id.kontakHp || (id.telepon === '-' ? '' : id.telepon),
      dokumenNama: '',
      dokumenDataUrl: '',
      dokumenUkuran: '',
      setujuSk: false,
    });
    showNotice('Formulir pendaftaran kerjasama telah direset.');
  };

  const currentStatus: KerjasamaStatus = record?.status ?? 'Belum Terdaftar';
  const todayLabel = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-4">
      {notice && (
        <div className="flex items-center justify-between rounded-sm bg-[#00a65a] px-4 py-2.5 text-xs sm:text-sm font-medium text-white shadow-xs">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="text-white/80 hover:text-white"
            aria-label="Tutup pemberitahuan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center justify-between rounded-sm bg-[#dd4b39] px-4 py-2.5 text-xs sm:text-sm font-medium text-white shadow-xs">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            className="text-white/80 hover:text-white"
            aria-label="Tutup pesan kesalahan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Status Banner matching OpenSID callout colors */}
      {currentStatus === 'Belum Terdaftar' && (
        <div className="flex items-start gap-3 rounded-sm bg-[#00c0ef] px-4 py-3 text-white shadow-xs">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-[12.5px] leading-relaxed">
            <p className="font-bold">Status: Belum Terdaftar Kerjasama</p>
            <p>
              Desa Anda belum terdaftar dalam layanan kerjasama resmi OpenDesa. Unduh dan cetak
              dokumen kesepakatan kerjasama, bubuhi tanda tangan Kepala Desa di atas meterai
              Rp10.000, lalu unggah hasil pindai melalui formulir di bawah ini.
            </p>
          </div>
        </div>
      )}

      {currentStatus === 'Menunggu Verifikasi' && (
        <div className="flex items-start gap-3 rounded-sm bg-[#f39c12] px-4 py-3 text-white shadow-xs">
          <Clock className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-[12.5px] leading-relaxed">
            <p className="font-bold">Status: Menunggu Verifikasi Email & Dokumen</p>
            <p>
              Pendaftaran dikirim pada <strong>{record?.tanggalDaftar}</strong> ke email{' '}
              <strong>{record?.email}</strong>. Silakan selesaikan verifikasi email untuk
              mengaktifkan status kerjasama.
            </p>
          </div>
        </div>
      )}

      {currentStatus === 'Terdaftar' && (
        <div className="flex items-start gap-3 rounded-sm bg-[#00a65a] px-4 py-3 text-white shadow-xs">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-[12.5px] leading-relaxed">
            <p className="font-bold">Status: Terdaftar Kerjasama</p>
            <p>
              <strong>{record?.namaDesa}</strong> telah terdaftar dalam kerjasama resmi sejak{' '}
              <strong>{record?.tanggalDaftar}</strong>. Email pemberitahuan telah diverifikasi.
            </p>
          </div>
        </div>
      )}

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
        {/* LEFT MAIN CARD: Form or Registered Summary */}
        <section className="rounded-sm border border-[#d2d6de] border-t-[3px] border-t-[#3c8dbc] bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f4f4f4] px-4 py-3">
            <h2 className="text-[14px] font-bold text-[#333]">
              {record ? 'Rincian Pendaftaran Kerjasama' : 'Formulir Pendaftaran Kerjasama'}
            </h2>
            <button
              type="button"
              onClick={() => setDocModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#605ca8] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#555299] transition-colors"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cetak Dokumen Perjanjian</span>
            </button>
          </div>

          {record ? (
            <div className="p-4 space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-[#d2d6de] text-[12.5px]">
                  <tbody>
                    <tr className="bg-[#f9fafc]">
                      <th className="w-[210px] border border-[#d2d6de] px-3 py-2 text-left font-medium">
                        Status Kerjasama
                      </th>
                      <td className="border border-[#d2d6de] px-3 py-2 font-bold">
                        <span
                          className={
                            record.status === 'Terdaftar'
                              ? 'text-[#008d4c]'
                              : 'text-[#d68910]'
                          }
                        >
                          {record.status}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <th className="border border-[#d2d6de] px-3 py-2 text-left font-medium">
                        Kode Desa
                      </th>
                      <td className="border border-[#d2d6de] px-3 py-2 font-mono tabular-nums">
                        {record.kodeDesa}
                      </td>
                    </tr>
                    <tr className="bg-[#f9fafc]">
                      <th className="border border-[#d2d6de] px-3 py-2 text-left font-medium">
                        Nama Desa
                      </th>
                      <td className="border border-[#d2d6de] px-3 py-2 font-semibold">
                        {record.namaDesa}
                      </td>
                    </tr>
                    <tr>
                      <th className="border border-[#d2d6de] px-3 py-2 text-left font-medium">
                        Kepala Desa
                      </th>
                      <td className="border border-[#d2d6de] px-3 py-2">
                        {record.namaKepalaDesa}
                      </td>
                    </tr>
                    <tr className="bg-[#f9fafc]">
                      <th className="border border-[#d2d6de] px-3 py-2 text-left font-medium">
                        Email Terdaftar
                      </th>
                      <td className="border border-[#d2d6de] px-3 py-2">
                        <span>{record.email}</span>
                        <span className="mx-2 text-slate-300">·</span>
                        <span
                          className={
                            record.emailTerverifikasi
                              ? 'text-[#008d4c] font-semibold text-xs'
                              : 'text-[#d68910] font-semibold text-xs'
                          }
                        >
                          {record.emailTerverifikasi
                            ? 'Terverifikasi'
                            : 'Belum Diverifikasi'}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <th className="border border-[#d2d6de] px-3 py-2 text-left font-medium">
                        Domain Website Desa
                      </th>
                      <td className="border border-[#d2d6de] px-3 py-2 font-mono text-xs">
                        {record.domain}
                      </td>
                    </tr>
                    <tr className="bg-[#f9fafc]">
                      <th className="border border-[#d2d6de] px-3 py-2 text-left font-medium">
                        No. Telepon / WA
                      </th>
                      <td className="border border-[#d2d6de] px-3 py-2 font-mono text-xs">
                        {record.telepon || '-'}
                      </td>
                    </tr>
                    <tr>
                      <th className="border border-[#d2d6de] px-3 py-2 text-left font-medium">
                        Tanggal Pendaftaran
                      </th>
                      <td className="border border-[#d2d6de] px-3 py-2">
                        {record.tanggalDaftar}
                      </td>
                    </tr>
                    <tr className="bg-[#f9fafc]">
                      <th className="border border-[#d2d6de] px-3 py-2 text-left font-medium">
                        Dokumen Kesepakatan
                      </th>
                      <td className="border border-[#d2d6de] px-3 py-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <FileText className="h-4 w-4 text-[#3c8dbc]" aria-hidden="true" />
                          <span className="font-medium">{record.dokumenNama}</span>
                          <span className="text-xs text-[#777]">({record.dokumenUkuran})</span>
                          {record.dokumenDataUrl && (
                            <a
                              href={record.dokumenDataUrl}
                              download={record.dokumenNama}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3c8dbc] hover:underline"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Unduh</span>
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f4f4f4] pt-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#dd4b39] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#c23321]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ubah / Daftar Ulang</span>
                </button>

                {!record.emailTerverifikasi && (
                  <button
                    type="button"
                    onClick={handleVerifyEmail}
                    className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#00a65a] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#008d4c]"
                  >
                    <MailCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Konfirmasi Verifikasi Email</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="p-4 sm:p-5 space-y-3">
                {/* Nama Desa */}
                <div className="grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)] gap-1.5 sm:gap-4 items-center">
                  <label className="text-[12px] font-bold text-[#333]">Nama Desa</label>
                  <input
                    type="text"
                    readOnly
                    value={id.namaDesa}
                    className="w-full rounded-none border border-[#d2d6de] bg-[#eeeeee] px-2.5 py-1.5 text-[12px] text-[#333]"
                  />
                </div>

                {/* Kode Desa */}
                <div className="grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)] gap-1.5 sm:gap-4 items-center">
                  <label className="text-[12px] font-bold text-[#333]">Kode Desa</label>
                  <input
                    type="text"
                    readOnly
                    value={id.kodeDesa}
                    className="w-full max-w-[220px] rounded-none border border-[#d2d6de] bg-[#eeeeee] px-2.5 py-1.5 font-mono text-[12px] tabular-nums text-[#333]"
                  />
                </div>

                {/* Kepala Desa */}
                <div className="grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)] gap-1.5 sm:gap-4 items-center">
                  <label
                    htmlFor="kj-kades"
                    className="text-[12px] font-bold text-[#333]"
                  >
                    Nama Kepala Desa
                  </label>
                  <input
                    id="kj-kades"
                    type="text"
                    required
                    value={form.namaKepalaDesa}
                    onChange={(e) =>
                      setForm({ ...form, namaKepalaDesa: e.target.value })
                    }
                    placeholder="Nama lengkap Kepala Desa"
                    className="w-full rounded-none border border-[#d2d6de] bg-white px-2.5 py-1.5 text-[12px] text-[#333] focus:border-[#3c8dbc] focus:outline-none"
                  />
                </div>

                {/* Email */}
                <div className="grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)] gap-1.5 sm:gap-4 items-center">
                  <label
                    htmlFor="kj-email"
                    className="text-[12px] font-bold text-[#333]"
                  >
                    Email Desa <span className="text-[#dd4b39]">*</span>
                  </label>
                  <input
                    id="kj-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="pemdes@namadesa.desa.id"
                    className="w-full rounded-none border border-[#d2d6de] bg-white px-2.5 py-1.5 text-[12px] text-[#333] focus:border-[#3c8dbc] focus:outline-none"
                  />
                </div>

                {/* Domain */}
                <div className="grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)] gap-1.5 sm:gap-4 items-center">
                  <label
                    htmlFor="kj-domain"
                    className="text-[12px] font-bold text-[#333]"
                  >
                    Domain Website Desa <span className="text-[#dd4b39]">*</span>
                  </label>
                  <input
                    id="kj-domain"
                    type="text"
                    required
                    value={form.domain}
                    onChange={(e) => setForm({ ...form, domain: e.target.value })}
                    placeholder="namadesa.desa.id"
                    className="w-full rounded-none border border-[#d2d6de] bg-white px-2.5 py-1.5 font-mono text-[12px] text-[#333] focus:border-[#3c8dbc] focus:outline-none"
                  />
                </div>

                {/* Telepon */}
                <div className="grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)] gap-1.5 sm:gap-4 items-center">
                  <label
                    htmlFor="kj-telepon"
                    className="text-[12px] font-bold text-[#333]"
                  >
                    Nomor Telepon / WA
                  </label>
                  <input
                    id="kj-telepon"
                    type="text"
                    value={form.telepon}
                    onChange={(e) => setForm({ ...form, telepon: e.target.value })}
                    placeholder="08xxxxxxxxxx"
                    className="w-full rounded-none border border-[#d2d6de] bg-white px-2.5 py-1.5 font-mono text-[12px] tabular-nums text-[#333] focus:border-[#3c8dbc] focus:outline-none"
                  />
                </div>

                {/* Dokumen Kesepakatan Kerjasama */}
                <div className="grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)] gap-1.5 sm:gap-4 items-start">
                  <label className="text-[12px] font-bold text-[#333] sm:pt-1.5">
                    Unggah Dokumen Kesepakatan <span className="text-[#dd4b39]">*</span>
                  </label>
                  <div className="space-y-1.5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,image/png,image/jpeg,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <div className="flex w-full">
                      <input
                        type="text"
                        readOnly
                        value={form.dokumenNama}
                        placeholder="Pilih hasil scan perjanjian bermeterai (PDF/JPG/PNG)"
                        onClick={() => fileInputRef.current?.click()}
                        className="min-w-0 flex-1 cursor-pointer rounded-none border border-r-0 border-[#d2d6de] bg-[#f9fafc] px-2.5 py-1.5 text-[12px] text-[#333] placeholder:text-[#888] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        aria-label="Pilih berkas dokumen"
                        className="inline-flex h-[32px] w-[36px] shrink-0 items-center justify-center rounded-none bg-[#00c0ef] text-white hover:bg-[#00a7d0]"
                      >
                        <Search className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-[11px] text-[#666]">
                      Format PDF, JPG, atau PNG (maks. 2 MB).{' '}
                      <button
                        type="button"
                        onClick={() => setDocModalOpen(true)}
                        className="font-semibold text-[#3c8dbc] hover:underline"
                      >
                        Lihat template dokumen
                      </button>
                    </p>
                  </div>
                </div>

                {/* Syarat & Ketentuan */}
                <div className="grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)] gap-1.5 sm:gap-4 items-center pt-1">
                  <span className="hidden sm:block" />
                  <label className="inline-flex items-start gap-2 text-[12px] text-[#333] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.setujuSk}
                      onChange={(e) => setForm({ ...form, setujuSk: e.target.checked })}
                      className="mt-0.5"
                    />
                    <span>
                      Saya menyetujui{' '}
                      <button
                        type="button"
                        onClick={() => setTermsModalOpen(true)}
                        className="font-semibold text-[#3c8dbc] hover:underline"
                      >
                        Syarat dan Ketentuan
                      </button>{' '}
                      Pendaftaran Kerjasama.
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#f4f4f4] bg-[#fafafa] px-4 py-3 sm:px-5">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#dd4b39] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#c23321]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Batal</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#00a65a] px-4 py-1.5 text-[12px] font-semibold text-white hover:bg-[#008d4c]"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Daftar / Simpan</span>
                </button>
              </div>
            </form>
          )}
        </section>

        {/* RIGHT SIDEBAR: Panduan Pendaftaran */}
        <aside className="rounded-sm border border-[#d2d6de] border-t-[3px] border-t-[#00a65a] bg-white shadow-xs">
          <div className="border-b border-[#f4f4f4] px-4 py-3">
            <h2 className="text-[13.5px] font-bold text-[#333]">
              Alur Pendaftaran Kerjasama
            </h2>
          </div>
          <div className="p-4 text-[12px] leading-relaxed text-[#444] space-y-2.5">
            <ol className="list-decimal pl-4 space-y-2">
              <li>
                Unduh dan cetak dokumen <strong>Kesepakatan Kerjasama</strong>{' '}
                (matikan opsi <em>Headers and Footers</em> pada pengaturan cetak).
              </li>
              <li>Isi tanggal penandatanganan pada dokumen yang telah dicetak.</li>
              <li>
                Ditandatangani oleh <strong>Kepala Desa</strong> selaku Pihak Kesatu di
                atas meterai Rp10.000.
              </li>
              <li>
                Pindai (<em>scan</em>) dokumen yang telah ditandatangani dalam format
                PDF atau gambar.
              </li>
              <li>
                Unggah hasil pindai melalui formulir dan tekan{' '}
                <strong>Daftar / Simpan</strong>.
              </li>
              <li>
                Lakukan verifikasi email dan simpan dokumen fisik asli di arsip kantor
                desa.
              </li>
            </ol>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setDocModalOpen(true)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-[2px] bg-[#0073b7] px-3 py-2 text-[12px] font-semibold text-white hover:bg-[#005a8f]"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pratinjau & Cetak Dokumen</span>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Modal: Printable Dokumen Perjanjian Kerjasama */}
      {docModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setDocModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-sm border border-[#d2d6de] bg-white shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#605ca8] px-4 py-3 text-white">
              <h3 className="text-sm font-bold">Dokumen Kesepakatan Kerjasama</h3>
              <button
                type="button"
                onClick={() => setDocModalOpen(false)}
                className="rounded p-1 hover:bg-white/20"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 text-[13px] leading-relaxed text-[#222] space-y-4">
              <div className="text-center border-b-2 border-[#222] pb-3">
                <h4 className="font-bold uppercase tracking-wide text-[15px]">
                  KESEPAKATAN KERJASAMA
                </h4>
                <p className="text-xs text-[#555] mt-0.5">
                  Pemanfaatan Sistem Informasi Desa & Layanan Desa Digital
                </p>
              </div>

              <p>
                Pada hari ini, tanggal <strong>{todayLabel}</strong>, yang bertanda
                tangan di bawah ini:
              </p>

              <table className="w-full text-[12.5px]">
                <tbody>
                  <tr>
                    <td className="w-[170px] py-0.5">Nama Desa</td>
                    <td className="w-4">:</td>
                    <td className="font-semibold">{id.namaDesa}</td>
                  </tr>
                  <tr>
                    <td className="py-0.5">Kode Desa</td>
                    <td>:</td>
                    <td className="font-mono">{id.kodeDesa}</td>
                  </tr>
                  <tr>
                    <td className="py-0.5">Kecamatan / Kab. / Prov.</td>
                    <td>:</td>
                    <td>
                      {id.kecamatan} / {id.kabupaten} / {id.provinsi}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-0.5">Alamat Kantor Desa</td>
                    <td>:</td>
                    <td>{id.alamatKantor}</td>
                  </tr>
                  <tr>
                    <td className="py-0.5">Nama Kepala Desa</td>
                    <td>:</td>
                    <td className="font-semibold">
                      {form.namaKepalaDesa || id.namaKepalaDesa || '................................'}
                    </td>
                  </tr>
                </tbody>
              </table>

              <p>
                Selanjutnya disebut sebagai <strong>PIHAK KESATU</strong>, menyatakan
                sepakat untuk mendaftarkan desa dalam program kerjasama resmi pemanfaatan
                aplikasi dan layanan digital desa dengan ketentuan penggunaan yang berlaku.
              </p>

              <div className="pt-8 grid grid-cols-2 gap-6 text-center text-[12px]">
                <div>
                  <p>Mengetahui,</p>
                  <p className="font-semibold">PIHAK KEDUA</p>
                  <div className="h-16" />
                  <p className="underline font-medium">Tim Pelaksana Kerjasama</p>
                </div>
                <div>
                  <p>{id.kabupaten !== '-' ? id.kabupaten : '................'}, {todayLabel}</p>
                  <p className="font-semibold">PIHAK KESATU (Kepala Desa)</p>
                  <div className="h-16 flex items-center justify-center text-[10px] text-[#777] italic">
                    [ Meterai Rp10.000 ]
                  </div>
                  <p className="underline font-medium">
                    {form.namaKepalaDesa || id.namaKepalaDesa || '................................'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#f4f4f4] bg-[#fafafa] px-4 py-3">
              <button
                type="button"
                onClick={() => setDocModalOpen(false)}
                className="rounded-[2px] border border-[#d2d6de] bg-white px-3 py-1.5 text-xs font-medium text-[#333] hover:bg-[#f4f4f4]"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#605ca8] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#555299]"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cetak Dokumen</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Syarat & Ketentuan */}
      {termsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setTermsModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-sm border border-[#d2d6de] bg-white shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#3c8dbc] px-4 py-3 text-white">
              <h3 className="text-sm font-bold">Syarat dan Ketentuan Kerjasama</h3>
              <button
                type="button"
                onClick={() => setTermsModalOpen(false)}
                className="rounded p-1 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4 text-[12.5px] leading-relaxed text-[#333] space-y-2">
              <p>1. Pendaftaran dilakukan menggunakan identitas resmi desa yang sah dan akurat.</p>
              <p>
                2. Dokumen kesepakatan wajib ditandatangani oleh Kepala Desa di atas meterai
                Rp10.000 dan disimpan salinan fisiknya di kantor desa.
              </p>
              <p>
                3. Alamat email dan domain website yang didaftarkan digunakan untuk proses
                verifikasi serta pemberitahuan status kerjasama.
              </p>
              <p>
                4. Pemerintah desa bertanggung jawab menjaga kerahasiaan akun administrator
                dan data kependudukan sesuai peraturan perlindungan data yang berlaku.
              </p>
            </div>
            <div className="flex justify-end border-t border-[#f4f4f4] px-4 py-3">
              <button
                type="button"
                onClick={() => {
                  setForm((prev) => ({ ...prev, setujuSk: true }));
                  setTermsModalOpen(false);
                }}
                className="rounded-[2px] bg-[#00a65a] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#008d4c]"
              >
                Saya Mengerti & Setuju
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
