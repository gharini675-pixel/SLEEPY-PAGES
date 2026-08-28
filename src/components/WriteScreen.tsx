import React, { useState, useEffect } from 'react';
import { JournalEntry, TabType } from '../types';
import { MOOD_OPTIONS, POPULAR_TAGS, DAILY_PROMPTS } from '../data/initialData';
import {
  formatFullHeaderDate,
  formatDisplayDate,
  formatDisplayTime,
  getTodayDateString,
} from '../utils/storage';
import { soundManager } from '../utils/audio';
import confetti from 'canvas-confetti';

interface WriteScreenProps {
  initialPrompt?: string;
  initialMood?: string | null;
  editingEntry?: JournalEntry | null;
  onSaveEntry: (entry: JournalEntry) => void;
  onCancelEdit?: () => void;
  onNavigateToTab: (tab: TabType) => void;
}

export const WriteScreen: React.FC<WriteScreenProps> = ({
  initialPrompt,
  initialMood,
  editingEntry,
  onSaveEntry,
  onCancelEdit,
  onNavigateToTab,
}) => {
  const [content, setContent] = useState(editingEntry ? editingEntry.content : '');
  const [title, setTitle] = useState(editingEntry ? editingEntry.title : '');
  const [selectedMood, setSelectedMood] = useState<string>(
    editingEntry ? editingEntry.mood : initialMood || 'Calm'
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    editingEntry ? editingEntry.tags || [] : ['Calm']
  );
  const [customTagInput, setCustomTagInput] = useState('');
  const [isAddingTag, setIsAddingTag] = useState(false);

  const [reflectionPrompt, setReflectionPrompt] = useState<string>(
    editingEntry?.reflectionPrompt || initialPrompt || ''
  );
  const [reflectionAnswer, setReflectionAnswer] = useState<string>(
    editingEntry?.reflectionAnswer || ''
  );
  const [isPromptOpen, setIsPromptOpen] = useState(Boolean(initialPrompt || editingEntry?.reflectionPrompt));

  const [validationError, setValidationError] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [savedEntryId, setSavedEntryId] = useState<string | null>(null);

  // Time display
  const now = editingEntry ? new Date(editingEntry.timestamp) : new Date();
  const dateFormatted = formatFullHeaderDate(now);
  const timeFormatted = formatDisplayTime(now);

  useEffect(() => {
    if (initialPrompt && !editingEntry) {
      setReflectionPrompt(initialPrompt);
      setIsPromptOpen(true);
    }
  }, [initialPrompt, editingEntry]);

  useEffect(() => {
    if (initialMood && !editingEntry) {
      setSelectedMood(initialMood);
    }
  }, [initialMood, editingEntry]);

  const handleToggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleAddCustomTag = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customTagInput.trim();
    if (clean && !selectedTags.includes(clean)) {
      setSelectedTags([...selectedTags, clean]);
    }
    setCustomTagInput('');
    setIsAddingTag(false);
  };

  const handleSave = () => {
    if (!content.trim() && !reflectionAnswer.trim()) {
      setValidationError('Please write down a few gentle thoughts before saving.');
      return;
    }
    setValidationError(null);

    // Auto-generate title if blank
    let finalTitle = title.trim();
    if (!finalTitle) {
      const firstLine = content.trim().split('\n')[0];
      finalTitle = firstLine.length > 40 ? firstLine.slice(0, 37) + '...' : firstLine || 'Nightly Reflection';
    }

    const currentTimestamp = editingEntry ? editingEntry.timestamp : Date.now();
    const entryDate = editingEntry ? editingEntry.date : getTodayDateString();

    const entryToSave: JournalEntry = {
      id: editingEntry ? editingEntry.id : `entry-${Date.now()}`,
      date: entryDate,
      timestamp: currentTimestamp,
      displayDate: editingEntry ? editingEntry.displayDate : formatDisplayDate(new Date()),
      displayTime: editingEntry ? editingEntry.displayTime : formatDisplayTime(new Date()),
      title: finalTitle,
      content: content.trim(),
      mood: selectedMood,
      tags: selectedTags.length > 0 ? selectedTags : ['Calm'],
      reflectionPrompt: reflectionPrompt || undefined,
      reflectionAnswer: reflectionAnswer.trim() || undefined,
      decorativeIcon: editingEntry?.decorativeIcon || getDecorativeIconForMood(selectedMood),
      createdAt: editingEntry ? editingEntry.createdAt : currentTimestamp,
      updatedAt: Date.now(),
    };

    onSaveEntry(entryToSave);
    setSavedEntryId(entryToSave.id);
    soundManager.playSoftChime();

    // Trigger soft sparkles
    try {
      confetti({
        particleCount: 30,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#b4c8e2', '#e6e6fa', '#fbdbde', '#d9e9ff'],
        disableForReducedMotion: true,
      });
    } catch (e) {}

    setShowSuccessModal(true);
  };

  function getDecorativeIconForMood(mood: string): string {
    const map: Record<string, string> = {
      calm: 'self_improvement',
      content: 'sentiment_satisfied',
      peaceful: 'nights_stay',
      grateful: 'favorite',
      happy: 'auto_awesome',
      excited: 'sparkles',
      restless: 'wb_twilight',
      tired: 'bedtime',
      anxious: 'cloud',
      busy: 'schedule',
    };
    return map[mood.toLowerCase()] || 'book';
  }

  return (
    <main
      id="write-screen-canvas"
      className="flex-grow w-full max-w-3xl mx-auto px-6 pt-6 pb-32 md:pb-16 flex flex-col gap-6 animate-[fadeIn_0.4s_ease-out]"
    >
      {/* Header: Date and time */}
      <section id="write-header-section" className="flex justify-between items-end border-b border-surface-variant/40 pb-4">
        <div className="flex flex-col gap-1 items-start">
          <time className="font-label-sm text-label-sm text-outline tracking-wider uppercase font-semibold">
            {dateFormatted}
          </time>
          <h2 className="font-headline-lg text-2xl md:text-3xl text-on-surface font-semibold">
            {editingEntry ? 'Edit Page' : timeFormatted}
          </h2>
        </div>
        {editingEntry && onCancelEdit && (
          <button
            id="btn-cancel-edit"
            onClick={onCancelEdit}
            className="text-xs px-3 py-1.5 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant transition-colors"
          >
            Cancel Edit
          </button>
        )}
      </section>

      {/* Mood Selector */}
      <section id="write-mood-section" className="flex flex-col gap-2.5">
        <h3 className="font-label-md text-label-md text-on-surface-variant font-medium">
          How are you feeling?
        </h3>
        <div className="flex flex-wrap gap-2">
          {MOOD_OPTIONS.map((m) => {
            const isSelected = selectedMood.toLowerCase() === m.label.toLowerCase();
            return (
              <button
                key={m.id}
                id={`write-mood-chip-${m.id}`}
                type="button"
                onClick={() => setSelectedMood(m.label)}
                className={`px-4 py-2 rounded-full font-label-sm text-xs md:text-sm flex items-center gap-1.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-primary-container dark:bg-primary text-on-primary-container dark:text-on-primary shadow-sm ring-1 ring-primary/30 scale-[1.03]'
                    : 'bg-surface-container dark:bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{m.icon}</span>
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Tags Selector */}
      <section id="write-tags-section" className="flex flex-col gap-2">
        <h3 className="font-label-md text-label-md text-on-surface-variant font-medium">
          Themes &amp; Tags
        </h3>
        <div className="flex flex-wrap gap-1.5 items-center">
          {POPULAR_TAGS.map((tag) => {
            const isSelected = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                id={`write-tag-${tag}`}
                type="button"
                onClick={() => handleToggleTag(tag)}
                className={`px-3 py-1 rounded-full text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-secondary-container/80 dark:bg-secondary-container text-on-secondary-container font-semibold'
                    : 'bg-surface-container dark:bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                #{tag}
              </button>
            );
          })}

          {/* Custom Tag Input */}
          {isAddingTag ? (
            <form onSubmit={handleAddCustomTag} className="inline-flex items-center">
              <input
                id="input-custom-tag"
                type="text"
                value={customTagInput}
                onChange={(e) => setCustomTagInput(e.target.value)}
                placeholder="Tag name..."
                autoFocus
                className="px-3 py-1 text-xs rounded-full bg-surface-container-high border border-primary/30 focus:outline-none w-24"
              />
              <button
                type="submit"
                className="ml-1 text-xs text-primary dark:text-primary-fixed font-bold"
              >
                Add
              </button>
            </form>
          ) : (
            <button
              id="btn-add-tag"
              type="button"
              onClick={() => setIsAddingTag(true)}
              className="px-2.5 py-1 rounded-full text-xs border border-dashed border-outline-variant text-outline hover:text-primary transition-colors flex items-center gap-0.5"
            >
              <span className="material-symbols-outlined text-[14px]">add</span>
              <span>Tag</span>
            </button>
          )}
        </div>
      </section>

      {/* Optional Title */}
      <section id="write-title-section" className="flex flex-col gap-1">
        <input
          id="input-entry-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title your page (optional)..."
          className="w-full bg-transparent border-b border-surface-variant/50 px-2 py-2 font-headline-md text-lg md:text-xl text-on-surface placeholder:text-outline-variant focus:outline-none focus:border-primary transition-colors"
        />
      </section>

      {/* Journal Textarea */}
      <section id="write-textarea-section" className="flex flex-col flex-grow relative group">
        <div className="absolute -top-3 -right-3 w-12 h-12 opacity-10 dark:opacity-20 pointer-events-none transition-opacity duration-500 group-focus-within:opacity-30">
          <svg className="text-tertiary w-full h-full" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
          </svg>
        </div>
        <textarea
          id="textarea-journal-content"
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (validationError) setValidationError(null);
          }}
          placeholder="Let your thoughts rest here..."
          className="w-full h-64 md:h-80 bg-surface-container-low dark:bg-surface-container-lowest/60 rounded-2xl p-5 font-body-lg text-body-md md:text-body-lg text-on-surface placeholder:text-outline-variant resize-none focus:outline-none focus:ring-1 focus:ring-primary-container transition-all shadow-inner leading-relaxed"
        />
      </section>

      {/* Prompts Toggle Accordion */}
      <section
        id="promptContainer"
        className="bg-surface-container dark:bg-surface-container-low rounded-2xl shadow-xs overflow-hidden transition-all duration-300 border border-surface-variant/30"
      >
        <button
          id="btn-toggle-prompts"
          type="button"
          onClick={() => setIsPromptOpen(!isPromptOpen)}
          className="w-full p-4 flex justify-between items-center text-left hover:bg-surface-container-high transition-colors focus:outline-none cursor-pointer"
        >
          <span className="font-label-md text-label-md text-on-surface flex items-center gap-3 font-medium">
            <span className="material-symbols-outlined text-tertiary">lightbulb</span>
            <span>{reflectionPrompt ? `Reflection: ${reflectionPrompt.slice(0, 35)}...` : 'Need a gentle push?'}</span>
          </span>
          <span
            className={`material-symbols-outlined text-outline transition-transform duration-300 ${
              isPromptOpen ? 'rotate-180' : ''
            }`}
          >
            expand_more
          </span>
        </button>

        {isPromptOpen && (
          <div id="promptContent" className="px-5 pb-5 pt-1 space-y-3">
            <div className="flex flex-col gap-2 pl-3 border-l-2 border-primary-container">
              {DAILY_PROMPTS.slice(0, 4).map((p, idx) => (
                <button
                  key={idx}
                  id={`btn-prompt-choice-${idx}`}
                  type="button"
                  onClick={() => setReflectionPrompt(p)}
                  className={`text-left font-body-md text-sm py-1 transition-colors cursor-pointer ${
                    reflectionPrompt === p
                      ? 'text-primary dark:text-primary-fixed font-semibold'
                      : 'text-on-surface-variant italic hover:text-primary'
                  }`}
                >
                  "{p}"
                </button>
              ))}
            </div>

            {reflectionPrompt && (
              <div className="mt-3 pt-2 border-t border-surface-variant/30">
                <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1">
                  Your Answer (Saved with entry)
                </label>
                <textarea
                  id="textarea-reflection-answer"
                  value={reflectionAnswer}
                  onChange={(e) => setReflectionAnswer(e.target.value)}
                  placeholder="A quiet thought in response..."
                  className="w-full h-20 bg-surface dark:bg-surface-container-lowest rounded-xl p-3 text-sm text-on-surface placeholder:text-outline-variant focus:outline-none focus:ring-1 focus:ring-primary-container"
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Validation Message */}
      {validationError && (
        <div
          id="write-validation-error"
          className="p-3 rounded-xl bg-error-container/40 text-on-error-container text-xs flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[16px]">info</span>
          <span>{validationError}</span>
        </div>
      )}

      {/* Save Button */}
      <section id="write-cta-section" className="flex justify-center mt-2">
        <button
          id="btn-save-page"
          type="button"
          onClick={handleSave}
          className="w-full md:w-auto px-10 py-4 rounded-full bg-primary text-on-primary font-label-md text-base shadow-[0_10px_20px_rgba(92,93,110,0.25)] hover:bg-primary/90 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px] fill-1">bookmark</span>
          <span>{editingEntry ? 'Update My Page' : 'Save My Page'}</span>
        </button>
      </section>

      {/* Peaceful Confirmation Modal */}
      {showSuccessModal && (
        <div
          id="save-confirmation-backdrop"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]"
        >
          <div
            id="save-confirmation-modal"
            className="bg-surface dark:bg-surface-container-high text-on-surface rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl flex flex-col items-center gap-4 border border-surface-variant/40 animate-[scaleUp_0.25s_ease-out]"
          >
            <div className="w-16 h-16 rounded-full bg-primary-container/40 dark:bg-primary-container/20 flex items-center justify-center text-primary dark:text-primary-fixed">
              <span className="material-symbols-outlined text-[36px]">nights_stay</span>
            </div>

            <h3 className="font-headline-md text-xl font-semibold">Page Saved ✨</h3>

            <p className="font-body-md text-on-surface-variant text-sm leading-relaxed">
              "Your thoughts are safe here. Sleep well 🌙"
            </p>

            <div className="w-full flex flex-col gap-2 mt-3">
              <button
                id="btn-modal-view-pages"
                onClick={() => {
                  setShowSuccessModal(false);
                  onNavigateToTab('pages');
                }}
                className="w-full py-3 rounded-full bg-primary text-on-primary font-medium text-sm hover:bg-primary/90 transition-colors"
              >
                View in My Pages
              </button>

              <button
                id="btn-modal-winddown"
                onClick={() => {
                  setShowSuccessModal(false);
                  onNavigateToTab('winddown');
                }}
                className="w-full py-2.5 rounded-full bg-surface-container hover:bg-surface-container-highest text-on-surface text-sm transition-colors flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">air</span>
                <span>2-Minute Wind-Down</span>
              </button>

              <button
                id="btn-modal-home"
                onClick={() => {
                  setShowSuccessModal(false);
                  onNavigateToTab('home');
                }}
                className="text-xs text-on-surface-variant hover:text-primary py-1"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
