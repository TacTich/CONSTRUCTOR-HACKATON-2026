import React from 'react';
import type { MeetingStatus } from './types';

interface MeetingControlsProps {
  status: MeetingStatus;
  onStart: () => void;
  onStop: () => void;
}

const STATUS_LABELS: Record<MeetingStatus, string> = {
  idle: 'Ready',
  starting: 'Starting...',
  running: 'In Meeting',
  stopped: 'Meeting Ended',
};

const STATUS_COLORS: Record<MeetingStatus, string> = {
  idle: 'bg-gray-100 text-gray-600',
  starting: 'bg-yellow-100 text-yellow-700',
  running: 'bg-green-100 text-green-700',
  stopped: 'bg-slate-100 text-slate-600',
};

export function MeetingControls({ status, onStart, onStop }: MeetingControlsProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_COLORS[status]}`}>
        {STATUS_LABELS[status]}
      </span>

      {status === 'idle' || status === 'stopped' ? (
        <button
          onClick={onStart}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 active:bg-blue-800 transition-colors"
        >
          Start Meeting
        </button>
      ) : status === 'running' ? (
        <button
          onClick={onStop}
          className="px-6 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 active:bg-red-800 transition-colors"
        >
          Stop Meeting
        </button>
      ) : (
        <button
          disabled
          className="px-6 py-2 bg-gray-200 text-gray-400 rounded-lg font-medium cursor-not-allowed"
        >
          Starting...
        </button>
      )}
    </div>
  );
}
