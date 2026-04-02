interface AIExplanationTooltipProps {
  text?: string;
}

const DEFAULT_TEXT =
  'Prediction based on historical attendance patterns, time-of-day trends, and resource capacity.';

export default function AIExplanationTooltip({ text = DEFAULT_TEXT }: AIExplanationTooltipProps) {
  return (
    <span
      title={text}
      aria-label={text}
      className="inline-flex h-5 w-5 cursor-help items-center justify-center rounded-full border border-slate-200 bg-white text-[10px] font-bold text-slate-600 shadow-sm"
    >
      i
    </span>
  );
}
