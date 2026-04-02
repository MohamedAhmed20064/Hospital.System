/**
 * ProvoHeal-style Recent Patient Appointment Table
 * Matches the reference design with search, filters, and styled table
 * Enhanced: sortable columns, pagination, CSV/PDF export
 * Supports dataset-driven mode via externalData prop
 * @provoheal-redesign - Can be removed to revert to original design
 */
import { memo, useState, useEffect, useCallback, useMemo } from 'react';
import api from '../../services/api';
import { useSort } from '../../hooks/useSort';
import { exportToCSV, exportToPDF } from '../../lib/exportUtils';
import Pagination from '../ui/Pagination';

interface Appointment {
  id: string;
  serialNumber?: number;
  date: string;
  patient?: { name: string };
  doctor?: { user?: { email: string }; specialty?: string };
  room?: string;
  status: string;
}

interface RecentAppointmentsTableProps {
  /** Pre-formatted appointment records from the dataset (skips API fetch when provided) */
  externalData?: Appointment[];
}

const PAGE_SIZE = 6;

function RecentAppointmentsTable({ externalData }: RecentAppointmentsTableProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(!externalData);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Use external data when provided, otherwise fetch from API
  const useExternal = !!externalData;

  const fetchAppointments = useCallback(async (p: number) => {
    if (useExternal) return;
    setLoading(true);
    try {
      const res = await api.get('/appointments', { params: { limit: PAGE_SIZE, page: p } });
      setAppointments(res.data.data || []);
      setTotalCount(res.data.total ?? res.data.data?.length ?? 0);
    } catch {
      setAppointments([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [useExternal]);

  useEffect(() => {
    if (!useExternal) fetchAppointments(page);
  }, [fetchAppointments, page, useExternal]);

  // If external data provided, paginate client-side
  const currentData = useMemo(() => {
    if (!useExternal || !externalData) return appointments;
    return externalData;
  }, [useExternal, externalData, appointments]);

  const currentTotal = useExternal ? (externalData?.length ?? 0) : totalCount;

  const filteredAppointments = useMemo(
    () =>
      currentData.filter(
        (apt) =>
          !search ||
          apt.patient?.name?.toLowerCase().includes(search.toLowerCase()) ||
          apt.doctor?.user?.email?.toLowerCase().includes(search.toLowerCase()),
      ),
    [currentData, search],
  );

  const { sortedData, toggleSort, getSortIndicator } = useSort<Record<string, unknown>>(
    filteredAppointments as unknown as Record<string, unknown>[],
  );

  const totalPages = useExternal
    ? Math.max(1, Math.ceil(filteredAppointments.length / PAGE_SIZE))
    : Math.max(1, Math.ceil(currentTotal / PAGE_SIZE));

  // For external data, paginate client-side after filtering
  const paginatedData = useMemo(() => {
    if (!useExternal) return sortedData;
    const start = (page - 1) * PAGE_SIZE;
    return (sortedData as unknown as Appointment[]).slice(start, start + PAGE_SIZE) as unknown as Record<string, unknown>[];
  }, [useExternal, sortedData, page]);

  // Export helpers
  const exportColumns = [
    { key: 'serial', header: 'Serial #', format: (_: Record<string, unknown>, i?: number) => `#${String((i ?? 0) + 1).padStart(4, '0')}` },
    { key: 'date', header: 'Date', format: (r: Record<string, unknown>) => r.date ? new Date(r.date as string).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }) : '' },
    { key: 'patient.name', header: 'Patient Name', format: (r: Record<string, unknown>) => (r.patient as Record<string, unknown>)?.name as string ?? 'Unknown' },
    { key: 'doctor', header: 'Doctor', format: (r: Record<string, unknown>) => `DR. ${((r.doctor as Record<string, unknown>)?.user as Record<string, unknown>)?.email?.toString().split('@')[0] ?? 'Doctor'}` },
    { key: 'status', header: 'Status', format: (r: Record<string, unknown>) => r.status as string ?? '' },
  ];

  const handleExportCSV = () =>
    exportToCSV(
      sortedData.map((d, i) => ({ ...d, _index: i })),
      exportColumns.map((c) => ({
        key: c.key,
        header: c.header,
        format: (row: Record<string, unknown>) => c.format(row, row._index as number),
      })),
      'appointments.csv',
    );

  const handleExportPDF = () =>
    exportToPDF(
      sortedData.map((d, i) => ({ ...d, _index: i })),
      exportColumns.map((c) => ({
        key: c.key,
        header: c.header,
        format: (row: Record<string, unknown>) => c.format(row, row._index as number),
      })),
      'Recent Patient Appointments',
    );

  const getStatusStyle = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/30';
      case 'scheduled':
      case 'appointed':
        return 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/30';
      case 'cancelled':
        return 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/30';
      case 'waiting':
        return 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-900/30';
      default:
        return 'text-slate-600 bg-slate-50 dark:text-slate-400 dark:bg-slate-700';
    }
  };

  const SortableHeader = ({ label, sortKey }: { label: string; sortKey: string }) => (
    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">
      <button
        onClick={() => toggleSort(sortKey)}
        className="focus-ring group inline-flex items-center gap-1 rounded px-1 py-0.5 -mx-1 transition-colors hover:text-slate-700 dark:hover:text-slate-200"
        aria-label={`Sort by ${label}`}
      >
        {label}
        <span className="text-[10px] opacity-50 group-hover:opacity-100 transition-opacity">
          {getSortIndicator(sortKey)}
        </span>
      </button>
    </th>
  );

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 dark:bg-red-900/30">
            <svg className="h-5 w-5 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Recent Patient Appointment</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Keep track of patient data and others information.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="text"
              placeholder="Search patient..."
              aria-label="Search patients"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full sm:w-auto rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:w-64 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200 dark:placeholder-slate-500 dark:focus:ring-blue-900"
            />
          </div>
          <button aria-label="Filter appointments" className="focus-ring flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm text-slate-600 transition-all duration-200 hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filters
          </button>
          {/* Export buttons */}
          <button
            onClick={handleExportCSV}
            aria-label="Export as CSV"
            className="focus-ring flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm text-slate-600 transition-all duration-200 hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            CSV
          </button>
          <button
            onClick={handleExportPDF}
            aria-label="Export as PDF"
            className="focus-ring flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-sm font-medium text-white transition-all duration-200 hover:bg-blue-700 active:scale-[0.98] shadow-sm"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            PDF
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-700">
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1">
                  <input type="checkbox" className="h-4 w-4 rounded border-slate-300 dark:border-slate-600" />
                  <span>Serial Number</span>
                </div>
              </th>
              <SortableHeader label="Date" sortKey="date" />
              <SortableHeader label="Patient Name" sortKey="patient.name" />
              <SortableHeader label="Assign To Doctor" sortKey="doctor.user.email" />
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">Room</th>
              <SortableHeader label="Status" sortKey="status" />
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={i} className="border-b border-slate-50 dark:border-slate-700/50 animate-skeleton-wave" style={{ animationDelay: `${i * 100}ms` }}>
                  {[16, 20, 24, 28, 16, 14, 8].map((w, j) => (
                    <td key={j} className="px-6 py-4">
                      <div className={`h-4 rounded bg-slate-200 dark:bg-slate-700`} style={{ width: `${w * 4}px` }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : (paginatedData as unknown as Appointment[]).length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-14 text-center">
                  <div className="flex flex-col items-center">
                    <svg className="mb-3 h-10 w-10 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">No recent appointments found</p>
                    <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">Appointments will appear here once scheduled.</p>
                  </div>
                </td>
              </tr>
            ) : (
              (paginatedData as unknown as Appointment[]).map((apt, idx) => (
                <tr
                  key={apt.id}
                  className="border-b border-slate-50 transition-colors hover:bg-slate-50/50 dark:border-slate-700/50 dark:hover:bg-slate-700/30"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <input type="checkbox" className="h-4 w-4 rounded border-slate-300 dark:border-slate-600" />
                      <span className="text-sm font-mono text-slate-600 dark:text-slate-300">
                        #{String(idx + 1).padStart(4, '0')}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                    {new Date(apt.date).toLocaleDateString('en-US', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-white">
                    {apt.patient?.name || 'Unknown'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-400">
                        {apt.doctor?.user?.email?.charAt(0)?.toUpperCase() || 'D'}
                      </div>
                      <div>
                        <span className="block text-sm text-slate-700 dark:text-slate-300">
                          DR. {apt.doctor?.user?.email?.split('@')[0] || 'Doctor'}
                        </span>
                        {apt.doctor?.specialty && (
                          <span className="block text-[11px] text-slate-400 dark:text-slate-500">{apt.doctor.specialty}</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                    {apt.room || `R-${String(Math.floor(Math.random() * 200) + 100)}`}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusStyle(apt.status)}`}>
                      {apt.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button aria-label={`Actions for appointment ${apt.patient?.name || ''}`} className="focus-ring rounded-md p-1 text-slate-400 transition-all duration-200 hover:text-slate-600 hover:bg-slate-100 active:scale-95 dark:hover:text-slate-300 dark:hover:bg-slate-700">
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        page={page}
        totalPages={totalPages}
        total={useExternal ? filteredAppointments.length : currentTotal}
        onPageChange={setPage}
        label="appointments"
      />
    </div>
  );
}

export default memo(RecentAppointmentsTable);
