"use client";

import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  Brain,
  AlertCircle,
  Wand2,
  Cpu,
  Database,
  RotateCcw,
} from "lucide-react";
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Banner + Demo Case Loader */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-saffron font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Layer 1 · 29-Trait Clinical Assessment Wizard</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest mt-1">
            Prakrthi &amp; Vikrthi Examination
          </h1>
        </div>

        {/* Instant Viva Case Loader */}
        <div className="atelier-card rounded-2xl p-2.5 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-forest px-2">
            <Wand2 className="w-3.5 h-3.5 text-saffron" />
            <span>Load Clinical Demo:</span>
          </span>
          {CLINICAL_PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              onClick={() => loadPreset(preset.key)}
              title={preset.clinicalSummary}
              className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-alabaster hover:bg-forest hover:text-parchment text-forest transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
          {answeredTotal > 0 && (
            <button
              type="button"
              onClick={onReset}
              title="Clear all answers"
              className="p-1.5 rounded-full text-ink-muted hover:text-pitta hover:bg-pitta/10 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Studio Layout */}
      <div className="grid lg:grid-cols-12 gap-7 items-start">
        {/* Left: Interactive 5-Step Wizard */}
        <div className="lg:col-span-8 min-w-0 space-y-5">
          {/* Interactive Stepper Bar */}
          <div className="atelier-card rounded-2xl p-3 sm:p-4">
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {WIZARD_STEPS.map((s, idx) => {
                const doneCount = s.questions.filter((q) => Boolean(responses[q.id])).length;
                const isDone = doneCount === s.questions.length;
                const isActive = idx === currentStep;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setCurrentStep(idx)}
                    className={`p-2.5 rounded-xl text-left transition-all cursor-pointer border ${
                      isActive
                        ? "bg-forest text-parchment border-forest shadow-sm"
                        : isDone
                        ? "bg-kapha/10 text-forest border-kapha/25 hover:bg-kapha/15"
                        : "bg-alabaster/70 text-ink-muted border-transparent hover:border-forest/15"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-[10px] font-bold">0{s.id}</span>
                      {isDone ? (
                        <CheckCircle2 className={`w-3.5 h-3.5 ${isActive ? "text-saffron" : "text-kapha"}`} />
                      ) : (
                        <span className="font-mono text-[10px] opacity-75">
                          {doneCount}/{s.questions.length}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-semibold truncate">{s.title.split(" ")[0]}</div>
                  </button>
                );
              })}
            </div>

            {/* Global Progress Bar */}
            <div className="mt-4">
              <div className="flex justify-between text-[11px] text-ink-muted mb-1.5">
                <span>
                  Step {currentStep + 1} of {WIZARD_STEPS.length} ·{" "}
                  <strong className="text-forest">{step.title}</strong>{" "}
                  <span className="font-serif italic">({step.sanskrit})</span>
                </span>
                <span className="font-mono font-semibold text-forest">
                  {answeredTotal}/{TOTAL_QUESTIONS} traits ({progressPct}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-alabaster overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-forest via-kapha to-saffron transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Step Header Card */}
          <div className="atelier-card-warm rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className={`inline-block text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border mb-1.5 ${step.badgeClass}`}>
                Domain 0{step.id} · {step.sanskrit}
              </span>
              <h2 className="font-serif text-2xl font-semibold text-forest">{step.title}</h2>
              <p className="text-xs text-ink-muted mt-1">{step.description}</p>
            </div>
            <div className="font-mono text-xs px-3 py-1.5 rounded-xl bg-white/80 border border-saffron/25 text-forest shrink-0 self-start sm:self-center">
              {answeredInStep} / {step.questions.length} Complete
            </div>
          </div>

          {/* Animated Questions List */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.22 }}
              className="space-y-4"
            >
              {step.questions.map((q, qi) => {
                const chosen = responses[q.id];
                return (
                  <div
                    key={q.id}
                    className={`atelier-card rounded-2xl p-5 transition-all ${
                      chosen ? "border-forest/25" : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                      <div className="flex items-start gap-2.5 flex-1">
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-alabaster text-forest shrink-0 mt-0.5">
                          {currentStep + 1}.{qi + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-sm text-forest leading-snug">{q.q}</p>
                          <p className="text-[11px] text-ink-muted mt-0.5">
                            <span className="font-serif italic text-[#8E6114]">{q.sanskrit}</span>
                            {q.help ? ` · ${q.help}` : ""}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full border shrink-0 ${
                          q.tier === "Core 20"
                            ? "bg-forest/8 text-forest border-forest/15"
                            : "bg-saffron-soft text-[#8E6114] border-saffron/30"
                        }`}
                      >
                        {q.tier === "Core 20" ? "Core ML Trait" : "RAG Lifestyle"}
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-2.5 mt-3.5">
                      {q.options.map((opt) => {
                        const isSelected = chosen === opt.value;
                        return (
                          <label
                            key={opt.value}
                            className={`relative flex flex-col justify-between p-3.5 rounded-xl cursor-pointer transition-all border ${
                              isSelected
                                ? "bg-forest text-parchment border-forest shadow-md ring-2 ring-saffron/40"
                                : "bg-parchment/75 border-forest/10 hover:border-saffron/60 hover:bg-white"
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
                            <div>
                              <div className="flex items-start justify-between gap-1.5">
                                <span
                                  className={`text-xs font-bold leading-snug ${
                                    isSelected ? "text-parchment" : "text-forest"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                                {isSelected && (
                                  <CheckCircle2 className="w-4 h-4 text-saffron shrink-0" />
                                )}
                              </div>
                              <p
                                className={`text-[11px] mt-1.5 leading-relaxed ${
                                  isSelected ? "text-parchment/80" : "text-ink-muted"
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
            <div className="p-4 rounded-2xl bg-pitta/10 border border-pitta/30 text-xs text-[#9B3B16] flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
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
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-parchment border border-forest/15 text-xs font-semibold text-forest hover:bg-alabaster disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Domain</span>
            </button>

            <div className="flex items-center gap-3">
              {currentStep < WIZARD_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setCurrentStep(currentStep + 1);
                    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
                  }}
                  className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    stepComplete
                      ? "bg-forest text-parchment shadow-md hover:bg-forest-deep"
                      : "bg-alabaster text-forest border border-forest/15 hover:bg-sand"
                  }`}
                >
                  <span>Next: {WIZARD_STEPS[currentStep + 1].title}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSubmit}
                  disabled={!allComplete || loading}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-forest to-forest-soft text-parchment text-sm font-semibold shadow-lg hover:opacity-95 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-parchment/40 border-t-saffron rounded-full animate-spin" />
                      <span>Running Calibrated ML &amp; SHAP XAI...</span>
                    </>
                  ) : (
                    <>
                      <Brain className="w-4 h-4 text-saffron" />
                      <span>Generate Clinical Prakrthi Report</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {!allComplete && currentStep === WIZARD_STEPS.length - 1 && (
            <p className="text-right text-xs text-ink-muted">
              Complete all {TOTAL_QUESTIONS} traits to unlock calibrated ML inference ({TOTAL_QUESTIONS - answeredTotal} remaining).
            </p>
          )}
        </div>

        {/* Right: Sticky Clinical Compass & Inference Config Rail */}
        <aside className="lg:col-span-4 min-w-0 space-y-5 lg:sticky lg:top-24">
          {/* Live Elemental Preview Compass */}
          <div className="atelier-card-warm rounded-3xl p-5 flex flex-col items-center">
            <div className="w-full flex items-center justify-between text-[11px] mb-1">
              <span className="font-mono uppercase tracking-wider text-[#8E6114] font-semibold">
                Live Signal Preview
              </span>
              <span className="font-mono text-ink-muted">{livePreview.count}/20 Core</span>
            </div>
            <TridoshaMandala
              vata={livePreview.vata}
              pitta={livePreview.pitta}
              kapha={livePreview.kapha}
              size={228}
            />
            <p className="text-[11px] text-ink-muted text-center mt-1 leading-relaxed">
              Preliminary trait-hint indicator. Final 6-class probability calibration &amp; SHAP attributions run on submission.
            </p>
          </div>

          {/* ML Model Engine Selector */}
          <div className="atelier-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-forest">
              <Cpu className="w-4 h-4 text-saffron" />
              <span>Primary ML Inference Model</span>
            </div>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-parchment border border-forest/15 text-xs font-semibold text-forest focus:outline-none focus:border-forest cursor-pointer"
            >
              {models.length > 0 ? (
                models.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label}
                  </option>
                ))
              ) : (
                <option value="upgraded_dual_dosha_mlp">
                  Upgraded Dual-Dosha MLP (Recommended)
                </option>
              )}
            </select>
            <p className="text-[11px] text-ink-muted leading-relaxed">
              {models.find((m) => m.key === selectedModel)?.summary ||
                "5-seed bagged MLP with 12 Ayurvedic Tridosha affinity features & prior-adjusted decoding."}
            </p>
          </div>

          {/* Zero-PII Longitudinal Registry Options */}
          <div className="atelier-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-forest">
                <Database className="w-4 h-4 text-saffron" />
                <span>Zero-PII Vikriti Registry</span>
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-forest cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveToHistory}
                  onChange={(e) => setSaveToHistory(e.target.checked)}
                  className="accent-forest w-3.5 h-3.5 rounded"
                />
                <span>Save Visit</span>
              </label>
            </div>

            {saveToHistory && (
              <div className="space-y-2.5 pt-1">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-ink-muted mb-1">
                    Anonymous Patient Code (No Names/PII)
                  </label>
                  <input
                    type="text"
                    value={patientCode}
                    onChange={(e) => setPatientCode(e.target.value)}
                    placeholder="e.g. PT-2026-01"
                    className="w-full px-3 py-2 rounded-xl bg-parchment border border-forest/15 text-xs font-mono text-forest focus:outline-none focus:border-forest"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-ink-muted mb-1">
                    Consultation Label
                  </label>
                  <input
                    type="text"
                    value={visitLabel}
                    onChange={(e) => setVisitLabel(e.target.value)}
                    placeholder="e.g. Initial Assessment / Week 4 Follow-up"
                    className="w-full px-3 py-2 rounded-xl bg-parchment border border-forest/15 text-xs text-ink focus:outline-none focus:border-forest"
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
