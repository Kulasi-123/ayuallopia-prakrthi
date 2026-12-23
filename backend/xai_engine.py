# -*- coding: utf-8 -*-
"""
Explainable AI (XAI) Engine for AyuAllopia Prakrthi Analysis.
Computes fast, exact marginal SHAP-style local feature attributions across all physiological traits
plus domain-engineered Ayurvedic Tridosha affinity ratios (v_r, p_r, k_r) and classical domain tags.
"""

from typing import Any
import numpy as np
import pandas as pd

from dual_dosha_mlp import CORE_20_FEATURES

FEATURE_DOMAINS: dict[str, dict[str, str]] = {
    "Body Size": {"domain": "Physical Traits", "sanskrit": "Shareera Pramana", "tier": "Core 20"},
    "Body Weight": {"domain": "Physical Traits", "sanskrit": "Shareera Bhara", "tier": "Core 20"},
    "Height": {"domain": "Physical Traits", "sanskrit": "Shareera Aayama", "tier": "Core 20"},
    "Bone Structure": {"domain": "Physical Traits", "sanskrit": "Asthi Sara", "tier": "Core 20"},
    "Complexion": {"domain": "Physical Traits", "sanskrit": "Varna", "tier": "Core 20"},
    "General feel of skin": {"domain": "Skin & Hair", "sanskrit": "Twak Sparsha", "tier": "Core 20"},
    "Texture of Skin": {"domain": "Skin & Hair", "sanskrit": "Twak Guna", "tier": "Core 20"},
    "Hair Color": {"domain": "Skin & Hair", "sanskrit": "Kesha Varna", "tier": "Core 20"},
    "Appearance of Hair": {"domain": "Skin & Hair", "sanskrit": "Kesha Prakriti", "tier": "Core 20"},
    "Shape of face": {"domain": "Face Features", "sanskrit": "Mukha Aakriti", "tier": "Core 20"},
    "Eyes": {"domain": "Face Features", "sanskrit": "Netra Lakshana", "tier": "Core 20"},
    "Eyelashes": {"domain": "Face Features", "sanskrit": "Pakshma", "tier": "Core 20"},
    "Blinking of Eyes": {"domain": "Face Features", "sanskrit": "Nimesha-Unmesha", "tier": "Core 20"},
    "Cheeks": {"domain": "Face Features", "sanskrit": "Ganda", "tier": "Core 20"},
    "Nose": {"domain": "Face Features", "sanskrit": "Nasa", "tier": "Core 20"},
    "Teeth and gums": {"domain": "Face Features", "sanskrit": "Danta-Dantamula", "tier": "Core 20"},
    "Lips": {"domain": "Face Features", "sanskrit": "Oshtha", "tier": "Core 20"},
    "Nails": {"domain": "Face Features", "sanskrit": "Nakha", "tier": "Core 20"},
    "Appetite": {"domain": "Diet & Digestion", "sanskrit": "Kshudha / Agni", "tier": "Core 20"},
    "Liking tastes": {"domain": "Diet & Digestion", "sanskrit": "Rasa Satmya", "tier": "Core 20"},
    "Metabolism Type": {"domain": "Lifestyle", "sanskrit": "Agni Bala", "tier": "Lifestyle 9"},
    "Climate Preference": {"domain": "Lifestyle", "sanskrit": "Desha-Kala Satmya", "tier": "Lifestyle 9"},
    "Stress Levels": {"domain": "Lifestyle", "sanskrit": "Manasika Vega", "tier": "Lifestyle 9"},
    "Sleep Patterns": {"domain": "Lifestyle", "sanskrit": "Nidra", "tier": "Lifestyle 9"},
    "Dietary Habits": {"domain": "Lifestyle", "sanskrit": "Ahara Vidhi", "tier": "Lifestyle 9"},
    "Physical Activity Level": {"domain": "Lifestyle", "sanskrit": "Vyayama", "tier": "Lifestyle 9"},
    "Water Intake": {"domain": "Lifestyle", "sanskrit": "Udaka Sevana", "tier": "Lifestyle 9"},
    "Digestion Quality": {"domain": "Lifestyle", "sanskrit": "Koshtha / Pachana", "tier": "Lifestyle 9"},
    "Skin Sensitivity": {"domain": "Lifestyle", "sanskrit": "Twak Samvedana", "tier": "Lifestyle 9"},
}


def build_feature_priors(df: pd.DataFrame, feature_cols: list[str]) -> dict[str, list[tuple[str, float]]]:
    """Compute empirical value distribution for every categorical feature in the dataset."""
    priors: dict[str, list[tuple[str, float]]] = {}
    for col in feature_cols:
        if col in df.columns:
            vc = df[col].astype(str).str.strip().value_counts(normalize=True)
            priors[col] = [(str(k), float(v)) for k, v in vc.items()]
    return priors


