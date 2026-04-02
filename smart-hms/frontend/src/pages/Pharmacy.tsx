/**
 * Pharmacy Management Page — Module 12
 * =======================================
 * Full-featured pharmacy dashboard with:
 * - Statistics cards (Total Drugs, Available Stock, Low Stock, Expired)
 * - Drug Inventory Table with CRUD, search, filter, pagination
 * - Add/Edit Drug modal
 * - Restock modal
 * - Prescription Dispensing interface
 * - Low-stock & expired alerts
 * - Analytics charts (Chart.js)
 *
 * Integrates with existing patient/prescription system.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import PageContainer from '../components/ui/PageContainer';
import Pagination from '../components/ui/Pagination';
import { useToast } from '../hooks/useToast';
import { getApiErrorMessage } from '../lib/appError';
import { useAuthStore } from '../store/authStore';
import {
  getDrugs,
  createDrug,
  updateDrug,
  deleteDrug as deleteDrugApi,
  restockDrug,
  getPharmacyStats,
  getPharmacyPrescriptions,
  dispenseItem,
  dispenseAll,
  getPharmacyAnalytics,
  getLowStockDrugs,
  getExpiredDrugs,
  type Drug,
  type PharmacyStats,
  type PharmacyPrescription,
  type PharmacyAnalytics,
} from '../services/pharmacyService';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Title, Tooltip, Legend, Filler);

// ── Drug Categories ──
const DRUG_CATEGORIES = [
  'ANTIBIOTIC', 'ANALGESIC', 'ANTIPYRETIC', 'ANTIVIRAL', 'ANTIFUNGAL',
  'CARDIOVASCULAR', 'RESPIRATORY', 'GASTROINTESTINAL', 'DERMATOLOGICAL',
  'NEUROLOGICAL', 'HORMONAL', 'VITAMIN', 'OTHER',
];

// ── Status badge helpers ──
function statusColor(status: string) {
  switch (status) {
    case 'IN_STOCK': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
    case 'LOW_STOCK': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
    case 'OUT_OF_STOCK': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
    case 'EXPIRED': return 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300';
    default: return 'bg-slate-100 text-slate-600';
  }
}

function prescriptionStatusColor(status: string) {
  switch (status) {
    case 'PENDING': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
    case 'DISPENSING': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
    case 'COMPLETED': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
    case 'CANCELLED': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
    default: return 'bg-slate-100 text-slate-600';
  }
}

function formatDate(d: string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// ── Tab type ──
type TabKey = 'inventory' | 'dispensing' | 'analytics' | 'alerts';

export default function Pharmacy() {
  const { showToast } = useToast();
  const userRole = useAuthStore((s) => s.user?.role);
  const canManage = userRole === 'ADMIN' || userRole === 'PHARMACIST';

  // Active tab
  const [activeTab, setActiveTab] = useState<TabKey>('inventory');

  // Stats
  const [stats, setStats] = useState<PharmacyStats | null>(null);

  // Drug inventory
  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [drugPagination, setDrugPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [drugSearch, setDrugSearch] = useState('');
  const [drugCategoryFilter, setDrugCategoryFilter] = useState('');
  const [drugStatusFilter, setDrugStatusFilter] = useState('');
  const [loadingDrugs, setLoadingDrugs] = useState(true);

  // Drug form modal
  const [drugFormOpen, setDrugFormOpen] = useState(false);
  const [editingDrug, setEditingDrug] = useState<Drug | null>(null);
  const [drugFormData, setDrugFormData] = useState({
    name: '', category: 'ANTIBIOTIC', description: '', stockQuantity: 0,
    price: 0, expiryDate: '', manufacturer: '',
  });
  const [savingDrug, setSavingDrug] = useState(false);

  // Restock modal
  const [restockOpen, setRestockOpen] = useState(false);
  const [restockDrugTarget, setRestockDrugTarget] = useState<Drug | null>(null);
  const [restockQty, setRestockQty] = useState(0);

  // Dispensing
  const [prescriptions, setPrescriptions] = useState<PharmacyPrescription[]>([]);
  const [rxPagination, setRxPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [rxStatusFilter, setRxStatusFilter] = useState('');
  const [loadingRx, setLoadingRx] = useState(true);
  const [dispensingId, setDispensingId] = useState<string | null>(null);

  // Analytics
  const [analytics, setAnalytics] = useState<PharmacyAnalytics | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // Alerts
  const [lowStockList, setLowStockList] = useState<Drug[]>([]);
  const [expiredList, setExpiredList] = useState<Drug[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);

  // ── Fetch functions ──

  const fetchStats = useCallback(async () => {
    try {
      const data = await getPharmacyStats();
      setStats(data);
    } catch { /* silent */ }
  }, []);

  const fetchDrugs = useCallback(async (page = 1) => {
    setLoadingDrugs(true);
    try {
      const result = await getDrugs({
        page, limit: 10,
        search: drugSearch || undefined,
        category: drugCategoryFilter || undefined,
        status: drugStatusFilter || undefined,
      });
      setDrugs(result.data);
      setDrugPagination({ page: result.pagination.page, totalPages: result.pagination.totalPages, total: result.pagination.total });
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to fetch drugs'), 'error');
    } finally {
      setLoadingDrugs(false);
    }
  }, [drugSearch, drugCategoryFilter, drugStatusFilter, showToast]);

  const fetchPrescriptions = useCallback(async (page = 1) => {
    setLoadingRx(true);
    try {
      const result = await getPharmacyPrescriptions({
        page, limit: 10,
        status: rxStatusFilter || undefined,
      });
      setPrescriptions(result.data);
      setRxPagination({ page: result.pagination.page, totalPages: result.pagination.totalPages, total: result.pagination.total });
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to fetch prescriptions'), 'error');
    } finally {
      setLoadingRx(false);
    }
  }, [rxStatusFilter, showToast]);

  const fetchAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const data = await getPharmacyAnalytics();
      setAnalytics(data);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to fetch analytics'), 'error');
    } finally {
      setLoadingAnalytics(false);
    }
  }, [showToast]);

  const fetchAlerts = useCallback(async () => {
    setLoadingAlerts(true);
    try {
      const [low, expired] = await Promise.all([getLowStockDrugs(), getExpiredDrugs()]);
      setLowStockList(low);
      setExpiredList(expired);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to fetch alerts'), 'error');
    } finally {
      setLoadingAlerts(false);
    }
  }, [showToast]);

  // Load stats on mount
  useEffect(() => { fetchStats(); }, [fetchStats]);

  // Load data based on active tab
  useEffect(() => {
    if (activeTab === 'inventory') fetchDrugs();
    else if (activeTab === 'dispensing') fetchPrescriptions();
    else if (activeTab === 'analytics') fetchAnalytics();
    else if (activeTab === 'alerts') fetchAlerts();
  }, [activeTab, fetchDrugs, fetchPrescriptions, fetchAnalytics, fetchAlerts]);

  // ── Drug form handlers ──

  function openAddDrug() {
    setEditingDrug(null);
    setDrugFormData({ name: '', category: 'ANTIBIOTIC', description: '', stockQuantity: 0, price: 0, expiryDate: '', manufacturer: '' });
    setDrugFormOpen(true);
  }

  function openEditDrug(drug: Drug) {
    setEditingDrug(drug);
    setDrugFormData({
      name: drug.name,
      category: drug.category,
      description: drug.description || '',
      stockQuantity: drug.stockQuantity,
      price: drug.price,
      expiryDate: drug.expiryDate ? drug.expiryDate.split('T')[0] : '',
      manufacturer: drug.manufacturer || '',
    });
    setDrugFormOpen(true);
  }

  async function handleSaveDrug() {
    setSavingDrug(true);
    try {
      const payload = {
        name: drugFormData.name,
        category: drugFormData.category,
        description: drugFormData.description || undefined,
        stockQuantity: drugFormData.stockQuantity,
        price: drugFormData.price,
        expiryDate: drugFormData.expiryDate || undefined,
        manufacturer: drugFormData.manufacturer || undefined,
      };
      if (editingDrug) {
        await updateDrug(editingDrug.id, payload);
        showToast('Drug updated successfully', 'success');
      } else {
        await createDrug(payload);
        showToast('Drug added successfully', 'success');
      }
      setDrugFormOpen(false);
      fetchDrugs(drugPagination.page);
      fetchStats();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save drug'), 'error');
    } finally {
      setSavingDrug(false);
    }
  }

  async function handleDeleteDrug(id: string) {
    if (!confirm('Are you sure you want to delete this drug?')) return;
    try {
      await deleteDrugApi(id);
      showToast('Drug deleted successfully', 'success');
      fetchDrugs(drugPagination.page);
      fetchStats();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete drug'), 'error');
    }
  }

  function openRestock(drug: Drug) {
    setRestockDrugTarget(drug);
    setRestockQty(0);
    setRestockOpen(true);
  }

  async function handleRestock() {
    if (!restockDrugTarget || restockQty < 1) return;
    try {
      await restockDrug(restockDrugTarget.id, restockQty);
      showToast(`Restocked ${restockDrugTarget.name} with ${restockQty} units`, 'success');
      setRestockOpen(false);
      fetchDrugs(drugPagination.page);
      fetchStats();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to restock'), 'error');
    }
  }

  // ── Dispensing handlers ──

  async function handleDispenseItem(rxId: string, itemId: string) {
    setDispensingId(itemId);
    try {
      await dispenseItem(rxId, itemId);
      showToast('Item dispensed successfully', 'success');
      fetchPrescriptions(rxPagination.page);
      fetchStats();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to dispense'), 'error');
    } finally {
      setDispensingId(null);
    }
  }

  async function handleDispenseAll(rxId: string) {
    setDispensingId(rxId);
    try {
      await dispenseAll(rxId);
      showToast('All items dispensed successfully', 'success');
      fetchPrescriptions(rxPagination.page);
      fetchStats();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to dispense all'), 'error');
    } finally {
      setDispensingId(null);
    }
  }

  // ── Alert count for badge ──
  const alertCount = useMemo(() => (stats?.lowStockDrugs || 0) + (stats?.expiredDrugs || 0), [stats]);

  // ── Render ──
  return (
    <PageContainer className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Pharmacy Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage drug inventory, dispense prescriptions, and monitor stock levels</p>
        </div>
        {canManage && activeTab === 'inventory' && (
          <button onClick={openAddDrug} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Add Drug
          </button>
        )}
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 xl:grid-cols-6">
          <StatCard label="Total Drugs" value={stats.totalDrugs} icon="💊" color="blue" />
          <StatCard label="Available Stock" value={stats.availableStock} icon="📦" color="emerald" />
          <StatCard label="Low Stock" value={stats.lowStockDrugs} icon="⚠️" color="amber" />
          <StatCard label="Expired Drugs" value={stats.expiredDrugs} icon="🚫" color="red" />
          <StatCard label="Pending Rx" value={stats.pendingPrescriptions} icon="⏳" color="purple" />
          <StatCard label="Completed Rx" value={stats.completedPrescriptions} icon="✅" color="teal" />
        </div>
      )}

      {/* Tab Navigation */}
      <div className="border-b border-slate-200 dark:border-slate-700">
        <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Pharmacy tabs">
          {([
            { key: 'inventory' as TabKey, label: 'Drug Inventory', icon: '💊' },
            { key: 'dispensing' as TabKey, label: 'Dispensing', icon: '🧪' },
            { key: 'analytics' as TabKey, label: 'Analytics', icon: '📊' },
            { key: 'alerts' as TabKey, label: 'Alerts', icon: '🔔', badge: alertCount },
          ]).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-1 pb-3 pt-2 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
              {tab.badge ? (
                <span className="ml-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                  {tab.badge}
                </span>
              ) : null}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'inventory' && (
        <InventoryTab
          drugs={drugs}
          loading={loadingDrugs}
          pagination={drugPagination}
          search={drugSearch}
          categoryFilter={drugCategoryFilter}
          statusFilter={drugStatusFilter}
          canManage={canManage}
          onSearchChange={setDrugSearch}
          onCategoryChange={setDrugCategoryFilter}
          onStatusChange={setDrugStatusFilter}
          onPageChange={(p) => fetchDrugs(p)}
          onEdit={openEditDrug}
          onDelete={handleDeleteDrug}
          onRestock={openRestock}
        />
      )}

      {activeTab === 'dispensing' && (
        <DispensingTab
          prescriptions={prescriptions}
          loading={loadingRx}
          pagination={rxPagination}
          statusFilter={rxStatusFilter}
          dispensingId={dispensingId}
          canManage={canManage}
          onStatusChange={setRxStatusFilter}
          onPageChange={(p) => fetchPrescriptions(p)}
          onDispenseItem={handleDispenseItem}
          onDispenseAll={handleDispenseAll}
        />
      )}

      {activeTab === 'analytics' && (
        <AnalyticsTab analytics={analytics} loading={loadingAnalytics} />
      )}

      {activeTab === 'alerts' && (
        <AlertsTab lowStock={lowStockList} expired={expiredList} loading={loadingAlerts} onRestock={openRestock} />
      )}

      {/* Drug Form Modal */}
      {drugFormOpen && (
        <Modal title={editingDrug ? 'Edit Drug' : 'Add New Drug'} onClose={() => setDrugFormOpen(false)}>
          <div className="space-y-4">
            <Input label="Drug Name" value={drugFormData.name} onChange={(v) => setDrugFormData({ ...drugFormData, name: v })} required />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SelectInput label="Category" value={drugFormData.category} options={DRUG_CATEGORIES.map((c) => ({ value: c, label: c.replace(/_/g, ' ') }))} onChange={(v) => setDrugFormData({ ...drugFormData, category: v })} />
              <Input label="Manufacturer" value={drugFormData.manufacturer} onChange={(v) => setDrugFormData({ ...drugFormData, manufacturer: v })} />
            </div>
            <Input label="Description" value={drugFormData.description} onChange={(v) => setDrugFormData({ ...drugFormData, description: v })} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input label="Stock Quantity" type="number" value={String(drugFormData.stockQuantity)} onChange={(v) => setDrugFormData({ ...drugFormData, stockQuantity: parseInt(v) || 0 })} />
              <Input label="Price" type="number" value={String(drugFormData.price)} onChange={(v) => setDrugFormData({ ...drugFormData, price: parseFloat(v) || 0 })} />
              <Input label="Expiry Date" type="date" value={drugFormData.expiryDate} onChange={(v) => setDrugFormData({ ...drugFormData, expiryDate: v })} />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setDrugFormOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800">Cancel</button>
              <button onClick={handleSaveDrug} disabled={savingDrug || !drugFormData.name} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors">
                {savingDrug ? 'Saving...' : editingDrug ? 'Update Drug' : 'Add Drug'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Restock Modal */}
      {restockOpen && restockDrugTarget && (
        <Modal title={`Restock: ${restockDrugTarget.name}`} onClose={() => setRestockOpen(false)}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">Current stock: <span className="font-semibold">{restockDrugTarget.stockQuantity}</span></p>
            <Input label="Quantity to Add" type="number" value={String(restockQty)} onChange={(v) => setRestockQty(parseInt(v) || 0)} />
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setRestockOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800">Cancel</button>
              <button onClick={handleRestock} disabled={restockQty < 1} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors">
                Restock
              </button>
            </div>
          </div>
        </Modal>
      )}
    </PageContainer>
  );
}

