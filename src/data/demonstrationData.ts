import { FLASK_PREDICT_ENDPOINT } from '../services/churnApi';
import {
  CustomerProfileInput,
  DemonstrationCustomerRecord,
  FeatureContributionItem,
  RecentActivityItem,
  RetentionStrategy,
} from '../types/churn';

export const DEMO_KPI_SUMMARY = {
  totalCustomersAnalysed: 7043,
  customersAtRisk: 1869,
  retentionRate: 73.46,
  churnRate: 26.54,
  datasetLabel: 'Telco Reference Sample (Demonstration Data)',
};

export const DEMO_CHURN_DISTRIBUTION = [
  {
    id: 'retained-stable',
    label: 'Retained (Stable)',
    count: 4218,
    percentage: 59.89,
    color: '#22d3ee', // Cyan
    description: 'Long-tenure or annual-contract accounts with low attrition indicators.',
  },
  {
    id: 'retained-watchlist',
    label: 'Active Watchlist',
    count: 956,
    percentage: 13.57,
    color: '#3b82f6', // Electric blue
    description: 'Retained accounts showing moderate billing or support friction.',
  },
  {
    id: 'churned-high-risk',
    label: 'Churned / High Attrition',
    count: 1869,
    percentage: 26.54,
    color: '#f43f5e', // Rose
    description: 'Historical churned cohort used for supervised reference analysis.',
  },
];

export const DEMO_CONTRACT_BREAKDOWN = [
  {
    category: 'Month-to-month',
    retained: 2220,
    churned: 1655,
    churnRate: 42.7,
  },
  {
    category: 'One year',
    retained: 1307,
    churned: 166,
    churnRate: 11.3,
  },
  {
    category: 'Two year',
    retained: 1647,
    churned: 48,
    churnRate: 2.8,
  },
];

export const DEMO_SERVICE_BREAKDOWN = [
  {
    category: 'Fiber optic',
    retained: 1799,
    churned: 1297,
    churnRate: 41.9,
  },
  {
    category: 'DSL',
    retained: 1962,
    churned: 459,
    churnRate: 19.0,
  },
  {
    category: 'No internet',
    retained: 1413,
    churned: 113,
    churnRate: 7.4,
  },
];

export const DEMO_TENURE_COHORTS = [
  { bracket: '0–6 mo', customers: 1481, churnRate: 52.9, retainedRate: 47.1 },
  { bracket: '7–12 mo', customers: 705, churnRate: 35.9, retainedRate: 64.1 },
  { bracket: '13–24 mo', customers: 1024, churnRate: 28.7, retainedRate: 71.3 },
  { bracket: '25–48 mo', customers: 1594, churnRate: 20.4, retainedRate: 79.6 },
  { bracket: '49–72 mo', customers: 2239, churnRate: 9.5, retainedRate: 90.5 },
];

