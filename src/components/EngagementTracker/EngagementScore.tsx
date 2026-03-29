import React from 'react';
import type { EngagementSnapshot } from './types';

interface EngagementScoreProps {
  snapshot: EngagementSnapshot | null;
  isAnalyzing: boolean;
}

const LEVEL_STYLES = {
  high: {
    ring: 'ring-green-400',
    text: 'text-green-600',
    bg: 'bg-green-50',
    label: 'text-green-600',
  },
  medium: {
    ring: 'ring-yellow-400',
    text: 'text-yellow-600',
    bg: 'bg-yellow-50',
    label: 'text-yellow-600',
  },
  low: {
    ring: 'ring-red-400',
    text: 'text-red-600',
    bg: 'bg-red-50',
    label: 'text-red-600',
  },
  absent: {
    ring: 'ring-gray-300',
    text: 'text-gray-400',
    bg: 'bg-gray-50',
    label: 'text-gray-400',
  },
};

export function EngagementScore({ snapshot, isAnalyzing }: EngagementScoreProps) {
  if (!snapshot) {
    return (
      <div className="flex flex-col items-center gap-2">
        <div className="w-28 h-28 rounded-full ring-4 ring-gray-200 bg-gray-50 flex items-center justify-center">
          <span className="text-3xl font-bold text-gray-300">—</span>
        </div>
        <span className="text-sm text-gray-400">
          {isAnalyzing ? 'Loading models…' : 'Waiting…'}
        </span>
      </div>
    );
  }

  const styles = LEVEL_STYLES[snapshot.level];

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`w-28 h-28 rounded-full ring-4 ${styles.ring} ${styles.bg} flex items-center justify-center`}
      >
        <span className={`text-3xl font-bold ${styles.text}`}>
          {snapshot.faceDetected ? snapshot.score : '—'}
        </span>
      </div>
      <span className={`text-sm font-medium capitalize ${styles.label}`}>
        {snapshot.level === 'absent' ? 'No face' : snapshot.level}
      </span>
      {snapshot.dominantEmotion && (
        <span className="text-xs text-gray-500 capitalize">{snapshot.dominantEmotion}</span>
      )}
    </div>
  );
}
