import React, { useState, useEffect } from 'react';
import { getStorage, setStorage, defaultTodos } from '../utils/storage';
import { Trash2, ListTodo, Play, CheckCircle } from 'lucide-react';

const TodoList = ({ lightMode }) => {
  const [todos, setTodos] = useState([]);
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    // Correctly loading your tasks from storage utility
    setTodos(getStorage('habitpay_todos', defaultTodos));
  }, []);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    const newTodo = {
      id: Date.now(),
      text: newTask.trim(),
      completed: false,
      timestamp: new Date().toISOString()
    };

    const updatedTodos = [...todos, newTodo];
    setTodos(updatedTodos);
    setStorage('habitpay_todos', updatedTodos);
    setNewTask('');
  };

  const toggleTask = (id) => {
    const updatedDocs = todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    setTodos(updatedDocs);
    setStorage('habitpay_todos', updatedDocs);
  };

  const deleteTask = (id) => {
    const updated = todos.filter(todo => todo.id !== id);
    setTodos(updated);
    setStorage('habitpay_todos', updated);
  };

  // Dynamic Theme Allocators for Structural Grid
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

  const taskRowStyle = (completed) => {
    if (lightMode) {
      return completed 
        ? 'border-[#1c3d5a]/20 bg-[#1c3d5a]/5 text-[#1c3d5a]/40 line-through' 
        : 'border-[#1c3d5a]/30 bg-transparent text-[#1c3d5a]';
    } else {
      return completed 
        ? 'border-matrix-green/10 bg-matrix-green/5 text-matrix-green/30 line-through' 
        : 'border-matrix-green/20 bg-transparent text-matrix-green';
    }
  };

  const activeCount = todos.filter(t => !t.completed).length;

  return (
    <div className={`border-2 p-6 shadow-[0_0_25px_rgba(0,0,0,0.02)] h-full flex flex-col font-mono overflow-hidden transition-colors duration-300 ${containerStyle}`}>
      
      {/* MODULE HEADER STATUS LINE */}
      <div className={`flex items-center justify-between mb-4 border-b pb-2 ${subBorder}`}>
        <div className="flex items-center gap-2">
          <ListTodo size={16} className={activeCount > 0 ? "animate-pulse" : ""} />
          <h2 className="text-sm font-bold tracking-[0.2em] uppercase">Task_Execution_Queue</h2>
        </div>
        <div className="text-[10px] opacity-50 tracking-wider">
          ACTIVE_JOBS: {activeCount}
        </div>
      </div>

      {/* ITEM INJECTION CONSOLE FORM */}
      <form onSubmit={handleAddTask} className="flex gap-2 mb-4">
        <input 
          type="text" 
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="New system task..."
          className={`flex-1 p-2 text-xs focus:outline-none border ${inputStyle}`}
          maxLength={60}
          required
        />
        <button 
          type="submit" 
          className={`px-4 font-black text-xs transition-all flex items-center justify-center gap-1 border ${
            lightMode ? 'border-[#1c3d5a]' : 'border-matrix-green'
          } ${buttonStyle}`}
        >
          <span>ADD</span>
        </button>
      </form>

      {/* STREAMING QUEUE VIEWPORT */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-2">
        {todos.length === 0 ? (
          <div className={`h-full flex items-center justify-center opacity-20 italic text-[11px] border border-dashed ${
            lightMode ? 'border-[#1c3d5a]/30' : 'border-matrix-green/20'
          }`}>
            QUEUE_EMPTY // STANDBY_MODE
          </div>
        ) : (
          todos.map((todo) => (
            <div 
              key={todo.id} 
              className={`flex justify-between items-center p-3 border rounded-sm transition-all group ${taskRowStyle(todo.completed)}`}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <button 
                  type="button"
                  onClick={() => toggleTask(todo.id)}
                  className={`transition-colors focus:outline-none ${
                    todo.completed 
                      ? 'text-emerald-600' 
                      : lightMode ? 'text-[#1c3d5a]/40 hover:text-[#1c3d5a]' : 'text-matrix-green/40 hover:text-matrix-green'
                  }`}
                >
                  {todo.completed ? <CheckCircle size={14} /> : <Play size={14} />}
                </button>
                <span className="text-xs font-medium truncate tracking-wide">{todo.text}</span>
              </div>
              
              <button 
                type="button" 
                onClick={() => deleteTask(todo.id)} 
                className="text-red-600 hover:text-white hover:bg-red-600 p-1 rounded border border-red-900/10 opacity-60 group-hover:opacity-100 transition-all ml-2"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))
        )}
      </div>

    </div>
  );
};

export default TodoList;