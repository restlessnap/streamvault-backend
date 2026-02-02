
import React, { useState } from 'react';
import { VideoFormat, VideoResolution } from '../types';

interface DownloaderProps {
  onAddTasks: (urls: string[], format: VideoFormat, resolution: VideoResolution) => void;
}

const Downloader: React.FC<DownloaderProps> = ({ onAddTasks }) => {
  const [input, setInput] = useState('');
  const [format, setFormat] = useState<VideoFormat>('mp4');
  const [resolution, setResolution] = useState<VideoResolution>('1080p');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const urls = input.split('\n')
      .map(u => u.trim())
      .filter(u => u.length > 0 && (u.includes('youtube.com') || u.includes('youtu.be')));
    
    if (urls.length > 0) {
      onAddTasks(urls, format, resolution);
      setInput('');
    }
  };

  return (
    <div className="vercel-card rounded-2xl p-6 shadow-2xl relative overflow-hidden group">
      {/* Decorative Blur */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px] group-hover:bg-blue-500/20 transition-all duration-700"></div>
      
      <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <label className="text-sm font-medium text-zinc-400">YouTube URL(s)</label>
            <span className="text-[10px] text-zinc-600 font-mono">BATCH SUPPORT ENABLED</span>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste your links here (one per line)..."
            className="w-full h-32 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 transition-all resize-none placeholder:text-zinc-600 font-mono"
          />
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="w-full md:w-auto space-y-2 flex-grow">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Configuration</label>
            <div className="flex gap-2">
              <div className="flex bg-white/5 p-1 rounded-lg border border-white/10 flex-grow md:flex-grow-0">
                {(['mp4', 'mp3'] as VideoFormat[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFormat(f)}
                    className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${format === f ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'}`}
                  >
                    {f.toUpperCase()}
                  </button>
                ))}
              </div>
              
              <select 
                value={resolution}
                onChange={(e) => setResolution(e.target.value as VideoResolution)}
                disabled={format === 'mp3'}
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-white/20 disabled:opacity-30 disabled:cursor-not-allowed appearance-none cursor-pointer"
              >
                <option value="4k">4K</option>
                <option value="1440p">1440p</option>
                <option value="1080p">1080p</option>
                <option value="720p">720p</option>
                <option value="480p">480p</option>
                <option value="360p">360p</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={!input.trim()}
            className="w-full md:w-auto px-8 py-3 bg-white text-black font-bold rounded-lg hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
          >
            Add to Queue
          </button>
        </div>
      </form>
    </div>
  );
};

export default Downloader;
