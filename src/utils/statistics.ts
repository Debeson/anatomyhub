import type { SessionPerformanceState, TopicAccuracyStat } from '../types/performance';
import type { QuizResult } from '../types/quiz';

export function computeSessionPerformance(
  quizHistory: QuizResult[]
): SessionPerformanceState {
  let totalCorrect = 0;
  let totalIncorrect = 0;

  for (const quiz of quizHistory) {
    totalCorrect += quiz.correctCount;
    totalIncorrect += quiz.incorrectCount;
  }

  const totalAttempted = totalCorrect + totalIncorrect;
  const overallAccuracy =
    totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  return {
    quizHistory,
    totalAttempted,
    totalCorrect,
    totalIncorrect,
    overallAccuracy,
    quizzesCompleted: quizHistory.length,
  };
}

export function computeTopicBreakdown(
  quizHistory: QuizResult[]
): TopicAccuracyStat[] {
  const topicMap = new Map<string, { attempted: number; correct: number }>();

  for (const quiz of quizHistory) {
    for (const review of quiz.reviews) {
      if (review.isUnanswered) continue;
      const topic = review.question.topicName;
      const current = topicMap.get(topic) ?? { attempted: 0, correct: 0 };
      current.attempted += 1;
      if (review.isCorrect) {
        current.correct += 1;
      }
      topicMap.set(topic, current);
    }
  }

  return Array.from(topicMap.entries())
    .map(([topic, stats]) => ({
      topic,
      attempted: stats.attempted,
      correct: stats.correct,
      accuracy:
        stats.attempted > 0
          ? Math.round((stats.correct / stats.attempted) * 100)
          : 0,
    }))
    .sort((a, b) => b.attempted - a.attempted);
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) {
    return `${secs}s`;
  }
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}
