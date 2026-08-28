import React from 'react';
import { TabType } from '../types';

interface BottomNavBarProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentTab,
  onSelectTab,
}) => {
  return (
    <nav
      id="bottom-nav-bar"
      aria-label="Bottom Navigation"
      className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[92%] max-w-md z-50 flex justify-around items-center p-2 bg-surface-container/95 dark:bg-surface-container-highest/95 glass-nav rounded-full shadow-[0_10px_30px_rgba(230,230,250,0.5)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.5)] border border-surface-variant/30"
    >
      {/* Home Tab */}
      <button
        id="nav-tab-home"
        onClick={() => onSelectTab('home')}
        className={`flex flex-col items-center justify-center rounded-full py-2 transition-all duration-300 ease-out active:scale-90 ${
          currentTab === 'home'
            ? 'bg-primary-container dark:bg-primary text-on-primary-container dark:text-on-primary px-6 shadow-sm'
            : 'text-on-surface-variant dark:text-outline px-4 hover:bg-secondary-container/30'
        }`}
      >
        <span
          className={`material-symbols-outlined mb-0.5 text-[22px] ${
            currentTab === 'home' ? 'fill-1' : ''
          }`}
        >
          nights_stay
        </span>
        <span className="font-label-sm text-[11px] font-medium leading-none">Home</span>
      </button>

      {/* Write Tab */}
      <button
        id="nav-tab-write"
        onClick={() => onSelectTab('write')}
        className={`flex flex-col items-center justify-center rounded-full py-2 transition-all duration-300 ease-out active:scale-90 ${
          currentTab === 'write'
            ? 'bg-primary-container dark:bg-primary text-on-primary-container dark:text-on-primary px-6 shadow-sm'
            : 'text-on-surface-variant dark:text-outline px-4 hover:bg-secondary-container/30'
        }`}
      >
        <span
          className={`material-symbols-outlined mb-0.5 text-[22px] ${
            currentTab === 'write' ? 'fill-1' : ''
          }`}
        >
          edit_note
        </span>
        <span className="font-label-sm text-[11px] font-medium leading-none">Write</span>
      </button>

      {/* Pages Tab */}
      <button
        id="nav-tab-pages"
        onClick={() => onSelectTab('pages')}
        className={`flex flex-col items-center justify-center rounded-full py-2 transition-all duration-300 ease-out active:scale-90 ${
          currentTab === 'pages'
            ? 'bg-primary-container dark:bg-primary text-on-primary-container dark:text-on-primary px-6 shadow-sm'
            : 'text-on-surface-variant dark:text-outline px-4 hover:bg-secondary-container/30'
        }`}
      >
        <span
          className={`material-symbols-outlined mb-0.5 text-[22px] ${
            currentTab === 'pages' ? 'fill-1' : ''
          }`}
        >
          menu_book
        </span>
        <span className="font-label-sm text-[11px] font-medium leading-none">Pages</span>
      </button>

      {/* Insights Tab */}
      <button
        id="nav-tab-insights"
        onClick={() => onSelectTab('insights')}
        className={`flex flex-col items-center justify-center rounded-full py-2 transition-all duration-300 ease-out active:scale-90 ${
          currentTab === 'insights'
            ? 'bg-primary-container dark:bg-primary text-on-primary-container dark:text-on-primary px-6 shadow-sm'
            : 'text-on-surface-variant dark:text-outline px-4 hover:bg-secondary-container/30'
        }`}
      >
        <span
          className={`material-symbols-outlined mb-0.5 text-[22px] ${
            currentTab === 'insights' ? 'fill-1' : ''
          }`}
        >
          auto_graph
        </span>
        <span className="font-label-sm text-[11px] font-medium leading-none">Insights</span>
      </button>
    </nav>
  );
};
