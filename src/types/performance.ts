import type { QuizResult } from './quiz';

export type NavRoute =
  | 'dashboard'
  | 'quiz'
  | 'study'
  | 'topics'
  | 'performance'
  | 'about';

export interface TopicAccuracyStat {
  topic: string;
  attempted: number;
  correct: number;
  accuracy: number;
}

export interface SessionPerformanceState {
  quizHistory: QuizResult[];
  totalAttempted: number;
  totalCorrect: number;
  totalIncorrect: number;
  overallAccuracy: number;
  quizzesCompleted: number;
}
