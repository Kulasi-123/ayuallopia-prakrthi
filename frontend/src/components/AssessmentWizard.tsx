"use client";

import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowCounterClockwise,
  Brain,
  CaretLeft,
  CaretRight,
  CheckCircle,
  Cpu,
  Database,
  MagicWand,
  Sparkle,
  WarningCircle,
} from "@phosphor-icons/react";
import { WIZARD_STEPS, TOTAL_QUESTIONS } from "@/data/questions";
import { CLINICAL_PRESETS } from "@/data/presets";
import type { ModelMeta } from "@/lib/api";
import { TridoshaMandala } from "./TridoshaMandala";

interface AssessmentWizardProps {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  responses: Record<string, string>;
  setResponses: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  selectedModel: string;
  setSelectedModel: (key: string) => void;
  models: ModelMeta[];
  patientCode: string;
  setPatientCode: (code: string) => void;
  visitLabel: string;
  setVisitLabel: (label: string) => void;
  saveToHistory: boolean;
  setSaveToHistory: (val: boolean) => void;
  loading: boolean;
  errorMsg: string | null;
  onSubmit: () => void;
  onReset: () => void;
}

const DOMAIN_BADGE_COLORS = [
  "bg-[#181818] text-[#7C9CBF] border-[#7C9CBF]/40",
  "bg-[#181818] text-[#D4A359] border-[#D4A359]/40",
  "bg-[#181818] text-[#52B788] border-[#52B788]/40",
  "bg-[#181818] text-[#E07A5F] border-[#E07A5F]/40",
  "bg-[#181818] text-[#D4D4D4] border-[#313131]",
];

