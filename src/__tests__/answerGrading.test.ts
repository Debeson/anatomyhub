import { describe, expect, it } from 'vitest';
import type { AnatomyQuestion } from '../types/question';
import { gradeQuiz, isSelectionCorrect } from '../utils/answerGrading';
import { shuffleQuestions } from '../utils/shuffleQuestions';
import { computeSessionPerformance, computeTopicBreakdown } from '../utils/statistics';

const makeQuestion = (
  id: string,
  correctAnswers: ('A' | 'B' | 'C' | 'D')[],
  choiceType: 'single' | 'multi' = 'single',
  topicName: string = 'Thorax'
): AnatomyQuestion => ({
  id,
  question: `Question ${id}`,
  options: [
    { key: 'A', text: 'Option A' },
    { key: 'B', text: 'Option B' },
    { key: 'C', text: 'Option C' },
    { key: 'D', text: 'Option D' },
  ],
  correctAnswers,
  choiceType,
  explanation: null,
  subjectName: 'Anatomy',
  topicName,
  rawTopicName: topicName,
});

describe('answerGrading & statistics utilities', () => {
  it('grades single-choice selections accurately', () => {
    expect(isSelectionCorrect(['B'], ['B'], 'single')).toBe(true);
    expect(isSelectionCorrect(['A'], ['B'], 'single')).toBe(false);
    expect(isSelectionCorrect([], ['B'], 'single')).toBe(false);
    expect(isSelectionCorrect(['A', 'B'], ['B'], 'single')).toBe(false);
  });

  it('grades multi-choice selections using exact set match', () => {
    expect(isSelectionCorrect(['C', 'A'], ['A', 'C'], 'multi')).toBe(true);
    expect(isSelectionCorrect(['A'], ['A', 'C'], 'multi')).toBe(false);
    expect(isSelectionCorrect(['A', 'B', 'C'], ['A', 'C'], 'multi')).toBe(false);
    expect(isSelectionCorrect(['D'], ['D'], 'multi')).toBe(true);
  });

  it('grades a full quiz including unanswered questions and timed duration', () => {
    const q1 = makeQuestion('q1', ['A'], 'single', 'Thorax');
    const q2 = makeQuestion('q2', ['B', 'D'], 'multi', 'Neuroanatomy');
    const q3 = makeQuestion('q3', ['C'], 'single', 'Thorax');

    const result = gradeQuiz({
      id: 'quiz-1',
      mode: 'exam',
      topic: 'ALL',
      questions: [q1, q2, q3],
      selections: {
        q1: ['A'],
        q2: ['B'],
      },
      startedAt: 1000,
      finishedAt: 61000,
      isTimed: true,
    });

    expect(result.correctCount).toBe(1);
    expect(result.incorrectCount).toBe(1);
    expect(result.unansweredCount).toBe(1);
    expect(result.percentage).toBe(33);
    expect(result.timeTakenSeconds).toBe(60);

    const perf = computeSessionPerformance([result]);
    expect(perf.totalAttempted).toBe(2);
    expect(perf.totalCorrect).toBe(1);
    expect(perf.totalIncorrect).toBe(1);
    expect(perf.overallAccuracy).toBe(50);

    const breakdown = computeTopicBreakdown([result]);
    expect(breakdown).toEqual([
      { topic: 'Thorax', attempted: 1, correct: 1, accuracy: 100 },
      { topic: 'Neuroanatomy', attempted: 1, correct: 0, accuracy: 0 },
    ]);
  });

  it('shuffles questions without mutating original array', () => {
    const original = [1, 2, 3, 4, 5, 6, 7, 8];
    const shuffled = shuffleQuestions(original);
    expect(original).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(shuffled).toHaveLength(original.length);
    expect([...shuffled].sort((a, b) => a - b)).toEqual(original);
  });
});
