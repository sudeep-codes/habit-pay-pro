// src/utils/storage.js
export const getStorage = (key, defaultValue) => {
  const stored = localStorage.getItem(key);
  try {
    return stored ? JSON.parse(stored) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
};

export const setStorage = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// VITE NEEDS THESE TO BE EXPLICITLY DEFINED
export const defaultExpenses = [];
export const defaultTodos = []; 
export const defaultHabits = [];