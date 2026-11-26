import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Database,
  GitBranch,
  Layers,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Target,
  Workflow,
} from 'lucide-react';

const CRISP_STEPS = [
  {
    step: '01',
    title: 'Business Understanding',
    summary:
      'Define churn criteria, quantify customer acquisition vs. retention cost, and align prediction horizons with retention campaigns.',
  },
  {
    step: '02',
    title: 'Data Understanding',
    summary:
      'Audit subscriber demographics, contract terms, billing history, and service add-ons; inspect missing TotalCharges and class imbalance.',
  },
  {
    step: '03',
    title: 'Data Preparation',
    summary:
      'Handle missing values, encode categorical features (One-Hot / Ordinal), scale numeric billing variables, and apply stratified splitting.',
  },
  {
    step: '04',
    title: 'Modeling & Tuning',
    summary:
      'Train and benchmark interpretable and ensemble classifiers (Logistic Regression, Decision Tree, Random Forest) via cross-validation.',
  },
  {
    step: '05',
    title: 'Evaluation & XAI',
    summary:
      'Evaluate Accuracy, Precision, Recall, and F1-score on held-out test data, and pair outputs with transparent attribute explanations (with SHAP/LIME as potential backend extensions).',
  },
  {
    step: '06',
    title: 'Deployment & Retention',
    summary:
      'Serve the selected Logistic Regression pipeline through a Flask REST API consumed by the ChurnGuard AI frontend for live scoring, retention recommendations, and what-if simulations.',
  },
];

const MODEL_CARDS = [
  {
    name: 'Logistic Regression',
    role: 'Selected Production Model · Linear & Calibrated Classifier',
    interpretability: 'High (Direct Coefficients / Odds Ratios)',
    strengths:
      'Achieved the highest experimental F1-score (57.80%) and Accuracy (79.28%), with fast inference and well-calibrated churn probability predictions.',
    limitations:
      'Assumes linear decision boundaries in feature space unless interaction terms are manually engineered.',
  },
  {
    name: 'Decision Tree',
    role: 'Rule-Based Non-Linear Classifier',
    interpretability: 'High (Visual If-Then Split Rules)',
    strengths:
      'Captures non-linear thresholds (e.g., Tenure <= 6 months AND Contract == Month-to-month) without requiring feature scaling.',
    limitations:
      'Prone to overfitting noisy customer cohorts if tree depth and minimum leaf constraints are not pruned.',
  },
  {
    name: 'Random Forest',
    role: 'Bagged Ensemble Benchmark (77.50% Accuracy)',
    interpretability: 'Medium (Requires Post-Hoc Methods such as SHAP)',
    strengths:
      'Aggregates multiple decorrelated decision trees via bootstrap sampling to reduce variance across complex non-linear interactions.',
    limitations:
      'Lower experimental F1-score (54.65%) than Logistic Regression on this dataset and less directly interpretable without post-hoc explainability.',
  },
];

const MODEL_PERFORMANCE_ROWS = [
  {
    model: 'Logistic Regression',
    selected: true,
    accuracy: 79.28,
    precision: 62.89,
    recall: 53.48,
    f1Score: 57.8,
  },
  {
    model: 'Random Forest',
    selected: false,
    accuracy: 77.5,
    precision: 58.77,
    recall: 51.07,
    f1Score: 54.65,
  },
];

const ARCHITECTURE_LAYERS = [
  {
    step: '01',
    title: 'React & TypeScript Frontend',
    icon: Layers,
    description:
      'Provides the responsive dark-navy analytics dashboard, validated input forms, interactive charts, and real-time state management across all six workspace modules.',
  },
  {
    step: '02',
    title: 'Flask REST API Backend',
    icon: Server,
    description:
      'Exposes the POST /predict JSON endpoint to accept customer profile attributes, run inference securely on the server, and return structured JSON predictions.',
  },
  {
    step: '03',
    title: 'Trained Logistic Regression Pipeline',
    icon: Cpu,
    description:
      'Applies consistent feature preprocessing (encoding and scaling) followed by the trained Logistic Regression classifier selected for its higher F1-score and calibrated probabilities.',
  },
  {
    step: '04',
    title: 'Customer Churn Prediction',
    icon: Activity,
    description:
      'Scores individual customer records in real time, returning the predicted churn outcome, churn probability percentage, and Low, Medium, or High risk classification.',
  },
  {
    step: '05',
    title: 'Explainability & Retention Recommendations',
    icon: ShieldCheck,
    description:
      'Pairs backend model recommendations with rule-based attribute explanations and prioritized retention offers tailored to the evaluated customer’s actual profile.',
  },
  {
    step: '06',
    title: 'What-If Scenario Comparison',
    icon: SlidersHorizontal,
    description:
      'Submits both original and modified customer scenarios to the Flask endpoint to compare live churn probabilities, risk deltas, and updated retention actions.',
  },
];

