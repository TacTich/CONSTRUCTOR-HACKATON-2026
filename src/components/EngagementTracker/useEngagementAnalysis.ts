import { useState, useEffect, useRef, useCallback } from 'react';
import * as faceapi from 'face-api.js';
import { loadModels } from '../../lib/faceApiLoader';
import {
  scoreFromExpressions,
  levelFromScore,
  getDominantEmotion,
  buildLabel,
} from './engagementScoring';
import type { EngagementSnapshot } from './types';

const INTERVAL_MS = 5000;

interface EngagementAnalysisHook {
  snapshots: EngagementSnapshot[];
  currentSnapshot: EngagementSnapshot | null;
  isAnalyzing: boolean;
  analysisError: string | null;
}

export function useEngagementAnalysis(
  videoRef: React.RefObject<HTMLVideoElement>,
  canvasRef: React.RefObject<HTMLCanvasElement>,
  isRunning: boolean
): EngagementAnalysisHook {
  const [snapshots, setSnapshots] = useState<EngagementSnapshot[]>([]);
  const [currentSnapshot, setCurrentSnapshot] = useState<EngagementSnapshot | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const intervalIndexRef = useRef(0);

  const analyze = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const index = intervalIndexRef.current++;
    const timestamp = Date.now();

    try {
      const result = await faceapi
        .detectSingleFace(canvas, new faceapi.TinyFaceDetectorOptions())
        .withFaceExpressions();

      let snapshot: EngagementSnapshot;

      if (!result) {
        snapshot = {
          timestamp,
          intervalIndex: index,
          score: 0,
          level: 'absent',
          faceDetected: false,
          dominantEmotion: null,
          expressions: null,
          label: 'No face detected',
        };
      } else {
        const raw = result.expressions;
        const expressions: Record<string, number> = {
          neutral: raw.neutral,
          happy: raw.happy,
          sad: raw.sad,
          angry: raw.angry,
          fearful: raw.fearful,
          disgusted: raw.disgusted,
          surprised: raw.surprised,
        };
        const score = scoreFromExpressions(expressions);
        const level = levelFromScore(score, true);
        const dominantEmotion = getDominantEmotion(expressions);
        snapshot = {
          timestamp,
          intervalIndex: index,
          score,
          level,
          faceDetected: true,
          dominantEmotion,
          expressions,
          label: buildLabel(level, dominantEmotion),
        };
      }

      setCurrentSnapshot(snapshot);
      setSnapshots((prev) => [snapshot, ...prev]);
    } catch (err) {
      console.error('Face detection error:', err);
    }
  }, [videoRef, canvasRef]);

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setIsAnalyzing(false);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        setIsAnalyzing(true);
        setAnalysisError(null);
        intervalIndexRef.current = 0;
        await loadModels();
        if (cancelled) return;
        // Run first analysis immediately, then every 5 s
        await analyze();
        if (cancelled) return;
        intervalRef.current = setInterval(analyze, INTERVAL_MS);
      } catch (err) {
        if (!cancelled) {
          setAnalysisError(
            err instanceof Error ? err.message : 'Failed to load face detection models'
          );
          setIsAnalyzing(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, analyze]);

  return { snapshots, currentSnapshot, isAnalyzing, analysisError };
}
