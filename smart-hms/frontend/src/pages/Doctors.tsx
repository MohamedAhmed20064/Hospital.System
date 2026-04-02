import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import SectionTitle from '../components/ui/SectionTitle';
import Skeleton from '../components/ui/Skeleton';
import { useToast } from '../hooks/useToast';
import { getApiErrorMessage } from '../lib/appError';
import { PhoneIcon } from '../lib/icons';
import api from '../services/api';

interface Shift {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  phone: string;
  active: boolean;
  shifts: Shift[];
}

interface DoctorForm {
  name: string;
  specialty: string;
  phone: string;
  active: boolean;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const emptyForm: DoctorForm = { name: '', specialty: '', phone: '', active: true };
const emptyShift = { dayOfWeek: 1, startTime: '08:00', endTime: '16:00' };

export default function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [shiftModalOpen, setShiftModalOpen] = useState(false);
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [form, setForm] = useState<DoctorForm>(emptyForm);
  const [shifts, setShifts] = useState<Array<Omit<Shift, 'id'>>>([]);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/doctors', { params: { limit: 50 } });
      setDoctors(response.data.data);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to fetch doctors'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (doctor: Doctor) => {
    setEditing(doctor);
    setForm({ name: doctor.name, specialty: doctor.specialty, phone: doctor.phone, active: doctor.active });
    setFormError('');
    setModalOpen(true);
  };

  const openShifts = (doctor: Doctor) => {
    setEditing(doctor);
    setShifts(doctor.shifts.map((shift) => ({ dayOfWeek: shift.dayOfWeek, startTime: shift.startTime, endTime: shift.endTime })));
    setFormError('');
    setShiftModalOpen(true);
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        await api.put(`/doctors/${editing.id}`, form);
        showToast('Doctor updated successfully', 'success');
      } else {
        await api.post('/doctors', form);
        showToast('Doctor created successfully', 'success');
      }
      setModalOpen(false);
      fetchDoctors();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Error saving doctor'));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveShifts = async () => {
    if (!editing) return;
    setSaving(true);
    setFormError('');
    try {
      await api.put(`/doctors/${editing.id}/shifts`, { shifts });
      showToast('Shifts saved successfully', 'success');
      setShiftModalOpen(false);
      fetchDoctors();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Error saving shifts'));
    } finally {
      setSaving(false);
    }
  };

  const addShift = () => setShifts((prev) => [...prev, { ...emptyShift }]);
  const removeShift = (index: number) => setShifts((prev) => prev.filter((_, idx) => idx !== index));
  const updateShift = (index: number, field: keyof Omit<Shift, 'id'>, value: string | number) => {
    setShifts((prev) => prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)));
  };

  const sortedDoctors = useMemo(() => [...doctors].sort((a, b) => Number(b.active) - Number(a.active)), [doctors]);

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Doctors"
        subtitle="Manage doctors and shift schedules"
        right={<Button onClick={openCreate}>Add Doctor</Button>}
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-44 w-full" />
          ))}
        </div>
      ) : sortedDoctors.length === 0 ? (
        <EmptyState
          title="No doctors available"
          description="Create the first doctor profile to start scheduling visits and assigning shifts."
          action={<Button onClick={openCreate}>Add Doctor</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sortedDoctors.map((doctor) => (
            <Card key={doctor.id} className="transition-all duration-300 hover:-translate-y-[2px] hover:shadow-xl" contentClassName="space-y-3 p-5">
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">{doctor.name}</h3>
                  <span className="mt-1 inline-flex rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                    {doctor.specialty}
                  </span>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    doctor.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {doctor.active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <p className="mb-3 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <PhoneIcon className="h-4 w-4" />
                {doctor.phone}
              </p>

              {doctor.shifts.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-1">
                  {doctor.shifts
                    .slice()
                    .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
                    .map((shift) => (
                      <span key={shift.id} className="rounded-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 shadow-sm">
                        {DAYS[shift.dayOfWeek]} {shift.startTime}-{shift.endTime}
                      </span>
                    ))}
                </div>
              )}

              <div className="flex gap-2 border-t border-slate-100 dark:border-slate-700 pt-3">
                <Button onClick={() => openEdit(doctor)} size="sm" variant="ghost">
                  Edit
                </Button>
                <Button onClick={() => openShifts(doctor)} size="sm" variant="secondary">
                  Shifts
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Doctor' : 'Add Doctor'}>
        {formError && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{formError}</div>}
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Specialty" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} required />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="rounded border-slate-300 text-primary-600"
            />
            <span className="text-sm text-slate-700">Doctor is active</span>
          </label>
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

      <Modal isOpen={shiftModalOpen} onClose={() => setShiftModalOpen(false)} title={`Shifts - ${editing?.name || ''}`} size="lg">
        {formError && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{formError}</div>}
        <div className="space-y-3">
          {shifts.map((shift, index) => (
            <div key={`${shift.dayOfWeek}-${index}`} className="flex flex-wrap items-center gap-2">
              <select
                value={shift.dayOfWeek}
                onChange={(e) => updateShift(index, 'dayOfWeek', Number(e.target.value))}
                className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {DAYS.map((day, dayIndex) => (
                  <option key={day} value={dayIndex}>
                    {day}
                  </option>
                ))}
              </select>
              <input
                type="time"
                value={shift.startTime}
                onChange={(e) => updateShift(index, 'startTime', e.target.value)}
                className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <span className="text-slate-400">to</span>
              <input
                type="time"
                value={shift.endTime}
                onChange={(e) => updateShift(index, 'endTime', e.target.value)}
                className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <Button onClick={() => removeShift(index)} size="sm" variant="ghost">
                Remove
              </Button>
            </div>
          ))}
          <Button onClick={addShift} variant="secondary" size="sm">
            Add Shift
          </Button>
        </div>
        <div className="mt-4 flex justify-end gap-3 border-t border-slate-100 pt-4">
          <Button onClick={() => setShiftModalOpen(false)} variant="secondary">
            Cancel
          </Button>
          <Button onClick={handleSaveShifts} loading={saving}>
            Save Shifts
          </Button>
        </div>
      </Modal>
    </div>
  );
}
