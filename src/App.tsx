import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { AboutProjectSection } from './components/sections/AboutProjectSection';
import { ChurnPredictionSection } from './components/sections/ChurnPredictionSection';
import { DashboardSection } from './components/sections/DashboardSection';
import { ExplainableAISection } from './components/sections/ExplainableAISection';
import { RetentionRecommendationsSection } from './components/sections/RetentionRecommendationsSection';
import { WhatIfSimulatorSection } from './components/sections/WhatIfSimulatorSection';
import { SAMPLE_FORM_PROFILES } from './data/demonstrationData';
import {
  CustomerProfileInput,
  DemonstrationCustomerRecord,
  FlaskPredictionResult,
  NavSection,
  ValidatedCustomerProfile,
} from './types/churn';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [predictionForm, setPredictionForm] = useState<CustomerProfileInput>(
    SAMPLE_FORM_PROFILES[0].data
  );
  const [submittedProfile, setSubmittedProfile] =
    useState<ValidatedCustomerProfile | null>(null);
  const [latestPrediction, setLatestPrediction] =
    useState<FlaskPredictionResult | null>(null);
  const [simulatorEvaluateTrigger, setSimulatorEvaluateTrigger] = useState(0);

  const handleLoadCustomerToPredictor = (
    record: DemonstrationCustomerRecord
  ) => {
    setPredictionForm({
      tenure: String(record.tenure),
      monthlyCharges: record.monthlyCharges.toFixed(2),
      totalCharges: record.totalCharges.toFixed(2),
      contractType: record.contractType,
      internetService: record.internetService,
      paymentMethod: record.paymentMethod,
      technicalSupport: record.technicalSupport,
      onlineSecurity: record.onlineSecurity,
    });
    setActiveSection('prediction');
  };

  const handlePredictionComplete = (
    profile: ValidatedCustomerProfile,
    result: FlaskPredictionResult
  ) => {
    setSubmittedProfile(profile);
    setLatestPrediction(result);
  };

  const handleHeaderEvaluateCustomer = () => {
    if (activeSection === 'simulator') {
      setSimulatorEvaluateTrigger((prev) => prev + 1);
      return;
    }
    setActiveSection('prediction');
  };

  return (
    <div className="min-h-screen bg-[#060c18] text-slate-100">
      {/* Left Navigation Sidebar */}
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        latestModelName={latestPrediction?.model ?? null}
        latestRiskLevel={latestPrediction?.riskLevel ?? null}
      />

      {/* Main Content Shell */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onEvaluateCustomer={handleHeaderEvaluateCustomer}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeSection === 'dashboard' && (
                <DashboardSection
                  onLoadCustomerToPredictor={handleLoadCustomerToPredictor}
                  latestPrediction={latestPrediction}
                  onOpenPrediction={() => setActiveSection('prediction')}
                />
              )}

              {activeSection === 'prediction' && (
                <ChurnPredictionSection
                  formInput={predictionForm}
                  onChangeFormInput={setPredictionForm}
                  submittedProfile={submittedProfile}
                  predictionResult={latestPrediction}
                  onPredictionComplete={handlePredictionComplete}
                  onNavigateSection={setActiveSection}
                />
              )}

              {activeSection === 'explainable-ai' && (
                <ExplainableAISection
                  submittedProfile={submittedProfile}
                  latestPrediction={latestPrediction}
                />
              )}

              {activeSection === 'retention' && (
                <RetentionRecommendationsSection
                  submittedProfile={submittedProfile}
                  predictionResult={latestPrediction}
                  onOpenPrediction={() => setActiveSection('prediction')}
                />
              )}

              {activeSection === 'simulator' && (
                <WhatIfSimulatorSection
                  key={submittedProfile?.submittedAt ?? 'baseline'}
                  submittedProfile={submittedProfile}
                  evaluateTrigger={simulatorEvaluateTrigger}
                />
              )}

              {activeSection === 'about' && <AboutProjectSection />}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="border-t border-[#142342] px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
            <span>
              ChurnGuard AI · Intelligent Customer Churn Prediction &amp; Retention
            </span>
            <span>
              Dashboard uses historical sample statistics · Live inference via Flask Logistic Regression API
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
