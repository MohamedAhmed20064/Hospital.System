import { memo } from 'react';
import {
    CalendarPlus, MessageSquare, Users, Clock, CheckCircle,
    Zap, TrendingUp, ShieldAlert
} from 'lucide-react';

/* ── Types ── */
export interface Recommendation {
    type: string;
    confidence: string;
    icon: string;
    severity: string;
    message: string;
}

export interface RecommendationsData {
    expected_no_show: number;
    high_risk_count: number;
    medium_risk_count: number;
    low_risk_count: number;
    average_probability: number;
    model_confidence: string;
    roc_auc: number;
    recommendations: Recommendation[];
}

/* ── Helpers ── */
const ICON_MAP: Record<string, React.ReactNode> = {
    'calendar-plus': <CalendarPlus className="h-5 w-5" />,
    'message-square': <MessageSquare className="h-5 w-5" />,
    'users': <Users className="h-5 w-5" />,
    'clock': <Clock className="h-5 w-5" />,
    'check-circle': <CheckCircle className="h-5 w-5" />,
};

const SEVERITY_STYLES: Record<string, { bg: string; border: string; icon: string; badge: string }> = {
    high: {
        bg: 'bg-red-50 dark:bg-red-900/20',
        border: 'border-red-200 dark:border-red-800/50',
        icon: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400',
        badge: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
    },
    medium: {
        bg: 'bg-amber-50 dark:bg-amber-900/20',
        border: 'border-amber-200 dark:border-amber-800/50',
        icon: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400',
        badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300',
    },
    low: {
        bg: 'bg-emerald-50 dark:bg-emerald-900/20',
        border: 'border-emerald-200 dark:border-emerald-800/50',
        icon: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400',
        badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300',
    },
};

const CONFIDENCE_COLOR: Record<string, string> = {
    HIGH: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300',
    MEDIUM: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300',
    LOW: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
};

function RecommendationCard({ rec, index }: { rec: Recommendation; index: number }) {
    const style = SEVERITY_STYLES[rec.severity] ?? SEVERITY_STYLES.low;
    const typeLabel = rec.type.replace(/_/g, ' ');

    return (
        <div
            className={`animate-chart-entry rounded-xl border p-4 transition-all hover:shadow-md ${style.bg} ${style.border}`}
            style={{ animationDelay: `${index * 100}ms` }}
        >
            <div className="flex items-start gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${style.icon}`}>
                    {ICON_MAP[rec.icon] ?? <Zap className="h-5 w-5" />}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h4 className="text-sm font-semibold text-slate-800 dark:text-white">{typeLabel}</h4>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${style.badge}`}>
                            {rec.severity}
                        </span>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${CONFIDENCE_COLOR[rec.confidence] ?? CONFIDENCE_COLOR.LOW}`}>
                            <ShieldAlert className="h-2.5 w-2.5" />
                            {rec.confidence}
                        </span>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{rec.message}</p>
                </div>
            </div>
        </div>
    );
}

function SmartRecommendationsPanel({ data }: { data: RecommendationsData }) {
    return (
        <div className="animate-chart-entry mt-8 space-y-5">
            {/* Header Row */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25">
                        <TrendingUp className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Smart Recommendations</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">AI-powered operational decisions</p>
                    </div>
                </div>

                {/* Summary KPIs */}
                <div className="flex items-center gap-4 rounded-xl bg-white/60 dark:bg-slate-700/40 px-4 py-2 border border-slate-200/60 dark:border-slate-600/40">
                    <div className="text-center">
                        <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{data.expected_no_show.toFixed(1)}</p>
                        <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Expected No-Shows</p>
                    </div>
                    <div className="h-8 w-px bg-slate-200 dark:bg-slate-600" />
                    <div className="text-center">
                        <p className="text-lg font-bold text-orange-600 dark:text-orange-400">{data.high_risk_count}</p>
                        <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">High Risk</p>
                    </div>
                    <div className="h-8 w-px bg-slate-200 dark:bg-slate-600" />
                    <div className="text-center">
                        <p className={`text-lg font-bold ${CONFIDENCE_COLOR[data.model_confidence]?.split(' ')[1] ?? 'text-slate-600'}`}>
                            {data.model_confidence}
                        </p>
                        <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Confidence</p>
                    </div>
                </div>
            </div>

            {/* Recommendation Cards */}
            {data.recommendations.length === 0 ? (
                <div className="flex items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-600 p-8">
                    <div className="text-center">
                        <CheckCircle className="mx-auto h-8 w-8 text-emerald-500 dark:text-emerald-400 mb-2" />
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">No predictions yet</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                            Recommendations will appear after predictions are made.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    {data.recommendations.map((rec, i) => (
                        <RecommendationCard key={`${rec.type}-${i}`} rec={rec} index={i} />
                    ))}
                </div>
            )}
        </div>
    );
}

export default memo(SmartRecommendationsPanel);
