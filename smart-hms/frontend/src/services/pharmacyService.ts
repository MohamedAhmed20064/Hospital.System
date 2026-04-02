/**
 * Pharmacy Service — API Client
 * ===============================
 * Frontend API calls for the Pharmacy Management System (Module 12).
 */
import api from './api';

// ── Types ──

export interface Drug {
  id: string;
  name: string;
  category: string;
  description: string | null;
  stockQuantity: number;
  price: number;
  expiryDate: string | null;
  manufacturer: string | null;
  status: string; // IN_STOCK | LOW_STOCK | OUT_OF_STOCK | EXPIRED
  createdAt: string;
  updatedAt: string;
}

export interface DispensingItem {
  id: string;
  pharmacyPrescriptionId: string;
  drugId: string;
  dosage: string;
  quantity: number;
  dispensed: boolean;
  dispensedAt: string | null;
  drug: Drug;
}

export interface PharmacyPrescription {
  id: string;
  patientId: string;
  doctorId: string;
  prescriptionDate: string;
  status: string; // PENDING | DISPENSING | COMPLETED | CANCELLED
  notes: string | null;
  items: DispensingItem[];
  createdAt: string;
  updatedAt: string;
}

export interface PharmacyStats {
  totalDrugs: number;
  availableStock: number;
  lowStockDrugs: number;
  expiredDrugs: number;
  pendingPrescriptions: number;
  completedPrescriptions: number;
}

export interface PharmacyAnalytics {
  mostUsedDrugs: { name: string; totalQuantity: number; count: number }[];
  dailyVolume: { date: string; count: number }[];
  categoryDistribution: { category: string; stock: number }[];
  monthlyDispensing: { month: string; quantity: number }[];
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ── Drug API ──

export async function getDrugs(params?: {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  status?: string;
}): Promise<PaginatedResponse<Drug>> {
  const response = await api.get('/pharmacy/drugs', { params });
  return response.data;
}

export async function getDrugById(id: string): Promise<Drug> {
  const response = await api.get(`/pharmacy/drugs/${id}`);
  return response.data.data;
}

export async function createDrug(data: {
  name: string;
  category: string;
  description?: string;
  stockQuantity?: number;
  price?: number;
  expiryDate?: string;
  manufacturer?: string;
}): Promise<Drug> {
  const response = await api.post('/pharmacy/drugs', data);
  return response.data.data;
}

export async function updateDrug(
  id: string,
  data: Partial<{
    name: string;
    category: string;
    description: string;
    stockQuantity: number;
    price: number;
    expiryDate: string;
    manufacturer: string;
  }>,
): Promise<Drug> {
  const response = await api.put(`/pharmacy/drugs/${id}`, data);
  return response.data.data;
}

export async function deleteDrug(id: string): Promise<void> {
  await api.delete(`/pharmacy/drugs/${id}`);
}

export async function restockDrug(id: string, quantity: number): Promise<Drug> {
  const response = await api.post(`/pharmacy/drugs/${id}/restock`, { quantity });
  return response.data.data;
}

// ── Pharmacy Prescriptions ──

export async function getPharmacyPrescriptions(params?: {
  page?: number;
  limit?: number;
  status?: string;
  patientId?: string;
  search?: string;
}): Promise<PaginatedResponse<PharmacyPrescription>> {
  const response = await api.get('/pharmacy/prescriptions', { params });
  return response.data;
}

export async function getPharmacyPrescriptionById(id: string): Promise<PharmacyPrescription> {
  const response = await api.get(`/pharmacy/prescriptions/${id}`);
  return response.data.data;
}

export async function createPharmacyPrescription(data: {
  patientId: string;
  doctorId: string;
  notes?: string;
  items: { drugId: string; dosage: string; quantity: number }[];
}): Promise<PharmacyPrescription> {
  const response = await api.post('/pharmacy/prescriptions', data);
  return response.data.data;
}

// ── Dispensing ──

export async function dispenseItem(prescriptionId: string, itemId: string): Promise<DispensingItem> {
  const response = await api.post(`/pharmacy/prescriptions/${prescriptionId}/dispense/${itemId}`);
  return response.data.data;
}

export async function dispenseAll(prescriptionId: string): Promise<void> {
  await api.post(`/pharmacy/prescriptions/${prescriptionId}/dispense-all`);
}

// ── Stats & Analytics ──

export async function getPharmacyStats(): Promise<PharmacyStats> {
  const response = await api.get('/pharmacy/stats');
  return response.data.data;
}

export async function getLowStockDrugs(): Promise<Drug[]> {
  const response = await api.get('/pharmacy/low-stock');
  return response.data.data;
}

export async function getExpiredDrugs(): Promise<Drug[]> {
  const response = await api.get('/pharmacy/expired');
  return response.data.data;
}

export async function getPharmacyAnalytics(): Promise<PharmacyAnalytics> {
  const response = await api.get('/pharmacy/analytics');
  return response.data.data;
}
