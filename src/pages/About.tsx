import React from 'react';
import {
  BookOpenCheck,
  Database,
  ExternalLink,
  Filter,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import {
  getAnatomyCacheStatus,
  MEDMCQA_DATASET,
} from '../services/anatomyApi';

export const About: React.FC = () => {
  const cacheStatus = getAnatomyCacheStatus();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F2942] text-white">
            <Stethoscope className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0F2942]">
              ANATOMY HUB
            </h2>
            <p className="mt-1 text-sm font-medium text-[#0D9488]">
              Understand the Human Body. Test Your Knowledge.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Anatomy Hub is a frontend-only academic study and assessment platform built for university students learning human anatomy. It connects directly to the public Hugging Face Dataset Viewer API to deliver real medical anatomy multiple-choice questions without requiring an account, login, or external database.
            </p>
          </div>
        </div>
      </section>

      {/* Architecture & Dataset Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0D9488]">
            <Database className="h-4 w-4" />
            <span>Question Source</span>
          </div>
          <h3 className="mt-2 font-display text-lg font-bold text-[#0F2942]">
            MedMCQA via Hugging Face API
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Questions are fetched live using the browser Fetch API from the{' '}
            <span className="font-mono text-xs text-[#0F2942]">{MEDMCQA_DATASET}</span>{' '}
            dataset through Hugging Face&apos;s public Dataset Viewer endpoints.
          </p>
          <a
            href="https://huggingface.co/datasets/openlifescienceai/medmcqa"
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
          >
            <span>View dataset on Hugging Face</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0D9488]">
            <Filter className="h-4 w-4" />
            <span>Strict Subject Filtering</span>
          </div>
          <h3 className="mt-2 font-display text-lg font-bold text-[#0F2942]">
            Anatomy-Only Guarantee
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Every record is strictly validated against the dataset&apos;s{' '}
            <span className="font-mono text-xs text-[#0F2942]">
              subject_name === &quot;Anatomy&quot;
            </span>{' '}
            field, deduplicated by unique ID, and checked for four complete options before appearing in any quiz or study session.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0D9488]">
            <ShieldCheck className="h-4 w-4" />
            <span>Privacy & Session State</span>
          </div>
          <h3 className="mt-2 font-display text-lg font-bold text-[#0F2942]">
            Zero Database or Backend
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Anatomy Hub does not store data on any remote server or external database. Retrieved questions are cached in memory for your current browser session to avoid redundant API requests, and quiz metrics remain strictly within your browser session.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0D9488]">
            <BookOpenCheck className="h-4 w-4" />
            <span>Academic Disclaimer</span>
          </div>
          <h3 className="mt-2 font-display text-lg font-bold text-[#0F2942]">
            Study Reference Notice
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Questions, answer keys, and explanations are surfaced directly from the MedMCQA dataset for university exam preparation and self-study. Explanations are not verified clinical or medical advice; always cross-check with your primary anatomy textbooks and course faculty.
          </p>
        </div>
      </div>

      {/* Live Diagnostics */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <h3 className="font-display text-base font-bold text-[#0F2942]">
          Session API Diagnostics
        </h3>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="text-[11px] font-semibold uppercase text-slate-500">
              Cached Anatomy Qs
            </div>
            <div className="mt-1 font-display text-lg font-bold text-[#0F2942]">
              {cacheStatus.cachedCount}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="text-[11px] font-semibold uppercase text-slate-500">
              Dataset Total
            </div>
            <div className="mt-1 font-display text-lg font-bold text-[#0F2942]">
              {cacheStatus.totalDatasetMatches !== null
                ? cacheStatus.totalDatasetMatches.toLocaleString()
                : 'Unknown'}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="text-[11px] font-semibold uppercase text-slate-500">
              API Mode
            </div>
            <div className="mt-1 font-display text-sm font-bold text-[#0D9488]">
              {cacheStatus.usingFallbackRowsEndpoint ? '/rows fallback' : '/filter endpoint'}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="text-[11px] font-semibold uppercase text-slate-500">
              More Available
            </div>
            <div className="mt-1 font-display text-sm font-bold text-[#0F2942]">
              {cacheStatus.hasMore ? 'Yes' : 'End reached'}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
