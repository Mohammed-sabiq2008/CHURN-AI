import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Search,
  ShieldCheck,
  TrendingDown,
  Users,
} from 'lucide-react';
import {
  DEMO_CHURN_DISTRIBUTION,
  DEMO_CONTRACT_BREAKDOWN,
  DEMO_CUSTOMER_RECORDS,
  DEMO_KPI_SUMMARY,
  DEMO_RECENT_ACTIVITY,
  DEMO_SERVICE_BREAKDOWN,
  DEMO_TENURE_COHORTS,
} from '../../data/demonstrationData';
import {
  DemoRiskLevel,
  DemonstrationCustomerRecord,
  FlaskPredictionResult,
} from '../../types/churn';
import {
  ChurnDistributionDonut,
  SegmentBreakdownChart,
  TenureTrendAreaChart,
} from '../charts/InteractiveCharts';
import { NoticeBanner } from '../ui/NoticeBanner';

interface DashboardSectionProps {
  onLoadCustomerToPredictor: (record: DemonstrationCustomerRecord) => void;
  latestPrediction: FlaskPredictionResult | null;
  onOpenPrediction: () => void;
}

export const DashboardSection: React.FC<DashboardSectionProps> = ({
  onLoadCustomerToPredictor,
  latestPrediction,
  onOpenPrediction,
}) => {
  const [breakdownView, setBreakdownView] = useState<'contract' | 'service'>(
    'contract'
  );
  const [riskFilter, setRiskFilter] = useState<'All' | DemoRiskLevel>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCustomers = useMemo(() => {
    return DEMO_CUSTOMER_RECORDS.filter((rec) => {
      const matchesRisk =
        riskFilter === 'All' || rec.demoRiskTier === riskFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        rec.id.toLowerCase().includes(q) ||
        rec.segment.toLowerCase().includes(q) ||
        rec.contractType.toLowerCase().includes(q) ||
        rec.primarySignal.toLowerCase().includes(q);
      return matchesRisk && matchesSearch;
    });
  }, [riskFilter, searchQuery]);

  const kpiCards = [
    {
      label: 'Total Customers Analysed',
      value: DEMO_KPI_SUMMARY.totalCustomersAnalysed.toLocaleString(),
      detail: 'Sample telecom dataset records',
      icon: Users,
      accent: 'text-cyan-400',
    },
    {
      label: 'Customers at Risk',
      value: DEMO_KPI_SUMMARY.customersAtRisk.toLocaleString(),
      detail: 'Flagged in historical demo cohort',
      icon: AlertTriangle,
      accent: 'text-rose-400',
    },
    {
      label: 'Customer Retention Rate',
      value: `${DEMO_KPI_SUMMARY.retentionRate.toFixed(2)}%`,
      detail: '5,174 retained sample accounts',
      icon: ShieldCheck,
      accent: 'text-cyan-300',
    },
    {
      label: 'Customer Churn Rate',
      value: `${DEMO_KPI_SUMMARY.churnRate.toFixed(2)}%`,
      detail: 'Baseline sample attrition rate',
      icon: TrendingDown,
      accent: 'text-blue-400',
    },
  ];

  return (
    <div className="space-y-6">
      <NoticeBanner
        variant="demo"
        title="Historical Sample Dataset Statistics (7,043 Reference Records)"
        description="The KPI cards, cohort charts, and customer risk table below visualize historical sample telecom data for portfolio overview. Live single-customer scoring runs separately against your trained Logistic Regression model in Churn Prediction and What-If Simulator."
      />

      {latestPrediction && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-cyan-500/35 bg-[#0b182e] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-semibold text-cyan-300">
              Latest Live Customer Prediction ({latestPrediction.model})
            </span>
            <span className="text-slate-500">·</span>
            <span className="font-semibold text-white">
              {latestPrediction.predictionLabel}
            </span>
            <span className="text-slate-500">·</span>
            <span className="font-mono-num text-slate-200">
              {latestPrediction.churnProbabilityPercent.toFixed(2)}% probability
            </span>
            <span className="text-slate-500">·</span>
            <span
              className={`font-semibold ${
                latestPrediction.riskLevel === 'High'
                  ? 'text-rose-400'
                  : latestPrediction.riskLevel === 'Medium'
                    ? 'text-amber-300'
                    : 'text-cyan-300'
              }`}
            >
              {latestPrediction.riskLevel} Risk
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenPrediction}
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-500/20"
          >
            <span>View Live Prediction</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* 4 KPI Summary Cards */}
      <section aria-label="Key Performance Indicators" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-5 transition-colors duration-150 hover:border-[#284172]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-400">
                  {kpi.label}
                </span>
                <Icon className={`h-4 w-4 shrink-0 ${kpi.accent}`} aria-hidden="true" />
              </div>
              <p className="font-mono-num mt-3 text-3xl font-bold tracking-tight text-white">
                {kpi.value}
              </p>
              <p className="mt-1.5 text-xs text-slate-400">{kpi.detail}</p>
            </div>
          );
        })}
      </section>

      {/* Primary Interactive Charts Row */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Churn Distribution Chart */}
        <div className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-5 xl:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Churn Distribution Overview
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Sample population breakdown · Hover or click segments to inspect
              </p>
            </div>
            <span className="text-xs text-slate-400">Demonstration Data</span>
          </div>

          <ChurnDistributionDonut
            segments={DEMO_CHURN_DISTRIBUTION}
            total={DEMO_KPI_SUMMARY.totalCustomersAnalysed}
          />
        </div>

        {/* Segment Churn Breakdown */}
        <div className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-5 xl:col-span-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Cohort Churn Breakdown
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Sample retention vs. attrition by attribute
              </p>
            </div>
            <div className="flex items-center rounded-lg border border-[#1c2e52] bg-[#071020] p-1">
              <button
                type="button"
                onClick={() => setBreakdownView('contract')}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  breakdownView === 'contract'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Contract
              </button>
              <button
                type="button"
                onClick={() => setBreakdownView('service')}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  breakdownView === 'service'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Internet
              </button>
            </div>
          </div>

          <SegmentBreakdownChart
            data={
              breakdownView === 'contract'
                ? DEMO_CONTRACT_BREAKDOWN
                : DEMO_SERVICE_BREAKDOWN
            }
          />
        </div>
      </section>

      {/* Tenure Curve + Recent Activity */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-5 xl:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Tenure Cohort Churn Curve
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Sample attrition rate across customer lifecycle stages
              </p>
            </div>
            <span className="text-xs text-slate-400">5 Tenure Brackets</span>
          </div>
          <TenureTrendAreaChart data={DEMO_TENURE_COHORTS} />
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-5 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Recent Activity
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Demonstration log & platform readiness events
              </p>
            </div>
            <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </div>

          <div className="divide-y divide-[#182949]">
            {DEMO_RECENT_ACTIVITY.map((item) => (
              <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-100">
                    {item.title}
                  </p>
                  <span className="shrink-0 font-mono-num text-[11px] text-cyan-300">
                    {item.timestamp}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {item.description}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {item.category}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Risk Overview Table */}
      <section className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Customer Risk Overview
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Sample customer profiles illustrating structural risk cohorts · Select any row to pre-fill Churn Prediction
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID or segment..."
                aria-label="Search sample customers"
                className="w-48 rounded-lg border border-[#1c2e52] bg-[#071020] py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            {/* Segmented Risk Filter */}
            <div className="flex items-center rounded-lg border border-[#1c2e52] bg-[#071020] p-1">
              {(['All', 'High', 'Medium', 'Low'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setRiskFilter(level)}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    riskFilter === level
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#1a2c4e] text-slate-400">
                <th className="py-2.5 pr-4 font-medium">Account ID</th>
                <th className="py-2.5 pr-4 font-medium">Segment</th>
                <th className="py-2.5 pr-4 font-medium">Contract</th>
                <th className="py-2.5 pr-4 font-medium text-right">Tenure</th>
                <th className="py-2.5 pr-4 font-medium text-right">Monthly</th>
                <th className="py-2.5 pr-4 font-medium">Demo Cohort Tier</th>
                <th className="py-2.5 pr-4 font-medium">Key Attribute Signal</th>
                <th className="py-2.5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#152442]">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No demonstration customer records match your current search or risk filter.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((rec) => (
                  <tr
                    key={rec.id}
                    className="transition-colors hover:bg-[#101e38]"
                  >
                    <td className="py-3 pr-4 font-mono-num font-semibold text-white">
                      {rec.id}
                    </td>
                    <td className="py-3 pr-4 text-slate-300">{rec.segment}</td>
                    <td className="py-3 pr-4 text-slate-300">
                      {rec.contractType}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono-num text-slate-200">
                      {rec.tenure} mo
                    </td>
                    <td className="py-3 pr-4 text-right font-mono-num text-slate-200">
                      ${rec.monthlyCharges.toFixed(2)}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`font-semibold ${
                          rec.demoRiskTier === 'High'
                            ? 'text-rose-400'
                            : rec.demoRiskTier === 'Medium'
                              ? 'text-amber-300'
                              : 'text-cyan-300'
                        }`}
                      >
                        {rec.demoRiskTier} Risk (Demo)
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-400">
                      {rec.primarySignal}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onLoadCustomerToPredictor(rec)}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                      >
                        <span>Load Form</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
