import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  Search,
} from 'lucide-react';
import { ApiStatusBanner } from '../components/ApiStatusBanner';
import { TopicCard } from '../components/TopicCard';
import type { AnatomyQuestion, ApiErrorInfo, TopicSummary } from '../types/question';
import { formatOptionKeys } from '../utils/answerGrading';

interface TopicsProps {
  questions: AnatomyQuestion[];
  topics: TopicSummary[];
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: ApiErrorInfo | null;
  onRetry: () => void;
  onLoadMore: () => void;
  onStartTopicQuiz: (topicName: string) => void;
  onStudyTopic: (topicName: string) => void;
}

export const Topics: React.FC<TopicsProps> = ({
  questions,
  topics,
  hasMore,
  isLoading,
  isLoadingMore,
  error,
  onRetry,
  onLoadMore,
  onStartTopicQuiz,
  onStudyTopic,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'count' | 'alpha'>('count');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? topics.filter((t) => t.name.toLowerCase().includes(q))
      : topics;

    return [...list].sort((a, b) =>
      sortBy === 'count'
        ? b.count - a.count || a.name.localeCompare(b.name)
        : a.name.localeCompare(b.name)
    );
  }, [searchQuery, sortBy, topics]);

  const topicQuestions = useMemo(() => {
    if (!selectedTopic) return [];
    return questions.filter((q) => q.topicName === selectedTopic);
  }, [questions, selectedTopic]);

  // Topic Drilldown View
  if (selectedTopic) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
          <div>
            <button
              type="button"
              onClick={() => setSelectedTopic(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to All Topics</span>
            </button>
            <h2 className="mt-2 font-display text-xl font-bold text-[#0F2942] sm:text-2xl">
              {selectedTopic}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing {topicQuestions.length}{' '}
              {topicQuestions.length === 1 ? 'question' : 'questions'} where{' '}
              <span className="font-mono">subject_name === &quot;Anatomy&quot;</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onStudyTopic(selectedTopic)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D9488] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0F766E] transition-colors"
            >
              <BookOpen className="h-4 w-4" />
              <span>Study This Topic</span>
            </button>
            <button
              type="button"
              disabled={topicQuestions.length < 5}
              onClick={() => onStartTopicQuiz(selectedTopic)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2942] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0A1E33] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 transition-colors"
              title={
                topicQuestions.length < 5
                  ? 'At least 5 questions required for a quiz'
                  : undefined
              }
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>Quiz This Topic</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {topicQuestions.map((q, idx) => {
            const isRevealed = Boolean(revealedMap[q.id]);
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-[#0F2942]">
                      #{idx + 1}
                    </span>
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                      {q.choiceType === 'multi' ? 'Multi-choice' : 'Single-choice'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setRevealedMap((prev) => ({
                        ...prev,
                        [q.id]: !prev[q.id],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2942] hover:bg-slate-50"
                  >
                    {isRevealed ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>Hide Answer</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        <span>Reveal Answer</span>
                      </>
                    )}
                  </button>
                </div>

                <h3 className="mt-3 font-display text-base font-bold text-[#0F2942]">
                  {q.question}
                </h3>

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt) => {
                    const isRight = q.correctAnswers.includes(opt.key);
                    return (
                      <div
                        key={opt.key}
                        className={`flex items-start gap-2.5 rounded-xl border p-3 text-sm ${
                          isRevealed && isRight
                            ? 'border-emerald-400 bg-emerald-50 font-semibold text-emerald-950'
                            : 'border-slate-200 bg-slate-50/50 text-slate-700'
                        }`}
                      >
                        <span className="font-bold text-[#0F2942]">{opt.key}.</span>
                        <span className="flex-1">{opt.text}</span>
                        {isRevealed && isRight && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {isRevealed && (
                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="text-xs font-bold text-emerald-700">
                      Correct Answer: {formatOptionKeys(q.correctAnswers)}
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                      {q.explanation ??
                        'No explanation is available for this question.'}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Topics Directory View
  return (
    <div className="space-y-6">
      {(isLoading || error) && (
        <ApiStatusBanner isLoading={isLoading} error={error} onRetry={onRetry} />
      )}

      {/* Search & Controls */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0D9488]">
              <Layers className="h-4 w-4" />
              <span>Extracted From API Records</span>
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-[#0F2942]">
              Anatomy Topics ({topics.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Only topics present in retrieved <span className="font-mono">subject_name === &quot;Anatomy&quot;</span> records are shown.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64 sm:flex-initial">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topics..."
                aria-label="Search Anatomy topics"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none"
              />
            </div>

            <select
              aria-label="Sort topics"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'count' | 'alpha')}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F2942] focus:border-[#0D9488] focus:outline-none"
            >
              <option value="count">Most Questions</option>
              <option value="alpha">Alphabetical (A–Z)</option>
            </select>

            {hasMore && (
              <button
                type="button"
                disabled={isLoadingMore || isLoading}
                onClick={onLoadMore}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2942] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0A1E33] disabled:opacity-50"
              >
                {isLoadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Load More Qs</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Topic Grid */}
      {!isLoading && filteredTopics.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Layers className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 font-display text-base font-bold text-[#0F2942]">
            No matching Anatomy topics found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {searchQuery
              ? 'Try clearing your search filter or loading additional questions from the dataset.'
              : 'No Anatomy topics have been retrieved yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTopics.map((topic) => (
            <TopicCard
              key={topic.name}
              topic={topic}
              onViewTopic={(name) => {
                setSelectedTopic(name);
                setRevealedMap({});
              }}
              onStartTopicQuiz={onStartTopicQuiz}
              onStudyTopic={onStudyTopic}
            />
          ))}
        </div>
      )}
    </div>
  );
};
