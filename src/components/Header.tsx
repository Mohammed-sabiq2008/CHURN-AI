import React from 'react';
import { Menu } from 'lucide-react';
import { NavSection } from '../types/churn';

interface HeaderProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  onEvaluateCustomer: () => void;
}

const SECTION_META: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Executive Churn Dashboard',
    subtitle: 'Historical Sample Statistics · Distinct from Live Customer Predictions',
  },
  prediction: {
    title: 'Churn Prediction',
    subtitle: 'Live Flask ML Inference · Logistic Regression Scoring',
  },
  'explainable-ai': {
    title: 'Explainable AI (XAI)',
    subtitle: 'Feature Contributions & Plain-Language Interpretability',
  },
  retention: {
    title: 'Retention Recommendations',
    subtitle: 'Live Model Recommendations & Risk-Matched Playbooks',
  },
  simulator: {
    title: 'What-If Simulator',
    subtitle: 'Live Scenario Comparison via Flask Prediction API',
  },
  about: {
    title: 'About Project',
    subtitle: 'Intelligent Customer Churn Prediction & Retention Architecture',
  },
};

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onOpenMobileMenu,
  onEvaluateCustomer,
}) => {
  const meta = SECTION_META[activeSection];

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#1a2c4e] bg-[#060c18]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#1c2e52] bg-[#0c162b] text-slate-300 hover:bg-[#12203d] hover:text-white lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="font-display truncate text-base font-semibold text-white sm:text-lg">
            {meta.title}
          </h1>
          <p className="hidden truncate text-xs text-slate-400 sm:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {activeSection !== 'prediction' && (
          <button
            type="button"
            onClick={onEvaluateCustomer}
            className="whitespace-nowrap shrink-0 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm shadow-cyan-500/20 transition-all duration-150 hover:from-cyan-400 hover:to-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            Evaluate Customer
          </button>
        )}
      </div>
    </header>
  );
};