export function AssessmentWizard({
  currentStep,
  setCurrentStep,
  responses,
  setResponses,
  selectedModel,
  setSelectedModel,
  models,
  patientCode,
  setPatientCode,
  visitLabel,
  setVisitLabel,
  saveToHistory,
  setSaveToHistory,
  loading,
  errorMsg,
  onSubmit,
  onReset,
}: AssessmentWizardProps) {
  const step = WIZARD_STEPS[currentStep];
  const answeredInStep = step.questions.filter((q) => Boolean(responses[q.id])).length;
  const stepComplete = answeredInStep === step.questions.length;
  const answeredTotal = Object.keys(responses).length;
  const allComplete = answeredTotal === TOTAL_QUESTIONS;
  const progressPct = Math.round((answeredTotal / TOTAL_QUESTIONS) * 100);

  // Live heuristic Tridosha compass preview while filling Core 20 traits
  const livePreview = useMemo(() => {
    let v = 0;
    let p = 0;
    let k = 0;
    for (const st of WIZARD_STEPS) {
      for (const q of st.questions) {
        if (q.tier !== "Core 20") continue;
        const val = responses[q.id];
        if (!val) continue;
        const opt = q.options.find((o) => o.value === val);
        if (opt?.elementHint === "Vata") v += 1;
        else if (opt?.elementHint === "Pitta") p += 1;
        else if (opt?.elementHint === "Kapha") k += 1;
      }
    }
    const tot = v + p + k;
    if (tot === 0) return { vata: 33.3, pitta: 33.3, kapha: 33.4, count: 0 };
    const vp = Number(((v / tot) * 100).toFixed(1));
    const pp = Number(((p / tot) * 100).toFixed(1));
    const kp = Number(Math.max(0, 100 - vp - pp).toFixed(1));
    return { vata: vp, pitta: pp, kapha: kp, count: tot };
  }, [responses]);

  const loadPreset = (presetKey: string) => {
    const found = CLINICAL_PRESETS.find((p) => p.key === presetKey);
    if (!found) return;
    setResponses({ ...found.responses });
    setPatientCode(found.patientCode);
    setVisitLabel(`Demo Case · ${found.label}`);
    setCurrentStep(WIZARD_STEPS.length - 1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
      {/* Top Banner + Demo Case Loader */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="inline-flex items-center gap-2 caption-3 landing-mono uppercase tracking-wider text-[#D4A359]">
            <Sparkle size={14} weight="fill" aria-hidden="true" />
            <span>Layer 1 · 29 trait clinical assessment wizard</span>
          </div>
          <h1 className="heading-3 text-[#FFFFFF]">
            <span className="whitespace-nowrap">Prakrthi &amp; Vikrthi</span>
            <br />
            examination
          </h1>
        </div>

        {/* Instant Viva Case Loader */}
        <div className="rounded-2xl bg-[#181818]/80 backdrop-blur-sm border border-[#313131] p-2 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 caption-4 text-[#D4D4D4] px-2">
            <MagicWand size={14} weight="bold" className="text-[#D4A359]" aria-hidden="true" />
            <span>Load clinical demo:</span>
          </span>
          {CLINICAL_PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              onClick={() => loadPreset(preset.key)}
              title={preset.clinicalSummary}
              className="landing-focus landing-press py-1 px-3 rounded-lg caption-4 bg-[#1F1F1F] border border-[#313131] hover:bg-[#FFFFFF] hover:text-[#000000] text-[#D4D4D4] cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
          {answeredTotal > 0 && (
            <button
              type="button"
              onClick={onReset}
              title="Clear all answers"
              aria-label="Clear all answers"
              className="landing-focus landing-press inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#1F1F1F] border border-[#313131] text-[#A3A3A3] hover:text-[#E07A5F] hover:border-[#E07A5F]/50 cursor-pointer"
            >
              <ArrowCounterClockwise size={14} weight="bold" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Studio Layout */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive 5-Step Wizard */}
        <div className="lg:col-span-8 min-w-0 flex flex-col gap-5">
          {/* Interactive Stepper Bar */}
          <div className="rounded-2xl bg-[#181818]/80 backdrop-blur-sm border border-[#313131] p-3 sm:p-4 flex flex-col gap-4">
            <div className="grid grid-cols-5 gap-2">
              {WIZARD_STEPS.map((s, idx) => {
                const doneCount = s.questions.filter((q) => Boolean(responses[q.id])).length;
                const isDone = doneCount === s.questions.length;
                const isActive = idx === currentStep;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setCurrentStep(idx)}
                    className={`landing-focus landing-press p-2 sm:p-3 rounded-xl text-left cursor-pointer border ${
                      isActive
                        ? "bg-[#FFFFFF] text-[#000000] border-[#FFFFFF]"
                        : isDone
                          ? "bg-[#131209] text-[#FFFFFF] border-[#52B788]/50 hover:border-[#52B788]"
                          : "bg-[#1F1F1F]/75 text-[#A3A3A3] border-[#313131] hover:border-[#D4A359]/60 hover:text-[#FFFFFF]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="landing-mono caption-5 font-semibold">0{s.id}</span>
                      {isDone ? (
                        <CheckCircle
                          size={14}
                          weight="fill"
                          className={isActive ? "text-[#000000]" : "text-[#52B788]"}
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="landing-mono caption-5 opacity-80">
                          {doneCount}/{s.questions.length}
                        </span>
                      )}
                    </div>
                    <div className="caption-4 truncate">{s.title.split(" ")[0]}</div>
                  </button>
                );
              })}
            </div>

            {/* Global Progress Bar */}
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap justify-between gap-2 caption-4 text-[#A3A3A3]">
                <span>
                  Step {currentStep + 1} of {WIZARD_STEPS.length} ·{" "}
                  <strong className="text-[#FFFFFF] font-semibold">{step.title}</strong>{" "}
                  <span className="text-[#D4A359] landing-mono">({step.sanskrit})</span>
                </span>
                <span className="landing-mono text-[#FFFFFF]">
                  {answeredTotal}/{TOTAL_QUESTIONS} traits ({progressPct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#272727] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#D4A359] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left"
                  style={{ transform: `scaleX(${Math.max(0.01, progressPct / 100)})` }}
                />
              </div>
            </div>
          </div>

          {/* Step Header Card */}
          <div className="rounded-2xl bg-[#131209]/82 backdrop-blur-sm border border-[#313131] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-col gap-2">
              <span
                className={`inline-block self-start caption-5 landing-mono uppercase tracking-wider px-2 py-0.5 rounded border ${
                  DOMAIN_BADGE_COLORS[currentStep % DOMAIN_BADGE_COLORS.length]
                }`}
              >
                Domain 0{step.id} · {step.sanskrit}
              </span>
              <h2 className="heading-5 text-[#FFFFFF]">{step.title}</h2>
              <p className="caption-2 text-[#A3A3A3]">{step.description}</p>
            </div>
            <div className="landing-mono caption-4 px-3 py-2 rounded-lg bg-[#181818] border border-[#313131] text-[#D4A359] shrink-0 self-start sm:self-center">
              {answeredInStep} / {step.questions.length} complete
            </div>
          </div>

          {/* Animated Questions List */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-4"
            >
              {step.questions.map((q, qi) => {
                const chosen = responses[q.id];
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl bg-[#181818]/78 backdrop-blur-sm p-5 border transition-colors duration-300 ${
                      chosen ? "border-[#52B788]/55" : "border-[#313131]"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <span className="landing-mono caption-4 px-2 py-0.5 rounded bg-[#272727] border border-[#313131] text-[#D4A359] shrink-0 mt-0.5">
                          {currentStep + 1}.{qi + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="title-3 text-[#FFFFFF]">{q.q}</p>
                          <p className="caption-4 text-[#A3A3A3] mt-0.5">
                            <span className="text-[#D4A359] landing-mono">{q.sanskrit}</span>
                            {q.help ? ` · ${q.help}` : ""}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`caption-5 landing-mono px-2 py-0.5 rounded border shrink-0 ${
                          q.tier === "Core 20"
                            ? "bg-[#131209] text-[#52B788] border-[#52B788]/35"
                            : "bg-[#131209] text-[#D4A359] border-[#D4A359]/35"
                        }`}
                      >
                        {q.tier === "Core 20" ? "Core ML Trait" : "RAG Lifestyle"}
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3 mt-3">
                      {q.options.map((opt) => {
                        const isSelected = chosen === opt.value;
                        return (
                          <label
                            key={opt.value}
                            className={`landing-press relative flex flex-col justify-between p-3 rounded-xl cursor-pointer border ${
                              isSelected
                                ? "bg-[#131209] text-[#FFFFFF] border-[#D4A359] ring-1 ring-[#D4A359]/50"
                                : "bg-[#1F1F1F]/70 border-[#313131] hover:border-[#D4A359]/60 hover:bg-[#272727]/80"
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={isSelected}
                              onChange={() =>
                                setResponses((prev) => ({ ...prev, [q.id]: opt.value }))
                              }
                              className="sr-only"
                            />
                            <div className="flex flex-col gap-1">
                              <div className="flex items-start justify-between gap-2">
                                <span
                                  className={`title-4 ${
                                    isSelected ? "text-[#FFFFFF]" : "text-[#D4D4D4]"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                                {isSelected && (
                                  <CheckCircle size={16} weight="fill" className="text-[#D4A359] shrink-0 mt-0.5" aria-hidden="true" />
                                )}
                              </div>
                              <p
                                className={`caption-4 ${
                                  isSelected ? "text-[#D4D4D4]" : "text-[#A3A3A3]"
                                }`}
                              >
                                {opt.desc}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>

          {/* Error Banner */}
          {errorMsg && (
            <div
              role="alert"
              className="p-4 rounded-2xl bg-[#131209] border border-[#E07A5F]/50 body-5 text-[#E07A5F] flex items-center gap-3"
            >
              <WarningCircle size={18} weight="bold" className="shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Wizard Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setCurrentStep(Math.max(0, currentStep - 1));
                window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
              }}
              disabled={currentStep === 0}
              className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#181818] border border-[#313131] button-sm text-[#D4D4D4] hover:text-[#FFFFFF] hover:bg-[#272727] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <CaretLeft size={16} weight="bold" aria-hidden="true" />
              <span>Previous domain</span>
            </button>

            <div className="flex items-center gap-3">
              {currentStep < WIZARD_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setCurrentStep(currentStep + 1);
                    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
                  }}
                  className={`landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg button-sm cursor-pointer border ${
                    stepComplete
                      ? "bg-[#FFFFFF] text-[#000000] border-[#FFFFFF] hover:bg-[#E5E5E5]"
                      : "bg-[#1F1F1F] text-[#FFFFFF] border-[#313131] hover:bg-[#272727]"
                  }`}
                >
                  <span>Next: {WIZARD_STEPS[currentStep + 1].title}</span>
                  <CaretRight size={16} weight="bold" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSubmit}
                  disabled={!allComplete || loading}
                  className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-4 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-md disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-[#000000]/30 border-t-[#000000] rounded-full animate-spin" />
                      <span>Running calibrated ML &amp; SHAP XAI...</span>
                    </>
                  ) : (
                    <>
                      <Brain size={16} weight="bold" className="text-[#000000]" aria-hidden="true" />
                      <span>Generate clinical Prakrthi report</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {!allComplete && currentStep === WIZARD_STEPS.length - 1 && (
            <p className="text-right caption-4 text-[#A3A3A3]">
              Complete all {TOTAL_QUESTIONS} traits to unlock calibrated ML inference ({TOTAL_QUESTIONS - answeredTotal}{" "}
              remaining).
            </p>
          )}
        </div>

        {/* Right: Sticky Clinical Compass & Inference Config Rail */}
        <aside className="lg:col-span-4 min-w-0 flex flex-col gap-5 lg:sticky lg:top-24">
          {/* Live Elemental Preview Compass */}
          <div className="rounded-3xl bg-[#131209]/82 backdrop-blur-sm border border-[#313131] p-5 flex flex-col items-center">
            <div className="w-full flex items-center justify-between caption-5 landing-mono mb-2">
              <span className="uppercase tracking-wider text-[#D4A359]">Live signal preview</span>
              <span className="text-[#A3A3A3]">{livePreview.count}/20 Core</span>
            </div>
            <TridoshaMandala
              vata={livePreview.vata}
              pitta={livePreview.pitta}
              kapha={livePreview.kapha}
              size={228}
            />
            <p className="caption-5 text-[#A3A3A3] text-center mt-2">
              Preliminary trait hint indicator. Final 6 class probability calibration and SHAP attributions run on
              submission.
            </p>
          </div>

          {/* ML Model Engine Selector */}
          <div className="rounded-2xl bg-[#181818]/80 backdrop-blur-sm border border-[#313131] p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 title-4 text-[#FFFFFF]">
              <Cpu size={16} weight="bold" className="text-[#D4A359]" aria-hidden="true" />
              <span>Primary ML inference model</span>
            </div>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="landing-focus w-full py-2 px-3 rounded-lg bg-[#1F1F1F] border border-[#313131] body-5 text-[#FFFFFF] cursor-pointer"
            >
              {models.length > 0 ? (
                models.map((m) => (
                  <option key={m.key} value={m.key} className="bg-[#181818] text-[#FFFFFF]">
                    {m.label}
                  </option>
                ))
              ) : (
                <option value="upgraded_dual_dosha_mlp" className="bg-[#181818] text-[#FFFFFF]">
                  Upgraded Dual-Dosha MLP (Recommended)
                </option>
              )}
            </select>
            <p className="caption-5 text-[#A3A3A3]">
              {models.find((m) => m.key === selectedModel)?.summary ||
                "5 seed bagged MLP with 12 Ayurvedic Tridosha affinity features and prior adjusted decoding."}
            </p>
          </div>

          {/* Zero-PII Longitudinal Registry Options */}
          <div className="rounded-2xl bg-[#181818]/80 backdrop-blur-sm border border-[#313131] p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 title-4 text-[#FFFFFF]">
                <Database size={16} weight="bold" className="text-[#52B788]" aria-hidden="true" />
                <span>Zero PII Vikriti registry</span>
              </div>
              <label className="inline-flex items-center gap-2 caption-4 text-[#D4D4D4] cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveToHistory}
                  onChange={(e) => setSaveToHistory(e.target.checked)}
                  className="accent-[#D4A359] w-4 h-4 rounded"
                />
                <span>Save visit</span>
              </label>
            </div>

            {saveToHistory && (
              <div className="flex flex-col gap-3 pt-1">
                <div className="flex flex-col gap-1">
                  <label className="caption-5 landing-mono uppercase tracking-wider text-[#A3A3A3]">
                    Anonymous patient code (No names / PII)
                  </label>
                  <input
                    type="text"
                    value={patientCode}
                    onChange={(e) => setPatientCode(e.target.value)}
                    placeholder="e.g. PT-2026-01"
                    className="landing-focus w-full py-2 px-3 rounded-lg bg-[#1F1F1F] border border-[#313131] body-5 landing-mono text-[#FFFFFF] placeholder:text-[#737373]"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="caption-5 landing-mono uppercase tracking-wider text-[#A3A3A3]">
                    Consultation label
                  </label>
                  <input
                    type="text"
                    value={visitLabel}
                    onChange={(e) => setVisitLabel(e.target.value)}
                    placeholder="e.g. Initial Assessment / Week 4 Follow-up"
                    className="landing-focus w-full py-2 px-3 rounded-lg bg-[#1F1F1F] border border-[#313131] body-5 text-[#FFFFFF] placeholder:text-[#737373]"
                  />
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
