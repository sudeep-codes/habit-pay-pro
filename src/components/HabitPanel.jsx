import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Pencil, Check, X } from 'lucide-react';
import {
  getStorage,
  setStorage,
  STORAGE_KEYS,
  toLocalDateKey,
  normalizeHabits,
} from '../utils/storage';

const HabitPanel = () => {
  const [habits, setHabits] = useState(() =>
    normalizeHabits(getStorage(STORAGE_KEYS.HABITS, []))
  );
  const [habitName, setHabitName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    setStorage(STORAGE_KEYS.HABITS, habits);
  }, [habits]);

  const handleAddHabit = (e) => {
    e.preventDefault();
    const trimmed = habitName.trim();
    if (!trimmed) return;

    const next = {
      id: Date.now(),
      name: trimmed,
      completedDates: [],
      completedAtMap: {},
      createdAt: new Date().toISOString(),
      createdDate: toLocalDateKey(),
    };

    setHabits((prev) => [...prev, next]);
    setHabitName('');
  };

  const startEdit = (habit) => {
    setEditingId(habit.id);
    setEditName(habit.name);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName('');
  };

  const saveEdit = (id) => {
    const trimmed = editName.trim();
    if (!trimmed) return;

    setHabits((prev) =>
      prev.map((habit) => (habit.id === id ? { ...habit, name: trimmed } : habit))
    );
    cancelEdit();
  };

  const deleteHabit = (habitId) => {
    if (editingId === habitId) cancelEdit();
    setHabits((prev) => prev.filter((habit) => habit.id !== habitId));
  };

  return (
    <section className="nb-card flex flex-col h-full min-h-[460px] lg:min-h-0">
      <div
        className="nb-card-header px-4 py-2.5 flex items-center justify-between gap-2"
        style={{ background: 'var(--acc-green)' }}
      >
        <h2 className="nb-card-title">Habit Tracker</h2>
        <span className="nb-badge">{habits.length} habits</span>
      </div>

      <div className="p-4 flex flex-col gap-3 flex-1 min-h-0">
        <form onSubmit={handleAddHabit} className="flex gap-2">
          <input
            type="text"
            value={habitName}
            onChange={(e) => setHabitName(e.target.value)}
            placeholder="New daily habit (e.g. Read 20 mins)..."
            maxLength={45}
            className="nb-input flex-1 min-w-0"
            aria-label="New habit"
          />
          <button type="submit" className="nb-btn primary flex items-center gap-1">
            <Plus size={14} />
            <span>Add</span>
          </button>
        </form>

        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-2 pr-1">
          {habits.length === 0 ? (
            <div
              className="h-full min-h-[180px] flex flex-col items-center justify-center text-center p-6 rounded-xl border border-dashed"
              style={{ borderColor: 'var(--muted)', opacity: 0.65 }}
            >
              <p className="text-sm font-semibold">No habits tracked yet</p>
              <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                Add habits here. Check them off daily from the Dashboard.
              </p>
            </div>
          ) : (
            habits.map((habit) => {
              const isEditing = editingId === habit.id;

              return (
                <div
                  key={habit.id}
                  className="nb-row px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  {isEditing ? (
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        maxLength={45}
                        className="nb-input flex-1 min-w-0 py-1 text-xs"
                        aria-label="Edit habit name"
                      />
                      <button
                        type="button"
                        onClick={() => saveEdit(habit.id)}
                        className="nb-btn primary p-1.5"
                        aria-label="Save habit"
                      >
                        <Check size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="nb-btn p-1.5"
                        aria-label="Cancel edit"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold truncate">{habit.name}</p>
                        <p className="text-[11px] tabular-nums" style={{ color: 'var(--muted)' }}>
                          Since {habit.createdDate}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(habit)}
                          aria-label={`Edit ${habit.name}`}
                          className="p-1.5 rounded-md opacity-70 hover:opacity-100 transition-opacity"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteHabit(habit.id)}
                          aria-label={`Delete ${habit.name}`}
                          className="p-1.5 rounded-md opacity-60 hover:opacity-100 transition-opacity"
                          style={{ color: 'var(--sim-red)' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};

export default HabitPanel;
