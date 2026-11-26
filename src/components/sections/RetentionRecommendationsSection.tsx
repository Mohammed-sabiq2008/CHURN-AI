import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BadgePercent,
  CheckCircle2,
  Cpu,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { RETENTION_PLAYBOOKS } from '../../data/demonstrationData';
import {
  FlaskPredictionResult,
  RetentionStrategy,
  ValidatedCustomerProfile,
} from '../../types/churn';
import { NoticeBanner } from '../ui/NoticeBanner';

interface RetentionRecommendationsSectionProps {
  submittedProfile: ValidatedCustomerProfile | null;
  predictionResult: FlaskPredictionResult | null;
  onOpenPrediction: () => void;
}

type RiskFilter =
  | 'all'
  | 'matched'
  | RetentionStrategy['riskTag'];

type RecommendationPriority = 'High' | 'Medium' | 'Low';

interface PersonalizedRecommendation {
  id: string;
  priority: RecommendationPriority;
  title: string;
  triggeredBy: string;
  suggestedOfferOrPlan: string;
  relevanceExplanation: string;
}

const PRIORITY_ORDER: Record<RecommendationPriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

function buildPersonalizedRecommendations(
  profile: ValidatedCustomerProfile,
  prediction: FlaskPredictionResult
): PersonalizedRecommendation[] {
  const items: PersonalizedRecommendation[] = [];
  const isHighRisk = prediction.riskLevel === 'High';
  const isMediumRisk = prediction.riskLevel === 'Medium';

  // 1. Month-to-month contract -> Long-term contract offer
  if (profile.contractType === 'Month-to-month') {
    items.push({
      id: 'pers-contract',
      priority: isHighRisk || isMediumRisk ? 'High' : 'Medium',
      title: 'Offer Long-Term Contract Migration',
      triggeredBy: `Contract Type: ${profile.contractType}`,
      suggestedOfferOrPlan:
        'One-Year or Two-Year Agreement with Monthly Loyalty Discount',
      relevanceExplanation:
        'This customer is currently on a month-to-month plan with no commitment term. Transitioning to a 1-year or 2-year contract introduces structural stability and can help lower short-term switching propensity.',
    });
  }

  // 2. High monthly charges -> Suitable pricing plan
  if (profile.monthlyCharges >= 70) {
    items.push({
      id: 'pers-pricing',
      priority:
        profile.monthlyCharges >= 85 || isHighRisk ? 'High' : 'Medium',
      title: 'Recommend Right-Sized Pricing Plan',
      triggeredBy: `Monthly Charges: $${profile.monthlyCharges.toFixed(2)}/mo`,
      suggestedOfferOrPlan:
        'Value Tier Optimization or Promotional Price-Lock Credit',
      relevanceExplanation: `Recurring billing of $${profile.monthlyCharges.toFixed(
        2
      )} per month places this account in an elevated spend tier. Offering a better-matched pricing tier or temporary bill credit addresses price sensitivity without losing the subscriber.`,
    });
  }

  // 3. No technical support -> Technical support package
  if (
    profile.internetService !== 'No' &&
    profile.technicalSupport === 'No'
  ) {
    items.push({
      id: 'pers-tech-support',
      priority: isHighRisk ? 'High' : 'Medium',
      title: 'Provide Technical Support Package',
      triggeredBy: 'Technical Support: No',
      suggestedOfferOrPlan:
        'Priority Technical Support Add-On (Introductory Trial or Bundle)',
      relevanceExplanation:
        'The customer currently has active internet service without dedicated technical support. Including proactive troubleshooting coverage helps resolve connectivity issues before dissatisfaction leads to cancellation.',
    });
  }

  // 4. No online security -> Online security package
  if (
    profile.internetService !== 'No' &&
    profile.onlineSecurity === 'No'
  ) {
    items.push({
      id: 'pers-online-security',
      priority: isHighRisk ? 'Medium' : 'Low',
      title: 'Offer Online Security Package',
      triggeredBy: 'Online Security: No',
      suggestedOfferOrPlan:
        'Online Security Suite Add-On (Complimentary 90-Day Trial)',
      relevanceExplanation:
        'This account lacks online security protection. Bundling security features can increase everyday product utility and raise perceived switching value, though it does not guarantee retention.',
    });
  }

  // 5. Electronic check -> Automatic payment enrollment
  if (profile.paymentMethod === 'Electronic check') {
    items.push({
      id: 'pers-autopay',
      priority: isHighRisk ? 'Medium' : 'Low',
      title: 'Encourage Automatic Payment Enrollment',
      triggeredBy: `Payment Method: ${profile.paymentMethod}`,
      suggestedOfferOrPlan:
        'Switch to Bank Transfer or Credit Card Autopay with Small Monthly Rebate',
      relevanceExplanation:
        'Electronic check requires manual billing action each cycle, creating recurring renewal touchpoints and potential payment friction. Automatic payment enrollment streamlines billing continuity.',
    });
  }

  // Supplementary early-tenure or low-risk maintenance guidance
  if (profile.tenure <= 6) {
    items.push({
      id: 'pers-onboarding',
      priority: isHighRisk ? 'High' : 'Medium',
      title: 'Schedule Early-Lifecycle Onboarding Check-In',
      triggeredBy: `Customer Tenure: ${profile.tenure} months`,
      suggestedOfferOrPlan:
        '90-Day Service & Billing Walkthrough + Satisfaction Follow-Up',
      relevanceExplanation: `With only ${profile.tenure} months of tenure, the account is still in the early adoption phase. A proactive check-in helps verify service quality and address billing questions early.`,
    });
  }

  if (items.length === 0) {
    items.push({
      id: 'pers-maintain',
      priority: 'Low',
      title: 'Maintain Standard Loyalty & Renewal Cadence',
      triggeredBy: `${profile.contractType} · ${profile.tenure} mo tenure · ${profile.paymentMethod}`,
      suggestedOfferOrPlan:
        'Annual Appreciation Check-In & Proactive Renewal Reminder',
      relevanceExplanation:
        'None of the primary structural risk triggers (month-to-month contract, elevated monthly spend, missing security/support add-ons, or manual electronic check) are present. Periodic engagement helps sustain ongoing satisfaction.',
    });
  }

  return items.sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  );
}

