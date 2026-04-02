/**
 * Prescriptions Page — Fully functional module connected to backend API
 * Features: CRUD operations, filtering, pagination, role-based actions
 */
import { useCallback, useEffect, useState, useMemo } from 'react';
import PageContainer from '../components/ui/PageContainer';
import Pagination from '../components/ui/Pagination';
import PrescriptionTable from '../components/PrescriptionTable';
import PrescriptionForm from '../components/PrescriptionForm';
import { useToast } from '../hooks/useToast';
import { getApiErrorMessage } from '../lib/appError';
import { useAuthStore } from '../store/authStore';
import {
  getPrescriptions,
  deletePrescription,
  type PrescriptionData,
} from '../services/prescriptionService';

interface PaginationState {
  page: number;
  totalPages: number;
  total: number;
}

export default function Prescriptions() {
  const { showToast } = useToast();
  const userRole = useAuthStore((s) => s.user?.role);

  // Data state
  const [prescriptions, setPrescriptions] = useState<PrescriptionData[]>([]);
  const [pagination, setPagination] = useState<PaginationState>({ page: 1, totalPages: 1, total: 0 });

  // UI state
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  // Fetch prescriptions from API
  const fetchPrescriptions = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const result = await getPrescriptions({
          page,
          limit: 10,
          search: searchQuery || undefined,
          status: statusFilter || undefined,
        });
        setPrescriptions(result.data);
        setPagination({
          page: result.pagination.page,
          totalPages: result.pagination.totalPages,
          total: result.pagination.total,
        });
      } catch (err) {
        showToast(getApiErrorMessage(err, 'Failed to fetch prescriptions'), 'error');
      } finally {
        setLoading(false);
      }
    },
    [searchQuery, statusFilter, showToast],
  );

  useEffect(() => {
    fetchPrescriptions();
  }, [fetchPrescriptions]);

  // Handle delete
  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      await deletePrescription(id);
      showToast('Prescription deleted successfully', 'success');
      fetchPrescriptions(pagination.page);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete prescription'), 'error');
    } finally {
      setDeleting(null);
    }
  };

  // Stats
  const activePrescriptions = useMemo(
    () => prescriptions.filter((p) => p.status === 'ACTIVE').length,
    [prescriptions],
  );
  const completedPrescriptions = useMemo(
    () => prescriptions.filter((p) => p.status === 'COMPLETED').length,
    [prescriptions],
  );

  const canCreate = userRole === 'ADMIN' || userRole === 'DOCTOR';

  return (
    <PageContainer className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Prescriptions</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage and track patient prescriptions and medications.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/40">
            <svg className="h-5 w-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Prescriptions</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{pagination.total}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-900/40">
            <svg className="h-5 w-5 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Active Prescriptions</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{activePrescriptions}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 dark:bg-purple-900/40">
            <svg className="h-5 w-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Completed</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{completedPrescriptions}</p>
          </div>
        </div>
      </div>

      {/* Prescriptions Table Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
        {/* Header with Search/Filter/Create */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 dark:bg-violet-900/30">
              <svg className="h-5 w-5 text-violet-600 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Prescriptions List</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Track medications and prescriptions.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="text"
                placeholder="Search prescriptions..."
                aria-label="Search prescriptions"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
              />
            </div>
            {/* Status Filter */}
            <select
              value={statusFilter}
              aria-label="Filter by status"
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-600 transition-all duration-200 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
            {/* Create Button */}
            {canCreate && (
              <button
                onClick={() => setFormOpen(true)}
                className="flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-all duration-200 hover:bg-blue-700 active:scale-[0.98] shadow-sm"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                New Prescription
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <PrescriptionTable
          prescriptions={prescriptions}
          loading={loading}
          onDelete={handleDelete}
          deleting={deleting}
        />

        {/* Pagination */}
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          label="prescriptions total"
          onPageChange={(page) => fetchPrescriptions(page)}
        />
      </div>

      {/* Create Prescription Modal */}
      <PrescriptionForm
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSuccess={() => fetchPrescriptions(1)}
      />
    </PageContainer>
  );
}
