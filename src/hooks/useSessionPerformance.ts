import { useCallback, useMemo, useState } from 'react';
import type { QuizResult } from '../types/quiz';
import { computeSessionPerformance, computeTopicBreakdown } from '../utils/statistics';

const SESSION_HISTORY_KEY = 'anatomy_hub_session_history_v1';
const SESSION_BOOKMARKS_KEY = 'anatomy_hub_session_bookmarks_v1';

function readSessionJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeSessionJson<T>(key: string, value: T): void {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Gracefully ignore if sessionStorage is unavailable or full
  }
}

export function useSessionPerformance() {
  const [quizHistory, setQuizHistory] = useState<QuizResult[]>(() =>
    readSessionJson<QuizResult[]>(SESSION_HISTORY_KEY, [])
  );
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    readSessionJson<string[]>(SESSION_BOOKMARKS_KEY, [])
  );

  const recordQuizResult = useCallback((result: QuizResult) => {
    setQuizHistory((prev) => {
      const updated = [result, ...prev];
      writeSessionJson(SESSION_HISTORY_KEY, updated);
      return updated;
    });
  }, []);

  const clearSessionStats = useCallback(() => {
    setQuizHistory([]);
    try {
      window.sessionStorage.removeItem(SESSION_HISTORY_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const toggleBookmark = useCallback((questionId: string) => {
    setBookmarkedIds((prev) => {
      const exists = prev.includes(questionId);
      const updated = exists
        ? prev.filter((id) => id !== questionId)
        : [...prev, questionId];
      writeSessionJson(SESSION_BOOKMARKS_KEY, updated);
      return updated;
    });
  }, []);

  const performance = useMemo(
    () => computeSessionPerformance(quizHistory),
    [quizHistory]
  );

  const topicBreakdown = useMemo(
    () => computeTopicBreakdown(quizHistory),
    [quizHistory]
  );

  return {
    performance,
    topicBreakdown,
    bookmarkedIds,
    recordQuizResult,
    clearSessionStats,
    toggleBookmark,
  };
}
