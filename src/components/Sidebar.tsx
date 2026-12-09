import React from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Info,
  Layers,
  LayoutDashboard,
  Stethoscope,
  X,
} from 'lucide-react';
import type { NavRoute } from '../types/performance';

interface SidebarProps {
  activeRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  loadedQuestionCount: number;
}

interface NavItem {
  id: NavRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'quiz', label: 'Practice Quiz', icon: ClipboardCheck },
  { id: 'study', label: 'Study Mode', icon: BookOpen },
  { id: 'topics', label: 'Topics', icon: Layers },
  { id: 'performance', label: 'My Performance', icon: BarChart3 },
  { id: 'about', label: 'About', icon: Info },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  loadedQuestionCount,
}) => {
  const handleSelect = (route: NavRoute) => {
    onNavigate(route);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-[#0F2942] text-white">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] rounded-lg"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0D9488] text-white shadow-sm">
            <Stethoscope className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-base font-bold tracking-tight text-white">
              ANATOMY HUB
            </div>
            <div className="text-[11px] font-medium text-teal-200/80">
              University Study Platform
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-5">
        <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Learning Workspace
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] ${
                isActive
                  ? 'bg-[#0D9488] text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-400 group-hover:text-teal-300'
                }`}
              />
              <span>{item.label}</span>
              {isActive && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Info Card */}
      <div className="border-t border-white/10 p-4">
        <div className="rounded-xl bg-[#0A1E33] p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-300">
            <Award className="h-4 w-4 shrink-0" />
            <span>MedMCQA Anatomy</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            {loadedQuestionCount > 0
              ? `${loadedQuestionCount.toLocaleString()} verified Anatomy questions loaded in this session.`
              : 'Connecting to Hugging Face Dataset Viewer API.'}
          </p>
          <p className="mt-2 text-[11px] text-slate-400">
            Subject filter: <span className="font-mono text-teal-200">Anatomy</span>
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
        {navContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#0F2942]/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-50 flex w-72 max-w-[85vw] flex-col shadow-xl">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
