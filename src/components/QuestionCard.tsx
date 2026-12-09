import React from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  HelpCircle,
  Info,
  XCircle,
} from 'lucide-react';
import type { AnatomyQuestion, OptionKey } from '../types/question';
import { formatOptionKeys, isSelectionCorrect } from '../utils/answerGrading';
import { AnswerOption } from './AnswerOption';
import { ProgressBar } from './ProgressBar';

interface QuestionCardProps {
  question: AnatomyQuestion;
  questionNumber: number;
  totalQuestions: number;
  selectedAnswers: OptionKey[];
  showFeedback: boolean;
  locked: boolean;
  onToggleOption: (key: OptionKey) => void;
  onCheckMultiAnswer?: () => void;
  headerRight?: React.ReactNode;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  questionNumber,
  totalQuestions,
  selectedAnswers,
  showFeedback,
  locked,
  onToggleOption,
  onCheckMultiAnswer,
  headerRight,
}) => {
  const isCorrect =
    showFeedback &&
    isSelectionCorrect(
      selectedAnswers,
      question.correctAnswers,
      question.choiceType
    );

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-7">
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-lg bg-[#0F2942] px-2.5 py-1 text-xs font-semibold text-white">
            Question {questionNumber} of {totalQuestions}
          </span>
          <span className="inline-flex items-center rounded-lg bg-[#0D9488]/10 px-2.5 py-1 text-xs font-semibold text-[#0F766E]">
            {question.topicName}
          </span>
          <span
            className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-medium ${
              question.choiceType === 'multi'
                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {question.choiceType === 'multi'
              ? 'Multi-choice (select all that apply)'
              : 'Single-choice'}
          </span>
        </div>

        {headerRight}
      </div>

      {/* Progress bar */}
      <div className="mt-4">
        <ProgressBar current={questionNumber} total={totalQuestions} />
      </div>

      {/* Question statement */}
      <div className="mt-6">
        <h2 className="font-display text-lg font-bold leading-snug text-[#0F2942] sm:text-xl">
          {question.question}
        </h2>
        {question.choiceType === 'multi' && !showFeedback && (
          <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-amber-700">
            <HelpCircle className="h-3.5 w-3.5 shrink-0" />
            <span>
              You may select multiple options before checking or submitting your answer.
            </span>
          </p>
        )}
      </div>

      {/* Answer Options */}
      <div
        className="mt-5 space-y-3"
        role={question.choiceType === 'single' ? 'radiogroup' : 'group'}
        aria-label="Answer options"
      >
        {question.options.map((opt) => (
          <AnswerOption
            key={opt.key}
            option={opt}
            choiceType={question.choiceType}
            isSelected={selectedAnswers.includes(opt.key)}
            isCorrectOption={question.correctAnswers.includes(opt.key)}
            showFeedback={showFeedback}
            disabled={locked}
            onSelect={() => onToggleOption(opt.key)}
          />
        ))}
      </div>

      {/* Multi-choice Check Button in Practice Mode */}
      {question.choiceType === 'multi' && !showFeedback && onCheckMultiAnswer && (
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className="text-xs text-slate-500">
            Selected: {formatOptionKeys(selectedAnswers)}
          </span>
          <button
            type="button"
            disabled={selectedAnswers.length === 0}
            onClick={onCheckMultiAnswer}
            className="rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            Check Answer
          </button>
        </div>
      )}

      {/* Immediate Feedback + Explanation (Practice Mode / Revealed) */}
      {showFeedback && (
        <div className="mt-6 space-y-4 border-t border-slate-200 pt-5">
          <div
            className={`flex items-start gap-3 rounded-xl border p-4 ${
              isCorrect
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-red-200 bg-red-50 text-red-900'
            }`}
          >
            {isCorrect ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            )}
            <div>
              <p className="text-sm font-bold">
                {isCorrect ? 'Correct Answer!' : 'Incorrect Answer.'}
              </p>
              <p className="mt-0.5 text-xs sm:text-sm">
                Correct option:{' '}
                <span className="font-bold">
                  {formatOptionKeys(question.correctAnswers)}
                </span>
                {!isCorrect && selectedAnswers.length > 0 && (
                  <span className="ml-2 text-red-700">
                    (Your selection: {formatOptionKeys(selectedAnswers)})
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F2942]">
              <BookOpenCheck className="h-4 w-4 text-[#0D9488]" />
              <span>Explanation</span>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {question.explanation ??
                'No explanation is available for this question.'}
            </p>
            {question.explanation && (
              <p className="mt-3 flex items-start gap-1.5 text-[11px] text-slate-500">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>
                  Source: MedMCQA dataset note for academic study reference only (not verified medical advice).
                </span>
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
