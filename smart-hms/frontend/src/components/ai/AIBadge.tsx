import { SparkIcon } from '../../lib/icons';
import AIExplanationTooltip from './AIExplanationTooltip';

interface AIBadgeProps {
  text?: string;
  withTooltip?: boolean;
}

export default function AIBadge({ text = 'AI Powered', withTooltip = false }: AIBadgeProps) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-800 dark:border-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
        <SparkIcon className="h-3.5 w-3.5" />
        {text}
      </span>
      {withTooltip && <AIExplanationTooltip />}
    </span>
  );
}
