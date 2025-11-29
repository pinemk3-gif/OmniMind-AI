import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatInterface } from './components/ChatInterface';
import { ChatMode } from './types';

const App: React.FC = () => {
  const [currentMode, setCurrentMode] = useState<ChatMode>(ChatMode.STANDARD);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="flex h-screen w-full bg-slate-900 text-slate-200 overflow-hidden">
      <Sidebar 
        currentMode={currentMode} 
        onModeChange={setCurrentMode}
        isOpen={isSidebarOpen}
        toggleSidebar={toggleSidebar}
      />
      
      <main className="flex-1 flex flex-col min-w-0 relative">
        {/* Mobile Header */}
        <div className="md:hidden h-14 border-b border-slate-800 flex items-center px-4 bg-slate-950">
          <button 
            onClick={toggleSidebar}
            className="p-2 -ml-2 text-slate-400 hover:text-white"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <span className="ml-3 font-semibold text-slate-200">OmniMind AI</span>
        </div>

        <ChatInterface currentMode={currentMode} />
      </main>
    </div>
  );
};

export default App;
