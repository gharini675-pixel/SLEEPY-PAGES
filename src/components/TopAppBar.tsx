import React from 'react';
import { TabType } from '../types';

interface TopAppBarProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  onOpenSettings: () => void;
  onOpenWindDown: () => void;
  streak: number;
  userName?: string;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  currentTab,
  onSelectTab,
  onOpenSettings,
  onOpenWindDown,
  streak,
  userName = 'Haru',
}) => {
  return (
    <>
      {/* Mobile TopAppBar */}
      <header
        id="top-app-bar"
        className="md:hidden sticky top-0 w-full bg-surface/90 dark:bg-surface-dim/90 backdrop-blur-md flex justify-between items-center px-6 py-3 z-40 transition-colors"
      >
        <button
          id="btn-winddown-top-mobile"
          aria-label="Night Wind-Down & Constellation"
          onClick={onOpenWindDown}
          title="Night Wind-Down"
          className="text-primary dark:text-primary-fixed hover:opacity-80 active:scale-95 transition-transform duration-200 p-2 rounded-full hover:bg-surface-container"
        >
          <span className="material-symbols-outlined text-[26px]">auto_awesome</span>
        </button>

        <button
          id="btn-logo-mobile"
          onClick={() => onSelectTab('home')}
          className="font-headline-md text-headline-md text-primary dark:text-primary-fixed font-bold tracking-tight hover:opacity-90 transition-opacity"
        >
          Sleepy Pages
        </button>

        <button
          id="btn-settings-top-mobile"
          aria-label="Settings & Profile"
          onClick={onOpenSettings}
          title={`Settings · ${userName}`}
          className="text-primary dark:text-primary-fixed hover:opacity-80 active:scale-95 transition-transform duration-200 p-1.5 rounded-full hover:bg-surface-container flex items-center gap-1"
        >
          <span className="material-symbols-outlined text-[26px]">account_circle</span>
        </button>
      </header>

      {/* Desktop TopAppBar */}
      <header
        id="desktop-top-bar"
        className="hidden md:flex sticky top-0 w-full bg-surface/90 dark:bg-surface-dim/90 backdrop-blur-md justify-between items-center px-10 py-4 z-40 border-b border-surface-variant/40"
      >
        <div className="flex items-center gap-3">
          <button
            id="btn-logo-desktop"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-2.5 text-primary dark:text-primary-fixed font-headline-md text-headline-md font-bold tracking-tight group"
          >
            <span className="material-symbols-outlined text-[28px] group-hover:rotate-12 transition-transform duration-300">
              auto_awesome
            </span>
            <span>Sleepy Pages</span>
          </button>
          {streak > 0 && (
            <span className="bg-secondary-container/60 dark:bg-secondary-container/40 text-on-secondary-container text-xs px-2.5 py-1 rounded-full font-medium flex items-center gap-1 ml-2">
              <span className="material-symbols-outlined text-[14px]">hotel_class</span>
              {streak} nights
            </span>
          )}
        </div>

        {/* Desktop Navigation Links */}
        <nav id="desktop-nav-links" className="flex gap-8 items-center">
          <button
            id="desktop-tab-home"
            onClick={() => onSelectTab('home')}
            className={`font-label-md text-label-md transition-all py-1 px-2 relative ${
              currentTab === 'home'
                ? 'text-primary dark:text-primary-fixed font-bold after:content-[\'\'] after:absolute after:-bottom-1 after:left-0 after:w-full after:h-[2px] after:bg-primary dark:after:bg-primary-fixed after:rounded-full'
                : 'text-on-surface-variant hover:text-primary transition-colors'
            }`}
          >
            Home
          </button>
          <button
            id="desktop-tab-write"
            onClick={() => onSelectTab('write')}
            className={`font-label-md text-label-md transition-all py-1 px-2 relative ${
              currentTab === 'write'
                ? 'text-primary dark:text-primary-fixed font-bold after:content-[\'\'] after:absolute after:-bottom-1 after:left-0 after:w-full after:h-[2px] after:bg-primary dark:after:bg-primary-fixed after:rounded-full'
                : 'text-on-surface-variant hover:text-primary transition-colors'
            }`}
          >
            Write
          </button>
          <button
            id="desktop-tab-pages"
            onClick={() => onSelectTab('pages')}
            className={`font-label-md text-label-md transition-all py-1 px-2 relative ${
              currentTab === 'pages'
                ? 'text-primary dark:text-primary-fixed font-bold after:content-[\'\'] after:absolute after:-bottom-1 after:left-0 after:w-full after:h-[2px] after:bg-primary dark:after:bg-primary-fixed after:rounded-full'
                : 'text-on-surface-variant hover:text-primary transition-colors'
            }`}
          >
            Pages
          </button>
          <button
            id="desktop-tab-insights"
            onClick={() => onSelectTab('insights')}
            className={`font-label-md text-label-md transition-all py-1 px-2 relative ${
              currentTab === 'insights'
                ? 'text-primary dark:text-primary-fixed font-bold after:content-[\'\'] after:absolute after:-bottom-1 after:left-0 after:w-full after:h-[2px] after:bg-primary dark:after:bg-primary-fixed after:rounded-full'
                : 'text-on-surface-variant hover:text-primary transition-colors'
            }`}
          >
            Insights
          </button>
          <button
            id="desktop-tab-winddown"
            onClick={() => onSelectTab('winddown')}
            className={`font-label-md text-label-md transition-all py-1 px-2 relative ${
              currentTab === 'winddown'
                ? 'text-primary dark:text-primary-fixed font-bold after:content-[\'\'] after:absolute after:-bottom-1 after:left-0 after:w-full after:h-[2px] after:bg-primary dark:after:bg-primary-fixed after:rounded-full'
                : 'text-on-surface-variant hover:text-primary transition-colors'
            }`}
          >
            Wind-Down 🌙
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <button
            id="btn-settings-desktop"
            aria-label="Settings"
            onClick={onOpenSettings}
            title={`Settings · ${userName}`}
            className="text-primary dark:text-primary-fixed hover:opacity-90 active:scale-95 transition-transform duration-200 flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container hover:bg-surface-container-high border border-surface-variant/40"
          >
            <span className="material-symbols-outlined text-[20px]">account_circle</span>
            <span className="text-xs font-semibold text-on-surface">{userName}</span>
          </button>
        </div>
      </header>
    </>
  );
};
