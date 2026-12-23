# -*- coding: utf-8 -*-
"""
AyuAllopia — Standalone AI Prakrthi & Vikrthi Analysis Clinical Decision-Support Backend
FastAPI REST API integrating:
  - Layer 1: 29-Feature Clinical Ingestion (Core 20 Prakriti + 9 Lifestyle)
  - Layer 2: 5 Separately Trained ML Models (Default: Upgraded Dual-Dosha Bagged MLP)
  - Layer 3: Probability Calibration (Brier/ECE) & Exact Marginal SHAP XAI Engine
  - Layer 4: SLAMC-Aligned Integrative RAG Care Plan & WHO ICD-11 Cross-Mapping
  - Layer 5: Zero-PII SQLite Longitudinal Vikriti Tracking & Practitioner Sign-Off
"""

import json
import logging
import os
import time
from typing import Any, Optional

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

import database
import dual_dosha_mlp  # noqa: F401 - required for joblib unpickling of DualDoshaBaggedMLP
from rag_engine import CLINICAL_CORPUS, IntegrativeRAGEngine
from xai_engine import build_feature_priors, compute_local_xai

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ayuallopia-prakrthi")

# ─── Paths & Constants ────────────────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(BASE_DIR, "data", "Updated_Prakriti_With_Features (ML).csv")
MODELS_DIR = os.path.join(BASE_DIR, "trained_models")
BENCHMARK_JSON_PATH = os.path.join(MODELS_DIR, "model_comparison_results.json")

FEATURE_COLS = [
    "Body Size", "Body Weight", "Height", "Bone Structure", "Complexion",
    "General feel of skin", "Texture of Skin", "Hair Color", "Appearance of Hair",
    "Shape of face", "Eyes", "Eyelashes", "Blinking of Eyes", "Cheeks", "Nose",
    "Teeth and gums", "Lips", "Nails", "Appetite", "Liking tastes",
    "Metabolism Type", "Climate Preference", "Stress Levels", "Sleep Patterns",
    "Dietary Habits", "Physical Activity Level", "Water Intake",
    "Digestion Quality", "Skin Sensitivity",
]

MODEL_REGISTRY = {
    "upgraded_dual_dosha_mlp": {
        "file": "upgraded_dual_dosha_mlp.pkl",
        "label": "Upgraded Dual-Dosha MLP (Recommended)",
        "short_label": "Dual-Dosha MLP",
        "family": "Domain-Informed 5-Seed Bagged Neural Net + Prior-Adj",
        "badge": "Production #1",
        "use_adjusted": True,
        "summary": "Core 20 traits + 12 Ayurvedic Tridosha affinity features + 5-seed bagging + prior-adjusted decoding (80.0% unseen Acc, 0.751 Macro-F1, 0.959 AUROC, 0.064 ECE).",
    },
    "mlp_neural_net": {
        "file": "mlp_neural_net_model.pkl",
        "label": "Regularized MLP Neural Net (Baseline)",
        "short_label": "Regularized MLP",
        "family": "Feedforward Neural Network (L2 + Early Stopping)",
        "badge": "Best Baseline",
        "use_adjusted": False,
        "summary": "Best standalone baseline across 6/7 unseen metrics (75.4% unseen Acc, 0.568 Macro-F1, 0.915 AUROC, 203 KB).",
    },
    "random_forest": {
        "file": "random_forest_model.pkl",
        "label": "Random Forest Classifier (300 Trees)",
        "short_label": "Random Forest",
        "family": "Bagging Tree Ensemble (Balanced Weights)",
        "badge": "Native TreeSHAP",
        "use_adjusted": False,
        "summary": "Strongest tree baseline with lowest baseline unseen ECE (0.0921) and exact TreeSHAP compatibility.",
    },
    "svm_rbf": {
        "file": "svm_rbf_model.pkl",
        "label": "Support Vector Machine (RBF Kernel)",
        "short_label": "SVM (RBF)",
        "family": "Non-Linear Margin-Maximizing Kernel",
        "badge": "Fastest Kernel",
        "use_adjusted": False,
        "summary": "2nd-highest unseen baseline Accuracy (71.9%) and AUROC (0.911) with sub-5ms inference latency.",
    },
    "gradient_boosting": {
        "file": "gradient_boosting_model.pkl",
        "label": "Gradient Boosting Classifier (Regularized)",
        "short_label": "Gradient Boosting",
        "family": "Sequential Boosting Trees (Max Depth 3)",
        "badge": "Boosting Baseline",
        "use_adjusted": False,
        "summary": "1.000 F1 on unseen Kapha and 0.500 on Pitta+Kapha, though prone to overconfidence on unseen profiles.",
    },
}


