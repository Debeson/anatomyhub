import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Home,
  MinusCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { QuizResult } from '../types/quiz';
import { formatOptionKeys } from '../utils/answerGrading';
import { formatDuration } from '../utils/statistics';

interface ResultsSummaryProps {
  result: QuizResult;
  onRetake: () => void;
  onReturnDashboard: () => void;
}

function getPerformanceSummary(percentage: number): {
  title: string;
  description: string;
  ringColor: string;
} {
  if (percentage >= 85) {
    return {
      title: 'Excellent Mastery',
      description:
        'Strong command of these Anatomy concepts. Keep reinforcing weak topics to maintain consistency.',
      ringColor: '#16A34A',
    };
  }
  if (percentage >= 65) {
    return {
      title: 'Solid Progress',
      description:
        'Good foundational understanding. Reviewing the missed questions and explanations will sharpen accuracy.',
      ringColor: '#0D9488',
    };
  }
  if (percentage >= 40) {
    return {
      title: 'Developing Knowledge',
      description:
        'You have a starting base. Try Study Mode on these topics to review explanations at your own pace.',
      ringColor: '#D97706',
    };
  }
  return {
    title: 'Needs Focused Review',
    description:
      'Use the answer review below and Study Mode to revisit anatomical structures and relationships.',
    ringColor: '#DC2626',
  };
}

export const ResultsSummary: React.FC<ResultsSummaryProps> = ({
  result,
  onRetake,
  onReturnDashboard,
}) => {
  const [showReview, setShowReview] = useState<boolean>(false);

  const summary = getPerformanceSummary(result.percentage);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (result.percentage / 100) * circumference;

  const handleToggleReview = () => {
    setShowReview((prev) => !prev);
  };

  return (
    <div className="space-y-6">
      {/* Main Results Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center gap-8 lg:flex-row lg:items-center lg:justify-between">
          {/* Circular Progress Indicator */}
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-7">
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="10"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke={summary.ringColor}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-3xl font-extrabold text-[#0F2942]">
                  {result.percentage}%
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Final Score
                </span>
              </div>
            </div>

            <div className="text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0D9488]/10 px-3 py-1 text-xs font-semibold text-[#0F766E]">
                <Award className="h-3.5 w-3.5" />
                <span>
                  {result.mode === 'exam' ? 'Exam Mode' : 'Practice Mode'} •{' '}
                  {result.topic === 'ALL' ? 'All Anatomy Topics' : result.topic}
                </span>
              </div>
              <h2 className="mt-2.5 font-display text-2xl font-bold text-[#0F2942]">
                {summary.title}
              </h2>
              <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-slate-600">
                {result.timedOut
                  ? 'The exam timer expired and your responses were automatically submitted. '
                  : ''}
                {summary.description}
              </p>
            </div>
          </div>

          {/* Breakdown Grid */}
          <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 lg:w-auto lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="text-xs font-medium text-slate-500">Total Questions</div>
              <div className="mt-1 font-display text-xl font-bold text-[#0F2942]">
                {result.totalQuestions}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
              <div className="text-xs font-medium text-emerald-700">Correct</div>
              <div className="mt-1 font-display text-xl font-bold text-emerald-700">
                {result.correctCount}
              </div>
            </div>
            <div className="rounded-xl border border-red-200 bg-red-50/70 px-4 py-3">
              <div className="text-xs font-medium text-red-700">Incorrect</div>
              <div className="mt-1 font-display text-xl font-bold text-red-700">
                {result.incorrectCount}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="text-xs font-medium text-slate-500">Unanswered</div>
              <div className="mt-1 font-display text-xl font-bold text-slate-700">
                {result.unansweredCount}
              </div>
            </div>
            {result.timeTakenSeconds !== null && (
              <div className="col-span-2 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5">
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-[#0D9488]" />
                  Time Taken
                </span>
                <span className="text-sm font-bold text-[#0F2942]">
                  {formatDuration(result.timeTakenSeconds)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Three Action Buttons */}
        <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
          <button
            type="button"
            onClick={handleToggleReview}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0F766E] transition-colors"
          >
            {showReview ? (
              <>
                <EyeOff className="h-4 w-4" />
                <span>Hide Answer Review</span>
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" />
                <span>Review Answers</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRetake}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0A1E33] transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Retake Quiz</span>
          </button>

          <button
            type="button"
            onClick={onReturnDashboard}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#0F2942] hover:bg-slate-50 transition-colors"
          >
            <Home className="h-4 w-4" />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>

      {/* Review Answers List */}
      {showReview && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[#0F2942]">
              Answer Review ({result.reviews.length} Questions)
            </h3>
          </div>

          {result.reviews.map((item, idx) => {
            const q = item.question;
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-[#0F2942]">
                      Q{idx + 1}
                    </span>
                    <span className="rounded-lg bg-[#0D9488]/10 px-2.5 py-1 text-xs font-semibold text-[#0F766E]">
                      {q.topicName}
                    </span>
                  </div>

                  {item.isCorrect ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Correct
                    </span>
                  ) : item.isUnanswered ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 border border-slate-200">
                      <MinusCircle className="h-3.5 w-3.5" />
                      Unanswered
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700 border border-red-200">
                      <XCircle className="h-3.5 w-3.5" />
                      Incorrect
                    </span>
                  )}
                </div>

                <p className="mt-3 font-display text-base font-bold text-[#0F2942]">
                  {q.question}
                </p>

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt) => {
                    const wasSelected = item.selectedAnswers.includes(opt.key);
                    const isRight = q.correctAnswers.includes(opt.key);
                    let cls = 'border-slate-200 bg-slate-50/50 text-slate-700';
                    if (isRight) {
                      cls = 'border-emerald-400 bg-emerald-50 text-emerald-950 font-medium';
                    } else if (wasSelected && !isRight) {
                      cls = 'border-red-400 bg-red-50 text-red-950 font-medium';
                    }

                    return (
                      <div
                        key={opt.key}
                        className={`flex items-start gap-2.5 rounded-xl border p-3 text-sm ${cls}`}
                      >
                        <span className="font-bold">{opt.key}.</span>
                        <span className="flex-1">{opt.text}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600">
                  <span>
                    Your selection:{' '}
                    <strong className="text-[#0F2942]">
                      {item.isUnanswered
                        ? 'None (Unanswered)'
                        : formatOptionKeys(item.selectedAnswers)}
                    </strong>
                  </span>
                  <span>
                    Correct answer:{' '}
                    <strong className="text-emerald-700">
                      {formatOptionKeys(q.correctAnswers)}
                    </strong>
                  </span>
                </div>

                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Explanation
                  </div>
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {q.explanation ??
                      'No explanation is available for this question.'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
