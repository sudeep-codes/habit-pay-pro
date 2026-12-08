import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Flag, Pencil, Check, X } from 'lucide-react';
import { getStorage, setStorage, STORAGE_KEYS, normalizeTodos, toLocalDateKey } from '../utils/storage';

const TodoPanel = () => {
  const [todos, setTodos] = useState(() => normalizeTodos(getStorage(STORAGE_KEYS.TODOS, [])));
  const [input, setInput] = useState('');
  const [priority, setPriority] = useState('normal');
  const [dueDate, setDueDate] = useState(() => toLocalDateKey());

  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editPriority, setEditPriority] = useState('normal');

  useEffect(() => {
    setStorage(STORAGE_KEYS.TODOS, todos);
  }, [todos]);

  const handleAdd = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const next = {
      id: Date.now(),
      text: trimmed,
      completed: false,
      completedAt: null,
      priority,
      dueDate: dueDate || toLocalDateKey(),
      createdAt: new Date().toISOString(),
    };

    setTodos((prev) => [next, ...prev]);
    setInput('');
    setPriority('normal');
  };

  const startEdit = (todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
    setEditDate(todo.dueDate);
    setEditPriority(todo.priority);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
    setEditDate('');
    setEditPriority('normal');
  };

  const saveEdit = (id) => {
    const trimmed = editText.trim();
    if (!trimmed) return;

    setTodos((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              text: trimmed,
              dueDate: editDate || item.dueDate,
              priority: editPriority,
            }
          : item
      )
    );
    cancelEdit();
  };

  const deleteTodo = (id) => {
    if (editingId === id) cancelEdit();
    setTodos((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <section className="nb-card flex flex-col h-full min-h-[460px] lg:min-h-0">
      <div
        className="nb-card-header px-4 py-2.5 flex items-center justify-between gap-2"
        style={{ background: 'var(--acc-blue)' }}
      >
        <h2 className="nb-card-title">To-Do List</h2>
        <span className="nb-badge">{todos.length} tasks</span>
      </div>

      <div className="p-4 flex flex-col gap-3 flex-1 min-h-0">
        <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Add a daily task..."
            maxLength={80}
            className="nb-input flex-1 min-w-[160px]"
            aria-label="New task"
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="nb-input tabular-nums text-xs"
            aria-label="Task date"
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

        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-2 pr-1">
          {todos.length === 0 ? (
            <div
              className="h-full min-h-[180px] flex flex-col items-center justify-center text-center p-6 rounded-xl border border-dashed"
              style={{ borderColor: 'var(--muted)', opacity: 0.65 }}
            >
              <p className="text-sm font-semibold">No tasks yet</p>
              <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                Add tasks here. Mark them complete from the Dashboard.
              </p>
            </div>
          ) : (
            todos.map((todo) => {
              const isEditing = editingId === todo.id;

              return (
                <div
                  key={todo.id}
                  className="nb-row px-3 py-2.5 flex items-center justify-between gap-2"
                >
                  {isEditing ? (
                    <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                      <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        maxLength={80}
                        className="nb-input flex-1 min-w-[140px] py-1 text-xs"
                        aria-label="Edit task text"
                      />
                      <input
                        type="date"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="nb-input tabular-nums py-1 text-xs"
                        aria-label="Edit task date"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditPriority((p) => (p === 'high' ? 'normal' : 'high'))
                        }
                        className={`nb-btn p-1.5 ${editPriority === 'high' ? 'primary' : ''}`}
                        title="Toggle priority"
                        aria-label="Toggle edit priority"
                      >
                        <Flag size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEdit(todo.id)}
                        className="nb-btn primary p-1.5"
                        aria-label="Save task"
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
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        {todo.priority === 'high' && (
                          <span
                            className="inline-block w-2 h-2 rounded-full shrink-0"
                            style={{ background: 'var(--sim-red)' }}
                            title="High priority"
                          />
                        )}
                        <span className="text-sm font-semibold truncate">{todo.text}</span>
                        <span
                          className="text-[11px] tabular-nums shrink-0"
                          style={{ color: 'var(--muted)' }}
                        >
                          {todo.dueDate}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(todo)}
                          aria-label={`Edit ${todo.text}`}
                          className="p-1.5 rounded-md opacity-70 hover:opacity-100 transition-opacity"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTodo(todo.id)}
                          aria-label={`Delete ${todo.text}`}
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

export default TodoPanel;