# ─── Startup Pre-loading (Sub-Second Latency SLA) ─────────────────────────────
app = FastAPI(
    title="AyuAllopia — AI Prakrthi & Vikrthi Clinical Decision-Support API",
    version="3.0.0",
    description="Calibrated Multi-Model ML, Marginal SHAP XAI, SLAMC/ICD-11 RAG & Zero-PII Longitudinal Vikriti API",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

database.init_db()

# Load dataset for feature priors & canonical value validation
try:
    _df = pd.read_csv(CSV_PATH, encoding="utf-8")
except UnicodeDecodeError:
    _df = pd.read_csv(CSV_PATH, encoding="latin-1")

for _c in _df.columns:
    if _df[_c].dtype == object:
        _df[_c] = _df[_c].str.strip()

FEATURE_PRIORS = build_feature_priors(_df, FEATURE_COLS)
CANONICAL_VALUES: dict[str, list[str]] = {
    col: [v for v, _ in FEATURE_PRIORS.get(col, [])] for col in FEATURE_COLS
}

# Load Target Encoder & All 5 Persisted ML Models into RAM
TARGET_ENCODER = joblib.load(os.path.join(MODELS_DIR, "target_encoder.pkl"))
DOSHA_CLASSES: list[str] = list(TARGET_ENCODER.classes_)

LOADED_MODELS: dict[str, Any] = {}
for _key, _meta in MODEL_REGISTRY.items():
    _path = os.path.join(MODELS_DIR, _meta["file"])
    if os.path.exists(_path):
        LOADED_MODELS[_key] = joblib.load(_path)
        logger.info("Loaded model '%s' from %s", _key, _meta["file"])
    else:
        logger.warning("Missing model artifact: %s", _path)

BENCHMARK_DATA: dict[str, Any] = {}
if os.path.exists(BENCHMARK_JSON_PATH):
    with open(BENCHMARK_JSON_PATH, "r", encoding="utf-8") as _f:
        BENCHMARK_DATA = json.load(_f)

RAG_ENGINE = IntegrativeRAGEngine()


# ─── Request / Response Schemas ───────────────────────────────────────────────
class AssessRequest(BaseModel):
    responses: dict[str, str]
    model_key: str = Field(default="upgraded_dual_dosha_mlp")
    patient_code: Optional[str] = Field(default=None, description="Zero-PII anonymous patient code e.g. PT-2026-01")
    visit_label: Optional[str] = Field(default="Clinical Consultation")
    save_to_history: bool = Field(default=False)
    include_consensus: bool = Field(default=True)


class RagQueryRequest(BaseModel):
    query: str
    dosha_context: Optional[str] = None


class SignoffRequest(BaseModel):
    status: str = Field(default="verified", description="pending | verified | adjusted")
    notes: str = Field(default="")
    override_dosha: str = Field(default="")


# ─── Helper Functions ─────────────────────────────────────────────────────────
def _normalize_responses(responses: dict[str, str]) -> pd.DataFrame:
    """Align raw incoming dict to the exact 29 feature columns with fuzzy fallback."""
    cleaned: dict[str, str] = {}
    for col in FEATURE_COLS:
        raw = str(responses.get(col, "")).strip()
        allowed = CANONICAL_VALUES.get(col, [])
        if raw in allowed:
            cleaned[col] = raw
        elif raw and allowed:
            rl = raw.lower()
            matched = next((v for v in allowed if rl in v.lower() or v.lower() in rl), allowed[0])
            cleaned[col] = matched
        else:
            cleaned[col] = allowed[0] if allowed else "unknown"
    return pd.DataFrame([cleaned], columns=FEATURE_COLS)


def _aggregate_tridosha_scores(full_conf: dict[str, float]) -> tuple[float, float, float]:
    def _agg(name: str) -> float:
        return sum(v for k, v in full_conf.items() if name.lower() in k.lower())

    vr, pr, kr = _agg("vata"), _agg("pitta"), _agg("kapha")
    tot = vr + pr + kr or 100.0
    v_pct = round(vr / tot * 100, 1)
    p_pct = round(pr / tot * 100, 1)
    k_pct = round(max(0.0, 100.0 - v_pct - p_pct), 1)
    return v_pct, p_pct, k_pct


def _classify_calibration_tier(confidence_pct: float) -> tuple[str, str]:
    if confidence_pct >= 80.0:
        return "High Clinical Confidence", "Strong constitutional convergence across core physiological traits."
    if confidence_pct >= 60.0:
        return "Moderate Clinical Confidence", "Clear dominant signal with meaningful secondary constitutional traits."
    return "Borderline / Overlapping Phenotype", "Close multi-dosha probability boundary — licensed practitioner inspection advised."


def _compute_vikrthi_state(display_dosha: str, v: float, p: float, k: float, responses: dict[str, Any]) -> dict[str, Any]:
    spread = round(max(v, p, k) - min(v, p, k), 1)
    # Factor lifestyle stressors into transient Vikriti alert
    stress = str(responses.get("Stress Levels", "")).lower()
    sleep = str(responses.get("Sleep Patterns", "")).lower()
    digestion = str(responses.get("Digestion Quality", "")).lower()
    lifestyle_flags = []
    if stress == "high":
        lifestyle_flags.append("high stress")
    if sleep == "short":
        lifestyle_flags.append("short sleep")
    if digestion == "weak":
        lifestyle_flags.append("weak digestion")

    if spread < 15:
        label = "Tridoshic Balance — harmonious constitutional equilibrium"
        severity = "balanced"
    elif spread < 30:
        label = f"Mild {display_dosha} dominance — minor dietary & Dinacharya tuning recommended"
        severity = "mild"
    elif spread < 50:
        label = f"Moderate {display_dosha} aggravation — structured Ahara & Vihara protocol advised"
        severity = "moderate"
    else:
        label = f"Pronounced {display_dosha} dominance — SLAMC Ayurvedic practitioner consultation advised"
        severity = "pronounced"

    if lifestyle_flags:
        label += f" (amplified by {', '.join(lifestyle_flags)})"

    return {
        "state": label,
        "severity": severity,
        "imbalance_spread": spread,
        "lifestyle_triggers": lifestyle_flags,
    }


def _run_single_model(model_key: str, row_df: pd.DataFrame) -> dict[str, Any]:
    model = LOADED_MODELS[model_key]
    meta = MODEL_REGISTRY[model_key]
    t0 = time.perf_counter()

    raw_proba = model.predict_proba(row_df)[0]
    if meta["use_adjusted"] and hasattr(model, "predict_proba_adjusted"):
        active_proba = model.predict_proba_adjusted(row_df)[0]
    else:
        active_proba = raw_proba

    latency_ms = round((time.perf_counter() - t0) * 1000, 2)
    pred_idx = int(np.argmax(active_proba))
    pred_dosha = DOSHA_CLASSES[pred_idx]
    confidence = round(float(active_proba[pred_idx]) * 100, 1)
    full_conf = {DOSHA_CLASSES[i]: round(float(active_proba[i]) * 100, 1) for i in range(len(DOSHA_CLASSES))}
    raw_conf = {DOSHA_CLASSES[i]: round(float(raw_proba[i]) * 100, 1) for i in range(len(DOSHA_CLASSES))}

    return {
        "model_key": model_key,
        "label": meta["label"],
        "short_label": meta["short_label"],
        "badge": meta["badge"],
        "pred_idx": pred_idx,
        "dominant_dosha": pred_dosha,
        "display_dosha": pred_dosha.replace("+", "-"),
        "confidence": confidence,
        "full_confidence": full_conf,
        "raw_confidence": raw_conf,
        "latency_ms": latency_ms,
    }


# ─── API Routes ───────────────────────────────────────────────────────────────
@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "AyuAllopia Prakrthi Clinical Decision-Support API",
        "version": "3.0.0",
        "loaded_models": list(LOADED_MODELS.keys()),
        "default_model": "upgraded_dual_dosha_mlp",
        "dosha_classes": DOSHA_CLASSES,
        "dataset_rows": int(len(_df)),
        "feature_count": len(FEATURE_COLS),
        "zero_pii_compliant": True,
        "storage": database.get_storage_info(),
    }


