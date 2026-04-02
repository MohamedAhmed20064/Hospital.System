/**
 * Room Management Service
 * =========================
 * Part of the Hospital Room Management System (Module 11).
 * API calls for room CRUD, patient assignment, statistics, and analytics.
 */

import api from './api';

// ── Types ──

export interface HospitalRoom {
  id: string;
  roomNumber: string;
  roomType: 'STANDARD' | 'ICU' | 'EMERGENCY' | 'ISOLATION';
  floor: number;
  capacity: number;
  status: 'AVAILABLE' | 'OCCUPIED' | 'CLEANING' | 'MAINTENANCE';
  createdAt: string;
  updatedAt: string;
  assignments?: RoomAssignment[];
}

export interface RoomAssignment {
  id: string;
  patientId: string;
  roomId: string;
  admissionDate: string;
  dischargeDate: string | null;
  assignmentStatus: 'ACTIVE' | 'DISCHARGED';
  patient?: { id: string; name: string; nationalId: string; phone?: string; gender?: string };
  room?: { id: string; roomNumber: string; roomType: string; floor: number };
}

export interface RoomStatistics {
  total: number;
  available: number;
  occupied: number;
  cleaning: number;
  maintenance: number;
}

export interface RoomAnalytics {
  typeDistribution: Record<string, number>;
  dailyAdmissions: Record<string, number>;
  occupancyRate: number;
  statusDistribution: Record<string, number>;
  totalRooms: number;
  occupiedRooms: number;
}

export interface CreateRoomPayload {
  roomNumber: string;
  roomType: string;
  floor: number;
  capacity: number;
  status?: string;
}

export interface UpdateRoomPayload {
  roomNumber?: string;
  roomType?: string;
  floor?: number;
  capacity?: number;
  status?: string;
}

export interface AssignPatientPayload {
  patientId: string;
  roomId: string;
  admissionDate?: string;
}

export interface DischargePatientPayload {
  dischargeDate?: string;
  roomStatus?: 'AVAILABLE' | 'CLEANING';
}

export interface PatientOption {
  id: string;
  name: string;
  nationalId: string;
}

// ── Room CRUD ──

export async function createRoom(payload: CreateRoomPayload): Promise<HospitalRoom> {
  const response = await api.post('/rooms', payload);
  return response.data.data;
}

export async function getRooms(params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  roomType?: string;
  floor?: number;
}) {
  const response = await api.get('/rooms', { params });
  return response.data as {
    success: boolean;
    data: HospitalRoom[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  };
}

export async function getAllRooms(): Promise<HospitalRoom[]> {
  const response = await api.get('/rooms/all');
  return response.data.data;
}

export async function getRoomById(id: string): Promise<HospitalRoom> {
  const response = await api.get(`/rooms/${id}`);
  return response.data.data;
}

export async function updateRoom(id: string, payload: UpdateRoomPayload): Promise<HospitalRoom> {
  const response = await api.put(`/rooms/${id}`, payload);
  return response.data.data;
}

export async function updateRoomStatus(id: string, status: string): Promise<HospitalRoom> {
  const response = await api.patch(`/rooms/${id}/status`, { status });
  return response.data.data;
}

export async function deleteRoom(id: string): Promise<void> {
  await api.delete(`/rooms/${id}`);
}

// ── Patient Assignments ──

export async function assignPatient(payload: AssignPatientPayload): Promise<RoomAssignment> {
  const response = await api.post('/rooms/assignments', payload);
  return response.data.data;
}

export async function dischargePatient(assignmentId: string, payload: DischargePatientPayload): Promise<RoomAssignment> {
  const response = await api.patch(`/rooms/assignments/${assignmentId}/discharge`, payload);
  return response.data.data;
}

export async function getAssignments(params?: {
  page?: number;
  limit?: number;
  status?: string;
  roomId?: string;
  patientId?: string;
}) {
  const response = await api.get('/rooms/assignments/list', { params });
  return response.data as {
    success: boolean;
    data: RoomAssignment[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  };
}

// ── Statistics & Analytics ──

export async function getRoomStatistics(): Promise<RoomStatistics> {
  const response = await api.get('/rooms/statistics');
  return response.data.data;
}

export async function getRoomAnalytics(): Promise<RoomAnalytics> {
  const response = await api.get('/rooms/analytics');
  return response.data.data;
}

// ── Helper: Fetch patients for assignment dropdown ──

export async function fetchPatientsForAssignment(): Promise<PatientOption[]> {
  const response = await api.get('/patients', { params: { limit: 200 } });
  return response.data.data.map((p: any) => ({
    id: p.id,
    name: p.name,
    nationalId: p.nationalId,
  }));
}