// ────────────────────────────────────────────────────────────
// Sub-components
// ────────────────────────────────────────────────────────────

function StatCard({ label, value, icon, color }: { label: string; value: number; icon: string; color: string }) {
  const bgMap: Record<string, string> = {
    blue: 'bg-blue-50 dark:bg-blue-900/20',
    emerald: 'bg-emerald-50 dark:bg-emerald-900/20',
    amber: 'bg-amber-50 dark:bg-amber-900/20',
    red: 'bg-red-50 dark:bg-red-900/20',
    purple: 'bg-purple-50 dark:bg-purple-900/20',
    teal: 'bg-teal-50 dark:bg-teal-900/20',
  };
  const textMap: Record<string, string> = {
    blue: 'text-blue-600 dark:text-blue-400',
    emerald: 'text-emerald-600 dark:text-emerald-400',
    amber: 'text-amber-600 dark:text-amber-400',
    red: 'text-red-600 dark:text-red-400',
    purple: 'text-purple-600 dark:text-purple-400',
    teal: 'text-teal-600 dark:text-teal-400',
  };

  return (
    <div className={`rounded-xl border border-slate-200 p-4 dark:border-slate-700 ${bgMap[color] || bgMap.blue}`}>
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className={`text-xl font-bold ${textMap[color] || textMap.blue}`}>{value.toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
}

// ── Inventory Tab ──
function InventoryTab({
  drugs, loading, pagination, search, categoryFilter, statusFilter, canManage,
  onSearchChange, onCategoryChange, onStatusChange, onPageChange, onEdit, onDelete, onRestock,
}: {
  drugs: Drug[];
  loading: boolean;
  pagination: { page: number; totalPages: number; total: number };
  search: string;
  categoryFilter: string;
  statusFilter: string;
  canManage: boolean;
  onSearchChange: (v: string) => void;
  onCategoryChange: (v: string) => void;
  onStatusChange: (v: string) => void;
  onPageChange: (p: number) => void;
  onEdit: (d: Drug) => void;
  onDelete: (id: string) => void;
  onRestock: (d: Drug) => void;
}) {
  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search drugs..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-700 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
          />
        </div>
        <select value={categoryFilter} onChange={(e) => onCategoryChange(e.target.value)} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
          <option value="">All Categories</option>
          {DRUG_CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => onStatusChange(e.target.value)} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
          <option value="">All Statuses</option>
          <option value="IN_STOCK">In Stock</option>
          <option value="LOW_STOCK">Low Stock</option>
          <option value="OUT_OF_STOCK">Out of Stock</option>
          <option value="EXPIRED">Expired</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Drug Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-center">Stock</th>
              <th className="px-4 py-3">Expiry Date</th>
              <th className="px-4 py-3 text-right">Price</th>
              <th className="px-4 py-3 text-center">Status</th>
              {canManage && <th className="px-4 py-3 text-center">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {loading ? (
              <tr><td colSpan={7} className="py-12 text-center text-slate-400">Loading drugs...</td></tr>
            ) : drugs.length === 0 ? (
              <tr><td colSpan={7} className="py-12 text-center text-slate-400">No drugs found</td></tr>
            ) : drugs.map((drug) => (
              <tr key={drug.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{drug.name}</td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{drug.category.replace(/_/g, ' ')}</td>
                <td className="px-4 py-3 text-center font-semibold">{drug.stockQuantity}</td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{formatDate(drug.expiryDate)}</td>
                <td className="px-4 py-3 text-right">${drug.price.toFixed(2)}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusColor(drug.status)}`}>
                    {drug.status.replace(/_/g, ' ')}
                  </span>
                </td>
                {canManage && (
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => onEdit(drug)} title="Edit" className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/20">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                      </button>
                      <button onClick={() => onRestock(drug)} title="Restock" className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-900/20">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                      </button>
                      <button onClick={() => onDelete(drug.id)} title="Delete" className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={onPageChange} />
      )}
    </div>
  );
}

// ── Dispensing Tab ──
function DispensingTab({
  prescriptions, loading, pagination, statusFilter, dispensingId, canManage,
  onStatusChange, onPageChange, onDispenseItem, onDispenseAll,
}: {
  prescriptions: PharmacyPrescription[];
  loading: boolean;
  pagination: { page: number; totalPages: number; total: number };
  statusFilter: string;
  dispensingId: string | null;
  canManage: boolean;
  onStatusChange: (v: string) => void;
  onPageChange: (p: number) => void;
  onDispenseItem: (rxId: string, itemId: string) => void;
  onDispenseAll: (rxId: string) => void;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      {/* Filter */}
      <div className="flex items-center gap-3">
        <select value={statusFilter} onChange={(e) => onStatusChange(e.target.value)} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="DISPENSING">Dispensing</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>

      {/* Prescriptions List */}
      {loading ? (
        <div className="py-12 text-center text-slate-400">Loading prescriptions...</div>
      ) : prescriptions.length === 0 ? (
        <div className="py-12 text-center text-slate-400">No pharmacy prescriptions found</div>
      ) : (
        <div className="space-y-3">
          {prescriptions.map((rx) => (
            <div key={rx.id} className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 overflow-hidden">
              {/* Header */}
              <div
                className="flex cursor-pointer items-center justify-between px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                onClick={() => setExpandedId(expandedId === rx.id ? null : rx.id)}
              >
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Prescription #{rx.id.slice(0, 8)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Patient: {rx.patientId.slice(0, 8)} • Doctor: {rx.doctorId.slice(0, 8)} • {formatDate(rx.prescriptionDate)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${prescriptionStatusColor(rx.status)}`}>
                    {rx.status}
                  </span>
                  {canManage && rx.status !== 'COMPLETED' && rx.items.some((i) => !i.dispensed) && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onDispenseAll(rx.id); }}
                      disabled={dispensingId === rx.id}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                    >
                      {dispensingId === rx.id ? 'Dispensing...' : 'Dispense All'}
                    </button>
                  )}
                  <svg className={`h-5 w-5 text-slate-400 transition-transform ${expandedId === rx.id ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              {/* Items Detail */}
              {expandedId === rx.id && (
                <div className="border-t border-slate-200 dark:border-slate-700">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                      <tr>
                        <th className="px-5 py-2">Drug</th>
                        <th className="px-5 py-2">Dosage</th>
                        <th className="px-5 py-2 text-center">Qty Required</th>
                        <th className="px-5 py-2 text-center">Available Stock</th>
                        <th className="px-5 py-2 text-center">Status</th>
                        {canManage && <th className="px-5 py-2 text-center">Action</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                      {rx.items.map((item) => (
                        <tr key={item.id} className={item.dispensed ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : ''}>
                          <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">{item.drug.name}</td>
                          <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{item.dosage}</td>
                          <td className="px-5 py-3 text-center font-semibold">{item.quantity}</td>
                          <td className="px-5 py-3 text-center">
                            <span className={item.drug.stockQuantity < item.quantity ? 'text-red-600 font-semibold' : 'text-slate-600 dark:text-slate-300'}>
                              {item.drug.stockQuantity}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-center">
                            {item.dispensed ? (
                              <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">Dispensed</span>
                            ) : (
                              <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">Pending</span>
                            )}
                          </td>
                          {canManage && (
                            <td className="px-5 py-3 text-center">
                              {!item.dispensed && (
                                <button
                                  onClick={() => onDispenseItem(rx.id, item.id)}
                                  disabled={dispensingId === item.id || item.drug.stockQuantity < item.quantity}
                                  title={item.drug.stockQuantity < item.quantity ? 'Insufficient stock' : 'Dispense'}
                                  className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
                                >
                                  {dispensingId === item.id ? '...' : 'Dispense'}
                                </button>
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={onPageChange} />
      )}
    </div>
  );
}

// ── Analytics Tab ──
function AnalyticsTab({ analytics, loading }: { analytics: PharmacyAnalytics | null; loading: boolean }) {
  if (loading) return <div className="py-12 text-center text-slate-400">Loading analytics...</div>;
  if (!analytics) return <div className="py-12 text-center text-slate-400">No analytics data available</div>;

  const barColors = [
    'rgba(59, 130, 246, 0.8)', 'rgba(16, 185, 129, 0.8)', 'rgba(245, 158, 11, 0.8)',
    'rgba(239, 68, 68, 0.8)', 'rgba(139, 92, 246, 0.8)', 'rgba(236, 72, 153, 0.8)',
    'rgba(20, 184, 166, 0.8)', 'rgba(249, 115, 22, 0.8)', 'rgba(99, 102, 241, 0.8)',
    'rgba(34, 197, 94, 0.8)',
  ];

  const doughnutColors = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
    '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#22C55E',
    '#06B6D4', '#D946EF', '#84CC16',
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Most Used Drugs */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
        <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Most Used Drugs (Last 30 Days)</h3>
        {analytics.mostUsedDrugs.length > 0 ? (
          <Bar
            data={{
              labels: analytics.mostUsedDrugs.map((d) => d.name),
              datasets: [{
                label: 'Quantity Dispensed',
                data: analytics.mostUsedDrugs.map((d) => d.totalQuantity),
                backgroundColor: barColors,
                borderRadius: 6,
              }],
            }}
            options={{
              responsive: true,
              plugins: { legend: { display: false } },
              scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
            }}
          />
        ) : (
          <p className="py-8 text-center text-sm text-slate-400">No dispensing data yet</p>
        )}
      </div>

      {/* Daily Prescription Volume */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
        <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Daily Prescription Volume</h3>
        <Line
          data={{
            labels: analytics.dailyVolume.map((d) => d.date.slice(5)), // MM-DD
            datasets: [{
              label: 'Prescriptions',
              data: analytics.dailyVolume.map((d) => d.count),
              borderColor: '#3B82F6',
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              fill: true,
              tension: 0.4,
              pointRadius: 2,
            }],
          }}
          options={{
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
          }}
        />
      </div>

      {/* Category Distribution */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
        <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Stock by Category</h3>
        {analytics.categoryDistribution.length > 0 ? (
          <div className="mx-auto max-w-xs">
            <Doughnut
              data={{
                labels: analytics.categoryDistribution.map((c) => c.category.replace(/_/g, ' ')),
                datasets: [{
                  data: analytics.categoryDistribution.map((c) => c.stock),
                  backgroundColor: doughnutColors.slice(0, analytics.categoryDistribution.length),
                  borderWidth: 2,
                  borderColor: '#fff',
                }],
              }}
              options={{
                responsive: true,
                plugins: { legend: { position: 'bottom', labels: { font: { size: 11 } } } },
              }}
            />
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-slate-400">No category data yet</p>
        )}
      </div>

      {/* Monthly Dispensing */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
        <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Monthly Dispensing Statistics</h3>
        {analytics.monthlyDispensing.length > 0 ? (
          <Bar
            data={{
              labels: analytics.monthlyDispensing.map((m) => m.month),
              datasets: [{
                label: 'Units Dispensed',
                data: analytics.monthlyDispensing.map((m) => m.quantity),
                backgroundColor: 'rgba(16, 185, 129, 0.8)',
                borderRadius: 6,
              }],
            }}
            options={{
              responsive: true,
              plugins: { legend: { display: false } },
              scales: { y: { beginAtZero: true } },
            }}
          />
        ) : (
          <p className="py-8 text-center text-sm text-slate-400">No monthly data yet</p>
        )}
      </div>
    </div>
  );
}

// ── Alerts Tab ──
function AlertsTab({ lowStock, expired, loading, onRestock }: {
  lowStock: Drug[];
  expired: Drug[];
  loading: boolean;
  onRestock: (d: Drug) => void;
}) {
  if (loading) return <div className="py-12 text-center text-slate-400">Loading alerts...</div>;

  return (
    <div className="space-y-6">
      {/* Low Stock Alerts */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20">
        <div className="flex items-center gap-3 border-b border-amber-200 px-5 py-3 dark:border-amber-800">
          <span className="text-xl">⚠️</span>
          <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-300">Low Stock Drugs ({lowStock.length})</h3>
        </div>
        {lowStock.length === 0 ? (
          <p className="px-5 py-6 text-center text-sm text-amber-600 dark:text-amber-400">All drugs are sufficiently stocked</p>
        ) : (
          <div className="divide-y divide-amber-200 dark:divide-amber-800">
            {lowStock.map((drug) => (
              <div key={drug.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{drug.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{drug.category.replace(/_/g, ' ')} • Stock: <span className="font-semibold text-amber-600">{drug.stockQuantity}</span></p>
                </div>
                <button onClick={() => onRestock(drug)} className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 transition-colors">
                  Restock
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Expired Drugs Alerts */}
      <div className="rounded-xl border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
        <div className="flex items-center gap-3 border-b border-red-200 px-5 py-3 dark:border-red-800">
          <span className="text-xl">🚫</span>
          <h3 className="text-sm font-semibold text-red-800 dark:text-red-300">Expired Drugs ({expired.length})</h3>
        </div>
        {expired.length === 0 ? (
          <p className="px-5 py-6 text-center text-sm text-red-600 dark:text-red-400">No expired drugs found</p>
        ) : (
          <div className="divide-y divide-red-200 dark:divide-red-800">
            {expired.map((drug) => (
              <div key={drug.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{drug.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{drug.category.replace(/_/g, ' ')} • Expired: <span className="font-semibold text-red-600">{formatDate(drug.expiryDate)}</span></p>
                </div>
                <span className="inline-flex rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700 dark:bg-red-900/30 dark:text-red-400">Expired</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Utility UI Components (scoped to Pharmacy module)
// ────────────────────────────────────────────────────────────

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-800">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text', required }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
      />
    </div>
  );
}

function SelectInput({ label, value, options, onChange }: {
  label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
      >
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}
