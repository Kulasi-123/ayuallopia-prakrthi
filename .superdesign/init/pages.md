# Page Dependency Trees — AyuAllopia Prakrthi

## `/` (Main Clinical Workspace)
Entry: `frontend/src/app/page.tsx`
Layout: `frontend/src/app/layout.tsx`
Styles: `frontend/src/app/globals.css`
Dependencies:
- `frontend/src/components/Header.tsx`
- `frontend/src/components/HeroLanding.tsx`
  - `frontend/src/components/TridoshaMandala.tsx`
- `frontend/src/components/AssessmentWizard.tsx`
  - `frontend/src/data/questions.ts`
  - `frontend/src/data/presets.ts`
  - `frontend/src/components/TridoshaMandala.tsx`
  - `frontend/src/lib/api.ts`
- `frontend/src/components/ResultsDashboard.tsx`
  - `frontend/src/components/TridoshaMandala.tsx`
  - `frontend/src/lib/api.ts`
- `frontend/src/components/ModelLab.tsx`
  - `frontend/src/lib/api.ts`
- `frontend/src/components/RagAssistant.tsx`
  - `frontend/src/lib/api.ts`
- `frontend/src/components/LongitudinalHistory.tsx`
  - `frontend/src/lib/api.ts`
- `frontend/src/components/DisclaimerBar.tsx`
- `frontend/src/data/presets.ts`
- `frontend/src/data/questions.ts`
- `frontend/src/lib/api.ts`
