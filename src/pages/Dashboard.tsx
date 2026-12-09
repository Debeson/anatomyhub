import React from 'react';
import {
  Activity,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Database,
  Layers,
  Loader2,
  Percent,
  Sparkles,
  Target,
} from 'lucide-react';
import { ApiStatusBanner } from '../components/ApiStatusBanner';
import { StatCard } from '../components/StatCard';
import type { NavRoute, SessionPerformanceState } from '../types/performance';
import type { ApiErrorInfo } from '../types/question';
import { formatDuration } from '../utils/statistics';

interface DashboardProps {
  performance: SessionPerformanceState;
  loadedCount: number;
  topicCount: number;
  totalDatasetMatches: number | null;
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: ApiErrorInfo | null;
  onRetry: () => void;
  onLoadMore: () => void;
  onNavigate: (route: NavRoute) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  performance,
  loadedCount,
  topicCount,
  totalDatasetMatches,
  hasMore,
  isLoading,
  isLoadingMore,
  error,
  onRetry,
  onLoadMore,
  onNavigate,
}) => {
  const recentQuizzes = performance.quizHistory.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-2xl bg-[#0F2942] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-teal-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Understand the Human Body. Test Your Knowledge.</span>
            </div>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome to Anatomy Hub
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-200 sm:text-base">
              Strengthen your anatomy knowledge through consistent practice.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#0F766E] transition-colors"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>Start a Quiz</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('study')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <BookOpen className="h-4 w-4" />
              <span>Study Mode</span>
            </button>
          </div>
        </div>
      </section>

      {/* API Loading or Error State */}
      {(isLoading || error) && (
        <ApiStatusBanner
          isLoading={isLoading}
          error={error}
          onRetry={onRetry}
        />
      )}

      {/* Session Statistics Cards */}
      <section aria-label="Session statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Questions Attempted"
            value={performance.totalAttempted}
            sublabel="Current browser session"
            icon={<Target className="h-5 w-5" />}
            accent="navy"
          />
          <StatCard
            label="Correct Answers"
            value={performance.totalCorrect}
            sublabel="Verified against dataset key"
            icon={<CheckCircle2 className="h-5 w-5" />}
            accent="green"
          />
          <StatCard
            label="Accuracy Percentage"
            value={`${performance.overallAccuracy}%`}
            sublabel={
              performance.totalAttempted > 0
                ? `${performance.totalIncorrect} incorrect`
                : 'No attempts yet'
            }
            icon={<Percent className="h-5 w-5" />}
            accent="teal"
          />
          <StatCard
            label="Quizzes Completed"
            value={performance.quizzesCompleted}
            sublabel="Practice & Exam sessions"
            icon={<Award className="h-5 w-5" />}
            accent="slate"
          />
        </div>
      </section>

      {/* Quick Actions + Dataset Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Quick Actions */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-2">
          <h3 className="font-display text-base font-bold text-[#0F2942]">
            Quick Actions
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Choose a study workflow tailored to your revision goals.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="group flex flex-col items-start rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition-all hover:border-[#0D9488] hover:bg-[#F0FDFA]"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F2942] text-white group-hover:bg-[#0D9488] transition-colors">
                <ClipboardCheck className="h-4 w-4" />
              </div>
              <span className="mt-3 text-sm font-bold text-[#0F2942]">
                Start a Quiz
              </span>
              <span className="mt-1 text-xs text-slate-500">
                Practice or timed Exam Mode with 5–50 questions.
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('study')}
              className="group flex flex-col items-start rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition-all hover:border-[#0D9488] hover:bg-[#F0FDFA]"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0D9488] text-white">
                <BookOpen className="h-4 w-4" />
              </div>
              <span className="mt-3 text-sm font-bold text-[#0F2942]">
                Study Mode
              </span>
              <span className="mt-1 text-xs text-slate-500">
                Review one question at a time, reveal answers & bookmark.
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('topics')}
              className="group flex flex-col items-start rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition-all hover:border-[#0D9488] hover:bg-[#F0FDFA]"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-700 text-white group-hover:bg-[#0D9488] transition-colors">
                <Layers className="h-4 w-4" />
              </div>
              <span className="mt-3 text-sm font-bold text-[#0F2942]">
                Browse Anatomy Topics
              </span>
              <span className="mt-1 text-xs text-slate-500">
                Explore {topicCount} Anatomy topics grouped from API records.
              </span>
            </button>
          </div>
        </section>

        {/* Question Bank Status */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0D9488]">
              <Database className="h-4 w-4" />
              <span>Question Bank</span>
            </div>
            <h3 className="mt-2 font-display text-lg font-bold text-[#0F2942]">
              {loadedCount.toLocaleString()} Questions Ready
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Retrieved directly from{' '}
              <span className="font-mono text-[#0F2942]">openlifescienceai/medmcqa</span>{' '}
              and filtered strictly to <span className="font-semibold">Anatomy</span>.
              {totalDatasetMatches !== null && (
                <> Total Anatomy records available in split: {totalDatasetMatches.toLocaleString()}.</>
              )}
            </p>
          </div>

          <div className="mt-5">
            {hasMore ? (
              <button
                type="button"
                disabled={isLoading || isLoadingMore}
                onClick={onLoadMore}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-[#0F2942] hover:bg-slate-100 disabled:opacity-50 transition-colors"
              >
                {isLoadingMore ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0D9488]" />
                    <span>Loading more Anatomy questions...</span>
                  </>
                ) : (
                  <span>Load 100 More Anatomy Questions</span>
                )}
              </button>
            ) : (
              <p className="rounded-xl bg-slate-50 px-3 py-2 text-center text-xs font-medium text-slate-500">
                All available Anatomy records loaded.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Recent Activity */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#0D9488]" />
            <h3 className="font-display text-base font-bold text-[#0F2942]">
              Recent Activity
            </h3>
          </div>
          {recentQuizzes.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('performance')}
              className="text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
            >
              View full performance
            </button>
          )}
        </div>

        {recentQuizzes.length === 0 ? (
          <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0D9488]/10 text-[#0D9488]">
              <ClipboardCheck className="h-6 w-6" />
            </div>
            <h4 className="mt-3 font-display text-sm font-bold text-[#0F2942]">
              No quiz activity in this session yet
            </h4>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
              Start a 5-question Practice Quiz or open Study Mode to begin testing your human anatomy knowledge. Your session progress will appear here automatically.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A1E33] transition-colors"
            >
              Start Your First Quiz
            </button>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {recentQuizzes.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#0F2942]/10 px-2 py-0.5 text-[11px] font-bold text-[#0F2942]">
                      {item.mode === 'exam' ? 'Exam Mode' : 'Practice Mode'}
                    </span>
                    <span className="text-sm font-semibold text-[#0F2942]">
                      {item.topic === 'ALL' ? 'All Anatomy Topics' : item.topic}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>
                      {new Date(item.completedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span>
                      {item.correctCount} / {item.totalQuestions} correct
                    </span>
                    {item.timeTakenSeconds !== null && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDuration(item.timeTakenSeconds)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      item.percentage >= 70
                        ? 'bg-emerald-50 text-emerald-700'
                        : item.percentage >= 50
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {item.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
