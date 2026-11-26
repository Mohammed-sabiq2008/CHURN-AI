import React from 'react';
import {
  Activity,
  BookOpen,
  BrainCircuit,
  LayoutDashboard,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { FLASK_PREDICT_ENDPOINT } from '../services/churnApi';
import { NavSection } from '../types/churn';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  latestModelName?: string | null;
  latestRiskLevel?: 'Low' | 'Medium' | 'High' | null;
}

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  hint: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    hint: 'Analytics overview',
  },
  {
    id: 'prediction',
    label: 'Churn Prediction',
    icon: Activity,
    hint: 'Customer scoring form',
  },
  {
    id: 'explainable-ai',
    label: 'Explainable AI',
    icon: BrainCircuit,
    hint: 'Feature attribution',
  },
  {
    id: 'retention',
    label: 'Retention Recommendations',
    icon: ShieldCheck,
    hint: 'Offers & playbooks',
  },
  {
    id: 'simulator',
    label: 'What-If Simulator',
    icon: SlidersHorizontal,
    hint: 'Scenario comparison',
  },
  {
    id: 'about',
    label: 'About Project',
    icon: BookOpen,
    hint: 'ML & CRISP-DM guide',
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
  latestModelName,
  latestRiskLevel,
}) => {
  const handleSelect = (id: NavSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#081021] border-r border-[#1a2c4e]">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-[#1a2c4e]">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 shadow-sm shadow-cyan-500/20">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5 text-slate-950"
              aria-hidden="true"
            >
              <path
                d="M12 2.5L4.5 5.8V11.5C4.5 16.4 7.7 20.8 12 22C16.3 20.8 19.5 16.4 19.5 11.5V5.8L12 2.5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M8.5 12.2L10.8 14.5L15.5 9.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <span className="font-display block text-base font-bold tracking-tight text-white whitespace-nowrap">
              ChurnGuard AI
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-[#111f3b] hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Main navigation" className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/15 to-blue-600/10 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 border border-transparent hover:bg-[#0f1c36] hover:text-slate-100'
              }`}
            >
              <Icon
                className={`h-4.5 w-4.5 shrink-0 transition-colors ${
                  isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-cyan-300'
                }`}
              />
              <div className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {item.label}
                </span>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Bottom Workspace Context */}
      <div className="border-t border-[#1a2c4e] p-4">
        <div className="rounded-xl border border-[#1c2e52] bg-[#0c162b] p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
            <span>ML Inference API</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
            {latestModelName && latestRiskLevel
              ? `Last live prediction (${latestModelName}): ${latestRiskLevel} Risk.`
              : `Connected to Flask backend at ${FLASK_PREDICT_ENDPOINT.replace(/^https?:\/\//, '')}.`}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
