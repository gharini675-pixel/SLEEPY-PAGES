import React, { useState } from 'react';
import { JournalEntry } from '../types';
import { calculateInsights } from '../utils/storage';
import { MOOD_OPTIONS } from '../data/initialData';

interface InsightsScreenProps {
  entries: JournalEntry[];
  onNavigateToWrite: () => void;
}

export const InsightsScreen: React.FC<InsightsScreenProps> = ({
  entries,
  onNavigateToWrite,
}) => {
  const [chartView, setChartView] = useState<'7days' | 'constellation'>('7days');
  const insights = calculateInsights(entries);

  const moodOpt = MOOD_OPTIONS.find(
    (m) => m.label.toLowerCase() === insights.mostCommonMood.toLowerCase()
  );

  // SVG Chart path calculation for 7 days
  // 500 wide, 150 high; points from score 1 to 5 mapping to Y: 130 to 20
  const points = insights.last7Days.map((d, index) => {
    const x = (index / (insights.last7Days.length - 1)) * 480 + 10;
    // Map score (1 to 5) to Y coordinate: score 1 -> 130, score 5 -> 25
    const y = 135 - ((d.score - 1) / 4) * 110;
    return { x, y, day: d.dayName, score: d.score, mood: d.moodName };
  });

  // Build a smooth cubic bezier SVG path
  let pathD = `M ${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const cp1x = curr.x + (next.x - curr.x) / 2;
    const cp1y = curr.y;
    const cp2x = curr.x + (next.x - curr.x) / 2;
    const cp2y = next.y;
    pathD += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${next.x},${next.y}`;
  }

  return (
    <main
      id="insights-screen-canvas"
      className="max-w-5xl mx-auto px-6 pt-6 pb-32 md:pb-16 animate-[fadeIn_0.4s_ease-out]"
    >
      {/* Header */}
      <header className="mb-8 text-left md:text-center">
        <h2 className="font-headline-lg-mobile md:font-headline-lg text-2xl md:text-3xl text-on-background mb-2 font-bold">
          Your Gentle Rhythms
        </h2>
        <p className="font-body-md text-sm md:text-base text-on-surface-variant max-w-2xl mx-auto">
          A quiet reflection on your recent sleep and journaling patterns.
        </p>
      </header>

      {entries.length === 0 ? (
        <div
          id="insights-empty-state"
          className="bg-surface-container-low dark:bg-surface-container rounded-3xl p-12 text-center border border-surface-variant/40 flex flex-col items-center gap-4 max-w-md mx-auto"
        >
          <div className="w-16 h-16 rounded-full bg-tertiary-container/40 flex items-center justify-center text-tertiary">
            <span className="material-symbols-outlined text-3xl">auto_graph</span>
          </div>
          <h3 className="font-headline-md text-lg font-semibold text-on-surface">
            Keep writing — your insights will appear here ✨
          </h3>
          <p className="text-xs md:text-sm text-on-surface-variant">
            As you save your nightly reflections, gentle patterns and streaks will emerge to guide your rest.
          </p>
          <button
            onClick={onNavigateToWrite}
            className="mt-2 px-6 py-2.5 rounded-full bg-primary text-on-primary text-xs font-semibold"
          >
            Write Tonight’s Page ✍️
          </button>
        </div>
      ) : (
        /* Bento Grid Layout */
        <div id="insights-bento-grid" className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Streak Card */}
          <div
            id="insights-streak-card"
            className="md:col-span-4 bg-surface-container-low dark:bg-surface-container rounded-2xl p-6 soft-card sparkle-bg relative overflow-hidden flex flex-col justify-center items-center text-center border border-surface-variant/30"
          >
            <span
              className="material-symbols-outlined text-secondary text-5xl mb-2 fill-1"
            >
              local_fire_department
            </span>
            <h3 className="font-label-sm text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold">
              Current Streak
            </h3>
            <p className="font-headline-lg-mobile md:font-headline-lg text-2xl md:text-3xl text-primary dark:text-primary-fixed font-bold">
              {insights.currentStreak} Day{insights.currentStreak === 1 ? '' : 's'}
            </p>
            <span className="text-[11px] text-on-surface-variant mt-1">
              {insights.totalStars} total star{insights.totalStars === 1 ? '' : 's'} in sky ⭐
            </span>
          </div>

          {/* Total Entries Card */}
          <div
            id="insights-total-entries-card"
            className="md:col-span-4 bg-primary-container dark:bg-primary-container/40 rounded-2xl p-6 soft-card flex flex-col justify-center items-center text-center border border-primary/20"
          >
            <span className="material-symbols-outlined text-primary dark:text-primary-fixed text-5xl mb-2">
              menu_book
            </span>
            <h3 className="font-label-sm text-xs uppercase tracking-wider text-on-primary-container dark:text-primary-fixed mb-1 font-semibold">
              Total Entries
            </h3>
            <p className="font-headline-lg-mobile md:font-headline-lg text-2xl md:text-3xl text-on-primary-container dark:text-primary-fixed font-bold">
              {insights.totalEntries}
            </p>
            <span className="text-[11px] text-on-primary-container/80 dark:text-primary-fixed/80 mt-1">
              Pages in sanctuary
            </span>
          </div>

          {/* Common Mood Card */}
          <div
            id="insights-common-mood-card"
            className="md:col-span-4 bg-tertiary-container dark:bg-tertiary-container/40 rounded-2xl p-6 soft-card flex flex-col justify-center items-center text-center border border-tertiary/20"
          >
            <span className="material-symbols-outlined text-tertiary dark:text-tertiary-fixed text-5xl mb-2 fill-1">
              {moodOpt?.icon || 'self_improvement'}
            </span>
            <h3 className="font-label-sm text-xs uppercase tracking-wider text-on-tertiary-container dark:text-tertiary-fixed mb-1 font-semibold">
              Most Common Mood
            </h3>
            <p className="font-headline-md text-xl md:text-2xl text-on-tertiary-container dark:text-tertiary-fixed font-bold">
              {insights.mostCommonMood}
            </p>
            <span className="text-[11px] text-on-tertiary-container/80 dark:text-tertiary-fixed/80 mt-1">
              {insights.highestMoodCount} reflection{insights.highestMoodCount === 1 ? '' : 's'}
            </span>
          </div>

          {/* Soft Trend Chart (Curvy Line Graph) */}
          <div
            id="insights-trend-chart-card"
            className="md:col-span-8 bg-surface-bright dark:bg-surface-container-low border border-surface-variant rounded-2xl p-6 soft-card relative"
          >
            <div className="flex justify-between items-end mb-3">
              <div>
                <h3 className="font-headline-md text-lg md:text-xl text-on-background font-semibold">
                  Mood Flow
                </h3>
                <p className="font-body-md text-on-surface-variant text-xs">Past 7 days</p>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setChartView('7days')}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    chartView === '7days'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  Trend Curve
                </button>
                <button
                  onClick={() => setChartView('constellation')}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors flex items-center gap-1 ${
                    chartView === 'constellation'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  <span>Night Sky ⭐</span>
                </button>
              </div>
            </div>

            {chartView === '7days' ? (
              /* Gentle SVG Curve */
              <div className="w-full mt-4 pt-4 relative">
                {/* Soft Background Grid Lines */}
                <div className="absolute inset-0 flex flex-col justify-between pt-6 pb-6 pointer-events-none opacity-20">
                  <div className="border-b border-outline-variant w-full h-0"></div>
                  <div className="border-b border-outline-variant w-full h-0"></div>
                  <div className="border-b border-outline-variant w-full h-0"></div>
                </div>

                <svg
                  className="w-full h-36 md:h-44 overflow-visible"
                  preserveAspectRatio="none"
                  viewBox="0 0 500 150"
                >
                  <defs>
                    <linearGradient id="chartGradient" x1="0" x2="1" y1="0" y2="0">
                      <stop offset="0%" stopColor="#b4c8e2" />
                      <stop offset="50%" stopColor="#e6e6fa" />
                      <stop offset="100%" stopColor="#fbdbde" />
                    </linearGradient>
                    <filter height="140%" id="softGlow" width="140%" x="-20%" y="-20%">
                      <feGaussianBlur result="blur" stdDeviation="4" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>

                  {/* Curvy Line */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="url(#chartGradient)"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#softGlow)"
                  />

                  {/* Data Points */}
                  {points.map((pt, i) => (
                    <g key={i} className="group cursor-pointer">
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="5"
                        className="fill-primary dark:fill-primary-fixed stroke-surface stroke-2 transition-transform duration-200 group-hover:r-7"
                      />
                      <title>{`${pt.day}: ${pt.mood}`}</title>
                    </g>
                  ))}
                </svg>

                {/* X Axis Labels */}
                <div className="flex justify-between w-full mt-3 font-label-sm text-xs text-outline px-1">
                  {insights.last7Days.map((d, i) => (
                    <span key={i} className="font-medium">
                      {d.dayName}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              /* Constellation / Night Sky View */
              <div className="w-full bg-surface-container-lowest dark:bg-[#0f0e17] rounded-2xl p-4 my-2 border border-primary/20 relative overflow-hidden">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-semibold text-primary dark:text-primary-fixed flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">stars</span>
                    Your Bedtime Constellation
                  </span>
                  <span className="text-xs text-outline">
                    {insights.totalStars} star{insights.totalStars === 1 ? '' : 's'} earned
                  </span>
                </div>

                <div className="h-36 md:h-44 relative flex items-center justify-center">
                  {/* Night sky star field */}
                  <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#b4c8e2_1px,transparent_1px)] [background-size:16px_16px]"></div>

                  {/* Star nodes */}
                  <div className="relative z-10 flex flex-wrap gap-4 items-center justify-center p-2 max-w-md">
                    {Array.from({ length: Math.max(insights.totalStars, 7) }).map((_, i) => {
                      const hasStar = i < insights.totalStars;
                      return (
                        <div
                          key={i}
                          className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                            hasStar
                              ? 'bg-primary-container/80 text-primary dark:text-primary-fixed scale-110 shadow-[0_0_12px_rgba(185,179,251,0.8)] animate-pulse'
                              : 'border border-dashed border-outline-variant/50 text-outline-variant/30'
                          }`}
                          title={hasStar ? `Journaling day #${i + 1}` : `Milestone #${i + 1}`}
                        >
                          <span className="text-xs font-bold">{hasStar ? '⭐' : '·'}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <p className="text-[11px] text-center text-on-surface-variant mt-1">
                  1 star is awarded each night you journal. Keep cultivating your night sky! ✨
                </p>
              </div>
            )}
          </div>

          {/* Favorite Tags Cloud */}
          <div
            id="insights-frequent-reflections-card"
            className="md:col-span-4 bg-surface-container-high dark:bg-surface-container rounded-2xl p-6 soft-card flex flex-col border border-surface-variant/30"
          >
            <h3 className="font-headline-md text-lg md:text-xl text-on-background mb-1 font-semibold">
              Frequent Reflections
            </h3>
            <p className="font-body-md text-on-surface-variant text-xs mb-4">
              Themes you revisit most.
            </p>

            <div className="flex flex-wrap gap-2 mt-auto">
              {insights.sortedTags.length === 0 ? (
                <p className="text-xs text-on-surface-variant opacity-70">
                  Tags from your entries will appear here.
                </p>
              ) : (
                insights.sortedTags.map(({ tag, count }) => (
                  <div
                    key={tag}
                    className="px-3.5 py-1.5 rounded-full bg-surface dark:bg-surface-container-low text-on-surface text-xs font-medium shadow-2xs border border-surface-variant/40 flex items-center gap-1.5"
                  >
                    <span>#{tag}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-surface-variant text-on-surface-variant font-bold">
                      {count}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
