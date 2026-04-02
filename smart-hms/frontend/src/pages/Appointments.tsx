import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { getNoshowBadge, getStatusBadge } from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import Pagination from '../components/ui/Pagination';
import SectionTitle from '../components/ui/SectionTitle';
import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeaderCell, TableLoadingRow, TableRow } from '../components/ui/Table';
import { useToast } from '../hooks/useToast';
import { getApiErrorMessage } from '../lib/appError';
import api from '../services/api';

interface Appointment {
  id: string;
  startAt: string;
  endAt: string;
  status: string;
  reason?: string;
  noshowScore?: number | null;
  patient: { id: string; name: string; nationalId: string };
  doctor: { id: string; name: string; specialty: string };
}

interface Doctor {
  id: string;
  name: string;
  specialty: string;
}

interface Patient {
  id: string;
  name: string;
  nationalId: string;
}

interface AppointmentForm {
  patientId: string;
  doctorId: string;
  startAt: string;
  endAt: string;
  reason: string;
}

const emptyForm: AppointmentForm = { patientId: '', doctorId: '', startAt: '', endAt: '', reason: '' };
const statuses = ['', 'SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'];

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<AppointmentForm>(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const { showToast } = useToast();

  const fetchAppointments = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const params: { page: number; limit: number; status?: string } = { page, limit: 15 };
        if (filterStatus) params.status = filterStatus;
        const response = await api.get('/appointments', { params });
        setAppointments(response.data.data);
        setPagination(response.data.pagination);
      } catch (err) {
        showToast(getApiErrorMessage(err, 'Failed to fetch appointments'), 'error');
      } finally {
        setLoading(false);
      }
    },
    [filterStatus, showToast]
  );

  const fetchMeta = useCallback(async () => {
    try {
      const [doctorResponse, patientResponse] = await Promise.all([
        api.get('/doctors', { params: { limit: 100 } }),
        api.get('/patients', { params: { limit: 100 } }),
      ]);
      setDoctors(doctorResponse.data.data);
      setPatients(patientResponse.data.data);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to fetch reference data'), 'error');
    }
  }, [showToast]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  useEffect(() => {
    fetchMeta();
  }, [fetchMeta]);

  const openCreate = () => {
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      await api.post('/appointments', form);
      showToast('Appointment created successfully', 'success');
      setModalOpen(false);
      fetchAppointments(pagination.page);
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Error creating appointment'));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string, action: 'cancel' | 'complete') => {
    try {
      await api.patch(`/appointments/${id}/${action}`);
      showToast(`Appointment ${action === 'complete' ? 'completed' : 'cancelled'}`, 'success');
      fetchAppointments(pagination.page);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Error updating status'), 'error');
    }
  };

  const formatDateTime = (isoDate: string) => {
    const date = new Date(isoDate);
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Appointments"
        subtitle="Schedule and manage appointments"
        right={<Button onClick={openCreate}>New Appointment</Button>}
      />

      <div className="flex flex-wrap gap-2">
        {statuses.map((status) => (
          <button
            key={status || 'all'}
            onClick={() => setFilterStatus(status)}
            className={`relative overflow-hidden rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-300 ${
              filterStatus === status
                ? 'bg-primary-600 text-white shadow-md shadow-primary-300/40 after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-white'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
            }`}
          >
            {status || 'All'}
          </button>
        ))}
      </div>

      <Card className="overflow-hidden" contentClassName="p-0">
        <Table>
          <TableHead>
            <tr>
              <TableHeaderCell>Patient</TableHeaderCell>
              <TableHeaderCell>Doctor</TableHeaderCell>
              <TableHeaderCell align="right">Start</TableHeaderCell>
              <TableHeaderCell align="right">End</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell align="right">No-show Risk</TableHeaderCell>
              <TableHeaderCell align="right">Actions</TableHeaderCell>
            </tr>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableLoadingRow colSpan={7} label="Loading appointments..." />
            ) : appointments.length === 0 ? (
              <TableEmptyRow
                colSpan={7}
                title="No appointments found"
                description="Create a new appointment or adjust filters to view scheduled visits."
              />
            ) : (
              appointments.map((appointment) => (
                <TableRow key={appointment.id}>
                  <TableCell label="Patient">
                    <p className="font-medium text-slate-900 dark:text-white">{appointment.patient.name}</p>
                    <p className="text-xs text-slate-400">{appointment.patient.nationalId}</p>
                  </TableCell>
                  <TableCell label="Doctor">
                    <p className="text-slate-900 dark:text-white">{appointment.doctor.name}</p>
                    <p className="text-xs text-slate-400">{appointment.doctor.specialty}</p>
                  </TableCell>
                  <TableCell label="Start" align="right" className="whitespace-nowrap text-xs tabular-nums">
                    {formatDateTime(appointment.startAt)}
                  </TableCell>
                  <TableCell label="End" align="right" className="whitespace-nowrap text-xs tabular-nums">
                    {formatDateTime(appointment.endAt)}
                  </TableCell>
                  <TableCell label="Status">{getStatusBadge(appointment.status)}</TableCell>
                  <TableCell label="No-show Risk" align="right">{getNoshowBadge(appointment.noshowScore)}</TableCell>
                  <TableCell label="Actions" align="right">
                    {appointment.status === 'SCHEDULED' && (
                      <div className="flex justify-end gap-2">
                        <Button onClick={() => handleStatusChange(appointment.id, 'complete')} size="sm" variant="ghost">
                          Complete
                        </Button>
                        <Button onClick={() => handleStatusChange(appointment.id, 'cancel')} size="sm" variant="danger">
                          Cancel
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={(page) => fetchAppointments(page)}
        />
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Appointment" size="lg">
        {formError && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{formError}</div>}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700" htmlFor="appointment-patient">
                Patient
              </label>
              <select
                id="appointment-patient"
                required
                value={form.patientId}
                onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select patient</option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name} ({patient.nationalId})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700" htmlFor="appointment-doctor">
                Doctor
              </label>
              <select
                id="appointment-doctor"
                required
                value={form.doctorId}
                onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select doctor</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.name} - {doctor.specialty}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700" htmlFor="appointment-start">
                Start
              </label>
              <input
                id="appointment-start"
                type="datetime-local"
                required
                value={form.startAt}
                onChange={(e) => setForm({ ...form, startAt: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700" htmlFor="appointment-end">
                End
              </label>
              <input
                id="appointment-end"
                type="datetime-local"
                required
                value={form.endAt}
                onChange={(e) => setForm({ ...form, endAt: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700" htmlFor="appointment-reason">
              Reason
            </label>
            <textarea
              id="appointment-reason"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              rows={2}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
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
