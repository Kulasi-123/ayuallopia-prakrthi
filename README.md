# AyuAllopia Prakrthi — Standalone AI Ayurvedic Constitutional Clinical Decision-Support System

An individual, full-stack clinical decision-support project built from the **AyuAllopia** BSc (Hons) Computer Science research proposal (`6COSC023W`), ML Model Comparison Report, and Final Presentation.

## 4-Layer Clinical AI Architecture

1. **Layer 1 · Clinical Data Ingestion (`AssessmentWizard`)**:
   - Captures all **29 categorical traits** across 5 classical *Lakshana* domains (*Shareera*, *Twak-Kesha*, *Mukha*, *Ahara-Agni*, *Vihara*) with exact dataset schema fidelity.
   - Distinguishes the **Core 20** statistically validated Prakriti predictors ($p < 10^{-23}$) from the **9 Lifestyle** Vikriti modifiers.
   - Includes **6 authentic clinical Viva demo presets** (Pure Vata, Pitta, Kapha + Dual Vata-Pitta, Vata-Kapha, Pitta-Kapha).
2. **Layer 2 · Multi-Model Calibrated ML Engine (`backend/main.py` & `dual_dosha_mlp.py`)**:
   - Serves the production-recommended **Upgraded Dual-Dosha Bagged MLP (`DualDoshaBaggedMLP`)** — Core 20 selection + 12 in-fold Ayurvedic Tridosha affinity/co-activation features + 5-seed L2-regularized MLP bagging + prior-adjusted decoding ($\tau = 0.5$).
   - Achieves **80.0% unseen accuracy, 0.7511 Macro-F1, 0.9593 AUROC, 0.0641 ECE** on Leakage-Free Group 5-Fold CV and **99.5% Acc / 0.0498 Brier (< 0.05)** on Standard 5-Fold CV, lifting rare dual-dosha recall (`Pitta+Kapha` & `Vata+Kapha`) to **75%**.
   - Pre-loads all **5 separately trained models** in RAM for live side-by-side **5-Model Consensus** and interactive **Model & Calibration Lab** inspection.
3. **Layer 3 · Calibration & Explainable AI (`backend/xai_engine.py`)**:
   - Computes exact **Marginal SHAP-style local feature attributions** for the Top 10 physiological trait drivers per consultation, plus domain contribution shares and in-fold Tridosha affinity ratios.
   - Surfaces calibrated confidence tiers to prevent automation bias.
4. **Layer 4 · Deterministic SLAMC & WHO ICD-11 RAG (`backend/rag_engine.py`)**:
   - Synthesizes 4-tab personalized Ayurvedic care plans (**Ahara**, **Vihara**, **Aushadha**, **Yoga & Pranayama**) plus dynamic **9-Lifestyle Vikriti Modifiers**.
   - TF-IDF cosine-similarity retrieval strictly bounded to curated SLAMC guidelines, *Charaka Samhita*, *Sushruta Samhita*, and **WHO ICD-11** cross-mappings (zero hallucination).
5. **Layer 5 · Zero-PII Longitudinal Vikriti Tracker (`backend/database.py`)**:
   - SQLite registry storing anonymized patient codes (PDPA No. 9 of 2022 & UK GDPR compliant) with multi-visit Tridosha trajectory charts and **Practitioner Clinical Sign-Off** (Human-in-the-Loop).

---

## Quick Start

### 1. Run the FastAPI ML/XAI/RAG Backend (Port `8000`)
```powershell
cd backend
.\.venv\Scripts\uvicorn.exe main:app --host 127.0.0.1 --port 8000 --reload
```
Verify backend health & full pipeline tests:
```powershell
cd backend
.\.venv\Scripts\python.exe verify_backend.py
```

### 2. Run the Next.js Clinical Frontend (Port `3000`)
```powershell
cd frontend
npm run dev
```
Open `http://localhost:3000` in your browser. Next.js automatically proxies `/api/*` requests to `http://127.0.0.1:8000/api/*`.

---

## API Reference (`http://127.0.0.1:8000/docs`)
- `GET  /api/health` — Loaded models, classes, dataset metadata
- `GET  /api/models` — All 5 persisted models + dual-protocol metrics
- `GET  /api/models/benchmark` — Complete `model_comparison_results.json` audit & confusion matrices
- `POST /api/prakrthi/assess` — Run calibrated ML prediction + Marginal SHAP XAI + 5-model consensus + RAG care plan + optional Zero-PII save
- `POST /api/rag/query` — Deterministic TF-IDF cosine RAG search over SLAMC & ICD-11 corpus
- `GET  /api/knowledge/icd11` — Full curated Ayurvedic–Allopathic directory
- `GET  /api/history` & `GET /api/history/trend/{patient_code}` — Longitudinal Vikriti records & trajectories
- `PATCH /api/history/{id}/signoff` — Practitioner verification & clinical override notes
