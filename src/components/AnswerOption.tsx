import React from 'react';
import { Check, CheckCircle2, XCircle } from 'lucide-react';
import type { AnatomyOption, ChoiceType } from '../types/question';

interface AnswerOptionProps {
  option: AnatomyOption;
  choiceType: ChoiceType;
  isSelected: boolean;
  isCorrectOption: boolean;
  showFeedback: boolean;
  disabled: boolean;
  onSelect: () => void;
}

export const AnswerOption: React.FC<AnswerOptionProps> = ({
  option,
  choiceType,
  isSelected,
  isCorrectOption,
  showFeedback,
  disabled,
  onSelect,
}) => {
  // Determine visual state strictly without leaking correctness when showFeedback is false
  let containerStyle =
    'border-slate-200 bg-white hover:border-[#0D9488]/60 hover:bg-slate-50/80 text-[#0F2942]';
  let badgeStyle = 'border-slate-300 bg-slate-50 text-[#0F2942]';
  let statusIcon: React.ReactNode = null;

  if (showFeedback) {
    if (isCorrectOption) {
      containerStyle =
        'border-emerald-500 bg-emerald-50/90 text-emerald-950 shadow-sm';
      badgeStyle = 'border-emerald-600 bg-emerald-600 text-white';
      statusIcon = <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />;
    } else if (isSelected && !isCorrectOption) {
      containerStyle = 'border-red-500 bg-red-50/90 text-red-950 shadow-sm';
      badgeStyle = 'border-red-600 bg-red-600 text-white';
      statusIcon = <XCircle className="h-5 w-5 shrink-0 text-red-600" />;
    } else {
      containerStyle = 'border-slate-200 bg-slate-50/60 text-slate-500';
      badgeStyle = 'border-slate-200 bg-white text-slate-400';
    }
  } else if (isSelected) {
    containerStyle =
      'border-[#0D9488] bg-[#F0FDFA] text-[#0F2942] ring-1 ring-[#0D9488] shadow-sm';
    badgeStyle = 'border-[#0D9488] bg-[#0D9488] text-white';
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      role={choiceType === 'single' ? 'radio' : 'checkbox'}
      aria-checked={isSelected}
      className={`group flex w-full items-center gap-3.5 rounded-xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:ring-offset-2 ${
        disabled ? 'cursor-default' : 'cursor-pointer'
      } ${containerStyle}`}
    >
      {/* Choice indicator + Letter badge */}
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center border text-sm font-bold transition-colors ${
          choiceType === 'multi' ? 'rounded-lg' : 'rounded-full'
        } ${badgeStyle}`}
      >
        {choiceType === 'multi' && isSelected && !showFeedback ? (
          <Check className="h-4 w-4" />
        ) : (
          option.key
        )}
      </span>

      <span className="flex-1 text-sm leading-relaxed font-medium sm:text-[15px]">
        {option.text}
      </span>

      {statusIcon}
    </button>
  );
};
