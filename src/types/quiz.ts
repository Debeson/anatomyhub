import type { AnatomyQuestion, OptionKey } from './question';

export type QuizMode = 'practice' | 'exam';

export type DifficultyOption = 'all' | 'easy' | 'medium' | 'hard';

export interface QuizConfig {
  questionCount: number;
  mode: QuizMode;
  topic: string; // 'ALL' or exact normalized topicName
  difficulty: DifficultyOption;
  timeLimitMinutes: number | null; // Used in exam mode; null means untimed
}

export interface QuestionReviewItem {
  question: AnatomyQuestion;
  selectedAnswers: OptionKey[];
  isCorrect: boolean;
  isUnanswered: boolean;
}

export interface QuizResult {
  id: string;
  mode: QuizMode;
  topic: string;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  percentage: number;
  timeTakenSeconds: number | null;
  timedOut: boolean;
  completedAt: number;
  reviews: QuestionReviewItem[];
}