export const DEMO_CUSTOMER_RECORDS: DemonstrationCustomerRecord[] = [
  {
    id: 'CUST-4821',
    segment: 'Consumer Fiber',
    tenure: 3,
    monthlyCharges: 98.5,
    totalCharges: 295.5,
    contractType: 'Month-to-month',
    internetService: 'Fiber optic',
    paymentMethod: 'Electronic check',
    technicalSupport: 'No',
    onlineSecurity: 'No',
    demoRiskTier: 'High',
    demoChurnRateBand: 'High Risk Cohort (Demo)',
    primarySignal: 'Short tenure + Month-to-month + No security add-ons',
  },
  {
    id: 'CUST-1904',
    segment: 'Home Office',
    tenure: 8,
    monthlyCharges: 84.2,
    totalCharges: 673.6,
    contractType: 'Month-to-month',
    internetService: 'Fiber optic',
    paymentMethod: 'Electronic check',
    technicalSupport: 'No',
    onlineSecurity: 'Yes',
    demoRiskTier: 'High',
    demoChurnRateBand: 'High Risk Cohort (Demo)',
    primarySignal: 'High monthly spend without annual lock-in',
  },
  {
    id: 'CUST-7312',
    segment: 'Residential DSL',
    tenure: 19,
    monthlyCharges: 62.4,
    totalCharges: 1185.6,
    contractType: 'One year',
    internetService: 'DSL',
    paymentMethod: 'Mailed check',
    technicalSupport: 'No',
    onlineSecurity: 'Yes',
    demoRiskTier: 'Medium',
    demoChurnRateBand: 'Moderate Cohort (Demo)',
    primarySignal: 'Manual billing payment + missing tech support',
  },
  {
    id: 'CUST-5560',
    segment: 'Consumer Fiber',
    tenure: 28,
    monthlyCharges: 91.0,
    totalCharges: 2548.0,
    contractType: 'One year',
    internetService: 'Fiber optic',
    paymentMethod: 'Bank transfer (automatic)',
    technicalSupport: 'Yes',
    onlineSecurity: 'No',
    demoRiskTier: 'Medium',
    demoChurnRateBand: 'Moderate Cohort (Demo)',
    primarySignal: 'Elevated fiber tier charge without security bundle',
  },
  {
    id: 'CUST-8840',
    segment: 'Family Bundle',
    tenure: 54,
    monthlyCharges: 74.8,
    totalCharges: 4039.2,
    contractType: 'Two year',
    internetService: 'DSL',
    paymentMethod: 'Credit card (automatic)',
    technicalSupport: 'Yes',
    onlineSecurity: 'Yes',
    demoRiskTier: 'Low',
    demoChurnRateBand: 'Stable Cohort (Demo)',
    primarySignal: 'Two-year contract + full protection & autopay',
  },
  {
    id: 'CUST-3195',
    segment: 'Essential Voice',
    tenure: 62,
    monthlyCharges: 24.5,
    totalCharges: 1519.0,
    contractType: 'Two year',
    internetService: 'No',
    paymentMethod: 'Bank transfer (automatic)',
    technicalSupport: 'No internet service',
    onlineSecurity: 'No internet service',
    demoRiskTier: 'Low',
    demoChurnRateBand: 'Stable Cohort (Demo)',
    primarySignal: 'Long tenure + low monthly fee + autopay',
  },
];

export const DEMO_RECENT_ACTIVITY: RecentActivityItem[] = [
  {
    id: 'act-1',
    title: 'Sample Cohort Snapshot Loaded',
    description: '7,043 demonstration customer records indexed across 3 contract tiers.',
    category: 'Demonstration Dataset',
    timestamp: 'Session start',
  },
  {
    id: 'act-2',
    title: 'Month-to-Month Segment Flagged for Review',
    description: 'Sample cohort shows 42.7% historical attrition in flexible monthly plans.',
    category: 'Risk Overview',
    timestamp: 'Sample Insight',
  },
  {
    id: 'act-3',
    title: 'Early-Tenure Onboarding Window Identified',
    description: 'Customers within 0–6 months show highest sensitivity to billing & support gaps.',
    category: 'Cohort Pattern',
    timestamp: 'Sample Insight',
  },
  {
    id: 'act-4',
    title: 'Flask ML Prediction Endpoint Connected',
    description: `Live Logistic Regression scoring active via POST ${FLASK_PREDICT_ENDPOINT}.`,
    category: 'Live ML API',
    timestamp: 'Endpoint Active',
  },
];

export const SAMPLE_FORM_PROFILES: {
  id: string;
  label: string;
  subtitle: string;
  data: CustomerProfileInput;
}[] = [
  {
    id: 'high-risk-sample',
    label: 'Early Fiber Month-to-Month',
    subtitle: '3 mo · $98.50/mo · Electronic check',
    data: {
      tenure: '3',
      monthlyCharges: '98.50',
      totalCharges: '295.50',
      contractType: 'Month-to-month',
      internetService: 'Fiber optic',
      paymentMethod: 'Electronic check',
      technicalSupport: 'No',
      onlineSecurity: 'No',
    },
  },
  {
    id: 'mid-risk-sample',
    label: 'Mid-Tenure One-Year DSL',
    subtitle: '19 mo · $62.40/mo · Mailed check',
    data: {
      tenure: '19',
      monthlyCharges: '62.40',
      totalCharges: '1185.60',
      contractType: 'One year',
      internetService: 'DSL',
      paymentMethod: 'Mailed check',
      technicalSupport: 'No',
      onlineSecurity: 'Yes',
    },
  },
  {
    id: 'low-risk-sample',
    label: 'Loyal Two-Year Subscriber',
    subtitle: '54 mo · $74.80/mo · Auto Credit Card',
    data: {
      tenure: '54',
      monthlyCharges: '74.80',
      totalCharges: '4039.20',
      contractType: 'Two year',
      internetService: 'DSL',
      paymentMethod: 'Credit card (automatic)',
      technicalSupport: 'Yes',
      onlineSecurity: 'Yes',
    },
  },
];

