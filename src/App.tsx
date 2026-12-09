import { useCallback, useState } from 'react';
import { ConfirmModal } from './components/ConfirmModal';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { useAnatomyQuestions } from './hooks/useAnatomyQuestions';
import { useQuiz } from './hooks/useQuiz';
import { useSessionPerformance } from './hooks/useSessionPerformance';
import { About } from './pages/About';
import { Dashboard } from './pages/Dashboard';
import { Performance } from './pages/Performance';
import { PracticeQuiz } from './pages/PracticeQuiz';
import { StudyMode } from './pages/StudyMode';
import { Topics } from './pages/Topics';
import type { NavRoute } from './types/performance';

export function App() {
  const [activeRoute, setActiveRoute] = useState<NavRoute>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [studyInitialTopic, setStudyInitialTopic] = useState<string>('ALL');
  const [pendingRoute, setPendingRoute] = useState<NavRoute | null>(null);

  const {
    questions,
    topics,
    totalDatasetMatches,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    retry,
    loadMore,
  } = useAnatomyQuestions();

  const {
    performance,
    topicBreakdown,
    bookmarkedIds,
    recordQuizResult,
    clearSessionStats,
    toggleBookmark,
  } = useSessionPerformance();

  const quiz = useQuiz({
    onQuizComplete: recordQuizResult,
  });

  const navigateTo = useCallback(
    (nextRoute: NavRoute) => {
      if (nextRoute === activeRoute) return;

      // Require confirmation before leaving an unfinished Exam Mode quiz
      if (quiz.hasUnfinishedExam && activeRoute === 'quiz') {
        setPendingRoute(nextRoute);
        return;
      }

      setActiveRoute(nextRoute);
    },
    [activeRoute, quiz.hasUnfinishedExam]
  );

  const handleStartTopicQuiz = useCallback(
    (topicName: string) => {
      const topicCount = questions.filter(
        (q) => q.topicName === topicName
      ).length;
      const defaultCount = topicCount >= 10 ? 10 : 5;
      quiz.resetToSetup();
      quiz.setConfig((prev) => ({
        ...prev,
        topic: topicName,
        questionCount: defaultCount,
      }));
      setActiveRoute('quiz');
    },
    [questions, quiz]
  );

  const handleStudyTopic = useCallback((topicName: string) => {
    setStudyInitialTopic(topicName);
    setActiveRoute('study');
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#0F2942]">
      <Sidebar
        activeRoute={activeRoute}
        onNavigate={navigateTo}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        loadedQuestionCount={questions.length}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Navbar
          activeRoute={activeRoute}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          loadedCount={questions.length}
          isLoading={isLoading}
          hasError={Boolean(error)}
          onRetry={() => void retry()}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeRoute === 'dashboard' && (
            <Dashboard
              performance={performance}
              loadedCount={questions.length}
              topicCount={topics.length}
              totalDatasetMatches={totalDatasetMatches}
              hasMore={hasMore}
              isLoading={isLoading}
              isLoadingMore={isLoadingMore}
              error={error}
              onRetry={() => void retry()}
              onLoadMore={() => void loadMore(1)}
              onNavigate={navigateTo}
            />
          )}

          {activeRoute === 'quiz' && (
            <PracticeQuiz
              quiz={quiz}
              questions={questions}
              topics={topics}
              hasMore={hasMore}
              isLoading={isLoading}
              isLoadingMore={isLoadingMore}
              error={error}
              onRetry={() => void retry()}
              onLoadMore={() => void loadMore(1)}
              onReturnDashboard={() => navigateTo('dashboard')}
            />
          )}

          {activeRoute === 'study' && (
            <StudyMode
              questions={questions}
              topics={topics}
              initialTopic={studyInitialTopic}
              bookmarkedIds={bookmarkedIds}
              hasMore={hasMore}
              isLoading={isLoading}
              isLoadingMore={isLoadingMore}
              error={error}
              onToggleBookmark={toggleBookmark}
              onRetry={() => void retry()}
              onLoadMore={() => void loadMore(1)}
            />
          )}

          {activeRoute === 'topics' && (
            <Topics
              questions={questions}
              topics={topics}
              hasMore={hasMore}
              isLoading={isLoading}
              isLoadingMore={isLoadingMore}
              error={error}
              onRetry={() => void retry()}
              onLoadMore={() => void loadMore(1)}
              onStartTopicQuiz={handleStartTopicQuiz}
              onStudyTopic={handleStudyTopic}
            />
          )}

          {activeRoute === 'performance' && (
            <Performance
              performance={performance}
              topicBreakdown={topicBreakdown}
              onClearStats={clearSessionStats}
              onStartQuiz={() => navigateTo('quiz')}
            />
          )}

          {activeRoute === 'about' && <About />}
        </main>
      </div>

      {/* Navigation Guard for Unfinished Exam Mode */}
      <ConfirmModal
        open={pendingRoute !== null}
        title="Leave unfinished Exam Mode quiz?"
        message="You are currently in an active Exam Mode session. Leaving this page will discard your current answers and stop the exam timer."
        confirmLabel="Leave Exam"
        cancelLabel="Stay in Exam"
        variant="danger"
        onConfirm={() => {
          const target = pendingRoute;
          setPendingRoute(null);
          quiz.resetToSetup();
          if (target) {
            setActiveRoute(target);
          }
        }}
        onCancel={() => setPendingRoute(null)}
      />
    </div>
  );
}

export default App;
