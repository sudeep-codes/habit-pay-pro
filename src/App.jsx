import React, { useState } from 'react';
import ExpenseManager from './components/ExpenseManager';
import TodoList from './components/TodoList';
import SleepLog from './components/SleepLog'; 
import HabitTracker from './components/HabitTracker';

function App() {
  // Master system state to manage active terminal module
  const [activeModule, setActiveModule] = useState('DASHBOARD');
  
  // CORE THEME PROTOCOL STATE (FALSE = MATRIX DARK, TRUE = VINTAGE AMBER/BEIGE OVERRIDE)
  const [lightMode, setLightMode] = useState(false);

  // Navigation module configurations
  const modules = [
    { 
      id: 'EXPENSE', 
      name: 'FINANCE MANAGER', 
      desc: 'Execute secure payments via UPI and maintain transaction logs.', 
      component: <ExpenseManager />, 
      code: 'SYS_FX_01' 
    },
    { 
      id: 'TODO', 
      name: 'TO-DO LIST', 
      desc: 'Monitor and prioritize operations and complete daily tasks.', 
      component: <TodoList />, 
      code: 'SYS_TQ_02' 
    },
    { 
      id: 'SLEEP', 
      name: 'SLEEP TRACKER', 
      desc: 'Track your everyday sleep cycle.', 
      component: <SleepLog />, 
      code: 'SYS_SO_03' 
    },
    { 
      id: 'HABIT', 
      name: '30 DAY HABIT TRACKER', 
      desc: 'Reinforce consistent daily performance.', 
      component: <HabitTracker />, 
      code: 'SYS_HM_04' 
    }
  ];

  // Dynamic Class Allocators based on Theme State (Matched to your screenshot colors)
  const bgTheme = lightMode ? 'bg-[#d9cb9e] text-[#1c3d5a]' : 'bg-black text-matrix-green';
  const borderTheme = lightMode ? 'border-2 border-[#1c3d5a]' : 'border-2 border-matrix-green/30';
  const panelBg = lightMode ? 'bg-transparent' : 'bg-matrix-green/5';
  const textPrimary = lightMode ? 'text-[#1c3d5a]' : 'text-matrix-green';
  const buttonTheme = lightMode ? 'bg-[#1c3d5a] text-[#d9cb9e] hover:bg-[#12293d]' : 'bg-matrix-green text-black hover:bg-white';

  return (
    <div className={`min-h-screen font-mono p-6 flex flex-col gap-6 select-none transition-colors duration-300 ${bgTheme}`}>
      
      {/* MASTER GLOBAL OPERATING HEADER */}
      <div className={`border p-4 flex justify-between items-center shadow-[0_0_15px_rgba(0,0,0,0.02)] ${borderTheme} ${panelBg}`}>
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveModule('DASHBOARD')}>
          <span className={`w-2 h-2 rounded-full animate-pulse ${lightMode ? 'bg-[#1c3d5a]' : 'bg-matrix-green'}`}></span>
          <h1 className="text-lg font-black tracking-[0.3em] uppercase hover:opacity-80 transition-colors">HabitP@y</h1>
        </div>
        
        <div className="flex items-center gap-3 text-[11px]">
          {/* THEME TOGGLE SWITCH PROTOCOL */}
          <button
            onClick={() => setLightMode(!lightMode)}
            className={`px-3 py-1 border font-bold tracking-wider rounded-sm transition-all text-[10px] uppercase ${
              lightMode 
                ? 'border-[#1c3d5a] text-[#1c3d5a] hover:bg-[#1c3d5a] hover:text-[#d9cb9e]' 
                : 'border-matrix-green/40 text-matrix-green hover:bg-matrix-green/10'
            }`}
          >
            {lightMode ? (
              <span className="flex items-center gap-1">
                {/* Vintage Moon SVG Icon */}
                <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M12.3 22h-.1c-5.5 0-10-4.5-10-10 0-4.8 3.5-8.9 8.2-9.8.6-.1 1.2.3 1.3.9.1.6-.2 1.2-.8 1.4-2.9 1-5 3.7-5 6.9 0 4.1 3.4 7.5 7.5 7.5 3.1 0 5.8-2 6.9-4.9.2-.6.8-.9 1.4-.8.6.1 1 .6.9 1.2-.9 4.7-5 8.1-9.8 8.1z"/></svg>
                THEME: RETRO
              </span>
            ) : (
              <span>THEME: MATRIX</span>
            )}
          </button>

          {activeModule !== 'DASHBOARD' && (
            <button 
              onClick={() => setActiveModule('DASHBOARD')}
              className={`font-bold tracking-wider transition-all rounded-sm uppercase text-[10px] px-3 py-1 border ${
                lightMode ? 'border-[#1c3d5a]' : 'border-matrix-green/40'
              } ${buttonTheme}`}
            >
              &lt; BACK
            </button>
          )}

          {/* GitHub Link */}
          <a 
            href="https://github.com/sudeep-codes" 
            target="_blank" 
            rel="noopener noreferrer"
            className={`flex items-center gap-2 transition-all border px-3 py-1 rounded-sm bg-black/5 ${
              lightMode ? 'border-[#1c3d5a]' : 'border-matrix-green/20 hover:border-matrix-green'
            }`}
          >
            <svg className={`w-3 h-3 fill-current ${textPrimary}`} viewBox="0 0 24 24" aria-hidden="true">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.0.069-.608.261 1.006 1.154 1.112 1.354 1.761.892 1.505 2.316 1.07 2.879.818.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
            <span className="font-bold tracking-wider text-[10px]">Github</span>
          </a>

          {/* LinkedIn Link */}
          <a 
            href="https://linkedin.com/in/sudeep-kumar-sahu-3a1537343/" 
            target="_blank" 
            rel="noopener noreferrer"
            className={`flex items-center gap-2 transition-all border px-3 py-1 rounded-sm bg-black/5 ${
              lightMode ? 'border-[#1c3d5a]' : 'border-matrix-green/20 hover:border-matrix-green'
            }`}
          >
            <svg className={`w-3 h-3 fill-current ${textPrimary}`} viewBox="0 0 24 24" aria-hidden="true">
              <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" />
            </svg>
            <span className="font-bold tracking-wider text-[10px]">LinkedIn</span>
          </a>
        </div>
      </div>

      {/* RENDER LOGIC: MASTER MENU OR ACTIVE SANDBOXED MODULE */}
      {activeModule === 'DASHBOARD' ? (
        <div className="flex-1 flex flex-col justify-center max-w-5xl mx-auto w-full py-12 animate-fadeIn">
          <div className="mb-8 text-center space-y-1">
            <p className="text-[10px] uppercase tracking-[0.4em] opacity-40">Mainframe_Menu_Access_Granted</p>
            <h2 className="text-xl font-bold tracking-[0.2em] uppercase">SELECT_SYSTEM_MODULE_TO_INITIALIZE</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {modules.map((mod) => (
              <div 
                key={mod.id}
                onClick={() => setActiveModule(mod.id)}
                className={`p-6 rounded-sm cursor-pointer transition-all duration-300 group flex flex-col justify-between min-h-[160px] ${borderTheme} ${panelBg} hover:opacity-85`}
              >
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 border opacity-70 group-hover:opacity-100 transition-opacity ${
                      lightMode ? 'bg-[#1c3d5a]/10 border-[#1c3d5a]/30 text-[#1c3d5a]' : 'bg-matrix-green/20 border-matrix-green/40 text-matrix-green'
                    }`}>
                      {mod.code}
                    </span>
                    <span className={`text-[10px] opacity-0 group-hover:opacity-100 transition-opacity tracking-widest font-bold ${
                      lightMode ? 'text-[#1c3d5a]' : 'text-white'
                    }`}>
                       &gt;
                    </span>
                  </div>
                  <h3 className={`text-md font-black tracking-wider transition-colors mb-2 uppercase ${
                    lightMode ? 'text-[#1c3d5a] group-hover:opacity-80' : 'text-matrix-green group-hover:text-white'
                  }`}>
                    {mod.name.replace(/_/g, ' ')}
                  </h3>
                  <p className={`text-xs leading-relaxed max-w-md ${lightMode ? 'text-[#1c3d5a]/80' : 'text-matrix-green/70'}`}>
                    {mod.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-12 text-center opacity-40 text-[9px] tracking-widest uppercase">
            "Systems over goals. One percent better every single day."
          </div>
        </div>
      ) : (
        /* Dynamic Prop Launcher Injection Engine */
        <div className="flex-1 w-full max-w-6xl mx-auto min-h-[75vh]">
          {React.cloneElement(
            modules.find(mod => mod.id === activeModule)?.component,
            { lightMode: lightMode }
          )}
        </div>
      )}

    </div>
  );
}

export default App;