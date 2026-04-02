import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import html2pdf from 'html2pdf.js';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';
import SectionTitle from '../components/ui/SectionTitle';
import Skeleton from '../components/ui/Skeleton';
import { useToast } from '../hooks/useToast';
import { getApiErrorMessage } from '../lib/appError';
import api from '../services/api';

interface Report {
  id: string;
  type: string;
  title: string;
  fileUrl?: string;
  contentText?: string;
  createdAt: string;
  patient: { id: string; name: string };
}

interface ReportForm {
  patientId: string;
  appointmentId: string;
  type: string;
  title: string;
  fileUrl: string;
  contentText: string;
}

const emptyForm: ReportForm = {
  patientId: '',
  appointmentId: '',
  type: 'NOTE',
  title: '',
  fileUrl: '',
  contentText: '',
};

/* ------------------------------------------------------------------ */
/*  Generates a print-friendly HTML document for a report              */
/*  All class names prefixed with "rpt-" to avoid Tailwind collisions  */
/* ------------------------------------------------------------------ */
function buildReportContent(report: Report): { css: string; body: string } {
  const typeLabels: Record<string, string> = { LAB: 'Lab Result', RADIOLOGY: 'Radiology', NOTE: 'Clinical Note' };
  const typeColors: Record<string, string> = { LAB: '#7c3aed', RADIOLOGY: '#0891b2', NOTE: '#d97706' };
  const color = typeColors[report.type] || '#475569';
  const label = typeLabels[report.type] || report.type;
  const date = new Date(report.createdAt);
  const dateStr = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const css = `
    .rpt-root {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important;
      color: #1e293b !important;
      padding: 40px !important;
      max-width: 800px !important;
      margin: 0 auto !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      background: white !important;
      line-height: 1.5 !important;
    }
    .rpt-root * { margin: 0; padding: 0; box-sizing: border-box; }
    .rpt-header {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      border-bottom: 3px solid ${color} !important;
      padding-bottom: 16px !important;
      margin-bottom: 24px !important;
    }
    .rpt-logo-area { display: flex !important; align-items: center !important; gap: 12px !important; }
    .rpt-logo-icon {
      width: 44px !important; height: 44px !important; background: #2563eb !important;
      border-radius: 10px !important; display: flex !important; align-items: center !important;
      justify-content: center !important; color: white !important; font-weight: 700 !important; font-size: 18px !important;
    }
    .rpt-logo-text { font-size: 20px !important; font-weight: 700 !important; color: #1e293b !important; }
    .rpt-logo-sub { font-size: 11px !important; color: #64748b !important; margin-top: 2px !important; }
    .rpt-report-id { font-size: 11px !important; color: #94a3b8 !important; text-align: right !important; }
    .rpt-type-badge {
      display: inline-block !important; padding: 4px 14px !important; border-radius: 999px !important;
      font-size: 12px !important; font-weight: 600 !important; color: white !important;
      background: ${color} !important; margin-bottom: 16px !important;
    }
    .rpt-title { font-size: 22px !important; font-weight: 700 !important; color: #0f172a !important; margin-bottom: 8px !important; }
    .rpt-meta-grid {
      display: grid !important; grid-template-columns: 1fr 1fr !important; gap: 12px !important;
      background: #f8fafc !important; border: 1px solid #e2e8f0 !important;
      border-radius: 12px !important; padding: 16px 20px !important; margin-bottom: 24px !important;
    }
    .rpt-meta-item label {
      display: block !important; font-size: 10px !important; font-weight: 600 !important;
      text-transform: uppercase !important; letter-spacing: 0.5px !important;
      color: #94a3b8 !important; margin-bottom: 4px !important;
    }
    .rpt-meta-item span { font-size: 14px !important; font-weight: 500 !important; color: #334155 !important; }
    .rpt-content-section { margin-top: 20px !important; }
    .rpt-content-section h3 {
      font-size: 13px !important; font-weight: 600 !important; text-transform: uppercase !important;
      letter-spacing: 0.5px !important; color: #64748b !important; margin-bottom: 10px !important;
      padding-bottom: 6px !important; border-bottom: 1px solid #e2e8f0 !important;
    }
    .rpt-content-body {
      font-size: 14px !important; line-height: 1.8 !important; color: #334155 !important;
      white-space: pre-wrap !important; background: #fafbfc !important;
      border: 1px solid #e2e8f0 !important; border-radius: 10px !important; padding: 20px !important;
    }
    .rpt-footer {
      margin-top: 40px !important; padding-top: 16px !important; border-top: 1px solid #e2e8f0 !important;
      display: flex !important; justify-content: space-between !important; align-items: center !important;
    }
    .rpt-footer-left, .rpt-footer-right { font-size: 11px !important; color: #94a3b8 !important; }
    .rpt-signature-area {
      margin-top: 48px !important; display: grid !important;
      grid-template-columns: 1fr 1fr !important; gap: 40px !important;
    }
    .rpt-signature-box { text-align: center !important; }
    .rpt-signature-line {
      border-top: 1px solid #cbd5e1 !important; margin-top: 50px !important;
      padding-top: 8px !important; font-size: 12px !important; color: #64748b !important;
    }
  `;

  const body = `
  <div class="rpt-header">
    <div class="rpt-logo-area">
      <div class="rpt-logo-icon">+</div>
      <div>
        <div class="rpt-logo-text">Ivora</div>
        <div class="rpt-logo-sub">Hospital Management System</div>
      </div>
    </div>
    <div class="rpt-report-id">
      Report ID: ${report.id.slice(0, 8).toUpperCase()}<br/>
      Generated: ${new Date().toLocaleDateString()}
    </div>
  </div>

  <div class="rpt-type-badge">${label}</div>
  <h1 class="rpt-title">${report.title}</h1>

  <div class="rpt-meta-grid">
    <div class="rpt-meta-item">
      <label>Patient Name</label>
      <span>${report.patient.name}</span>
    </div>
    <div class="rpt-meta-item">
      <label>Report Type</label>
      <span>${label}</span>
    </div>
    <div class="rpt-meta-item">
      <label>Date Created</label>
      <span>${dateStr}</span>
    </div>
    <div class="rpt-meta-item">
      <label>Time</label>
      <span>${timeStr}</span>
    </div>
  </div>

  ${report.contentText ? `
  <div class="rpt-content-section">
    <h3>Report Content</h3>
    <div class="rpt-content-body">${report.contentText}</div>
  </div>` : ''}

  ${report.fileUrl ? `
  <div class="rpt-content-section">
    <h3>Attached File</h3>
    <a href="${report.fileUrl}" style="color:${color};font-size:14px;">${report.fileUrl}</a>
  </div>` : ''}

  <div class="rpt-signature-area">
    <div class="rpt-signature-box">
      <div class="rpt-signature-line">Physician Signature</div>
    </div>
    <div class="rpt-signature-box">
      <div class="rpt-signature-line">Date &amp; Stamp</div>
    </div>
  </div>

  <div class="rpt-footer">
    <div class="rpt-footer-left">Ivora — Confidential Medical Document</div>
    <div class="rpt-footer-right">Page 1 of 1</div>
  </div>`;

  return { css, body };
}

