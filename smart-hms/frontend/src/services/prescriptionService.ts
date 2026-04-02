import api from './api';

// ── Types ──

export interface Medication {
  drugName: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface PrescriptionData {
  id: string;
  patientId: string;
  doctorId: string;
  appointmentId?: string | null;
  status: string;
  prescribedAt: string;
  createdAt: string;
  updatedAt: string;
  medications: Medication[];
  parsedNotes: string;
  patient: { id: string; name: string; phone?: string; gender?: string };
  doctor: { id: string; name: string; specialty?: string };
  appointment?: { id: string; startAt: string; status: string; reason?: string } | null;
}

export interface CreatePrescriptionPayload {
  patientId: string;
  doctorId: string;
  appointmentId?: string;
  notes?: string;
  medications: Medication[];
}

export interface PrescriptionListResponse {
  success: boolean;
  data: PrescriptionData[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ── API Calls ──

/**
 * Create a new prescription
 */
export async function createPrescription(payload: CreatePrescriptionPayload) {
  const response = await api.post('/prescriptions', payload);
  return response.data.data as PrescriptionData;
}

/**
 * Get all prescriptions with pagination and optional filters
 */
export async function getPrescriptions(params?: {
  page?: number;
  limit?: number;
  patientId?: string;
  doctorId?: string;
  status?: string;
  search?: string;
}) {
  const response = await api.get('/prescriptions', { params });
  return response.data as PrescriptionListResponse;
}

/**
 * Get a single prescription by ID
 */
export async function getPrescriptionById(id: string) {
  const response = await api.get(`/prescriptions/${id}`);
  return response.data.data as PrescriptionData;
}

/**
 * Get all prescriptions for a specific patient
 */
export async function getPatientPrescriptions(patientId: string) {
  const response = await api.get(`/patients/${patientId}/prescriptions`);
  return response.data.data as PrescriptionData[];
}

/**
 * Delete a prescription
 */
export async function deletePrescription(id: string) {
  const response = await api.delete(`/prescriptions/${id}`);
  return response.data;
}

/**
 * Fetch patients list for dropdowns
 */
export async function fetchPatients(search?: string) {
  const response = await api.get('/patients', { params: { limit: 50, search } });
  return response.data.data as Array<{ id: string; name: string; nationalId: string }>;
}

/**
 * Fetch doctors list for dropdowns
 */
export async function fetchDoctors(search?: string) {
  const response = await api.get('/doctors', { params: { limit: 50, search } });
  return response.data.data as Array<{ id: string; name: string; specialty: string }>;
}

/**
 * Fetch appointments for a specific patient-doctor pair
 */
export async function fetchAppointments(params?: {
  patientId?: string;
  doctorId?: string;
  status?: string;
}) {
  const response = await api.get('/appointments', {
    params: { ...params, limit: 50 },
  });
  return response.data.data as Array<{
    id: string;
    patientId: string;
    doctorId: string;
    startAt: string;
    status: string;
    reason?: string;
    patient?: { id: string; name: string };
    doctor?: { id: string; name: string };
  }>;
}
