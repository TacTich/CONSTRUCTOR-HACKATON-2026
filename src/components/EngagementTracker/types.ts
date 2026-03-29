export interface EngagementSnapshot {
  timestamp: number;
  intervalIndex: number;
  score: number; // 0–100
  level: 'high' | 'medium' | 'low' | 'absent';
  faceDetected: boolean;
  dominantEmotion: string | null;
  expressions: Record<string, number> | null;
  label: string;
}

export type MeetingStatus = 'idle' | 'starting' | 'running' | 'stopped';
