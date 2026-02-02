
import React, { useState, useEffect } from 'react';
import { DownloadStatus, DownloadTask, VideoFormat, VideoResolution, AppSettings } from './types';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Downloader from './components/Downloader';
import DownloadList from './components/DownloadList';
import SettingsModal from './components/SettingsModal';


const App: React.FC = () => {
  const [tasks, setTasks] = useState<DownloadTask[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<AppSettings>({
    defaultFormat: 'mp4',
    defaultResolution: '1080p',
    autoDownload: true,
    maxConcurrent: 2
  });

  const addTask = (urls: string[], format: VideoFormat, resolution: VideoResolution) => {
    const newTasks: DownloadTask[] = urls.map(url => ({
      id: Math.random().toString(36).substr(2, 9),
      url,
      status: DownloadStatus.QUEUED,
      progress: 0,
      format: format,
      resolution: resolution,
    }));
    setTasks(prev => [...newTasks, ...prev]);
  };

  const removeTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const updateTask = (id: string, updates: Partial<DownloadTask>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  // Process queue
  useEffect(() => {
    const activeTasksCount = tasks.filter(t => [DownloadStatus.DOWNLOADING, DownloadStatus.FETCHING_META].includes(t.status)).length;

    if (activeTasksCount < settings.maxConcurrent) {
      const nextTask = tasks.find(t => t.status === DownloadStatus.QUEUED);
      if (nextTask) {
        processTask(nextTask);
      }
    }
  }, [tasks, settings.maxConcurrent]);

  const processTask = async (task: DownloadTask) => {
    const id = task.id;
    updateTask(id, { status: DownloadStatus.FETCHING_META });

    try {
      // Call our Vercel Serverless Function
      const response = await fetch(`/api/resolve?url=${encodeURIComponent(task.url)}`);

      if (!response.ok) {
        throw new Error(`API Error: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      // Select the best URL based on user preference
      let finalUrl = '';

      // Determine if we need server-side processing (merging) or can use direct link
      // For Render backend, we can prefer /api/process for everything to ensure stable filenames and merging
      // But direct links are faster for 360p/720p if available.

      const requiresProcessing = ['1080p', '1440p', '4k'].includes(task.resolution) || task.format === 'mp3';

      if (requiresProcessing) {
        // Use the new processing endpoint
        // Note: In production, this path will be proxied or point to the Render URL
        finalUrl = `/api/process?url=${encodeURIComponent(task.url)}&quality=${task.format === 'mp3' ? 'audio' : task.resolution}`;
      } else {
        // Try to find a direct progressive link
        const fmt = data.extracted_formats || {};
        if (fmt[task.resolution]) {
          finalUrl = fmt[task.resolution].url;
          // Wrap in proxy to ensure filename if needed, or use direct
          // We'll use the generic proxy for direct links to fix filenames
          finalUrl = `/api/proxy_download?url=${encodeURIComponent(finalUrl)}&title=${encodeURIComponent(data.title)}&ext=${task.format}`;
        } else {
          // Fallback to processing if direct link missing
          finalUrl = `/api/process?url=${encodeURIComponent(task.url)}&quality=${task.format === 'mp3' ? 'audio' : 'best'}`;
        }
      }

      updateTask(id, {
        status: DownloadStatus.COMPLETED,
        title: data.title,
        thumbnail: data.thumbnail,
        duration: typeof data.duration === 'number' ? new Date(data.duration * 1000).toISOString().substr(11, 8) : data.duration,
        finalDownloadUrl: finalUrl,
        extracted_formats: data.extracted_formats,
        progress: 100,
        resolution: task.resolution
      });

      // Auto-download mechanism if enabled
      if (settings.autoDownload && data.best_url) {
        // Create a temporary anchor to trigger download
        // Note: Users might need to allow popups or we might need to show a "Click to Save" button
        // For now, we rely on the user clicking the download button in the list (handled in DownloadList component)
      }

    } catch (error) {
      console.error("Failed to resolve video:", error);
      updateTask(id, {
        status: DownloadStatus.ERROR,
        error: error instanceof Error ? error.message : "Failed to resolve video"
      });
    }
  };

  // Fix: Removed 'id' reference and replaced with empty string fallback as 'id' was not defined in this scope
  const extractVideoId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : "";
  };

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      <Navbar onOpenSettings={() => setIsSettingsOpen(true)} />

      <main className="max-w-5xl mx-auto px-6 pt-24 space-y-12">
        <Hero />

        <Downloader onAddTasks={addTask} />

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-medium tracking-tight text-zinc-400">Queue & Activity</h2>
            <div className="flex items-center gap-4">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                {tasks.filter(t => t.status === DownloadStatus.COMPLETED).length} / {tasks.length} Done
              </span>
              <button
                onClick={() => setTasks([])}
                className="text-sm text-zinc-500 hover:text-white transition-colors"
              >
                Clear All
              </button>
            </div>
          </div>

          <DownloadList
            tasks={tasks}
            onRemove={removeTask}
          />
        </div>
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={setSettings}
      />

      <div className="fixed bottom-0 left-0 right-0 h-32 pointer-events-none bg-gradient-to-t from-black to-transparent z-0"></div>
    </div>
  );
};

export default App;
