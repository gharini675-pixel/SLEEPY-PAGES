import React, { useState } from 'react';
import { UserSettings, JournalEntry } from '../types';
import { exportJournalAsJSON, exportJournalAsTXT } from '../utils/storage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onUpdateSettings: (newSettings: UserSettings) => void;
  entries: JournalEntry[];
  onImportEntries: (entries: JournalEntry[]) => void;
  onResetData: () => void;
  onClearAllEntries?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  entries,
  onImportEntries,
  onResetData,
  onClearAllEntries,
}) => {
  const [nameInput, setNameInput] = useState(settings.userName || 'Haru');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [tempTime, setTempTime] = useState(settings.reminderTime || '21:00');
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [notificationStatus, setNotificationStatus] = useState<string>('');

  if (!isOpen) return null;

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setNameInput(newName);
    onUpdateSettings({
      ...settings,
      userName: newName,
    });
  };

  const handleToggleDarkMode = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isDark = e.target.checked;
    onUpdateSettings({
      ...settings,
      themeMode: isDark ? 'dark' : 'light',
    });
  };

  const handleSaveReminderTime = () => {
    onUpdateSettings({
      ...settings,
      reminderTime: tempTime,
      reminderEnabled: true,
    });
    setShowTimePicker(false);
  };

  const handleTogglePasscode = (e: React.ChangeEvent<HTMLInputElement>) => {
    const enabled = e.target.checked;
    if (enabled) {
      setShowPinSetup(true);
    } else {
      onUpdateSettings({
        ...settings,
        privacyPasscodeEnabled: false,
        passcode: null,
      });
    }
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.length !== 4 || !/^\d{4}$/.test(pinInput)) {
      setPinError('Please enter a 4-digit numeric passcode');
      return;
    }
    onUpdateSettings({
      ...settings,
      privacyPasscodeEnabled: true,
      passcode: pinInput,
    });
    setPinInput('');
    setPinError('');
    setShowPinSetup(false);
  };

  const handleRequestNotifications = async () => {
    if (!('Notification' in window)) {
      setNotificationStatus('Notifications are not supported in this browser environment.');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        onUpdateSettings({ ...settings, notificationsEnabled: true });
        setNotificationStatus('✨ Notifications enabled! You will receive gentle reminders.');
        new Notification('Sleepy Pages 🌙', {
          body: 'Your bedtime journal reminder is set. Sleep well tonight.',
        });
      } else {
        setNotificationStatus('Notification permission was declined or dismissed.');
      }
    } catch (err) {
      setNotificationStatus('Unable to request notification permission in current container.');
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const raw = event.target?.result as string;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          onImportEntries(parsed);
          alert(`Successfully imported ${parsed.length} journal pages! ✨`);
        } else {
          alert('Invalid journal JSON file format.');
        }
      } catch (err) {
        alert('Could not read or parse the JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  // Convert "21:00" to "9:00 PM"
  const formatTimeDisplay = (timeStr: string) => {
    if (!timeStr) return '9:00 PM';
    const [hoursStr, minsStr] = timeStr.split(':');
    let h = parseInt(hoursStr, 10);
    const m = minsStr || '00';
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return `${h}:${m} ${ampm}`;
  };

  return (
    <div
      id="settings-modal-backdrop"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 md:p-6 overflow-y-auto animate-[fadeIn_0.2s_ease-out]"
      onClick={onClose}
    >
      <div
        id="settings-modal-card"
        className="bg-surface dark:bg-surface-container-high text-on-surface rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl relative flex flex-col gap-6 border border-surface-variant/40 my-auto max-h-[90vh] overflow-y-auto animate-[scaleUp_0.2s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-start border-b border-surface-variant/40 pb-3">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline-lg text-2xl md:text-3xl text-on-surface font-bold">
              Settings
            </h2>
            <p className="font-body-md text-xs md:text-sm text-on-surface-variant">
              Customize your digital sanctuary.
            </p>
          </div>
          <button
            id="btn-close-settings"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined text-[24px]">close</span>
          </button>
        </div>

        {/* PROFILE GROUP */}
        <section className="flex flex-col gap-2">
          <h3 className="font-label-md text-xs text-on-surface-variant px-1 uppercase tracking-wider font-semibold">
            Profile
          </h3>
          <div className="bg-surface-container dark:bg-surface-container-low rounded-2xl p-4 shadow-2xs border border-surface-variant/30 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary-container/80 dark:bg-secondary-container text-secondary dark:text-secondary-fixed flex items-center justify-center font-bold text-base">
                {nameInput.slice(0, 1).toUpperCase() || 'H'}
              </div>
              <div className="flex flex-col">
                <span className="font-body-md text-sm font-medium text-on-surface">Your Name</span>
                <span className="font-label-sm text-xs text-on-surface-variant">Used in peaceful bedtime greetings</span>
              </div>
            </div>
            <input
              id="input-user-name"
              type="text"
              value={nameInput}
              onChange={handleNameChange}
              placeholder="e.g. Haru"
              className="px-3 py-1.5 rounded-xl bg-surface dark:bg-surface-container text-xs md:text-sm text-on-surface border border-outline-variant font-medium w-28 md:w-36 text-right focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </section>

        {/* PREFERENCES GROUP */}
        <section className="flex flex-col gap-2">
          <h3 className="font-label-md text-xs text-on-surface-variant px-1 uppercase tracking-wider font-semibold">
            Preferences
          </h3>
          <div className="bg-surface-container dark:bg-surface-container-low rounded-2xl flex flex-col shadow-2xs border border-surface-variant/30 overflow-hidden">
            {/* Daily Reminder */}
            <button
              id="btn-setting-reminder"
              onClick={() => setShowTimePicker(!showTimePicker)}
              className="flex items-center justify-between p-4 hover:bg-surface-variant/40 transition-colors text-left group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-container/60 dark:bg-primary-container text-primary dark:text-primary-fixed flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">notifications</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-body-md text-sm font-medium text-on-surface">Daily Reminder</span>
                  <span className="font-label-sm text-xs text-on-surface-variant">
                    {formatTimeDisplay(settings.reminderTime)}
                  </span>
                </div>
              </div>
              <span className="material-symbols-outlined text-outline-variant group-hover:text-primary transition-colors text-[20px]">
                chevron_right
              </span>
            </button>

            {/* Inline Reminder Time Picker */}
            {showTimePicker && (
              <div className="px-4 pb-4 pt-1 bg-surface-variant/20 border-t border-surface-variant/30 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <label className="text-xs text-on-surface-variant">Time:</label>
                  <input
                    id="input-reminder-time"
                    type="time"
                    value={tempTime}
                    onChange={(e) => setTempTime(e.target.value)}
                    className="p-1.5 rounded-lg bg-surface dark:bg-surface-container text-xs text-on-surface border border-outline-variant"
                  />
                </div>
                <button
                  id="btn-save-reminder-time"
                  onClick={handleSaveReminderTime}
                  className="px-3 py-1 bg-primary text-on-primary rounded-full text-xs font-semibold"
                >
                  Save Time
                </button>
              </div>
            )}

            <hr className="border-outline-variant/20 mx-4" />

            {/* Dark Mode Toggle */}
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary-container/60 dark:bg-secondary-container text-secondary dark:text-secondary-fixed flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">dark_mode</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-body-md text-sm font-medium text-on-surface">Dark Mode</span>
                  <span className="font-label-sm text-xs text-on-surface-variant">
                    {settings.themeMode === 'dark' ? 'Night atmosphere' : 'Day cream'}
                  </span>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  id="dark-mode-toggle"
                  type="checkbox"
                  checked={settings.themeMode === 'dark'}
                  onChange={handleToggleDarkMode}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-surface-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
              </label>
            </div>

            <hr className="border-outline-variant/20 mx-4" />

            {/* Notification Preferences */}
            <button
              id="btn-setting-notifications"
              onClick={handleRequestNotifications}
              className="flex items-center justify-between p-4 hover:bg-surface-variant/40 transition-colors text-left group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-tertiary-container/60 dark:bg-tertiary-container text-tertiary dark:text-tertiary-fixed flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">tune</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-body-md text-sm font-medium text-on-surface">
                    Notification Settings
                  </span>
                  <span className="font-label-sm text-xs text-on-surface-variant">
                    {settings.notificationsEnabled ? 'Enabled' : 'Click to test & enable'}
                  </span>
                </div>
              </div>
              <span className="material-symbols-outlined text-outline-variant group-hover:text-primary transition-colors text-[20px]">
                chevron_right
              </span>
            </button>

            {notificationStatus && (
              <div className="px-4 pb-3 text-xs text-primary dark:text-primary-fixed italic">
                {notificationStatus}
              </div>
            )}
          </div>
        </section>

        {/* PRIVACY & SECURITY GROUP */}
        <section className="flex flex-col gap-2">
          <h3 className="font-label-md text-xs text-on-surface-variant px-1 uppercase tracking-wider font-semibold">
            Privacy &amp; Security
          </h3>
          <div className="bg-surface-container dark:bg-surface-container-low rounded-2xl flex flex-col shadow-2xs border border-surface-variant/30 overflow-hidden">
            {/* Journal Privacy / Passcode Toggle */}
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-error-container/60 dark:bg-error-container text-on-error-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">lock</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-body-md text-sm font-medium text-on-surface">
                    Passcode Protection
                  </span>
                  <span className="font-label-sm text-xs text-on-surface-variant">
                    {settings.privacyPasscodeEnabled ? 'Lock enabled (4-digit PIN)' : 'Protect your entries'}
                  </span>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  id="privacy-toggle"
                  type="checkbox"
                  checked={settings.privacyPasscodeEnabled}
                  onChange={handleTogglePasscode}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-surface-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
              </label>
            </div>

            {/* PIN setup dialog */}
            {showPinSetup && (
              <form
                onSubmit={handleSavePin}
                className="p-4 bg-surface-variant/30 border-t border-surface-variant/40 flex flex-col gap-2"
              >
                <span className="text-xs font-semibold text-on-surface">Set 4-Digit Passcode</span>
                <div className="flex gap-2 items-center">
                  <input
                    id="input-pin-passcode"
                    type="password"
                    maxLength={4}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="4 digits"
                    className="p-2 rounded-xl bg-surface dark:bg-surface-container text-center tracking-widest text-base font-bold border border-outline-variant w-32"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold"
                  >
                    Set PIN
                  </button>
                </div>
                {pinError && <p className="text-xs text-error">{pinError}</p>}
              </form>
            )}
          </div>
        </section>

        {/* DATA & EXPORT GROUP */}
        <section className="flex flex-col gap-2">
          <h3 className="font-label-md text-xs text-on-surface-variant px-1 uppercase tracking-wider font-semibold">
            Data &amp; Backup
          </h3>
          <div className="bg-surface-container dark:bg-surface-container-low rounded-2xl p-4 shadow-2xs border border-surface-variant/30 flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                id="btn-export-json"
                onClick={() => exportJournalAsJSON(entries)}
                className="px-4 py-2 rounded-full bg-surface dark:bg-surface-container hover:bg-surface-container-high text-xs font-semibold flex items-center gap-1.5 border border-surface-variant/40"
              >
                <span className="material-symbols-outlined text-[16px]">download</span>
                <span>Export JSON</span>
              </button>

              <button
                id="btn-export-txt"
                onClick={() => exportJournalAsTXT(entries)}
                className="px-4 py-2 rounded-full bg-surface dark:bg-surface-container hover:bg-surface-container-high text-xs font-semibold flex items-center gap-1.5 border border-surface-variant/40"
              >
                <span className="material-symbols-outlined text-[16px]">description</span>
                <span>Export TXT</span>
              </button>

              <label className="px-4 py-2 rounded-full bg-surface dark:bg-surface-container hover:bg-surface-container-high text-xs font-semibold flex items-center gap-1.5 border border-surface-variant/40 cursor-pointer">
                <span className="material-symbols-outlined text-[16px]">upload_file</span>
                <span>Import Backup</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </label>
            </div>

            <div className="pt-2 border-t border-surface-variant/30 flex flex-col gap-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant">Manage entries:</span>
                <div className="flex items-center gap-3">
                  {entries.length > 0 && (
                    <button
                      id="btn-clear-all-pages"
                      onClick={() => {
                        if (window.confirm('Delete all journal pages? This gives you a fresh clean slate.')) {
                          if (onClearAllEntries) {
                            onClearAllEntries();
                          }
                        }
                      }}
                      className="text-xs text-error hover:underline font-medium"
                    >
                      Clear All ({entries.length})
                    </button>
                  )}
                  <button
                    id="btn-reset-sample-data"
                    onClick={() => {
                      if (window.confirm('Load the soothing sample pages for reference?')) {
                        onResetData();
                      }
                    }}
                    className="text-xs text-primary dark:text-primary-fixed hover:underline font-medium"
                  >
                    Load Sample Pages
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section className="text-center pt-2 text-xs text-on-surface-variant opacity-80">
          <p className="font-headline-md text-sm font-semibold text-primary dark:text-primary-fixed mb-0.5">
            Sleepy Pages v1.0
          </p>
          <p>A quiet digital sanctuary for peaceful bedtime reflections.</p>
        </section>
      </div>
    </div>
  );
};
