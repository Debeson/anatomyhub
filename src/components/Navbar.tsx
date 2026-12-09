import React from 'react';
import { Menu, RefreshCw, ShieldCheck, Stethoscope } from 'lucide-react';
import type { NavRoute } from '../types/performance';

interface NavbarProps {
  activeRoute: NavRoute;
  onOpenMobileMenu: () => void;
  loadedCount: number;
  isLoading: boolean;
  hasError: boolean;
  onRetry?: () => void;
}

const ROUTE_TITLES: Record<NavRoute, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Understand the Human Body. Test Your Knowledge.',
  },
  quiz: {
    title: 'Practice Quiz',
    subtitle: 'Configure and take timed or practice Anatomy assessments.',
  },
  study: {
    title: 'Study Mode',
    subtitle: 'Self-paced Anatomy review with answer reveal and explanations.',
  },
  topics: {
    title: 'Anatomy Topics',
    subtitle: 'Explore question sets grouped dynamically from retrieved records.',
  },
  performance: {
    title: 'My Performance',
    subtitle: 'Current browser session accuracy, history, and topic breakdown.',
  },
  about: {
    title: 'About Anatomy Hub',
    subtitle: 'Dataset attribution, academic scope, and technical architecture.',
  },
};

export const Navbar: React.FC<NavbarProps> = ({
  activeRoute,
  onOpenMobileMenu,
  loadedCount,
  isLoading,
  hasError,
  onRetry,
}) => {
  const meta = ROUTE_TITLES[activeRoute];

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0F2942] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0D9488] text-white">
              <Stethoscope className="h-4 w-4" />
            </div>
            <span className="font-display text-sm font-bold text-[#0F2942]">
              ANATOMY HUB
            </span>
          </div>

          <div className="hidden lg:block min-w-0">
            <h1 className="font-display text-lg font-bold text-[#0F2942] truncate">
              {meta.title}
            </h1>
            <p className="text-xs text-slate-500 truncate">{meta.subtitle}</p>
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2.5 shrink-0">
          {hasError && onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry API</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
              <ShieldCheck
                className={`h-3.5 w-3.5 ${
                  isLoading ? 'text-amber-500 animate-pulse' : 'text-[#0D9488]'
                }`}
              />
              <span className="hidden sm:inline">
                {isLoading
                  ? 'Fetching Anatomy questions...'
                  : `${loadedCount.toLocaleString()} Anatomy Qs ready`}
              </span>
              <span className="sm:hidden">
                {isLoading ? 'Loading...' : `${loadedCount} Qs`}
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
