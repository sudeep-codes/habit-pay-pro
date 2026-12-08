export const STORAGE_KEYS = {
  THEME: 'habitpay_theme',
  TODOS: 'habitpay_todos',
  HABITS: 'habitpay_habits',
  PAYMENTS: 'habitpay_payments',
};

/**
 * Safely read and parse JSON from localStorage.
 * Validates array expectations when defaultValue is an array.
 */
export const getStorage = (key, defaultValue) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    const parsed = JSON.parse(raw);
    if (Array.isArray(defaultValue) && !Array.isArray(parsed)) {
      return defaultValue;
    }
    return parsed ?? defaultValue;
  } catch {
    return defaultValue;
  }
};

export const setStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
};

/**
 * Format a Date object as local YYYY-MM-DD.
 */
export const toLocalDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Normalize todo items so each carries a local YYYY-MM-DD `dueDate`.
 */
export const normalizeTodos = (raw) => {
  if (!Array.isArray(raw)) return [];
  const todayKey = toLocalDateKey();
  return raw
    .filter((item) => item && typeof item.text === 'string')
    .map((item) => {
      let fallbackDate = todayKey;
      if (item.createdAt) {
        const parsed = new Date(item.createdAt);
        if (!Number.isNaN(parsed.getTime())) {
          fallbackDate = toLocalDateKey(parsed);
        }
      }
      return {
        id: item.id ?? Date.now() + Math.random(),
        text: item.text,
        completed: Boolean(item.completed),
        completedAt:
          Boolean(item.completed) && typeof item.completedAt === 'string'
            ? item.completedAt
            : null,
        priority: item.priority === 'high' ? 'high' : 'normal',
        dueDate: typeof item.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.dueDate)
          ? item.dueDate
          : fallbackDate,
        createdAt: item.createdAt ?? new Date().toISOString(),
      };
    });
};

/**
 * Normalize habit items so each uses `completedDates: string[]`, `completedAtMap`, and `createdDate`.
 */
export const normalizeHabits = (raw) => {
  if (!Array.isArray(raw)) return [];
  const todayKey = toLocalDateKey();
  return raw
    .filter((item) => item && typeof item.name === 'string')
    .map((item) => {
      let createdDate = todayKey;
      if (item.createdAt) {
        const parsed = new Date(item.createdAt);
        if (!Number.isNaN(parsed.getTime())) {
          createdDate = toLocalDateKey(parsed);
        }
      }
      return {
        id: item.id ?? Date.now() + Math.random(),
        name: item.name,
        completedDates: Array.isArray(item.completedDates) ? item.completedDates : [],
        completedAtMap:
          item.completedAtMap && typeof item.completedAtMap === 'object'
            ? item.completedAtMap
            : {},
        createdAt: item.createdAt ?? new Date().toISOString(),
        createdDate,
      };
    });
};

/**
 * Format an ISO timestamp for displaying when a task/habit was completed.
 */
export const formatCompletedAt = (isoString) => {
  if (!isoString) return '';
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

/**
 * Compute completion stats (0-100%) for a specific YYYY-MM-DD date across todos & habits.
 */
export const getDayCompletionStats = (dateKey, todos, habits) => {
  const dayTodos = todos.filter((t) => t.dueDate === dateKey);
  const dayHabits = habits.filter(
    (h) => h.createdDate <= dateKey || h.completedDates.includes(dateKey)
  );

  const completedTodos = dayTodos.filter((t) => t.completed).length;
  const completedHabits = dayHabits.filter((h) => h.completedDates.includes(dateKey)).length;

  const total = dayTodos.length + dayHabits.length;
  const completed = completedTodos + completedHabits;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    completed,
    remaining: total - completed,
    pct,
    dayTodos,
    dayHabits,
  };
};

/**
 * Return cell fill and day-number text color based on 0-100 completion percentage and active theme.
 */
export const getCompletionShade = (pct, hasTasks, theme) => {
  const isDark = theme === 'dark';

  if (!hasTasks || pct <= 0) {
    return {
      fill: isDark ? '#22272d' : '#f1f5f9',
      text: isDark ? '#9aa1a8' : '#0f172a',
    };
  }
  if (pct < 25) {
    return {
      fill: isDark ? 'rgba(220, 38, 38, 0.2)' : 'rgba(253, 224, 71, 0.22)',
      text: isDark ? '#eceff1' : '#0f172a',
    };
  }
  if (pct < 50) {
    return {
      fill: isDark ? 'rgba(220, 38, 38, 0.4)' : 'rgba(253, 224, 71, 0.45)',
      text: isDark ? '#ffffff' : '#0f172a',
    };
  }
  if (pct < 75) {
    return {
      fill: isDark ? 'rgba(220, 38, 38, 0.62)' : 'rgba(253, 224, 71, 0.7)',
      text: isDark ? '#ffffff' : '#0f172a',
    };
  }
  if (pct < 100) {
    return {
      fill: isDark ? 'rgba(220, 38, 38, 0.82)' : 'rgba(253, 224, 71, 0.88)',
      text: isDark ? '#ffffff' : '#0f172a',
    };
  }
  return {
    fill: isDark ? '#DC2626' : '#FDE047',
    text: isDark ? '#ffffff' : '#0f172a',
  };
};
