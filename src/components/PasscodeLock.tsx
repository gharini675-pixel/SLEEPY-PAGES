import React, { useState } from 'react';

interface PasscodeLockProps {
  correctPin: string;
  onUnlock: () => void;
}

export const PasscodeLock: React.FC<PasscodeLockProps> = ({ correctPin, onUnlock }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      const nextPin = pin + num;
      setPin(nextPin);
      setError(false);

      if (nextPin.length === 4) {
        if (nextPin === correctPin) {
          onUnlock();
        } else {
          setError(true);
          setTimeout(() => {
            setPin('');
          }, 600);
        }
      }
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  };

  return (
    <div
      id="passcode-lock-screen"
      className="fixed inset-0 z-50 bg-surface dark:bg-surface-dim flex flex-col items-center justify-center p-6 text-on-surface select-none"
    >
      <div className="flex flex-col items-center gap-3 mb-8">
        <div className="w-16 h-16 rounded-full bg-primary-container/40 flex items-center justify-center text-primary dark:text-primary-fixed">
          <span className="material-symbols-outlined text-[32px]">lock</span>
        </div>
        <h2 className="font-headline-md text-2xl font-bold">Sanctuary Locked</h2>
        <p className="text-xs text-on-surface-variant">Enter your 4-digit PIN to open your journal</p>
      </div>

      {/* Pin Dots */}
      <div className={`flex gap-4 mb-8 ${error ? 'animate-bounce' : ''}`}>
        {[0, 1, 2, 3].map((idx) => {
          const isFilled = pin.length > idx;
          return (
            <div
              key={idx}
              className={`w-4 h-4 rounded-full transition-all duration-200 ${
                isFilled
                  ? 'bg-primary dark:bg-primary-fixed scale-110'
                  : 'border-2 border-outline-variant bg-transparent'
              } ${error ? 'bg-error border-error' : ''}`}
            />
          );
        })}
      </div>

      {error && (
        <p className="text-xs text-error mb-4 font-semibold">Incorrect Passcode. Try again.</p>
      )}

      {/* Keypad */}
      <div className="grid grid-cols-3 gap-4 max-w-xs w-full">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <button
            key={digit}
            onClick={() => handleKeyPress(digit)}
            className="w-16 h-16 mx-auto rounded-full bg-surface-container dark:bg-surface-container-low hover:bg-surface-container-high text-xl font-bold flex items-center justify-center active:scale-90 transition-all shadow-xs"
          >
            {digit}
          </button>
        ))}
        <div />
        <button
          onClick={() => handleKeyPress('0')}
          className="w-16 h-16 mx-auto rounded-full bg-surface-container dark:bg-surface-container-low hover:bg-surface-container-high text-xl font-bold flex items-center justify-center active:scale-90 transition-all shadow-xs"
        >
          0
        </button>
        <button
          onClick={handleDelete}
          className="w-16 h-16 mx-auto rounded-full text-on-surface-variant hover:text-on-surface text-xl flex items-center justify-center active:scale-90 transition-all"
        >
          <span className="material-symbols-outlined text-[24px]">backspace</span>
        </button>
      </div>
    </div>
  );
};