export const RetentionRecommendationsSection: React.FC<
  RetentionRecommendationsSectionProps
> = ({ submittedProfile, predictionResult, onOpenPrediction }) => {
  const personalizedRecommendations = useMemo(() => {
    if (!submittedProfile || !predictionResult) return [];
    return buildPersonalizedRecommendations(submittedProfile, predictionResult);
  }, [submittedProfile, predictionResult]);

  const matchedTags = useMemo(() => {
    if (!submittedProfile) return new Set<RetentionStrategy['riskTag']>();
    const tags = new Set<RetentionStrategy['riskTag']>();
    if (submittedProfile.contractType === 'Month-to-month') {
      tags.add('contract');
    }
    if (
      submittedProfile.monthlyCharges >= 70 ||
      submittedProfile.internetService === 'Fiber optic'
    ) {
      tags.add('pricing');
    }
    if (submittedProfile.tenure <= 6) {
      tags.add('tenure');
    }
    if (
      submittedProfile.paymentMethod === 'Electronic check' ||
      submittedProfile.paymentMethod === 'Mailed check'
    ) {
      tags.add('payment');
    }
    if (
      submittedProfile.internetService !== 'No' &&
      (submittedProfile.technicalSupport === 'No' ||
        submittedProfile.onlineSecurity === 'No')
    ) {
      tags.add('support');
    }
    return tags;
  }, [submittedProfile]);

  const [filter, setFilter] = useState<RiskFilter>('all');

  const visibleStrategies = useMemo(() => {
    if (filter === 'all') return RETENTION_PLAYBOOKS;
    if (filter === 'matched') {
      return RETENTION_PLAYBOOKS.filter((s) => matchedTags.has(s.riskTag));
    }
    return RETENTION_PLAYBOOKS.filter((s) => s.riskTag === filter);
  }, [filter, matchedTags]);

  const filterButtons: { id: RiskFilter; label: string }[] = [
    { id: 'all', label: 'All Strategies' },
    ...(submittedProfile
      ? [
          {
            id: 'matched' as const,
            label: `Matched to Profile (${matchedTags.size})`,
          },
        ]
      : []),
    { id: 'contract', label: 'Contract Risk' },
    { id: 'pricing', label: 'Pricing & Tier' },
    { id: 'support', label: 'Support & Security' },
    { id: 'tenure', label: 'Early Tenure' },
    { id: 'payment', label: 'Payment Friction' },
  ];

  const riskBadgeStyle =
    predictionResult?.riskLevel === 'High'
      ? {
          text: 'text-rose-400',
          border: 'border-rose-500/40',
          bg: 'bg-rose-500/10',
          icon: ShieldAlert,
        }
      : predictionResult?.riskLevel === 'Medium'
        ? {
            text: 'text-amber-300',
            border: 'border-amber-500/40',
            bg: 'bg-amber-500/10',
            icon: AlertTriangle,
          }
        : {
            text: 'text-cyan-300',
            border: 'border-cyan-500/40',
            bg: 'bg-cyan-500/10',
            icon: ShieldCheck,
          };

  const RiskIcon = riskBadgeStyle.icon;

  return (
    <div className="space-y-6">
      {/* Personalized Recommendations for Evaluated Customer */}
      <section className="rounded-xl border border-cyan-500/35 bg-[#0b182e] p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#1a2c4e] pb-4">
          <div>
            <h2 className="font-display text-base font-semibold text-white sm:text-lg">
              Personalized Recommendations for Evaluated Customer
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Prioritized retention actions tailored to the latest customer attributes and Flask prediction
            </p>
          </div>
          {predictionResult && (
            <span className="font-mono-num text-xs text-slate-400">
              {predictionResult.model} · Scored {predictionResult.predictedAt}
            </span>
          )}
        </div>

        {!submittedProfile || !predictionResult ? (
          /* Empty State when no customer has been evaluated */
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#243b66] bg-[#071020] px-6 py-10 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
              <Cpu className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-semibold text-white">
              No Evaluated Customer Found
            </h3>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
              Run a churn prediction first to generate prioritized,
              customer-specific retention recommendations based on their live
              churn probability, risk level, and account attributes.
            </p>
            <button
              type="button"
              onClick={onOpenPrediction}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm shadow-cyan-500/20 transition-all duration-150 hover:from-cyan-400 hover:to-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <span>Run Churn Prediction</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Customer Churn Probability, Risk Level & Attribute Strip */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4">
                <p className="text-[11px] font-medium text-slate-400">
                  Churn Probability (Flask)
                </p>
                <p
                  className={`font-mono-num mt-1.5 text-2xl font-bold ${riskBadgeStyle.text}`}
                >
                  {predictionResult.churnProbabilityPercent.toFixed(2)}%
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Outcome: {predictionResult.predictionLabel}
                </p>
              </div>

              <div
                className={`rounded-xl border p-4 ${riskBadgeStyle.border} ${riskBadgeStyle.bg}`}
              >
                <p className="text-[11px] font-medium text-slate-300">
                  Evaluated Risk Level
                </p>
                <p
                  className={`mt-1.5 flex items-center gap-1.5 text-xl font-bold ${riskBadgeStyle.text}`}
                >
                  <RiskIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{predictionResult.riskLevel} Risk</span>
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Model: {predictionResult.model}
                </p>
              </div>

              <div className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4 text-xs">
                <p className="text-[11px] font-medium text-slate-400">
                  Evaluated Profile Snapshot
                </p>
                <p className="mt-1.5 font-medium text-slate-100">
                  {submittedProfile.contractType} ·{' '}
                  <span className="font-mono-num">
                    {submittedProfile.tenure} mo
                  </span>{' '}
                  ·{' '}
                  <span className="font-mono-num">
                    ${submittedProfile.monthlyCharges.toFixed(2)}/mo
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {submittedProfile.internetService} · Support:{' '}
                  {submittedProfile.technicalSupport} · Security:{' '}
                  {submittedProfile.onlineSecurity} ·{' '}
                  {submittedProfile.paymentMethod}
                </p>
              </div>
            </div>

            {/* Prioritized Recommendations List (High -> Medium -> Low) */}
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200">
                  Prioritized Action Plan (Ranked by Impact Priority)
                </h3>
                <span className="text-[11px] text-slate-400">
                  Recommendations support retention outreach; outcomes are not guaranteed
                </span>
              </div>

              <div className="space-y-3">
                {personalizedRecommendations.map((item, idx) => {
                  const priorityColor =
                    item.priority === 'High'
                      ? 'text-rose-400 border-rose-500/35 bg-rose-500/10'
                      : item.priority === 'Medium'
                        ? 'text-amber-300 border-amber-500/35 bg-amber-500/10'
                        : 'text-cyan-300 border-cyan-500/35 bg-cyan-500/10';

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono-num text-slate-500">
                              0{idx + 1}.
                            </span>
                            <h4 className="font-display text-sm font-semibold text-white">
                              {item.title}
                            </h4>
                          </div>
                          <p className="mt-1 text-xs text-cyan-300">
                            Triggered by: {item.triggeredBy}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 rounded-md border px-2.5 py-1 text-[11px] font-semibold ${priorityColor}`}
                        >
                          {item.priority} Priority
                        </span>
                      </div>

                      <div className="mt-3 rounded-lg border border-[#172848] bg-[#0b1528] px-3.5 py-2.5 text-xs">
                        <span className="text-slate-400">
                          Recommended Offer / Plan:{' '}
                        </span>
                        <span className="font-semibold text-white">
                          {item.suggestedOfferOrPlan}
                        </span>
                      </div>

                      <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                        <strong className="text-slate-100">
                          Why this is relevant:
                        </strong>{' '}
                        {item.relevanceExplanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Direct Flask Backend Recommendations */}
            <div className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-white">
                  Flask Backend Model Suggestions ({predictionResult.model})
                </p>
                <span className="font-mono-num text-[11px] text-cyan-300">
                  {predictionResult.recommendations.length} returned
                </span>
              </div>
              {predictionResult.recommendations.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No additional recommendations were returned by the Flask endpoint for this profile.
                </p>
              ) : (
                <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  {predictionResult.recommendations.map((rec, idx) => (
                    <li
                      key={`${idx}-${rec}`}
                      className="flex items-start gap-2 rounded-lg border border-[#172848] bg-[#0b1528] p-3 text-xs leading-relaxed text-slate-200"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400"
                        aria-hidden="true"
                      />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </section>

      <NoticeBanner
        variant="demo"
        title="Reference Retention Playbooks & Plan Catalog"
        description={
          submittedProfile
            ? 'Below are structured retention playbooks and discount tiers. Playbooks matching your evaluated customer attributes are highlighted alongside the personalized recommendations above.'
            : 'Explore targeted discounts, plan migrations, and retention playbooks mapped to common churn risk factors.'
        }
      />

      {/* Recommended Discount & Plan Matrix */}
      <section className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Recommended Retention Offers &amp; Plan Tiers
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Structured incentives mapped to primary customer friction points
            </p>
          </div>
          <BadgePercent className="h-4.5 w-4.5 text-cyan-400" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4">
            <p className="text-xs font-semibold text-cyan-300">
              Commitment Lock-In Plan
            </p>
            <p className="font-mono-num mt-1.5 text-lg font-bold text-white">
              15% Annual Discount
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Best for month-to-month customers paying over $65/mo. Converts
              flexible billing into a predictable 12-month term.
            </p>
          </div>

          <div className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4">
            <p className="text-xs font-semibold text-blue-300">
              Connected Care Bundle
            </p>
            <p className="font-mono-num mt-1.5 text-lg font-bold text-white">
              90-Day Free Add-On Trial
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Pairs Online Security + Priority Tech Support at $0 for 3 months
              to build product stickiness before renewal.
            </p>
          </div>

          <div className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4">
            <p className="text-xs font-semibold text-cyan-300">
              Autopay &amp; Loyalty Credit
            </p>
            <p className="font-mono-num mt-1.5 text-lg font-bold text-white">
              $5/mo Rebate + $25 Credit
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Eliminates manual electronic-check friction and rewards early-tenure
              accounts reaching their 90-day milestone.
            </p>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-2">
        {filterButtons.map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => setFilter(btn.id)}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              filter === btn.id
                ? 'bg-cyan-500/20 text-cyan-300'
                : 'text-slate-400 hover:bg-[#101e38] hover:text-slate-100'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Strategy Playbooks Grid */}
      {visibleStrategies.length === 0 ? (
        <div className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-8 text-center">
          <ShieldCheck className="mx-auto h-8 w-8 text-cyan-400" />
          <h3 className="mt-3 text-sm font-semibold text-white">
            No Elevated Risk Factors Matched This Filter
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            The submitted profile already demonstrates protective retention attributes (multi-year term, autopay, or active security/support).
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {visibleStrategies.map((strategy) => {
            const isMatched = matchedTags.has(strategy.riskTag);
            return (
              <article
                key={strategy.id}
                className={`rounded-xl border p-5 transition-colors ${
                  isMatched
                    ? 'border-cyan-500/45 bg-[#0c1b36]'
                    : 'border-[#1a2c4e] bg-[#0b1528]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-cyan-300">
                      Target Risk: {strategy.targetRiskFactor}
                    </p>
                    <h3 className="font-display mt-1 text-base font-semibold text-white">
                      {strategy.title}
                    </h3>
                  </div>

                  {isMatched && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Matches Submitted Profile
                    </span>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[#1a2c4e] bg-[#071020] p-3.5 sm:grid-cols-2">
                  <div>
                    <span className="text-[11px] text-slate-400">
                      Recommended Offer
                    </span>
                    <p className="mt-0.5 text-xs font-semibold text-white">
                      {strategy.recommendedOffer}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400">
                      Suggested Plan
                    </span>
                    <p className="mt-0.5 text-xs font-semibold text-blue-300">
                      {strategy.planSuggestion}
                    </p>
                  </div>
                </div>

                <p className="mt-3.5 text-xs leading-relaxed text-slate-300">
                  {strategy.rationale}
                </p>

                <div className="mt-4 border-t border-[#182949] pt-3.5">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                    <Layers className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                    <span>Recommended Execution Steps</span>
                  </p>
                  <ul className="space-y-1.5">
                    {strategy.actionSteps.map((step) => (
                      <li
                        key={step}
                        className="flex items-start gap-2 text-xs text-slate-400"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400"
                          aria-hidden="true"
                        />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
