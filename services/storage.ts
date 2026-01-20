import { DiaryEntry } from '../types';

const STORAGE_KEY = 'reflect_diary_entries';

export const getEntries = (): Record<string, DiaryEntry> => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : {};
};

export const getEntry = (date: string): DiaryEntry | null => {
  const entries = getEntries();
  return entries[date] || null;
};

export const saveEntry = (entry: DiaryEntry): void => {
  const entries = getEntries();
  entries[entry.date] = entry;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
};

export const deleteEntry = (date: string): void => {
  const entries = getEntries();
  delete entries[date];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
};

// Helper to calculate streaks and stats
export const getStats = () => {
  const entries = getEntries();
  const entryDates = Object.keys(entries).sort();
  const totalEntries = entryDates.length;
  
  // Calculate missed days in the current month
  const today = new Date();
  let missedDays = 0;
  const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  
  for (let d = new Date(currentMonthStart); d < today; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0];
    if (!entries[dateStr]) {
      missedDays++;
    }
  }

  return {
    totalEntries,
    missedDaysThisMonth: missedDays,
    lastEntryDate: entryDates.length > 0 ? entryDates[entryDates.length - 1] : null
  };
};