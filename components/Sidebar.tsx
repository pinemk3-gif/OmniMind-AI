import React from 'react';
import { ChatMode } from '../types';
import { MODEL_CONFIGS } from '../constants';

interface SidebarProps {
  currentMode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
  isOpen: boolean;
  toggleSidebar: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentMode, onModeChange, isOpen, toggleSidebar }) => {
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 left-0 z-30 w-72 bg-slate-950 border-r border-slate-800 transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              OmniMind AI
            </h1>
            <button onClick={toggleSidebar} className="md:hidden text-slate-400">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          {/* Mode Selection */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">AIモード</h2>
            
            {(Object.keys(MODEL_CONFIGS) as ChatMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => {
                  onModeChange(mode);
                  if (window.innerWidth < 768) toggleSidebar();
                }}
                className={`w-full text-left p-3 rounded-xl transition-all duration-200 border ${
                  currentMode === mode
                    ? 'bg-indigo-900/30 border-indigo-500/50 text-white shadow-[0_0_15px_rgba(99,102,241,0.15)]'
                    : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <div className="flex items-start">
                  <span className="text-2xl mr-3">{MODEL_CONFIGS[mode].icon}</span>
                  <div>
                    <div className="font-medium text-sm">{MODEL_CONFIGS[mode].displayName}</div>
                    <div className="text-[10px] opacity-70 mt-0.5 leading-tight">{MODEL_CONFIGS[mode].description}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Footer Info */}
          <div className="p-4 border-t border-slate-800 text-xs text-slate-600">
            <p>Gemini 2.5 & 3.0 搭載</p>
            <p className="mt-1">世界最高峰のAIアシスタント</p>
          </div>
        </div>
      </div>
    </>
  );
};