@app.get("/api/models")
def get_models():
    items = []
    bench_models = BENCHMARK_DATA.get("models", {})
    for key, meta in MODEL_REGISTRY.items():
        if key not in LOADED_MODELS:
            continue
        b = bench_models.get(key, {})
        items.append(
            {
                "key": key,
                "label": meta["label"],
                "short_label": meta["short_label"],
                "family": meta["family"],
                "badge": meta["badge"],
                "summary": meta["summary"],
                "unseen_metrics": b.get("unseen_patient_group_5fold"),
                "standard_metrics": b.get("standard_stratified_5fold"),
                "model_size_kb": b.get("model_size_kb"),
                "inference_latency_ms": b.get("inference_latency_ms"),
            }
        )
    return {"models": items, "default": "upgraded_dual_dosha_mlp"}


@app.get("/api/models/benchmark")
def get_benchmark():
    if not BENCHMARK_DATA:
        raise HTTPException(status_code=404, detail="Benchmark results JSON not found.")
    return BENCHMARK_DATA


@app.post("/api/prakrthi/assess")
def assess_prakrthi(req: AssessRequest):
    model_key = req.model_key if req.model_key in LOADED_MODELS else "upgraded_dual_dosha_mlp"
    t_total = time.perf_counter()

    row_df = _normalize_responses(req.responses)
    primary = _run_single_model(model_key, row_df)

    vata_score, pitta_score, kapha_score = _aggregate_tridosha_scores(primary["full_confidence"])
    cal_tier, cal_note = _classify_calibration_tier(primary["confidence"])
    vikrthi_info = _compute_vikrthi_state(
        primary["display_dosha"], vata_score, pitta_score, kapha_score, req.responses
    )

    # Local Marginal SHAP XAI Engine
    xai = compute_local_xai(
        model=LOADED_MODELS[model_key],
        row_df=row_df,
        pred_idx=primary["pred_idx"],
        class_names=DOSHA_CLASSES,
        feature_cols=FEATURE_COLS,
        feature_priors=FEATURE_PRIORS,
        use_adjusted_proba=MODEL_REGISTRY[model_key]["use_adjusted"],
        top_k=10,
    )

    # Multi-Model Live Consensus (all 5 models side-by-side)
    consensus = []
    agree_count = 0
    if req.include_consensus:
        for k in MODEL_REGISTRY:
            if k not in LOADED_MODELS:
                continue
            out = primary if k == model_key else _run_single_model(k, row_df)
            agrees = out["dominant_dosha"] == primary["dominant_dosha"]
            if agrees:
                agree_count += 1
            consensus.append(
                {
                    "model_key": k,
                    "short_label": out["short_label"],
                    "badge": out["badge"],
                    "predicted_dosha": out["display_dosha"],
                    "confidence": out["confidence"],
                    "latency_ms": out["latency_ms"],
                    "agrees_with_primary": agrees,
                }
            )

    # Integrative RAG Care Plan + 9-Lifestyle Modifiers + ICD-11 Mappings
    care = RAG_ENGINE.build_personalized_care_plan(primary["dominant_dosha"], req.responses)

    # Attach model calibration stats from Dual-Protocol Benchmark
    bench_model = BENCHMARK_DATA.get("models", {}).get(model_key, {})
    std_cv = bench_model.get("standard_stratified_5fold", {})
    unseen_cv = bench_model.get("unseen_patient_group_5fold", {})

    total_ms = round((time.perf_counter() - t_total) * 1000, 1)

    result: dict[str, Any] = {
        "model_key": model_key,
        "algorithm": MODEL_REGISTRY[model_key]["label"],
        "algorithm_family": MODEL_REGISTRY[model_key]["family"],
        "model_trained_on": "1,200 clinical records (100 unique 20-trait base profiles × 12) · 29 features",
        "dominant_dosha": primary["dominant_dosha"],
        "display_dosha": primary["display_dosha"],
        "is_dual_dosha": "+" in primary["dominant_dosha"],
        "confidence": primary["confidence"],
        "full_confidence": primary["full_confidence"],
        "raw_confidence": primary["raw_confidence"],
        "calibration_tier": cal_tier,
        "calibration_note": cal_note,
        "calibration_metrics": {
            "unseen_accuracy_pct": round(unseen_cv.get("accuracy", 0.8) * 100, 1),
            "unseen_macro_f1": unseen_cv.get("macro_f1", 0.7511),
            "unseen_auroc": unseen_cv.get("macro_auroc", 0.9593),
            "unseen_ece": unseen_cv.get("ece", 0.0641),
            "standard_brier": std_cv.get("brier_score", 0.0498),
            "standard_accuracy_pct": round(std_cv.get("accuracy", 0.995) * 100, 1),
        },
        "vata_score": vata_score,
        "pitta_score": pitta_score,
        "kapha_score": kapha_score,
        "vikrthi_state": vikrthi_info["state"],
        "vikrthi_severity": vikrthi_info["severity"],
        "imbalance_spread": vikrthi_info["imbalance_spread"],
        "lifestyle_triggers": vikrthi_info["lifestyle_triggers"],
        "elements": care["elements"],
        "qualities": care["qualities"],
        "dosha_description": care["description"],
        "recommendations": care["recommendations"],
        "lifestyle_modifiers": care["lifestyle_modifiers"],
        "icd11_mappings": care["icd11_mappings"],
        "xai": xai,
        "model_consensus": {
            "models": consensus,
            "agreement_count": agree_count,
            "total_models": len(consensus),
        },
        "inference_latency_ms": primary["latency_ms"],
        "total_pipeline_ms": total_ms,
        "saved": False,
        "assessment_id": None,
        "patient_code": req.patient_code,
    }

    if req.save_to_history:
        saved_meta = database.save_assessment(
            patient_code=req.patient_code or "PT-ANON",
            visit_label=req.visit_label or "Clinical Consultation",
            model_key=model_key,
            responses=req.responses,
            result=result,
        )
        result["saved"] = True
        result["assessment_id"] = saved_meta["id"]
        result["patient_code"] = saved_meta["patient_code"]
        result["created_at"] = saved_meta["created_at"]
        result["practitioner_status"] = saved_meta["practitioner_status"]

    return result


