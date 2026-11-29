import {
  FlaskPredictionPayload,
  FlaskPredictionResult,
  ModelFeatureExplanation,
  RiskLevel,
  ValidatedCustomerProfile,
} from '../types/churn';

const rawEnvBaseUrl = (
  import.meta.env.VITE_FLASK_API_BASE_URL as string | undefined
)
  ?.trim()
  .replace(/\/+$/, '');

export const FLASK_API_BASE_URL =
  rawEnvBaseUrl || 'https://churnguard-ai-backend-fr4a.onrender.com';
export const FLASK_PREDICT_ENDPOINT = `${FLASK_API_BASE_URL}/predict`;

export function buildFlaskPayload(
  profile: Pick<
    ValidatedCustomerProfile,
    | 'tenure'
    | 'monthlyCharges'
    | 'totalCharges'
    | 'contractType'
    | 'internetService'
    | 'paymentMethod'
    | 'technicalSupport'
    | 'onlineSecurity'
  >
): FlaskPredictionPayload {
  return {
    tenure: profile.tenure,
    MonthlyCharges: profile.monthlyCharges,
    TotalCharges: profile.totalCharges,
    Contract: profile.contractType,
    InternetService: profile.internetService,
    PaymentMethod: profile.paymentMethod,
    TechSupport: profile.technicalSupport,
    OnlineSecurity: profile.onlineSecurity,
  };
}

function normalizeProbabilityPercent(raw: unknown): number {
  let num = typeof raw === 'number' ? raw : parseFloat(String(raw ?? ''));
  if (!Number.isFinite(num)) {
    throw new Error('Backend response did not include a valid churn_probability.');
  }
  if (num > 0 && num <= 1) {
    num = num * 100;
  }
  return Math.min(Math.max(Number(num.toFixed(2)), 0), 100);
}

function normalizeRiskLevel(raw: unknown, probPercent: number): RiskLevel {
  const str = String(raw ?? '').trim().toLowerCase();
  if (str.includes('high')) return 'High';
  if (str.includes('medium') || str.includes('moderate')) return 'Medium';
  if (str.includes('low')) return 'Low';
  if (probPercent >= 60) return 'High';
  if (probPercent >= 30) return 'Medium';
  return 'Low';
}

function normalizePrediction(raw: unknown): {
  label: string;
  isChurn: boolean;
} {
  if (typeof raw === 'boolean') {
    return {
      label: raw ? 'Churn Predicted' : 'No Churn (Retained)',
      isChurn: raw,
    };
  }
  if (typeof raw === 'number') {
    const isChurn = raw === 1;
    return {
      label: isChurn ? 'Churn Predicted' : 'No Churn (Retained)',
      isChurn,
    };
  }
  const str = String(raw ?? '').trim();
  const lower = str.toLowerCase();
  if (
    lower === '1' ||
    lower === 'yes' ||
    lower === 'true' ||
    (lower.includes('churn') && !lower.includes('no churn') && !lower.includes('not'))
  ) {
    return { label: str || 'Churn Predicted', isChurn: true };
  }
  return { label: str || 'No Churn (Retained)', isChurn: false };
}

function normalizeRecommendations(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === 'string') return item.trim();
      if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>;
        return String(
          obj.recommendation ?? obj.title ?? obj.text ?? obj.strategy ?? JSON.stringify(obj)
        ).trim();
      }
      return String(item ?? '').trim();
    })
    .filter(Boolean);
}

function parseModelExplanations(
  data: Record<string, unknown>
): ModelFeatureExplanation[] | null {
  const raw =
    data.shap_values ?? data.feature_contributions ?? data.explanations;
  if (!raw) return null;

  if (Array.isArray(raw)) {
    const parsed = raw
      .map((item): ModelFeatureExplanation | null => {
        if (!item || typeof item !== 'object') return null;
        const obj = item as Record<string, unknown>;
        const feature = String(obj.feature ?? obj.name ?? '').trim();
        const contribution = Number(
          obj.contribution ?? obj.shap_value ?? obj.value ?? obj.weight
        );
        if (!feature || !Number.isFinite(contribution)) return null;
        return {
          feature,
          value: obj.attribute_value ? String(obj.attribute_value) : undefined,
          contribution,
        };
      })
      .filter((x): x is ModelFeatureExplanation => x !== null);
    return parsed.length > 0 ? parsed : null;
  }

  if (typeof raw === 'object') {
    const entries = Object.entries(raw as Record<string, unknown>)
      .map(([feature, val]): ModelFeatureExplanation | null => {
        const contribution = Number(val);
        if (!Number.isFinite(contribution)) return null;
        return { feature, contribution };
      })
      .filter((x): x is ModelFeatureExplanation => x !== null);
    return entries.length > 0 ? entries : null;
  }

  return null;
}

export async function predictCustomerChurn(
  payload: FlaskPredictionPayload,
  signal?: AbortSignal
): Promise<FlaskPredictionResult> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 10000);

  if (signal) {
    signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  try {
    const response = await fetch(FLASK_PREDICT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'bypass-tunnel-reminder': 'true',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = `HTTP ${response.status} ${response.statusText}`;
      try {
        const errBody = (await response.json()) as Record<string, unknown>;
        if (errBody?.error || errBody?.message) {
          detail = String(errBody.error ?? errBody.message);
        }
      } catch {
        // Ignore JSON parse errors on error bodies
      }
      throw new Error(`Prediction service returned an error: ${detail}`);
    }

    let data: Record<string, unknown>;
    try {
      data = (await response.json()) as Record<string, unknown>;
    } catch {
      throw new Error(
        `Received a non-JSON response from ${FLASK_PREDICT_ENDPOINT}. Ensure the Flask server is active.`
      );
    }

    const churnProbabilityPercent = normalizeProbabilityPercent(
      data.churn_probability
    );
    const riskLevel = normalizeRiskLevel(
      data.risk_level,
      churnProbabilityPercent
    );
    const { label, isChurn } = normalizePrediction(data.prediction);
    const recommendations = normalizeRecommendations(data.recommendations);
    const model = String(data.model ?? 'Logistic Regression').trim();

    const modelExplanations = parseModelExplanations(data);

    return {
      rawPrediction: (data.prediction as string | number | boolean) ?? label,
      predictionLabel: label,
      isChurnPredicted: isChurn,
      churnProbabilityPercent,
      riskLevel,
      recommendations,
      model,
      predictedAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
      modelExplanations,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      if (signal?.aborted) {
        throw err;
      }
      throw new Error(
        `Request to the Flask prediction server timed out. Please verify ${FLASK_API_BASE_URL} is online and responsive.`
      );
    }
    if (err instanceof TypeError) {
      throw new Error(
        `Unable to connect to the Flask prediction backend at ${FLASK_PREDICT_ENDPOINT}. Ensure the Flask server is running and CORS is enabled.`
      );
    }
    throw err instanceof Error
      ? err
      : new Error('An unexpected error occurred while requesting prediction.');
  } finally {
    window.clearTimeout(timeoutId);
  }
}
