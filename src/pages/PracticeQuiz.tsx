import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  Layers,
  Loader2,
  Play,
  Send,
  SlidersHorizontal,
} from 'lucide-react';
import { ApiStatusBanner } from '../components/ApiStatusBanner';
import { ConfirmModal } from '../components/ConfirmModal';
import { QuestionCard } from '../components/QuestionCard';
import { QuizTimer } from '../components/QuizTimer';
import { ResultsSummary } from '../components/ResultsSummary';
import type { useQuiz } from '../hooks/useQuiz';
import type { AnatomyQuestion, ApiErrorInfo, TopicSummary } from '../types/question';
import type { QuizConfig, QuizMode } from '../types/quiz';

const QUESTION_COUNT_OPTIONS = [5, 10, 20, 30, 50] as const;
const EXAM_TIME_OPTIONS: Array<{ label: string; value: number | null }> = [
  { label: 'Untimed', value: null },
  { label: '5 min', value: 5 },
  { label: '10 min', value: 10 },
  { label: '15 min', value: 15 },
  { label: '20 min', value: 20 },
  { label: '30 min', value: 30 },
  { label: '45 min', value: 45 },
];

interface PracticeQuizProps {
  quiz: ReturnType<typeof useQuiz>;
  questions: AnatomyQuestion[];
  topics: TopicSummary[];
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: ApiErrorInfo | null;
  onRetry: () => void;
  onLoadMore: () => void;
  onReturnDashboard: () => void;
}

