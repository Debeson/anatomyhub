import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Shuffle,
} from 'lucide-react';
import { ApiStatusBanner } from '../components/ApiStatusBanner';
import { ProgressBar } from '../components/ProgressBar';
import type { AnatomyQuestion, ApiErrorInfo, TopicSummary } from '../types/question';
import { formatOptionKeys } from '../utils/answerGrading';
import { shuffleQuestions } from '../utils/shuffleQuestions';

interface StudyModeProps {
  questions: AnatomyQuestion[];
  topics: TopicSummary[];
  initialTopic?: string;
  bookmarkedIds: string[];
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: ApiErrorInfo | null;
  onToggleBookmark: (id: string) => void;
  onRetry: () => void;
  onLoadMore: () => void;
}

export const StudyMode: React.FC<StudyModeProps> = ({
  questions,
  topics,
  initialTopic = 'ALL',
  bookmarkedIds,
  hasMore,
  isLoading,
  isLoadingMore,
  error,
  onToggleBookmark,
  onRetry,
  onLoadMore,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<string>(initialTopic);
  const [bookmarkedOnly, setBookmarkedOnly] = useState<boolean>(false);
  const [isShuffled, setIsShuffled] = useState<boolean>(false);
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSelectedTopic(initialTopic);
    setCurrentIndex(0);
  }, [initialTopic]);

  const studyDeck = useMemo(() => {
    let filtered =
      selectedTopic === 'ALL'
        ? questions
        : questions.filter((q) => q.topicName === selectedTopic);

    if (bookmarkedOnly) {
      filtered = filtered.filter((q) => bookmarkedIds.includes(q.id));
    }

    if (isShuffled) {
      return shuffleQuestions(filtered);
    }

    return filtered;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookmarkedIds, bookmarkedOnly, isShuffled, questions, selectedTopic, shuffleSeed]);

  useEffect(() => {
    if (currentIndex >= studyDeck.length && studyDeck.length > 0) {
      setCurrentIndex(studyDeck.length - 1);
    }
  }, [currentIndex, studyDeck.length]);

  const currentQuestion = studyDeck[currentIndex] ?? null;
  const isRevealed = currentQuestion ? Boolean(revealedIds[currentQuestion.id]) : false;
  const isBookmarked = currentQuestion
    ? bookmarkedIds.includes(currentQuestion.id)
    : false;

  const handleToggleShuffle = () => {
    setIsShuffled((prev) => !prev);
    setShuffleSeed((s) => s + 1);
    setCurrentIndex(0);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {(isLoading || error) && (
        <ApiStatusBanner isLoading={isLoading} error={error} onRetry={onRetry} />
      )}

      {/* Study Controls Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter study questions by topic"
              value={selectedTopic}
              onChange={(e) => {
                setSelectedTopic(e.target.value);
                setCurrentIndex(0);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F2942] focus:border-[#0D9488] focus:outline-none sm:text-sm"
            >
              <option value="ALL">All Anatomy Topics ({questions.length})</option>
              {topics.map((t) => (
                <option key={t.name} value={t.name}>
                  {t.name} ({t.count})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setBookmarkedOnly((prev) => !prev);
                setCurrentIndex(0);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                bookmarkedOnly
                  ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${
                  bookmarkedOnly ? 'fill-[#0D9488] text-[#0D9488]' : ''
                }`}
              />
              <span>Bookmarked ({bookmarkedIds.length})</span>
            </button>

            <button
              type="button"
              onClick={handleToggleShuffle}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                isShuffled
                  ? 'border-[#0F2942] bg-[#0F2942] text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>{isShuffled ? 'Shuffled' : 'Shuffle'}</span>
            </button>
          </div>

          {hasMore && (
            <button
              type="button"
              disabled={isLoadingMore || isLoading}
              onClick={onLoadMore}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0F2942] hover:bg-slate-100 disabled:opacity-50"
            >
              {isLoadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0D9488]" />}
              <span>Load More Qs</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {!isLoading && !currentQuestion && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 font-display text-lg font-bold text-[#0F2942]">
            {bookmarkedOnly
              ? 'No bookmarked questions in this filter'
              : 'No Anatomy questions available'}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {bookmarkedOnly
              ? 'Bookmark questions while studying to review them here later in this session.'
              : 'Try selecting All Anatomy Topics or loading more questions from the API.'}
          </p>
          {bookmarkedOnly && (
            <button
              type="button"
              onClick={() => setBookmarkedOnly(false)}
              className="mt-4 rounded-xl bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A1E33]"
            >
              Show All Study Questions
            </button>
          )}
        </div>
      )}

      {/* Active Study Card */}
      {currentQuestion && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[#0F2942] px-2.5 py-1 text-xs font-semibold text-white">
                  Card {currentIndex + 1} of {studyDeck.length}
                </span>
                <span className="rounded-lg bg-[#0D9488]/10 px-2.5 py-1 text-xs font-semibold text-[#0F766E]">
                  {currentQuestion.topicName}
                </span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  {currentQuestion.choiceType === 'multi'
                    ? 'Multi-choice'
                    : 'Single-choice'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onToggleBookmark(currentQuestion.id)}
                aria-pressed={isBookmarked}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isBookmarked
                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${
                    isBookmarked ? 'fill-amber-500 text-amber-500' : ''
                  }`}
                />
                <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
              </button>
            </div>

            <div className="mt-4">
              <ProgressBar current={currentIndex + 1} total={studyDeck.length} />
            </div>

            <h2 className="mt-6 font-display text-lg font-bold leading-snug text-[#0F2942] sm:text-xl">
              {currentQuestion.question}
            </h2>

            <div className="mt-5 space-y-2.5">
              {currentQuestion.options.map((opt) => {
                const isCorrectOpt = currentQuestion.correctAnswers.includes(opt.key);
                return (
                  <div
                    key={opt.key}
                    className={`flex items-center gap-3.5 rounded-xl border p-4 text-sm sm:text-[15px] ${
                      isRevealed && isCorrectOpt
                        ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-950'
                        : 'border-slate-200 bg-slate-50/50 text-[#0F2942]'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                        isRevealed && isCorrectOpt
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white text-[#0F2942]'
                      }`}
                    >
                      {opt.key}
                    </span>
                    <span className="flex-1">{opt.text}</span>
                    {isRevealed && isCorrectOpt && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Reveal Answer Toggle */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={() =>
                  setRevealedIds((prev) => ({
                    ...prev,
                    [currentQuestion.id]: !prev[currentQuestion.id],
                  }))
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0F766E] transition-colors"
              >
                {isRevealed ? (
                  <>
                    <EyeOff className="h-4 w-4" />
                    <span>Hide Answer</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4" />
                    <span>Reveal Answer & Explanation</span>
                  </>
                )}
              </button>

              {isRevealed && (
                <span className="text-sm font-semibold text-emerald-700">
                  Correct Answer: {formatOptionKeys(currentQuestion.correctAnswers)}
                </span>
              )}
            </div>

            {isRevealed && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#0F2942]">
                  Explanation
                </div>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {currentQuestion.explanation ??
                    'No explanation is available for this question.'}
                </p>
                {currentQuestion.explanation && (
                  <p className="mt-2.5 flex items-start gap-1.5 text-[11px] text-slate-500">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>
                      Dataset explanation provided for academic study only (not verified medical advice).
                    </span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Study Navigation */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F2942] shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              disabled={currentIndex >= studyDeck.length - 1}
              onClick={() =>
                setCurrentIndex((i) => Math.min(studyDeck.length - 1, i + 1))
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0A1E33] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Next Question</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
