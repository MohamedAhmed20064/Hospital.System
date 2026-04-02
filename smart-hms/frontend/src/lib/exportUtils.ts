/**
 * Export utilities — CSV and PDF generation
 * @provoheal-redesign — modular, no external dependencies
 */

/* ------------------------------------------------------------------ */
/*  CSV Export                                                         */
/* ------------------------------------------------------------------ */

export interface CsvColumn<T> {
  key: keyof T | string;
  header: string;
  /** Optional formatter – raw value is used when omitted */
  format?: (row: T) => string;
}

/**
 * Export an array of objects to a downloadable CSV file.
 */
export function exportToCSV<T extends Record<string, unknown>>(
  rows: T[],
  columns: CsvColumn<T>[],
  filename = 'export.csv',
) {
  if (rows.length === 0) return;

  const headerLine = columns.map((c) => `"${c.header}"`).join(',');

  const dataLines = rows.map((row) =>
    columns
      .map((col) => {
        const raw = col.format
          ? col.format(row)
          : String((row as Record<string, unknown>)[col.key as string] ?? '');
        // Escape double-quotes
        return `"${raw.replace(/"/g, '""')}"`;
      })
      .join(','),
  );

  const csvContent = [headerLine, ...dataLines].join('\n');
  downloadBlob(csvContent, filename, 'text/csv;charset=utf-8;');
}

/* ------------------------------------------------------------------ */
/*  PDF Export (print-based, zero-dependency)                          */
/* ------------------------------------------------------------------ */

export interface PdfColumn<T> {
  key: keyof T | string;
  header: string;
  format?: (row: T) => string;
}

/**
 * Open a styled print dialog for the supplied data (acts as PDF export
 * when the user selects "Save as PDF" in the print dialog).
 */
export function exportToPDF<T extends Record<string, unknown>>(
  rows: T[],
  columns: PdfColumn<T>[],
  title = 'Report',
) {
  if (rows.length === 0) return;

  const headerCells = columns
    .map(
      (c) =>
        `<th style="padding:8px 12px;text-align:left;border-bottom:2px solid #e2e8f0;font-size:12px;color:#475569;">${c.header}</th>`,
    )
    .join('');

  const bodyRows = rows
    .map(
      (row) =>
        `<tr>${columns
          .map((col) => {
            const val = col.format
              ? col.format(row)
              : String((row as Record<string, unknown>)[col.key as string] ?? '');
            return `<td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;font-size:12px;color:#334155;">${val}</td>`;
          })
          .join('')}</tr>`,
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${title}</title>
      <style>
        @page { margin: 20mm; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1e293b; }
        h1 { font-size: 18px; margin-bottom: 4px; }
        p.meta { font-size: 12px; color: #64748b; margin-bottom: 16px; }
        table { width: 100%; border-collapse: collapse; }
      </style>
    </head>
    <body>
      <h1>${title}</h1>
      <p class="meta">Generated on ${new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })} at ${new Date().toLocaleTimeString()}</p>
      <table>
        <thead><tr>${headerCells}</tr></thead>
        <tbody>${bodyRows}</tbody>
      </table>
    </body>
    </html>
  `;

  const win = window.open('', '_blank');
  if (!win) return;
  win.document.write(html);
  win.document.close();
  win.focus();
  win.print();
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function downloadBlob(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
