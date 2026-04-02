import { memo } from 'react';
import { Target, Crosshair, Award, RefreshCcw, Activity, Users } from 'lucide-react';

export interface ModelMetrics {
    accuracy: number;
    precision: number;
    recall: number;
    f1_score: number;
    roc_auc: number;
    train_size: number;
    test_size: number;
    no_show_rate: number;
}

interface ModelPerformancePanelProps {
    metrics: ModelMetrics;
}

function MetricCard({ title, value, icon, isPercent = true }: { title: string, value: number, icon: React.ReactNode, isPercent?: boolean }) {
    const displayValue = isPercent ? `${(value * 100).toFixed(2)}%` : value.toLocaleString();

    return (
        <div className="flex items-center gap-4 rounded-xl border border-blue-100 bg-white/50 p-4 shadow-sm dark:border-blue-900/40 dark:bg-slate-800/50 transition-all hover:bg-white dark:hover:bg-slate-800">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                {icon}
            </div>
            <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white">{displayValue}</p>
            </div>
        </div>
    );
}

function ModelPerformancePanel({ metrics }: ModelPerformancePanelProps) {
    return (
        <div className="animate-chart-entry mt-8 rounded-2xl border border-blue-200/70 bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-6 shadow-lg shadow-blue-500/5 dark:border-blue-800/50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800/80">
            <div className="mb-6 flex items-center gap-3">
                <Activity className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Model Performance</h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <MetricCard title="Accuracy" value={metrics.accuracy} icon={<Target className="h-5 w-5" />} />
                <MetricCard title="Precision" value={metrics.precision} icon={<Crosshair className="h-5 w-5" />} />
                <MetricCard title="Recall" value={metrics.recall} icon={<RefreshCcw className="h-5 w-5" />} />
                <MetricCard title="ROC-AUC" value={metrics.roc_auc} icon={<Award className="h-5 w-5" />} />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-blue-100 pt-6 dark:border-slate-700">
                <div className="flex flex-col gap-1">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Training Samples</span>
                    <span className="flex items-center gap-2 text-lg font-semibold text-slate-700 dark:text-slate-200">
                        <Users className="h-4 w-4 text-blue-500" />
                        {metrics.train_size.toLocaleString()}
                    </span>
                </div>
                <div className="flex flex-col gap-1">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Testing Samples</span>
                    <span className="flex items-center gap-2 text-lg font-semibold text-slate-700 dark:text-slate-200">
                        <Users className="h-4 w-4 text-cyan-500" />
                        {metrics.test_size.toLocaleString()}
                    </span>
                </div>
                <div className="flex flex-col gap-1">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Prior No-Show Rate</span>
                    <span className="flex items-center gap-2 text-lg font-semibold text-slate-700 dark:text-slate-200">
                        <Activity className="h-4 w-4 text-orange-500" />
                        {`${(metrics.no_show_rate * 100).toFixed(1)}%`}
                    </span>
                </div>
            </div>
        </div>
    );
}

export default memo(ModelPerformancePanel);
