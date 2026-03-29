import React, { useState, useCallback } from 'react';
import { useWebcam } from './useWebcam';
import { useEngagementAnalysis } from './useEngagementAnalysis';
import { MeetingControls } from './MeetingControls';
import { EngagementScore } from './EngagementScore';
import { EngagementTimeline } from './EngagementTimeline';
import type { MeetingStatus } from './types';

export function EngagementTracker() {
  const [status, setStatus] = useState<MeetingStatus>('idle');
  const [isRunning, setIsRunning] = useState(false);

  const { videoRef, canvasRef, startCamera, stopCamera, isReady, error: cameraError } =
    useWebcam();
  const { snapshots, currentSnapshot, isAnalyzing, analysisError } = useEngagementAnalysis(
    videoRef,
    canvasRef,
    isRunning
  );

  const handleStart = useCallback(async () => {
    setStatus('starting');
    await startCamera();
    setStatus('running');
    setIsRunning(true);
  }, [startCamera]);

  const handleStop = useCallback(() => {
    setIsRunning(false);
    stopCamera();
    setStatus('stopped');
  }, [stopCamera]);

  const error = cameraError ?? analysisError;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-6">
        <h1 className="text-xl font-semibold text-gray-800">Webcam Engagement Tracker</h1>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Top section: video + score/controls */}
        <div className="flex flex-col sm:flex-row gap-6">
          {/* Webcam preview */}
          <div className="flex-1 aspect-video bg-gray-900 rounded-xl overflow-hidden flex items-center justify-center">
            <video
              ref={videoRef}
              className={`w-full h-full object-cover ${isReady ? '' : 'hidden'}`}
              muted
              playsInline
            />
            {!isReady && (
              <span className="text-gray-500 text-sm select-none">
                {status === 'idle' || status === 'stopped' ? 'Camera off' : 'Starting camera…'}
              </span>
            )}
          </div>

          {/* Score gauge + controls */}
          <div className="flex flex-col items-center justify-center gap-6 sm:w-44">
            <EngagementScore snapshot={currentSnapshot} isAnalyzing={isAnalyzing} />
            <MeetingControls status={status} onStart={handleStart} onStop={handleStop} />
          </div>
        </div>

        {/* Engagement timeline */}
        <div className="border-t border-gray-100 pt-4">
          <h2 className="text-sm font-medium text-gray-500 mb-3">
            Engagement Timeline
            {snapshots.length > 0 && (
              <span className="ml-2 text-gray-400 font-normal">
                ({snapshots.length} interval{snapshots.length !== 1 ? 's' : ''})
              </span>
            )}
          </h2>
          <EngagementTimeline snapshots={snapshots} />
        </div>
      </div>

      {/* Hidden canvas used for per-frame face detection */}
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', visibility: 'hidden', pointerEvents: 'none' }}
        aria-hidden="true"
      />
    </div>
  );
}
