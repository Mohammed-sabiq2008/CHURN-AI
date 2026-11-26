import React from 'react';
import { Info, ShieldAlert } from 'lucide-react';

interface NoticeBannerProps {
  variant?: 'demo' | 'integration';
  title: string;
  description: string;
  compact?: boolean;
}

export const NoticeBanner: React.FC<NoticeBannerProps> = ({
  variant = 'demo',
  title,
  description,
  compact = false,
}) => {
  const isIntegration = variant === 'integration';

  return (
    <div
      role="status"
      className={`rounded-xl border transition-colors ${
        compact ? 'px-4 py-3' : 'px-5 py-4'
      } ${
        isIntegration
          ? 'border-blue-500/30 bg-blue-950/25 text-slate-200'
          : 'border-cyan-500/25 bg-[#0b1930] text-slate-200'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
            isIntegration
              ? 'bg-blue-500/15 text-blue-400'
              : 'bg-cyan-500/15 text-cyan-400'
          }`}
        >
          {isIntegration ? (
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Info className="h-4 w-4" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-100">{title}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
};
