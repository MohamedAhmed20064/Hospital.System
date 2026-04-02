export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export function getConfidenceLevelFromProbability(probability: number): ConfidenceLevel {
  if (probability >= 0.75) return 'High';
  if (probability >= 0.5) return 'Medium';
  return 'Low';
}

export function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}
