
import React from 'react';
import { EditHistoryItem } from '../types';

interface HistorySidebarProps {
  history: EditHistoryItem[];
  onSelect: (item: EditHistoryItem) => void;
  onClear: () => void;
}

export const HistorySidebar: React.FC<HistorySidebarProps> = ({ history, onSelect, onClear }) => {
  return (
    <div className="w-full lg:w-80 glass rounded-3xl p-6 h-[calc(100vh-160px)] flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <i className="fa-solid fa-clock-rotate-left text-indigo-500 text-sm"></i>
          Edit History
        </h3>
        {history.length > 0 && (
          <button 
            onClick={onClear}
            className="text-[10px] uppercase tracking-wider font-bold text-gray-500 hover:text-rose-500 transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        {history.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
            <i className="fa-solid fa-history text-4xl mb-3"></i>
            <p className="text-sm">No edits yet.<br/>Your creations will appear here.</p>
          </div>
        ) : (
          history.slice().reverse().map((item) => (
            <div 
              key={item.id}
              onClick={() => onSelect(item)}
              className="group cursor-pointer glass border-white/5 hover:border-indigo-500/50 rounded-2xl p-3 transition-all duration-300"
            >
              <div className="relative aspect-video rounded-lg overflow-hidden mb-2">
                <img 
                  src={item.imageUrl} 
                  alt={item.prompt} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-xs font-medium text-white bg-indigo-600 px-3 py-1 rounded-full">Restore</span>
                </div>
              </div>
              <p className="text-xs text-gray-300 line-clamp-2 leading-relaxed italic">
                "{item.prompt}"
              </p>
              <span className="text-[10px] text-gray-500 mt-2 block">
                {new Date(item.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
