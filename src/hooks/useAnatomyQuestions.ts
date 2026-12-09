import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AnatomyApiError,
  DEFAULT_BATCH_SIZE,
  ensureAnatomyQuestionCount,
  extractTopicsFromQuestions,
  fetchNextAnatomyBatch,
  getAnatomyCacheStatus,
  getCachedAnatomyQuestions,
} from '../services/anatomyApi';
import type { AnatomyQuestion, ApiErrorInfo, TopicSummary } from '../types/question';

export interface UseAnatomyQuestionsResult {
  questions: AnatomyQuestion[];
  topics: TopicSummary[];
  totalDatasetMatches: number | null;
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: ApiErrorInfo | null;
  retry: () => Promise<void>;
  loadMore: (batches?: number) => Promise<void>;
  ensureCount: (targetCount: number) => Promise<AnatomyQuestion[]>;
}

export function useAnatomyQuestions(): UseAnatomyQuestionsResult {
  const initialCache = getCachedAnatomyQuestions();
  const initialStatus = getAnatomyCacheStatus();

  const [questions, setQuestions] = useState<AnatomyQuestion[]>(initialCache);
  const [totalDatasetMatches, setTotalDatasetMatches] = useState<number | null>(
    initialStatus.totalDatasetMatches
  );
  const [hasMore, setHasMore] = useState<boolean>(initialStatus.hasMore);
  const [isLoading, setIsLoading] = useState<boolean>(initialCache.length === 0);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<ApiErrorInfo | null>(null);

  const loadInitial = useCallback(async () => {
    setError(null);
    if (getCachedAnatomyQuestions().length > 0) {
      const status = getAnatomyCacheStatus();
      setQuestions(getCachedAnatomyQuestions());
      setTotalDatasetMatches(status.totalDatasetMatches);
      setHasMore(status.hasMore);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const result = await fetchNextAnatomyBatch(DEFAULT_BATCH_SIZE);
      setQuestions(result.questions);
      setTotalDatasetMatches(result.totalDatasetMatches);
      setHasMore(result.hasMore);
    } catch (err) {
      if (err instanceof AnatomyApiError) {
        setError(err.info);
      } else {
        setError({
          kind: 'network',
          message: 'Unable to load Anatomy questions right now. Please try again.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  const loadMore = useCallback(async (batches: number = 1) => {
    setError(null);
    setIsLoadingMore(true);
    try {
      let latest = await fetchNextAnatomyBatch(DEFAULT_BATCH_SIZE);
      for (let i = 1; i < batches && latest.hasMore; i += 1) {
        latest = await fetchNextAnatomyBatch(DEFAULT_BATCH_SIZE);
      }
      setQuestions(latest.questions);
      setTotalDatasetMatches(latest.totalDatasetMatches);
      setHasMore(latest.hasMore);
    } catch (err) {
      if (err instanceof AnatomyApiError) {
        setError(err.info);
      } else {
        setError({
          kind: 'network',
          message: 'Unable to load additional Anatomy questions. Please try again.',
        });
      }
    } finally {
      setIsLoadingMore(false);
    }
  }, []);

  const ensureCount = useCallback(async (targetCount: number): Promise<AnatomyQuestion[]> => {
    setError(null);
    setIsLoadingMore(true);
    try {
      const latest = await ensureAnatomyQuestionCount(targetCount, 6);
      setQuestions(latest.questions);
      setTotalDatasetMatches(latest.totalDatasetMatches);
      setHasMore(latest.hasMore);
      return latest.questions;
    } catch (err) {
      if (err instanceof AnatomyApiError) {
        setError(err.info);
      } else {
        setError({
          kind: 'network',
          message: 'Unable to load additional Anatomy questions. Please try again.',
        });
      }
      return getCachedAnatomyQuestions();
    } finally {
      setIsLoadingMore(false);
    }
  }, []);

  const topics = useMemo(() => extractTopicsFromQuestions(questions), [questions]);

  return {
    questions,
    topics,
    totalDatasetMatches,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    retry: loadInitial,
    loadMore,
    ensureCount,
  };
}
