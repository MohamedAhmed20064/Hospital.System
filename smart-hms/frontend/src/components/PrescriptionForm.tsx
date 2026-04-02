import { useState, useEffect, useCallback, type FormEvent } from 'react';
import Button from './ui/Button';
import Input from './ui/Input';
import Modal from './ui/Modal';
import {
  fetchPatients,
  fetchDoctors,
  fetchAppointments,
  createPrescription,
  type Medication,
  type CreatePrescriptionPayload,
} from '../services/prescriptionService';
import { useToast } from '../hooks/useToast';
import { getApiErrorMessage } from '../lib/appError';

interface PrescriptionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  /** Pre-fill patient/doctor/appointment when creating from appointment context */
  prefill?: {
    patientId?: string;
    doctorId?: string;
    appointmentId?: string;
  };
}

const emptyMedication: Medication = {
  drugName: '',
  dosage: '',
  frequency: '',
  duration: '',
};

export default function PrescriptionForm({ isOpen, onClose, onSuccess, prefill }: PrescriptionFormProps) {
  const { showToast } = useToast();

  // Form data
  const [patientId, setPatientId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [appointmentId, setAppointmentId] = useState('');
  const [notes, setNotes] = useState('');
  const [medications, setMedications] = useState<Medication[]>([{ ...emptyMedication }]);

  // Dropdown data
  const [patients, setPatients] = useState<Array<{ id: string; name: string; nationalId: string }>>([]);
  const [doctors, setDoctors] = useState<Array<{ id: string; name: string; specialty: string }>>([]);
  const [appointments, setAppointments] = useState<Array<{ id: string; startAt: string; status: string; reason?: string }>>([]);

  // UI state
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [loadingAppointments, setLoadingAppointments] = useState(false);

  // Load patients and doctors on mount
  const loadDropdownData = useCallback(async () => {
    setLoadingPatients(true);
    setLoadingDoctors(true);
    try {
      const [pats, docs] = await Promise.all([fetchPatients(), fetchDoctors()]);
      setPatients(pats);
      setDoctors(docs);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load form data'), 'error');
    } finally {
      setLoadingPatients(false);
      setLoadingDoctors(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (isOpen) {
      loadDropdownData();
    }
  }, [isOpen, loadDropdownData]);

  // Apply prefill values
  useEffect(() => {
    if (isOpen && prefill) {
      if (prefill.patientId) setPatientId(prefill.patientId);
      if (prefill.doctorId) setDoctorId(prefill.doctorId);
      if (prefill.appointmentId) setAppointmentId(prefill.appointmentId);
    }
  }, [isOpen, prefill]);

  // Load appointments when patient and doctor are selected
  useEffect(() => {
    if (!patientId || !doctorId) {
      setAppointments([]);
      return;
    }

    const loadAppointments = async () => {
      setLoadingAppointments(true);
      try {
        const appts = await fetchAppointments({ patientId, doctorId });
        setAppointments(appts);
      } catch {
        setAppointments([]);
      } finally {
        setLoadingAppointments(false);
      }
    };

    loadAppointments();
  }, [patientId, doctorId]);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      if (!prefill) {
        setPatientId('');
        setDoctorId('');
        setAppointmentId('');
        setNotes('');
        setMedications([{ ...emptyMedication }]);
      } else {
        setNotes('');
        setMedications([{ ...emptyMedication }]);
      }
      setFormError('');
    }
  }, [isOpen, prefill]);

  // Medication handlers
  const addMedication = () => {
    setMedications((prev) => [...prev, { ...emptyMedication }]);
  };

  const removeMedication = (index: number) => {
    if (medications.length <= 1) return;
    setMedications((prev) => prev.filter((_, i) => i !== index));
  };

  const updateMedication = (index: number, field: keyof Medication, value: string) => {
    setMedications((prev) =>
      prev.map((med, i) => (i === index ? { ...med, [field]: value } : med)),
    );
  };

  // Submit handler
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Validate
    if (!patientId) { setFormError('Please select a patient'); return; }
    if (!doctorId) { setFormError('Please select a doctor'); return; }

    const validMedications = medications.filter(
      (m) => m.drugName.trim() && m.dosage.trim() && m.frequency.trim() && m.duration.trim(),
    );
    if (validMedications.length === 0) {
      setFormError('Please add at least one complete medication');
      return;
    }

    setSaving(true);
    try {
      const payload: CreatePrescriptionPayload = {
        patientId,
        doctorId,
        notes: notes.trim() || undefined,
        medications: validMedications,
      };
      if (appointmentId) payload.appointmentId = appointmentId;

      await createPrescription(payload);
      showToast('Prescription created successfully', 'success');
      onSuccess();
      onClose();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Failed to create prescription'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Prescription" size="lg">
      {formError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Patient & Doctor Selection */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Patient Dropdown */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300" htmlFor="rx-patient">
              Patient <span className="text-red-500">*</span>
            </label>
            <select
              id="rx-patient"
              value={patientId}
              onChange={(e) => { setPatientId(e.target.value); setAppointmentId(''); }}
              disabled={loadingPatients || !!prefill?.patientId}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
              required
            >
              <option value="">Select patient...</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.nationalId})
                </option>
              ))}
            </select>
          </div>

          {/* Doctor Dropdown */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300" htmlFor="rx-doctor">
              Doctor <span className="text-red-500">*</span>
            </label>
            <select
              id="rx-doctor"
              value={doctorId}
              onChange={(e) => { setDoctorId(e.target.value); setAppointmentId(''); }}
              disabled={loadingDoctors || !!prefill?.doctorId}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
              required
            >
              <option value="">Select doctor...</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  Dr. {d.name} — {d.specialty}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Appointment Dropdown */}
        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300" htmlFor="rx-appointment">
            Appointment <span className="text-xs text-slate-400">(optional)</span>
          </label>
          <select
            id="rx-appointment"
            value={appointmentId}
            onChange={(e) => setAppointmentId(e.target.value)}
            disabled={loadingAppointments || !patientId || !doctorId || !!prefill?.appointmentId}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
          >
            <option value="">{loadingAppointments ? 'Loading...' : 'Select appointment...'}</option>
            {appointments.map((a) => (
              <option key={a.id} value={a.id}>
                {new Date(a.startAt).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })} — {a.status}
                {a.reason ? ` (${a.reason})` : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Medications Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Medications <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={addMedication}
              className="flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-600 transition hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Medication
            </button>
          </div>

          {medications.map((med, index) => (
            <div
              key={index}
              className="relative rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-600 dark:bg-slate-700/50"
            >
              {medications.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeMedication(index)}
                  className="absolute right-2 top-2 rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/30"
                  aria-label={`Remove medication ${index + 1}`}
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
              <p className="mb-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                Medication #{index + 1}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="Drug Name"
                  placeholder="e.g., Amoxicillin"
                  value={med.drugName}
                  onChange={(e) => updateMedication(index, 'drugName', e.target.value)}
                  required
                />
                <Input
                  label="Dosage"
                  placeholder="e.g., 500mg"
                  value={med.dosage}
                  onChange={(e) => updateMedication(index, 'dosage', e.target.value)}
                  required
                />
                <Input
                  label="Frequency"
                  placeholder="e.g., 3 times/day"
                  value={med.frequency}
                  onChange={(e) => updateMedication(index, 'frequency', e.target.value)}
                  required
                />
                <Input
                  label="Duration"
                  placeholder="e.g., 7 days"
                  value={med.duration}
                  onChange={(e) => updateMedication(index, 'duration', e.target.value)}
                  required
                />
              </div>
            </div>
          ))}
        </div>

        {/* Notes */}
        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300" htmlFor="rx-notes">
            Notes <span className="text-xs text-slate-400">(optional)</span>
          </label>
          <textarea
            id="rx-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Additional notes or instructions..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:placeholder-slate-400"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-700">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Create Prescription
          </Button>
        </div>
      </form>
    </Modal>
  );
}