@app.post("/api/rag/query")
def rag_query(req: RagQueryRequest):
    if not req.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")
    return RAG_ENGINE.answer_query(req.query, dosha_context=req.dosha_context)


@app.get("/api/knowledge/icd11")
def get_icd11_knowledge():
    return {
        "count": len(CLINICAL_CORPUS),
        "sources": ["Charaka Samhita", "Sushruta Samhita", "Ashtanga Hridaya", "WHO ICD-11", "SLAMC Guidelines"],
        "mappings": CLINICAL_CORPUS,
    }


@app.get("/api/history")
def get_history(patient_code: Optional[str] = None, limit: int = 50):
    return {
        "assessments": database.list_assessments(patient_code=patient_code, limit=limit),
        "patient_codes": database.get_patient_codes(),
    }


@app.get("/api/history/trend/{patient_code}")
def get_trend(patient_code: str):
    return database.get_patient_trend(patient_code)


@app.get("/api/history/{assessment_id}")
def get_history_item(assessment_id: str):
    rec = database.get_assessment(assessment_id)
    if not rec:
        raise HTTPException(status_code=404, detail="Assessment record not found.")
    return rec


@app.patch("/api/history/{assessment_id}/signoff")
def signoff_assessment(assessment_id: str, req: SignoffRequest):
    updated = database.update_signoff(
        assessment_id=assessment_id,
        status=req.status,
        notes=req.notes,
        override_dosha=req.override_dosha,
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Assessment record not found.")
    return updated


@app.delete("/api/history/{assessment_id}")
def remove_assessment(assessment_id: str):
    ok = database.delete_assessment(assessment_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Assessment record not found.")
    return {"deleted": True, "id": assessment_id}
