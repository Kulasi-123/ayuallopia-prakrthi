export interface XaiDriver {
  feature: string;
  observed_value: string;
  impact: number;
  abs_impact: number;
  direction: "supports" | "opposes";
  domain: string;
  sanskrit: string;
  tier: string;
  trait_affinity: string | null;
  affinity_scores: { vata: number; pitta: number; kapha: number } | null;
}

export interface XaiPayload {
  method: string;
  target_class: string;
  base_probability_pct: number;
  top_drivers: XaiDriver[];
  all_attributions_count: number;
  domain_breakdown: { domain: string; share_pct: number }[];
  tridosha_domain_profile: {
    vata_affinity_pct: number;
    pitta_affinity_pct: number;
    kapha_affinity_pct: number;
    dual_coactivation: Record<string, number>;
  } | null;
}

export interface ConsensusItem {
  model_key: string;
  short_label: string;
  badge: string;
  predicted_dosha: string;
  confidence: number;
  latency_ms: number;
  agrees_with_primary: boolean;
}

export interface IcdMapping {
  id: string;
  ayurvedic: string;
  ayurvedic_stream: string;
  allopathic: string;
  icd11_code: string;
  specialty: string;
  doshas: string[];
  source: string;
  clinical_summary: string;
  integrative_guidance: string;
  similarity_score?: number;
}

export interface LifestyleModifier {
  trigger: string;
  pillar: string;
  advice: string;
}

export interface AssessmentResult {
  model_key: string;
  algorithm: string;
  algorithm_family: string;
  model_trained_on: string;
  dominant_dosha: string;
  display_dosha: string;
  is_dual_dosha: boolean;
  confidence: number;
  full_confidence: Record<string, number>;
  raw_confidence: Record<string, number>;
  calibration_tier: string;
  calibration_note: string;
  calibration_metrics: {
    unseen_accuracy_pct: number;
    unseen_macro_f1: number;
    unseen_auroc: number;
    unseen_ece: number;
    standard_brier: number;
    standard_accuracy_pct: number;
  };
  vata_score: number;
  pitta_score: number;
  kapha_score: number;
  vikrthi_state: string;
  vikrthi_severity: "balanced" | "mild" | "moderate" | "pronounced";
  imbalance_spread: number;
  lifestyle_triggers: string[];
  elements: string;
  qualities: string[];
  dosha_description: string;
  recommendations: {
    diet: string;
    lifestyle: string;
    herbs: string;
    yoga: string;
  };
  lifestyle_modifiers: LifestyleModifier[];
  icd11_mappings: IcdMapping[];
  xai: XaiPayload;
  model_consensus: {
    models: ConsensusItem[];
    agreement_count: number;
    total_models: number;
  };
  inference_latency_ms: number;
  total_pipeline_ms: number;
  saved: boolean;
  assessment_id: string | null;
  patient_code: string | null;
  created_at?: string;
  practitioner_status?: string;
}

export interface ModelMeta {
  key: string;
  label: string;
  short_label: string;
  family: string;
  badge: string;
  summary: string;
  model_size_kb?: number;
  inference_latency_ms?: number;
  unseen_metrics?: ProtocolMetrics;
  standard_metrics?: ProtocolMetrics;
}

export interface ProtocolMetrics {
  accuracy: number;
  accuracy_fold_std: number;
  macro_f1: number;
  macro_f1_fold_std: number;
  weighted_f1: number;
  macro_precision: number;
  macro_recall: number;
  macro_auroc: number;
  brier_score: number;
  ece: number;
  log_loss: number;
  per_class_f1: Record<string, number>;
  confusion_matrix: number[][];
}

export interface BenchmarkData {
  dataset: {
    total_rows: number;
    num_features: number;
    unique_base_profiles: number;
    classes: string[];
    top_5_chi2_features: { feature: string; chi2: number; p_value: number }[];
    bottom_5_chi2_features: { feature: string; chi2: number; p_value: number }[];
  };
  models: Record<
    string,
    {
      name: string;
      family: string;
      model_size_kb: number;
      train_time_sec: number;
      train_accuracy: number;
      inference_latency_ms: number;
      holdout_80_20: { accuracy: number; macro_f1: number; brier_score: number };
      standard_stratified_5fold: ProtocolMetrics;
      unseen_patient_group_5fold: ProtocolMetrics;
    }
  >;
}

export interface HistoryRecord {
  id: string;
  patient_code: string;
  visit_label: string;
  created_at: string;
  model_key: string;
  dominant_dosha: string;
  display_dosha: string;
  confidence: number;
  vata_score: number;
  pitta_score: number;
  kapha_score: number;
  vikrthi_state: string;
  calibration_tier: string;
  practitioner_status: "pending" | "verified" | "adjusted";
  practitioner_notes: string;
  practitioner_override_dosha: string;
  verified_at: string;
  responses?: Record<string, string>;
  full_result?: AssessmentResult;
}

export interface TrendPayload {
  patient_code: string;
  visit_count: number;
  visits: HistoryRecord[];
  delta: {
    vata_change: number;
    pitta_change: number;
    kapha_change: number;
    spread_change: number;
    improving: boolean;
  } | null;
}

export interface RagResponse {
  response: string;
  matches: IcdMapping[];
  retrieval_method: string;
  sources: string[];
}

function resolveApiUrl(path: string): string {
  // Browser requests use same-origin /api/* paths routed by vercel.json rewrites
  if (typeof window !== "undefined") {
    return path;
  }
  // Server-side calls use Vercel Service Binding (`BACKEND_URL`) with local dev fallback
  const baseUrl =
    process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
  return new URL(path.replace(/^\//, ""), baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`).toString();
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(resolveApiUrl(path), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () =>
    request<{
      status: string;
      loaded_models: string[];
      dosha_classes: string[];
      dataset_rows: number;
      feature_count: number;
    }>("/api/health"),

  models: () => request<{ models: ModelMeta[]; default: string }>("/api/models"),

  benchmark: () => request<BenchmarkData>("/api/models/benchmark"),

  assess: (payload: {
    responses: Record<string, string>;
    model_key: string;
    patient_code?: string;
    visit_label?: string;
    save_to_history?: boolean;
    include_consensus?: boolean;
  }) =>
    request<AssessmentResult>("/api/prakrthi/assess", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  ragQuery: (query: string, dosha_context?: string) =>
    request<RagResponse>("/api/rag/query", {
      method: "POST",
      body: JSON.stringify({ query, dosha_context }),
    }),

  icd11Corpus: () =>
    request<{ count: number; sources: string[]; mappings: IcdMapping[] }>("/api/knowledge/icd11"),

  history: (patient_code?: string) =>
    request<{
      assessments: HistoryRecord[];
      patient_codes: { patient_code: string; visit_count: number; last_visit: string }[];
    }>(`/api/history${patient_code ? `?patient_code=${encodeURIComponent(patient_code)}` : ""}`),

  historyItem: (id: string) => request<HistoryRecord>(`/api/history/${encodeURIComponent(id)}`),

  trend: (patient_code: string) =>
    request<TrendPayload>(`/api/history/trend/${encodeURIComponent(patient_code)}`),

  signoff: (
    id: string,
    payload: { status: "pending" | "verified" | "adjusted"; notes: string; override_dosha?: string }
  ) =>
    request<HistoryRecord>(`/api/history/${encodeURIComponent(id)}/signoff`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteHistory: (id: string) =>
    request<{ deleted: boolean }>(`/api/history/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
