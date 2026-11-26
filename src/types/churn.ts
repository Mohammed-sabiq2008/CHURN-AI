export type NavSection =
  | 'dashboard'
  | 'prediction'
  | 'explainable-ai'
  | 'retention'
  | 'simulator'
  | 'about';

export type ContractType = 'Month-to-month' | 'One year' | 'Two year';
export type InternetServiceType = 'Fiber optic' | 'DSL' | 'No';
export type PaymentMethodType =
  | 'Electronic check'
  | 'Mailed check'
  | 'Bank transfer (automatic)'
  | 'Credit card (automatic)';
export type ServiceAddonType = 'Yes' | 'No' | 'No internet service';

export interface CustomerProfileInput {
  tenure: string;
  monthlyCharges: string;
  totalCharges: string;
  contractType: ContractType;
  internetService: InternetServiceType;
  paymentMethod: PaymentMethodType;
  technicalSupport: ServiceAddonType;
  onlineSecurity: ServiceAddonType;
}

export interface ValidatedCustomerProfile {
  tenure: number;
  monthlyCharges: number;
  totalCharges: number;
  contractType: ContractType;
  internetService: InternetServiceType;
  paymentMethod: PaymentMethodType;
  technicalSupport: ServiceAddonType;
  onlineSecurity: ServiceAddonType;
  submittedAt: string;
}

export type ValidationErrors = Partial<Record<keyof CustomerProfileInput, string>>;

export type DemoRiskLevel = 'High' | 'Medium' | 'Low';

export interface DemonstrationCustomerRecord {
  id: string;
  segment: string;
  tenure: number;
  monthlyCharges: number;
  totalCharges: number;
  contractType: ContractType;
  internetService: InternetServiceType;
  paymentMethod: PaymentMethodType;
  technicalSupport: ServiceAddonType;
  onlineSecurity: ServiceAddonType;
  demoRiskTier: DemoRiskLevel;
  demoChurnRateBand: string;
  primarySignal: string;
}

export interface RecentActivityItem {
  id: string;
  title: string;
  description: string;
  category: string;
  timestamp: string;
}

export type ContributionSourceType =
  | 'model-shap'
  | 'rule-based'
  | 'illustrative-reference';

export interface FeatureContributionItem {
  feature: string;
  attributeValue: string;
  direction: 'positive' | 'negative' | 'neutral';
  illustrativeLevel: 'High' | 'Moderate' | 'Low' | 'Neutral';
  sourceType: ContributionSourceType;
  modelValueLabel?: string;
  plainExplanation: string;
}

export interface RetentionStrategy {
  id: string;
  title: string;
  targetRiskFactor: string;
  riskTag: 'contract' | 'pricing' | 'tenure' | 'payment' | 'support';
  recommendedOffer: string;
  planSuggestion: string;
  rationale: string;
  actionSteps: string[];
}

export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface FlaskPredictionPayload {
  tenure: number;
  MonthlyCharges: number;
  TotalCharges: number;
  Contract: ContractType;
  InternetService: InternetServiceType;
  PaymentMethod: PaymentMethodType;
  TechSupport: ServiceAddonType;
  OnlineSecurity: ServiceAddonType;
}

export interface ModelFeatureExplanation {
  feature: string;
  value?: string;
  contribution: number;
}

export interface FlaskPredictionResult {
  rawPrediction: string | number | boolean;
  predictionLabel: string;
  isChurnPredicted: boolean;
  churnProbabilityPercent: number;
  riskLevel: RiskLevel;
  recommendations: string[];
  model: string;
  predictedAt: string;
  modelExplanations: ModelFeatureExplanation[] | null;
}

