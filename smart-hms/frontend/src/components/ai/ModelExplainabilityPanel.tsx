import { memo, useRef, useEffect, useState } from 'react';
import { Brain, Info } from 'lucide-react';

/* ── Types ── */
export interface FeatureImportance {
    feature: string;
    importance: number;
}

export interface ExplainabilityData {
    top_features: FeatureImportance[];
    total_features: number;
    note: string;
}

/* ── Friendly labels ── */
const FEATURE_LABELS: Record<string, string> = {
    lead_time: 'Lead Time (days)',
    historical_attendance_rate: 'Historical Attendance Rate',
    sms_received: 'SMS Reminder Received',
    age: 'Patient Age',
    previous_appointments_count: 'Previous Appointments',
    age_bucket: 'Age Group',
    day_of_week: 'Day of Week',
    month: 'Month',
    hypertension: 'Hypertension',
    gender: 'Gender',
    scholarship: 'Scholarship',
    alcoholism: 'Alcoholism',
    diabetes: 'Diabetes',
    is_weekend: 'Weekend',
};

const BAR_COLORS = [
    'from-blue-500 to-indigo-600',
    'from-cyan-500 to-blue-500',
    'from-sky-400 to-cyan-500',
    'from-indigo-400 to-sky-500',
    'from-violet-400 to-indigo-500',
];

/* ── Animated Bar ── */
function AnimatedBar({ importance, maxImportance, color, delay }: {
    importance: number;
    maxImportance: number;
    color: string;
    delay: number;
}) {
    const barRef = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);

    useEffect(() => {
        const timer = setTimeout(() => {
            setWidth((importance / maxImportance) * 100);
        }, delay);
        return () => clearTimeout(timer);
    }, [importance, maxImportance, delay]);

    return (
        <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
            <div
                ref={barRef}
                className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-1000 ease-out`}
                style={{ width: `${width}%` }}
            />
        </div>
    );
}

/* ── Main Panel ── */
function ModelExplainabilityPanel({ data }: { data: ExplainabilityData }) {
    const [showTooltip, setShowTooltip] = useState(false);

    if (!data.top_features || data.top_features.length === 0) {
        return (
            <div className="animate-chart-entry mt-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 p-8">
                <div className="text-center">
                    <Brain className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                        Feature importance data unavailable
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                        Model may not support explainability metrics.
                    </p>
                </div>
            </div>
        );
    }

    const maxImportance = Math.max(...data.top_features.map(f => f.importance));

    return (
        <div className="animate-chart-entry mt-8 rounded-2xl border border-blue-200/70 bg-gradient-to-br from-slate-50 via-white to-blue-50/50 p-6 shadow-lg shadow-blue-500/5 dark:border-blue-800/50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800/80">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/25">
                        <Brain className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Model Explainability</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Top {data.top_features.length} of {data.total_features} features driving predictions
                        </p>
                    </div>
                </div>

                {/* Info tooltip */}
                <div className="relative">
                    <button
                        onMouseEnter={() => setShowTooltip(true)}
                        onMouseLeave={() => setShowTooltip(false)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300 transition-colors"
                    >
                        <Info className="h-4 w-4" />
                    </button>
                    {showTooltip && (
                        <div className="absolute right-0 top-10 z-20 w-72 rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-600 shadow-xl dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {data.note}
                        </div>
                    )}
                </div>
            </div>

            {/* Feature Bars */}
            <div className="space-y-4">
                {data.top_features.map((feat, i) => (
                    <div key={feat.feature} className="group">
                        <div className="mb-1.5 flex items-center justify-between">
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                {FEATURE_LABELS[feat.feature] ?? feat.feature}
                            </span>
                            <span className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                                {(feat.importance * 100).toFixed(2)}%
                            </span>
                        </div>
                        <AnimatedBar
                            importance={feat.importance}
                            maxImportance={maxImportance}
                            color={BAR_COLORS[i % BAR_COLORS.length]}
                            delay={200 + i * 150}
                        />
                    </div>
                ))}
            </div>

            {/* Insight note */}
            <div className="mt-6 flex items-start gap-2 rounded-lg bg-blue-50/80 dark:bg-blue-900/20 p-3 border border-blue-100 dark:border-blue-800/40">
                <Brain className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
                <p className="text-xs leading-relaxed text-blue-700 dark:text-blue-300">
                    <strong>Lead Time</strong> (days between scheduling and appointment) is the strongest predictor.
                    Patients who book far in advance are significantly more likely to miss their appointment.
                    Sending <strong>SMS reminders</strong> to these patients can reduce no-shows substantially.
                </p>
            </div>
        </div>
    );
}

export default memo(ModelExplainabilityPanel);
