/**
 * Rooms Management Page
 * ======================
 * Part of the Hospital Room Management System (Module 11).
 * Full room management interface with statistics, table/grid views,
 * patient assignment, discharge, and analytics charts.
 */

import { useEffect, useState, useCallback } from 'react';
import {
  HospitalRoom,
  RoomStatistics,
  RoomAnalytics,
  RoomAssignment,
  PatientOption,
  getRooms,
  getRoomStatistics,
  getRoomAnalytics,
  createRoom,
  updateRoom,
  updateRoomStatus,
  deleteRoom,
  assignPatient,
  dischargePatient,
  fetchPatientsForAssignment,
  CreateRoomPayload,
} from '../services/roomService';
import {
  Building2,
  BedDouble,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  Plus,
  Grid3X3,
  List,
  Search,
  X,
  UserPlus,
  LogOut,
  Edit3,
  Trash2,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  Sparkles,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from 'recharts';

// ── Status colors and labels ──
const STATUS_CONFIG: Record<string, { color: string; bg: string; border: string; label: string; dotColor: string }> = {
  AVAILABLE: { color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', label: 'Available', dotColor: 'bg-emerald-500' },
  OCCUPIED: { color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', label: 'Occupied', dotColor: 'bg-red-500' },
  CLEANING: { color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', label: 'Cleaning', dotColor: 'bg-amber-500' },
  MAINTENANCE: { color: 'text-slate-700', bg: 'bg-slate-100', border: 'border-slate-300', label: 'Maintenance', dotColor: 'bg-slate-500' },
};

const ROOM_TYPE_LABELS: Record<string, string> = {
  STANDARD: 'Standard',
  ICU: 'ICU',
  EMERGENCY: 'Emergency',
  ISOLATION: 'Isolation',
};

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
const STATUS_CHART_COLORS: Record<string, string> = {
  AVAILABLE: '#10b981',
  OCCUPIED: '#ef4444',
  CLEANING: '#f59e0b',
  MAINTENANCE: '#6b7280',
};

export default function RoomsManagement() {
  // ── State ──
  const [rooms, setRooms] = useState<HospitalRoom[]>([]);
  const [stats, setStats] = useState<RoomStatistics | null>(null);
  const [analytics, setAnalytics] = useState<RoomAnalytics | null>(null);
  const [patients, setPatients] = useState<PatientOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<HospitalRoom | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<RoomAssignment | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // ── Data Fetching ──
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [roomsRes, statsRes, analyticsRes] = await Promise.all([
        getRooms({ page, limit: 20, search: searchQuery || undefined, status: statusFilter || undefined, roomType: typeFilter || undefined }),
        getRoomStatistics(),
        getRoomAnalytics(),
      ]);
      setRooms(roomsRes.data);
      setTotalPages(roomsRes.pagination.totalPages);
      setTotal(roomsRes.pagination.total);
      setStats(statsRes);
      setAnalytics(analyticsRes);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load room data');
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, statusFilter, typeFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const loadPatients = async () => {
    try {
      const data = await fetchPatientsForAssignment();
      setPatients(data);
    } catch {}
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // ── Handlers ──
  const handleCreateRoom = async (data: CreateRoomPayload) => {
    setActionLoading(true);
    try {
      await createRoom(data);
      showSuccess('Room created successfully');
      setShowCreateModal(false);
      fetchData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to create room');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateRoom = async (data: Partial<CreateRoomPayload>) => {
    if (!selectedRoom) return;
    setActionLoading(true);
    try {
      await updateRoom(selectedRoom.id, data);
      showSuccess('Room updated successfully');
      setShowEditModal(false);
      setSelectedRoom(null);
      fetchData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to update room');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChange = async (roomId: string, status: string) => {
    try {
      await updateRoomStatus(roomId, status);
      showSuccess(`Room status updated to ${status.toLowerCase()}`);
      fetchData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDeleteRoom = async (roomId: string) => {
    if (!confirm('Are you sure you want to delete this room?')) return;
    try {
      await deleteRoom(roomId);
      showSuccess('Room deleted successfully');
      fetchData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to delete room');
    }
  };

  const handleAssignPatient = async (patientId: string, roomId: string) => {
    setActionLoading(true);
    try {
      await assignPatient({ patientId, roomId });
      showSuccess('Patient assigned to room successfully');
      setShowAssignModal(false);
      setSelectedRoom(null);
      fetchData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to assign patient');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDischargePatient = async (assignmentId: string, roomStatus: 'AVAILABLE' | 'CLEANING') => {
    setActionLoading(true);
    try {
      await dischargePatient(assignmentId, { roomStatus });
      showSuccess('Patient discharged successfully');
      setShowDischargeModal(false);
      setSelectedAssignment(null);
      fetchData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to discharge patient');
    } finally {
      setActionLoading(false);
    }
  };

  const openAssignModal = (room: HospitalRoom) => {
    setSelectedRoom(room);
    setShowAssignModal(true);
    loadPatients();
  };

  const openDischargeModal = (room: HospitalRoom) => {
    const activeAssignment = room.assignments?.find((a) => a.assignmentStatus === 'ACTIVE');
    if (activeAssignment) {
      setSelectedAssignment(activeAssignment);
      setSelectedRoom(room);
      setShowDischargeModal(true);
    }
  };

  const openEditModal = (room: HospitalRoom) => {
    setSelectedRoom(room);
    setShowEditModal(true);
  };

  // ── Chart Data Preparation ──
  const pieTypeData = analytics
    ? Object.entries(analytics.typeDistribution).map(([name, value]) => ({ name: ROOM_TYPE_LABELS[name] || name, value }))
    : [];

  const pieStatusData = analytics
    ? Object.entries(analytics.statusDistribution).map(([name, value]) => ({ name: STATUS_CONFIG[name]?.label || name, value, color: STATUS_CHART_COLORS[name] || '#6b7280' }))
    : [];

  const lineAdmissionsData = analytics
    ? Object.entries(analytics.dailyAdmissions)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, count]) => ({
          date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          admissions: count,
        }))
    : [];

  // ── Render ──
  return (
    <div className="min-h-screen space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">Rooms Management</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Manage hospital rooms, track availability, and assign patients</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-700 hover:shadow-xl active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          Add Room
        </button>
      </div>

      {/* Success / Error Messages */}
      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          {successMsg}
        </div>
      )}
      {error && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-900/20 dark:text-red-400">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            {error}
          </div>
          <button onClick={() => setError('')}><X className="h-4 w-4" /></button>
        </div>
      )}

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          <StatCard icon={<Building2 className="h-6 w-6" />} label="Total Rooms" value={stats.total} color="blue" />
          <StatCard icon={<CheckCircle2 className="h-6 w-6" />} label="Available" value={stats.available} color="emerald" />
          <StatCard icon={<BedDouble className="h-6 w-6" />} label="Occupied" value={stats.occupied} color="red" />
          <StatCard icon={<Sparkles className="h-6 w-6" />} label="Cleaning" value={stats.cleaning} color="amber" />
          <StatCard icon={<Wrench className="h-6 w-6" />} label="Maintenance" value={stats.maintenance} color="slate" />
        </div>
      )}

      {/* Filters & View Toggle */}
      <div className="flex flex-col gap-3 rounded-xl bg-white p-4 shadow-sm dark:bg-gray-800 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search rooms..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="h-10 rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm outline-none transition focus:border-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          >
            <option value="">All Statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="OCCUPIED">Occupied</option>
            <option value="CLEANING">Cleaning</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
            className="h-10 rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm outline-none transition focus:border-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          >
            <option value="">All Types</option>
            <option value="STANDARD">Standard</option>
            <option value="ICU">ICU</option>
            <option value="EMERGENCY">Emergency</option>
            <option value="ISOLATION">Isolation</option>
          </select>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-700">
          <button
            onClick={() => setViewMode('grid')}
            className={`rounded-md p-2 transition ${viewMode === 'grid' ? 'bg-white text-blue-600 shadow-sm dark:bg-gray-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Grid3X3 className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`rounded-md p-2 transition ${viewMode === 'table' ? 'bg-white text-blue-600 shadow-sm dark:bg-gray-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Room Display */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : rooms.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-white py-16 text-center shadow-sm dark:bg-gray-800">
          <Building2 className="mb-4 h-12 w-12 text-gray-300 dark:text-gray-600" />
          <p className="text-lg font-medium text-gray-500 dark:text-gray-400">No rooms found</p>
          <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">Try adjusting filters or add a new room</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              onAssign={() => openAssignModal(room)}
              onDischarge={() => openDischargeModal(room)}
              onEdit={() => openEditModal(room)}
              onDelete={() => handleDeleteRoom(room.id)}
              onStatusChange={(s) => handleStatusChange(room.id, s)}
            />
          ))}
        </div>
      ) : (
        <RoomTable
          rooms={rooms}
          onAssign={openAssignModal}
          onDischarge={openDischargeModal}
          onEdit={openEditModal}
          onDelete={(id) => handleDeleteRoom(id)}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm dark:bg-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing {(page - 1) * 20 + 1}–{Math.min(page * 20, total)} of {total} rooms
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-gray-700"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{page} / {totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-gray-700"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Analytics Charts */}
      {analytics && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Room Analytics</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Occupancy Rate Gauge */}
            <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-gray-800">
              <h3 className="mb-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Occupancy Rate</h3>
              <div className="flex flex-col items-center">
                <div className="relative flex h-36 w-36 items-center justify-center">
                  <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="50" stroke="#e5e7eb" strokeWidth="10" fill="none" />
                    <circle
                      cx="60" cy="60" r="50"
                      stroke={analytics.occupancyRate > 80 ? '#ef4444' : analytics.occupancyRate > 50 ? '#f59e0b' : '#10b981'}
                      strokeWidth="10"
                      fill="none"
                      strokeDasharray={`${(analytics.occupancyRate / 100) * 314.16} 314.16`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute text-3xl font-bold text-gray-900 dark:text-white">{analytics.occupancyRate}%</span>
                </div>
                <p className="mt-3 text-sm text-gray-500">{analytics.occupiedRooms} of {analytics.totalRooms} rooms occupied</p>
              </div>
            </div>

            {/* Room Type Distribution */}
            <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-gray-800">
              <h3 className="mb-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Room Type Distribution</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieTypeData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {pieTypeData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Status Distribution */}
            <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-gray-800">
              <h3 className="mb-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Status Distribution</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={pieStatusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {pieStatusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Daily Admissions Line Chart */}
          {lineAdmissionsData.length > 0 && (
            <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-gray-800">
              <h3 className="mb-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Daily Admissions (Last 30 Days)</h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={lineAdmissionsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="admissions" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {showCreateModal && (
        <RoomFormModal
          title="Add New Room"
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateRoom}
          loading={actionLoading}
        />
      )}
      {showEditModal && selectedRoom && (
        <RoomFormModal
          title="Edit Room"
          room={selectedRoom}
          onClose={() => { setShowEditModal(false); setSelectedRoom(null); }}
          onSubmit={handleUpdateRoom}
          loading={actionLoading}
        />
      )}
      {showAssignModal && selectedRoom && (
        <AssignPatientModal
          room={selectedRoom}
          patients={patients}
          onClose={() => { setShowAssignModal(false); setSelectedRoom(null); }}
          onAssign={handleAssignPatient}
          loading={actionLoading}
        />
      )}
      {showDischargeModal && selectedAssignment && selectedRoom && (
        <DischargeModal
          assignment={selectedAssignment}
          room={selectedRoom}
          onClose={() => { setShowDischargeModal(false); setSelectedAssignment(null); setSelectedRoom(null); }}
          onDischarge={handleDischargePatient}
          loading={actionLoading}
        />
      )}
    </div>
  );
}

