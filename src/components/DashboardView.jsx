import React, { useState, useEffect, useMemo } from 'react';
import { Check, Plus, Trash2, Flag, RotateCcw } from 'lucide-react';
import RadialMonthCalendar from './RadialMonthCalendar';
import {
  getStorage,
  setStorage,
  STORAGE_KEYS,
  toLocalDateKey,
  normalizeTodos,
  normalizeHabits,
  getDayCompletionStats,
  formatCompletedAt,
} from '../utils/storage';

const DashboardView = ({ theme }) => {
  const [todos, setTodos] = useState(() => normalizeTodos(getStorage(STORAGE_KEYS.TODOS, [])));
  const [habits, setHabits] = useState(() => normalizeHabits(getStorage(STORAGE_KEYS.HABITS, [])));
  const [selectedDateKey, setSelectedDateKey] = useState(() => toLocalDateKey());
  const [taskText, setTaskText] = useState('');
  const [priority, setPriority] = useState('normal');
  const [transitioningKeys, setTransitioningKeys] = useState({});

  const todayKey = toLocalDateKey();

  useEffect(() => {
    setStorage(STORAGE_KEYS.TODOS, todos);
  }, [todos]);

  useEffect(() => {
    setStorage(STORAGE_KEYS.HABITS, habits);
  }, [habits]);

  const stats = useMemo(
    () => getDayCompletionStats(selectedDateKey, todos, habits),
    [selectedDateKey, todos, habits]
  );

  const remainingTodos = stats.dayTodos.filter((t) => !t.completed);
  const completedTodos = stats.dayTodos.filter((t) => t.completed);

  const remainingHabits = stats.dayHabits.filter((h) => !h.completedDates.includes(selectedDateKey));
  const completedHabits = stats.dayHabits.filter((h) => h.completedDates.includes(selectedDateKey));

  const animateToggle = (key, callback) => {
    if (transitioningKeys[key]) return;
    setTransitioningKeys((prev) => ({ ...prev, [key]: true }));
    setTimeout(() => {
      callback();
      setTransitioningKeys((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }, 220);
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    const trimmed = taskText.trim();
    if (!trimmed) return;

    const next = {
      id: Date.now(),
      text: trimmed,
      completed: false,
      completedAt: null,
      priority,
      dueDate: selectedDateKey,
      createdAt: new Date().toISOString(),
    };

    setTodos((prev) => [next, ...prev]);
    setTaskText('');
    setPriority('normal');
  };

  const toggleTodo = (id) => {
    setTodos((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextCompleted = !t.completed;
        return {
          ...t,
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : null,
        };
      })
    );
  };

  const deleteTodo = (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleHabitForSelectedDate = (habitId) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(selectedDateKey);
        const completedDates = exists
          ? h.completedDates.filter((d) => d !== selectedDateKey)
          : [...h.completedDates, selectedDateKey];
        const nextMap = { ...(h.completedAtMap || {}) };
        if (exists) {
          delete nextMap[selectedDateKey];
        } else {
          nextMap[selectedDateKey] = new Date().toISOString();
        }
        return { ...h, completedDates, completedAtMap: nextMap };
      })
    );
  };

  const formattedSelected = useMemo(() => {
    const [y, m, d] = selectedDateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }, [selectedDateKey]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
      {/* Tasks: first on mobile, right side on desktop */}
      <section className="nb-card order-1 lg:order-2 lg:col-span-6 flex flex-col min-h-[420px] lg:min-h-0">
        <div
          className="nb-card-header px-4 py-2.5 flex items-center justify-between gap-2 flex-wrap"
          style={{ background: 'var(--acc-blue)' }}
        >
          <div className="flex items-center gap-2">
            <h2 className="nb-card-title">
              Tasks — {selectedDateKey === todayKey ? 'Today' : formattedSelected}
            </h2>
            {selectedDateKey !== todayKey && (
              <button
                type="button"
                onClick={() => setSelectedDateKey(todayKey)}
                className="nb-btn py-0.5 px-2 text-[11px] inline-flex items-center gap-1"
              >
                <RotateCcw size={11} />
                Today
              </button>
            )}
          </div>

          <span className="nb-badge">
            {stats.remaining} left • {stats.pct}%
          </span>
        </div>

        <div className="p-4 flex flex-col gap-3 flex-1 min-h-0">
          {/* Progress bar reflecting current day's completion shade */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span style={{ color: 'var(--muted)' }}>
                {selectedDateKey === todayKey ? "Today's progress" : `${formattedSelected} progress`}
              </span>
              <span className="tabular-nums">
                {stats.completed}/{stats.total} completed ({stats.pct}%)
              </span>
            </div>
            <div
              className="w-full h-3 rounded-full overflow-hidden border"
              style={{
                background: 'var(--cell-empty)',
                borderColor: theme === 'dark' ? '#2b3139' : '#000000',
              }}
            >
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${stats.pct}%`,
                  background: 'var(--sim-red)',
                }}
              />
            </div>
          </div>

          {/* Quick-add task for selected day */}
          <form onSubmit={handleAddTask} className="flex gap-2">
            <input
              type="text"
              value={taskText}
              onChange={(e) => setTaskText(e.target.value)}
              placeholder={`Add task for ${selectedDateKey === todayKey ? 'today' : formattedSelected}...`}
              maxLength={80}
              className="nb-input flex-1 min-w-0"
              aria-label="Add task for selected day"
            />
            <button
              type="button"
              onClick={() => setPriority((p) => (p === 'high' ? 'normal' : 'high'))}
              className={`nb-btn px-2.5 flex items-center justify-center ${
                priority === 'high' ? 'primary' : ''
              }`}
              title={priority === 'high' ? 'High priority' : 'Normal priority'}
              aria-label="Toggle high priority"
            >
              <Flag size={14} />
            </button>
            <button type="submit" className="nb-btn primary flex items-center gap-1">
              <Plus size={14} />
              <span>Add</span>
            </button>
          </form>

          {/* Remaining + Completed Tasks List */}
          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-2 pr-1">
            {stats.total === 0 ? (
              <div
                className="min-h-[160px] flex flex-col items-center justify-center text-center p-6 rounded-xl border border-dashed"
                style={{ borderColor: 'var(--muted)', opacity: 0.75 }}
              >
                <p className="text-sm font-bold">No tasks scheduled for this day</p>
                <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                  Add a task above or create daily habits in To-Do &amp; Habits.
                </p>
              </div>
            ) : (
              <>
                {stats.remaining === 0 ? (
                  <div className="p-3 rounded-xl text-center">
                    <p className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                      All tasks completed (100%)!
                    </p>
                  </div>
                ) : (
                  <>
                    <p
                      className="text-[11px] font-bold uppercase tracking-wider"
                      style={{ color: 'var(--muted)' }}
                    >
                      Remaining ({stats.remaining})
                    </p>
                    {remainingTodos.map((todo) => {
                      const key = `todo-${todo.id}`;
                      const isCompleting = Boolean(transitioningKeys[key]);
                      return (
                        <div
                          key={key}
                          className={`nb-row px-3 py-2.5 flex items-center justify-between gap-3 transition-all duration-200 ${
                            isCompleting ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'
                          }`}
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <button
                              type="button"
                              onClick={() => animateToggle(key, () => toggleTodo(todo.id))}
                              aria-label={`Complete ${todo.text}`}
                              className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 habit-cell ${
                                isCompleting ? 'filled' : ''
                              }`}
                            >
                              {isCompleting && <Check size={14} strokeWidth={3} />}
                            </button>
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              {todo.priority === 'high' && (
                                <span
                                  className="inline-block w-2 h-2 rounded-full shrink-0"
                                  style={{ background: 'var(--sim-red)' }}
                                  title="High priority"
                                />
                              )}
                              <span
                                className={`text-sm font-semibold truncate ${
                                  isCompleting ? 'line-through' : ''
                                }`}
                              >
                                {todo.text}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="nb-badge">Task</span>
                            <button
                              type="button"
                              onClick={() => deleteTodo(todo.id)}
                              aria-label="Delete task"
                              className="p-1.5 rounded-md opacity-60 hover:opacity-100 transition-opacity"
                              style={{ color: 'var(--sim-red)' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {remainingHabits.map((habit) => {
                      const key = `habit-${habit.id}`;
                      const isCompleting = Boolean(transitioningKeys[key]);
                      return (
                        <div
                          key={key}
                          className={`nb-row px-3 py-2.5 flex items-center justify-between gap-3 transition-all duration-200 ${
                            isCompleting ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'
                          }`}
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <button
                              type="button"
                              onClick={() =>
                                animateToggle(key, () => toggleHabitForSelectedDate(habit.id))
                              }
                              aria-label={`Complete habit ${habit.name}`}
                              className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 habit-cell ${
                                isCompleting ? 'filled' : ''
                              }`}
                            >
                              {isCompleting && <Check size={14} strokeWidth={3} />}
                            </button>
                            <span
                              className={`text-sm font-semibold truncate ${
                                isCompleting ? 'line-through' : ''
                              }`}
                            >
                              {habit.name}
                            </span>
                          </div>

                          <span className="nb-badge shrink-0">Habit</span>
                        </div>
                      );
                    })}
                  </>
                )}

                {/* Always shown completed section with completion timestamps */}
                {stats.completed > 0 && (
                  <div className="pt-2 space-y-2">
                    <p
                      className="text-[11px] font-bold uppercase tracking-wider"
                      style={{ color: 'var(--muted)' }}
                    >
                      Completed ({stats.completed})
                    </p>

                    {completedTodos.map((todo) => {
                      const key = `done-todo-${todo.id}`;
                      const isRestoring = Boolean(transitioningKeys[key]);
                      const doneTime = formatCompletedAt(todo.completedAt);
                      return (
                        <div
                          key={key}
                          className={`nb-row px-3 py-2 flex items-center justify-between gap-3 transition-all duration-200 ${
                            isRestoring
                              ? 'opacity-0 -translate-y-1'
                              : 'opacity-80 translate-y-0'
                          }`}
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <button
                              type="button"
                              onClick={() => animateToggle(key, () => toggleTodo(todo.id))}
                              aria-label={`Mark ${todo.text} incomplete`}
                              className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 habit-cell ${
                                isRestoring ? '' : 'filled'
                              }`}
                            >
                              {!isRestoring && <Check size={14} strokeWidth={3} />}
                            </button>
                            <div className="min-w-0">
                              <p
                                className={`text-sm font-semibold truncate ${
                                  isRestoring ? '' : 'line-through'
                                }`}
                              >
                                {todo.text}
                              </p>
                              {doneTime && (
                                <p
                                  className="text-[11px] tabular-nums"
                                  style={{ color: 'var(--muted)' }}
                                >
                                  Completed {doneTime}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="nb-badge">Task</span>
                            <button
                              type="button"
                              onClick={() => deleteTodo(todo.id)}
                              aria-label="Delete task"
                              className="p-1.5 rounded-md opacity-60 hover:opacity-100 transition-opacity"
                              style={{ color: 'var(--sim-red)' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {completedHabits.map((habit) => {
                      const key = `done-habit-${habit.id}`;
                      const isRestoring = Boolean(transitioningKeys[key]);
                      const doneTime = formatCompletedAt(habit.completedAtMap?.[selectedDateKey]);
                      return (
                        <div
                          key={key}
                          className={`nb-row px-3 py-2 flex items-center justify-between gap-3 transition-all duration-200 ${
                            isRestoring
                              ? 'opacity-0 -translate-y-1'
                              : 'opacity-80 translate-y-0'
                          }`}
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <button
                              type="button"
                              onClick={() =>
                                animateToggle(key, () => toggleHabitForSelectedDate(habit.id))
                              }
                              aria-label={`Uncheck habit ${habit.name}`}
                              className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 habit-cell ${
                                isRestoring ? '' : 'filled'
                              }`}
                            >
                              {!isRestoring && <Check size={14} strokeWidth={3} />}
                            </button>
                            <div className="min-w-0">
                              <p
                                className={`text-sm font-semibold truncate ${
                                  isRestoring ? '' : 'line-through'
                                }`}
                              >
                                {habit.name}
                              </p>
                              {doneTime && (
                                <p
                                  className="text-[11px] tabular-nums"
                                  style={{ color: 'var(--muted)' }}
                                >
                                  Completed {doneTime}
                                </p>
                              )}
                            </div>
                          </div>
                          <span className="nb-badge shrink-0">Habit</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Month Calendar: second on mobile, left side on desktop */}
      <div className="order-2 lg:order-1 lg:col-span-6 flex flex-col min-h-0">
        <RadialMonthCalendar
          theme={theme}
          todos={todos}
          habits={habits}
          selectedDateKey={selectedDateKey}
          onSelectDate={setSelectedDateKey}
        />
      </div>
    </div>
  );
};

export default DashboardView;
