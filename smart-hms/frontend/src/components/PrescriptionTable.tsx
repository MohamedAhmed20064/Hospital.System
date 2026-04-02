import { useState } from 'react';
import Modal from './ui/Modal';
import Button from './ui/Button';
import type { PrescriptionData } from '../services/prescriptionService';
import { useAuthStore } from '../store/authStore';

interface PrescriptionTableProps {
  prescriptions: PrescriptionData[];
  loading: boolean;
  onDelete: (id: string) => void;
  deleting?: string | null;
}

export default function PrescriptionTable({ prescriptions, loading, onDelete, deleting }: PrescriptionTableProps) {
  const [viewRx, setViewRx] = useState<PrescriptionData | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const userRole = useAuthStore((s) => s.user?.role);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'COMPLETED':
        return 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400';
      case 'CANCELLED':
        return 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-slate-50 text-slate-600 dark:bg-slate-700 dark:text-slate-400';
    }
  };

  const handleDeleteClick = (id: string) => {
    setConfirmDelete(id);
  };

  const handleConfirmDelete = () => {
    if (confirmDelete) {
      onDelete(confirmDelete);
      setConfirmDelete(null);
    }
  };

  // Loading skeleton
  if (loading) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-700">
              {['Patient', 'Doctor', 'Date', 'Medications', 'Status', 'Actions'].map((h) => (
                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="border-b border-slate-50 dark:border-slate-700/50">
                {Array.from({ length: 6 }).map((_, j) => (
                  <td key={j} className="px-6 py-4">
                    <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Empty state
  if (prescriptions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-700">
          <svg className="h-8 w-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <p className="mt-3 text-sm font-medium text-slate-900 dark:text-white">No prescriptions found</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">Create a prescription to get started.</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-700">
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">Patient</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">Doctor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">Medications</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {prescriptions.map((rx) => (
              <tr
                key={rx.id}
                className="border-b border-slate-50 transition-colors hover:bg-slate-50/50 dark:border-slate-700/50 dark:hover:bg-slate-700/30"
              >
                {/* Patient */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-400">
                      {rx.patient.name.charAt(0).toUpperCase()}
                    </div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{rx.patient.name}</p>
                  </div>
                </td>

                {/* Doctor */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                      {rx.doctor.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm text-slate-700 dark:text-slate-300">Dr. {rx.doctor.name}</p>
                      {rx.doctor.specialty && (
                        <p className="text-xs text-slate-400">{rx.doctor.specialty}</p>
                      )}
                    </div>
                  </div>
                </td>

                {/* Date */}
                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                  {new Date(rx.prescribedAt).toLocaleDateString('en-US', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </td>

                {/* Medications Count */}
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-600 dark:bg-violet-900/30 dark:text-violet-400">
                    <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                    {rx.medications.length} medication{rx.medications.length !== 1 ? 's' : ''}
                  </span>
                </td>

                {/* Status */}
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusStyle(rx.status)}`}>
                    {rx.status}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    {/* View */}
                    <button
                      onClick={() => setViewRx(rx)}
                      className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/30 dark:hover:text-blue-400"
                      title="View prescription"
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </button>
                    {/* Delete (Admin only) */}
                    {userRole === 'ADMIN' && (
                      <button
                        onClick={() => handleDeleteClick(rx.id)}
                        disabled={deleting === rx.id}
                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30 dark:hover:text-red-400 disabled:opacity-50"
                        title="Delete prescription"
                      >
                        {deleting === rx.id ? (
                          <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                        ) : (
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        )}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* View Prescription Detail Modal */}
      <Modal isOpen={!!viewRx} onClose={() => setViewRx(null)} title="Prescription Details" size="lg">
        {viewRx && (
          <div className="space-y-5">
            {/* Header Info */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-600 dark:bg-slate-700/50">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Patient</p>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{viewRx.patient.name}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-600 dark:bg-slate-700/50">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Doctor</p>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                  Dr. {viewRx.doctor.name}
                  {viewRx.doctor.specialty && (
                    <span className="ml-1 text-xs font-normal text-slate-400">({viewRx.doctor.specialty})</span>
                  )}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-600 dark:bg-slate-700/50">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Date</p>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                  {new Date(viewRx.prescribedAt).toLocaleDateString('en-US', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-600 dark:bg-slate-700/50">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Status</p>
                <span className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusStyle(viewRx.status)}`}>
                  {viewRx.status}
                </span>
              </div>
            </div>

            {/* Appointment Info */}
            {viewRx.appointment && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20">
                <p className="text-xs font-medium text-amber-600 dark:text-amber-400">Linked Appointment</p>
                <p className="mt-1 text-sm text-amber-800 dark:text-amber-300">
                  {new Date(viewRx.appointment.startAt).toLocaleDateString('en-US', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                  {' — '}
                  {viewRx.appointment.status}
                  {viewRx.appointment.reason && ` (${viewRx.appointment.reason})`}
                </p>
              </div>
            )}

            {/* Medications List */}
            <div>
              <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                Medications ({viewRx.medications.length})
              </h4>
              <div className="space-y-2">
                {viewRx.medications.map((med, i) => (
                  <div
                    key={i}
                    className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-600 dark:bg-slate-700"
                  >
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-violet-100 text-xs font-bold text-violet-600 dark:bg-violet-900/40 dark:text-violet-400">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{med.drugName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {med.dosage} · {med.frequency} · {med.duration}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
            {viewRx.parsedNotes && (
              <div>
                <h4 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">Notes</h4>
                <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-300">
                  {viewRx.parsedNotes}
                </p>
              </div>
            )}

            <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-slate-700">
              <Button variant="secondary" onClick={() => setViewRx(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Prescription" size="sm">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
              <svg className="h-5 w-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                Are you sure you want to delete this prescription?
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                This action cannot be undone. The prescription and all associated data will be permanently removed.
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button
              onClick={handleConfirmDelete}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
