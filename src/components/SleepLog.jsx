import React, { useState, useEffect } from 'react';
import { getStorage, setStorage } from '../utils/storage';
import { Moon, Trash2, Calendar, Clock, Activity } from 'lucide-react';

const SleepLog = ({ lightMode }) => {
  const [logs, setLogs] = useState([]);
  const [hours, setHours] = useState('');
  const [quality, setQuality] = useState('Optimal');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    setLogs(getStorage('habitpay_sleeplogs', []));
  }, []);

  const handleLogSleep = (e) => {
    e.preventDefault();
    if (!hours || isNaN(hours) || parseFloat(hours) <= 0) return;

    const newLog = {
      id: Date.now(),
      hours: parseFloat(hours).toFixed(1),
      quality,
      date
    };

    // Keep chronological order for chronological graph tracking (oldest to newest)
    const updatedLogs = [...logs, newLog].sort((a, b) => new Date(a.date) - new Date(b.date));
    setLogs(updatedLogs);
    setStorage('habitpay_sleeplogs', updatedLogs);

    setHours('');
    setQuality('Optimal');
  };

  const deleteLog = (id) => {
    const updated = logs.filter(log => log.id !== id);
    setLogs(updated);
    setStorage('habitpay_sleeplogs', updated);
  };

  const averageSleep = logs.length > 0 
    ? (logs.reduce((sum, log) => sum + parseFloat(log.hours), 0) / logs.length).toFixed(1) 
    : '0.0';

  // --- NATIVE SVG GENERATION ENGINE FOR THE GRAPH ---
  // Take up to the last 7 logged nights to build the dashboard trend matrix
  const graphLogs = logs.slice(-7);
  
  const generateGraphPath = () => {
    if (graphLogs.length < 2) return '';
    const width = 500;
    const height = 120;
    const maxVal = 12; // Cap visual roof at 12 hours max sleep length
    
    return graphLogs.map((log, index) => {
      const x = (index / (graphLogs.length - 1)) * (width - 40) + 20;
      // Invert Y axes calculation since SVG grid origin sits at the top left bounding box
      const y = height - ((parseFloat(log.hours) / maxVal) * (height - 30) + 15);
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  // Theme Framework Colors
  const containerStyle = lightMode 
    ? 'bg-[#d9cb9e] border-[#1c3d5a] text-[#1c3d5a]' 
    : 'bg-black border-matrix-green/30 text-matrix-green';

  const subBorder = lightMode ? 'border-[#1c3d5a]/40' : 'border-matrix-green/20';

  const inputStyle = lightMode
    ? 'bg-[#d9cb9e] border-[#1c3d5a] text-[#1c3d5a] placeholder:text-[#1c3d5a]/40'
    : 'bg-black border-matrix-green text-matrix-green placeholder:opacity-30';

  const buttonStyle = lightMode
    ? 'bg-[#1c3d5a] text-[#d9cb9e] hover:bg-[#12293d]'
    : 'bg-matrix-green text-black hover:bg-white';

  const logRowStyle = lightMode
    ? 'border-[#1c3d5a]/20 bg-[#1c3d5a]/5 text-[#1c3d5a]'
    : 'border-matrix-green/10 bg-matrix-green/5 text-matrix-green';

  const strokeColor = lightMode ? '#1c3d5a' : '#00ff41';

  return (
    <div className={`border-2 p-4 shadow-[0_0_25px_rgba(0,0,0,0.02)] h-full flex flex-col font-mono overflow-hidden transition-colors duration-300 ${containerStyle}`}>
      
      {/* STATUS OVERRIDE BAR */}
      <div className={`flex items-center justify-between mb-4 border-b pb-2 ${subBorder}`}>
        <div className="flex items-center gap-2">
          <Moon size={16} className="animate-pulse" />
          <h2 className="text-sm font-bold tracking-[0.2em] uppercase">Sleep_Cycle_Optimizer</h2>
        </div>
        <div className="text-[10px] opacity-40">METRIC_MONITOR_ACTIVE</div>
      </div>

      {/* DYNAMIC METRIC TREND VISUALIZATION GRID */}
      <div className={`mb-4 p-2 border rounded-sm relative bg-black/5 ${subBorder}`}>
        <div className="text-[9px] uppercase opacity-40 mb-2 tracking-wider">Rolling_Rest_Data_Stream (Last 7 Logs)</div>
        
        {graphLogs.length < 2 ? (
          <div className="h-[120px] flex items-center justify-center text-[10px] italic opacity-30">
            [ MINIMUM_DATA_POOL_REQUIRED_TO_PLOT_INDEX_GRAPH ]
          </div>
        ) : (
          <div className="w-full overflow-hidden">
            <svg viewBox="0 0 500 120" className="w-full h-[120px] overflow-visible">
              {/* Grid Baseline Indicator Anchors */}
              <line x1="10" y1="15" x2="490" y2="15" stroke={strokeColor} strokeWidth="1" strokeDasharray="4,4" opacity="0.15" />
              <line x1="10" y1="60" x2="490" y2="60" stroke={strokeColor} strokeWidth="1" strokeDasharray="4,4" opacity="0.15" />
              <line x1="10" y1="105" x2="490" y2="105" stroke={strokeColor} strokeWidth="1" strokeDasharray="4,4" opacity="0.15" />
              
              <text x="5" y="18" fill={strokeColor} fontSize="8" opacity="0.3">12h</text>
              <text x="5" y="63" fill={strokeColor} fontSize="8" opacity="0.3">6h</text>
              <text x="5" y="108" fill={strokeColor} fontSize="8" opacity="0.3">0h</text>

              {/* The Core Analytical Trend Vector Line */}
              <path
                d={generateGraphPath()}
                fill="none"
                stroke={strokeColor}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-all duration-500"
              />

              {/* Individual Data Point Node Markers */}
              {graphLogs.map((log, index) => {
                const x = (index / (graphLogs.length - 1)) * (500 - 40) + 20;
                const y = 120 - ((parseFloat(log.hours) / 12) * (120 - 30) + 15);
                return (
                  <g key={log.id} className="group cursor-pointer">
                    <circle
                      cx={x}
                      cy={y}
                      r="4"
                      fill={lightMode ? '#1c3d5a' : '#00ff41'}
                      stroke={lightMode ? '#d9cb9e' : '#000'}
                      strokeWidth="1.5"
                    />
                    {/* Tooltip Hover Overlay */}
                    <text
                      x={x}
                      y={y - 8}
                      textAnchor="middle"
                      fill={lightMode ? '#1c3d5a' : '#fff'}
                      fontSize="9"
                      fontWeight="bold"
                      className="opacity-0 group-hover:opacity-100 bg-black transition-opacity duration-200"
                    >
                      {log.hours}h
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </div>

      {/* 4:6 INPUT LOG WINDOW CONSOLE */}
      <div className="flex flex-1 gap-6 overflow-hidden">
        
        {/* CONSOLE INPUT MATRIX (40%) */}
        <form onSubmit={handleLogSleep} className={`w-[40%] flex flex-col gap-4 border-r pr-6 ${subBorder}`}>
          <div className={`text-[10px] px-2 py-1 inline-block self-start border ${
            lightMode ? 'bg-[#1c3d5a]/10 border-[#1c3d5a]/30' : 'bg-matrix-green/10 border-matrix-green/30'
          }`}>
            LOG_METRIC_PROMPT
          </div>

          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-bold tracking-wider opacity-60">Duration (Hours)</label>
              <div className="relative">
                <Clock size={12} className="absolute left-2 top-2.5 opacity-50" />
                <input 
                  type="number" 
                  step="0.1"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  placeholder="e.g. 7.5"
                  className={`w-full p-2 pl-7 text-xs focus:outline-none border ${inputStyle}`}
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-bold tracking-wider opacity-60">Cycle Quality</label>
              <select 
                value={quality}
                onChange={(e) => setQuality(e.target.value)}
                className={`w-full p-2 text-xs focus:outline-none border ${inputStyle}`}
              >
                <option value="Optimal">Optimal (Restful)</option>
                <option value="Restless">Restless (Fragmented)</option>
                <option value="Deficient">Deficient (Interrupted)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-bold tracking-wider opacity-60">Target Date</label>
              <div className="relative">
                <Calendar size={12} className="absolute left-2 top-2.5 opacity-50" />
                <input 
                  type="date" 
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={`w-full p-2 pl-7 text-xs focus:outline-none border ${inputStyle}`}
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              className={`w-full font-black py-3 text-xs transition-all flex items-center justify-center gap-2 ${buttonStyle}`}
            >
              <Activity size={14} />
              COMMIT_LOG_STREAM
            </button>
          </div>
        </form>

        {/* MATRIX METRICS VIEWPORT (60%) */}
        <div className="w-[60%] flex flex-col h-full overflow-hidden">
          <div className="flex items-center justify-between text-[10px] opacity-40 mb-3 uppercase font-bold tracking-widest">
            <span>Historical_Sleep_Index</span>
            <span>Logs: {logs.length}</span>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-2">
            {[...logs].reverse().length === 0 ? (
              <div className={`h-full flex items-center justify-center opacity-20 italic text-[11px] border border-dashed ${
                lightMode ? 'border-[#1c3d5a]/30' : 'border-matrix-green/20'
              }`}>
                NO_REST_DATA_CATALOGED
              </div>
            ) : (
              [...logs].reverse().map((log) => (
                <div key={log.id} className={`flex justify-between items-center p-2 border relative overflow-hidden ${logRowStyle}`}>
                  <div className={`absolute top-0 left-0 w-1 h-full ${
                    log.quality === 'Optimal' 
                      ? 'bg-emerald-500/50' 
                      : log.quality === 'Restless' ? 'bg-amber-500/50' : 'bg-red-500/50'
                  }`}></div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold">{log.hours} New_Log_Data_Stream</span>
                      <span className="text-[9px] opacity-50">{log.date}</span>
                    </div>
                    <p className="text-[10px] opacity-70 italic uppercase tracking-wider">{log.quality}_MATRIX</p>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => deleteLog(log.id)} 
                    className="text-red-600 hover:text-white hover:bg-red-600 p-1 rounded border border-red-900/10 transition-all"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className={`mt-4 p-4 border-2 flex justify-between items-center ${
            lightMode ? 'border-[#1c3d5a] bg-[#1c3d5a]/10' : 'border-matrix-green bg-matrix-green/10'
          }`}>
            <span className="text-[10px] uppercase font-bold">Rolling_Average_Duration</span>
            <span className="text-2xl font-black tracking-tighter">{averageSleep} <span className="text-xs font-normal">HRS/NIGHT</span></span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SleepLog;