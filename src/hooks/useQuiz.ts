import { useCallback, useEffect, useRef, useState } from 'react';
import type { AnatomyQuestion, OptionKey } from '../types/question';
import type { QuizConfig, QuizResult } from '../types/quiz';
import { gradeQuiz, normalizeOptionSelections } from '../utils/answerGrading';
import { shuffleQuestions } from '../utils/shuffleQuestions';

export type QuizStage = 'setup' | 'active' | 'results';

export interface UseQuizOptions {
  onQuizComplete: (result: QuizResult) => void;
}

export function useQuiz({ onQuizComplete }: UseQuizOptions) {
  const [stage, setStage] = useState<QuizStage>('setup');
  const [config, setConfig] = useState<QuizConfig>({
    questionCount: 10,
    mode: 'practice',
    topic: 'ALL',
    difficulty: 'all',
    timeLimitMinutes: 15,
  });
  const [quizQuestions, setQuizQuestions] = useState<AnatomyQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selections, setSelections] = useState<Record<string, OptionKey[]>>({});
  const [practiceCheckedIds, setPracticeCheckedIds] = useState<Record<string, boolean>>({});
  const [startedAt, setStartedAt] = useState<number>(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [setupError, setSetupError] = useState<string | null>(null);

  const submittedRef = useRef<boolean>(false);

  const finalizeQuiz = useCallback(
    (timedOut: boolean = false) => {
      if (submittedRef.current) return;
      submittedRef.current = true;

      const isTimed =
        config.mode === 'exam' &&
        config.timeLimitMinutes !== null &&
        config.timeLimitMinutes > 0;

      const graded = gradeQuiz({
        id: `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        mode: config.mode,
        topic: config.topic,
        questions: quizQuestions,
        selections,
        startedAt,
        finishedAt: Date.now(),
        isTimed,
        timedOut,
      });

      setResult(graded);
      setStage('results');
      onQuizComplete(graded);
    },
    [config, onQuizComplete, quizQuestions, selections, startedAt]
  );

  // Countdown timer for timed Exam Mode
  useEffect(() => {
    if (stage !== 'active' || config.mode !== 'exam' || remainingSeconds === null) {
      return;
    }

    if (remainingSeconds <= 0) {
      finalizeQuiz(true);
      return;
    }

    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev === null) return null;
        return Math.max(0, prev - 1);
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [config.mode, finalizeQuiz, remainingSeconds, stage]);

  const startQuiz = useCallback(
    (nextConfig: QuizConfig, availablePool: AnatomyQuestion[]): boolean => {
      setSetupError(null);
      const filtered =
        nextConfig.topic === 'ALL'
          ? availablePool
          : availablePool.filter((q) => q.topicName === nextConfig.topic);

      if (filtered.length < nextConfig.questionCount) {
        setSetupError(
          filtered.length === 0
            ? 'No Anatomy questions are currently available for the selected topic.'
            : `Only ${filtered.length} valid Anatomy question${filtered.length === 1 ? '' : 's'} available for this selection. Please choose a smaller quiz size or load more questions.`
        );
        return false;
      }

      const selectedQuestions = shuffleQuestions(filtered).slice(
        0,
        nextConfig.questionCount
      );

      submittedRef.current = false;
      setConfig(nextConfig);
      setQuizQuestions(selectedQuestions);
      setCurrentIndex(0);
      setSelections({});
      setPracticeCheckedIds({});
      setResult(null);
      setStartedAt(Date.now());
      setRemainingSeconds(
        nextConfig.mode === 'exam' &&
          nextConfig.timeLimitMinutes !== null &&
          nextConfig.timeLimitMinutes > 0
          ? nextConfig.timeLimitMinutes * 60
          : null
      );
      setStage('active');
      return true;
    },
    []
  );

  const toggleOption = useCallback(
    (question: AnatomyQuestion, key: OptionKey) => {
      if (stage !== 'active') return;

      // In Practice Mode, once checked/submitted, prevent changing the answer for this question
      if (config.mode === 'practice' && practiceCheckedIds[question.id]) {
        return;
      }

      if (question.choiceType === 'single') {
        setSelections((prev) => ({
          ...prev,
          [question.id]: [key],
        }));

        // In Practice Mode, selecting a single-choice option reveals immediate feedback
        if (config.mode === 'practice') {
          setPracticeCheckedIds((prev) => ({
            ...prev,
            [question.id]: true,
          }));
        }
        return;
      }

      // Multi-choice: toggle option without locking until student clicks Check Answer (in Practice) or submits (in Exam)
      setSelections((prev) => {
        const current = prev[question.id] ?? [];
        const exists = current.includes(key);
        const updated = exists
          ? current.filter((item) => item !== key)
          : [...current, key];
        return {
          ...prev,
          [question.id]: normalizeOptionSelections(updated),
        };
      });
    },
    [config.mode, practiceCheckedIds, stage]
  );

  const checkPracticeAnswer = useCallback(
    (questionId: string) => {
      if (config.mode !== 'practice' || stage !== 'active') return;
      const chosen = selections[questionId] ?? [];
      if (chosen.length === 0) return;
      setPracticeCheckedIds((prev) => ({
        ...prev,
        [questionId]: true,
      }));
    },
    [config.mode, selections, stage]
  );

  const goToQuestion = useCallback(
    (index: number) => {
      if (index < 0 || index >= quizQuestions.length) return;
      setCurrentIndex(index);
    },
    [quizQuestions.length]
  );

  const nextQuestion = useCallback(() => {
    setCurrentIndex((prev) => Math.min(quizQuestions.length - 1, prev + 1));
  }, [quizQuestions.length]);

  const prevQuestion = useCallback(() => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const resetToSetup = useCallback(() => {
    submittedRef.current = false;
    setStage('setup');
    setQuizQuestions([]);
    setSelections({});
    setPracticeCheckedIds({});
    setRemainingSeconds(null);
    setResult(null);
    setCurrentIndex(0);
    setSetupError(null);
  }, []);

  const retakeQuiz = useCallback(
    (availablePool: AnatomyQuestion[]) => {
      startQuiz(config, availablePool);
    },
    [config, startQuiz]
  );

  const hasUnfinishedExam = stage === 'active' && config.mode === 'exam';
  const hasActiveQuiz = stage === 'active';

  return {
    stage,
    config,
    setConfig,
    quizQuestions,
    currentIndex,
    currentQuestion: quizQuestions[currentIndex] ?? null,
    selections,
    practiceCheckedIds,
    remainingSeconds,
    result,
    setupError,
    setSetupError,
    hasUnfinishedExam,
    hasActiveQuiz,
    startQuiz,
    toggleOption,
    checkPracticeAnswer,
    goToQuestion,
    nextQuestion,
    prevQuestion,
    submitQuiz: finalizeQuiz,
    retakeQuiz,
    resetToSetup,
  };
}
