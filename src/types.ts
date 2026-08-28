export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  displayDate: string; // e.g. "Oct 24, 2023"
  displayTime: string; // e.g. "10:45 PM"
  title: string;
  content: string;
  mood: string; // "Calm" | "Content" | "Restless" | "Happy" | "Tired" | "Excited" | "Grateful" | "Peaceful" | "Busy" | "Anxious"
  tags: string[];
  reflectionPrompt?: string;
  reflectionAnswer?: string;
  favorite?: boolean;
  decorativeIcon?: string;
  createdAt: number;
  updatedAt: number;
}

export interface UserSettings {
  userName: string;
  reminderTime: string; // e.g. "21:00"
  reminderEnabled: boolean;
  themeMode: 'system' | 'light' | 'dark';
  notificationsEnabled: boolean;
  privacyPasscodeEnabled: boolean;
  passcode: string | null;
  soundEnabled: boolean;
}

export type TabType = 'home' | 'write' | 'pages' | 'insights' | 'winddown';

export interface FilterState {
  searchQuery: string;
  mood: string | null;
  tag: string | null;
  date: string | null;
}

export interface MoodOption {
  id: string;
  label: string;
  icon: string; // Material Symbol name
  bgClass: string;
  textClass: string;
  score: number; // 1 to 5 for mood chart
}
