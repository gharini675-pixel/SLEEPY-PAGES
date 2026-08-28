/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { JournalEntry, UserSettings, TabType } from './types';
import {
  getStoredEntries,
  saveStoredEntries,
  getStoredSettings,
  saveStoredSettings,
  calculateJournalStreak,
  getDailyReflectionPrompt,
} from './utils/storage';
import { SEED_ENTRIES } from './data/initialData';

import { TopAppBar } from './components/TopAppBar';
import { BottomNavBar } from './components/BottomNavBar';
import { HomeScreen } from './components/HomeScreen';
import { WriteScreen } from './components/WriteScreen';
import { PagesScreen } from './components/PagesScreen';
import { InsightsScreen } from './components/InsightsScreen';
import { WindDownScreen } from './components/WindDownScreen';
import { EntryDetailModal } from './components/EntryDetailModal';
import { SettingsModal } from './components/SettingsModal';
import { PasscodeLock } from './components/PasscodeLock';

export default function App() {
  const [entries, setEntries] = useState<JournalEntry[]>(() => getStoredEntries());
  const [settings, setSettings] = useState<UserSettings>(() => getStoredSettings());
  const [currentTab, setCurrentTab] = useState<TabType>('home');

  const [promptOffset, setPromptOffset] = useState<number>(0);
  const [selectedQuickMood, setSelectedQuickMood] = useState<string | null>(null);
  
  // Write Screen states
  const [writeInitialPrompt, setWriteInitialPrompt] = useState<string | undefined>(undefined);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);

  // Modals
  const [activeEntryDetail, setActiveEntryDetail] = useState<JournalEntry | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Passcode lock
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => !settings.privacyPasscodeEnabled);

  // Synchronize entries to storage
  useEffect(() => {
    saveStoredEntries(entries);
  }, [entries]);

  // Synchronize settings to storage & theme class
  useEffect(() => {
    saveStoredSettings(settings);

    if (settings.themeMode === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
  }, [settings]);

  // Dynamic Prompt for today
  const { prompt: todayPrompt } = useMemo(
    () => getDailyReflectionPrompt(promptOffset),
    [promptOffset]
  );

  // Dynamic Streak Calculation
  const streak = useMemo(() => calculateJournalStreak(entries), [entries]);

  // Handlers
  const handleSaveEntry = (newOrUpdatedEntry: JournalEntry) => {
    setEntries((prev) => {
      const existsIndex = prev.findIndex((e) => e.id === newOrUpdatedEntry.id);
      if (existsIndex >= 0) {
        const updated = [...prev];
        updated[existsIndex] = newOrUpdatedEntry;
        return updated;
      }
      return [newOrUpdatedEntry, ...prev];
    });

    setEditingEntry(null);
    setWriteInitialPrompt(undefined);
  };

  const handleDeleteEntry = (entryId: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== entryId));
    if (activeEntryDetail?.id === entryId) {
      setActiveEntryDetail(null);
    }
  };

  const handleEditEntryFromDetail = (entry: JournalEntry) => {
    setActiveEntryDetail(null);
    setEditingEntry(entry);
    setCurrentTab('write');
  };

  const handleNavigateToWriteWithPrompt = (prompt?: string) => {
    setEditingEntry(null);
    setWriteInitialPrompt(prompt || todayPrompt);
    setCurrentTab('write');
  };

  const handleResetData = () => {
    setEntries(SEED_ENTRIES);
    saveStoredEntries(SEED_ENTRIES);
    setIsSettingsOpen(false);
  };

  const handleClearAllEntries = () => {
    setEntries([]);
    saveStoredEntries([]);
    setIsSettingsOpen(false);
  };

  const handleImportEntries = (imported: JournalEntry[]) => {
    setEntries(imported);
    saveStoredEntries(imported);
  };

  // If passcode enabled and currently locked
  if (settings.privacyPasscodeEnabled && settings.passcode && !isUnlocked) {
    return (
      <PasscodeLock
        correctPin={settings.passcode}
        onUnlock={() => setIsUnlocked(true)}
      />
    );
  }

  return (
    <div
      id="app-root-container"
      className="min-h-screen bg-background text-on-background flex flex-col font-body-md transition-colors duration-300 relative selection:bg-primary-container selection:text-on-primary-container"
    >
      {/* Top App Bar */}
      <TopAppBar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          if (tab === 'write') {
            setEditingEntry(null);
          }
          setCurrentTab(tab);
        }}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenWindDown={() => setCurrentTab('winddown')}
        streak={streak}
        userName={settings.userName}
      />

      {/* Main View Transition */}
      <div className="flex-1 flex flex-col">
        {currentTab === 'home' && (
          <HomeScreen
            entries={entries}
            streak={streak}
            selectedMood={selectedQuickMood}
            onSelectMood={(mood) => {
              setSelectedQuickMood(mood);
              // Pre-select for next write session
            }}
            todayPrompt={todayPrompt}
            onCyclePrompt={() => setPromptOffset((prev) => prev + 1)}
            onNavigateToWriteWithPrompt={handleNavigateToWriteWithPrompt}
            onSelectTab={(tab) => {
              if (tab === 'write') setEditingEntry(null);
              setCurrentTab(tab);
            }}
            onOpenEntry={(entry) => setActiveEntryDetail(entry)}
            userName={settings.userName}
          />
        )}

        {currentTab === 'write' && (
          <WriteScreen
            initialPrompt={writeInitialPrompt}
            initialMood={selectedQuickMood}
            editingEntry={editingEntry}
            onSaveEntry={handleSaveEntry}
            onCancelEdit={() => {
              setEditingEntry(null);
              setCurrentTab('pages');
            }}
            onNavigateToTab={(tab) => setCurrentTab(tab)}
          />
        )}

        {currentTab === 'pages' && (
          <PagesScreen
            entries={entries}
            onOpenEntry={(entry) => setActiveEntryDetail(entry)}
            onNavigateToWrite={() => {
              setEditingEntry(null);
              setWriteInitialPrompt(undefined);
              setCurrentTab('write');
            }}
          />
        )}

        {currentTab === 'insights' && (
          <InsightsScreen
            entries={entries}
            onNavigateToWrite={() => {
              setEditingEntry(null);
              setWriteInitialPrompt(undefined);
              setCurrentTab('write');
            }}
          />
        )}

        {currentTab === 'winddown' && (
          <WindDownScreen
            onCompleteDay={() => {
              // Day closed
            }}
          />
        )}
      </div>

      {/* Mobile Floating Bottom Nav Bar */}
      <BottomNavBar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          if (tab === 'write') {
            setEditingEntry(null);
          }
          setCurrentTab(tab);
        }}
      />

      {/* Entry Detail Modal */}
      <EntryDetailModal
        entry={activeEntryDetail}
        onClose={() => setActiveEntryDetail(null)}
        onEdit={handleEditEntryFromDetail}
        onDelete={handleDeleteEntry}
      />

      {/* Settings & Digital Sanctuary Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={setSettings}
        entries={entries}
        onImportEntries={handleImportEntries}
        onResetData={handleResetData}
        onClearAllEntries={handleClearAllEntries}
      />
    </div>
  );
}
