import React from 'react';
import { Clock } from 'lucide-react';

interface QuizTimerProps {
  remainingSeconds: number;
}

export const QuizTimer: React.FC<QuizTimerProps> = ({ remainingSeconds }) => {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const isLow = remainingSeconds <= 60;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-bold tabular-nums ${
        isLow
          ? 'border-red-200 bg-red-50 text-red-700 animate-pulse'
          : 'border-slate-200 bg-slate-50 text-[#0F2942]'
      }`}
      aria-live="polite"
      aria-label={`Time remaining: ${minutes} minutes and ${seconds} seconds`}
    >
      <Clock className={`h-4 w-4 ${isLow ? 'text-red-600' : 'text-[#0D9488]'}`} />
      <span>{formatted}</span>
    </div>
  );
};
