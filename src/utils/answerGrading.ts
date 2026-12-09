import type { AnatomyQuestion, ChoiceType, OptionKey } from '../types/question';
import type { QuestionReviewItem, QuizMode, QuizResult } from '../types/quiz';

const OPTION_ORDER: OptionKey[] = ['A', 'B', 'C', 'D'];

export function normalizeOptionSelections(options: OptionKey[]): OptionKey[] {
  const unique = new Set<OptionKey>(options);
  return OPTION_ORDER.filter((key) => unique.has(key));
}

export function isSelectionCorrect(
  selected: OptionKey[],
  correct: OptionKey[],
  choiceType: ChoiceType
): boolean {
  const normSelected = normalizeOptionSelections(selected);
  const normCorrect = normalizeOptionSelections(correct);

  if (normSelected.length === 0 || normCorrect.length === 0) {
    return false;
  }

  if (choiceType === 'single') {
    return normSelected.length === 1 && normCorrect.length === 1 && normSelected[0] === normCorrect[0];
  }

  if (normSelected.length !== normCorrect.length) {
    return false;
  }

  return normSelected.every((val, index) => val === normCorrect[index]);
}

export function formatOptionKeys(options: OptionKey[]): string {
  const norm = normalizeOptionSelections(options);
  return norm.length > 0 ? norm.join(', ') : 'None';
}

export function gradeQuiz(params: {
  id: string;
  mode: QuizMode;
  topic: string;
  questions: AnatomyQuestion[];
  selections: Record<string, OptionKey[]>;
  startedAt: number;
  finishedAt: number;
  isTimed: boolean;
  timedOut?: boolean;
}): QuizResult {
  const {
    id,
    mode,
    topic,
    questions,
    selections,
    startedAt,
    finishedAt,
    isTimed,
    timedOut = false,
  } = params;

  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  const reviews: QuestionReviewItem[] = questions.map((q) => {
    const selected = normalizeOptionSelections(selections[q.id] ?? []);
    const isUnanswered = selected.length === 0;
    const isCorrect = !isUnanswered && isSelectionCorrect(selected, q.correctAnswers, q.choiceType);

    if (isUnanswered) {
      unansweredCount += 1;
    } else if (isCorrect) {
      correctCount += 1;
    } else {
      incorrectCount += 1;
    }

    return {
      question: q,
      selectedAnswers: selected,
      isCorrect,
      isUnanswered,
    };
  });

  const totalQuestions = questions.length;
  const percentage =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const timeTakenSeconds = isTimed
    ? Math.max(0, Math.round((finishedAt - startedAt) / 1000))
    : null;

  return {
    id,
    mode,
    topic,
    totalQuestions,
    correctCount,
    incorrectCount,
    unansweredCount,
    percentage,
    timeTakenSeconds,
    timedOut,
    completedAt: finishedAt,
    reviews,
  };
}
