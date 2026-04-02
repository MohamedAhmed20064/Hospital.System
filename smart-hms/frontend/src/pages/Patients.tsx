/* ProvoHeal-style Patients page — @provoheal-redesign
   Original CRUD logic and data flow preserved. Only UI layer modified. */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';
import SectionTitle from '../components/ui/SectionTitle';
import { useToast } from '../hooks/useToast';
import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeaderCell, TableLoadingRow, TableRow } from '../components/ui/Table';
import { getApiErrorMessage } from '../lib/appError';
import { SearchIcon } from '../lib/icons';
import api from '../services/api';
import { getPatientPrescriptions, type PrescriptionData } from '../services/prescriptionService';

interface Patient {
  id: string;
  nationalId: string;
  name: string;
  gender: string;
  dob: string;
  phone: string;
  address?: string;
  emergencyContact?: string;
  _count?: { appointments: number; medicalReports: number };
}

interface PatientForm {
  nationalId: string;
  name: string;
  gender: string;
  dob: string;
  phone: string;
  address: string;
  emergencyContact: string;
}

interface Pagination {
  page: number;
  totalPages: number;
  total: number;
}

const emptyForm: PatientForm = {
  nationalId: '',
  name: '',
  gender: 'Male',
  dob: '',
  phone: '',
  address: '',
  emergencyContact: '',
};

