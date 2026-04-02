/* ProvoHeal-style Dashboard — @provoheal-redesign
   All original logic, state, and data flow preserved.
   Only the render/layout layer has been redesigned.
   Dataset integration: KPIs, chart, disease cards, and table now driven by healthcare CSV. */
import { useCallback, useEffect, useMemo, useState } from 'react';
import AIBadge from '../components/ai/AIBadge';
import NoShowProbabilityCard from '../components/ai/NoShowProbabilityCard';
import PeakHoursInsight from '../components/ai/PeakHoursInsight';
import ResourceRecommendationPanel from '../components/ai/ResourceRecommendationPanel';
import AppointmentChart from '../components/charts/AppointmentChart';
import PeakChart from '../components/charts/PeakChart';
import EmptyState from '../components/ui/EmptyState';
import KPICard from '../components/ui/KPICard';
import PageContainer from '../components/ui/PageContainer';
import SectionTitle from '../components/ui/SectionTitle';
import { DashboardStatsSkeleton, TableSkeleton, ChartSectionSkeleton } from '../components/ui/Skeleton';
import Button from '../components/ui/Button';
import axios from 'axios';
import api from '../services/api';
import { AlertIcon, CalendarIcon, PatientsIcon, SparkIcon } from '../lib/icons';
import { useToast } from '../hooks/useToast';
import { getApiErrorMessage } from '../lib/appError';
import { Activity } from 'lucide-react';
import { clamp01 } from '../components/ai/confidence';
import RiskDistributionChart from '../components/charts/RiskDistributionChart';
import ModelPerformancePanel, { ModelMetrics } from '../components/ai/ModelPerformancePanel';
import SmartRecommendationsPanel, { RecommendationsData } from '../components/ai/SmartRecommendationsPanel';
import ModelExplainabilityPanel, { ExplainabilityData } from '../components/ai/ModelExplainabilityPanel';
// ProvoHeal-redesign imports
import ProvoHealKPICard from '../components/dashboard/ProvoHealKPICard';
import VisitorsStatisticsChart from '../components/dashboard/VisitorsStatisticsChart';
import DiseaseCard from '../components/dashboard/DiseaseCard';
import RecentAppointmentsTable from '../components/dashboard/RecentAppointmentsTable';
import DashboardFilters, { DashboardFilterValues } from '../components/dashboard/DashboardFilters';
// Dataset integration
import { useDataset } from '../hooks/useDataset';
import type { PatientRecord } from '../services/datasetService';

interface NoshowAnalytics {
  total_predictions: number;
  high_risk_count: number;
  medium_risk_count: number;
  low_risk_count: number;
  average_probability: number;
  risk_distribution: {
    low: number;
    medium: number;
    high: number;
  };
}

interface DashboardStats {
  totalPatients: number;
  totalDoctors: number;
  appointmentsToday: number;
  noshowRiskCount: number;
}

interface PeakItem {
  hour: number;
  expected_load: number;
}

interface StaffingRecommendation {
  peak_hours?: number[];
  recommended_total_doctors?: number;
  recommended_extra_staff?: number;
  message?: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [trends, setTrends] = useState<Array<{ date: string; total: number; completed: number; cancelled: number; noshow: number }>>([]);
  const [peaks, setPeaks] = useState<PeakItem[]>([]);
  const [staffing, setStaffing] = useState<StaffingRecommendation | null>(null);
  const [noshowAnalytics, setNoshowAnalytics] = useState<NoshowAnalytics | null>(null);
  const [modelMetrics, setModelMetrics] = useState<ModelMetrics | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationsData | null>(null);
  const [explainability, setExplainability] = useState<ExplainabilityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [simulationMode, setSimulationMode] = useState(false);
  const [simulationTick, setSimulationTick] = useState(0);
  const [dashboardFilters, setDashboardFilters] = useState<DashboardFilterValues>({ condition: 'All Conditions', status: 'All Status', dateRange: 'All Time' });
  const { showToast } = useToast();

  // Dataset hook — drives KPIs, chart, disease cards, and table
  const datasetFilters = useMemo(() => ({
    condition: dashboardFilters.condition === 'All Conditions' ? 'All' : dashboardFilters.condition,
    status: dashboardFilters.status === 'All Status' ? 'All' : dashboardFilters.status,
    dateRange: dashboardFilters.dateRange,
  }), [dashboardFilters]);
  const dataset = useDataset(datasetFilters);

