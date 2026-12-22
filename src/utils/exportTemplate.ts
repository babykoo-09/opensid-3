import * as XLSX from 'xlsx';
import type { Official, VillageIdentity } from '../data/initialSeed';
import { formatVillageDisplayName, getTimezoneMeta, loadAppSettings } from './appSettings';

export type ExportCell = string | number | boolean | null | undefined;
/** @deprecated Use ExportCell */
export type CsvCell = ExportCell;

export interface ExportMetaInfo {
  label: string;
  value: string;
}

export interface ExcelSheetSpec {
  /** Worksheet tab name (max 31 chars, sanitized automatically). */
  sheetName: string;
  /** Optional title printed at top of the worksheet. */
  title?: string;
  /** Optional subtitle shown under title. */
  subtitle?: string;
  /** Column header labels. */
  headers: string[];
  /** Table body rows. */
  rows: ExportCell[][];
  /** Optional summary / total row appended below the table. */
  summaryRow?: ExportCell[];
}

export interface ExcelHeaderMerge {
  r1: number;
  c1: number;
  r2: number;
  c2: number;
}

export interface ExcelTemplateOptions {
  /** Base filename without extension (auto-appended with date slug and .xlsx). */
  filename: string;
  /** Main worksheet tab name (default: 'Data'). */
  sheetName?: string;
  /** Document title shown in the Excel header metadata block. */
  title: string;
  /** Optional subtitle / active filter / period description. */
  subtitle?: string;
  /** Optional village identity from PortalContext. */
  identity?: Partial<VillageIdentity>;
  /** Extra key-value metadata rows above the table header. */
  meta?: ExportMetaInfo[];
  /** Column header labels. */
  headers: string[];
  /** Optional multi-row grouped header override (replaces single `headers` row if set). */
  headerRows?: ExportCell[][];
  /** Optional merges for `headerRows` (0-indexed relative to table header start). */
  headerMerges?: ExcelHeaderMerge[];
  /** Table body rows. */
  rows: ExportCell[][];
  /** Optional summary / total row appended below the table. */
  summaryRow?: ExportCell[];
  /** Include Kop / metadata header block at top of worksheet (default: true). */
  includeHeader?: boolean;
  /** Optional additional worksheets appended to the same .xlsx workbook. */
  extraSheets?: ExcelSheetSpec[];
}

export interface PrintColumn {
  label: string;
  align?: 'left' | 'center' | 'right';
  width?: string;
  mono?: boolean;
}

export interface PrintHeaderCell {
  label: string;
  colSpan?: number;
  rowSpan?: number;
  align?: 'left' | 'center' | 'right';
}

export interface PrintSummaryItem {
  label: string;
  value: string | number;
}

export interface PrintTemplateOptions {
  /** Document title printed below Kop Desa. */
  title: string;
  /** Optional subtitle / active tab / period. */
  subtitle?: string;
  /** Optional village identity from PortalContext. */
  identity?: Partial<VillageIdentity>;
  /** Optional officials list to auto-resolve Sekretaris Desa signature. */
  officials?: Official[];
  /** Paper orientation (default: 'portrait'). */
  orientation?: 'portrait' | 'landscape';
  /** Extra metadata pairs shown below title. */
  meta?: ExportMetaInfo[];
  /** Optional compact KPI summary cards above the table. */
  summaryCards?: PrintSummaryItem[];
  /** Column definitions. */
  columns: PrintColumn[];
  /** Optional multi-row grouped header override (escaped safely). */
  headerRows?: PrintHeaderCell[][];
  /** Optional compact font mode for very wide official registers. */
  compact?: boolean;
  /** Table body rows (must align with columns). */
  rows: CsvCell[][];
  /** Optional bold footer/total row. */
  footerRow?: CsvCell[];
  /** Optional notes printed below the table. */
  notes?: string;
  /** Include official signature block (default: true). */
  showSignature?: boolean;
  /** Custom right-side signature title (default: 'Kepala Desa'). */
  rightSignerTitle?: string;
  /** Custom left-side signature title (default: 'Mengetahui, Sekretaris Desa'). */
  leftSignerTitle?: string;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatIndonesianPrintDate(date = new Date()): string {
  try {
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return getTodayIso();
  }
}

export function formatIndonesianPrintDateTime(date = new Date()): string {
  const app = loadAppSettings();
  const { iana, label } = getTimezoneMeta(app.timezone);
  try {
    return (
      date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        timeZone: iana,
      }) +
      ' ' +
      date
        .toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: iana,
        })
        .replace(/\./g, ':') +
      ` ${label}`
    );
  } catch {
    return getTodayIso();
  }
}

