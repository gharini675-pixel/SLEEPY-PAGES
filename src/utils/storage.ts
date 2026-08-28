import { JournalEntry, UserSettings } from '../types';
import { SEED_ENTRIES, DAILY_PROMPTS, MOOD_OPTIONS } from '../data/initialData';

const STORAGE_KEYS = {
  ENTRIES: 'sleepy_pages_entries_v2',
  SETTINGS: 'sleepy_pages_settings_v2',
  TODAY_MOOD: 'sleepy_pages_today_mood_v2',
  PROMPT_INDEX_OVERRIDE: 'sleepy_pages_prompt_override_v2',
  LAST_PROMPT_DATE: 'sleepy_pages_prompt_date_v2',
  INITIALIZED: 'sleepy_pages_initialized_v2',
};

export const DEFAULT_SETTINGS: UserSettings = {
  userName: 'Haru',
  reminderTime: '21:00',
  reminderEnabled: true,
  themeMode: 'light',
  notificationsEnabled: false,
  privacyPasscodeEnabled: false,
  passcode: null,
  soundEnabled: true,
};

export function getStoredEntries(): JournalEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ENTRIES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify([]));
      return [];
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse entries from localStorage', e);
    return [];
  }
}

export function saveStoredEntries(entries: JournalEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
  } catch (e) {
    console.error('Failed to save entries to localStorage', e);
  }
}

export function getStoredSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (e) {
    console.error('Failed to load settings', e);
    return DEFAULT_SETTINGS;
  }
}

export function saveStoredSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings', e);
  }
}

export function getTodayDateString(d: Date = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(dateInput: string | Date): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput.includes('T') ? dateInput : `${dateInput}T12:00:00`) : dateInput;
  if (isNaN(d.getTime())) return typeof dateInput === 'string' ? dateInput : 'Today';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatFullHeaderDate(d: Date = new Date()): string {
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).toUpperCase();
}

