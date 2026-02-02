
export enum DownloadStatus {
  IDLE = 'IDLE',
  QUEUED = 'QUEUED',
  FETCHING_META = 'FETCHING_META',
  DOWNLOADING = 'DOWNLOADING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export type VideoFormat = 'mp4' | 'mp3' | 'mkv' | 'webm';
export type VideoResolution = '360p' | '480p' | '720p' | '1080p' | '1440p' | '4k' | string;

export interface DownloadTask {
  id: string;
  url: string;
  title?: string;
  thumbnail?: string;
  duration?: string;
  status: DownloadStatus;
  progress: number;
  format: VideoFormat;
  resolution: VideoResolution;
  error?: string;
  // Added sources to comply with Gemini Google Search grounding requirements
  sources?: { title: string; url: string }[];
  finalDownloadUrl?: string; // Fallback
  extracted_formats?: {
    audio?: any;
    '1080p'?: any;
    '720p'?: any;
    '360p'?: any;
    best?: string;
  };
}

export interface AppSettings {
  defaultFormat: VideoFormat;
  defaultResolution: VideoResolution;
  autoDownload: boolean;
  maxConcurrent: number;
}
