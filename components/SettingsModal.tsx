
import React from 'react';
import { AppSettings, VideoFormat, VideoResolution } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (settings: AppSettings) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, onSave }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="vercel-card w-full max-w-md rounded-2xl p-8 relative z-10 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight">Settings</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Default Format</label>
            <div className="flex gap-2">
              {(['mp4', 'mp3', 'mkv', 'webm'] as VideoFormat[]).map((f) => (
                <button
                  key={f}
                  onClick={() => onSave({ ...settings, defaultFormat: f })}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${settings.defaultFormat === f ? 'bg-white text-black border-white' : 'bg-transparent text-zinc-400 border-white/10 hover:border-white/20'}`}
                >
                  {f.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Default Quality</label>
            <select 
              value={settings.defaultResolution}
              onChange={(e) => onSave({ ...settings, defaultResolution: e.target.value as VideoResolution })}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-white/20"
            >
              <option value="4k">4K Ultra HD</option>
              <option value="1440p">2K QHD</option>
              <option value="1080p">1080p Full HD</option>
              <option value="720p">720p HD</option>
              <option value="480p">480p SD</option>
            </select>
          </div>

          <div className="pt-4 border-t border-white/10">
             <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                   <p className="text-sm font-medium">Automatic Start</p>
                   <p className="text-xs text-zinc-500">Download starts immediately when added</p>
                </div>
                <button 
                  onClick={() => onSave({ ...settings, autoDownload: !settings.autoDownload })}
                  className={`w-10 h-5 rounded-full relative transition-colors ${settings.autoDownload ? 'bg-blue-600' : 'bg-zinc-700'}`}
                >
                   <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${settings.autoDownload ? 'right-1' : 'left-1'}`}></div>
                </button>
             </div>
          </div>

          <div className="pt-4">
            <button 
              onClick={onClose}
              className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-all"
            >
              Save Preferences
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
