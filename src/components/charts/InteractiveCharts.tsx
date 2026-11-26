import React, { useState } from 'react';
import { FeatureContributionItem } from '../../types/churn';

/* -------------------------------------------------------------------------- */
/* 1. Interactive Churn Distribution Donut Chart                              */
/* -------------------------------------------------------------------------- */
interface DonutSegment {
  id: string;
  label: string;
  count: number;
  percentage: number;
  color: string;
  description: string;
}

interface ChurnDistributionDonutProps {
  segments: DonutSegment[];
  total: number;
}

export const ChurnDistributionDonut: React.FC<ChurnDistributionDonutProps> = ({
  segments,
  total,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const radius = 66;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercent = 0;
  const activeSegment = segments.find((s) => s.id === hoveredId) ?? null;

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      {/* SVG Ring */}
      <div className="relative mx-auto flex h-48 w-48 shrink-0 items-center justify-center">
        <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="#132240"
            strokeWidth={strokeWidth}
          />
          {segments.map((seg) => {
            const dashLength = (seg.percentage / 100) * circumference;
            const dashOffset = -(cumulativePercent / 100) * circumference;
            cumulativePercent += seg.percentage;

            const isHovered = hoveredId === seg.id;
            const isDimmed = hoveredId !== null && !isHovered;

            return (
              <circle
                key={seg.id}
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={`${Math.max(dashLength - 2.5, 0)} ${circumference}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
                className="cursor-pointer transition-all duration-200"
                style={{ opacity: isDimmed ? 0.35 : 1 }}
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() =>
                  setHoveredId((prev) => (prev === seg.id ? null : seg.id))
                }
              />
            );
          })}
        </svg>

        {/* Center Readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <span className="font-mono-num text-2xl font-bold text-white">
            {activeSegment
              ? `${activeSegment.percentage.toFixed(1)}%`
              : total.toLocaleString()}
          </span>
          <span className="mt-0.5 text-[11px] font-medium text-slate-400">
            {activeSegment ? activeSegment.label : 'Sample Accounts'}
          </span>
        </div>
      </div>

      {/* Interactive Legend */}
      <div className="flex-1 space-y-2.5">
        {segments.map((seg) => {
          const isHovered = hoveredId === seg.id;
          return (
            <button
              key={seg.id}
              type="button"
              onMouseEnter={() => setHoveredId(seg.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() =>
                setHoveredId((prev) => (prev === seg.id ? null : seg.id))
              }
              className={`w-full rounded-lg border px-3.5 py-2.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isHovered
                  ? 'border-cyan-400/50 bg-[#122242]'
                  : 'border-[#1a2c4e] bg-[#0a1428] hover:border-[#284172]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-xs"
                    style={{ backgroundColor: seg.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate text-xs font-semibold text-slate-200">
                    {seg.label}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 font-mono-num text-xs">
                  <span className="text-slate-300">
                    {seg.count.toLocaleString()}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="font-semibold text-cyan-300">
                    {seg.percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-slate-400">
                {seg.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Interactive Segment Breakdown Grouped Bar Chart                         */
/* -------------------------------------------------------------------------- */
interface SegmentRow {
  category: string;
  retained: number;
  churned: number;
  churnRate: number;
}

interface SegmentBreakdownChartProps {
  data: SegmentRow[];
}

export const SegmentBreakdownChart: React.FC<SegmentBreakdownChartProps> = ({
  data,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(...data.map((d) => d.retained + d.churned), 1);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-cyan-400" />
            Retained
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" />
            Churned (Sample)
          </span>
        </div>
        <span className="font-mono-num text-[11px] text-slate-400">
          Hover bar to inspect counts
        </span>
      </div>

      <div className="space-y-3.5">
        {data.map((row, idx) => {
          const total = row.retained + row.churned;
          const retainedPct = (row.retained / maxVal) * 100;
          const churnedPct = (row.churned / maxVal) * 100;
          const isHovered = hoveredIdx === idx;

          return (
            <div
              key={row.category}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={`rounded-lg border p-3 transition-colors duration-150 ${
                isHovered
                  ? 'border-cyan-500/40 bg-[#122242]'
                  : 'border-[#1a2c4e] bg-[#0a1428]'
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-100">
                  {row.category}
                </span>
                <div className="flex items-center gap-2 font-mono-num">
                  <span className="text-slate-400">
                    {total.toLocaleString()} accounts
                  </span>
                  <span className="text-slate-600">·</span>
                  <span
                    className={`font-semibold ${
                      row.churnRate >= 30
                        ? 'text-rose-400'
                        : row.churnRate >= 15
                          ? 'text-amber-300'
                          : 'text-cyan-300'
                    }`}
                  >
                    {row.churnRate.toFixed(1)}% churn
                  </span>
                </div>
              </div>

              {/* Stacked Proportional Bar */}
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#132240]">
                <div
                  className="bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-300"
                  style={{ width: `${retainedPct}%` }}
                  title={`Retained: ${row.retained.toLocaleString()}`}
                />
                <div
                  className="bg-rose-500 transition-all duration-300"
                  style={{ width: `${churnedPct}%` }}
                  title={`Churned: ${row.churned.toLocaleString()}`}
                />
              </div>

              {isHovered && (
                <div className="mt-2 flex items-center justify-between text-[11px] font-mono-num text-slate-300">
                  <span>Retained: {row.retained.toLocaleString()}</span>
                  <span>Churned: {row.churned.toLocaleString()}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Interactive Tenure Cohort Trend Area Chart                              */
/* -------------------------------------------------------------------------- */
interface TenurePoint {
  bracket: string;
  customers: number;
  churnRate: number;
  retainedRate: number;
}

interface TenureTrendAreaChartProps {
  data: TenurePoint[];
}

export const TenureTrendAreaChart: React.FC<TenureTrendAreaChartProps> = ({
  data,
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const width = 520;
  const height = 190;
  const padLeft = 38;
  const padRight = 22;
  const padTop = 20;
  const padBottom = 32;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxRate = 60;

  const points = data.map((d, i) => {
    const x = padLeft + (i / (data.length - 1)) * plotW;
    const y = padTop + plotH - (d.churnRate / maxRate) * plotH;
    return { ...d, x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
    padTop + plotH
  ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const activePoint = points[activeIndex] ?? points[0];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#1a2c4e] bg-[#0a1428] px-3.5 py-2.5 text-xs">
        <div>
          <span className="text-slate-400">Selected Tenure Cohort: </span>
          <span className="font-semibold text-white">{activePoint.bracket}</span>
        </div>
        <div className="flex items-center gap-3 font-mono-num">
          <span className="text-slate-300">
            {activePoint.customers.toLocaleString()} accounts
          </span>
          <span className="text-slate-600">·</span>
          <span className="font-semibold text-cyan-300">
            {activePoint.churnRate.toFixed(1)}% churn rate
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[360px]"
          role="img"
          aria-label="Sample churn rate across customer tenure cohorts"
        >
          <defs>
            <linearGradient id="churnAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {[0, 20, 40, 60].map((tick) => {
            const y = padTop + plotH - (tick / maxRate) * plotH;
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#182949"
                  strokeDasharray="3 3"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono-num"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {/* Area & Line */}
          <path d={areaPath} fill="url(#churnAreaGrad)" />
          <path
            d={linePath}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Data Nodes */}
          {points.map((pt, i) => {
            const isActive = i === activeIndex;
            return (
              <g
                key={pt.bracket}
                className="cursor-pointer"
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => setActiveIndex(i)}
              >
                {isActive && (
                  <line
                    x1={pt.x}
                    y1={padTop}
                    x2={pt.x}
                    y2={padTop + plotH}
                    stroke="#38bdf8"
                    strokeOpacity="0.35"
                    strokeDasharray="2 2"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 6.5 : 4.5}
                  fill={isActive ? '#22d3ee' : '#0d182e'}
                  stroke="#22d3ee"
                  strokeWidth="2.2"
                  className="transition-all duration-150"
                />
                <text
                  x={pt.x}
                  y={height - 8}
                  textAnchor="middle"
                  className={`text-[10.5px] font-mono-num ${
                    isActive ? 'fill-cyan-300 font-semibold' : 'fill-slate-400'
                  }`}
                >
                  {pt.bracket}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Diverging Explainable AI Feature Contribution Chart                     */
/* -------------------------------------------------------------------------- */
interface FeatureContributionChartProps {
  factors: FeatureContributionItem[];
  selectedFeature: string | null;
  onSelectFeature: (feature: string) => void;
}

const LEVEL_BAR_WIDTH: Record<FeatureContributionItem['illustrativeLevel'], number> = {
  High: 84,
  Moderate: 56,
  Low: 32,
  Neutral: 18,
};

export const FeatureContributionChart: React.FC<
  FeatureContributionChartProps
> = ({ factors, selectedFeature, onSelectFeature }) => {
  return (
    <div className="space-y-3">
      {/* Axis Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a2c4e] pb-2.5 text-xs">
        <span className="flex items-center gap-2 text-rose-300">
          <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" />
          Risk-Increasing Factor (Negative Retention Tendency)
        </span>
        <span className="flex items-center gap-2 text-cyan-300">
          <span className="h-2.5 w-2.5 rounded-xs bg-cyan-400" />
          Protective Factor (Positive Retention Tendency)
        </span>
      </div>

      {/* Diverging Bars */}
      <div className="space-y-2.5">
        {factors.map((item) => {
          const isSelected = selectedFeature === item.feature;
          const isNegative = item.direction === 'negative';
          const isNeutral = item.direction === 'neutral';
          const barWidthPct = LEVEL_BAR_WIDTH[item.illustrativeLevel];

          const rightLabel =
            item.sourceType === 'model-shap' && item.modelValueLabel
              ? item.modelValueLabel
              : isNeutral
                ? 'Neutral Context (Rule-Based)'
                : isNegative
                  ? `Risk Factor · ${item.illustrativeLevel} (Illustrative)`
                  : `Protective · ${item.illustrativeLevel} (Illustrative)`;

          return (
            <button
              key={item.feature}
              type="button"
              onClick={() => onSelectFeature(item.feature)}
              className={`w-full rounded-xl border p-3 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isSelected
                  ? 'border-cyan-400/50 bg-[#122242]'
                  : 'border-[#1a2c4e] bg-[#0a1428] hover:border-[#294375]'
              }`}
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">
                    {item.feature}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="text-slate-300">{item.attributeValue}</span>
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    isNeutral
                      ? 'text-blue-300'
                      : isNegative
                        ? 'text-rose-400'
                        : 'text-cyan-300'
                  }`}
                >
                  {rightLabel}
                </span>
              </div>

              {/* Center-Diverging Track */}
              <div className="grid grid-cols-2 items-center gap-1 rounded-md bg-[#060d1b] p-1">
                {/* Left Side: Negative (Churn Risk) */}
                <div className="flex justify-end">
                  {isNegative && (
                    <div
                      className="h-2.5 rounded-l-sm bg-gradient-to-l from-rose-500 to-rose-400 transition-all duration-300"
                      style={{ width: `${barWidthPct}%` }}
                    />
                  )}
                  {isNeutral && (
                    <div className="h-2.5 w-3 rounded-l-sm bg-blue-500/50" />
                  )}
                </div>
                {/* Right Side: Positive (Retention) */}
                <div className="flex justify-start">
                  {!isNegative && !isNeutral && (
                    <div
                      className="h-2.5 rounded-r-sm bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-300"
                      style={{ width: `${barWidthPct}%` }}
                    />
                  )}
                  {isNeutral && (
                    <div className="h-2.5 w-3 rounded-r-sm bg-blue-500/50" />
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