// ── Sub-Components ──

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400',
    red: 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400',
    slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  };

  return (
    <div className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm transition hover:shadow-md dark:bg-gray-800 sm:p-5">
      <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colorClasses[color]}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
      </div>
    </div>
  );
}

function RoomCard({
  room,
  onAssign,
  onDischarge,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  room: HospitalRoom;
  onAssign: () => void;
  onDischarge: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onStatusChange: (s: string) => void;
}) {
  const config = STATUS_CONFIG[room.status] || STATUS_CONFIG.AVAILABLE;
  const activeAssignment = room.assignments?.find((a) => a.assignmentStatus === 'ACTIVE');

  return (
    <div className={`group relative overflow-hidden rounded-xl border-2 bg-white transition-all hover:shadow-lg dark:bg-gray-800 ${config.border}`}>
      {/* Status indicator bar */}
      <div className={`h-1.5 ${config.dotColor}`} />

      <div className="p-4">
        {/* Header */}
        <div className="mb-3 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Room {room.roomNumber}</h3>
            <span className="mt-0.5 inline-block rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/20 dark:text-blue-400">
              {ROOM_TYPE_LABELS[room.roomType] || room.roomType}
            </span>
          </div>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${config.bg} ${config.color}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${config.dotColor}`} />
            {config.label}
          </span>
        </div>

        {/* Info */}
        <div className="mb-3 space-y-1.5 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center justify-between">
            <span>Floor</span>
            <span className="font-medium text-gray-700 dark:text-gray-300">{room.floor}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Capacity</span>
            <span className="font-medium text-gray-700 dark:text-gray-300">{room.capacity} bed{room.capacity > 1 ? 's' : ''}</span>
          </div>
          {activeAssignment && (
            <div className="flex items-center justify-between">
              <span>Patient</span>
              <span className="font-medium text-gray-700 dark:text-gray-300">{activeAssignment.patient?.name}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-1.5">
          {room.status === 'AVAILABLE' && (
            <button onClick={onAssign} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400">
              <UserPlus className="h-3 w-3" /> Assign
            </button>
          )}
          {room.status === 'OCCUPIED' && activeAssignment && (
            <button onClick={onDischarge} className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1.5 text-xs font-medium text-orange-700 transition hover:bg-orange-100 dark:bg-orange-900/20 dark:text-orange-400">
              <LogOut className="h-3 w-3" /> Discharge
            </button>
          )}
          <button onClick={onEdit} className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-blue-700 transition hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400">
            <Edit3 className="h-3 w-3" /> Edit
          </button>
          {room.status === 'CLEANING' && (
            <button onClick={() => onStatusChange('AVAILABLE')} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400">
              <CheckCircle2 className="h-3 w-3" /> Mark Available
            </button>
          )}
          {(room.status === 'AVAILABLE' || room.status === 'CLEANING') && (
            <button onClick={() => onStatusChange('MAINTENANCE')} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300">
              <Wrench className="h-3 w-3" /> Maintenance
            </button>
          )}
          {room.status === 'MAINTENANCE' && (
            <button onClick={() => onStatusChange('AVAILABLE')} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400">
              <CheckCircle2 className="h-3 w-3" /> Mark Available
            </button>
          )}
          {room.status !== 'OCCUPIED' && (
            <button onClick={onDelete} className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400">
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function RoomTable({
  rooms,
  onAssign,
  onDischarge,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  rooms: HospitalRoom[];
  onAssign: (room: HospitalRoom) => void;
  onDischarge: (room: HospitalRoom) => void;
  onEdit: (room: HospitalRoom) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: string) => void;
}) {
  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-sm dark:bg-gray-800">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
              <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Room #</th>
              <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Type</th>
              <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Floor</th>
              <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Capacity</th>
              <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Status</th>
              <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Current Patient</th>
              <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {rooms.map((room) => {
              const config = STATUS_CONFIG[room.status] || STATUS_CONFIG.AVAILABLE;
              const activeAssignment = room.assignments?.find((a) => a.assignmentStatus === 'ACTIVE');
              return (
                <tr key={room.id} className="transition hover:bg-gray-50 dark:hover:bg-gray-700/30">
                  <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">{room.roomNumber}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/20 dark:text-blue-400">
                      {ROOM_TYPE_LABELS[room.roomType] || room.roomType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{room.floor}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{room.capacity}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${config.bg} ${config.color}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${config.dotColor}`} />
                      {config.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                    {activeAssignment ? activeAssignment.patient?.name : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {room.status === 'AVAILABLE' && (
                        <button onClick={() => onAssign(room)} title="Assign Patient" className="rounded-lg p-1.5 text-emerald-600 transition hover:bg-emerald-50 dark:hover:bg-emerald-900/20">
                          <UserPlus className="h-4 w-4" />
                        </button>
                      )}
                      {room.status === 'OCCUPIED' && activeAssignment && (
                        <button onClick={() => onDischarge(room)} title="Discharge Patient" className="rounded-lg p-1.5 text-orange-600 transition hover:bg-orange-50 dark:hover:bg-orange-900/20">
                          <LogOut className="h-4 w-4" />
                        </button>
                      )}
                      <button onClick={() => onEdit(room)} title="Edit Room" className="rounded-lg p-1.5 text-blue-600 transition hover:bg-blue-50 dark:hover:bg-blue-900/20">
                        <Edit3 className="h-4 w-4" />
                      </button>
                      {room.status === 'CLEANING' && (
                        <button onClick={() => onStatusChange(room.id, 'AVAILABLE')} title="Mark Available" className="rounded-lg p-1.5 text-emerald-600 transition hover:bg-emerald-50 dark:hover:bg-emerald-900/20">
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                      {room.status === 'MAINTENANCE' && (
                        <button onClick={() => onStatusChange(room.id, 'AVAILABLE')} title="Mark Available" className="rounded-lg p-1.5 text-emerald-600 transition hover:bg-emerald-50 dark:hover:bg-emerald-900/20">
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                      {room.status !== 'OCCUPIED' && (
                        <button onClick={() => onDelete(room.id)} title="Delete Room" className="rounded-lg p-1.5 text-red-600 transition hover:bg-red-50 dark:hover:bg-red-900/20">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Modals ──

function ModalOverlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl dark:bg-gray-800" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

function RoomFormModal({
  title,
  room,
  onClose,
  onSubmit,
  loading,
}: {
  title: string;
  room?: HospitalRoom;
  onClose: () => void;
  onSubmit: (data: any) => void;
  loading: boolean;
}) {
  const [formData, setFormData] = useState<{
    roomNumber: string;
    roomType: 'STANDARD' | 'ICU' | 'EMERGENCY' | 'ISOLATION';
    floor: number;
    capacity: number;
    status: 'AVAILABLE' | 'OCCUPIED' | 'CLEANING' | 'MAINTENANCE';
  }>({
    roomNumber: room?.roomNumber || '',
    roomType: room?.roomType || 'STANDARD',
    floor: room?.floor || 1,
    capacity: room?.capacity || 1,
    status: room?.status || 'AVAILABLE',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <ModalOverlay onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 dark:hover:bg-gray-700">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-4 px-6 py-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Room Number</label>
            <input
              type="text"
              required
              value={formData.roomNumber}
              onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
              className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="e.g., 101, A-201"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Room Type</label>
              <select
                value={formData.roomType}
                onChange={(e) => setFormData({ ...formData, roomType: e.target.value as 'STANDARD' | 'ICU' | 'EMERGENCY' | 'ISOLATION' })}
                className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm outline-none transition focus:border-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="STANDARD">Standard</option>
                <option value="ICU">ICU</option>
                <option value="EMERGENCY">Emergency</option>
                <option value="ISOLATION">Isolation</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Floor</label>
              <input
                type="number"
                min={0}
                value={formData.floor}
                onChange={(e) => setFormData({ ...formData, floor: parseInt(e.target.value) || 0 })}
                className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Capacity</label>
              <input
                type="number"
                min={1}
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 1 })}
                className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as 'AVAILABLE' | 'OCCUPIED' | 'CLEANING' | 'MAINTENANCE' })}
                className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm outline-none transition focus:border-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="AVAILABLE">Available</option>
                <option value="OCCUPIED">Occupied</option>
                <option value="CLEANING">Cleaning</option>
                <option value="MAINTENANCE">Maintenance</option>
              </select>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-700">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {loading && <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
            {room ? 'Update Room' : 'Create Room'}
          </button>
        </div>
      </form>
    </ModalOverlay>
  );
}

function AssignPatientModal({
  room,
  patients,
  onClose,
  onAssign,
  loading,
}: {
  room: HospitalRoom;
  patients: PatientOption[];
  onClose: () => void;
  onAssign: (patientId: string, roomId: string) => void;
  loading: boolean;
}) {
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [patientSearch, setPatientSearch] = useState('');

  const filteredPatients = patients.filter(
    (p) => p.name.toLowerCase().includes(patientSearch.toLowerCase()) || p.nationalId.includes(patientSearch)
  );

  return (
    <ModalOverlay onClose={onClose}>
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Assign Patient</h2>
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">Room {room.roomNumber} — {ROOM_TYPE_LABELS[room.roomType]}</p>
        </div>
        <button onClick={onClose} className="rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 dark:hover:bg-gray-700">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="px-6 py-5">
        <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Select Patient</label>
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search patients..."
            value={patientSearch}
            onChange={(e) => setPatientSearch(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
        </div>
        <div className="max-h-60 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-600">
          {filteredPatients.length === 0 ? (
            <p className="p-4 text-center text-sm text-gray-500">No patients found</p>
          ) : (
            filteredPatients.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPatientId(p.id)}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-gray-50 dark:hover:bg-gray-700 ${
                  selectedPatientId === p.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                }`}
              >
                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white ${selectedPatientId === p.id ? 'bg-blue-600' : 'bg-gray-400'}`}>
                  {p.name.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{p.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">ID: {p.nationalId}</p>
                </div>
                {selectedPatientId === p.id && (
                  <CheckCircle2 className="ml-auto h-4 w-4 text-blue-600" />
                )}
              </button>
            ))
          )}
        </div>
      </div>
      <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-700">
        <button onClick={onClose} className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">
          Cancel
        </button>
        <button
          onClick={() => selectedPatientId && onAssign(selectedPatientId, room.id)}
          disabled={!selectedPatientId || loading}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
        >
          {loading && <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
          <UserPlus className="h-4 w-4" />
          Assign Patient
        </button>
      </div>
    </ModalOverlay>
  );
}

function DischargeModal({
  assignment,
  room,
  onClose,
  onDischarge,
  loading,
}: {
  assignment: RoomAssignment;
  room: HospitalRoom;
  onClose: () => void;
  onDischarge: (assignmentId: string, roomStatus: 'AVAILABLE' | 'CLEANING') => void;
  loading: boolean;
}) {
  const [roomStatus, setRoomStatus] = useState<'AVAILABLE' | 'CLEANING'>('CLEANING');

  return (
    <ModalOverlay onClose={onClose}>
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Discharge Patient</h2>
        <button onClick={onClose} className="rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 dark:hover:bg-gray-700">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="px-6 py-5">
        <div className="mb-4 rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Patient</span>
              <span className="font-medium text-gray-900 dark:text-white">{assignment.patient?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Room</span>
              <span className="font-medium text-gray-900 dark:text-white">{room.roomNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Admitted</span>
              <span className="font-medium text-gray-900 dark:text-white">{new Date(assignment.admissionDate).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Room Status After Discharge</label>
          <select
            value={roomStatus}
            onChange={(e) => setRoomStatus(e.target.value as 'AVAILABLE' | 'CLEANING')}
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm outline-none transition focus:border-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          >
            <option value="CLEANING">Cleaning</option>
            <option value="AVAILABLE">Available</option>
          </select>
        </div>
      </div>
      <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-700">
        <button onClick={onClose} className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">
          Cancel
        </button>
        <button
          onClick={() => onDischarge(assignment.id, roomStatus)}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-50"
        >
          {loading && <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
          <LogOut className="h-4 w-4" />
          Discharge Patient
        </button>
      </div>
    </ModalOverlay>
  );
}
