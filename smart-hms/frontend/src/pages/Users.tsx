import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import PaginationComponent from '../components/ui/Pagination';
import SectionTitle from '../components/ui/SectionTitle';
import { Table, TableBody, TableCell, TableEmptyRow, TableHead, TableHeaderCell, TableLoadingRow, TableRow } from '../components/ui/Table';
import { useToast } from '../hooks/useToast';
import { getApiErrorMessage } from '../lib/appError';
import { SearchIcon } from '../lib/icons';
import api from '../services/api';

interface UserItem {
  id: string;
  email: string;
  role: string;
  createdAt: string;
  employee?: {
    name: string;
    phone: string | null;
    department: string | null;
    position: string | null;
  } | null;
  _count?: { auditLogs: number; accessLogs: number };
}

interface UserDetail extends UserItem {
  accessLogs: Array<{
    id: string;
    action: string;
    resource: string;
    ipAddress: string | null;
    createdAt: string;
  }>;
}

interface PaginationState {
  page: number;
  totalPages: number;
  total: number;
}

interface UserStats {
  total: number;
  byRole: Array<{ role: string; count: number }>;
  recentRegistrations: number;
}

const ROLE_BADGE: Record<string, 'info' | 'success' | 'warning' | 'error' | 'neutral'> = {
  ADMIN: 'error',
  DOCTOR: 'info',
  RECEPTIONIST: 'success',
};

