import Badge from '../ui/Badge';
import Card from '../ui/Card';
import AIExplanationTooltip from './AIExplanationTooltip';
import { clamp01, getConfidenceLevelFromProbability } from './confidence';

interface NoShowProbabilityCardProps {
  probability: number;
  explanation?: string;
}

function getRiskLevel(probability: number): { label: string; colorClass: string; badge: 'success' | 'warning' | 'error' } {
  if (probability >= 0.5) {
    return { label: 'High Risk', colorClass: 'text-red-700', badge: 'error' };
  }
  if (probability >= 0.2) {
    return { label: 'Moderate Risk', colorClass: 'text-amber-700', badge: 'warning' };
  }
  return { label: 'Low Risk', colorClass: 'text-emerald-700', badge: 'success' };
}

export default function NoShowProbabilityCard({ probability, explanation }: NoShowProbabilityCardProps) {
  const boundedProbability = clamp01(probability);
  const confidenceLevel = getConfidenceLevelFromProbability(1 - Math.abs(0.5 - boundedProbability));
  const risk = getRiskLevel(boundedProbability);
  const percentage = Math.round(boundedProbability * 100);

  return (
    <Card className="bg-white/85 dark:bg-slate-800/85 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl" contentClassName="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">No-Show Probability</h3>
          <AIExplanationTooltip />
        </div>
        <Badge text={`Confidence ${confidenceLevel}`} variant="info" />
      </div>
      <p className={`text-3xl font-semibold ${risk.colorClass} ${risk.badge === 'error' ? 'animate-risk-pulse' : ''}`}>{percentage}%</p>
      <p className={`text-xs font-semibold uppercase tracking-wide ${risk.colorClass}`}>{risk.label}</p>
      <p className="text-xs text-slate-600 dark:text-slate-400">
        {explanation ||
          'Prediction based on historical attendance patterns, time-of-day trends, and resource capacity.'}
      </p>
    </Card>
  );
}
