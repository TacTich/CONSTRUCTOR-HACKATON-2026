import type { EngagementSnapshot } from './types';

// Weights map emotional states to engagement signal strength.
// Positive weights = engaged, negative = disengaged.
const EMOTION_WEIGHTS: Record<string, number> = {
  happy: 1.0,
  surprised: 0.7,
  neutral: 0.4,
  fearful: 0.2,
  disgusted: -0.3,
  angry: -0.2,
  sad: -0.4,
};

// Theoretical range of the weighted sum when a single emotion has probability 1.0
const RAW_MIN = -0.4;
const RAW_RANGE = 1.4; // 1.0 - (-0.4)

export function scoreFromExpressions(expressions: Record<string, number>): number {
  const raw = Object.entries(expressions).reduce((acc, [emotion, prob]) => {
    return acc + prob * (EMOTION_WEIGHTS[emotion] ?? 0);
  }, 0);
  const normalized = ((raw - RAW_MIN) / RAW_RANGE) * 100;
  return Math.round(Math.max(0, Math.min(100, normalized)));
}

export function levelFromScore(
  score: number,
  faceDetected: boolean
): EngagementSnapshot['level'] {
  if (!faceDetected) return 'absent';
  if (score >= 65) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}

export function getDominantEmotion(expressions: Record<string, number>): string {
  return Object.entries(expressions).sort(([, a], [, b]) => b - a)[0][0];
}

export function buildLabel(
  level: EngagementSnapshot['level'],
  dominantEmotion: string | null
): string {
  if (level === 'absent') return 'No face detected';
  const lvl = level.charAt(0).toUpperCase() + level.slice(1);
  return dominantEmotion ? `${lvl} engagement — ${dominantEmotion}` : `${lvl} engagement`;
}