export default function Patients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState<PatientForm>(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [patientPrescriptions, setPatientPrescriptions] = useState<PrescriptionData[]>([]);
  const [loadingPrescriptions, setLoadingPrescriptions] = useState(false);
  const { showToast } = useToast();

  const fetchPatients = useCallback(
    async (page = 1, query = search) => {
      setLoading(true);
      try {
        const response = await api.get('/patients', {
          params: { page, limit: 10, search: query || undefined },
        });
        setPatients(response.data.data);
        setPagination(response.data.pagination);
      } catch (err) {
        showToast(getApiErrorMessage(err, 'Failed to fetch patients'), 'error');
      } finally {
        setLoading(false);
      }
    },
    [search, showToast]
  );

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  // Fetch prescriptions when a patient is selected
  useEffect(() => {
    if (!selectedPatient) {
      setPatientPrescriptions([]);
      return;
    }
    const load = async () => {
      setLoadingPrescriptions(true);
      try {
        const data = await getPatientPrescriptions(selectedPatient.id);
        setPatientPrescriptions(data);
      } catch {
        setPatientPrescriptions([]);
      } finally {
        setLoadingPrescriptions(false);
      }
    };
    load();
  }, [selectedPatient]);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    fetchPatients(1, search);
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (patient: Patient) => {
    setEditing(patient);
    setForm({
      nationalId: patient.nationalId,
      name: patient.name,
      gender: patient.gender,
      dob: patient.dob.split('T')[0],
      phone: patient.phone,
      address: patient.address || '',
      emergencyContact: patient.emergencyContact || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        await api.put(`/patients/${editing.id}`, form);
        showToast('Patient updated successfully', 'success');
      } else {
        await api.post('/patients', form);
        showToast('Patient created successfully', 'success');
      }
      setModalOpen(false);
      fetchPatients(pagination.page);
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Error saving patient'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header - ProvoHeal style */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Patient Informations</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Track, manage and forecast your patient reports and data.</p>
      </div>

      {/* Patient Detail View - ProvoHeal style (shown when a patient is selected) */}
      {selectedPatient && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-start gap-6">
            {/* Avatar */}
            <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-2xl font-bold text-white shadow-md">
              {selectedPatient.name.charAt(0).toUpperCase()}
            </div>
            {/* Info */}
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{selectedPatient.name}</h2>
              <div className="mt-3 flex flex-wrap gap-8">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Phone number:</p>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{selectedPatient.phone}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">National ID:</p>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{selectedPatient.nationalId}</p>
                </div>
                {selectedPatient.address && (
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Address:</p>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{selectedPatient.address}</p>
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={() => setSelectedPatient(null)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Patient Stats - ProvoHeal style */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-700">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/40">
                <svg className="h-5 w-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Total Completed Session</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{selectedPatient._count?.appointments ?? 0}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-700">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/40">
                <svg className="h-5 w-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Upcoming Appointments</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">02</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-700">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/40">
                <svg className="h-5 w-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Total Reports Available</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{selectedPatient._count?.medicalReports ?? 0}</p>
              </div>
            </div>
          </div>

          {/* Prescriptions Section */}
          <div className="mt-6">
            <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Prescriptions</h3>
            {loadingPrescriptions ? (
              <div className="space-y-2">
                {[1, 2].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-700" />
                ))}
              </div>
            ) : patientPrescriptions.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 py-6 text-center text-sm text-slate-400 dark:border-slate-600 dark:text-slate-500">
                No prescriptions found for this patient.
              </p>
            ) : (
              <div className="space-y-2">
                {patientPrescriptions.map((rx) => (
                  <div
                    key={rx.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-700"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/40">
                        <svg className="h-4 w-4 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          {rx.medications && rx.medications.length > 0
                            ? rx.medications.map((m) => m.drugName).join(', ')
                            : 'Prescription'}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Dr. {rx.doctor?.name ?? 'Unknown'} &middot; {new Date(rx.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        rx.status === 'ACTIVE'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {rx.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Patients List - ProvoHeal style */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
        {/* Header with search */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/30">
              <svg className="h-5 w-5 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Patients List</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Keep track of patient data and others information.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <div className="relative">
                <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="7" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m20 20-3.5-3.5" />
                </svg>
                <input
                  type="text"
                  placeholder="Search patient..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-700 placeholder-slate-400 transition-colors focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                />
              </div>
              <button
                type="submit"
                className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Filters
              </button>
            </form>
            <Button onClick={openCreate} className="h-9 rounded-lg bg-blue-600 px-4 text-sm text-white hover:bg-blue-700">
              Add Patient
            </Button>
          </div>
        </div>

        {/* Table - ProvoHeal style */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-700">
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" className="h-4 w-4 rounded border-slate-300 dark:border-slate-600" />
                    Patient Name ↓
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">Phone Number</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">Appointment Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">Appointment To Doctor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-slate-50 dark:border-slate-700/50">
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                    No patients found. Try a different search or add a new patient.
                  </td>
                </tr>
              ) : (
                patients.map((patient) => (
                  <tr
                    key={patient.id}
                    className="cursor-pointer border-b border-slate-50 transition-colors hover:bg-slate-50/50 dark:border-slate-700/50 dark:hover:bg-slate-700/30"
                    onClick={() => setSelectedPatient(patient)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <input type="checkbox" className="h-4 w-4 rounded border-slate-300 dark:border-slate-600" onClick={(e) => e.stopPropagation()} />
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-400">
                          {patient.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">{patient.name}</p>
                          <p className="text-xs text-slate-400">{patient.nationalId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{patient.phone}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                      {new Date(patient.dob).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                          D
                        </div>
                        <span className="text-sm text-slate-700 dark:text-slate-300">DR. Assigned</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                        Active
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={(e) => { e.stopPropagation(); openEdit(patient); }}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                      >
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
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          label="patients total"
          onPageChange={(page) => fetchPatients(page)}
        />
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Patient' : 'Add Patient'} size="lg">
        {formError && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{formError}</div>}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="National ID"
              value={form.nationalId}
              onChange={(e) => setForm({ ...form, nationalId: e.target.value })}
              required
            />
            <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700" htmlFor="patient-gender">
                Gender
              </label>
              <select
                id="patient-gender"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <Input
              label="Date of Birth"
              type="date"
              value={form.dob}
              onChange={(e) => setForm({ ...form, dob: e.target.value })}
              required
            />
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            <Input
              label="Emergency Contact"
              value={form.emergencyContact}
              onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
            />
          </div>
          <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
