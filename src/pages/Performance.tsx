import React, { useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  Percent,
  ShieldAlert,
  Target,
  Trash2,
  XCircle,
} from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { StatCard } from '../components/StatCard';
import type {
  SessionPerformanceState,
  TopicAccuracyStat,
} from '../types/performance';
import type { QuizResult } from '../types/quiz';
import { formatOptionKeys } from '../utils/answerGrading';
import { formatDuration } from '../utils/statistics';

interface PerformanceProps {
  performance: SessionPerformanceState;
  topicBreakdown: TopicAccuracyStat[];
  onClearStats: () => void;
  onStartQuiz: () => void;
}

export const Performance: React.FC<PerformanceProps> = ({
  performance,
  topicBreakdown,
  onClearStats,
  onStartQuiz,
}) => {
  const [confirmClear, setConfirmClear] = useState<boolean>(false);
  const [expandedQuizId, setExpandedQuizId] = useState<string | null>(null);

  const recentScores = [...performance.quizHistory].slice(0, 8).reverse();

  return (
    <div className="space-y-6">
      {/* Session-only Notice */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D9488]/10 text-[#0D9488]">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#0F2942]">
              Current Browser Session Analytics
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              All scores and histories are tracked locally for this browser session only—no external database or account is used.
            </p>
          </div>
        </div>

        {performance.quizzesCompleted > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Reset Session Stats</span>
          </button>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Attempted"
          value={performance.totalAttempted}
          sublabel="Questions answered"
          icon={<Target className="h-5 w-5" />}
          accent="navy"
        />
        <StatCard
          label="Total Correct"
          value={performance.totalCorrect}
          sublabel="Right answers"
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="green"
        />
        <StatCard
          label="Total Incorrect"
          value={performance.totalIncorrect}
          sublabel="Needs review"
          icon={<XCircle className="h-5 w-5" />}
          accent="slate"
        />
        <StatCard
          label="Overall Accuracy"
          value={`${performance.overallAccuracy}%`}
          sublabel={`${performance.quizzesCompleted} quiz${
            performance.quizzesCompleted === 1 ? '' : 'zes'
          } completed`}
          icon={<Percent className="h-5 w-5" />}
          accent="teal"
        />
      </div>

      {performance.quizzesCompleted === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <BarChart3 className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 font-display text-lg font-bold text-[#0F2942]">
            No Performance Data Yet
          </h3>
          <p className="mt-1 mx-auto max-w-md text-sm text-slate-500">
            Complete a Practice Quiz or Exam Mode session to unlock score trends, topic accuracy breakdowns, and answer review history.
          </p>
          <button
            type="button"
            onClick={onStartQuiz}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F766E]"
          >
            <ClipboardCheck className="h-4 w-4" />
            <span>Take a Quiz</span>
          </button>
        </div>
      ) : (
        <>
          {/* Charts Row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Recent Quiz Scores Chart */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h3 className="font-display text-base font-bold text-[#0F2942]">
                Recent Quiz Scores
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Percentage score across your most recent completed quizzes.
              </p>

              <div className="mt-6 flex h-52 items-end gap-3 border-b border-slate-200 pb-2">
                {recentScores.map((quiz, idx) => {
                  const barHeight = Math.max(8, quiz.percentage);
                  const barColor =
                    quiz.percentage >= 70
                      ? 'bg-emerald-500'
                      : quiz.percentage >= 50
                        ? 'bg-[#0D9488]'
                        : 'bg-red-500';
                  return (
                    <div
                      key={quiz.id}
                      className="flex flex-1 flex-col items-center justify-end gap-2 h-full"
                    >
                      <span className="text-xs font-bold text-[#0F2942]">
                        {quiz.percentage}%
                      </span>
                      <div className="flex w-full max-w-[44px] flex-1 items-end rounded-t-lg bg-slate-100">
                        <div
                          className={`w-full rounded-t-lg transition-all duration-500 ${barColor}`}
                          style={{ height: `${barHeight}%` }}
                          title={`${quiz.mode} (${quiz.topic}): ${quiz.percentage}%`}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-slate-500">
                        #{idx + 1}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Topic Accuracy Breakdown */}
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h3 className="font-display text-base font-bold text-[#0F2942]">
                Accuracy by Anatomy Topic
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Performance grouped across attempted questions by dataset topic.
              </p>

              <div className="mt-5 max-h-56 space-y-3.5 overflow-y-auto pr-1">
                {topicBreakdown.map((item) => (
                  <div key={item.topic}>
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="truncate text-[#0F2942] pr-2">
                        {item.topic}
                      </span>
                      <span className="shrink-0 text-slate-600">
                        {item.correct}/{item.attempted} ({item.accuracy}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#0D9488] transition-all duration-500"
                        style={{ width: `${item.accuracy}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Quiz History */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h3 className="font-display text-base font-bold text-[#0F2942]">
              Quiz History ({performance.quizHistory.length})
            </h3>

            <div className="mt-4 space-y-3">
              {performance.quizHistory.map((quiz: QuizResult) => {
                const isExpanded = expandedQuizId === quiz.id;
                return (
                  <div
                    key={quiz.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-[#0F2942] px-2 py-0.5 text-[11px] font-semibold text-white">
                            {quiz.mode === 'exam' ? 'Exam' : 'Practice'}
                          </span>
                          <span className="text-sm font-bold text-[#0F2942]">
                            {quiz.topic === 'ALL'
                              ? 'All Anatomy Topics'
                              : quiz.topic}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span>
                            {new Date(quiz.completedAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          <span>
                            {quiz.correctCount} correct • {quiz.incorrectCount}{' '}
                            incorrect • {quiz.unansweredCount} unanswered
                          </span>
                          {quiz.timeTakenSeconds !== null && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatDuration(quiz.timeTakenSeconds)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            quiz.percentage >= 70
                              ? 'bg-emerald-100 text-emerald-800'
                              : quiz.percentage >= 50
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {quiz.percentage}%
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedQuizId(isExpanded ? null : quiz.id)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>{isExpanded ? 'Hide' : 'Details'}</span>
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 space-y-2 border-t border-slate-200 pt-3">
                        {quiz.reviews.map((rev, rIdx) => (
                          <div
                            key={rev.question.id}
                            className="rounded-lg border border-slate-200 bg-white p-3 text-xs"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-[#0F2942]">
                                {rIdx + 1}. {rev.question.question}
                              </span>
                              <span
                                className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                  rev.isCorrect
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : rev.isUnanswered
                                      ? 'bg-slate-100 text-slate-600'
                                      : 'bg-red-50 text-red-700'
                                }`}
                              >
                                {rev.isCorrect
                                  ? 'Correct'
                                  : rev.isUnanswered
                                    ? 'Unanswered'
                                    : 'Incorrect'}
                              </span>
                            </div>
                            <div className="mt-1.5 text-slate-500">
                              Selected:{' '}
                              <strong>
                                {rev.isUnanswered
                                  ? 'None'
                                  : formatOptionKeys(rev.selectedAnswers)}
                              </strong>{' '}
                              • Correct:{' '}
                              <strong className="text-emerald-700">
                                {formatOptionKeys(rev.question.correctAnswers)}
                              </strong>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      <ConfirmModal
        open={confirmClear}
        title="Reset session performance data?"
        message="This will clear your quiz history, accuracy metrics, and topic breakdown for the current browser session. Loaded Anatomy questions will stay cached."
        confirmLabel="Reset Stats"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={() => {
          onClearStats();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
};
