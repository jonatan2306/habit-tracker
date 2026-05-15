import { useState, useEffect } from 'react';
import { getTodayStr } from '../utils/streakCalculator';

const STORAGE_KEY = 'habit-tracker-data';

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function useHabits() {
  const [habits, setHabits] = useState(() => loadFromStorage());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  }, [habits]);

  function addHabit(name, description, color, emoji, time, recurrence) {
    const habit = {
      id: crypto.randomUUID(),
      name: name.trim(),
      description: description.trim(),
      color,
      emoji: emoji || '',
      time: time || '',
      recurrence: recurrence || { type: 'daily', days: [0, 1, 2, 3, 4, 5, 6] },
      createdAt: getTodayStr(),
      completions: [],
    };
    setHabits(prev => [...prev, habit]);
  }

  function updateHabit(id, name, description, color, emoji, time, recurrence) {
    setHabits(prev =>
      prev.map(h => h.id !== id ? h : {
        ...h,
        name: name.trim(),
        description: description.trim(),
        color,
        emoji: emoji || '',
        time: time || '',
        recurrence: recurrence || { type: 'daily', days: [0, 1, 2, 3, 4, 5, 6] },
      })
    );
  }

  function deleteHabit(id) {
    setHabits(prev => prev.filter(h => h.id !== id));
  }

  function toggleCompletion(id, date) {
    const dateStr = date || getTodayStr();
    setHabits(prev =>
      prev.map(h => {
        if (h.id !== id) return h;
        const done = h.completions.includes(dateStr);
        return {
          ...h,
          completions: done
            ? h.completions.filter(d => d !== dateStr)
            : [...h.completions, dateStr],
        };
      })
    );
  }

  return { habits, addHabit, updateHabit, deleteHabit, toggleCompletion };
}
