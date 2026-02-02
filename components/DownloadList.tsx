
import React from 'react';
import { DownloadTask, DownloadStatus } from '../types';
import DownloadItem from './DownloadItem';

interface DownloadListProps {
  tasks: DownloadTask[];
  onRemove: (id: string) => void;
}

const DownloadList: React.FC<DownloadListProps> = ({ tasks, onRemove }) => {
  if (tasks.length === 0) {
    return (
      <div className="vercel-card rounded-2xl p-20 flex flex-col items-center justify-center text-center space-y-4 border-dashed opacity-50">
        <div className="p-4 rounded-full bg-white/5 border border-white/10">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </div>
        <div className="space-y-1">
          <p className="text-zinc-400 font-medium">Your queue is empty</p>
          <p className="text-zinc-600 text-sm">Add some YouTube URLs to start processing</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {tasks.map((task) => (
        <DownloadItem 
          key={task.id} 
          task={task} 
          onRemove={() => onRemove(task.id)} 
        />
      ))}
    </div>
  );
};

export default DownloadList;