export const AboutProjectSection: React.FC = () => {
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  return (
    <div className="space-y-6">
      {/* Hero Summary Card */}
      <section className="rounded-xl border border-[#1a2c4e] bg-gradient-to-br from-[#0d1930] to-[#081021] p-6">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-cyan-300">
            Academic &amp; Applied Machine Learning Documentation
          </p>
          <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-white">
            Intelligent Customer Churn Prediction and Retention Using Explainable Machine Learning
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            ChurnGuard AI bridges predictive analytics and actionable customer
            retention. Powered by a trained Logistic Regression pipeline served
            via Flask and a React/TypeScript frontend, it pairs live churn
            probability scoring with transparent attribute interpretations,
            prioritized retention suggestions, and interactive what-if scenario
            testing.
          </p>
        </div>
      </section>

      {/* Objectives & Customer Churn Definition */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-6">
          <div className="mb-3 flex items-center gap-2.5">
            <Target className="h-5 w-5 text-cyan-400" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-white">
              Project Objectives
            </h3>
          </div>
          <ul className="space-y-2.5 text-xs leading-relaxed text-slate-300">
            <li>
              <strong className="text-white">Early Risk Detection:</strong>{' '}
              Identify subscribers exhibiting behavioral, billing, or contract
              patterns linked to impending cancellation.
            </li>
            <li>
              <strong className="text-white">Transparent Explainability:</strong>{' '}
              Expose positive and negative feature drivers in plain language so
              analysts trust and verify every risk assessment.
            </li>
            <li>
              <strong className="text-white">Actionable Retention Playbooks:</strong>{' '}
              Map identified churn drivers to tailored offers, plan migrations,
              and support interventions.
            </li>
            <li>
              <strong className="text-white">Interactive What-If Analysis:</strong>{' '}
              Allow decision-makers to test hypothetical attribute adjustments
              before committing retention budgets.
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-6">
          <div className="mb-3 flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-blue-400" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-white">
              Understanding Customer Churn
            </h3>
          </div>
          <div className="space-y-3 text-xs leading-relaxed text-slate-300">
            <p>
              <strong className="text-white">Customer Churn</strong> (or
              customer attrition) measures the percentage of subscribers who
              discontinue their service relationship within a given timeframe.
            </p>
            <p>
              In subscription industries such as telecommunications and SaaS,
              acquiring a new customer typically costs five to seven times more
              than retaining an existing account. Churn splits into{' '}
              <strong className="text-cyan-300">voluntary churn</strong>{' '}
              (active cancellation due to pricing, competitor offers, or service
              dissatisfaction) and{' '}
              <strong className="text-blue-300">involuntary churn</strong>{' '}
              (billing failures or expired payment instruments).
            </p>
          </div>
        </div>
      </section>

      {/* Model Performance Comparison */}
      <section className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="h-5 w-5 text-cyan-400" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Model Performance Comparison
              </h3>
              <p className="text-xs text-slate-400">
                Experimental evaluation results comparing trained classifiers on the churn test set
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-cyan-300">
            Selected: Logistic Regression
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#1a2c4e] text-slate-400">
                <th className="py-2.5 pr-4 font-medium">Model</th>
                <th className="py-2.5 pr-4 text-right font-medium">Accuracy</th>
                <th className="py-2.5 pr-4 text-right font-medium">Precision</th>
                <th className="py-2.5 pr-4 text-right font-medium">Recall</th>
                <th className="py-2.5 pr-4 text-right font-medium">F1-score</th>
                <th className="py-2.5 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#152442]">
              {MODEL_PERFORMANCE_ROWS.map((row) => (
                <tr
                  key={row.model}
                  className={
                    row.selected
                      ? 'bg-cyan-500/5'
                      : 'hover:bg-[#101e38] transition-colors'
                  }
                >
                  <td className="py-3 pr-4 font-semibold text-white">
                    {row.model}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono-num text-slate-200">
                    {row.accuracy.toFixed(2)}%
                  </td>
                  <td className="py-3 pr-4 text-right font-mono-num text-slate-200">
                    {row.precision.toFixed(2)}%
                  </td>
                  <td className="py-3 pr-4 text-right font-mono-num text-slate-200">
                    {row.recall.toFixed(2)}%
                  </td>
                  <td
                    className={`py-3 pr-4 text-right font-mono-num font-semibold ${
                      row.selected ? 'text-cyan-300' : 'text-slate-200'
                    }`}
                  >
                    {row.f1Score.toFixed(2)}%
                  </td>
                  <td className="py-3 text-right">
                    {row.selected ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-cyan-300">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Deployed</span>
                      </span>
                    ) : (
                      <span className="text-slate-400">Benchmark</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Visual Metric Comparison Cards + Selection Rationale */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
            {MODEL_PERFORMANCE_ROWS.map((row) => (
              <div
                key={row.model}
                className={`rounded-xl border p-4 ${
                  row.selected
                    ? 'border-cyan-500/40 bg-[#08152b]'
                    : 'border-[#1c2e52] bg-[#071020]'
                }`}
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">
                    {row.model}
                  </span>
                  <span
                    className={`font-mono-num text-xs font-semibold ${
                      row.selected ? 'text-cyan-300' : 'text-slate-400'
                    }`}
                  >
                    F1 {row.f1Score.toFixed(2)}%
                  </span>
                </div>
                <div className="space-y-2 text-[11px]">
                  {[
                    { label: 'Accuracy', val: row.accuracy },
                    { label: 'Precision', val: row.precision },
                    { label: 'Recall', val: row.recall },
                    { label: 'F1-score', val: row.f1Score },
                  ].map((metric) => (
                    <div key={metric.label}>
                      <div className="mb-1 flex justify-between text-slate-400">
                        <span>{metric.label}</span>
                        <span className="font-mono-num text-slate-200">
                          {metric.val.toFixed(2)}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#132240]">
                        <div
                          className={`h-full rounded-full ${
                            row.selected
                              ? 'bg-gradient-to-r from-cyan-400 to-blue-500'
                              : 'bg-slate-500'
                          }`}
                          style={{ width: `${metric.val}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4 lg:col-span-5">
            <h4 className="font-display text-sm font-semibold text-white">
              Why Logistic Regression Was Selected
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              <strong className="text-cyan-300">Logistic Regression</strong> was
              selected for deployment over Random Forest because it achieved the
              higher <strong className="text-white">F1-score (57.80% vs. 54.65%)</strong>{' '}
              along with stronger Accuracy (79.28% vs. 77.50%), Precision (62.89%
              vs. 58.77%), and Recall (53.48% vs. 51.07%).
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
              In addition to stronger balanced churn detection, Logistic
              Regression naturally produces well-calibrated, interpretable
              probability predictions where each feature&apos;s linear log-odds
              direction aligns transparently with business retention decisions.
            </p>
          </div>
        </div>
      </section>

      {/* System Architecture */}
      <section className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Server className="h-5 w-5 text-cyan-400" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                System Architecture
              </h3>
              <p className="text-xs text-slate-400">
                End-to-end flow connecting the React UI to the Flask Logistic Regression service
              </p>
            </div>
          </div>
          <span className="font-mono-num text-xs text-cyan-300">
            6 Integrated Layers
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {ARCHITECTURE_LAYERS.map((layer) => {
            const Icon = layer.icon;
            return (
              <div
                key={layer.step}
                className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h4 className="font-display text-xs font-semibold text-white">
                      {layer.title}
                    </h4>
                  </div>
                  <span className="font-mono-num text-[11px] font-semibold text-slate-500">
                    {layer.step}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                  {layer.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Data Mining Process & Interactive ML Workflow */}
      <section className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-cyan-400" aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Data Mining Process &amp; Machine Learning Workflow
              </h3>
              <p className="text-xs text-slate-400">
                Interactive CRISP-DM lifecycle · Select any stage to inspect technical activities
              </p>
            </div>
          </div>
          <Workflow className="h-4.5 w-4.5 text-slate-400" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {CRISP_STEPS.map((item, idx) => {
            const isActive = activeStepIdx === idx;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setActiveStepIdx(idx)}
                className={`rounded-xl border p-3 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  isActive
                    ? 'border-cyan-400/60 bg-[#122344]'
                    : 'border-[#1a2c4e] bg-[#071020] hover:border-[#2a4578]'
                }`}
              >
                <span className="font-mono-num text-xs font-semibold text-cyan-400">
                  {item.step}
                </span>
                <p className="mt-1 text-xs font-semibold text-white">
                  {item.title}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl border border-[#1c2e52] bg-[#071020] p-4">
          <p className="text-xs font-semibold text-cyan-300">
            Stage {CRISP_STEPS[activeStepIdx].step} ·{' '}
            {CRISP_STEPS[activeStepIdx].title}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
            {CRISP_STEPS[activeStepIdx].summary}
          </p>
        </div>
      </section>

      {/* Candidate Machine Learning Models */}
      <section className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <GitBranch className="h-5 w-5 text-cyan-400" aria-hidden="true" />
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Candidate Machine Learning Models
            </h3>
            <p className="text-xs text-slate-400">
              Architectural comparison of supervised classifiers evaluated during modeling
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {MODEL_CARDS.map((model) => (
            <div
              key={model.name}
              className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4"
            >
              <h4 className="font-display text-sm font-semibold text-white">
                {model.name}
              </h4>
              <p className="mt-0.5 text-xs text-cyan-300">{model.role}</p>

              <div className="mt-3 space-y-2 border-t border-[#162645] pt-3 text-xs">
                <div>
                  <span className="text-slate-400">Interpretability: </span>
                  <span className="font-medium text-slate-200">
                    {model.interpretability}
                  </span>
                </div>
                <p className="leading-relaxed text-slate-300">
                  <strong className="text-slate-100">Strengths:</strong>{' '}
                  {model.strengths}
                </p>
                <p className="leading-relaxed text-slate-400">
                  <strong className="text-slate-200">Considerations:</strong>{' '}
                  {model.limitations}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Explainable AI Deep Dive */}
      <section className="rounded-xl border border-[#1a2c4e] bg-[#0b1528] p-6">
        <div className="mb-3 flex items-center gap-2.5">
          <BrainCircuit className="h-5 w-5 text-cyan-400" aria-hidden="true" />
          <h3 className="font-display text-base font-semibold text-white">
            Explainable AI (XAI) in Retention Analytics
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4 text-xs leading-relaxed text-slate-300">
            <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-white">
              <Layers className="h-3.5 w-3.5 text-cyan-400" />
              <span>SHAP as a Potential Explainability Technique</span>
            </p>
            SHAP (SHapley Additive exPlanations) is a cooperative game-theory
            method capable of computing additive per-feature attributions in
            backend ML pipelines. In the current deployment, SHAP is{' '}
            <strong className="text-slate-100">not implemented</strong> in the
            Flask <span className="font-mono-num text-cyan-300">/predict</span>{' '}
            endpoint; instead, the platform pairs live Logistic Regression
            predictions with transparent rule-based attribute interpretations
            and illustrative reference patterns.
          </div>
          <div className="rounded-xl border border-[#1c2e52] bg-[#071020] p-4 text-xs leading-relaxed text-slate-300">
            <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-white">
              <Layers className="h-3.5 w-3.5 text-blue-400" />
              <span>Why XAI Matters for Retention Teams</span>
            </p>
            Knowing a customer has elevated risk is insufficient without knowing
            whether the cause is contract flexibility, high monthly fiber
            pricing, or missing technical support—each requires a distinct offer.
          </div>
        </div>
      </section>
    </div>
  );
};
