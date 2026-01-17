
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { Button } from './components/Button';
import { HistorySidebar } from './components/HistorySidebar';
import { AppState, EditHistoryItem } from './types';
import { editImageWithAI } from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const savedHistory = localStorage.getItem('nazmul_islam_history');
    return {
      originalImage: null,
      currentImage: null,
      history: savedHistory ? JSON.parse(savedHistory) : [],
      isProcessing: false,
      error: null,
    };
  });

  const [prompt, setPrompt] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('nazmul_islam_history', JSON.stringify(state.history));
  }, [state.history]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setState(prev => ({
          ...prev,
          originalImage: result,
          currentImage: result,
          error: null
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.currentImage || !prompt.trim()) return;

    setState(prev => ({ ...prev, isProcessing: true, error: null }));
    
    try {
      const resultImageUrl = await editImageWithAI(state.currentImage, prompt);
      
      const newHistoryItem: EditHistoryItem = {
        id: crypto.randomUUID(),
        imageUrl: resultImageUrl,
        prompt: prompt,
        timestamp: Date.now()
      };

      setState(prev => ({
        ...prev,
        currentImage: resultImageUrl,
        history: [...prev.history, newHistoryItem],
        isProcessing: false
      }));
      setPrompt('');
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isProcessing: false,
        error: err.message || "Something went wrong"
      }));
    }
  };

  const downloadImage = () => {
    if (!state.currentImage) return;
    const link = document.createElement('a');
    link.href = state.currentImage;
    link.download = `nazmul-islam-edit-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetEditor = () => {
    setState(prev => ({
      ...prev,
      originalImage: null,
      currentImage: null,
      error: null
    }));
    setPrompt('');
  };

  const restoreFromHistory = (item: EditHistoryItem) => {
    setState(prev => ({
      ...prev,
      currentImage: item.imageUrl,
      error: null
    }));
  };

  const clearHistory = () => {
    if (window.confirm("Are you sure you want to clear your edit history?")) {
      setState(prev => ({ ...prev, history: [] }));
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-12 flex flex-col items-center">
      <Header />
      
      <main className="w-full max-w-7xl px-4 md:px-8 mt-8 flex flex-col lg:flex-row gap-8">
        
        {/* Left Section: Main Editor */}
        <div className="flex-1 flex flex-col gap-6">
          {!state.originalImage ? (
            /* Upload Placeholder */
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="group w-full aspect-[4/3] max-h-[600px] glass rounded-[2.5rem] border-2 border-dashed border-white/10 hover:border-indigo-500/50 hover:bg-white/[0.05] transition-all duration-500 flex flex-col items-center justify-center cursor-pointer overflow-hidden relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-indigo-500/10 transition-all">
                <i className="fa-solid fa-cloud-arrow-up text-3xl text-indigo-400"></i>
              </div>
              <h2 className="text-2xl font-bold mb-2">Start your masterpiece</h2>
              <p className="text-gray-400 text-center max-w-xs">Upload a photo to unlock the power of Nazmul Islam AI engine.</p>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
                accept="image/*"
              />
            </div>
          ) : (
            /* Main Editor Area */
            <div className="flex flex-col gap-6">
              <div className="relative glass rounded-[2.5rem] overflow-hidden border border-white/10 min-h-[400px] flex items-center justify-center bg-black/20">
                {state.isProcessing && (
                  <div className="absolute inset-0 z-10 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center animate-in fade-in duration-300">
                    <div className="relative w-24 h-24 mb-6">
                      <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
                      <div className="absolute inset-0 border-4 border-t-indigo-500 rounded-full animate-spin"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <i className="fa-solid fa-sparkles text-2xl text-indigo-400 animate-pulse"></i>
                      </div>
                    </div>
                    <p className="text-lg font-medium text-white tracking-wide">Refining pixels...</p>
                    <p className="text-sm text-gray-400 mt-2">The Nazmul Islam engine is working its magic.</p>
                  </div>
                )}
                
                <img 
                  src={state.currentImage || ''} 
                  alt="Editor workspace" 
                  className={`max-w-full max-h-[650px] object-contain shadow-2xl transition-all duration-700 ${state.isProcessing ? 'blur-sm scale-95' : 'blur-0 scale-100'}`}
                />

                {/* Toolbar Overlays */}
                <div className="absolute top-6 right-6 flex flex-col gap-2">
                  <button 
                    onClick={downloadImage}
                    className="w-12 h-12 rounded-2xl glass hover:bg-white/10 flex items-center justify-center text-white transition-all shadow-xl"
                    title="Download Image"
                  >
                    <i className="fa-solid fa-download"></i>
                  </button>
                  <button 
                    onClick={resetEditor}
                    className="w-12 h-12 rounded-2xl glass hover:bg-rose-500/20 hover:text-rose-500 flex items-center justify-center text-white transition-all shadow-xl"
                    title="Start Over"
                  >
                    <i className="fa-solid fa-trash-can"></i>
                  </button>
                </div>
              </div>

              {/* Prompt Controls */}
              <div className="glass rounded-3xl p-6 border border-white/10 shadow-2xl">
                <form onSubmit={handleEdit} className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                    <input 
                      type="text"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="e.g., 'Add a futuristic cyberpunk city in the background' or 'Change the shirt color to red'"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 placeholder:text-gray-500 text-white transition-all pr-12"
                      disabled={state.isProcessing}
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-30">
                      <i className="fa-solid fa-wand-sparkles"></i>
                    </div>
                  </div>
                  <Button 
                    type="submit" 
                    disabled={state.isProcessing || !prompt.trim()}
                    className="md:w-auto w-full h-14"
                  >
                    {state.isProcessing ? (
                      <i className="fa-solid fa-spinner animate-spin"></i>
                    ) : (
                      <>
                        <i className="fa-solid fa-bolt"></i>
                        Magic Edit
                      </>
                    )}
                  </Button>
                </form>
                
                {state.error && (
                  <div className="mt-4 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center gap-3">
                    <i className="fa-solid fa-circle-exclamation"></i>
                    {state.error}
                  </div>
                )}

                <div className="mt-6 flex flex-wrap gap-2 items-center">
                  <span className="text-xs text-gray-500 font-bold uppercase tracking-wider mr-2">Quick Presets:</span>
                  {['Retro film grain', 'Neon lighting', 'Sunset atmosphere', 'Black and white portrait'].map(preset => (
                    <button
                      key={preset}
                      onClick={() => setPrompt(preset)}
                      className="px-4 py-1.5 rounded-full glass border-white/5 hover:border-indigo-500/30 text-[11px] text-gray-400 hover:text-indigo-400 transition-all"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Section: History / Memory */}
        <HistorySidebar 
          history={state.history} 
          onSelect={restoreFromHistory} 
          onClear={clearHistory}
        />
      </main>

      <footer className="mt-20 text-gray-600 text-[11px] font-medium tracking-widest uppercase flex items-center gap-4">
        <span>Powered by Gemini 2.5 Flash Image</span>
        <div className="w-1 h-1 rounded-full bg-gray-800"></div>
        <span>&copy; 2024 Nazmul Islam</span>
        <div className="w-1 h-1 rounded-full bg-gray-800"></div>
        <div className="flex gap-4">
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
          <a href="#" className="hover:text-white transition-colors">Terms</a>
        </div>
      </footer>
    </div>
  );
};

export default App;