function slugifyFilename(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/\.(csv|xlsx|xls)$/i, '')
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'laporan-opensid'
  );
}

function sanitizeSheetName(name: string, fallback: string): string {
  const cleaned = name
    .replace(/[\\/?*[\]:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 31);
  return cleaned || fallback;
}

function normalizeExcelCell(value: ExportCell): string | number | boolean {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return Number.isFinite(value) ? value : '';
  if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak';
  let str = String(value).replace(/\r?\n/g, ' ').trim();
  // Neutralize spreadsheet formula injection for untrusted strings starting with =, @, \t, \r
  if (/^[=@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return str;
}

function escapeHtml(value: CsvCell): string {
  if (value === null || value === undefined || value === '') return '-';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveIdentity(identity?: Partial<VillageIdentity>) {
  const namaDesa = identity?.namaDesa?.trim() || '[Nama Desa]';
  const kecamatan = identity?.kecamatan?.trim() || '[Kecamatan]';
  const kabupaten = identity?.kabupaten?.trim() || '[Kabupaten]';
  const provinsi = identity?.provinsi?.trim() || '';
  const alamatKantor = identity?.alamatKantor?.trim() || 'Alamat kantor desa belum diatur';
  const kodePos = identity?.kodePos?.trim() || '';
  const telepon = identity?.telepon?.trim() || '';
  const email = identity?.email?.trim() || '';
  const website = identity?.website?.trim() || '';
  const namaKepalaDesa = identity?.namaKepalaDesa?.trim() || '[Nama Kepala Desa]';
  const nipKepalaDesa = identity?.nipKepalaDesa?.trim() || '';

  return {
    namaDesa,
    kecamatan,
    kabupaten,
    provinsi,
    alamatKantor,
    kodePos,
    telepon,
    email,
    website,
    namaKepalaDesa,
    nipKepalaDesa,
  };
}

function resolveSekretarisName(officials?: Official[]): { nama: string; niap?: string } {
  if (!Array.isArray(officials)) {
    return { nama: '[Nama Sekretaris Desa]' };
  }
  const sekdes = officials.find((o) =>
    o.jabatan.toLowerCase().includes('sekretaris')
  );
  if (!sekdes) return { nama: '[Nama Sekretaris Desa]' };
  return { nama: sekdes.nama, niap: sekdes.niap };
}

function buildWorksheet(
  aoa: (string | number | boolean)[][],
  colCount: number,
  mergeRowIndices: number[],
  headerRowIdx: number,
  extraMerges: XLSX.Range[] = [],
  minColWidth = 10
): XLSX.WorkSheet {
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  const merges: XLSX.Range[] = [];
  if (colCount > 1 && mergeRowIndices.length > 0) {
    for (const r of mergeRowIndices) {
      merges.push({ s: { r, c: 0 }, e: { r, c: colCount - 1 } });
    }
  }
  if (extraMerges.length > 0) {
    merges.push(...extraMerges);
  }
  if (merges.length > 0) {
    ws['!merges'] = merges;
  }
  const colWidths: number[] = Array(Math.max(1, colCount)).fill(minColWidth);
  for (let r = headerRowIdx; r < aoa.length; r++) {
    const row = aoa[r];
    if (!row) continue;
    for (let c = 0; c < colCount; c++) {
      const val = row[c];
      const len = val === undefined || val === null ? 0 : String(val).length;
      colWidths[c] = Math.min(48, Math.max(colWidths[c], len + 3));
    }
  }
  ws['!cols'] = colWidths.map((wch) => ({ wch }));
  return ws;
}

/**
 * Generates and downloads a neatly formatted Excel (.xlsx) workbook with an
 * official Kop Desa header block, auto-sized columns, optional total row,
 * optional extra worksheets, and a date-stamped filename.
 */
export function downloadExcelTemplate(options: ExcelTemplateOptions): void {
  const {
    filename,
    sheetName = 'Data',
    title,
    subtitle,
    identity,
    meta = [],
    headers,
    headerRows,
    headerMerges = [],
    rows,
    summaryRow,
    includeHeader = true,
    extraSheets = [],
  } = options;

  const app = loadAppSettings();
  const id = resolveIdentity(identity);
  const fullVillageLabel = formatVillageDisplayName(id.namaDesa, app.sebutanDesa);
  const colCount = Math.max(1, headers.length);

  const aoa: (string | number | boolean)[][] = [];
  const mergeRows: number[] = [];

  if (includeHeader) {
    const instansi = `PEMERINTAH KABUPATEN ${id.kabupaten.toUpperCase()} - KECAMATAN ${id.kecamatan.toUpperCase()} - ${fullVillageLabel.toUpperCase()}`;
    mergeRows.push(aoa.length);
    aoa.push([normalizeExcelCell(instansi)]);
    mergeRows.push(aoa.length);
    aoa.push([normalizeExcelCell(title.toUpperCase())]);
    if (subtitle) {
      mergeRows.push(aoa.length);
      aoa.push([normalizeExcelCell(subtitle)]);
    }
    const contactParts = [
      id.alamatKantor,
      id.kodePos ? `Kode Pos ${id.kodePos}` : '',
      id.telepon ? `Telp: ${id.telepon}` : '',
      id.email ? `Email: ${id.email}` : '',
    ].filter(Boolean);
    if (contactParts.length > 0) {
      mergeRows.push(aoa.length);
      aoa.push([normalizeExcelCell(contactParts.join(' | '))]);
    }
    aoa.push(['Tanggal Unduh', normalizeExcelCell(formatIndonesianPrintDateTime())]);
    aoa.push(['Jumlah Baris Data', rows.length]);
    for (const item of meta) {
      aoa.push([normalizeExcelCell(item.label), normalizeExcelCell(item.value)]);
    }
    aoa.push([]); // blank separator row before table
  }

  const headerRowIdx = aoa.length;
  const excelHeaderMerges: XLSX.Range[] = [];
  if (headerRows && headerRows.length > 0) {
    for (const hr of headerRows) {
      aoa.push(hr.map((h) => normalizeExcelCell(h)));
    }
    for (const m of headerMerges) {
      excelHeaderMerges.push({
        s: { r: headerRowIdx + m.r1, c: m.c1 },
        e: { r: headerRowIdx + m.r2, c: m.c2 },
      });
    }
  } else {
    aoa.push(headers.map((h) => normalizeExcelCell(h)));
  }
  const bodyStartIdx = aoa.length;
  for (const row of rows) {
    aoa.push(row.map((cell) => normalizeExcelCell(cell)));
  }
  if (summaryRow && summaryRow.length > 0) {
    aoa.push(summaryRow.map((cell) => normalizeExcelCell(cell)));
  }

  const wb = XLSX.utils.book_new();
  const mainWs = buildWorksheet(
    aoa,
    colCount,
    mergeRows,
    headerRows && headerRows.length > 0 ? bodyStartIdx : headerRowIdx,
    excelHeaderMerges,
    headerRows && headerRows.length > 0 ? 9 : 12
  );
  XLSX.utils.book_append_sheet(wb, mainWs, sanitizeSheetName(sheetName, 'Data'));

  extraSheets.forEach((extra, idx) => {
    const extraCols = Math.max(1, extra.headers.length);
    const extraAoa: (string | number | boolean)[][] = [];
    const extraMerges: number[] = [];
    if (extra.title) {
      extraMerges.push(extraAoa.length);
      extraAoa.push([normalizeExcelCell(extra.title.toUpperCase())]);
    }
    if (extra.subtitle) {
      extraMerges.push(extraAoa.length);
      extraAoa.push([normalizeExcelCell(extra.subtitle)]);
    }
    if (extra.title || extra.subtitle) {
      extraAoa.push([]);
    }
    const extraHeaderIdx = extraAoa.length;
    extraAoa.push(extra.headers.map((h) => normalizeExcelCell(h)));
    for (const r of extra.rows) {
      extraAoa.push(r.map((cell) => normalizeExcelCell(cell)));
    }
    if (extra.summaryRow && extra.summaryRow.length > 0) {
      extraAoa.push(extra.summaryRow.map((cell) => normalizeExcelCell(cell)));
    }
    const ws = buildWorksheet(extraAoa, extraCols, extraMerges, extraHeaderIdx);
    XLSX.utils.book_append_sheet(
      wb,
      ws,
      sanitizeSheetName(extra.sheetName, `Lampiran ${idx + 1}`)
    );
  });

  const safeBase = slugifyFilename(filename);
  const dateSuffix = getTodayIso();
  const outName = safeBase.endsWith(dateSuffix)
    ? `${safeBase}.xlsx`
    : `${safeBase}-${dateSuffix}.xlsx`;

  XLSX.writeFile(wb, outName);
}

/**
 * Generates an automatic official A4 print document (Kop Desa, title,
 * metadata strip, styled table, optional summary cards & footer total row,
 * and signature block) and invokes browser print via an isolated hidden iframe
 * without using window.open.
 */
export function printReportTemplate(options: PrintTemplateOptions): void {
  const app = loadAppSettings();
  const {
    title,
    subtitle,
    identity,
    officials,
    orientation = 'portrait',
    meta = [],
    summaryCards = [],
    columns,
    headerRows,
    compact = false,
    rows,
    footerRow,
    notes,
    showSignature = true,
    rightSignerTitle = `Kepala ${app.sebutanDesa}`,
    leftSignerTitle = `Mengetahui, Sekretaris ${app.sebutanDesa}`,
  } = options;

  const id = resolveIdentity(identity);
  const fullVillageLabel = formatVillageDisplayName(id.namaDesa, app.sebutanDesa);
  const sekdes = resolveSekretarisName(officials);
  const printedAt = formatIndonesianPrintDateTime();
  const printedDate = formatIndonesianPrintDate();

  const contactLine = [
    id.alamatKantor,
    id.kodePos ? `Kode Pos ${id.kodePos}` : '',
    id.telepon ? `Telp. ${id.telepon}` : '',
    id.email ? `Email: ${id.email}` : '',
    id.website ? `Web: ${id.website}` : '',
  ]
    .filter(Boolean)
    .map((part) => escapeHtml(part))
    .join(' &nbsp;&bull;&nbsp; ');

  const allMeta: ExportMetaInfo[] = [
    { label: 'Tanggal Cetak', value: printedAt },
    { label: 'Total Data', value: `${rows.length} baris` },
    ...meta,
  ];

  const metaHtml = allMeta
    .map(
      (item) => `
      <div class="meta-item">
        <span class="meta-label">${escapeHtml(item.label)}:</span>
        <span class="meta-value">${escapeHtml(item.value)}</span>
      </div>`
    )
    .join('');

  const summaryHtml =
    summaryCards.length > 0
      ? `<div class="summary-grid">${summaryCards
          .map(
            (card) => `
        <div class="summary-card">
          <div class="summary-label">${escapeHtml(card.label)}</div>
          <div class="summary-value">${escapeHtml(card.value)}</div>
        </div>`
          )
          .join('')}</div>`
      : '';

  const theadHtml =
    headerRows && headerRows.length > 0
      ? headerRows
          .map(
            (hr) =>
              `<tr>${hr
                .map((cell) => {
                  const align = cell.align ?? 'center';
                  const cs = cell.colSpan && cell.colSpan > 1 ? ` colspan="${cell.colSpan}"` : '';
                  const rs = cell.rowSpan && cell.rowSpan > 1 ? ` rowspan="${cell.rowSpan}"` : '';
                  return `<th${cs}${rs} style="text-align:${align};">${escapeHtml(cell.label)}</th>`;
                })
                .join('')}</tr>`
          )
          .join('')
      : `<tr>${columns
          .map((col) => {
            const align = col.align ?? 'left';
            const widthStyle = col.width ? `width:${col.width};` : '';
            return `<th style="text-align:${align};${widthStyle}">${escapeHtml(col.label)}</th>`;
          })
          .join('')}</tr>`;

  const tbodyHtml =
    rows.length === 0
      ? `<tr><td colspan="${columns.length}" class="empty-row">Tidak ada data untuk dicetak.</td></tr>`
      : rows
          .map(
            (row, idx) => `
        <tr class="${idx % 2 === 1 ? 'zebra' : ''}">
          ${columns
            .map((col, ci) => {
              const align = col.align ?? 'left';
              const monoClass = col.mono ? 'mono' : '';
              return `<td class="${monoClass}" style="text-align:${align};">${escapeHtml(
                row[ci]
              )}</td>`;
            })
            .join('')}
        </tr>`
          )
          .join('');

  const tfootHtml =
    footerRow && footerRow.length > 0
      ? `<tfoot><tr>${columns
          .map((col, ci) => {
            const align = col.align ?? 'left';
            const monoClass = col.mono ? 'mono' : '';
            return `<td class="${monoClass}" style="text-align:${align};">${escapeHtml(
              footerRow[ci]
            )}</td>`;
          })
          .join('')}</tr></tfoot>`
      : '';

  const notesHtml = notes
    ? `<div class="notes-box"><strong>Catatan:</strong> ${escapeHtml(notes)}</div>`
    : '';

  const signatureHtml = showSignature
    ? `
    <div class="signature-section">
      <div class="sig-col">
        <p class="sig-role">${escapeHtml(leftSignerTitle)}</p>
        <div class="sig-space"></div>
        <p class="sig-name">${escapeHtml(sekdes.nama)}</p>
        ${sekdes.niap ? `<p class="sig-nip">NIAP. ${escapeHtml(sekdes.niap)}</p>` : ''}
      </div>
      <div class="sig-col">
        <p class="sig-date">${escapeHtml(fullVillageLabel)}, ${escapeHtml(printedDate)}</p>
        <p class="sig-role">${escapeHtml(rightSignerTitle)} ${escapeHtml(id.namaDesa)}</p>
        <div class="sig-space"></div>
        <p class="sig-name">${escapeHtml(id.namaKepalaDesa)}</p>
        ${
          id.nipKepalaDesa
            ? `<p class="sig-nip">NIP. ${escapeHtml(id.nipKepalaDesa)}</p>`
            : ''
        }
      </div>
    </div>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)} — ${escapeHtml(fullVillageLabel)}</title>
  <style>
    @page {
      size: A4 ${orientation};
      margin: 12mm 12mm 14mm 12mm;
    }
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: 0;
      font-family: "Open Sans", "Segoe UI", Arial, sans-serif;
      font-size: 9.5pt;
      line-height: 1.4;
      color: #0f172a;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .kop {
      text-align: center;
      border-bottom: 3px double #0f172a;
      padding-bottom: 8px;
      margin-bottom: 14px;
    }
    .kop-kab {
      margin: 0;
      font-size: 11pt;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #0f172a;
    }
    .kop-kec {
      margin: 1px 0 0;
      font-size: 10.5pt;
      font-weight: 600;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      color: #1e293b;
    }
    .kop-desa {
      margin: 2px 0 0;
      font-size: 15pt;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #0077b6;
    }
    .kop-address {
      margin: 4px 0 0;
      font-size: 8pt;
      color: #475569;
    }
    .doc-header {
      text-align: center;
      margin-bottom: 10px;
    }
    .doc-title {
      margin: 0;
      font-size: 12pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: #0f172a;
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .doc-subtitle {
      margin: 3px 0 0;
      font-size: 9pt;
      color: #475569;
    }
    .meta-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 18px;
      background: #f0f7ff;
      border: 1px solid #cbd5e1;
      border-left: 3px solid #0077b6;
      border-radius: 4px;
      padding: 6px 10px;
      margin-bottom: 10px;
      font-size: 8.2pt;
    }
    .meta-item {
      display: inline-flex;
      gap: 4px;
    }
    .meta-label {
      font-weight: 600;
      color: #475569;
    }
    .meta-value {
      font-weight: 700;
      color: #0f172a;
    }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
      gap: 8px;
      margin-bottom: 10px;
    }
    .summary-card {
      border: 1px solid #cbd5e1;
      border-top: 2px solid #0077b6;
      border-radius: 4px;
      padding: 6px 8px;
      background: #fafcff;
    }
    .summary-label {
      font-size: 7.5pt;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: #475569;
    }
    .summary-value {
      margin-top: 2px;
      font-size: 11pt;
      font-weight: 700;
      color: #0f172a;
      font-variant-numeric: tabular-nums;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: ${compact ? '6.2pt' : '8.2pt'};
      margin-bottom: 12px;
    }
    thead {
      display: table-header-group;
    }
    tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    th {
      background: #0077b6;
      color: #ffffff;
      font-weight: 700;
      padding: ${compact ? '3px 2px' : '6px 6px'};
      border: 1px solid #005f92;
      font-size: ${compact ? '5.8pt' : '7.8pt'};
      letter-spacing: 0.01em;
      text-transform: uppercase;
      vertical-align: middle;
    }
    td {
      padding: ${compact ? '3px 2px' : '5px 6px'};
      border: 1px solid #cbd5e1;
      vertical-align: top;
      color: #0f172a;
      word-break: break-word;
    }
    tr.zebra td {
      background: #f8fafc;
    }
    tfoot td {
      background: #e0efff;
      font-weight: 700;
      border-top: 2px solid #0077b6;
      color: #0f172a;
    }
    .mono {
      font-family: "IBM Plex Mono", Consolas, monospace;
      font-variant-numeric: tabular-nums;
      font-size: 7.8pt;
    }
    .empty-row {
      text-align: center;
      color: #64748b;
      padding: 16px;
      font-style: italic;
    }
    .notes-box {
      font-size: 8pt;
      color: #475569;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      padding: 6px 9px;
      margin-bottom: 12px;
    }
    .signature-section {
      display: flex;
      justify-content: space-between;
      margin-top: 18px;
      break-inside: avoid;
      page-break-inside: avoid;
      font-size: 8.8pt;
    }
    .sig-col {
      width: 42%;
      text-align: center;
    }
    .sig-date {
      margin: 0 0 2px;
      color: #334155;
    }
    .sig-role {
      margin: 0;
      font-weight: 600;
      color: #0f172a;
    }
    .sig-space {
      height: 56px;
    }
    .sig-name {
      margin: 0;
      font-weight: 700;
      text-decoration: underline;
      text-underline-offset: 2px;
      color: #0f172a;
    }
    .sig-nip {
      margin: 2px 0 0;
      font-size: 7.8pt;
      color: #475569;
      font-family: "IBM Plex Mono", Consolas, monospace;
    }
    .doc-footer {
      margin-top: 16px;
      padding-top: 6px;
      border-top: 1px solid #e2e8f0;
      font-size: 7.2pt;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <header class="kop">
    <p class="kop-kab">Pemerintah Kabupaten ${escapeHtml(id.kabupaten)}${
      id.provinsi ? ` &bull; Provinsi ${escapeHtml(id.provinsi)}` : ''
    }</p>
    <p class="kop-kec">Kecamatan ${escapeHtml(id.kecamatan)}</p>
    <p class="kop-desa">Kantor ${escapeHtml(fullVillageLabel)}</p>
    <p class="kop-address">${contactLine}</p>
  </header>

  <section class="doc-header">
    <h1 class="doc-title">${escapeHtml(title)}</h1>
    ${subtitle ? `<p class="doc-subtitle">${escapeHtml(subtitle)}</p>` : ''}
  </section>

  <section class="meta-bar">${metaHtml}</section>
  ${summaryHtml}

  <table>
    <thead>${theadHtml}</thead>
    <tbody>${tbodyHtml}</tbody>
    ${tfootHtml}
  </table>

  ${notesHtml}
  ${signatureHtml}

  <footer class="doc-footer">
    <span>Dicetak otomatis melalui ${escapeHtml(app.title)}</span>
    <span>${escapeHtml(printedAt)}</span>
  </footer>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';

  document.body.appendChild(iframe);

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1000);
  };

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    cleanup();
    window.print();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      window.print();
    } finally {
      cleanup();
    }
  }, 180);
}
