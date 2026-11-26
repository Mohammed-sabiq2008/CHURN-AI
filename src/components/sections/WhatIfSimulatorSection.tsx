import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  GitCompare,
  Loader2,
  RefreshCw,
  RotateCcw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { SAMPLE_FORM_PROFILES } from '../../data/demonstrationData';
import {
  buildFlaskPayload,
  FLASK_PREDICT_ENDPOINT,
  predictCustomerChurn,
} from '../../services/churnApi';
import {
  ContractType,
  FlaskPredictionResult,
  InternetServiceType,
  PaymentMethodType,
  ServiceAddonType,
  ValidatedCustomerProfile,
} from '../../types/churn';
import { NoticeBanner } from '../ui/NoticeBanner';

interface WhatIfSimulatorSectionProps {
  submittedProfile: ValidatedCustomerProfile | null;
  evaluateTrigger: number;
}

interface ScenarioValues {
  tenure: number;
  monthlyCharges: number;
  totalCharges: number;
  contractType: ContractType;
  internetService: InternetServiceType;
  paymentMethod: PaymentMethodType;
  technicalSupport: ServiceAddonType;
  onlineSecurity: ServiceAddonType;
}

const DEFAULT_BASELINE: ScenarioValues = {
  tenure: Number(SAMPLE_FORM_PROFILES[0].data.tenure),
  monthlyCharges: Number(SAMPLE_FORM_PROFILES[0].data.monthlyCharges),
  totalCharges: Number(SAMPLE_FORM_PROFILES[0].data.totalCharges),
  contractType: SAMPLE_FORM_PROFILES[0].data.contractType,
  internetService: SAMPLE_FORM_PROFILES[0].data.internetService,
  paymentMethod: SAMPLE_FORM_PROFILES[0].data.paymentMethod,
  technicalSupport: SAMPLE_FORM_PROFILES[0].data.technicalSupport,
  onlineSecurity: SAMPLE_FORM_PROFILES[0].data.onlineSecurity,
};

