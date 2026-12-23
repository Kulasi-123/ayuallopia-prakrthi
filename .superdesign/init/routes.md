# Routes & Views — AyuAllopia Prakrthi

Framework: **Next.js 16 App Router** (`frontend/src/app/`) with `/api/*` rewrite proxy to FastAPI backend (`http://127.0.0.1:8000/api/*`).

## Route Table
| URL Path | File | Layout | Views Rendered |
| :--- | :--- | :--- | :--- |
| `/` | `frontend/src/app/page.tsx` | `frontend/src/app/layout.tsx` + `Header` + `DisclaimerBar` | 5 interactive clinical workspace views switched via top navigation state |

## Views Inside `/` (`frontend/src/app/page.tsx`)
1. **Overview (`HeroLanding`)**: Editorial landing page with animated SVG Tridosha Mandala, research headline metrics (80.0% unseen acc, 0.959 AUROC, 75% rare dual recall), instant Viva clinical demo triggers, 4-Layer Architecture grid, 3 feature portal cards, and Responsible AI LESP callout.
2. **Prakrthi Wizard (`AssessmentWizard`)**: Interactive 5-step clinical examination across 29 traits (Core 20 + RAG Lifestyle 9), 6-preset demo bar, live sticky Tridosha preview compass, ML model selector (5 models), and Zero-PII registry save panel.
3. **Clinical Report (`ResultsDashboard`)**: Full constitutional diagnosis report with animated Tridosha Mandala, 6-class calibrated probability bars, live 5-model consensus strip, Top-10 Marginal SHAP physiological trait driver chart, 4-tab SLAMC care plan (Ahara/Vihara/Aushadha/Yoga) + 9-lifestyle modifiers, WHO ICD-11 predisposition cards, and Human-in-the-Loop practitioner clinical sign-off.
4. **Model & XAI Lab (`ModelLab`)**: Dual-Protocol ML benchmark explorer toggling Protocol B (Leakage-Free Unseen Group 5-Fold CV) vs Protocol A (Standard 5-Fold CV), 5-model comparison table, per-class F1 breakdown, interactive 6×6 confusion matrix heatmap, and Chi-square feature audit.
5. **ICD-11 RAG (`RagAssistant`)**: Deterministic TF-IDF cosine-similarity search console with patient Prakriti context selector, sample clinical queries, matched ICD-11 cards, and 14-entry Ayurvedic–Allopathic reference directory table.
6. **Vikriti Tracker (`LongitudinalHistory`)**: Zero-PII anonymous patient code selector, multi-visit SVG Tridosha trajectory chart, Vikriti spread delta card, and saved consultation registry with practitioner sign-off badges.
