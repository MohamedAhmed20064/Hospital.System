import { CheckIcon } from '../../lib/icons';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import AIExplanationTooltip from './AIExplanationTooltip';
import { clamp01, getConfidenceLevelFromProbability } from './confidence';

interface ResourceRecommendationPanelProps {
  recommendedDoctors?: number;
  extraStaff?: number;
  peakHours?: number[];
  explanation?: string;
  demandExcessRatio?: number;
}

export default function ResourceRecommendationPanel({
  recommendedDoctors,
  extraStaff,
  peakHours,
  explanation,
  demandExcessRatio = 0.18,
}: ResourceRecommendationPanelProps) {
  const confidenceLevel = getConfidenceLevelFromProbability(clamp01(demandExcessRatio + 0.35));
  const excessPercent = Math.round(clamp01(demandExcessRatio) * 100);
  const peakRange = peakHours && peakHours.length >= 2
    ? `${peakHours[0]}:00-${peakHours[Math.min(peakHours.length - 1, 1)] + 1}:00`
    : '9:00-11:00';

  const reasoning =
    explanation ||
    `AI suggests adding ${extraStaff ?? 0} extra doctor${(extraStaff ?? 0) === 1 ? '' : 's'} between ${peakRange} due to predicted demand exceeding capacity.`;

  return (
    <Card className="bg-white/85 dark:bg-slate-800/85 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl" contentClassName="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Resource Recommendation</h3>
          <AIExplanationTooltip />
        </div>
        <Badge text={`Confidence ${confidenceLevel}`} variant="success" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 p-3 transition-transform duration-200 hover:-translate-y-0.5">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Recommended Doctors</p>
          <p className="mt-1 inline-flex items-center gap-1 text-xl font-semibold text-emerald-800 dark:text-emerald-300">
            <CheckIcon className="h-4 w-4" />
            {recommendedDoctors ?? 0}
          </p>
        </div>
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-900/30 p-3 transition-transform duration-200 hover:-translate-y-0.5">
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400">Extra Staff Needed</p>
          <p className="mt-1 text-xl font-semibold text-amber-800 dark:text-amber-300">{extraStaff ?? 0}</p>
        </div>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-400">{reasoning}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Predicted demand exceeds capacity by {excessPercent}% between {peakRange}.
      </p>
    </Card>
  );
}
