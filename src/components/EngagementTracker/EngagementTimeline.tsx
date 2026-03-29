import React, { useRef, useEffect } from 'react';
import type { EngagementSnapshot } from './types';

interface EngagementTimelineProps {
  snapshots: EngagementSnapshot[];
}

const LEVEL_COLORS = {
  high: {
    bar: 'bg-green-400',
    badge: 'bg-green-100 text-green-700',
  },
  medium: {
    bar: 'bg-yellow-400',
    badge: 'bg-yellow-100 text-yellow-700',
  },
  low: {
    bar: 'bg-red-400',
    badge: 'bg-red-100 text-red-700',
  },
  absent: {
    bar: 'bg-gray-200',
    badge: 'bg-gray-100 text-gray-500',
  },
};

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function EngagementTimeline({ snapshots }: EngagementTimelineProps) {
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [snapshots.length]);

  if (snapshots.length === 0) {
    return (
      <div className="text-center text-sm text-gray-400 py-8">
        No data yet — start a meeting to begin tracking.
      </div>
    );
  }

  return (
    <div className="overflow-y-auto max-h-72 space-y-1.5 pr-1">
      <div ref={topRef} />
      {snapshots.map((snap) => {
        const colors = LEVEL_COLORS[snap.level];
        return (
          <div
            key={snap.intervalIndex}
            className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white border border-gray-100 hover:border-gray-200 transition-colors"
          >
            <span className="text-xs text-gray-400 w-5 text-right shrink-0 font-mono">
              #{snap.intervalIndex + 1}
            </span>
            <span className="text-xs text-gray-500 shrink-0 tabular-nums">
              {formatTime(snap.timestamp)}
            </span>
            <div className="flex-1 bg-gray-100 rounded-full h-1.5 min-w-0">
              <div
                className={`h-1.5 rounded-full transition-all duration-500 ${colors.bar}`}
                style={{ width: `${snap.score}%` }}
              />
            </div>
            <span className="text-xs font-mono w-7 text-right text-gray-600 shrink-0">
              {snap.faceDetected ? snap.score : '—'}
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize shrink-0 ${colors.badge}`}
            >
              {snap.level}
            </span>
            {snap.dominantEmotion && (
              <span className="text-xs text-gray-400 capitalize w-16 truncate shrink-0">
                {snap.dominantEmotion}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
