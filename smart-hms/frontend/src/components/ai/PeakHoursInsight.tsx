import Card from '../ui/Card';
import Badge from '../ui/Badge';
import AIExplanationTooltip from './AIExplanationTooltip';
import { clamp01, getConfidenceLevelFromProbability } from './confidence';

interface PeakPoint {
  hour: number;
  expected_load: number;
}

interface PeakHoursInsightProps {
  peaks: PeakPoint[];
}

export default function PeakHoursInsight({ peaks }: PeakHoursInsightProps) {
  const topHours = [...peaks].sort((a, b) => b.expected_load - a.expected_load).slice(0, 4);
  const maxLoad = topHours[0]?.expected_load ?? 0;
  const minLoad = topHours[topHours.length - 1]?.expected_load ?? 0;
  const loadSpreadProbability = maxLoad === 0 ? 0 : clamp01((maxLoad - minLoad) / maxLoad);
  const level = getConfidenceLevelFromProbability(loadSpreadProbability);

  return (
    <Card className="bg-white/85 dark:bg-slate-800/85 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl" contentClassName="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Peak Hours Insight</h3>
          <AIExplanationTooltip />
        </div>
        <Badge text={`Confidence ${level}`} variant="info" />
      </div>

      {topHours.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">No peak-hour data available yet.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {topHours.map((item) => (
            <span
              key={`${item.hour}-${item.expected_load}`}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                item.expected_load >= topHours[0].expected_load
                  ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400'
                  : item.expected_load >= Math.max(topHours[0].expected_load * 0.75, 1)
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400'
                    : 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400'
              }`}
            >
              {`${String(item.hour).padStart(2, '0')}:00`} ({item.expected_load})
            </span>
          ))}
        </div>
      )}
    </Card>
  );
}