export const DEMO_EXPLAINABLE_FACTORS: FeatureContributionItem[] = [
  {
    feature: 'Contract Type',
    attributeValue: 'Month-to-month',
    direction: 'negative',
    illustrativeLevel: 'High',
    sourceType: 'illustrative-reference',
    plainExplanation:
      'Month-to-month agreements carry zero exit barrier, making customers significantly more likely to switch providers after a billing spike or service hiccup.',
  },
  {
    feature: 'Customer Tenure',
    attributeValue: '0–6 Months',
    direction: 'negative',
    illustrativeLevel: 'High',
    sourceType: 'illustrative-reference',
    plainExplanation:
      'New subscribers have not yet built habitual trust or product stickiness; onboarding friction during the first 6 months strongly drives early churn.',
  },
  {
    feature: 'Internet Service',
    attributeValue: 'Fiber optic',
    direction: 'negative',
    illustrativeLevel: 'Moderate',
    sourceType: 'illustrative-reference',
    plainExplanation:
      'Fiber optic plans typically carry higher monthly charges and heightened performance expectations, increasing price sensitivity when competitors offer promos.',
  },
  {
    feature: 'Payment Method',
    attributeValue: 'Electronic check',
    direction: 'negative',
    illustrativeLevel: 'Moderate',
    sourceType: 'illustrative-reference',
    plainExplanation:
      'Manual electronic check payments require monthly action and create recurring renewal touchpoints where customers reconsider their bill.',
  },
  {
    feature: 'Online Security',
    attributeValue: 'Yes (Active)',
    direction: 'positive',
    illustrativeLevel: 'Moderate',
    sourceType: 'illustrative-reference',
    plainExplanation:
      'Active security protection embeds the service into daily digital safety workflows, increasing perceived value and reducing attrition.',
  },
  {
    feature: 'Technical Support',
    attributeValue: 'Yes (Included)',
    direction: 'positive',
    illustrativeLevel: 'Moderate',
    sourceType: 'illustrative-reference',
    plainExplanation:
      'Dedicated technical support resolves connectivity issues before frustration builds into cancellation intent.',
  },
  {
    feature: 'Two-Year Contract',
    attributeValue: 'Two year',
    direction: 'positive',
    illustrativeLevel: 'High',
    sourceType: 'illustrative-reference',
    plainExplanation:
      'Multi-year commitments stabilize monthly revenue, anchor customer expectations, and historically exhibit lower churn rates in telecom cohorts.',
  },
];

export const DEMO_GLOBAL_IMPORTANCE: {
  feature: string;
  illustrativeTier: 'High Influence (Reference)' | 'Moderate Influence (Reference)' | 'Supporting Factor (Reference)';
  barPercent: number;
  category: string;
  summary: string;
}[] = [
  {
    feature: 'Contract Type',
    illustrativeTier: 'High Influence (Reference)',
    barPercent: 86,
    category: 'Commitment',
    summary: 'Contract length governs exit friction across subscription cohorts.',
  },
  {
    feature: 'Customer Tenure',
    illustrativeTier: 'High Influence (Reference)',
    barPercent: 80,
    category: 'Lifecycle',
    summary: 'Early-lifecycle accounts exhibit higher turnover than established accounts.',
  },
  {
    feature: 'Monthly Charges',
    illustrativeTier: 'Moderate Influence (Reference)',
    barPercent: 64,
    category: 'Pricing',
    summary: 'Higher recurring monthly invoices amplify competitor price sensitivity.',
  },
  {
    feature: 'Total Charges',
    illustrativeTier: 'Moderate Influence (Reference)',
    barPercent: 58,
    category: 'Lifetime Value',
    summary: 'Reflects cumulative spend accumulated over the customer relationship.',
  },
  {
    feature: 'Internet Service',
    illustrativeTier: 'Moderate Influence (Reference)',
    barPercent: 54,
    category: 'Product Tier',
    summary: 'Differentiates fiber, DSL, and voice-only plan retention patterns.',
  },
  {
    feature: 'Online Security',
    illustrativeTier: 'Supporting Factor (Reference)',
    barPercent: 42,
    category: 'Add-on Stickiness',
    summary: 'Protection add-ons increase ecosystem integration and switching friction.',
  },
  {
    feature: 'Technical Support',
    illustrativeTier: 'Supporting Factor (Reference)',
    barPercent: 40,
    category: 'Service Quality',
    summary: 'Support coverage mitigates unresolved troubleshooting frustration.',
  },
  {
    feature: 'Payment Method',
    illustrativeTier: 'Supporting Factor (Reference)',
    barPercent: 34,
    category: 'Billing Friction',
    summary: 'Contrasts automatic payment continuity with manual check renewals.',
  },
];