export default function Reports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [form, setForm] = useState<ReportForm>(emptyForm);
  const [patients, setPatients] = useState<Array<{ id: string; name: string }>>([]);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const fetchReports = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const response = await api.get('/reports', { params: { page, limit: 15 } });
      setReports(response.data.data);
      setPagination(response.data.pagination);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to fetch reports'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const fetchPatients = useCallback(async () => {
    try {
      const response = await api.get('/patients', { params: { limit: 100 } });
      setPatients(response.data.data);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to fetch patients'), 'error');
    }
  }, [showToast]);

  useEffect(() => {
    fetchReports();
    fetchPatients();
  }, [fetchReports, fetchPatients]);

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload: Record<string, string> = {
        patientId: form.patientId,
        type: form.type,
        title: form.title,
      };
      if (form.appointmentId) payload.appointmentId = form.appointmentId;
      if (form.fileUrl) payload.fileUrl = form.fileUrl;
      if (form.contentText) payload.contentText = form.contentText;

      await api.post('/reports', payload);
      showToast('Report created successfully', 'success');
      setCreateModalOpen(false);
      fetchReports(pagination.page);
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Error creating report'));
    } finally {
      setSaving(false);
    }
  };

  /* ---- Print handler ---- */
  /* Injects report into current page with @media print styles, calls window.print() */
  const handlePrint = useCallback((report: Report) => {
    const { css, body } = buildReportContent(report);

    // Create print-only container
    const overlay = document.createElement('div');
    overlay.id = 'report-print-overlay';

    // Scoped styles + @media print to hide everything else
    const styleEl = document.createElement('style');
    styleEl.textContent = `
      ${css}
      @media print {
        body > *:not(#report-print-overlay) { display: none !important; }
        #report-print-overlay {
          display: block !important;
          position: static !important;
          opacity: 1 !important;
        }
        @page { margin: 1.5cm; }
      }
      @media screen {
        #report-print-overlay { display: none !important; }
      }
    `;
    overlay.appendChild(styleEl);

    const content = document.createElement('div');
    content.className = 'rpt-root';
    content.innerHTML = body;
    overlay.appendChild(content);

    document.body.appendChild(overlay);

    // Trigger print then cleanup
    setTimeout(() => {
      window.print();
      // Remove after print dialog closes
      setTimeout(() => {
        if (document.body.contains(overlay)) {
          document.body.removeChild(overlay);
        }
      }, 1000);
    }, 200);
  }, []);

  /* ---- Export PDF handler ---- */
  /* Renders report HTML in a temporary on-screen container, captures with html2pdf */
  const handleExportPDF = useCallback(async (report: Report) => {
    const { css, body } = buildReportContent(report);

    // Build container with scoped styles
    const wrapper = document.createElement('div');
    wrapper.id = 'report-pdf-render';

    const styleEl = document.createElement('style');
    styleEl.textContent = css;
    wrapper.appendChild(styleEl);

    const content = document.createElement('div');
    content.className = 'rpt-root';
    content.innerHTML = body;
    wrapper.appendChild(content);

    // Must be visible AND on-screen for html2canvas to capture
    wrapper.style.position = 'fixed';
    wrapper.style.top = '0';
    wrapper.style.left = '0';
    wrapper.style.width = '800px';
    wrapper.style.height = 'auto';
    wrapper.style.zIndex = '99999';
    wrapper.style.background = 'white';
    wrapper.style.overflow = 'visible';
    document.body.appendChild(wrapper);

    // Wait for styles and fonts to load
    await new Promise((r) => setTimeout(r, 500));

    try {
      const sanitisedTitle = report.title.replace(/[^a-zA-Z0-9_\- ]/g, '').trim() || 'report';

      await html2pdf()
        .set({
          margin: [10, 10, 10, 10],
          filename: `${sanitisedTitle}.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            logging: false,
            width: 800,
            windowWidth: 800,
            backgroundColor: '#ffffff',
          },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        })
        .from(content)
        .save();

      showToast('PDF exported successfully', 'success');
    } catch {
      showToast('Failed to export PDF', 'error');
    } finally {
      if (document.body.contains(wrapper)) {
        document.body.removeChild(wrapper);
      }
    }
  }, [showToast]);

  const typeColor = useMemo(
    () =>
      ({
        LAB: 'bg-violet-100 text-violet-800',
        RADIOLOGY: 'bg-cyan-100 text-cyan-800',
        NOTE: 'bg-amber-100 text-amber-800',
      }) as Record<string, string>,
    []
  );
  const typeAccent = useMemo(
    () =>
      ({
        LAB: 'border-l-violet-500',
        RADIOLOGY: 'border-l-cyan-500',
        NOTE: 'border-l-amber-500',
      }) as Record<string, string>,
    []
  );

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Medical Reports"
        subtitle="Lab results, radiology, and clinical notes"
        right={
          <Button
            onClick={() => {
              setForm(emptyForm);
              setFormError('');
              setCreateModalOpen(true);
            }}
          >
            New Report
          </Button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-44 w-full" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <EmptyState title="No reports found" description="Create a report to start documenting clinical outcomes." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => (
            <Card
              key={report.id}
              className={`cursor-pointer border-l-4 transition-all duration-300 hover:-translate-y-[2px] hover:shadow-xl ${typeAccent[report.type] || 'border-l-slate-300'}`}
              contentClassName="p-5"
            >
              <button
                onClick={() => {
                  setSelectedReport(report);
                  setViewModalOpen(true);
                }}
                className="w-full text-left"
                aria-label={`Open report ${report.title}`}
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h3 className="line-clamp-1 text-sm font-semibold text-slate-900 dark:text-white">{report.title}</h3>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${typeColor[report.type] || 'bg-slate-100 text-slate-800'}`}>
                    {report.type}
                  </span>
                </div>
                <p className="mb-2 text-sm text-slate-500">Patient: {report.patient.name}</p>
                {report.contentText && <p className="line-clamp-2 text-xs text-slate-400">{report.contentText}</p>}
                <p className="mt-3 text-right text-xs font-medium tabular-nums text-slate-400">{new Date(report.createdAt).toLocaleDateString()}</p>
              </button>
            </Card>
          ))}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
        <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={(page) => fetchReports(page)} />
      </div>

      <Modal isOpen={viewModalOpen} onClose={() => setViewModalOpen(false)} title={selectedReport?.title || 'Report'} size="lg">
        {selectedReport && (
          <div className="space-y-4">
            <div className="flex gap-3 text-sm">
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${typeColor[selectedReport.type] || 'bg-slate-100 text-slate-800'}`}>
                {selectedReport.type}
              </span>
              <span className="text-slate-500">Patient: {selectedReport.patient.name}</span>
            </div>
            {selectedReport.fileUrl && (
              <a href={selectedReport.fileUrl} target="_blank" rel="noreferrer" className="text-sm text-primary-600 hover:underline">
                View attached file
              </a>
            )}
            {selectedReport.contentText && (
              <div className="rounded-lg bg-slate-50 dark:bg-slate-700 p-4 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{selectedReport.contentText}</div>
            )}
            <p className="text-xs text-slate-400">Created: {new Date(selectedReport.createdAt).toLocaleString()}</p>

            {/* ── Print & Export Actions ── */}
            <div className="flex items-center gap-3 border-t border-slate-100 dark:border-slate-700 pt-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handlePrint(selectedReport)}
                className="gap-2"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                Print
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleExportPDF(selectedReport)}
                className="gap-2"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={createModalOpen} onClose={() => setCreateModalOpen(false)} title="New Report" size="lg">
        {formError && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{formError}</div>}
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700" htmlFor="report-patient">
                Patient
              </label>
              <select
                id="report-patient"
                required
                value={form.patientId}
                onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select patient</option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700" htmlFor="report-type">
                Type
              </label>
              <select
                id="report-type"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="NOTE">Clinical Note</option>
                <option value="LAB">Lab Result</option>
                <option value="RADIOLOGY">Radiology</option>
              </select>
            </div>
          </div>
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <Input
            label="File URL (optional)"
            value={form.fileUrl}
            onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
            placeholder="https://example.com/report.pdf"
          />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700" htmlFor="report-content">
              Content / Notes
            </label>
            <textarea
              id="report-content"
              value={form.contentText}
              onChange={(e) => setForm({ ...form, contentText: e.target.value })}
              rows={4}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Create
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

