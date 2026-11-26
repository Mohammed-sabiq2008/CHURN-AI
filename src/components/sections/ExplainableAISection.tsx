import React, { useEffect, useMemo, useState } from 'react';
import {
  BrainCircuit,
  CheckCircle2,
  Info,
  MinusCircle,
} from 'lucide-react';
import {
  DEMO_EXPLAINABLE_FACTORS,
  DEMO_GLOBAL_IMPORTANCE,
} from '../../data/demonstrationData';
import { FLASK_PREDICT_ENDPOINT } from '../../services/churnApi';
import {
  FeatureContributionItem,
  FlaskPredictionResult,
  ValidatedCustomerProfile,
} from '../../types/churn';
import { FeatureContributionChart } from '../charts/InteractiveCharts';
import { NoticeBanner } from '../ui/NoticeBanner';

interface ExplainableAISectionProps {
  submittedProfile: ValidatedCustomerProfile | null;
  latestPrediction: FlaskPredictionResult | null;
}

function buildRuleBasedProfileFactors(
  profile: ValidatedCustomerProfile
): FeatureContributionItem[] {
  const items: FeatureContributionItem[] = [];

  // 1. Contract Type
  if (profile.contractType === 'Month-to-month') {
    items.push({
      feature: 'Contract Type',
      attributeValue: profile.contractType,
      direction: 'negative',
      illustrativeLevel: 'High',
      sourceType: 'rule-based',
      plainExplanation:
        'This customer is on a Month-to-month agreement, which carries no commitment lock-in and typically increases churn exposure when competing offers or billing changes occur.',
    });
  } else if (profile.contractType === 'One year') {
    items.push({
      feature: 'Contract Type',
      attributeValue: profile.contractType,
      direction: 'positive',
      illustrativeLevel: 'Moderate',
      sourceType: 'rule-based',
      plainExplanation:
        'A One year contract creates moderate contractual commitment, reducing short-term voluntary switching relative to monthly billing.',
    });
  } else {
    items.push({
      feature: 'Contract Type',
      attributeValue: profile.contractType,
      direction: 'positive',
      illustrativeLevel: 'High',
      sourceType: 'rule-based',
      plainExplanation:
        'A Two year contract establishes strong retention stability and minimal voluntary exit risk during the agreement term.',
    });
  }

  // 2. Customer Tenure
  if (profile.tenure <= 6) {
    items.push({
      feature: 'Customer Tenure',
      attributeValue: `${profile.tenure} months`,
      direction: 'negative',
      illustrativeLevel: 'High',
      sourceType: 'rule-based',
      plainExplanation:
        'At 6 months or less, this account sits inside the early onboarding window where service or billing friction most frequently triggers cancellation.',
    });
  } else if (profile.tenure < 24) {
    items.push({
      feature: 'Customer Tenure',
      attributeValue: `${profile.tenure} months`,
      direction: 'neutral',
      illustrativeLevel: 'Neutral',
      sourceType: 'rule-based',
      plainExplanation:
        'With mid-stage tenure (7–23 months), retention depends primarily on contract stability, perceived pricing value, and support coverage.',
    });
  } else {
    items.push({
      feature: 'Customer Tenure',
      attributeValue: `${profile.tenure} months`,
      direction: 'positive',
      illustrativeLevel: 'High',
      sourceType: 'rule-based',
      plainExplanation:
        'Longer tenure (24+ months) indicates established service habits and historically lower attrition likelihood.',
    });
  }

  // 3. Monthly Charges
  if (profile.monthlyCharges >= 75) {
    items.push({
      feature: 'Monthly Charges',
      attributeValue: `$${profile.monthlyCharges.toFixed(2)}`,
      direction: 'negative',
      illustrativeLevel: 'Moderate',
      sourceType: 'rule-based',
      plainExplanation:
        'Monthly charges of $75.00 or higher place the customer in a higher spend bracket, increasing price sensitivity if perceived value drops.',
    });
  } else if (profile.monthlyCharges >= 45) {
    items.push({
      feature: 'Monthly Charges',
      attributeValue: `$${profile.monthlyCharges.toFixed(2)}`,
      direction: 'neutral',
      illustrativeLevel: 'Neutral',
      sourceType: 'rule-based',
      plainExplanation:
        'Mid-tier monthly charges ($45–$74.99) represent moderate recurring spend without acute high-bill pressure on their own.',
    });
  } else {
    items.push({
      feature: 'Monthly Charges',
      attributeValue: `$${profile.monthlyCharges.toFixed(2)}`,
      direction: 'positive',
      illustrativeLevel: 'Moderate',
      sourceType: 'rule-based',
      plainExplanation:
        'Lower monthly charges (<$45) reduce bill shock and make the subscription easier to retain.',
    });
  }

  // 4. Total Charges
  if (profile.totalCharges < 400) {
    items.push({
      feature: 'Total Charges',
      attributeValue: `$${profile.totalCharges.toFixed(2)}`,
      direction: 'negative',
      illustrativeLevel: 'Low',
      sourceType: 'rule-based',
      plainExplanation:
        'Low cumulative spend (<$400) reflects a shallow account history with lower accumulated switching inertia.',
    });
  } else if (profile.totalCharges >= 2000) {
    items.push({
      feature: 'Total Charges',
      attributeValue: `$${profile.totalCharges.toFixed(2)}`,
      direction: 'positive',
      illustrativeLevel: 'Moderate',
      sourceType: 'rule-based',
      plainExplanation:
        'Substantial cumulative spend ($2,000+) reflects sustained multi-cycle engagement with the provider.',
    });
  } else {
    items.push({
      feature: 'Total Charges',
      attributeValue: `$${profile.totalCharges.toFixed(2)}`,
      direction: 'neutral',
      illustrativeLevel: 'Neutral',
      sourceType: 'rule-based',
      plainExplanation:
        'Intermediate cumulative spend ($400–$1,999) aligns with a developing account relationship.',
    });
  }

  // 5. Internet Service
  if (profile.internetService === 'Fiber optic') {
    items.push({
      feature: 'Internet Service',
      attributeValue: profile.internetService,
      direction: 'negative',
      illustrativeLevel: 'Moderate',
      sourceType: 'rule-based',
      plainExplanation:
        'Fiber optic subscribers face higher monthly rates and aggressive competitor promotions, elevating churn sensitivity.',
    });
  } else if (profile.internetService === 'DSL') {
    items.push({
      feature: 'Internet Service',
      attributeValue: profile.internetService,
      direction: 'positive',
      illustrativeLevel: 'Low',
      sourceType: 'rule-based',
      plainExplanation:
        'DSL plans historically exhibit steadier retention and lower price-driven turnover than high-cost fiber tiers.',
    });
  } else {
    items.push({
      feature: 'Internet Service',
      attributeValue: 'No internet service',
      direction: 'positive',
      illustrativeLevel: 'Moderate',
      sourceType: 'rule-based',
      plainExplanation:
        'Voice-only / non-internet accounts carry lower monthly bills and historically lower churn rates.',
    });
  }

  // 6. Payment Method
  if (profile.paymentMethod === 'Electronic check') {
    items.push({
      feature: 'Payment Method',
      attributeValue: profile.paymentMethod,
      direction: 'negative',
      illustrativeLevel: 'Moderate',
      sourceType: 'rule-based',
      plainExplanation:
        'Manual electronic check billing requires monthly confirmation, creating recurring friction where customers reconsider staying.',
    });
  } else if (profile.paymentMethod === 'Mailed check') {
    items.push({
      feature: 'Payment Method',
      attributeValue: profile.paymentMethod,
      direction: 'neutral',
      illustrativeLevel: 'Neutral',
      sourceType: 'rule-based',
      plainExplanation:
        'Mailed check billing is manual but less volatile in sample cohorts than electronic check payment friction.',
    });
  } else {
    items.push({
      feature: 'Payment Method',
      attributeValue: profile.paymentMethod,
      direction: 'positive',
      illustrativeLevel: 'Moderate',
      sourceType: 'rule-based',
      plainExplanation:
        'Automatic payment enrollment prevents accidental billing lapses and eliminates monthly manual renewal friction.',
    });
  }

  // 7. Technical Support
  if (profile.technicalSupport === 'Yes') {
    items.push({
      feature: 'Technical Support',
      attributeValue: 'Yes (Active)',
      direction: 'positive',
      illustrativeLevel: 'Moderate',
      sourceType: 'rule-based',
      plainExplanation:
        'Active technical support provides troubleshooting assistance before connectivity issues escalate into cancellation.',
    });
  } else if (profile.technicalSupport === 'No') {
    items.push({
      feature: 'Technical Support',
      attributeValue: 'No',
      direction: 'negative',
      illustrativeLevel: 'Moderate',
      sourceType: 'rule-based',
      plainExplanation:
        'Lack of technical support increases unresolved issue friction and lowers switching barriers.',
    });
  } else {
    items.push({
      feature: 'Technical Support',
      attributeValue: 'No internet service',
      direction: 'neutral',
      illustrativeLevel: 'Neutral',
      sourceType: 'rule-based',
      plainExplanation:
        'Technical support add-on is not applicable because this customer does not subscribe to internet service.',
    });
  }

  // 8. Online Security
  if (profile.onlineSecurity === 'Yes') {
    items.push({
      feature: 'Online Security',
      attributeValue: 'Yes (Active)',
      direction: 'positive',
      illustrativeLevel: 'Moderate',
      sourceType: 'rule-based',
      plainExplanation:
        'Active online security integrates the service into daily device protection, reinforcing retention.',
    });
  } else if (profile.onlineSecurity === 'No') {
    items.push({
      feature: 'Online Security',
      attributeValue: 'No',
      direction: 'negative',
      illustrativeLevel: 'Moderate',
      sourceType: 'rule-based',
      plainExplanation:
        'Without online security enabled, the customer has fewer sticky protection features tying them to the plan.',
    });
  } else {
    items.push({
      feature: 'Online Security',
      attributeValue: 'No internet service',
      direction: 'neutral',
      illustrativeLevel: 'Neutral',
      sourceType: 'rule-based',
      plainExplanation:
        'Online security add-on is not applicable because this customer does not subscribe to internet service.',
    });
  }

  return items;
}

