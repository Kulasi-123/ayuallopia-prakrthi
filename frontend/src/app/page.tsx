"use client";

import { useEffect, useState } from "react";
import { Header, type AppView } from "@/components/Header";
import { HeroLanding } from "@/components/HeroLanding";
import { AssessmentWizard } from "@/components/AssessmentWizard";
import { ResultsDashboard } from "@/components/ResultsDashboard";
import { ModelLab } from "@/components/ModelLab";
import { RagAssistant } from "@/components/RagAssistant";
import { LongitudinalHistory } from "@/components/LongitudinalHistory";
import { DisclaimerBar } from "@/components/DisclaimerBar";
import { CLINICAL_PRESETS } from "@/data/presets";
import { WIZARD_STEPS } from "@/data/questions";
import { api, type AssessmentResult, type HistoryRecord, type ModelMeta } from "@/lib/api";

export default function HomePage() {
  const [activeView, setActiveView] = useState<AppView>("overview");
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [models, setModels] = useState<ModelMeta[]>([]);

  // Wizard & Report state
  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [selectedModel, setSelectedModel] = useState("upgraded_dual_dosha_mlp");
  const [patientCode, setPatientCode] = useState("PT-2026-01");
  const [visitLabel, setVisitLabel] = useState("Initial Consultation");
  const [saveToHistory, setSaveToHistory] = useState(true);

  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [switchingModel, setSwitchingModel] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [ragDoshaContext, setRagDoshaContext] = useState<string | null>(null);

  useEffect(() => {
    api
      .health()
      .then(() => setApiOnline(true))
      .catch(() => setApiOnline(false));

    api
      .models()
      .then((res) => setModels(res.models))
      .catch(() => {});
  }, []);

  const runAssessment = async (
    overrideResponses?: Record<string, string>,
    overrideModel?: string,
    overrideCode?: string,
    overrideLabel?: string,
    persist?: boolean
  ) => {
    const respPayload = overrideResponses ?? responses;
    const modelKey = overrideModel ?? selectedModel;
    const isModelSwitch = Boolean(overrideModel && result);

    if (isModelSwitch) setSwitchingModel(true);
    else setLoading(true);
    setErrorMsg(null);

    try {
      const data = await api.assess({
        responses: respPayload,
        model_key: modelKey,
        patient_code: overrideCode ?? patientCode,
        visit_label: overrideLabel ?? visitLabel,
        save_to_history: persist ?? (isModelSwitch ? false : saveToHistory),
        include_consensus: true,
      });
      setResult(data);
      setSelectedModel(modelKey);
      setRagDoshaContext(data.dominant_dosha);
      setActiveView("assess");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setErrorMsg(
        e instanceof Error
          ? e.message
          : "Could not reach the FastAPI backend on port 8000. Start the Python backend and retry."
      );
    } finally {
      setLoading(false);
      setSwitchingModel(false);
    }
  };

  const handleStartDemoPreset = (presetKey: string) => {
    const found = CLINICAL_PRESETS.find((p) => p.key === presetKey);
    if (!found) {
      setActiveView("assess");
      return;
    }
    setResponses({ ...found.responses });
    setPatientCode(found.patientCode);
    setVisitLabel(`Viva Demo · ${found.label}`);
    setCurrentStep(WIZARD_STEPS.length - 1);
    runAssessment(found.responses, selectedModel, found.patientCode, `Viva Demo · ${found.label}`, false);
  };

  const handleRetake = () => {
    setResult(null);
    setResponses({});
    setCurrentStep(0);
    setErrorMsg(null);
  };

  const handleOpenHistoryReport = (rec: HistoryRecord) => {
    if (rec.full_result && rec.full_result.xai) {
      if (rec.responses) setResponses(rec.responses);
      setResult({ ...rec.full_result, assessment_id: rec.id, patient_code: rec.patient_code });
      setActiveView("assess");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        apiOnline={apiOnline}
        hasActiveReport={Boolean(result)}
      />

      <main className="flex-1">
        {activeView === "overview" && (
          <HeroLanding
            onNavigate={setActiveView}
            onStartDemoPreset={handleStartDemoPreset}
          />
        )}

        {activeView === "assess" &&
          (result ? (
            <ResultsDashboard
              result={result}
              onRetake={handleRetake}
              onSwitchModel={(modelKey) => runAssessment(responses, modelKey)}
              onOpenRagWithContext={(dosha) => {
                setRagDoshaContext(dosha);
                setActiveView("rag");
              }}
              switchingModel={switchingModel}
            />
          ) : (
            <AssessmentWizard
              currentStep={currentStep}
              setCurrentStep={setCurrentStep}
              responses={responses}
              setResponses={setResponses}
              selectedModel={selectedModel}
              setSelectedModel={setSelectedModel}
              models={models}
              patientCode={patientCode}
              setPatientCode={setPatientCode}
              visitLabel={visitLabel}
              setVisitLabel={setVisitLabel}
              saveToHistory={saveToHistory}
              setSaveToHistory={setSaveToHistory}
              loading={loading}
              errorMsg={errorMsg}
              onSubmit={() => runAssessment()}
              onReset={handleRetake}
            />
          ))}

        {activeView === "lab" && <ModelLab />}

        {activeView === "rag" && <RagAssistant activeDoshaContext={ragDoshaContext} />}

        {activeView === "history" && (
          <LongitudinalHistory onOpenReport={handleOpenHistoryReport} />
        )}
      </main>

      <DisclaimerBar />
    </div>
  );
}