  // Convert PatientRecord[] → Appointment[] for the table
  const tableAppointments = useMemo(() => {
    return dataset.recentRecords.map((r: PatientRecord, i: number) => ({
      id: `ds-${i}`,
      date: r.dateOfAdmission,
      patient: { name: r.name },
      doctor: {
        user: { email: `dr.${r.medicalCondition.toLowerCase()}@hospital.com` },
        specialty: r.medicalCondition,
      },
      room: `R-${r.roomNumber}`,
      status: r.visitStatus,
    }));
  }, [dataset.recentRecords]);

  const handleFiltersChange = useCallback((f: DashboardFilterValues) => {
    setDashboardFilters(f);
  }, []);

  const fetchDashboard = useCallback(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    async function loadData() {
      try {
        // Backend API calls (authenticated via proxy)
        const [statsRes, trendsRes, peaksRes] = await Promise.all([
          api.get('/analytics/dashboard', { signal: controller.signal }),
          api.get('/analytics/trends', { signal: controller.signal }),
          api.get('/analytics/peaks', { signal: controller.signal }),
        ]);

        // Trigger batch predictions to populate AI service history
        await api.post('/analytics/batch-predict', {}, { signal: controller.signal }).catch(() => { });

        // AI Service calls (separate service, no auth needed, may be unavailable)
        const [noshowRes, metricsRes, recsRes, explainRes] = await Promise.all([
          axios.get('http://127.0.0.1:8000/analytics/noshow-summary', { signal: controller.signal }).catch(() => ({ data: null })),
          axios.get('http://127.0.0.1:8000/analytics/model-metrics', { signal: controller.signal }).catch(() => ({ data: null })),
          axios.get('http://127.0.0.1:8000/analytics/recommendations', { signal: controller.signal }).catch(() => ({ data: null })),
          axios.get('http://127.0.0.1:8000/analytics/model-explainability', { signal: controller.signal }).catch(() => ({ data: null })),
        ]);

        setStats(statsRes.data.data);
        setTrends(trendsRes.data.data || []);
        if (peaksRes.data.data) {
          setPeaks(peaksRes.data.data.peaks || []);
          setStaffing(peaksRes.data.data.staffing_recommendation || null);
        } else {
          setPeaks([]);
          setStaffing(null);
        }

        if (noshowRes.data) {
          setNoshowAnalytics(noshowRes.data);
        }

        if (metricsRes.data) {
          setModelMetrics(metricsRes.data);
        }

        if (recsRes.data) {
          setRecommendations(recsRes.data);
        }

        if (explainRes.data) {
          setExplainability(explainRes.data);
        }
      } catch (err) {
        if (axios.isCancel(err)) return;
        // If 401, the interceptor will handle logout/redirect
        if (axios.isAxiosError(err) && err.response?.status === 401) return;
        const message = getApiErrorMessage(err, 'Failed to load dashboard data');
        setError(message);
        showToast(message, 'error');
      } finally {
        setLoading(false);
      }
    }
    loadData();
    return () => {
      controller.abort();
    };
  }, [showToast]);

  useEffect(() => fetchDashboard(), [fetchDashboard]);

  useEffect(() => {
    if (!simulationMode) return;
    const timer = window.setInterval(() => {
      setSimulationTick((prev) => prev + 1);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [simulationMode]);

  const baseNoShowProbability =
    stats && stats.appointmentsToday > 0 ? clamp01(stats.noshowRiskCount / stats.appointmentsToday) : 0;
  const simulationWave = simulationMode ? Math.sin(simulationTick * 0.9) * 0.07 : 0;
  const simulatedNoShowProbability = clamp01(baseNoShowProbability + simulationWave);
  const simulatedPeaks = simulationMode
    ? peaks.map((peak, idx) => ({
      ...peak,
      expected_load: Math.max(0, Math.round(peak.expected_load * (1 + simulationWave * (idx % 2 === 0 ? 1 : -0.6)))),
    }))
    : peaks;
  const baseRecommendedDoctors = staffing?.recommended_total_doctors ?? 0;
  const baseExtraStaff = staffing?.recommended_extra_staff ?? 0;
  const simulatedRecommendedDoctors = Math.max(0, Math.round(baseRecommendedDoctors + (simulationMode ? simulationWave * 5 : 0)));
  const simulatedExtraStaff = Math.max(0, Math.round(baseExtraStaff + (simulationMode ? simulationWave * 4 : 0)));
  const maxExpectedLoad = simulatedPeaks.reduce((max, peak) => Math.max(max, peak.expected_load), 0);
  const estimatedCapacity = Math.max(simulatedRecommendedDoctors, 1) * 4;
  const demandExcessRatio = clamp01(estimatedCapacity === 0 ? 0 : (maxExpectedLoad - estimatedCapacity) / estimatedCapacity);
  const kpiTrends = useMemo(() => {
    const latest = trends[trends.length - 1];
    const previous = trends[trends.length - 2];
    if (!latest || !previous) return null;

    const build = (current: number, prior: number) => {
      const change = current - prior;
      const base = prior > 0 ? prior : 1;
      return {
        direction: change >= 0 ? 'up' as const : 'down' as const,
        value: Math.round((Math.abs(change) / base) * 100),
      };
    };

    return {
      patients: build(latest.total, previous.total),
      doctors: build(latest.completed, previous.completed),
      appointments: build(latest.total, previous.total),
      noshow: build(latest.noshow, previous.noshow),
    };
  }, [trends]);

  // Demo mode: show fake charts if no data
  const showDemo = !trends.length && !peaks.length;

  // Combined loading: show skeleton only when dataset is still loading
  if (dataset.loading) {
    return (
      <PageContainer className="space-y-8">
        <DashboardStatsSkeleton />
        <ChartSectionSkeleton />
        <TableSkeleton rows={5} />
      </PageContainer>
    );
  }

  if (dataset.error && !dataset.records.length) {
    return (
      <PageContainer className="flex min-h-[50vh] items-center justify-center">
        <EmptyState
          title="Unable to load dashboard data"
          description={dataset.error}
          illustration={
            <svg className="h-16 w-16 text-red-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          }
          action={
            <Button onClick={() => window.location.reload()} variant="secondary">
              Retry
            </Button>
          }
        />
      </PageContainer>
    );
  }

  if (!dataset.records.length) {
    return (
      <PageContainer className="flex min-h-[50vh] items-center justify-center">
        <EmptyState
          title="No patient records found"
          description="Analytics will appear once the healthcare dataset is loaded."
          illustration={
            <svg className="h-16 w-16 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
            </svg>
          }
          action={
            <Button onClick={() => window.location.reload()} variant="secondary">
              Refresh
            </Button>
          }
        />
      </PageContainer>
    );
  }

  // Demo data
  const demoTrends = Array.from({ length: 7 }, (_, i) => ({
    date: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    total: 10 + Math.floor(Math.random() * 10),
    completed: 7 + Math.floor(Math.random() * 5),
    cancelled: Math.floor(Math.random() * 3),
    noshow: Math.floor(Math.random() * 2),
  }));
  const demoPeaks = Array.from({ length: 8 }, (_, i) => ({
    hour: 8 + i,
    expected_load: 2 + Math.floor(Math.random() * 6),
  }));

  const trendsToShow = showDemo ? demoTrends : trends;
  const peaksToShow = showDemo ? demoPeaks : simulatedPeaks;

  return (
    <PageContainer className="space-y-8">
      {/* ===== Dashboard Filters ===== */}
      <DashboardFilters onChange={handleFiltersChange} availableConditions={dataset.availableConditions} />

      {/* ===== ProvoHeal-style KPI Cards (3 columns) — Dataset-driven ===== */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="animate-stagger-1">
          <ProvoHealKPICard
            title="Total Records"
            value={dataset.kpiStats.totalRecords}
            icon={<PatientsIcon className="h-5 w-5" />}
            color="blue"
            trend={dataset.kpiTrends.patients}
            sparklineData={dataset.sparklines.patients}
          />
        </div>
        <div className="animate-stagger-2">
          <ProvoHealKPICard
            title="Completed Visits"
            value={dataset.kpiStats.completedVisits}
            icon={<CalendarIcon className="h-5 w-5" />}
            color="purple"
            trend={dataset.kpiTrends.completed}
            sparklineData={dataset.sparklines.completed}
          />
        </div>
        <div className="animate-stagger-3">
          <ProvoHealKPICard
            title="Cancellation Rate"
            value={`${dataset.kpiStats.cancellationRate.toFixed(1)}%`}
            icon={<AlertIcon className="h-5 w-5" />}
            color="orange"
            trend={dataset.kpiTrends.cancelled}
            change={`${dataset.kpiStats.cancelledVisits.toLocaleString()} cancelled visits`}
            sparklineData={dataset.sparklines.cancelled}
          />
        </div>
      </div>

      {/* ===== Visitors Statistics + Disease Cards (2 columns) — Dataset-driven ===== */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Left: Visitors Statistics chart (3/5 width) */}
        <div className="lg:col-span-3">
          <VisitorsStatisticsChart
            data={dataset.monthlyTrends}
            totalVisitors={dataset.kpiStats.totalRecords}
            totalPatients={dataset.kpiStats.completedVisits}
            visitorsChange={dataset.kpiTrends.patients?.value ?? 0}
            patientsChange={dataset.kpiTrends.completed?.direction === 'down'
              ? -(dataset.kpiTrends.completed?.value ?? 0)
              : (dataset.kpiTrends.completed?.value ?? 0)}
          />
        </div>

        {/* Right: Disease cards stacked (2/5 width) — Top 2 conditions */}
        <div className="flex flex-col gap-5 lg:col-span-2">
          {dataset.conditions[0] && (
            <DiseaseCard
              title={`${dataset.conditions[0].condition} Patients`}
              count={dataset.conditions[0].count}
              change={dataset.conditions[0].change}
              variant="light"
              visualization="dots"
            />
          )}
          {dataset.conditions[1] && (
            <DiseaseCard
              title={`${dataset.conditions[1].condition} Patients`}
              count={dataset.conditions[1].count}
              change={dataset.conditions[1].change}
              variant="dark"
              visualization="bars"
            />
          )}
        </div>
      </div>

      {/* ===== Recent Patient Appointments Table — Dataset-driven ===== */}
      <RecentAppointmentsTable externalData={tableAppointments} />

      {/* ===== Original Operational Charts (preserved) ===== */}
      <SectionTitle title="Operational Trends" subtitle="Appointments and capacity analytics" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AppointmentChart data={trendsToShow} />
        <PeakChart data={peaksToShow} />
      </div>

      {/* ===== AI Insights Section (preserved) ===== */}
      <section className="relative overflow-hidden space-y-5 rounded-2xl border border-blue-200/70 dark:border-blue-800/50 bg-gradient-to-r from-blue-50 via-sky-50 to-indigo-50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800 p-5 shadow-[0_20px_45px_-25px_rgba(59,130,246,0.7)] dark:shadow-[0_20px_45px_-25px_rgba(59,130,246,0.3)] ring-1 ring-blue-200/70 dark:ring-blue-800/50">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.12),transparent_42%),radial-gradient(circle_at_85%_80%,rgba(14,165,233,0.14),transparent_45%)]" />
        <SectionTitle
          title="AI Insights"
          subtitle="Transparent predictive signals and staffing recommendations"
          className="relative border-blue-100"
          right={
            <div className="flex flex-wrap items-center gap-2">
              <AIBadge withTooltip />
              <button
                onClick={() => setSimulationMode((prev) => !prev)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${simulationMode
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-600'
                  }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${simulationMode ? 'bg-white' : 'bg-slate-400'}`}
                />
                AI Simulation Mode
              </button>
            </div>
          }
        />

        <div className="relative grid grid-cols-1 gap-5 lg:grid-cols-3">
          <NoShowProbabilityCard
            probability={simulatedNoShowProbability}
            explanation="Prediction based on historical attendance patterns, time-of-day trends, and resource capacity."
          />
          <PeakHoursInsight peaks={simulatedPeaks} />
          <ResourceRecommendationPanel
            recommendedDoctors={simulatedRecommendedDoctors}
            extraStaff={simulatedExtraStaff}
            peakHours={staffing?.peak_hours}
            explanation={staffing?.message}
            demandExcessRatio={demandExcessRatio}
          />
        </div>

        {/* Real-time AI Analytics Section */}
        {noshowAnalytics && (
          <div className="mt-8 space-y-6">
            <SectionTitle title="Live Model Analytics" subtitle="Metrics generated from external classification endpoint" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <KPICard
                title="Total Predictions"
                value={noshowAnalytics.total_predictions}
                icon={<SparkIcon className="h-5 w-5" />}
                color="blue"
              />
              <KPICard
                title="High Risk Cases"
                value={noshowAnalytics.high_risk_count}
                icon={<AlertIcon className="h-5 w-5" />}
                color="orange"
              />
              <KPICard
                title="Avg No-Show Risk"
                value={`${(noshowAnalytics.average_probability * 100).toFixed(1)}%`}
                icon={<Activity className="h-5 w-5" />}
                color="purple"
              />
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <RiskDistributionChart data={noshowAnalytics.risk_distribution} />
            </div>
          </div>
        )}

        {recommendations && (
          <SmartRecommendationsPanel data={recommendations} />
        )}

        {modelMetrics && (
          <ModelPerformancePanel metrics={modelMetrics} />
        )}

        {explainability && (
          <ModelExplainabilityPanel data={explainability} />
        )}
      </section>
    </PageContainer>
  );
}
