import React, { useState, useMemo } from 'react';
import { JournalEntry, FilterState, TabType } from '../types';
import { MOOD_OPTIONS, POPULAR_TAGS } from '../data/initialData';

interface PagesScreenProps {
  entries: JournalEntry[];
  onOpenEntry: (entry: JournalEntry) => void;
  onNavigateToWrite: () => void;
}

export const PagesScreen: React.FC<PagesScreenProps> = ({
  entries,
  onOpenEntry,
  onNavigateToWrite,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const [activeFilterDropdown, setActiveFilterDropdown] = useState<'date' | 'mood' | 'tag' | null>(null);
  const [displayCount, setDisplayCount] = useState(6);

  // Filter entries
  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      // Search query matching content, title, tags, or prompt
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesContent = entry.content.toLowerCase().includes(q);
        const matchesTitle = entry.title?.toLowerCase().includes(q);
        const matchesTags = entry.tags?.some((t) => t.toLowerCase().includes(q));
        const matchesPrompt = entry.reflectionPrompt?.toLowerCase().includes(q);
        if (!matchesContent && !matchesTitle && !matchesTags && !matchesPrompt) {
          return false;
        }
      }

      // Mood match
      if (selectedMood && entry.mood?.toLowerCase() !== selectedMood.toLowerCase()) {
        return false;
      }

      // Tag match
      if (selectedTag && !entry.tags?.some((t) => t.toLowerCase() === selectedTag.toLowerCase())) {
        return false;
      }

      // Date match
      if (selectedDate && entry.date !== selectedDate) {
        return false;
      }

      return true;
    });
  }, [entries, searchQuery, selectedMood, selectedTag, selectedDate]);

  const visibleEntries = filteredEntries.slice(0, displayCount);

  const hasActiveFilters = Boolean(searchQuery || selectedMood || selectedTag || selectedDate);

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedMood(null);
    setSelectedTag(null);
    setSelectedDate(null);
    setActiveFilterDropdown(null);
  };

  return (
    <main
      id="pages-screen-canvas"
      className="px-6 max-w-3xl mx-auto mt-6 pb-32 md:pb-16 animate-[fadeIn_0.4s_ease-out]"
    >
      {/* Header & Description */}
      <div className="mb-8 text-center">
        <h2 className="font-headline-lg-mobile text-2xl md:font-headline-lg md:text-3xl text-on-background mb-2 font-bold">
          My Pages
        </h2>
        <p className="font-body-md text-on-surface-variant text-sm md:text-base">
          A quiet archive of your nightly reflections.
        </p>

        {/* Search Input */}
        <div className="mt-5 max-w-md mx-auto relative">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
            search
          </span>
          <input
            id="input-pages-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your thoughts, tags, or memories..."
            className="w-full bg-surface-container dark:bg-surface-container-low pl-10 pr-10 py-2.5 rounded-full text-sm text-on-surface placeholder:text-outline-variant focus:outline-none focus:ring-1 focus:ring-primary border border-surface-variant/40"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface text-xs"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          )}
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2 justify-center mt-3">
          {/* Date Filter Button */}
          <div className="relative">
            <button
              id="filter-btn-date"
              type="button"
              onClick={() => setActiveFilterDropdown(activeFilterDropdown === 'date' ? null : 'date')}
              className={`rounded-full px-4 py-2 flex items-center gap-1.5 font-label-md text-xs md:text-sm transition-colors active:scale-95 cursor-pointer ${
                selectedDate
                  ? 'bg-primary-container dark:bg-primary text-on-primary-container dark:text-on-primary font-semibold'
                  : 'bg-surface-container-high dark:bg-surface-container hover:bg-surface-dim text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">calendar_month</span>
              <span>{selectedDate ? selectedDate : 'Date'}</span>
            </button>

            {activeFilterDropdown === 'date' && (
              <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-surface dark:bg-surface-container-high rounded-2xl p-4 shadow-xl border border-surface-variant z-30 flex flex-col gap-2 min-w-[200px]">
                <label className="text-xs font-semibold text-on-surface-variant">Filter by Date</label>
                <input
                  type="date"
                  value={selectedDate || ''}
                  onChange={(e) => {
                    setSelectedDate(e.target.value || null);
                    setActiveFilterDropdown(null);
                  }}
                  className="bg-surface-container p-2 rounded-xl text-xs text-on-surface border border-outline-variant"
                />
                {selectedDate && (
                  <button
                    onClick={() => {
                      setSelectedDate(null);
                      setActiveFilterDropdown(null);
                    }}
                    className="text-xs text-error hover:underline text-left mt-1"
                  >
                    Clear Date Filter
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Mood Filter Button */}
          <div className="relative">
            <button
              id="filter-btn-mood"
              type="button"
              onClick={() => setActiveFilterDropdown(activeFilterDropdown === 'mood' ? null : 'mood')}
              className={`rounded-full px-4 py-2 flex items-center gap-1.5 font-label-md text-xs md:text-sm transition-colors active:scale-95 cursor-pointer ${
                selectedMood
                  ? 'bg-primary-container dark:bg-primary text-on-primary-container dark:text-on-primary font-semibold'
                  : 'bg-surface-container-high dark:bg-surface-container hover:bg-surface-dim text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">mood</span>
              <span>{selectedMood ? selectedMood : 'Mood'}</span>
            </button>

            {activeFilterDropdown === 'mood' && (
              <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-surface dark:bg-surface-container-high rounded-2xl p-3 shadow-xl border border-surface-variant z-30 grid grid-cols-2 gap-1.5 w-60">
                {MOOD_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      setSelectedMood(selectedMood === m.label ? null : m.label);
                      setActiveFilterDropdown(null);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs text-left flex items-center gap-1.5 transition-colors ${
                      selectedMood === m.label
                        ? 'bg-primary text-on-primary font-bold'
                        : 'hover:bg-surface-container text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[14px]">{m.icon}</span>
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Tag Filter Button */}
          <div className="relative">
            <button
              id="filter-btn-tag"
              type="button"
              onClick={() => setActiveFilterDropdown(activeFilterDropdown === 'tag' ? null : 'tag')}
              className={`rounded-full px-4 py-2 flex items-center gap-1.5 font-label-md text-xs md:text-sm transition-colors active:scale-95 cursor-pointer ${
                selectedTag
                  ? 'bg-primary-container dark:bg-primary text-on-primary-container dark:text-on-primary font-semibold'
                  : 'bg-surface-container-high dark:bg-surface-container hover:bg-surface-dim text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">label</span>
              <span>{selectedTag ? `#${selectedTag}` : 'Tag'}</span>
            </button>

            {activeFilterDropdown === 'tag' && (
              <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-surface dark:bg-surface-container-high rounded-2xl p-3 shadow-xl border border-surface-variant z-30 flex flex-wrap gap-1.5 w-64 max-h-48 overflow-y-auto">
                {POPULAR_TAGS.map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setSelectedTag(selectedTag === t ? null : t);
                      setActiveFilterDropdown(null);
                    }}
                    className={`px-2.5 py-1 rounded-full text-xs transition-colors ${
                      selectedTag === t
                        ? 'bg-secondary-container text-on-secondary-container font-bold'
                        : 'bg-surface-container hover:bg-surface-container-highest text-on-surface'
                    }`}
                  >
                    #{t}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Clear Filters pill if active */}
          {hasActiveFilters && (
            <button
              id="btn-clear-all-filters"
              onClick={clearAllFilters}
              className="rounded-full px-3 py-2 text-xs text-error hover:bg-error-container/30 flex items-center gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[14px]">filter_alt_off</span>
              <span>Clear</span>
            </button>
          )}
        </div>

        {/* Results summary if filtered */}
        {hasActiveFilters && (
          <p className="text-xs text-on-surface-variant mt-2">
            Showing {filteredEntries.length} reflection{filteredEntries.length === 1 ? '' : 's'}
          </p>
        )}
      </div>

      {/* Journal Feed (List of Cards) */}
      <div id="pages-journal-feed" className="space-y-6">
        {filteredEntries.length === 0 ? (
          <div
            id="pages-empty-state"
            className="p-12 text-center bg-surface-container/60 dark:bg-surface-container-low rounded-3xl border border-surface-variant/40 flex flex-col items-center gap-3"
          >
            <div className="w-16 h-16 rounded-full bg-primary-container/30 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-3xl">auto_stories</span>
            </div>
            <h3 className="font-headline-md text-lg font-semibold text-on-surface">
              {hasActiveFilters ? 'No matching pages found' : 'No reflections yet'}
            </h3>
            <p className="font-body-md text-xs md:text-sm text-on-surface-variant max-w-sm">
              {hasActiveFilters
                ? 'Try adjusting or clearing your filters to see more of your nightly journal.'
                : 'Write your thoughts tonight to begin building your peaceful bedtime sanctuary.'}
            </p>
            {hasActiveFilters ? (
              <button
                onClick={clearAllFilters}
                className="mt-2 px-5 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-xs font-semibold"
              >
                Clear all filters
              </button>
            ) : (
              <button
                onClick={onNavigateToWrite}
                className="mt-2 px-6 py-2.5 rounded-full bg-primary text-on-primary text-xs font-semibold shadow-sm"
              >
                Write Tonight’s Page ✍️
              </button>
            )}
          </div>
        ) : (
          visibleEntries.map((entry) => {
            const moodOpt = MOOD_OPTIONS.find(
              (m) => m.label.toLowerCase() === entry.mood?.toLowerCase()
            );

            return (
              <article
                key={entry.id}
                id={`journal-page-card-${entry.id}`}
                onClick={() => onOpenEntry(entry)}
                className="journal-card-gradient rounded-2xl p-6 soft-shadow transition-transform active:scale-[0.99] cursor-pointer relative overflow-hidden group border border-surface-variant/40 hover:border-primary/40"
              >
                {/* Header: Date + Mood Badge */}
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[18px]">nights_stay</span>
                    <span className="font-label-md text-xs md:text-sm font-medium">
                      {entry.displayDate}
                    </span>
                    {entry.displayTime && (
                      <span className="text-[11px] text-outline">· {entry.displayTime}</span>
                    )}
                  </div>

                  {entry.mood && (
                    <div
                      className={`px-3 py-1 rounded-full font-label-sm text-xs flex items-center gap-1.5 shadow-2xs ${
                        moodOpt ? moodOpt.bgClass : 'bg-tertiary-container/30 text-on-tertiary-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {moodOpt?.icon || 'spa'}
                      </span>
                      <span>{entry.mood}</span>
                    </div>
                  )}
                </div>

                {/* Title */}
                <h3 className="font-headline-md text-xl text-on-background mb-2 group-hover:text-primary transition-colors font-semibold leading-snug">
                  {entry.title || 'Nightly Reflection'}
                </h3>

                {/* Reflection Prompt Preview */}
                {entry.reflectionPrompt && (
                  <p className="text-xs italic text-primary dark:text-primary-fixed mb-1.5 opacity-90">
                    "{entry.reflectionPrompt}"
                  </p>
                )}

                {/* Preview text */}
                <p className="font-body-md text-sm md:text-base text-on-surface-variant line-clamp-3 leading-relaxed">
                  {entry.content}
                </p>

                {/* Tags bottom row */}
                {entry.tags && entry.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-4">
                    {entry.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[11px] px-2 py-0.5 rounded-full bg-surface-container/80 text-on-surface-variant"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}

                {/* Decorative watermark icon */}
                <span className="material-symbols-outlined absolute -bottom-4 -right-4 text-[90px] text-primary/5 dark:text-primary/10 select-none pointer-events-none group-hover:scale-110 transition-transform duration-500">
                  {entry.decorativeIcon || 'book'}
                </span>
              </article>
            );
          })
        )}

        {/* Load More Button */}
        {filteredEntries.length > displayCount && (
          <div className="flex justify-center pt-3">
            <button
              id="btn-load-more-pages"
              onClick={() => setDisplayCount((prev) => prev + 6)}
              className="px-8 py-3 bg-surface-container-high dark:bg-surface-container hover:bg-surface-dim text-on-surface rounded-full font-label-md text-xs md:text-sm transition-all active:scale-95 soft-shadow cursor-pointer font-medium"
            >
              Load older pages ({filteredEntries.length - displayCount} remaining)
            </button>
          </div>
        )}
      </div>
    </main>
  );
};