export const PracticeQuiz: React.FC<PracticeQuizProps> = ({
  quiz,
  questions,
  topics,
  hasMore,
  isLoading,
  isLoadingMore,
  error,
  onRetry,
  onLoadMore,
  onReturnDashboard,
}) => {
  const [draftConfig, setDraftConfig] = useState<QuizConfig>(quiz.config);
  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState<boolean>(false);

  // Sync draft topic if quiz.config.topic was set externally (e.g. from Topics page)
  React.useEffect(() => {
    setDraftConfig((prev) => ({
      ...prev,
      topic: quiz.config.topic,
      questionCount: quiz.config.questionCount,
    }));
  }, [quiz.config.topic, quiz.config.questionCount]);

  const matchingQuestions = useMemo(() => {
    if (draftConfig.topic === 'ALL') return questions;
    return questions.filter((q) => q.topicName === draftConfig.topic);
  }, [draftConfig.topic, questions]);

  const availableCount = matchingQuestions.length;
  const hasEnoughQuestions = availableCount >= draftConfig.questionCount;

  // RESULTS STAGE
  if (quiz.stage === 'results' && quiz.result) {
    return (
      <ResultsSummary
        result={quiz.result}
        onRetake={() => quiz.retakeQuiz(questions)}
        onReturnDashboard={() => {
          quiz.resetToSetup();
          onReturnDashboard();
        }}
      />
    );
  }

  // ACTIVE QUIZ STAGE
  if (quiz.stage === 'active' && quiz.currentQuestion) {
    const q = quiz.currentQuestion;
    const currentSelected = quiz.selections[q.id] ?? [];
    const isPractice = quiz.config.mode === 'practice';
    const isPracticeChecked = Boolean(quiz.practiceCheckedIds[q.id]);
    const isLastQuestion = quiz.currentIndex === quiz.quizQuestions.length - 1;
    const answeredCount = quiz.quizQuestions.filter(
      (item) => (quiz.selections[item.id] ?? []).length > 0
    ).length;
    const unansweredCount = quiz.quizQuestions.length - answeredCount;

    const handleExitRequest = () => {
      if (quiz.config.mode === 'exam') {
        setShowExitConfirm(true);
      } else {
        quiz.resetToSetup();
      }
    };

    const handleSubmitRequest = () => {
      if (quiz.config.mode === 'exam' && unansweredCount > 0) {
        setShowSubmitConfirm(true);
      } else {
        quiz.submitQuiz(false);
      }
    };

    return (
      <div className="space-y-5">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExitRequest}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Exit Quiz</span>
            </button>
            <div className="text-xs font-semibold text-slate-600">
              <span className="text-[#0F2942]">
                {isPractice ? 'Practice Mode' : 'Exam Mode'}
              </span>
              <span className="mx-1.5 text-slate-300">•</span>
              <span>
                {answeredCount} of {quiz.quizQuestions.length} answered
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {quiz.config.mode === 'exam' && quiz.remainingSeconds !== null && (
              <QuizTimer remainingSeconds={quiz.remainingSeconds} />
            )}

            <button
              type="button"
              onClick={handleSubmitRequest}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A1E33] transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Finish & Submit</span>
            </button>
          </div>
        </div>

        {/* Main Content Grid */}
        <div
          className={`grid grid-cols-1 gap-6 ${
            quiz.config.mode === 'exam' ? 'lg:grid-cols-4' : ''
          }`}
        >
          <div className={quiz.config.mode === 'exam' ? 'lg:col-span-3' : ''}>
            <QuestionCard
              question={q}
              questionNumber={quiz.currentIndex + 1}
              totalQuestions={quiz.quizQuestions.length}
              selectedAnswers={currentSelected}
              showFeedback={isPractice && isPracticeChecked}
              locked={isPractice && isPracticeChecked}
              onToggleOption={(key) => quiz.toggleOption(q, key)}
              onCheckMultiAnswer={() => quiz.checkPracticeAnswer(q.id)}
            />

            {/* Bottom Navigation Controls */}
            <div className="mt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={quiz.currentIndex === 0}
                onClick={quiz.prevQuestion}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F2942] shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              {isLastQuestion ? (
                <button
                  type="button"
                  onClick={handleSubmitRequest}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0F766E] transition-colors"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Submit Quiz</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={quiz.nextQuestion}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0A1E33] transition-colors"
                >
                  <span>Next</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Exam Mode Question Navigation Panel */}
          {quiz.config.mode === 'exam' && (
            <aside className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:sticky lg:top-20 lg:self-start">
              <h3 className="font-display text-sm font-bold text-[#0F2942]">
                Question Navigator
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Jump between questions freely before submitting.
              </p>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {quiz.quizQuestions.map((item, idx) => {
                  const isCurrent = idx === quiz.currentIndex;
                  const isAnswered = (quiz.selections[item.id] ?? []).length > 0;

                  let btnClass =
                    'border-slate-200 bg-white text-slate-600 hover:bg-slate-50';
                  if (isCurrent) {
                    btnClass =
                      'border-[#0F2942] bg-[#0F2942] text-white ring-2 ring-[#0D9488]/40';
                  } else if (isAnswered) {
                    btnClass =
                      'border-[#0D9488]/40 bg-[#F0FDFA] text-[#0F766E] font-bold';
                  }

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => quiz.goToQuestion(idx)}
                      aria-label={`Go to question ${idx + 1}${
                        isAnswered ? ' (answered)' : ' (unanswered)'
                      }`}
                      className={`flex h-9 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${btnClass}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded bg-[#F0FDFA] border border-[#0D9488]/40" />
                    Answered
                  </span>
                  <span className="font-semibold">{answeredCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded bg-white border border-slate-200" />
                    Unanswered
                  </span>
                  <span className="font-semibold">{unansweredCount}</span>
                </div>
              </div>
            </aside>
          )}
        </div>

        {/* Exit Unfinished Exam Confirmation */}
        <ConfirmModal
          open={showExitConfirm}
          title="Leave unfinished Exam Mode quiz?"
          message="Your current answers and timer progress will be lost if you leave before submitting."
          confirmLabel="Leave Quiz"
          variant="danger"
          onConfirm={() => {
            setShowExitConfirm(false);
            quiz.resetToSetup();
          }}
          onCancel={() => setShowExitConfirm(false)}
        />

        {/* Submit with Unanswered Questions Confirmation */}
        <ConfirmModal
          open={showSubmitConfirm}
          title="Submit Exam with unanswered questions?"
          message={`You still have ${unansweredCount} unanswered ${
            unansweredCount === 1 ? 'question' : 'questions'
          }. Are you sure you want to finish and grade your exam now?`}
          confirmLabel="Submit Exam"
          cancelLabel="Review Unanswered"
          onConfirm={() => {
            setShowSubmitConfirm(false);
            quiz.submitQuiz(false);
          }}
          onCancel={() => setShowSubmitConfirm(false)}
        />
      </div>
    );
  }

  // SETUP STAGE
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {(isLoading || error) && (
        <ApiStatusBanner
          isLoading={isLoading}
          error={error}
          onRetry={onRetry}
        />
      )}

      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0D9488]">
              <SlidersHorizontal className="h-4 w-4" />
              <span>Quiz Configuration</span>
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#0F2942]">
              Set Up Your Anatomy Quiz
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Questions are randomized from verified{' '}
              <span className="font-semibold">Anatomy</span> records retrieved in this session.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-right">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Matching Questions
            </div>
            <div className="font-display text-xl font-bold text-[#0F2942]">
              {availableCount.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-7">
          {/* Quiz Mode */}
          <div>
            <label className="block text-sm font-bold text-[#0F2942]">
              Quiz Mode
            </label>
            <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  {
                    id: 'practice' as QuizMode,
                    title: 'Practice Mode',
                    desc: 'Immediate green/red feedback after each question with explanations.',
                  },
                  {
                    id: 'exam' as QuizMode,
                    title: 'Exam Mode',
                    desc: 'Question navigator, optional countdown timer, and results revealed only after submission.',
                  },
                ] as const
              ).map((m) => {
                const selected = draftConfig.mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      setDraftConfig((prev) => ({ ...prev, mode: m.id }))
                    }
                    className={`rounded-xl border p-4 text-left transition-all ${
                      selected
                        ? 'border-[#0D9488] bg-[#F0FDFA] ring-1 ring-[#0D9488]'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-bold text-[#0F2942]">
                        {m.title}
                      </span>
                      <span
                        className={`h-4 w-4 rounded-full border-2 ${
                          selected
                            ? 'border-[#0D9488] bg-[#0D9488]'
                            : 'border-slate-300'
                        }`}
                      />
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {m.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Number of Questions */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label className="block text-sm font-bold text-[#0F2942]">
                Number of Questions
              </label>
              {hasMore && availableCount < 50 && (
                <button
                  type="button"
                  disabled={isLoadingMore || isLoading}
                  onClick={onLoadMore}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] hover:text-[#0F766E] disabled:opacity-50"
                >
                  {isLoadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Load 100 more Anatomy questions</span>
                </button>
              )}
            </div>

            <div className="mt-2.5 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
              {QUESTION_COUNT_OPTIONS.map((count) => {
                const isSelected = draftConfig.questionCount === count;
                const disabled = availableCount < count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() =>
                      setDraftConfig((prev) => ({ ...prev, questionCount: count }))
                    }
                    className={`rounded-xl border px-3 py-3 text-center transition-all ${
                      isSelected
                        ? 'border-[#0F2942] bg-[#0F2942] text-white shadow-sm'
                        : disabled
                          ? 'border-slate-200 bg-slate-50 text-slate-400 hover:border-slate-300'
                          : 'border-slate-200 bg-white text-[#0F2942] hover:border-[#0D9488]'
                    }`}
                  >
                    <div className="font-display text-base font-bold">
                      {count}
                    </div>
                    <div
                      className={`text-[11px] ${
                        isSelected
                          ? 'text-teal-200'
                          : disabled
                            ? 'text-slate-400'
                            : 'text-slate-500'
                      }`}
                    >
                      {disabled ? 'Need more Qs' : 'Questions'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Topic Filter & Difficulty */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="quiz-topic-select"
                className="flex items-center gap-1.5 text-sm font-bold text-[#0F2942]"
              >
                <Layers className="h-4 w-4 text-[#0D9488]" />
                <span>Anatomy Topic</span>
              </label>
              <select
                id="quiz-topic-select"
                value={draftConfig.topic}
                onChange={(e) =>
                  setDraftConfig((prev) => ({ ...prev, topic: e.target.value }))
                }
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0F2942] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20"
              >
                <option value="ALL">
                  All Anatomy Topics ({questions.length} available)
                </option>
                {topics.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name} ({t.count})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-sm font-bold text-[#0F2942]">
                Difficulty
              </span>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {(
                  [
                    { id: 'all', label: 'All levels', enabled: true },
                    { id: 'easy', label: 'Easy', enabled: false },
                    { id: 'medium', label: 'Medium', enabled: false },
                    { id: 'hard', label: 'Hard', enabled: false },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    disabled={!d.enabled}
                    className={`rounded-xl border px-2 py-2.5 text-xs font-semibold ${
                      d.enabled
                        ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E]'
                        : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-snug text-slate-500">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>
                  The MedMCQA dataset does not classify questions by difficulty, so only &ldquo;All levels&rdquo; is active.
                </span>
              </p>
            </div>
          </div>

          {/* Optional Timer in Exam Mode */}
          {draftConfig.mode === 'exam' && (
            <div>
              <label className="flex items-center gap-1.5 text-sm font-bold text-[#0F2942]">
                <Clock className="h-4 w-4 text-[#0D9488]" />
                <span>Exam Countdown Timer (Optional)</span>
              </label>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {EXAM_TIME_OPTIONS.map((opt) => {
                  const selected = draftConfig.timeLimitMinutes === opt.value;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          timeLimitMinutes: opt.value,
                        }))
                      }
                      className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        selected
                          ? 'border-[#0F2942] bg-[#0F2942] text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Insufficient Questions Warning */}
          {!isLoading && !hasEnoughQuestions && (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-2.5 text-xs text-amber-900 sm:text-sm">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  {availableCount === 0
                    ? 'No valid Anatomy questions are currently loaded for this selection.'
                    : `Only ${availableCount} valid Anatomy question${
                        availableCount === 1 ? '' : 's'
                      } retrieved for this filter, which is fewer than the ${
                        draftConfig.questionCount
                      } requested.`}
                </span>
              </div>
              {hasMore && (
                <button
                  type="button"
                  disabled={isLoadingMore}
                  onClick={onLoadMore}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                >
                  {isLoadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Load More Questions</span>
                </button>
              )}
            </div>
          )}

          {quiz.setupError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">
              {quiz.setupError}
            </div>
          )}

          {/* Start CTA */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              disabled={isLoading || !hasEnoughQuestions}
              onClick={() => quiz.startQuiz(draftConfig, questions)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 transition-colors"
            >
              <Play className="h-4 w-4" />
              <span>
                Start {draftConfig.mode === 'exam' ? 'Exam' : 'Practice'} Quiz
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
