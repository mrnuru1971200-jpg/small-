
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5 h-20 px-8 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <i className="fa-solid fa-wand-magic-sparkles text-white text-xl"></i>
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">Nazmul Islam</h1>
          <p className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold">Visionary AI Editor</p>
        </div>
      </div>
      
      <div className="hidden md:flex items-center gap-6">
        <nav className="flex items-center gap-8">
          <a href="#" className="text-sm font-medium text-white hover:text-indigo-400 transition-colors">Workspace</a>
          <a href="#" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Showcase</a>
          <a href="#" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Resources</a>
        </nav>
        <div className="h-4 w-px bg-white/10 mx-2"></div>
        <button className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
          Help
        </button>
      </div>
    </header>
  );
};
