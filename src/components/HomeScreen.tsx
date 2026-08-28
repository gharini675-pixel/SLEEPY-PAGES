import React from 'react';
import { JournalEntry, TabType } from '../types';
import { MOOD_OPTIONS } from '../data/initialData';
import { formatFullHeaderDate, getTimeGreeting } from '../utils/storage';

interface HomeScreenProps {
  entries: JournalEntry[];
  streak: number;
  selectedMood: string | null;
  onSelectMood: (mood: string) => void;
  todayPrompt: string;
  onCyclePrompt: () => void;
  onNavigateToWriteWithPrompt: (prompt?: string) => void;
  onSelectTab: (tab: TabType) => void;
  onOpenEntry: (entry: JournalEntry) => void;
  userName?: string;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  entries,
  streak,
  selectedMood,
  onSelectMood,
  todayPrompt,
  onCyclePrompt,
  onNavigateToWriteWithPrompt,
  onSelectTab,
  onOpenEntry,
  userName,
}) => {
  const now = new Date();
  const dateFormatted = formatFullHeaderDate(now);
  const { greeting, icon } = getTimeGreeting(now, userName);

  const recentEntries = entries.slice(0, 2);

  return (
    <main
      id="home-screen-canvas"
      className="w-full max-w-4xl mx-auto px-6 pt-6 pb-28 md:pb-16 flex flex-col gap-10 animate-[fadeIn_0.4s_ease-out]"
    >
      {/* Greeting Section */}
      <section id="home-greeting-section" className="flex flex-col items-start gap-2">
        <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
          {dateFormatted}
        </p>
        <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">
          {greeting}
        </h2>
        <div className="mt-2 w-16 h-16 rounded-full bg-primary-container/30 dark:bg-primary-container/20 flex items-center justify-center">
          <span className="material-symbols-outlined text-primary dark:text-primary-fixed text-[32px]">
            {icon}
          </span>
        </div>
      </section>

      {/* Primary CTA & Streak */}
      <section id="home-cta-section" className="flex flex-col items-center gap-3">
        <button
          id="btn-write-tonight-page"
          onClick={() => onNavigateToWriteWithPrompt()}
          className="w-full md:w-auto interactive-press bg-primary hover:bg-primary/90 text-on-primary rounded-full py-4 px-8 flex items-center justify-center gap-3 dreamy-shadow cursor-pointer font-label-md text-base md:text-lg shadow-lg hover:shadow-xl transition-all"
        >
          <span>Write Tonight’s Page ✍️</span>
          <span className="material-symbols-outlined text-[20px]">edit</span>
        </button>

        <div
          id="home-streak-badge"
          className="bg-secondary-container/60 dark:bg-secondary-container/30 text-on-secondary-container rounded-full px-5 py-2 font-label-sm text-label-sm flex items-center gap-2 shadow-xs"
        >
          <span className="material-symbols-outlined text-[18px]">hotel_class</span>
          <span>
            {streak > 0 ? `${streak} peaceful night${streak === 1 ? '' : 's'} ✨` : 'Start your peaceful streak ✨'}
          </span>
        </div>
      </section>

      {/* Bento Grid Layout */}
      <div id="home-bento-grid" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Reflection Card (Spans full width on mobile and desktop) */}
        <article
          id="home-reflection-card"
          className="col-span-1 md:col-span-2 rounded-2xl soft-gradient p-6 dreamy-shadow relative overflow-hidden group interactive-press cursor-pointer border border-tertiary-container/30"
          onClick={() => onNavigateToWriteWithPrompt(todayPrompt)}
        >
          {/* Decorative Stars */}
          <div className="absolute top-4 right-4 opacity-20 dark:opacity-30 pointer-events-none transition-transform duration-1000 group-hover:rotate-12">
            <svg fill="none" height="42" viewBox="0 0 40 40" width="42" xmlns="http://www.w3.org/2000/svg">
              <path
                className="text-tertiary dark:text-tertiary-fixed"
                d="M20 0L22.6823 15.6315L38.0423 11.7557L26.3177 24.3685L38.0423 37.0423L22.6823 23.3685L20 40L17.3177 23.3685L1.95774 37.0423L13.6823 24.3685L1.95774 11.7557L17.3177 15.6315L20 0Z"
                fill="currentColor"
              />
            </svg>
          </div>

          <div className="flex justify-between items-center mb-2">
            <h3 className="font-label-md text-label-md text-on-tertiary-container dark:text-tertiary-fixed font-semibold uppercase tracking-wider">
              Today’s Reflection
            </h3>
            <button
              id="btn-cycle-prompt"
              onClick={(e) => {
                e.stopPropagation();
                onCyclePrompt();
              }}
              title="Get another prompt"
              className="text-xs px-2.5 py-1 rounded-full bg-surface/60 dark:bg-surface-container/60 hover:bg-surface text-on-surface-variant flex items-center gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[14px]">refresh</span>
              <span>Another prompt</span>
            </button>
          </div>

          <p className="font-headline-md text-lg md:text-xl text-on-surface mb-5 pr-10 leading-relaxed italic">
            "{todayPrompt}"
          </p>

          <div className="bg-surface-container-lowest/70 dark:bg-surface-container-lowest/30 rounded-xl p-4 font-body-md text-on-surface-variant flex items-center justify-between border border-outline-variant/30">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-outline">draw</span>
              <span className="opacity-75 italic text-sm">Tap to reflect on tonight’s page...</span>
            </div>
            <span className="text-xs font-semibold text-primary dark:text-primary-fixed uppercase tracking-wider group-hover:translate-x-0.5 transition-transform">
              Write &rarr;
            </span>
          </div>
        </article>

        {/* Mood Check */}
        <article
          id="home-mood-card"
          className="bg-surface-container dark:bg-surface-container-low rounded-2xl p-6 dreamy-shadow flex flex-col justify-between border border-surface-variant/30"
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-label-md text-label-md text-on-surface-variant uppercase font-semibold tracking-wider">
              How are you feeling tonight?
            </h3>
            {selectedMood && (
              <span className="text-xs text-primary dark:text-primary-fixed font-medium">
                Saved: {selectedMood}
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {MOOD_OPTIONS.slice(0, 3).map((m) => {
              const isSelected = selectedMood?.toLowerCase() === m.label.toLowerCase();
              return (
                <button
                  key={m.id}
                  id={`home-mood-btn-${m.id}`}
                  onClick={() => onSelectMood(m.label)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-primary-container dark:bg-primary-container text-on-primary-container shadow-sm scale-105 ring-2 ring-primary/40'
                      : 'text-on-surface-variant hover:bg-surface hover:text-primary'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center interactive-press transition-colors ${
                      isSelected
                        ? 'bg-surface dark:bg-surface-container-lowest shadow-inner'
                        : 'bg-surface dark:bg-surface-container'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-[24px] ${m.textClass}`}>
                      {m.icon}
                    </span>
                  </div>
                  <span className="font-label-sm text-label-sm font-medium">{m.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-surface-variant/40 flex items-center justify-between text-xs text-on-surface-variant">
            <span>More moods in journal</span>
            <button
              onClick={() => onSelectTab('write')}
              className="text-primary dark:text-primary-fixed hover:underline font-medium"
            >
              Open Writer &rarr;
            </button>
          </div>
        </article>

        {/* Recent Entries */}
        <article
          id="home-recent-entries-card"
          className="bg-surface-container dark:bg-surface-container-low rounded-2xl p-6 dreamy-shadow flex flex-col gap-3 border border-surface-variant/30"
        >
          <div className="flex justify-between items-center mb-1">
            <h3 className="font-label-md text-label-md text-on-surface-variant uppercase font-semibold tracking-wider">
              Recent Entries
            </h3>
            <button
              id="btn-view-all-pages"
              onClick={() => onSelectTab('pages')}
              className="text-primary dark:text-primary-fixed text-sm hover:underline font-label-md font-medium cursor-pointer"
            >
              View All
            </button>
          </div>

          {recentEntries.length === 0 ? (
            <div className="py-6 text-center text-on-surface-variant/70 text-sm">
              <span className="material-symbols-outlined text-3xl mb-1 text-outline">
                auto_stories
              </span>
              <p>Your sanctuary is ready for your first thought.</p>
            </div>
          ) : (
            recentEntries.map((entry) => (
              <div
                key={entry.id}
                id={`home-recent-entry-${entry.id}`}
                onClick={() => onOpenEntry(entry)}
                className="bg-surface dark:bg-surface-container rounded-xl p-4 interactive-press cursor-pointer flex flex-col gap-1 border border-surface-variant/50 hover:border-primary/40 transition-colors shadow-xs"
              >
                <div className="flex justify-between items-center">
                  <span className="font-label-sm text-xs text-outline font-medium">
                    {entry.displayDate}
                  </span>
                  {entry.mood && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-surface-variant/60 text-on-surface-variant">
                      {entry.mood}
                    </span>
                  )}
                </div>
                <p className="font-body-md text-body-md text-on-surface truncate font-medium">
                  {entry.title || entry.content.slice(0, 45) || 'Untitled reflection...'}
                </p>
                <p className="text-xs text-on-surface-variant line-clamp-1 opacity-80">
                  {entry.content}
                </p>
              </div>
            ))
          )}
        </article>
      </div>

      {/* Cozy Bedtime Wind-down Banner */}
      <section
        id="home-winddown-banner"
        className="bg-surface-container-high dark:bg-surface-container rounded-2xl p-5 flex items-center justify-between gap-4 border border-surface-variant/40"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-[20px]">air</span>
          </div>
          <div>
            <h4 className="font-label-md text-sm font-semibold text-on-surface">Ready to unwind?</h4>
            <p className="text-xs text-on-surface-variant">Take a 2-minute mindful breathing moment before sleep.</p>
          </div>
        </div>
        <button
          id="btn-home-winddown"
          onClick={() => onSelectTab('winddown')}
          className="px-4 py-2 bg-surface hover:bg-surface-bright text-primary dark:text-primary-fixed rounded-full text-xs font-semibold whitespace-nowrap shadow-xs interactive-press cursor-pointer"
        >
          Begin Wind-Down
        </button>
      </section>
    </main>
  );
};