export const RETENTION_PLAYBOOKS: RetentionStrategy[] = [
  {
    id: 'strat-contract',
    title: 'Annual Commitment Migration Offer',
    targetRiskFactor: 'Month-to-month Contract Exposure',
    riskTag: 'contract',
    recommendedOffer: '15% Monthly Discount for 12 Months + Waived Migration Fee',
    planSuggestion: 'Transition from Month-to-month to One-Year Standard Agreement',
    rationale:
      'Month-to-month plans exhibit the highest historical volatility. Providing a structured annual discount lowers the immediate monthly bill while securing a 12-month retention window.',
    actionSteps: [
      'Present a personalized side-by-side annual savings breakdown ($140–$180/yr saved).',
      'Include complimentary priority router health check upon 1-year renewal.',
      'Trigger proactive outreach 14 days prior to the next billing cycle.',
    ],
  },
  {
    id: 'strat-pricing',
    title: 'Fiber Value & Price-Lock Bundle',
    targetRiskFactor: 'High Monthly Charges ($75+ / Fiber Optic)',
    riskTag: 'pricing',
    recommendedOffer: '$12/mo Loyalty Credit for 6 Months + Speed Price-Lock',
    planSuggestion: 'Fiber Value Bundle (Price-Locked Tier)',
    rationale:
      'High-ARPU fiber customers often churn when promotional competitor pricing undercuts their current invoice. A temporary loyalty credit preserves ARPU better than losing the account.',
    actionSteps: [
      'Audit bandwidth utilization to confirm the customer is on an optimal speed tier.',
      'Apply a 6-month retention credit tied to a 12-month price-lock guarantee.',
      'Deliver a quarterly value summary highlighting uptime and data delivered.',
    ],
  },
  {
    id: 'strat-support',
    title: 'Protection & Care Attach Bundle',
    targetRiskFactor: 'Missing Technical Support & Online Security',
    riskTag: 'support',
    recommendedOffer: '3 Months Free Online Security + Priority Tech Support Trial',
    planSuggestion: 'Connected Care Add-On Pack ($5/mo after trial)',
    rationale:
      'Accounts lacking security and support add-ons have lower switching costs and higher unresolved service friction. Bundling protection increases product stickiness.',
    actionSteps: [
      'Provision complimentary 90-day Online Security suite activation.',
      'Schedule a 10-minute proactive Wi-Fi optimization check-in.',
      'Convert trial seamlessly at discounted bundle pricing in month 4.',
    ],
  },
  {
    id: 'strat-tenure',
    title: 'First-90-Day Onboarding Concierge',
    targetRiskFactor: 'Early Customer Tenure (0–6 Months)',
    riskTag: 'tenure',
    recommendedOffer: 'First-Quarter Satisfaction Credit ($25 one-time) + Setup Audit',
    planSuggestion: 'Guided Onboarding Milestone Program',
    rationale:
      'Over half of sample churn in early cohorts occurs before month 6. Structured check-ins at day 14, 45, and 90 catch billing confusion and hardware bottlenecks early.',
    actionSteps: [
      'Automate day-14 invoice walkthrough explaining initial prorated charges.',
      'Verify line stability metrics and offer mesh extender guidance if needed.',
      'Send 90-day milestone appreciation perk before the 4th billing cycle.',
    ],
  },
  {
    id: 'strat-payment',
    title: 'Autopay Enrollment Incentive',
    targetRiskFactor: 'Manual Electronic Check / Mailed Check Billing',
    riskTag: 'payment',
    recommendedOffer: '$5/mo Paperless Autopay Rebate',
    planSuggestion: 'Automatic Bank Transfer or Credit Card Billing',
    rationale:
      'Manual check payers experience monthly decision friction and higher accidental late-payment disconnects. A small autopay rebate eliminates recurring payment friction.',
    actionSteps: [
      'Offer instant 1-click switch to Bank Transfer or Card Autopay.',
      'Apply $5/month recurring autopay rebate starting the next cycle.',
      'Enable SMS billing preview notifications 5 days before auto-debit.',
    ],
  },
];