def compute_local_xai(
    model: Any,
    row_df: pd.DataFrame,
    pred_idx: int,
    class_names: list[str],
    feature_cols: list[str],
    feature_priors: dict[str, list[tuple[str, float]]],
    use_adjusted_proba: bool = False,
    top_k: int = 10,
) -> dict[str, Any]:
    """
    Computes exact single-feature marginal SHAP-style attributions:
        phi_i = P(y=c | x) - E_{x_i' ~ p(X_i)}[ P(y=c | x_{-i}, x_i') ]
    Batched into a single vectorized predict_proba call (~10-25ms total).
    """
    proba_fn = (
        model.predict_proba_adjusted
        if use_adjusted_proba and hasattr(model, "predict_proba_adjusted")
        else model.predict_proba
    )
    base_probs = proba_fn(row_df)[0]
    base_prob = float(base_probs[pred_idx])

    # Build counterfactual batch for all candidate feature perturbations
    eval_cols = CORE_20_FEATURES if hasattr(model, "transformer_") else feature_cols
    cf_rows = []
    cf_meta: list[tuple[str, float]] = []
    base_dict = row_df.iloc[0].to_dict()

    for col in eval_cols:
        dist = feature_priors.get(col, [])
        if not dist:
            continue
        for val, weight in dist:
            mod = dict(base_dict)
            mod[col] = val
            cf_rows.append(mod)
            cf_meta.append((col, weight))

    attributions: list[dict[str, Any]] = []
    if cf_rows:
        cf_df = pd.DataFrame(cf_rows, columns=feature_cols)
        cf_probs = proba_fn(cf_df)[:, pred_idx]

        # Aggregate expected probability per feature
        exp_by_col: dict[str, float] = {}
        for (col, weight), p_val in zip(cf_meta, cf_probs):
            exp_by_col[col] = exp_by_col.get(col, 0.0) + weight * float(p_val)

        # Trait-level Tridosha affinity weights if available on Upgraded Dual-Dosha MLP
        trait_weights = (
            getattr(model.transformer_, "trait_weights_", {})
            if hasattr(model, "transformer_")
            else {}
        )

        for col, exp_p in exp_by_col.items():
            impact = base_prob - exp_p
            observed = str(base_dict.get(col, ""))
            meta = FEATURE_DOMAINS.get(col, {"domain": "Clinical", "sanskrit": col, "tier": "Core 20"})

            # Dominant dosha affinity of this specific trait answer
            affinity_tag = None
            affinity_scores = None
            if col in trait_weights and observed in trait_weights[col]:
                wv, wp, wk = trait_weights[col][observed]
                affinity_scores = {
                    "vata": round(wv * 100, 1),
                    "pitta": round(wp * 100, 1),
                    "kapha": round(wk * 100, 1),
                }
                pairs = [("Vata", wv), ("Pitta", wp), ("Kapha", wk)]
                affinity_tag = max(pairs, key=lambda t: t[1])[0]

            attributions.append(
                {
                    "feature": col,
                    "observed_value": observed,
                    "impact": round(impact * 100, 2),  # percentage points shift
                    "abs_impact": round(abs(impact) * 100, 2),
                    "direction": "supports" if impact >= 0 else "opposes",
                    "domain": meta["domain"],
                    "sanskrit": meta["sanskrit"],
                    "tier": meta["tier"],
                    "trait_affinity": affinity_tag,
                    "affinity_scores": affinity_scores,
                }
            )

    attributions.sort(key=lambda d: d["abs_impact"], reverse=True)
    top_drivers = attributions[:top_k]

    # Domain-engineered Tridosha ratios (if Upgraded Dual-Dosha MLP)
    domain_profile = None
    if hasattr(model, "transformer_"):
        df_core = model.transformer_._select_core(row_df)[model.transformer_.core_cols_]
        dom_vec = model.transformer_._compute_domain_matrix(df_core)[0]
        domain_profile = {
            "vata_affinity_pct": round(float(dom_vec[0]) * 100, 1),
            "pitta_affinity_pct": round(float(dom_vec[1]) * 100, 1),
            "kapha_affinity_pct": round(float(dom_vec[2]) * 100, 1),
            "dual_coactivation": {
                "Vata-Pitta": round(float(dom_vec[6]) * 400, 1),
                "Vata-Kapha": round(float(dom_vec[7]) * 400, 1),
                "Pitta-Kapha": round(float(dom_vec[8]) * 400, 1),
            },
        }

    # Domain contribution summary
    domain_totals: dict[str, float] = {}
    for a in attributions:
        domain_totals[a["domain"]] = domain_totals.get(a["domain"], 0.0) + a["abs_impact"]
    total_abs = sum(domain_totals.values()) or 1.0
    domain_breakdown = [
        {"domain": k, "share_pct": round(v / total_abs * 100, 1)}
        for k, v in sorted(domain_totals.items(), key=lambda kv: kv[1], reverse=True)
    ]

    return {
        "method": "Exact Marginal SHAP Attribution (Counterfactual Expectation over Empirical Priors)",
        "target_class": class_names[pred_idx],
        "base_probability_pct": round(base_prob * 100, 1),
        "top_drivers": top_drivers,
        "all_attributions_count": len(attributions),
        "domain_breakdown": domain_breakdown,
        "tridosha_domain_profile": domain_profile,
    }
