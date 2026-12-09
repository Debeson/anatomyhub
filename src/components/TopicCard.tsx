import React from 'react';
import { ArrowRight, BookOpen, ClipboardCheck, Layers } from 'lucide-react';
import type { TopicSummary } from '../types/question';

interface TopicCardProps {
  topic: TopicSummary;
  onViewTopic: (topicName: string) => void;
  onStartTopicQuiz: (topicName: string) => void;
  onStudyTopic: (topicName: string) => void;
}

export const TopicCard: React.FC<TopicCardProps> = ({
  topic,
  onViewTopic,
  onStartTopicQuiz,
  onStudyTopic,
}) => {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:border-[#0D9488]/40 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0D9488]/10 text-[#0D9488]">
            <Layers className="h-5 w-5" />
          </div>
          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#0F2942]">
            {topic.count} {topic.count === 1 ? 'question' : 'questions'}
          </span>
        </div>

        <h3 className="mt-4 font-display text-base font-bold text-[#0F2942] line-clamp-2">
          {topic.name}
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Verified Anatomy records retrieved in this session
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => onViewTopic(topic.name)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F2942] hover:bg-slate-50 transition-colors"
        >
          <span>Browse</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onStudyTopic(topic.name)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0D9488]/10 px-3 py-2 text-xs font-semibold text-[#0F766E] hover:bg-[#0D9488]/20 transition-colors"
          title="Open in Study Mode"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Study</span>
        </button>
        <button
          type="button"
          onClick={() => onStartTopicQuiz(topic.name)}
          disabled={topic.count < 5}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F2942] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0A1E33] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 transition-colors"
          title={
            topic.count < 5
              ? 'At least 5 retrieved questions needed for a quiz'
              : 'Start a Practice Quiz for this topic'
          }
        >
          <ClipboardCheck className="h-3.5 w-3.5" />
          <span>Quiz</span>
        </button>
      </div>
    </div>
  );
};