export const ExplainableAISection: React.FC<ExplainableAISectionProps> = ({
  submittedProfile,
  latestPrediction,
}) => {
  const hasBackendShap = Boolean(latestPrediction?.modelExplanations?.length);

  const ruleBasedFactors = useMemo(() => {
    if (!submittedProfile) return [];
    return buildRuleBasedProfileFactors(submittedProfile);
  }, [submittedProfile]);

  const backendModelFactors: FeatureContributionItem[] = useMemo(() => {
    if (!latestPrediction?.modelExplanations) return [];
    const maxAbs = Math.max(
      ...latestPrediction.modelExplanations.map((e) => Math.abs(e.contribution)),
      0.0001
    );
    return latestPrediction.modelExplanations.map((entry) => {
      const ratio = Math.abs(entry.contribution) / maxAbs;
      const illustrativeLevel: FeatureContributionItem['illustrativeLevel'] =
        entry.contribution === 0
          ? 'Neutral'
          : ratio >= 0.65
            ? 'High'
            : ratio >= 0.35
              ? 'Moderate'
              : 'Low';
      return {
        feature: entry.feature,
        attributeValue: entry.value ?? 'Evaluated Input',
        direction:
          entry.contribution > 0
            ? 'negative'
            : entry.contribution < 0
              ? 'positive'
              : 'neutral',
        illustrativeLevel,
        sourceType: 'model-shap',
        modelValueLabel: `Model contribution: ${
          entry.contribution > 0 ? '+' : ''
        }${entry.contribution.toFixed(4)}`,
        plainExplanation: `Actual contribution computed by the Flask backend (${latestPrediction.model}) for ${entry.feature}. Positive values increase churn log-odds/probability; negative values support retention.`,
      };
    });
  }, [latestPrediction]);

  const [viewMode, setViewMode] = useState<
    'profile-rules' | 'illustrative-directional' | 'illustrative-reference'
  >(() => (submittedProfile ? 'profile-rules' : 'illustrative-directional'));

  useEffect(() => {
    if (submittedProfile) {
      setViewMode('profile-rules');
    }
  }, [submittedProfile]);

  const activeFactors = useMemo(() => {
    if (viewMode === 'profile-rules') {
      if (hasBackendShap) return backendModelFactors;
      if (ruleBasedFactors.length > 0) return ruleBasedFactors;
    }
    return DEMO_EXPLAINABLE_FACTORS;
  }, [viewMode, hasBackendShap, backendModelFactors, ruleBasedFactors]);

  const [selectedFeature, setSelectedFeature] = useState<string>(
    activeFactors[0]?.feature ?? DEMO_EXPLAINABLE_FACTORS[0].feature
  );

  useEffect(() => {
    if (!activeFactors.some((f) => f.feature === selectedFeature)) {
      setSelectedFeature(activeFactors[0]?.feature ?? '');
    }
  }, [activeFactors, selectedFeature]);

  const selectedDetail = useMemo(() => {
    return (
      activeFactors.find((f) => f.feature === selectedFeature) ??
      activeFactors[0] ??
      DEMO_EXPLAINABLE_FACTORS[0]
    );
  }, [activeFactors, selectedFeature]);

  return (
    <div className="space-y-6">
      <NoticeBanner
        variant={hasBackendShap ? 'integration' : 'demo'}
        title={
          hasBackendShap
            ? 'Actual Model-Derived Feature Contributions Active'
            : 'Explainability Transparency · Rule-Based & Illustrative Reference (SHAP Not Exposed by Flask)'
        }
        description={
          hasBackendShap
            ? 'The active Flask prediction endpoint returned per-feature model contributions alongside the live churn probability.'
            : `The external Flask endpoint (${FLASK_PREDICT_ENDPOINT}) currently returns prediction, churn_probability, risk_level, recommendations, and model without SHAP values or model coefficients. Below, rule-based interpretations of your evaluated customer inputs are kept strictly separate from illustrative domain reference patterns.`
        }
      />

      {/* Evaluated Customer Profile Summary & All 8 Rule-Based Attributes */}
      {submittedProfile ? (
        <section className="rounded-xl border border-cyan-500/30 bg-[#0b182e] p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Evaluated Customer Attributes —{' '}
                {hasBackendShap
                  ? 'Model-Derived & Rule-Based Drivers'
                  : 'Rule-Based Domain Interpretation'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {latestPrediction
                  ? `Live Flask Output (${latestPrediction.model}): ${latestPrediction.predictionLabel} · ${latestPrediction.churnProbabilityPercent.toFixed(
                      2
                    )}% probability (${latestPrediction.riskLevel} Risk) · Interpretations below are rule-based, not model coefficients`
                  : 'Rule-based domain interpretation of your submitted customer inputs (not model coefficients or SHAP values)'}
              </p>
            </div>
            <span className="font-mono-num text-xs text-cyan-300">
              Evaluated {submittedProfile.submittedAt}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            {ruleBasedFactors.map((item) => (
              <div
                key={item.feature}
                className="rounded-xl border border-[#1c2e52] bg-[#071020] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">
                    {item.feature}: {item.attributeValue}
                  </span>
                  {item.direction === 'negative' ? (
                    <MinusCircle
                      className="h-4 w-4 shrink-0 text-rose-400"
                      aria-label="Risk-increasing factor"
                    />
                  ) : item.direction === 'positive' ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-cyan-400"
                      aria-label="Protective factor"
                    />
                  ) : (
                    <Info
                      className="h-4 w-4 shrink-0 text-blue-400"
                      aria-label="Neutral context"
                    />
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {item.plainExplanation}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-dashed border-[#243b66] bg-[#091224] p-5 text-xs text-slate-300">
          <p className="font-semibold text-white">
            No Customer Evaluated Yet
          </p>
          <p className="mt-1 text-slate-400">
            Submit a customer profile in <strong className="text-slate-200">Churn Prediction</strong> to view rule-based explanations tailored to that customer&apos;s 8 actual input attributes alongside their live Flask prediction. Meanwhile, you can explore illustrative telecom churn reference patterns below.
          </p>
        </section>
      )}

      {/* Main Chart & Plain-Language Explanation */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-6 xl:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                {viewMode === 'profile-rules' && submittedProfile
                  ? hasBackendShap
                    ? `Actual Model Contributions (${latestPrediction?.model})`
                    : 'Evaluated Customer Factors (Rule-Based · Illustrative Bars)'
                  : viewMode === 'illustrative-directional'
                    ? 'Illustrative Churn & Retention Patterns (Reference Only)'
                    : 'Feature Reference Tiers (Illustrative Only)'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {viewMode === 'profile-rules' && submittedProfile
                  ? hasBackendShap
                    ? 'Computed directly by your Flask backend model'
                    : 'Reflects your evaluated customer’s actual inputs; bar lengths show qualitative tiers, not SHAP scores'
                  : 'Domain reference patterns only — not computed from your Flask Logistic Regression weights'}
              </p>
            </div>

            <div className="flex flex-wrap items-center rounded-lg border border-[#1c2e52] bg-[#071020] p-1">
              {submittedProfile && (
                <button
                  type="button"
                  onClick={() => setViewMode('profile-rules')}
                  className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    viewMode === 'profile-rules'
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Evaluated Profile
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewMode('illustrative-directional')}
                className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  viewMode === 'illustrative-directional'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Illustrative Patterns
              </button>
              <button
                type="button"
                onClick={() => setViewMode('illustrative-reference')}
                className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  viewMode === 'illustrative-reference'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Reference Tiers
              </button>
            </div>
          </div>

          {viewMode !== 'illustrative-reference' ? (
            <FeatureContributionChart
              factors={activeFactors}
              selectedFeature={selectedDetail.feature}
              onSelectFeature={setSelectedFeature}
            />
          ) : (
            <div className="space-y-3">
              {DEMO_GLOBAL_IMPORTANCE.map((item, idx) => (
                <div
                  key={item.feature}
                  className="rounded-xl border border-[#1a2c4e] bg-[#0a1428] p-3"
                >
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-slate-500">
                        0{idx + 1}.
                      </span>
                      <span className="font-semibold text-white">
                        {item.feature}
                      </span>
                      <span className="text-slate-500">·</span>
                      <span className="text-slate-400">{item.category}</span>
                    </div>
                    <span className="text-[11px] font-semibold text-cyan-300">
                      {item.illustrativeTier}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#060d1b]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-300"
                      style={{ width: `${item.barPercent}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Simple-Language Narrative Explainer */}
        <div className="space-y-5 xl:col-span-5">
          <div className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-6">
            <div className="mb-3 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
                <BrainCircuit className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-white">
                  Plain-Language Factor Explanation
                </h3>
                <p className="text-xs text-slate-400">
                  Selected factor: {selectedDetail.feature}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-white">
                  {selectedDetail.feature} ({selectedDetail.attributeValue})
                </span>
                <span
                  className={`font-semibold ${
                    selectedDetail.direction === 'negative'
                      ? 'text-rose-400'
                      : selectedDetail.direction === 'positive'
                        ? 'text-cyan-300'
                        : 'text-blue-300'
                  }`}
                >
                  {selectedDetail.direction === 'negative'
                    ? 'Risk-Increasing Factor'
                    : selectedDetail.direction === 'positive'
                      ? 'Retention-Supporting Factor'
                      : 'Neutral Context'}
                </span>
              </div>

              <p className="mt-1 text-[11px] text-slate-500">
                Source:{' '}
                {selectedDetail.sourceType === 'model-shap'
                  ? 'Actual Flask Model Contribution'
                  : selectedDetail.sourceType === 'rule-based'
                    ? 'Rule-Based Interpretation of Evaluated Input (Not Model Coefficient)'
                    : 'Illustrative Domain Reference (Not Derived from Flask Model)'}
              </p>

              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                {selectedDetail.plainExplanation}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-6">
            <h3 className="font-display text-sm font-semibold text-white">
              Explanation Methodology &amp; Transparency
            </h3>
            <div className="mt-3 space-y-3 text-xs leading-relaxed text-slate-300">
              <p>
                <strong className="text-cyan-300">
                  1. Live Prediction vs. Feature Explanations:
                </strong>{' '}
                Your churn probability, classification, and risk tier come
                directly from the trained Logistic Regression pipeline via Flask.
              </p>
              <p>
                <strong className="text-blue-300">
                  2. Rule-Based Attribute Interpretation:
                </strong>{' '}
                Because the Flask endpoint does not currently expose SHAP values
                or transformed pipeline coefficients, ChurnGuard AI translates
                your evaluated customer&apos;s 8 attributes using transparent
                domain rules without inventing model weights.
              </p>
              <p className="text-slate-400">
                If you add <span className="font-mono-num text-slate-200">shap_values</span> or{' '}
                <span className="font-mono-num text-slate-200">feature_contributions</span> to your Flask{' '}
                <span className="font-mono-num text-slate-200">/predict</span> JSON response, this view will automatically render those exact model-derived attributions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
