
import React from 'react';
import { DownloadTask, DownloadStatus } from '../types';

interface DownloadItemProps {
  task: DownloadTask;
  onRemove: () => void;
}

const DownloadItem: React.FC<DownloadItemProps> = ({ task, onRemove }) => {
  const isCompleted = task.status === DownloadStatus.COMPLETED;

  const getStatusColor = () => {
    switch (task.status) {
      case DownloadStatus.COMPLETED: return 'text-green-400';
      case DownloadStatus.ERROR: return 'text-red-400';
      case DownloadStatus.DOWNLOADING: return 'text-blue-400';
      case DownloadStatus.PROCESSING: return 'text-purple-400';
      default: return 'text-zinc-500';
    }
  };

  const getStatusLabel = () => {
    switch (task.status) {
      case DownloadStatus.FETCHING_META: return 'Fetching Meta...';
      case DownloadStatus.DOWNLOADING: return 'Streaming...';
      case DownloadStatus.PROCESSING: return 'Optimizing...';
      case DownloadStatus.COMPLETED: return 'Ready to Save';
      case DownloadStatus.ERROR: return 'Failed';
      case DownloadStatus.QUEUED: return 'Waiting';
      default: return 'Idle';
    }
  };

  const handleDownload = () => {
    if (task.finalDownloadUrl) {
      // Use our local proxy to force download 
      const proxyUrl = `/api/proxy_download?url=${encodeURIComponent(task.finalDownloadUrl)}&title=${encodeURIComponent(task.title || 'video')}&ext=${task.format}`;

      const link = document.createElement('a');
      link.href = proxyUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.download = `${(task.title || 'video')}.${task.format}`; // Helper, but headers usually override

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      alert("Download link not available yet. Please try again or check the status.");
    }
  };

  return (
    <div className={`vercel-card rounded-xl p-4 flex items-center gap-4 group transition-all duration-500 ${isCompleted ? 'border-green-500/20 bg-green-500/5' : ''}`}>
      <div className="w-32 h-20 bg-zinc-900 rounded-lg overflow-hidden flex-shrink-0 relative border border-white/5">
        {task.thumbnail ? (
          <img
            src={task.thumbnail}
            alt=""
            className="w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all"
            onError={(e) => {
              (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${task.id}/320/180`;
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-zinc-700 animate-ping"></div>
          </div>
        )}
        {task.duration && (
          <span className="absolute bottom-1 right-1 bg-black/80 px-1 text-[10px] rounded font-mono text-zinc-300">
            {task.duration}
          </span>
        )}
        {isCompleted && (
          <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-white"><polyline points="20 6 9 17 4 12" /></svg>
          </div>
        )}
      </div>

      <div className="flex-grow min-w-0 space-y-2">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-medium text-sm truncate text-white/90">
            {task.title || "Identifying video..."}
          </h3>
          <span className={`text-[10px] font-bold uppercase tracking-widest whitespace-nowrap ${getStatusColor()}`}>
            {getStatusLabel()}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-grow h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 rounded-full ${isCompleted ? 'bg-green-500' : 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.4)]'}`}
              style={{ width: `${task.progress}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-zinc-500 min-w-[32px] text-right">
            {Math.round(task.progress)}%
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] font-bold">
          <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-zinc-400">
            {task.format.toUpperCase()}
          </span>
          {task.format !== 'mp3' && (
            <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-zinc-400">
              {task.resolution}
            </span>
          )}
          {isCompleted && (
            <span className="text-zinc-500 font-normal">Processed successfully</span>
          )}
          {/* Fix: Display mandatory Google Search grounding sources */}
          {task.sources && task.sources.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-zinc-600 font-medium">Sources:</span>
              {task.sources.map((source, idx) => (
                <a
                  key={idx}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-400 hover:text-white transition-colors underline decoration-zinc-800"
                >
                  {source.title}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {isCompleted ? (
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-black text-xs font-bold hover:bg-zinc-200 transition-all active:scale-95 shadow-[0_4px_12px_rgba(255,255,255,0.2)]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
            Save File
          </button>
        ) : (
          <button
            onClick={onRemove}
            className="p-2 rounded-lg hover:bg-white/10 text-zinc-600 hover:text-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default DownloadItem;
