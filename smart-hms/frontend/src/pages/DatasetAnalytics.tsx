import { useCallback, useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell, LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import api from '../services/api';
import PageContainer from '../components/ui/PageContainer';
import SectionTitle from '../components/ui/SectionTitle';
import KPICard from '../components/ui/KPICard';
import { DashboardStatsSkeleton, TableSkeleton } from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import { useToast } from '../hooks/useToast';
import { getApiErrorMessage } from '../lib/appError';
import { Activity, Users, DollarSign, Clock, FileText, TrendingUp, Heart, Pill, Droplets, Stethoscope } from 'lucide-react';

const COLORS = ['#3b82f6', '#22c55e', '#ef4444', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];
const STATUS_COLORS: Record<string, string> = {
  Completed: '#22c55e',
  Cancelled: '#94a3b8',
  'No-Show': '#ef4444',
  Scheduled: '#3b82f6',
};

interface Summary {
  totalRecords: number;
  completedVisits: number;
  cancelledVisits: number;
  noShowVisits: number;
  scheduledVisits: number;
  completionRate: number;
  cancellationRate: number;
  noShowRate: number;
  totalBilling: number;
  avgBilling: number;
  avgLengthOfStay: number;
  avgAge: number;
  uniqueDoctors: number;
  uniqueHospitals: number;
}

export default function DatasetAnalytics() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [visitStatus, setVisitStatus] = useState<Array<{ status: string; count: number }>>([]);
  const [conditions, setConditions] = useState<Array<{ condition: string; count: number }>>([]);
  const [admissionTypes, setAdmissionTypes] = useState<Array<{ type: string; count: number }>>([]);
  const [genderDist, setGenderDist] = useState<Array<{ gender: string; count: number }>>([]);
  const [bloodTypes, setBloodTypes] = useState<Array<{ bloodType: string; count: number }>>([]);
  const [ageGroups, setAgeGroups] = useState<Array<{ ageGroup: string; count: number }>>([]);
  const [billingByCondition, setBillingByCondition] = useState<Array<{ condition: string; totalBilling: number; avgBilling: number; count: number }>>([]);
  const [medications, setMedications] = useState<Array<{ medication: string; count: number }>>([]);
  const [testResults, setTestResults] = useState<Array<{ result: string; count: number }>>([]);
  const [admissionsTrend, setAdmissionsTrend] = useState<Array<{ month: string; total: number; completed: number; cancelled: number; noShow: number }>>([]);
  const [stayByCondition, setStayByCondition] = useState<Array<{ condition: string; avgStay: number; count: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    async function load() {
      try {
        const [
          summaryRes, visitStatusRes, conditionsRes, admissionTypesRes,
          genderRes, bloodTypesRes, ageGroupsRes, billingRes,
          medicationsRes, testResultsRes, trendRes, stayRes,
        ] = await Promise.all([
          api.get('/dataset-analytics/summary'),
          api.get('/dataset-analytics/visit-status'),
          api.get('/dataset-analytics/conditions'),
          api.get('/dataset-analytics/admission-types'),
          api.get('/dataset-analytics/gender'),
          api.get('/dataset-analytics/blood-types'),
          api.get('/dataset-analytics/age-groups'),
          api.get('/dataset-analytics/billing-by-condition'),
          api.get('/dataset-analytics/medications'),
          api.get('/dataset-analytics/test-results'),
          api.get('/dataset-analytics/admissions-trend'),
          api.get('/dataset-analytics/stay-by-condition'),
        ]);
        setSummary(summaryRes.data.data);
        setVisitStatus(visitStatusRes.data.data);
        setConditions(conditionsRes.data.data);
        setAdmissionTypes(admissionTypesRes.data.data);
        setGenderDist(genderRes.data.data);
        setBloodTypes(bloodTypesRes.data.data);
        setAgeGroups(ageGroupsRes.data.data);
        setBillingByCondition(billingRes.data.data);
        setMedications(medicationsRes.data.data);
        setTestResults(testResultsRes.data.data);
        setAdmissionsTrend(trendRes.data.data);
        setStayByCondition(stayRes.data.data);
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to load dataset analytics');
        setError(message);
        showToast(message, 'error');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [showToast]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) {
    return (
      <PageContainer className="space-y-4">
        <div className="h-8 w-60 animate-shimmer rounded-md" />
        <DashboardStatsSkeleton />
        <TableSkeleton rows={5} />
      </PageContainer>
    );
  }

  if (error || !summary) {
    return (
      <PageContainer>
        <EmptyState
          title="Unable to load dataset analytics"
          description={error || 'No data available'}
          action={<Button onClick={fetchData} variant="secondary">Retry</Button>}
        />
      </PageContainer>
    );
  }

  const renderCustomPieLabel = ({ name, percent }: { name: string; percent: number }) =>
    `${name} ${(percent * 100).toFixed(0)}%`;

  return (
    <PageContainer className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Dataset Analytics</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Comprehensive insights from healthcare dataset ({summary.totalRecords.toLocaleString()} records)
        </p>
      </div>

      {/* KPI Cards - Row 1 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Total Records"
          value={summary.totalRecords}
          icon={<FileText className="h-5 w-5" />}
          color="blue"
        />
        <KPICard
          title="Completion Rate"
          value={`${summary.completionRate}%`}
          icon={<TrendingUp className="h-5 w-5" />}
          color="green"
          change={`${summary.completedVisits.toLocaleString()} completed visits`}
        />
        <KPICard
          title="No-Show Rate"
          value={`${summary.noShowRate}%`}
          icon={<Activity className="h-5 w-5" />}
          color="orange"
          change={`${summary.noShowVisits.toLocaleString()} no-show visits`}
        />
        <KPICard
          title="Cancellation Rate"
          value={`${summary.cancellationRate}%`}
          icon={<Users className="h-5 w-5" />}
          color="red"
          change={`${summary.cancelledVisits.toLocaleString()} cancelled visits`}
        />
      </div>

      {/* KPI Cards - Row 2 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Avg Billing"
          value={`$${summary.avgBilling.toLocaleString()}`}
          icon={<DollarSign className="h-5 w-5" />}
          color="green"
          change={`Total: $${(summary.totalBilling / 1_000_000).toFixed(1)}M`}
        />
        <KPICard
          title="Avg Stay (Days)"
          value={summary.avgLengthOfStay}
          icon={<Clock className="h-5 w-5" />}
          color="purple"
        />
        <KPICard
          title="Avg Age"
          value={summary.avgAge}
          icon={<Heart className="h-5 w-5" />}
          color="blue"
        />
        <KPICard
          title="Unique Doctors"
          value={summary.uniqueDoctors}
          icon={<Stethoscope className="h-5 w-5" />}
          color="purple"
        />
      </div>

      {/* Visit Status & Gender */}
      <SectionTitle title="Demographics & Visit Overview" subtitle="Patient demographics and visit status distribution" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Visit Status Pie */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-slate-900/50">
          <h3 className="mb-4 text-lg font-medium text-slate-900 dark:text-white">Visit Status Distribution</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={visitStatus}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={renderCustomPieLabel}
                  labelLine={false}
                >
                  {visitStatus.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => value.toLocaleString()} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gender Distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-slate-900/50">
          <h3 className="mb-4 text-lg font-medium text-slate-900 dark:text-white">Gender Distribution</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={genderDist}
                  dataKey="count"
                  nameKey="gender"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={renderCustomPieLabel}
                  labelLine={false}
                >
                  {genderDist.map((entry, i) => (
                    <Cell key={entry.gender} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => value.toLocaleString()} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Medical Conditions & Age Groups */}
      <SectionTitle title="Medical Analysis" subtitle="Conditions, age groups, and test results" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Medical Conditions Bar Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-slate-900/50">
          <h3 className="mb-4 text-lg font-medium text-slate-900 dark:text-white">Medical Conditions</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={conditions} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="condition" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} angle={-20} textAnchor="end" height={60} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #dbeafe', fontSize: '12px' }} />
                <Bar dataKey="count" name="Patients" radius={[6, 6, 0, 0]}>
                  {conditions.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Age Group Distribution */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-slate-900/50">
          <h3 className="mb-4 text-lg font-medium text-slate-900 dark:text-white">Age Distribution</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageGroups} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="ageGroup" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #dbeafe', fontSize: '12px' }} />
                <Bar dataKey="count" name="Patients" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Blood Type & Test Results */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Blood Type */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-slate-900/50">
          <h3 className="mb-4 text-lg font-medium text-slate-900 dark:text-white">Blood Type Distribution</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bloodTypes} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="bloodType" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #dbeafe', fontSize: '12px' }} />
                <Bar dataKey="count" name="Patients" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Test Results Pie */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-slate-900/50">
          <h3 className="mb-4 text-lg font-medium text-slate-900 dark:text-white">Test Results</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={testResults}
                  dataKey="count"
                  nameKey="result"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={renderCustomPieLabel}
                  labelLine={false}
                >
                  {testResults.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => value.toLocaleString()} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Financial & Clinical Metrics */}
      <SectionTitle title="Financial & Clinical Insights" subtitle="Billing analysis and length of stay by condition" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Billing by Condition */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-slate-900/50">
          <h3 className="mb-4 text-lg font-medium text-slate-900 dark:text-white">Avg Billing by Condition</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={billingByCondition} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="condition" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} angle={-20} textAnchor="end" height={60} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #dbeafe', fontSize: '12px' }} formatter={(value: number) => `$${value.toLocaleString()}`} />
                <Bar dataKey="avgBilling" name="Avg Billing" fill="#22c55e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Length of Stay by Condition (Radar) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-slate-900/50">
          <h3 className="mb-4 text-lg font-medium text-slate-900 dark:text-white">Avg Stay by Condition (Days)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={stayByCondition}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="condition" tick={{ fontSize: 10, fill: '#64748b' }} />
                <PolarRadiusAxis tick={{ fontSize: 9, fill: '#94a3b8' }} />
                <Radar name="Avg Stay" dataKey="avgStay" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.4} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #dbeafe', fontSize: '12px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Medications & Admission Type */}
      <SectionTitle title="Treatment & Admissions" subtitle="Medications prescribed and admission patterns" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Medications */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-slate-900/50">
          <h3 className="mb-4 text-lg font-medium text-slate-900 dark:text-white">Medications Prescribed</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={medications} layout="vertical" margin={{ top: 5, right: 20, left: 80, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="medication" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={75} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #dbeafe', fontSize: '12px' }} />
                <Bar dataKey="count" name="Prescriptions" radius={[0, 6, 6, 0]}>
                  {medications.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Admission Type */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-slate-900/50">
          <h3 className="mb-4 text-lg font-medium text-slate-900 dark:text-white">Admission Type</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={admissionTypes}
                  dataKey="count"
                  nameKey="type"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={renderCustomPieLabel}
                  labelLine={false}
                >
                  {admissionTypes.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => value.toLocaleString()} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Admissions Trend Over Time */}
      <SectionTitle title="Admissions Trend" subtitle="Monthly visit trends over time" />
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-slate-900/50">
        <h3 className="mb-4 text-lg font-medium text-slate-900 dark:text-white">Monthly Admissions</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={admissionsTrend} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} angle={-45} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #dbeafe', fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: 8 }} />
              <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} name="Total" dot={false} />
              <Line type="monotone" dataKey="completed" stroke="#22c55e" strokeWidth={2} name="Completed" dot={false} />
              <Line type="monotone" dataKey="cancelled" stroke="#94a3b8" strokeWidth={1.5} name="Cancelled" dot={false} strokeDasharray="4 3" />
              <Line type="monotone" dataKey="noShow" stroke="#ef4444" strokeWidth={1.5} name="No-Show" dot={false} strokeDasharray="4 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </PageContainer>
  );
}
