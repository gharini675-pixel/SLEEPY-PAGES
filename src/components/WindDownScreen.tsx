import React, { useState, useEffect, useRef } from 'react';
import { soundManager } from '../utils/audio';
import confetti from 'canvas-confetti';

interface WindDownScreenProps {
  onCompleteDay?: () => void;
}

export const WindDownScreen: React.FC<WindDownScreenProps> = ({ onCompleteDay }) => {
  const TOTAL_SECONDS = 120; // 2 minutes
  const [secondsRemaining, setSecondsRemaining] = useState(TOTAL_SECONDS);
  const [isActive, setIsActive] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Rest'>('Inhale');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showCloseDayModal, setShowCloseDayModal] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // 16-second box breathing cycle: 4s inhale, 4s hold, 4s exhale, 4s rest
  useEffect(() => {
    if (isActive && secondsRemaining > 0) {
      timerRef.current = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            setIsActive(false);
            setIsCompleted(true);
            if (soundEnabled) soundManager.playBreathCue('complete');
            try {
              confetti({
                particleCount: 40,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#b4c8e2', '#e6e6fa', '#fbdbde'],
                disableForReducedMotion: true,
              });
            } catch (e) {}
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, secondsRemaining, soundEnabled]);

  // Update breath guidance phase based on seconds elapsed
  useEffect(() => {
    if (!isActive) return;

    const elapsed = TOTAL_SECONDS - secondsRemaining;
    const cyclePos = elapsed % 16;

    if (cyclePos >= 0 && cyclePos < 4) {
      if (breathPhase !== 'Inhale') {
        setBreathPhase('Inhale');
        if (soundEnabled && cyclePos === 0) soundManager.playBreathCue('in');
      }
    } else if (cyclePos >= 4 && cyclePos < 8) {
      if (breathPhase !== 'Hold') {
        setBreathPhase('Hold');
        if (soundEnabled && cyclePos === 4) soundManager.playBreathCue('hold');
      }
    } else if (cyclePos >= 8 && cyclePos < 12) {
      if (breathPhase !== 'Exhale') {
        setBreathPhase('Exhale');
        if (soundEnabled && cyclePos === 8) soundManager.playBreathCue('out');
      }
    } else {
      if (breathPhase !== 'Rest') {
        setBreathPhase('Rest');
      }
    }
  }, [secondsRemaining, isActive, soundEnabled, breathPhase]);

  const handleStartPause = () => {
    if (isCompleted) {
      setSecondsRemaining(TOTAL_SECONDS);
      setIsCompleted(false);
      setIsActive(true);
      return;
    }
    setIsActive(!isActive);
  };

  const handleReset = () => {
    setIsActive(false);
    setSecondsRemaining(TOTAL_SECONDS);
    setIsCompleted(false);
    setBreathPhase('Inhale');
  };

  const progressPercent = ((TOTAL_SECONDS - secondsRemaining) / TOTAL_SECONDS) * 100;
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const timeFormatted = `${minutes}:${String(seconds).padStart(2, '0')}`;

  const handleCloseDay = () => {
    soundManager.playSoftChime();
    setShowCloseDayModal(true);
    if (onCompleteDay) onCompleteDay();
  };

  return (
    <main
      id="wind-down-screen-canvas"
      className="flex-grow flex flex-col items-center justify-center px-6 pt-4 pb-32 md:pb-16 relative z-0 max-w-2xl mx-auto text-center animate-[fadeIn_0.4s_ease-out]"
    >
      {/* Central Moon Illustration / Ambient Visual */}
      <div className="relative w-56 h-56 md:w-64 md:h-64 mb-6 flex items-center justify-center">
        {/* Breathing Animation Rings */}
        <div className="absolute inset-0 rounded-full bg-primary-container/30 dark:bg-primary-container/20 breathing-circle pointer-events-none" />
        <div
          className="absolute inset-4 rounded-full bg-primary-container/50 dark:bg-primary-container/30 breathing-circle pointer-events-none"
          style={{ animationDelay: '-1.5s' }}
        />
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBK_mrLoTKwMPpj3dBOTtzCGOcK10UfWQc14_BJIOKJxpgXQ1djcCEa-JLZZr1wpnl5iPcW3Zti-MH-79yE56sNR50X3N4x6t-wHbaRkbMf8VuszjD70iXfym8tFk7srqSBTeU6zk3Qyj3EakFI2do7AJr-nOALYra1YRoXnaTFywmeqVHllqGi2drAdgb-8yX312bctPAQhPRLsZFacud-cziqrBERGLiv73C8lL2eE6Ce-o9w6ZdJrA"
          alt="A serene, minimalist watercolor illustration of a glowing crescent moon resting in clouds"
          className="w-40 h-40 md:w-48 md:h-48 rounded-full object-cover shadow-[0_10px_30px_rgba(230,230,250,0.6)] z-10 border-2 border-surface-container"
        />
      </div>

      {/* Quote */}
      <div className="mb-6 max-w-md">
        <h2 className="font-headline-lg-mobile text-2xl md:font-headline-lg md:text-3xl text-primary dark:text-primary-fixed mb-2 font-bold leading-tight">
          "You did enough today."
        </h2>
        <p className="font-body-lg text-sm md:text-base text-on-surface-variant leading-relaxed">
          Let go of the lists. The world will wait for you to rest.
        </p>
      </div>

      {/* Breathing Timer Widget */}
      <div
        id="winddown-breath-widget"
        className="bg-surface-container-low dark:bg-surface-container rounded-2xl p-6 mb-6 w-full max-w-sm flex flex-col items-center shadow-[0_10px_30px_rgba(230,230,250,0.5)] border border-surface-variant/30"
      >
        <div className="flex items-center justify-between w-full mb-2">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-tertiary dark:text-tertiary-fixed text-[18px]">air</span>
            <span className="font-label-md text-xs font-semibold text-tertiary dark:text-tertiary-fixed uppercase tracking-wider">
              2-Minute Breath
            </span>
          </div>

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? 'Mute gentle chime' : 'Enable gentle chime'}
            className="text-outline hover:text-primary p-1 rounded-full text-xs flex items-center"
          >
            <span className="material-symbols-outlined text-[16px]">
              {soundEnabled ? 'volume_up' : 'volume_off'}
            </span>
          </button>
        </div>

        {/* Breath instruction message */}
        <div className="my-2 h-8 flex items-center justify-center">
          {isCompleted ? (
            <span className="text-sm font-semibold text-primary dark:text-primary-fixed flex items-center gap-1">
              ✨ Breathing complete. Rest deeply.
            </span>
          ) : isActive ? (
            <span className="text-base font-medium text-primary dark:text-primary-fixed animate-pulse">
              {breathPhase === 'Inhale' && '🌸 Breathe in gently...'}
              {breathPhase === 'Hold' && '🕊️ Hold softly...'}
              {breathPhase === 'Exhale' && '🍃 Breathe out and release...'}
              {breathPhase === 'Rest' && '🌙 Rest in the stillness...'}
            </span>
          ) : (
            <span className="text-xs text-on-surface-variant">
              Inhale peace, exhale tension.
            </span>
          )}
        </div>

        {/* Progress bar */}
        <div className="w-full bg-surface-variant dark:bg-surface-container-high rounded-full h-2 my-2 overflow-hidden">
          <div
            className="bg-tertiary dark:bg-tertiary-fixed h-full rounded-full transition-all duration-1000 ease-linear"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Timer readout & Controls */}
        <div className="flex items-center justify-between w-full mt-3 pt-2 border-t border-surface-variant/30 text-xs">
          <span className="font-label-sm font-semibold text-on-surface-variant">
            {timeFormatted}
          </span>

          <div className="flex items-center gap-2">
            {isActive || secondsRemaining < TOTAL_SECONDS ? (
              <button
                onClick={handleReset}
                className="text-xs text-on-surface-variant hover:text-error px-2 py-1"
              >
                Reset
              </button>
            ) : null}

            <button
              id="start-breath"
              onClick={handleStartPause}
              className="px-4 py-1.5 rounded-full bg-primary-container text-on-primary-container font-semibold text-xs hover:bg-primary-container/80 transition-colors shadow-2xs"
            >
              {isCompleted ? 'Repeat' : isActive ? 'Pause' : secondsRemaining < TOTAL_SECONDS ? 'Resume' : 'Begin'}
            </button>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <button
        id="btn-close-my-day"
        onClick={handleCloseDay}
        className="bg-primary hover:bg-primary/90 text-on-primary font-label-md text-sm md:text-base py-4 px-8 rounded-full shadow-[0_10px_30px_rgba(92,93,110,0.3)] active:scale-95 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
      >
        <span>Close My Day</span>
        <span className="material-symbols-outlined text-[20px] fill-1">nightlight</span>
      </button>

      {/* Close Day Blessing Dialog */}
      {showCloseDayModal && (
        <div
          id="close-day-backdrop"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]"
        >
          <div
            id="close-day-modal"
            className="bg-surface dark:bg-surface-container-high text-on-surface rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl flex flex-col items-center gap-4 border border-surface-variant/40 animate-[scaleUp_0.25s_ease-out]"
          >
            <div className="w-16 h-16 rounded-full bg-tertiary-container/50 text-tertiary dark:text-tertiary-fixed flex items-center justify-center">
              <span className="material-symbols-outlined text-[36px]">bedtime</span>
            </div>

            <h3 className="font-headline-md text-xl font-bold">Goodnight 🌙</h3>

            <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
              Your mind has spoken, your pages are closed, and your thoughts are safely tucked away.
              May your rest be sweet and restorative.
            </p>

            <button
              onClick={() => setShowCloseDayModal(false)}
              className="mt-2 w-full py-3 rounded-full bg-primary text-on-primary font-semibold text-sm shadow-sm hover:bg-primary/90 transition-colors"
            >
              Sleep Well ✨
            </button>
          </div>
        </div>
      )}
    </main>
  );
};