export function formatDisplayTime(d: Date = new Date()): string {
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function getTimeGreeting(d: Date = new Date(), userName?: string): { greeting: string; icon: string } {
  const nameSuffix = userName && userName.trim() ? `, ${userName.trim()}` : '';
  const hour = d.getHours();
  if (hour >= 5 && hour < 12) {
    return { greeting: `Good morning${nameSuffix} 🌅`, icon: 'wb_sunny' };
  }
  if (hour >= 12 && hour < 17) {
    return { greeting: `Good afternoon${nameSuffix} ☀️`, icon: 'light_mode' };
  }
  if (hour >= 17 && hour < 22) {
    return { greeting: `Good evening${nameSuffix} 🌙`, icon: 'nightlight' };
  }
  return { greeting: `Peaceful night${nameSuffix} 🌙`, icon: 'nights_stay' };
}

/**
 * Deterministic prompt for today, with support for session cycling
 */
export function getDailyReflectionPrompt(offset = 0): { prompt: string; index: number } {
  const todayStr = getTodayDateString();
  let baseIndex = 0;
  
  // Calculate deterministic day-of-year hash
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  
  baseIndex = (dayOfYear + offset) % DAILY_PROMPTS.length;
  if (baseIndex < 0) baseIndex += DAILY_PROMPTS.length;

  return {
    prompt: DAILY_PROMPTS[baseIndex],
    index: baseIndex,
  };
}

/**
 * Calculates current streak (consecutive days with at least 1 journal entry)
 */
export function calculateJournalStreak(entries: JournalEntry[]): number {
  if (!entries || entries.length === 0) return 0;

  // Extract all unique dates in YYYY-MM-DD sorted descending
  const uniqueDates = Array.from(new Set(entries.map((e) => e.date))).sort().reverse();
  if (uniqueDates.length === 0) return 0;

  const today = new Date();
  const todayStr = getTodayDateString(today);
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = getTodayDateString(yesterday);

  // If user hasn't journaled today or yesterday, streak is 0
  const hasToday = uniqueDates.includes(todayStr);
  const hasYesterday = uniqueDates.includes(yesterdayStr);

  if (!hasToday && !hasYesterday) {
    return 0;
  }

  let streak = 0;
  let checkDate = hasToday ? new Date(today) : new Date(yesterday);

  while (true) {
    const checkStr = getTodayDateString(checkDate);
    if (uniqueDates.includes(checkStr)) {
      streak++;
      // Move 1 day back
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Get distinct days user has journaled (for Stars / Constellation progress)
 */
export function getUniqueJournalingDays(entries: JournalEntry[]): string[] {
  return Array.from(new Set(entries.map((e) => e.date))).sort();
}

/**
 * Calculates insights: total entries, streak, common mood, tag frequencies, 7-day mood flow
 */
export function calculateInsights(entries: JournalEntry[]) {
  const totalEntries = entries.length;
  const currentStreak = calculateJournalStreak(entries);
  const uniqueDays = getUniqueJournalingDays(entries);

  // Most Common Mood
  const moodCounts: Record<string, number> = {};
  entries.forEach((e) => {
    if (e.mood) {
      moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1;
    }
  });

  let mostCommonMood = 'Peaceful';
  let highestMoodCount = 0;
  Object.entries(moodCounts).forEach(([mood, count]) => {
    if (count > highestMoodCount) {
      highestMoodCount = count;
      mostCommonMood = mood;
    }
  });

  // Tag counts
  const tagCounts: Record<string, number> = {};
  entries.forEach((e) => {
    if (e.tags && Array.isArray(e.tags)) {
      e.tags.forEach((tag) => {
        const cleaned = tag.trim();
        if (cleaned) {
          tagCounts[cleaned] = (tagCounts[cleaned] || 0) + 1;
        }
      });
    }
  });

  const sortedTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([tag, count]) => ({ tag, count }));

  // Past 7 Days Mood Flow
  const last7Days: { dayName: string; dateStr: string; score: number; moodName: string }[] = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = getTodayDateString(d);
    const dayName = dayNames[d.getDay()];

    // Find entries for this date
    const dayEntries = entries.filter((e) => e.date === dateStr);
    if (dayEntries.length > 0) {
      const latestMood = dayEntries[0].mood;
      const moodOption = MOOD_OPTIONS.find(
        (m) => m.label.toLowerCase() === latestMood.toLowerCase()
      );
      const score = moodOption ? moodOption.score : 4;
      last7Days.push({ dayName, dateStr, score, moodName: latestMood });
    } else {
      // Gentle baseline for empty days
      last7Days.push({ dayName, dateStr, score: 3.5, moodName: 'Neutral' });
    }
  }

  return {
    totalEntries,
    currentStreak,
    totalStars: uniqueDays.length,
    mostCommonMood,
    highestMoodCount,
    sortedTags,
    last7Days,
  };
}

export function exportJournalAsJSON(entries: JournalEntry[]): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(entries, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `sleepy_pages_journal_${getTodayDateString()}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function exportJournalAsTXT(entries: JournalEntry[]): void {
  let txt = `🌙 SLEEPY PAGES — JOURNAL EXPORT\n`;
  txt += `Generated on ${new Date().toLocaleString()}\n`;
  txt += `Total Entries: ${entries.length}\n`;
  txt += `========================================\n\n`;

  entries.forEach((entry, idx) => {
    txt += `[#${idx + 1}] ${entry.displayDate} at ${entry.displayTime || ''}\n`;
    txt += `Title: ${entry.title || 'Untitled'}\n`;
    txt += `Mood: ${entry.mood || 'Unspecified'}\n`;
    if (entry.tags && entry.tags.length > 0) {
      txt += `Tags: ${entry.tags.join(', ')}\n`;
    }
    if (entry.reflectionPrompt) {
      txt += `\nReflection Prompt: ${entry.reflectionPrompt}\n`;
      if (entry.reflectionAnswer) {
        txt += `Reflection Answer: ${entry.reflectionAnswer}\n`;
      }
    }
    txt += `\nJournal:\n${entry.content}\n`;
    txt += `----------------------------------------\n\n`;
  });

  const dataStr = 'data:text/plain;charset=utf-8,' + encodeURIComponent(txt);
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `sleepy_pages_journal_${getTodayDateString()}.txt`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
