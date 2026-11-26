import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Cpu,
  Loader2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { SAMPLE_FORM_PROFILES } from '../../data/demonstrationData';
import {
  buildFlaskPayload,
  FLASK_API_BASE_URL,
  FLASK_PREDICT_ENDPOINT,
  predictCustomerChurn,
} from '../../services/churnApi';
import {
  ContractType,
  CustomerProfileInput,
  FlaskPredictionResult,
  InternetServiceType,
  NavSection,
  PaymentMethodType,
  ServiceAddonType,
  ValidatedCustomerProfile,
  ValidationErrors,
} from '../../types/churn';
import { NoticeBanner } from '../ui/NoticeBanner';

interface ChurnPredictionSectionProps {
  formInput: CustomerProfileInput;
  onChangeFormInput: (next: CustomerProfileInput) => void;
  submittedProfile: ValidatedCustomerProfile | null;
  predictionResult: FlaskPredictionResult | null;
  onPredictionComplete: (
    profile: ValidatedCustomerProfile,
    result: FlaskPredictionResult
  ) => void;
  onNavigateSection: (section: NavSection) => void;
}

const EMPTY_FORM: CustomerProfileInput = {
  tenure: '',
  monthlyCharges: '',
  totalCharges: '',
  contractType: 'Month-to-month',
  internetService: 'Fiber optic',
  paymentMethod: 'Electronic check',
  technicalSupport: 'No',
  onlineSecurity: 'No',
};

