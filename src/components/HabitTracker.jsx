import React, { useState, useEffect } from 'react';
import { getStorage, setStorage, defaultHabits } from '../utils/storage';
import { Plus, Trash2, ShieldCheck, Flame } from 'lucide-react';

const HabitTracker = ({ lightMode }) => {
  const [habits, setHabits] = useState([]);
  const [newHabitName, setNewHabitName] = useState('');

  useEffect(() => {
    setHabits(getStorage('habitpay_habits', defaultHabits || []));
  }, []);

  const handleAddHabit = (e) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;

    const newHabit = {
      id: Date.now(),
      name: newHabitName.trim(),
      history: Array(30).fill(false),
      createdAt: new Date().toISOString()
    };

    const updated = [...habits, newHabit];
    setHabits(updated);
    setStorage('habitpay_habits', updated);
    setNewHabitName('');
  };

  const toggleDay = (habitId, dayIndex) => {
    const updated = habits.map(habit => {
      if (habit.id === habitId) {
        // Fallback to array if history is missing
        const currentHistory = habit.history || Array(30).fill(false);
        const newHistory = [...currentHistory];
        newHistory[dayIndex] = !newHistory[dayIndex];
        return { ...habit, history: newHistory };
      }
      return habit;
    });
    setHabits(updated);
    setStorage('habitpay_habits', updated);
  };

  const deleteHabit = (id) => {
    const updated = habits.filter(habit => habit.id !== id);
    setHabits(updated);
    setStorage('habitpay_habits', updated);
  };

  // CRASH DEFENSE: Added defensive null checks to protect the length evaluation loop
  const calculateStreak = (history) => {
    if (!history || !Array.isArray(history) || history.length === 0) return 0;
    
    let streak = 0;
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i]) streak++;
      else if (streak > 0) break;
    }
    return streak;
  };

  // Theme Framework Variables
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

  const getGridBlockStyle = (isCompleted) => {
    if (lightMode) {
      return isCompleted 
        ? 'bg-[#1c3d5a] border-[#1c3d5a] text-[#d9cb9e]' 
        : 'bg-transparent border-[#1c3d5a]/30 hover:border-[#1c3d5a]';
    } else {
      return isCompleted 
        ? 'bg-matrix-green border-matrix-green text-black' 
        : 'bg-transparent border-matrix-green/30 hover:border-matrix-green';
    }
  };

  return (
    <div className={`border-2 p-6 h-full flex flex-col font-mono overflow-hidden transition-colors duration-300 ${containerStyle}`}>
      
      {/* MODULE MAIN HEADER */}
      <div className={`flex items-center justify-between mb-4 border-b pb-2 ${subBorder}`}>
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} />
          <h2 className="text-sm font-bold tracking-[0.2em] uppercase">30_Day_Habit_Matrix</h2>
        </div>
        <div className="text-[10px] opacity-50 tracking-widest">GETTING_1%_BETTER_DAILY</div>
      </div>

      {/* NEW REGISTRATION FORM INTERFACE */}
      <form onSubmit={handleAddHabit} className="flex gap-2 mb-6">
        <input 
          type="text" 
          value={newHabitName}
          onChange={(e) => setNewHabitName(e.target.value)}
          placeholder="New core protocol (e.g., DSA Practice)..."
          className={`flex-1 p-2 text-xs focus:outline-none border ${inputStyle}`}
          maxLength={40}
          required
        />
        <button type="submit" className={`p-2 transition-all border ${buttonStyle}`}>
          <Plus size={16} />
        </button>
      </form>

      {/* THE DATA GRID AREA */}
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-6 pr-1">
        {habits.length === 0 ? (
          <div className={`h-48 flex items-center justify-center opacity-20 italic text-[11px] border border-dashed ${
            lightMode ? 'border-[#1c3d5a]/30' : 'border-matrix-green/20'
          }`}>
            NO_PROTOCOLS_INITIALIZED
          </div>
        ) : (
          habits.map((habit) => {
            // Safety fallback if history array object parameters are corrupted/missing
            const targetHistory = habit.history || Array(30).fill(false);
            const currentStreak = calculateStreak(targetHistory);
            
            return (
              <div key={habit.id} className={`p-4 border rounded-sm flex flex-col gap-3 ${subBorder}`}>
                
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold tracking-wider uppercase px-2 py-0.5 border border-current">
                      {habit.name}
                    </span>
                    {currentStreak > 0 && (
                      <div className="flex items-center gap-1 text-orange-500 text-[10px] font-bold">
                        <Flame size={12} className="animate-pulse" />
                        <span>{currentStreak}_DAY_STREAK</span>
                      </div>
                    )}
                  </div>
                  
                  <button 
                    type="button" 
                    onClick={() => deleteHabit(habit.id)}
                    className="text-red-600 hover:text-white hover:bg-red-600 p-1 rounded border border-red-900/10 transition-colors"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>

                {/* BULLETPROOF BLOCKS */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {targetHistory.map((isCompleted, dayIdx) => (
                    <button
                      key={dayIdx}
                      type="button"
                      onClick={() => toggleDay(habit.id, dayIdx)}
                      title={`Day ${dayIdx + 1}`}
                      style={{ width: '28px', height: '28px' }}
                      className={`text-[9px] font-bold flex items-center justify-center border transition-all ${getGridBlockStyle(isCompleted)}`}
                    >
                      {dayIdx + 1}
                    </button>
                  ))}
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
};

export default HabitTracker;