export const WhatIfSimulatorSection: React.FC<WhatIfSimulatorSectionProps> = ({
  submittedProfile,
  evaluateTrigger,
}) => {
  const originalScenario: ScenarioValues = useMemo(() => {
    if (submittedProfile) {
      return {
        tenure: submittedProfile.tenure,
        monthlyCharges: submittedProfile.monthlyCharges,
        totalCharges: submittedProfile.totalCharges,
        contractType: submittedProfile.contractType,
        internetService: submittedProfile.internetService,
        paymentMethod: submittedProfile.paymentMethod,
        technicalSupport: submittedProfile.technicalSupport,
        onlineSecurity: submittedProfile.onlineSecurity,
      };
    }
    return DEFAULT_BASELINE;
  }, [submittedProfile]);

  const [modified, setModified] = useState<ScenarioValues>(() => ({
    ...originalScenario,
    contractType:
      originalScenario.contractType === 'Month-to-month'
        ? 'One year'
        : originalScenario.contractType,
    technicalSupport:
      originalScenario.internetService === 'No' ? 'No internet service' : 'Yes',
    onlineSecurity:
      originalScenario.internetService === 'No' ? 'No internet service' : 'Yes',
  }));

  const [monthlyInputError, setMonthlyInputError] = useState<string | null>(null);
  const [tenureInputError, setTenureInputError] = useState<string | null>(null);

  const [originalPrediction, setOriginalPrediction] =
    useState<FlaskPredictionResult | null>(null);
  const [modifiedPrediction, setModifiedPrediction] =
    useState<FlaskPredictionResult | null>(null);
  const [isPredictingOriginal, setIsPredictingOriginal] = useState(false);
  const [isPredictingModified, setIsPredictingModified] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const batchAbortRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const isFirstModifiedEffect = useRef(true);

  const evaluateBothScenarios = useCallback(
    async (
      originalInput: ScenarioValues,
      modifiedInput: ScenarioValues
    ) => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      if (batchAbortRef.current) {
        batchAbortRef.current.abort();
      }

      const controller = new AbortController();
      batchAbortRef.current = controller;

      setIsPredictingOriginal(true);
      setIsPredictingModified(true);
      setApiError(null);

      const originalPayload = buildFlaskPayload(originalInput);
      const modifiedPayload = buildFlaskPayload(modifiedInput);

      const [originalRes, modifiedRes] = await Promise.allSettled([
        predictCustomerChurn(originalPayload, controller.signal),
        predictCustomerChurn(modifiedPayload, controller.signal),
      ]);

      if (controller.signal.aborted) {
        return;
      }

      const errors: string[] = [];

      if (originalRes.status === 'fulfilled') {
        setOriginalPrediction(originalRes.value);
      } else {
        setOriginalPrediction(null);
        errors.push(
          originalRes.reason instanceof Error
            ? `Original scenario: ${originalRes.reason.message}`
            : 'Failed to predict original scenario.'
        );
      }

      if (modifiedRes.status === 'fulfilled') {
        setModifiedPrediction(modifiedRes.value);
      } else {
        setModifiedPrediction(null);
        errors.push(
          modifiedRes.reason instanceof Error
            ? `Modified scenario: ${modifiedRes.reason.message}`
            : 'Failed to predict modified scenario.'
        );
      }

      if (errors.length > 0) {
        setApiError(errors[0]);
      }

      setIsPredictingOriginal(false);
      setIsPredictingModified(false);
    },
    []
  );

  const fetchModifiedOnly = useCallback(async (scenario: ScenarioValues) => {
    if (batchAbortRef.current) {
      batchAbortRef.current.abort();
    }
    const controller = new AbortController();
    batchAbortRef.current = controller;

    setIsPredictingModified(true);
    setApiError(null);

    try {
      const result = await predictCustomerChurn(
        buildFlaskPayload(scenario),
        controller.signal
      );
      if (!controller.signal.aborted) {
        setModifiedPrediction(result);
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setModifiedPrediction(null);
      setApiError(
        err instanceof Error
          ? err.message
          : 'Unable to fetch modified scenario prediction from Flask.'
      );
    } finally {
      if (!controller.signal.aborted) {
        setIsPredictingModified(false);
      }
    }
  }, []);

  // Evaluate both original and modified scenarios via two separate POST /predict calls on mount
  useEffect(() => {
    void evaluateBothScenarios(originalScenario, modified);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [originalScenario]);

  // Trigger dual evaluation in place when Header "Evaluate Customer" is clicked on simulator page
  useEffect(() => {
    if (evaluateTrigger > 0 && !monthlyInputError && !tenureInputError) {
      void evaluateBothScenarios(originalScenario, modified);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [evaluateTrigger]);

  // Debounced update for modified scenario when user adjusts sliders/selects
  useEffect(() => {
    if (isFirstModifiedEffect.current) {
      isFirstModifiedEffect.current = false;
      return;
    }
    if (monthlyInputError || tenureInputError) return;
    debounceTimerRef.current = window.setTimeout(() => {
      void fetchModifiedOnly(modified);
    }, 280);
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [modified, monthlyInputError, tenureInputError, fetchModifiedOnly]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      batchAbortRef.current?.abort();
    };
  }, []);

  const handleResetToOriginal = () => {
    setModified({ ...originalScenario });
    setMonthlyInputError(null);
    setTenureInputError(null);
  };

  const handleContractChange = (contractType: ContractType) => {
    setModified((prev) => ({ ...prev, contractType }));
  };

  const handleInternetChange = (internetService: InternetServiceType) => {
    setModified((prev) => ({
      ...prev,
      internetService,
      technicalSupport:
        internetService === 'No'
          ? 'No internet service'
          : prev.technicalSupport === 'No internet service'
            ? 'No'
            : prev.technicalSupport,
      onlineSecurity:
        internetService === 'No'
          ? 'No internet service'
          : prev.onlineSecurity === 'No internet service'
            ? 'No'
            : prev.onlineSecurity,
    }));
  };

  const handleTenureChange = (raw: string) => {
    const val = Number(raw);
    if (!Number.isFinite(val) || val < 0 || val > 120) {
      setTenureInputError('Tenure must be between 0 and 120 months.');
      return;
    }
    setTenureInputError(null);
    setModified((prev) => ({
      ...prev,
      tenure: Math.round(val),
      totalCharges: Number((Math.round(val) * prev.monthlyCharges).toFixed(2)),
    }));
  };

  const handleMonthlyChange = (raw: string) => {
    const val = Number(raw);
    if (!Number.isFinite(val) || val <= 0 || val > 1000) {
      setMonthlyInputError('Monthly charges must be between $0.01 and $1,000.');
      return;
    }
    setMonthlyInputError(null);
    setModified((prev) => ({
      ...prev,
      monthlyCharges: Number(val.toFixed(2)),
      totalCharges: Number((prev.tenure * val).toFixed(2)),
    }));
  };

  const attributeComparisons = useMemo(() => {
    const rows: {
      label: string;
      original: string;
      modified: string;
      changed: boolean;
      impactDirection: 'reduces-risk' | 'increases-risk' | 'neutral';
      explanation: string;
    }[] = [];

    const contractRank: Record<ContractType, number> = {
      'Month-to-month': 1,
      'One year': 2,
      'Two year': 3,
    };

    const contractChanged =
      originalScenario.contractType !== modified.contractType;
    rows.push({
      label: 'Contract Type',
      original: originalScenario.contractType,
      modified: modified.contractType,
      changed: contractChanged,
      impactDirection: !contractChanged
        ? 'neutral'
        : contractRank[modified.contractType] >
            contractRank[originalScenario.contractType]
          ? 'reduces-risk'
          : 'increases-risk',
      explanation: !contractChanged
        ? 'Unchanged from baseline.'
        : contractRank[modified.contractType] >
            contractRank[originalScenario.contractType]
          ? 'Moving to a longer commitment period introduces contractual stability and lowers churn susceptibility.'
          : 'Shortening the contract term removes exit barriers and increases month-to-month switching exposure.',
    });

    const tenureChanged = originalScenario.tenure !== modified.tenure;
    rows.push({
      label: 'Customer Tenure',
      original: `${originalScenario.tenure} mo`,
      modified: `${modified.tenure} mo`,
      changed: tenureChanged,
      impactDirection: !tenureChanged
        ? 'neutral'
        : modified.tenure > originalScenario.tenure
          ? 'reduces-risk'
          : 'increases-risk',
      explanation: !tenureChanged
        ? 'Unchanged from baseline.'
        : modified.tenure > originalScenario.tenure
          ? 'Higher customer tenure correlates with deeper product familiarity and lower early-lifecycle attrition.'
          : 'Shorter tenure places the customer closer to the high-volatility onboarding window.',
    });

    const monthlyChanged =
      Math.abs(originalScenario.monthlyCharges - modified.monthlyCharges) > 0.01;
    rows.push({
      label: 'Monthly Charges',
      original: `$${originalScenario.monthlyCharges.toFixed(2)}`,
      modified: `$${modified.monthlyCharges.toFixed(2)}`,
      changed: monthlyChanged,
      impactDirection: !monthlyChanged
        ? 'neutral'
        : modified.monthlyCharges < originalScenario.monthlyCharges
          ? 'reduces-risk'
          : 'increases-risk',
      explanation: !monthlyChanged
        ? 'Unchanged from baseline.'
        : modified.monthlyCharges < originalScenario.monthlyCharges
          ? 'Lower monthly billing relieves price sensitivity and improves perceived value against competitor offers.'
          : 'Higher monthly charges increase billing sensitivity unless offset by added service value.',
    });

    const serviceChanged =
      originalScenario.internetService !== modified.internetService;
    rows.push({
      label: 'Internet Service',
      original: originalScenario.internetService,
      modified: modified.internetService,
      changed: serviceChanged,
      impactDirection: !serviceChanged
        ? 'neutral'
        : modified.internetService === 'Fiber optic'
          ? 'increases-risk'
          : 'reduces-risk',
      explanation: !serviceChanged
        ? 'Unchanged from baseline.'
        : modified.internetService === 'Fiber optic'
          ? 'Fiber optic tiers typically carry higher churn sensitivity due to premium pricing and competitive fiber promos.'
          : 'DSL or non-internet tiers historically display lower churn volatility.',
    });

    const paymentChanged =
      originalScenario.paymentMethod !== modified.paymentMethod;
    const isAuto = (m: PaymentMethodType) => m.includes('automatic');
    rows.push({
      label: 'Payment Method',
      original: originalScenario.paymentMethod,
      modified: modified.paymentMethod,
      changed: paymentChanged,
      impactDirection: !paymentChanged
        ? 'neutral'
        : isAuto(modified.paymentMethod) && !isAuto(originalScenario.paymentMethod)
          ? 'reduces-risk'
          : !isAuto(modified.paymentMethod) && isAuto(originalScenario.paymentMethod)
            ? 'increases-risk'
            : 'neutral',
      explanation: !paymentChanged
        ? 'Unchanged from baseline.'
        : isAuto(modified.paymentMethod)
          ? 'Switching to automatic billing removes monthly manual check friction and lowers payment-related drop-off.'
          : 'Switching to manual billing introduces recurring renewal friction each billing cycle.',
    });

    const supportChanged =
      originalScenario.technicalSupport !== modified.technicalSupport;
    rows.push({
      label: 'Technical Support',
      original: originalScenario.technicalSupport,
      modified: modified.technicalSupport,
      changed: supportChanged,
      impactDirection: !supportChanged
        ? 'neutral'
        : modified.technicalSupport === 'Yes'
          ? 'reduces-risk'
          : modified.technicalSupport === 'No'
            ? 'increases-risk'
            : 'neutral',
      explanation: !supportChanged
        ? 'Unchanged from baseline.'
        : modified.technicalSupport === 'Yes'
          ? 'Adding dedicated technical support resolves service issues early and reduces frustration-driven churn.'
          : 'Removing technical support leaves service disruptions unresolved, elevating attrition risk.',
    });

    const securityChanged =
      originalScenario.onlineSecurity !== modified.onlineSecurity;
    rows.push({
      label: 'Online Security',
      original: originalScenario.onlineSecurity,
      modified: modified.onlineSecurity,
      changed: securityChanged,
      impactDirection: !securityChanged
        ? 'neutral'
        : modified.onlineSecurity === 'Yes'
          ? 'reduces-risk'
          : modified.onlineSecurity === 'No'
            ? 'increases-risk'
            : 'neutral',
      explanation: !securityChanged
        ? 'Unchanged from baseline.'
        : modified.onlineSecurity === 'Yes'
          ? 'Active online security increases account stickiness and perceived ecosystem value.'
          : 'Disabling online security reduces switching friction to competing providers.',
    });

    return rows;
  }, [originalScenario, modified]);

  const changedCount = attributeComparisons.filter((r) => r.changed).length;
  const hasInternet = modified.internetService !== 'No';

  const deltaPercent =
    originalPrediction && modifiedPrediction
      ? Number(
          (
            modifiedPrediction.churnProbabilityPercent -
            originalPrediction.churnProbabilityPercent
          ).toFixed(2)
        )
      : null;

  const getRiskColor = (risk?: 'Low' | 'Medium' | 'High') => {
    if (risk === 'High') return 'text-rose-400';
    if (risk === 'Medium') return 'text-amber-300';
    return 'text-cyan-300';
  };

  return (
    <div className="space-y-6">
      <NoticeBanner
        variant="integration"
        title="Live What-If Scenario Simulator · Flask ML Backend"
        description={`Every attribute change queries the trained Logistic Regression model at ${FLASK_PREDICT_ENDPOINT} to compare real original vs. modified churn probabilities and retention recommendations.`}
      />

      {/* Backend Error Banner if offline */}
      {apiError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-950/25 px-5 py-4 text-xs text-rose-200"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-400"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-rose-200">
                Unable to Reach Prediction Backend
              </p>
              <p className="mt-0.5 text-rose-200/80">{apiError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void evaluateBothScenarios(originalScenario, modified)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/15 px-3 py-1.5 font-semibold text-rose-100 hover:bg-rose-500/25"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Churn Probability Comparison Area */}
      <section className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Live Churn Probability Comparison
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {submittedProfile
                ? 'Comparing your evaluated customer profile against the modified scenario'
                : 'Comparing sample baseline customer against your modified scenario via Flask'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono-num text-xs text-cyan-300">
              {changedCount} {changedCount === 1 ? 'attribute' : 'attributes'} modified
            </span>
            <button
              type="button"
              onClick={() => void evaluateBothScenarios(originalScenario, modified)}
              disabled={
                isPredictingOriginal ||
                isPredictingModified ||
                Boolean(monthlyInputError) ||
                Boolean(tenureInputError)
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1c2e52] bg-[#071020] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-cyan-300 disabled:opacity-50"
            >
              {isPredictingOriginal || isPredictingModified ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5 text-cyan-400" />
              )}
              <span>Evaluate Customer</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Original Probability Card */}
          <div className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4">
            <p className="text-xs font-medium text-slate-400">
              Original Scenario Probability
            </p>
            {isPredictingOriginal ? (
              <div className="mt-2 flex items-center gap-2 text-sm text-cyan-300">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Scoring...</span>
              </div>
            ) : originalPrediction ? (
              <>
                <p
                  className={`font-mono-num mt-2 text-2xl font-bold ${getRiskColor(
                    originalPrediction.riskLevel
                  )}`}
                >
                  {originalPrediction.churnProbabilityPercent.toFixed(2)}%
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {originalPrediction.riskLevel} Risk · {originalPrediction.model}
                </p>
              </>
            ) : (
              <p className="mt-2 text-xs text-rose-400">Unavailable</p>
            )}
          </div>

          {/* Modified Probability Card */}
          <div className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4">
            <p className="text-xs font-medium text-slate-400">
              Modified Scenario Probability
            </p>
            {isPredictingModified ? (
              <div className="mt-2 flex items-center gap-2 text-sm text-cyan-300">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Predicting...</span>
              </div>
            ) : modifiedPrediction ? (
              <>
                <p
                  className={`font-mono-num mt-2 text-2xl font-bold ${getRiskColor(
                    modifiedPrediction.riskLevel
                  )}`}
                >
                  {modifiedPrediction.churnProbabilityPercent.toFixed(2)}%
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {modifiedPrediction.riskLevel} Risk · {modifiedPrediction.predictionLabel}
                </p>
              </>
            ) : (
              <p className="mt-2 text-xs text-rose-400">Unavailable</p>
            )}
          </div>

          {/* Probability Delta Card */}
          <div className="rounded-xl border border-cyan-500/25 bg-[#091830] p-4">
            <p className="text-xs font-medium text-slate-300">
              Probability Delta (Modified − Original)
            </p>
            {isPredictingOriginal || isPredictingModified ? (
              <div className="mt-2 flex items-center gap-2 text-sm text-cyan-300">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Calculating delta...</span>
              </div>
            ) : deltaPercent !== null ? (
              <>
                <p
                  className={`font-mono-num mt-2 flex items-center gap-1.5 text-2xl font-bold ${
                    deltaPercent < 0
                      ? 'text-cyan-300'
                      : deltaPercent > 0
                        ? 'text-rose-400'
                        : 'text-slate-200'
                  }`}
                >
                  {deltaPercent < 0 && <TrendingDown className="h-5 w-5" />}
                  {deltaPercent > 0 && <TrendingUp className="h-5 w-5" />}
                  <span>
                    {deltaPercent > 0 ? '+' : ''}
                    {deltaPercent.toFixed(2)}%
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {deltaPercent < 0
                    ? 'Churn risk reduced vs. original profile'
                    : deltaPercent > 0
                      ? 'Churn risk elevated vs. original profile'
                      : 'No change in predicted probability'}
                </p>
              </>
            ) : (
              <p className="mt-2 text-xs text-slate-400">
                Requires active backend connection
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Interactive What-If Controls */}
        <div className="space-y-5 xl:col-span-5">
          <div className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[#1a2c4e] pb-3.5">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Modify Customer Attributes
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Adjust scenario inputs to trigger live re-scoring
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetToOriginal}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1c2e52] bg-[#071020] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sync to Original</span>
              </button>
            </div>

            <div className="space-y-4">
              {/* Tenure Slider */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <label
                    htmlFor="sim-tenure"
                    className="font-medium text-slate-200"
                  >
                    Customer Tenure (months)
                  </label>
                  <span className="font-mono-num font-semibold text-cyan-300">
                    {modified.tenure} mo
                  </span>
                </div>
                <input
                  id="sim-tenure"
                  type="range"
                  min={0}
                  max={72}
                  value={Math.min(modified.tenure, 72)}
                  onChange={(e) => handleTenureChange(e.target.value)}
                  className="w-full accent-cyan-400"
                />
                {tenureInputError && (
                  <p className="mt-1 text-xs text-rose-400">{tenureInputError}</p>
                )}
              </div>

              {/* Monthly Charges Slider */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <label
                    htmlFor="sim-monthly"
                    className="font-medium text-slate-200"
                  >
                    Monthly Charges ($ USD)
                  </label>
                  <span className="font-mono-num font-semibold text-cyan-300">
                    ${modified.monthlyCharges.toFixed(2)}
                  </span>
                </div>
                <input
                  id="sim-monthly"
                  type="range"
                  min={18}
                  max={130}
                  step={0.5}
                  value={Math.min(Math.max(modified.monthlyCharges, 18), 130)}
                  onChange={(e) => handleMonthlyChange(e.target.value)}
                  className="w-full accent-cyan-400"
                />
                {monthlyInputError && (
                  <p className="mt-1 text-xs text-rose-400">
                    {monthlyInputError}
                  </p>
                )}
              </div>

              {/* Contract Type */}
              <div>
                <label
                  htmlFor="sim-contract"
                  className="mb-1.5 block text-xs font-medium text-slate-200"
                >
                  Contract Type
                </label>
                <select
                  id="sim-contract"
                  value={modified.contractType}
                  onChange={(e) =>
                    handleContractChange(e.target.value as ContractType)
                  }
                  className="w-full rounded-lg border border-[#1c2e52] bg-[#071020] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="Month-to-month">Month-to-month</option>
                  <option value="One year">One year</option>
                  <option value="Two year">Two year</option>
                </select>
              </div>

              {/* Internet Service */}
              <div>
                <label
                  htmlFor="sim-internet"
                  className="mb-1.5 block text-xs font-medium text-slate-200"
                >
                  Internet Service
                </label>
                <select
                  id="sim-internet"
                  value={modified.internetService}
                  onChange={(e) =>
                    handleInternetChange(e.target.value as InternetServiceType)
                  }
                  className="w-full rounded-lg border border-[#1c2e52] bg-[#071020] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="Fiber optic">Fiber optic</option>
                  <option value="DSL">DSL</option>
                  <option value="No">No</option>
                </select>
              </div>

              {/* Payment Method */}
              <div>
                <label
                  htmlFor="sim-payment"
                  className="mb-1.5 block text-xs font-medium text-slate-200"
                >
                  Payment Method
                </label>
                <select
                  id="sim-payment"
                  value={modified.paymentMethod}
                  onChange={(e) =>
                    setModified((prev) => ({
                      ...prev,
                      paymentMethod: e.target.value as PaymentMethodType,
                    }))
                  }
                  className="w-full rounded-lg border border-[#1c2e52] bg-[#071020] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="Electronic check">Electronic check</option>
                  <option value="Mailed check">Mailed check</option>
                  <option value="Bank transfer (automatic)">
                    Bank transfer (automatic)
                  </option>
                  <option value="Credit card (automatic)">
                    Credit card (automatic)
                  </option>
                </select>
              </div>

              {/* Support & Security Toggles */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="sim-support"
                    className="mb-1.5 block text-xs font-medium text-slate-200"
                  >
                    Technical Support
                  </label>
                  <select
                    id="sim-support"
                    disabled={!hasInternet}
                    value={modified.technicalSupport}
                    onChange={(e) =>
                      setModified((prev) => ({
                        ...prev,
                        technicalSupport: e.target.value as ServiceAddonType,
                      }))
                    }
                    className="w-full rounded-lg border border-[#1c2e52] bg-[#071020] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none disabled:opacity-60"
                  >
                    {hasInternet ? (
                      <>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </>
                    ) : (
                      <option value="No internet service">
                        No internet service
                      </option>
                    )}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sim-security"
                    className="mb-1.5 block text-xs font-medium text-slate-200"
                  >
                    Online Security
                  </label>
                  <select
                    id="sim-security"
                    disabled={!hasInternet}
                    value={modified.onlineSecurity}
                    onChange={(e) =>
                      setModified((prev) => ({
                        ...prev,
                        onlineSecurity: e.target.value as ServiceAddonType,
                      }))
                    }
                    className="w-full rounded-lg border border-[#1c2e52] bg-[#071020] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none disabled:opacity-60"
                  >
                    {hasInternet ? (
                      <>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </>
                    ) : (
                      <option value="No internet service">
                        No internet service
                      </option>
                    )}
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-5 border-t border-[#1a2c4e] pt-4">
              <button
                type="button"
                onClick={() =>
                  void evaluateBothScenarios(originalScenario, modified)
                }
                disabled={
                  isPredictingOriginal ||
                  isPredictingModified ||
                  Boolean(monthlyInputError) ||
                  Boolean(tenureInputError)
                }
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-sm shadow-cyan-500/20 transition-all duration-150 hover:from-cyan-400 hover:to-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {(isPredictingOriginal || isPredictingModified) && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                )}
                <span>
                  {isPredictingOriginal || isPredictingModified
                    ? 'Evaluating Scenarios...'
                    : 'Evaluate Customer'}
                </span>
              </button>
            </div>
          </div>

          {/* Flask Recommendations for Modified Scenario */}
          {modifiedPrediction && (
            <div className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-5">
              <p className="text-xs font-semibold text-white">
                Updated Retention Recommendations (Modified Scenario)
              </p>
              {modifiedPrediction.recommendations.length > 0 ? (
                <ul className="mt-2.5 space-y-2">
                  {modifiedPrediction.recommendations.map((rec, idx) => (
                    <li
                      key={`${idx}-${rec}`}
                      className="flex items-start gap-2 text-xs leading-relaxed text-slate-300"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400"
                        aria-hidden="true"
                      />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-slate-400">
                  No additional retention interventions returned by the model for this modified scenario.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right: Side-by-Side Scenario Diff & Risk Sensitivity Explanation */}
        <div className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between border-b border-[#1a2c4e] pb-3.5">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Original vs. Modified Scenario Analysis
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Attribute delta breakdown explaining how changes affect customer risk
              </p>
            </div>
            <GitCompare
              className="h-4.5 w-4.5 text-cyan-400"
              aria-hidden="true"
            />
          </div>

          <div className="space-y-3">
            {attributeComparisons.map((row) => (
              <div
                key={row.label}
                className={`rounded-xl border p-3.5 transition-colors ${
                  row.changed
                    ? 'border-cyan-500/35 bg-[#0e1d38]'
                    : 'border-[#1a2c4e] bg-[#071020]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">
                    {row.label}
                  </span>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400">{row.original}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                    <span
                      className={`font-semibold ${
                        row.changed ? 'text-cyan-300' : 'text-slate-300'
                      }`}
                    >
                      {row.modified}
                    </span>
                  </div>
                </div>

                <div className="mt-2 flex items-start gap-2 text-xs">
                  {row.impactDirection === 'reduces-risk' && (
                    <TrendingDown
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400"
                      aria-hidden="true"
                    />
                  )}
                  {row.impactDirection === 'increases-risk' && (
                    <TrendingUp
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400"
                      aria-hidden="true"
                    />
                  )}
                  <p className="leading-relaxed text-slate-400">
                    {row.explanation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