export default function Users() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [pagination, setPagination] = useState<PaginationState>({ page: 1, totalPages: 1, total: 0 });
  const [stats, setStats] = useState<UserStats | null>(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [detailUser, setDetailUser] = useState<UserDetail | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [newRole, setNewRole] = useState('');
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const fetchUsers = useCallback(
    async (page = 1, query = search, role = roleFilter) => {
      setLoading(true);
      try {
        const response = await api.get('/users', {
          params: { page, limit: 10, search: query || undefined, role: role || undefined },
        });
        setUsers(response.data.data);
        setPagination(response.data.pagination);
      } catch (err) {
        showToast(getApiErrorMessage(err, 'Failed to fetch users'), 'error');
      } finally {
        setLoading(false);
      }
    },
    [search, roleFilter, showToast]
  );

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get('/users/stats');
      setStats(res.data.data);
    } catch {
      // stats are optional, don't block UI
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchStats();
  }, [fetchUsers, fetchStats]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    fetchUsers(1, search, roleFilter);
  };

  const handleRoleFilter = (role: string) => {
    setRoleFilter(role);
    fetchUsers(1, search, role);
  };

  const openDetail = async (user: UserItem) => {
    setDetailOpen(true);
    setDetailLoading(true);
    try {
      const res = await api.get(`/users/${user.id}`);
      setDetailUser(res.data.data);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load user details'), 'error');
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const openRoleModal = (user: UserItem) => {
    setSelectedUser(user);
    setNewRole(user.role);
    setRoleModalOpen(true);
  };

  const handleRoleUpdate = async () => {
    if (!selectedUser) return;
    setSaving(true);
    try {
      await api.put(`/users/${selectedUser.id}/role`, { role: newRole });
      showToast('Role updated successfully', 'success');
      setRoleModalOpen(false);
      fetchUsers(pagination.page);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update role'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user: UserItem) => {
    if (!window.confirm(`Are you sure you want to delete ${user.email}?`)) return;
    try {
      await api.delete(`/users/${user.id}`);
      showToast('User deleted', 'success');
      fetchUsers(pagination.page);
      fetchStats();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete user'), 'error');
    }
  };

  const getName = (u: UserItem) => {
    if (u.employee) return u.employee.name;
    return u.email.split('@')[0];
  };

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Users & Visitors"
        subtitle="Manage registered users, view activity logs, and track visitor access"
      />

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
              <p className="text-sm text-slate-500">Total Users</p>
            </div>
          </Card>

          <Card className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.recentRegistrations}</p>
              <p className="text-sm text-slate-500">New (30 days)</p>
            </div>
          </Card>

          {stats.byRole.map((r) => (
            <Card key={r.role} className="flex items-center gap-4 p-4">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                r.role === 'ADMIN' ? 'bg-red-100 text-red-600' :
                r.role === 'DOCTOR' ? 'bg-indigo-100 text-indigo-600' :
                'bg-amber-100 text-amber-600'
              }`}>
                <span className="text-lg font-bold">{r.count}</span>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{r.count}</p>
                <p className="text-sm text-slate-500">{r.role.charAt(0) + r.role.slice(1).toLowerCase()}s</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Search & Filter */}
      <Card>
        <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
          <Input
            className="flex-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by email..."
            aria-label="Search users"
            icon={<SearchIcon className="h-4 w-4" />}
          />
          <select
            value={roleFilter}
            onChange={(e) => handleRoleFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="DOCTOR">Doctor</option>
            <option value="RECEPTIONIST">Receptionist</option>
          </select>
          <Button type="submit" variant="secondary">Search</Button>
        </form>
      </Card>

      {/* Users Table */}
      <Card className="overflow-hidden" contentClassName="p-0">
        <Table>
          <TableHead>
            <tr>
              <TableHeaderCell>Name</TableHeaderCell>
              <TableHeaderCell>Email</TableHeaderCell>
              <TableHeaderCell>Role</TableHeaderCell>
              <TableHeaderCell align="right">Registered</TableHeaderCell>
              <TableHeaderCell align="right">Visits</TableHeaderCell>
              <TableHeaderCell align="right">Actions</TableHeaderCell>
            </tr>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableLoadingRow colSpan={6} label="Loading users..." />
            ) : users.length === 0 ? (
              <TableEmptyRow
                colSpan={6}
                title="No users found"
                description="Try adjusting the search or filter criteria."
              />
            ) : (
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell label="Name" className="font-medium text-slate-900">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                        {getName(user).charAt(0).toUpperCase()}
                      </div>
                      {getName(user)}
                    </div>
                  </TableCell>
                  <TableCell label="Email" className="text-sm text-slate-600">{user.email}</TableCell>
                  <TableCell label="Role">
                    <Badge text={user.role} variant={ROLE_BADGE[user.role] || 'neutral'} />
                  </TableCell>
                  <TableCell label="Registered" align="right" className="whitespace-nowrap tabular-nums text-sm text-slate-500">
                    {new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </TableCell>
                  <TableCell label="Visits" align="right" className="tabular-nums">
                    <span className="inline-flex items-center gap-1 text-sm">
                      <span className="inline-block h-2 w-2 rounded-full bg-green-400" />
                      {user._count?.accessLogs ?? 0}
                    </span>
                  </TableCell>
                  <TableCell label="Actions" align="right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => openDetail(user)}>View</Button>
                      <Button variant="ghost" size="sm" onClick={() => openRoleModal(user)}>Role</Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(user)} className="text-red-600 hover:text-red-700">Delete</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <PaginationComponent
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          label="users total"
          onPageChange={(page) => fetchUsers(page)}
        />
      </Card>

      {/* User Detail Modal */}
      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title="User Details" size="lg">
        {detailLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          </div>
        ) : detailUser ? (
          <div className="space-y-6">
            {/* User Info */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
                  {getName(detailUser).charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{getName(detailUser)}</h3>
                  <p className="text-sm text-slate-500">{detailUser.email}</p>
                  <div className="mt-1"><Badge text={detailUser.role} variant={ROLE_BADGE[detailUser.role] || 'neutral'} /></div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-500">Registered:</span>{' '}
                  <span className="font-medium text-slate-700">{new Date(detailUser.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div>
                  <span className="text-slate-500">Total Activity:</span>{' '}
                  <span className="font-medium text-slate-700">{detailUser._count?.accessLogs ?? 0} visits</span>
                </div>
                {detailUser.employee?.department && (
                  <div>
                    <span className="text-slate-500">Department:</span>{' '}
                    <span className="font-medium text-slate-700">{detailUser.employee.department}</span>
                  </div>
                )}
                {detailUser.employee?.position && (
                  <div>
                    <span className="text-slate-500">Position:</span>{' '}
                    <span className="font-medium text-slate-700">{detailUser.employee.position}</span>
                  </div>
                )}
                {detailUser.employee?.phone && (
                  <div>
                    <span className="text-slate-500">Phone:</span>{' '}
                    <span className="font-medium text-slate-700">{detailUser.employee.phone}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Activity Log */}
            <div>
              <h4 className="mb-3 text-sm font-semibold text-slate-700">Recent Activity</h4>
              {detailUser.accessLogs.length === 0 ? (
                <p className="text-sm text-slate-400">No activity recorded yet.</p>
              ) : (
                <div className="max-h-64 space-y-2 overflow-y-auto rounded-lg border border-slate-200">
                  {detailUser.accessLogs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 last:border-0">
                      <div className="flex items-center gap-3">
                        <span className={`inline-block h-2 w-2 rounded-full ${
                          log.action === 'LOGIN' ? 'bg-green-500' :
                          log.action === 'LOGOUT' ? 'bg-slate-400' :
                          log.action === 'CREATE' ? 'bg-blue-500' :
                          log.action === 'DELETE' ? 'bg-red-500' :
                          'bg-amber-500'
                        }`} />
                        <div>
                          <span className="text-sm font-medium text-slate-700">{log.action}</span>
                          <span className="ml-2 text-xs text-slate-400">{log.resource}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-400">{new Date(log.createdAt).toLocaleString()}</p>
                        {log.ipAddress && <p className="text-xs text-slate-300">{log.ipAddress}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Role Update Modal */}
      <Modal isOpen={roleModalOpen} onClose={() => setRoleModalOpen(false)} title="Change User Role">
        {selectedUser && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Update role for <span className="font-semibold text-slate-900">{selectedUser.email}</span>
            </p>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ADMIN">Admin</option>
              <option value="DOCTOR">Doctor</option>
              <option value="RECEPTIONIST">Receptionist</option>
            </select>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setRoleModalOpen(false)}>Cancel</Button>
              <Button loading={saving} onClick={handleRoleUpdate}>Update Role</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