export const ChurnPredictionSection: React.FC<ChurnPredictionSectionProps> = ({
  formInput,
  onChangeFormInput,
  submittedProfile,
  predictionResult,
  onPredictionComplete,
  onNavigateSection,
}) => {
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const validateForm = (input: CustomerProfileInput): ValidationErrors => {
    const nextErrors: ValidationErrors = {};

    const tenureNum = Number(input.tenure);
    if (input.tenure.trim() === '') {
      nextErrors.tenure = 'Customer tenure is required.';
    } else if (!Number.isFinite(tenureNum) || !Number.isInteger(tenureNum)) {
      nextErrors.tenure = 'Tenure must be a whole number of months.';
    } else if (tenureNum < 0 || tenureNum > 120) {
      nextErrors.tenure = 'Tenure must be between 0 and 120 months.';
    }

    const monthlyNum = Number(input.monthlyCharges);
    if (input.monthlyCharges.trim() === '') {
      nextErrors.monthlyCharges = 'Monthly charges are required.';
    } else if (!Number.isFinite(monthlyNum) || monthlyNum <= 0) {
      nextErrors.monthlyCharges = 'Monthly charges must be greater than $0.';
    } else if (monthlyNum > 1000) {
      nextErrors.monthlyCharges = 'Monthly charges cannot exceed $1,000.';
    }

    const totalNum = Number(input.totalCharges);
    if (input.totalCharges.trim() === '') {
      nextErrors.totalCharges = 'Total charges are required.';
    } else if (!Number.isFinite(totalNum) || totalNum < 0) {
      nextErrors.totalCharges = 'Total charges must be $0 or greater.';
    } else if (
      Number.isFinite(tenureNum) &&
      tenureNum === 0 &&
      totalNum > 0
    ) {
      nextErrors.totalCharges =
        'Total charges should be $0 when customer tenure is 0 months.';
    } else if (
      Number.isFinite(tenureNum) &&
      Number.isFinite(monthlyNum) &&
      tenureNum >= 2 &&
      totalNum < monthlyNum * 0.5
    ) {
      nextErrors.totalCharges =
        'Total charges appear too low for a multi-month tenure.';
    }

    if (input.internetService === 'No') {
      if (input.technicalSupport !== 'No internet service') {
        nextErrors.technicalSupport =
          'Must be "No internet service" when Internet Service is No.';
      }
      if (input.onlineSecurity !== 'No internet service') {
        nextErrors.onlineSecurity =
          'Must be "No internet service" when Internet Service is No.';
      }
    } else {
      if (input.technicalSupport === 'No internet service') {
        nextErrors.technicalSupport =
          'Select Yes or No for an active internet plan.';
      }
      if (input.onlineSecurity === 'No internet service') {
        nextErrors.onlineSecurity =
          'Select Yes or No for an active internet plan.';
      }
    }

    return nextErrors;
  };

  const updateField = <K extends keyof CustomerProfileInput>(
    field: K,
    value: CustomerProfileInput[K]
  ) => {
    const updated: CustomerProfileInput = { ...formInput, [field]: value };

    if (field === 'internetService') {
      if (value === 'No') {
        updated.technicalSupport = 'No internet service';
        updated.onlineSecurity = 'No internet service';
      } else {
        if (updated.technicalSupport === 'No internet service') {
          updated.technicalSupport = 'No';
        }
        if (updated.onlineSecurity === 'No internet service') {
          updated.onlineSecurity = 'No';
        }
      }
    }

    onChangeFormInput(updated);
    setApiError(null);
    if (hasAttemptedSubmit) {
      setErrors(validateForm(updated));
    }
  };

  const handleAutoEstimateTotal = () => {
    const t = Number(formInput.tenure);
    const m = Number(formInput.monthlyCharges);
    if (Number.isFinite(t) && t >= 0 && Number.isFinite(m) && m > 0) {
      const estimated = (t * m).toFixed(2);
      updateField('totalCharges', estimated);
    }
  };

  const handleLoadSample = (sampleData: CustomerProfileInput) => {
    onChangeFormInput(sampleData);
    setErrors({});
    setHasAttemptedSubmit(false);
    setApiError(null);
  };

  const handleReset = () => {
    onChangeFormInput(EMPTY_FORM);
    setErrors({});
    setHasAttemptedSubmit(false);
    setApiError(null);
  };

  const executePrediction = async (input: CustomerProfileInput) => {
    setHasAttemptedSubmit(true);
    const validationErrors = validateForm(input);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const validatedProfile: ValidatedCustomerProfile = {
      tenure: Number(input.tenure),
      monthlyCharges: Number(Number(input.monthlyCharges).toFixed(2)),
      totalCharges: Number(Number(input.totalCharges).toFixed(2)),
      contractType: input.contractType,
      internetService: input.internetService,
      paymentMethod: input.paymentMethod,
      technicalSupport: input.technicalSupport,
      onlineSecurity: input.onlineSecurity,
      submittedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setIsLoading(true);
    setApiError(null);

    try {
      const payload = buildFlaskPayload(validatedProfile);
      const result = await predictCustomerChurn(payload);
      onPredictionComplete(validatedProfile, result);
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : 'Failed to reach the Flask prediction service.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void executePrediction(formInput);
  };

  const hasInternet = formInput.internetService !== 'No';

  const riskStyles =
    predictionResult?.riskLevel === 'High'
      ? {
          text: 'text-rose-400',
          border: 'border-rose-500/40',
          bg: 'bg-rose-500/10',
          bar: 'from-rose-500 to-rose-400',
          icon: ShieldAlert,
        }
      : predictionResult?.riskLevel === 'Medium'
        ? {
            text: 'text-amber-300',
            border: 'border-amber-500/40',
            bg: 'bg-amber-500/10',
            bar: 'from-amber-400 to-amber-300',
            icon: AlertTriangle,
          }
        : {
            text: 'text-cyan-300',
            border: 'border-cyan-500/40',
            bg: 'bg-cyan-500/10',
            bar: 'from-cyan-400 to-blue-500',
            icon: ShieldCheck,
          };

  const RiskIcon = riskStyles.icon;

  return (
    <div className="space-y-6">
      <NoticeBanner
        variant="integration"
        title="Live Logistic Regression Prediction Engine"
        description={`Submitting this form sends validated customer attributes via POST to the Flask model endpoint (${FLASK_PREDICT_ENDPOINT}) and renders live churn probability, risk classification, and tailored recommendations.`}
      />

      {/* Quick Sample Loaders */}
      <div className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-200">
              Load Sample Customer Profile
            </p>
            <p className="text-xs text-slate-400">
              Pre-fill form fields with realistic customer inputs for live model scoring
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {SAMPLE_FORM_PROFILES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleLoadSample(sample.data)}
                className="rounded-lg border border-[#1c2e52] bg-[#071020] px-3 py-1.5 text-left text-xs text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <span className="block font-medium text-slate-100">
                  {sample.label}
                </span>
                <span className="font-mono-num text-[11px] text-slate-400">
                  {sample.subtitle}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Customer Information Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-6 xl:col-span-7"
        >
          <div className="mb-5 flex items-center justify-between border-b border-[#1a2c4e] pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Customer Profile Parameters
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                All 8 attributes are validated before sending JSON to Flask
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#1c2e52] bg-[#071020] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* 1. Customer Tenure */}
            <div>
              <label
                htmlFor="tenure"
                className="mb-1.5 block text-xs font-medium text-slate-200"
              >
                Customer Tenure (months)
              </label>
              <input
                id="tenure"
                type="number"
                min={0}
                max={120}
                step={1}
                value={formInput.tenure}
                onChange={(e) => updateField('tenure', e.target.value)}
                placeholder="e.g. 12"
                aria-invalid={Boolean(errors.tenure)}
                className={`font-mono-num w-full rounded-lg border bg-[#071020] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none ${
                  errors.tenure
                    ? 'border-rose-500 focus:border-rose-400'
                    : 'border-[#1c2e52] focus:border-cyan-400'
                }`}
              />
              {errors.tenure ? (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.tenure}</span>
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-slate-500">
                  Valid range: 0–120 months
                </p>
              )}
            </div>

            {/* 2. Monthly Charges */}
            <div>
              <label
                htmlFor="monthlyCharges"
                className="mb-1.5 block text-xs font-medium text-slate-200"
              >
                Monthly Charges ($ USD)
              </label>
              <input
                id="monthlyCharges"
                type="number"
                min={0.01}
                max={1000}
                step="0.01"
                value={formInput.monthlyCharges}
                onChange={(e) => updateField('monthlyCharges', e.target.value)}
                placeholder="e.g. 85.50"
                aria-invalid={Boolean(errors.monthlyCharges)}
                className={`font-mono-num w-full rounded-lg border bg-[#071020] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none ${
                  errors.monthlyCharges
                    ? 'border-rose-500 focus:border-rose-400'
                    : 'border-[#1c2e52] focus:border-cyan-400'
                }`}
              />
              {errors.monthlyCharges ? (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.monthlyCharges}</span>
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-slate-500">
                  Valid range: $0.01–$1,000.00
                </p>
              )}
            </div>

            {/* 3. Total Charges */}
            <div className="sm:col-span-2">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="totalCharges"
                  className="block text-xs font-medium text-slate-200"
                >
                  Total Charges ($ USD)
                </label>
                <button
                  type="button"
                  onClick={handleAutoEstimateTotal}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-300 hover:text-cyan-200"
                >
                  <Calculator className="h-3 w-3" aria-hidden="true" />
                  <span>Estimate (Tenure × Monthly)</span>
                </button>
              </div>
              <input
                id="totalCharges"
                type="number"
                min={0}
                step="0.01"
                value={formInput.totalCharges}
                onChange={(e) => updateField('totalCharges', e.target.value)}
                placeholder="e.g. 1026.00"
                aria-invalid={Boolean(errors.totalCharges)}
                className={`font-mono-num w-full rounded-lg border bg-[#071020] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none ${
                  errors.totalCharges
                    ? 'border-rose-500 focus:border-rose-400'
                    : 'border-[#1c2e52] focus:border-cyan-400'
                }`}
              />
              {errors.totalCharges ? (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.totalCharges}</span>
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-slate-500">
                  Cumulative billed amount across customer lifecycle
                </p>
              )}
            </div>

            {/* 4. Contract Type */}
            <div>
              <label
                htmlFor="contractType"
                className="mb-1.5 block text-xs font-medium text-slate-200"
              >
                Contract Type
              </label>
              <select
                id="contractType"
                value={formInput.contractType}
                onChange={(e) =>
                  updateField('contractType', e.target.value as ContractType)
                }
                className="w-full rounded-lg border border-[#1c2e52] bg-[#071020] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="Month-to-month">Month-to-month</option>
                <option value="One year">One year</option>
                <option value="Two year">Two year</option>
              </select>
            </div>

            {/* 5. Internet Service */}
            <div>
              <label
                htmlFor="internetService"
                className="mb-1.5 block text-xs font-medium text-slate-200"
              >
                Internet Service
              </label>
              <select
                id="internetService"
                value={formInput.internetService}
                onChange={(e) =>
                  updateField(
                    'internetService',
                    e.target.value as InternetServiceType
                  )
                }
                className="w-full rounded-lg border border-[#1c2e52] bg-[#071020] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="Fiber optic">Fiber optic</option>
                <option value="DSL">DSL</option>
                <option value="No">No</option>
              </select>
            </div>

            {/* 6. Payment Method */}
            <div className="sm:col-span-2">
              <label
                htmlFor="paymentMethod"
                className="mb-1.5 block text-xs font-medium text-slate-200"
              >
                Payment Method
              </label>
              <select
                id="paymentMethod"
                value={formInput.paymentMethod}
                onChange={(e) =>
                  updateField(
                    'paymentMethod',
                    e.target.value as PaymentMethodType
                  )
                }
                className="w-full rounded-lg border border-[#1c2e52] bg-[#071020] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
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

            {/* 7. Technical Support */}
            <div>
              <label
                htmlFor="technicalSupport"
                className="mb-1.5 block text-xs font-medium text-slate-200"
              >
                Technical Support
              </label>
              <select
                id="technicalSupport"
                disabled={!hasInternet}
                value={formInput.technicalSupport}
                onChange={(e) =>
                  updateField(
                    'technicalSupport',
                    e.target.value as ServiceAddonType
                  )
                }
                className={`w-full rounded-lg border bg-[#071020] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                  errors.technicalSupport
                    ? 'border-rose-500'
                    : 'border-[#1c2e52]'
                }`}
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
              {errors.technicalSupport && (
                <p className="mt-1 text-xs text-rose-400">
                  {errors.technicalSupport}
                </p>
              )}
            </div>

            {/* 8. Online Security */}
            <div>
              <label
                htmlFor="onlineSecurity"
                className="mb-1.5 block text-xs font-medium text-slate-200"
              >
                Online Security
              </label>
              <select
                id="onlineSecurity"
                disabled={!hasInternet}
                value={formInput.onlineSecurity}
                onChange={(e) =>
                  updateField(
                    'onlineSecurity',
                    e.target.value as ServiceAddonType
                  )
                }
                className={`w-full rounded-lg border bg-[#071020] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                  errors.onlineSecurity
                    ? 'border-rose-500'
                    : 'border-[#1c2e52]'
                }`}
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
              {errors.onlineSecurity && (
                <p className="mt-1 text-xs text-rose-400">
                  {errors.onlineSecurity}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#1a2c4e] pt-5">
            <p className="text-xs text-slate-400">
              Sends JSON payload to Flask POST /predict via LocalTunnel.
            </p>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-2.5 text-sm font-semibold text-slate-950 shadow-sm shadow-cyan-500/20 transition-all duration-150 hover:from-cyan-400 hover:to-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>{isLoading ? 'Predicting...' : 'Predict Churn'}</span>
            </button>
          </div>
        </form>

        {/* Right: Dedicated Live Prediction Results Panel */}
        <div className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-6 xl:col-span-5">
          <div className="mb-5 flex items-center justify-between border-b border-[#1a2c4e] pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Prediction Results
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Live output from trained Logistic Regression model
              </p>
            </div>
            <Cpu className="h-4.5 w-4.5 text-cyan-400" aria-hidden="true" />
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-cyan-500/30 bg-[#081020] p-6 text-center"
            >
              <Loader2
                className="h-9 w-9 animate-spin text-cyan-400"
                aria-hidden="true"
              />
              <h3 className="mt-4 text-sm font-semibold text-white">
                Running Churn Prediction...
              </h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-400">
                Sending customer profile JSON to{' '}
                <span className="font-mono-num text-cyan-300">
                  {FLASK_PREDICT_ENDPOINT.replace(/^https?:\/\//, '')}
                </span>{' '}
                and scoring churn probability.
              </p>
            </div>
          ) : apiError ? (
            /* Error State */
            <div
              role="alert"
              className="flex min-h-[340px] flex-col justify-center rounded-xl border border-rose-500/40 bg-rose-950/20 p-6"
            >
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-rose-400"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-rose-200">
                    Prediction Backend Unavailable
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-rose-200/80">
                    {apiError}
                  </p>
                  <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                    Verify your Python Flask server and tunnel at{' '}
                    <span className="font-mono-num text-slate-200">
                      {FLASK_API_BASE_URL}
                    </span>{' '}
                    are active with <span className="font-mono-num text-slate-200">flask-cors</span> enabled.
                  </p>
                  <button
                    type="button"
                    onClick={() => void executePrediction(formInput)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-500/25"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry Prediction</span>
                  </button>
                </div>
              </div>
            </div>
          ) : !predictionResult || !submittedProfile ? (
            /* Initial Empty State */
            <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-[#243b66] bg-[#081020] p-6 text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                <Cpu className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-semibold text-white">
                Ready for Live Model Scoring
              </h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-400">
                Complete the customer information form or load a sample profile,
                then select <strong className="text-slate-200">Predict Churn</strong> to evaluate churn probability using your Flask Logistic Regression model.
              </p>
            </div>
          ) : (
            /* Live Flask Prediction Results */
            <div className="space-y-5">
              {/* Top Model Banner */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2.5 text-xs">
                <span className="flex items-center gap-2 font-medium text-cyan-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />
                  <span>Model: {predictionResult.model}</span>
                </span>
                <span className="font-mono-num text-cyan-300">
                  Scored {predictionResult.predictedAt}
                </span>
              </div>

              {/* Primary Prediction Metrics */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4">
                  <p className="text-[11px] font-medium text-slate-400">
                    Predicted Outcome
                  </p>
                  <p
                    className={`mt-1.5 text-base font-bold ${
                      predictionResult.isChurnPredicted
                        ? 'text-rose-400'
                        : 'text-cyan-300'
                    }`}
                  >
                    {predictionResult.predictionLabel}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Flask model classification
                  </p>
                </div>

                <div
                  className={`rounded-xl border p-4 ${riskStyles.border} ${riskStyles.bg}`}
                >
                  <p className="text-[11px] font-medium text-slate-300">
                    Customer Risk Level
                  </p>
                  <p
                    className={`mt-1.5 flex items-center gap-1.5 text-base font-bold ${riskStyles.text}`}
                  >
                    <RiskIcon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                    <span>{predictionResult.riskLevel} Risk</span>
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Assigned from probability tier
                  </p>
                </div>
              </div>

              {/* Churn Probability Bar */}
              <div className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-medium text-slate-300">
                    Churn Probability
                  </span>
                  <span
                    className={`font-mono-num text-2xl font-bold ${riskStyles.text}`}
                  >
                    {predictionResult.churnProbabilityPercent.toFixed(2)}%
                  </span>
                </div>
                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#132240]">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r transition-all duration-300 ${riskStyles.bar}`}
                    style={{
                      width: `${Math.max(
                        predictionResult.churnProbabilityPercent,
                        2
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* Recommendations Returned by Flask */}
              <div className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-white">
                    Model Retention Recommendations
                  </p>
                  <span className="font-mono-num text-[11px] text-cyan-300">
                    {predictionResult.recommendations.length} actions
                  </span>
                </div>
                {predictionResult.recommendations.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No additional retention interventions returned by the backend for this profile.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {predictionResult.recommendations.map((rec, index) => (
                      <li
                        key={`${index}-${rec}`}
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
                )}
              </div>

              {/* Submitted Feature Summary */}
              <div>
                <p className="mb-2 text-xs font-semibold text-slate-300">
                  Evaluated Customer Attributes
                </p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl border border-[#1a2c4e] bg-[#071020] p-3.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Tenure:</span>
                    <span className="font-mono-num text-white">
                      {submittedProfile.tenure} mo
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Monthly:</span>
                    <span className="font-mono-num text-white">
                      ${submittedProfile.monthlyCharges.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Total:</span>
                    <span className="font-mono-num text-white">
                      ${submittedProfile.totalCharges.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Contract:</span>
                    <span className="truncate text-white">
                      {submittedProfile.contractType}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Internet:</span>
                    <span className="truncate text-white">
                      {submittedProfile.internetService}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Support:</span>
                    <span className="truncate text-white">
                      {submittedProfile.technicalSupport}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Security:</span>
                    <span className="truncate text-white">
                      {submittedProfile.onlineSecurity}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Payment:</span>
                    <span className="truncate text-white">
                      {submittedProfile.paymentMethod}
                    </span>
                  </div>
                </div>
              </div>

              {/* Cross-section Workflow Links */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigateSection('retention')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#1c2e52] bg-[#0d1930] px-3 py-2 text-xs font-medium text-cyan-300 transition-colors hover:border-cyan-400/50"
                >
                  <span>View Retention Playbooks</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateSection('simulator')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#1c2e52] bg-[#0d1930] px-3 py-2 text-xs font-medium text-blue-300 transition-colors hover:border-blue-400/50"
                >
                  <span>Test Changes in What-If Simulator</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
