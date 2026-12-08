import React, { useState } from 'react';
import TodoPanel from './TodoPanel';
import HabitPanel from './HabitPanel';

const ProductivityView = () => {
  const [mobileTab, setMobileTab] = useState('todos');

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      {/* Mobile switcher so side-by-side panels stay compact on small viewports */}
      <div className="flex lg:hidden gap-2">
        <button
          type="button"
          onClick={() => setMobileTab('todos')}
          className={`nb-btn flex-1 ${mobileTab === 'todos' ? 'active' : ''}`}
        >
          To-Do List
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('habits')}
          className={`nb-btn flex-1 ${mobileTab === 'habits' ? 'active' : ''}`}
        >
          Habit Tracker
        </button>
      </div>

      {/* Desktop: unified side-by-side workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-0">
        <div className={`${mobileTab === 'todos' ? 'flex' : 'hidden'} lg:flex flex-col min-h-0`}>
          <TodoPanel />
        </div>
        <div className={`${mobileTab === 'habits' ? 'flex' : 'hidden'} lg:flex flex-col min-h-0`}>
          <HabitPanel />
        </div>
      </div>
    </div>
  );
};

export default ProductivityView;
