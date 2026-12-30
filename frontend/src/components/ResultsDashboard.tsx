"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowCounterClockwise,
  ArrowUpRight,
  BowlFood,
  Brain,
  CheckCircle,
  Cpu,
  DownloadSimple,
  Heart,
  Leaf,
  Printer,
  Pulse,
  ShieldCheck,
  SlidersHorizontal,
  Sparkle,
  Stethoscope,
  UserCheck,
  Warning,
} from "@phosphor-icons/react";
import { api, type AssessmentResult } from "@/lib/api";
import { TridoshaMandala } from "./TridoshaMandala";

interface ResultsDashboardProps {
  result: AssessmentResult;
  onRetake: () => void;
  onSwitchModel: (modelKey: string) => void;
  onOpenRagWithContext: (dosha: string) => void;
  switchingModel: boolean;
}

const CARE_TABS = [
  { key: "diet", label: "Ahara · Diet", icon: <BowlFood size={15} weight="bold" aria-hidden="true" /> },
  { key: "lifestyle", label: "Vihara · Lifestyle", icon: <Pulse size={15} weight="bold" aria-hidden="true" /> },
  { key: "herbs", label: "Aushadha · Herbs", icon: <Leaf size={15} weight="bold" aria-hidden="true" /> },
  { key: "yoga", label: "Yoga & Pranayama", icon: <Heart size={15} weight="bold" aria-hidden="true" /> },
] as const;

export function ResultsDashboard({
  result,
  onRetake,
  onSwitchModel,
  onOpenRagWithContext,
  switchingModel,
}: ResultsDashboardProps) {
  const [activeTab, setActiveTab] = useState<keyof AssessmentResult["recommendations"]>("diet");
  const [signoffStatus, setSignoffStatus] = useState<"pending" | "verified" | "adjusted">(
    (result.practitioner_status as "pending" | "verified" | "adjusted") || "pending"
  );
  const [signoffNotes, setSignoffNotes] = useState("");
  const [overrideDosha, setOverrideDosha] = useState("");
  const [savingSignoff, setSavingSignoff] = useState(false);
  const [signoffSavedMsg, setSignoffSavedMsg] = useState<string | null>(null);

  const sortedClasses = Object.entries(result.full_confidence).sort((a, b) => b[1] - a[1]);
  const maxAbsImpact = Math.max(1, ...result.xai.top_drivers.map((d) => d.abs_impact));

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ayuallopia-prakrthi-${result.patient_code || "report"}-${result.display_dosha.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveSignoff = async () => {
    if (!result.assessment_id) return;
    setSavingSignoff(true);
    setSignoffSavedMsg(null);
    try {
      await api.signoff(result.assessment_id, {
        status: signoffStatus,
        notes: signoffNotes,
        override_dosha: signoffStatus === "adjusted" ? overrideDosha : "",
      });
      setSignoffSavedMsg("Clinical sign off recorded in Zero PII registry.");
    } catch {
      setSignoffSavedMsg("Could not save sign off. Ensure backend is active.");
    } finally {
      setSavingSignoff(false);
    }
  };

  const dominantParts = result.display_dosha
    .toLowerCase()
    .split(/[-+]/)
    .map((p) => p.trim());

  const combinedDominantShare = Number(
    (
      (dominantParts.includes("vata") ? result.vata_score : 0) +
      (dominantParts.includes("pitta") ? result.pitta_score : 0) +
      (dominantParts.includes("kapha") ? result.kapha_score : 0)
    ).toFixed(1)
  );

  const tierStyle =
    result.confidence >= 80
      ? "bg-[#181818] text-[#52B788] border-[#52B788]/40"
      : result.confidence >= 60
        ? "bg-[#181818] text-[#D4A359] border-[#D4A359]/40"
        : "bg-[#181818] text-[#E07A5F] border-[#E07A5F]/40";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
      {/* Top Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 caption-4 text-[#A3A3A3]">
          <span className="inline-flex items-center gap-1.5 py-1 px-3 rounded-lg bg-[#131209] border border-[#52B788]/45 text-[#52B788] caption-3">
            <CheckCircle size={14} weight="fill" aria-hidden="true" />
            <span>Clinical report ready</span>
          </span>
          {result.patient_code && (
            <span className="landing-mono py-1 px-3 rounded-lg bg-[#181818] text-[#FFFFFF] border border-[#313131]">
              ID: {result.patient_code}
            </span>
          )}
          <span className="landing-mono caption-5 hidden sm:inline text-[#A3A3A3]">
            Pipeline: {result.total_pipeline_ms} ms ({result.inference_latency_ms} ms ML)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#181818] border border-[#313131] button-xsm text-[#D4D4D4] hover:text-[#FFFFFF] hover:bg-[#272727] cursor-pointer"
          >
            <Printer size={14} weight="bold" aria-hidden="true" />
            <span>Print report</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#181818] border border-[#313131] button-xsm text-[#D4D4D4] hover:text-[#FFFFFF] hover:bg-[#272727] cursor-pointer"
          >
            <DownloadSimple size={14} weight="bold" aria-hidden="true" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={onRetake}
            className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-xsm cursor-pointer"
          >
            <ArrowCounterClockwise size={14} weight="bold" aria-hidden="true" />
            <span>New assessment</span>
          </button>
        </div>
      </div>

      {/* Hero Constitutional Summary Card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-3xl bg-[#131209]/82 backdrop-blur-sm border border-[#313131] p-6 sm:p-8 grid lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-7 min-w-0 flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="caption-5 landing-mono uppercase tracking-wider px-3 py-1 rounded-lg bg-[#272727] text-[#FFFFFF] border border-[#313131]">
              {result.is_dual_dosha ? "Dual Dosha Constitution" : "Pure Single Dosha Constitution"}
            </span>
            <span className={`caption-4 px-3 py-1 rounded-lg border ${tierStyle}`}>
              {result.calibration_tier}
            </span>
          </div>

          {/* Identified Prakriti Type & Overall Percentage Callout */}
          <div className="rounded-2xl bg-[#181818]/85 border border-[#313131] p-5 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="caption-5 landing-mono uppercase tracking-wider text-[#D4A359]">
                  Identified Prakriti Type
                </p>
                <h1 className="heading-2 text-[#FFFFFF] mt-1">
                  {result.display_dosha}{" "}
                  <span className="text-[#D4A359]">Prakriti</span>
                </h1>
              </div>

              <div className="sm:text-right shrink-0 rounded-xl bg-[#131209] border border-[#D4A359]/45 px-4 py-3">
                <div className="heading-3 landing-mono text-[#FFFFFF] leading-none">
                  {result.confidence.toFixed(1)}%
                </div>
                <div className="caption-5 landing-mono uppercase tracking-wider text-[#D4A359] mt-1">
                  Overall match
                </div>
              </div>
            </div>

            {/* Calibrated confidence progress bar */}
            <div className="flex flex-col gap-2">
              <div className="h-2 rounded-full bg-[#272727] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#D4A359] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left"
                  style={{ transform: `scaleX(${Math.min(1, Math.max(0.04, result.confidence / 100))})` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 caption-5 landing-mono text-[#A3A3A3]">
                <span>
                  Elements: <strong className="text-[#FFFFFF]">{result.elements}</strong>
                </span>
                <span>
                  {result.display_dosha} Elemental Share:{" "}
                  <strong className="text-[#D4A359]">{combinedDominantShare}%</strong>
                </span>
              </div>
            </div>
          </div>

          <p className="body-5 text-[#D4D4D4]">{result.dosha_description}</p>

          {/* Classical Gunas (Qualities) */}
          <div className="flex flex-wrap gap-2">
            {result.qualities.map((q) => (
              <span
                key={q}
                className="caption-4 px-3 py-1 rounded-lg bg-[#1F1F1F] border border-[#313131] text-[#D4D4D4]"
              >
                {q}
              </span>
            ))}
          </div>

          {/* Vikriti Status Box */}
          <div className="p-4 rounded-2xl bg-[#181818]/85 border border-[#313131] flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="title-4 text-[#FFFFFF] flex items-center gap-2">
                <Sparkle size={14} weight="fill" className="text-[#D4A359]" aria-hidden="true" />
                <span>Transient Vikrthi state</span>
              </span>
              <span className="landing-mono caption-5 text-[#A3A3A3]">
                Spread: {result.imbalance_spread} pts
              </span>
            </div>
            <p className="caption-2 text-[#A3A3A3]">{result.vikrthi_state}</p>
          </div>
        </div>

        {/* Right: Animated Tridosha Compass */}
        <div className="lg:col-span-5 min-w-0 flex flex-col items-center justify-center">
          <TridoshaMandala
            vata={result.vata_score}
            pitta={result.pitta_score}
            kapha={result.kapha_score}
            size={285}
          />
          <div className="w-full grid grid-cols-3 gap-2 mt-4">
            {[
              { name: "Vata", val: result.vata_score, accent: "text-[#7C9CBF]", border: "border-[#7C9CBF]/45" },
              { name: "Pitta", val: result.pitta_score, accent: "text-[#D4A359]", border: "border-[#D4A359]/45" },
              { name: "Kapha", val: result.kapha_score, accent: "text-[#52B788]", border: "border-[#52B788]/45" },
            ].map((d) => {
              const isPrimary = dominantParts.includes(d.name.toLowerCase());
              return (
                <div
                  key={d.name}
                  className={`rounded-xl p-3 text-center bg-[#181818]/85 border ${
                    isPrimary ? d.border : "border-[#313131] opacity-75"
                  }`}
                >
                  <div className={`caption-5 landing-mono uppercase tracking-wider flex items-center justify-center gap-1 ${d.accent}`}>
                    <span>{d.name}</span>
                    {isPrimary && <span className="w-1.5 h-1.5 rounded-full bg-current" title="Primary dosha" />}
                  </div>
                  <div className="title-2 landing-mono text-[#FFFFFF] mt-0.5">{d.val}%</div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Row 2: 6-Class Calibrated Distribution + Live 5-Model Consensus */}
      <section className="grid lg:grid-cols-12 gap-6">
        {/* 6-Class Calibrated Probabilities */}
        <div className="lg:col-span-6 min-w-0 rounded-2xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] p-6 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="caption-5 landing-mono uppercase tracking-wider text-[#D4A359]">
                Layer 3 · Calibrated 6 class output
              </span>
              <h2 className="heading-5 text-[#FFFFFF] mt-1">
                Constitutional probability spectrum
              </h2>
            </div>
            <span className="landing-mono caption-5 px-2 py-1 rounded bg-[#1F1F1F] border border-[#313131] text-[#D4D4D4] shrink-0">
              ECE {result.calibration_metrics.unseen_ece}
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {sortedClasses.map(([cls, pct], idx) => {
              const isPred = cls === result.dominant_dosha;
              return (
                <div key={cls}>
                  <div className="flex items-center justify-between caption-4 mb-1">
                    <span className={isPred ? "text-[#FFFFFF] font-semibold" : "text-[#A3A3A3]"}>
                      {cls.replace("+", " · ")}
                      {isPred && (
                        <span className="ml-2 caption-5 landing-mono px-2 py-0.5 rounded bg-[#D4A359] text-[#000000] font-semibold">
                          PREDICTED
                        </span>
                      )}
                    </span>
                    <span className="landing-mono text-[#FFFFFF]">{pct.toFixed(1)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#272727] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left ${
                        idx === 0 ? "bg-[#D4A359]" : "bg-[#7C9CBF]/60"
                      }`}
                      style={{ transform: `scaleX(${Math.max(0.02, pct / 100)})` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#313131] flex flex-wrap items-center justify-between gap-2 caption-5 text-[#A3A3A3]">
            <span>{result.calibration_note}</span>
            <span className="landing-mono text-[#D4D4D4]">
              Std Brier {result.calibration_metrics.standard_brier} · AUROC {result.calibration_metrics.unseen_auroc}
            </span>
          </div>
        </div>

        {/* Live 5-Model Consensus Verification */}
        <div className="lg:col-span-6 min-w-0 rounded-2xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] p-6 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="caption-5 landing-mono uppercase tracking-wider text-[#D4A359]">
                Layer 2 · Multi model cross check
              </span>
              <h2 className="heading-5 text-[#FFFFFF] mt-1">
                Live 5 model clinical consensus
              </h2>
            </div>
            <span className="landing-mono caption-4 px-2 py-1 rounded bg-[#131209] border border-[#52B788]/45 text-[#52B788] shrink-0">
              {result.model_consensus.agreement_count}/{result.model_consensus.total_models} Agree
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {result.model_consensus.models.map((m) => {
              const isPrimary = m.model_key === result.model_key;
              return (
                <div
                  key={m.model_key}
                  className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors duration-300 ${
                    isPrimary
                      ? "bg-[#131209] text-[#FFFFFF] border-[#D4A359]"
                      : "bg-[#1F1F1F]/70 border-[#313131] hover:border-[#D4A359]/50"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Cpu
                        size={15}
                        weight="bold"
                        className={`shrink-0 ${isPrimary ? "text-[#D4A359]" : "text-[#A3A3A3]"}`}
                        aria-hidden="true"
                      />
                      <span className="title-5 text-[#FFFFFF] truncate">{m.short_label}</span>
                      <span
                        className={`caption-5 landing-mono px-2 py-0.5 rounded border ${
                          isPrimary
                            ? "bg-[#272727] text-[#D4A359] border-[#313131]"
                            : "bg-[#181818] text-[#A3A3A3] border-[#313131]"
                        }`}
                      >
                        {m.badge}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className={`caption-3 ${isPrimary ? "text-[#D4A359]" : "text-[#FFFFFF]"}`}>
                        {m.predicted_dosha}
                      </div>
                      <div className="landing-mono caption-5 text-[#A3A3A3]">
                        {m.confidence}% · {m.latency_ms} ms
                      </div>
                    </div>
                    {!isPrimary && (
                      <button
                        type="button"
                        disabled={switchingModel}
                        onClick={() => onSwitchModel(m.model_key)}
                        className="no-print landing-focus landing-press button-xsm px-2 py-1 rounded-lg bg-[#272727] border border-[#313131] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] cursor-pointer"
                      >
                        Inspect
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="caption-5 text-[#A3A3A3]">
            Click <strong className="text-[#FFFFFF]">Inspect</strong> on any persisted model to re run local SHAP
            attributions and calibration curves through that specific algorithm in real time.
          </p>
        </div>
      </section>

      {/* Row 3: XAI Top-10 Physiological Trait Drivers */}
      <section className="rounded-3xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] p-6 sm:p-7 flex flex-col gap-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 caption-5 landing-mono uppercase tracking-wider text-[#D4A359]">
              <Brain size={15} weight="bold" aria-hidden="true" />
              <span>Layer 3 · Explainable AI (RQ3 clinical trust)</span>
            </div>
            <h2 className="heading-4 text-[#FFFFFF] mt-1">
              Top 10 physiological drivers of {result.display_dosha}
            </h2>
            <p className="caption-2 text-[#A3A3A3] mt-1">
              {result.xai.method} showing exact percentage point probability shift contributed by each observed trait.
            </p>
          </div>

          {result.xai.tridosha_domain_profile && (
            <div className="flex flex-wrap items-center gap-3 caption-5 landing-mono bg-[#131209] px-3 py-2 rounded-xl border border-[#313131]">
              <span className="text-[#A3A3A3]">In fold Tridosha affinity:</span>
              <span className="text-[#7C9CBF]">V {result.xai.tridosha_domain_profile.vata_affinity_pct}%</span>
              <span className="text-[#D4A359]">P {result.xai.tridosha_domain_profile.pitta_affinity_pct}%</span>
              <span className="text-[#52B788]">K {result.xai.tridosha_domain_profile.kapha_affinity_pct}%</span>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Top-10 Diverging Bar List */}
          <div className="lg:col-span-8 flex flex-col gap-2">
            {result.xai.top_drivers.map((drv, idx) => {
              const widthRatio = Math.min(1, Math.max(0.04, drv.abs_impact / maxAbsImpact));
              const positive = drv.impact >= 0;
              return (
                <div
                  key={drv.feature}
                  className="p-3 rounded-xl bg-[#1F1F1F]/70 border border-[#313131] hover:border-[#D4A359]/50 transition-colors duration-300"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 caption-4 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="landing-mono caption-5 text-[#737373] w-5">#{idx + 1}</span>
                      <span className="text-[#FFFFFF] font-semibold">{drv.feature}</span>
                      <span className="caption-5 text-[#D4A359] landing-mono hidden sm:inline">
                        ({drv.sanskrit})
                      </span>
                      {drv.trait_affinity && (
                        <span className="caption-5 landing-mono px-2 py-0.5 rounded bg-[#181818] border border-[#313131] text-[#A3A3A3]">
                          {drv.trait_affinity} trait
                        </span>
                      )}
                    </div>
                    <span
                      className={`landing-mono caption-3 ${
                        positive ? "text-[#52B788]" : "text-[#E07A5F]"
                      }`}
                    >
                      {positive ? "+" : ""}
                      {drv.impact.toFixed(2)} pts
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 rounded-full bg-[#272727] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left ${
                          positive ? "bg-[#52B788]" : "bg-[#E07A5F]"
                        }`}
                        style={{ transform: `scaleX(${widthRatio})` }}
                      />
                    </div>
                    <span className="caption-5 text-[#A3A3A3] truncate max-w-[200px]" title={drv.observed_value}>
                      {drv.observed_value}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Domain Share Summary */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="p-5 rounded-2xl bg-[#1F1F1F]/70 border border-[#313131] flex flex-col gap-3">
              <h3 className="caption-3 landing-mono uppercase tracking-wider text-[#FFFFFF] flex items-center gap-2">
                <SlidersHorizontal size={15} weight="bold" className="text-[#D4A359]" aria-hidden="true" />
                <span>Attribution by clinical domain</span>
              </h3>
              <div className="flex flex-col gap-3">
                {result.xai.domain_breakdown.map((db) => (
                  <div key={db.domain}>
                    <div className="flex justify-between caption-4 mb-1">
                      <span className="text-[#D4D4D4]">{db.domain}</span>
                      <span className="landing-mono text-[#FFFFFF]">{db.share_pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#272727] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#D4A359] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left"
                        style={{ transform: `scaleX(${Math.max(0.02, db.share_pct / 100)})` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {result.xai.tridosha_domain_profile && (
              <div className="p-5 rounded-2xl bg-[#131209] border border-[#313131] flex flex-col gap-3">
                <div className="caption-5 landing-mono uppercase tracking-wider text-[#D4A359]">
                  Dual dosha co activation index
                </div>
                <div className="flex flex-col gap-2 caption-4">
                  {Object.entries(result.xai.tridosha_domain_profile.dual_coactivation).map(([pair, score]) => (
                    <div key={pair} className="flex items-center justify-between">
                      <span className="text-[#D4D4D4]">{pair}</span>
                      <span className="landing-mono text-[#D4A359] font-semibold">{score.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
                <p className="caption-5 text-[#A3A3A3] pt-1">
                  Computed strictly from in fold pure single dosha trait likelihoods with zero leakage.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Row 4: Personalized 4-Tab SLAMC Care Plan + WHO ICD-11 Mappings */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] overflow-hidden flex flex-col">
          <div className="p-5 sm:p-6 border-b border-[#313131] bg-[#131209]/70">
            <span className="caption-5 landing-mono uppercase tracking-wider text-[#D4A359]">
              Layer 4 · SLAMC aligned therapeutic synthesis
            </span>
            <h2 className="heading-5 text-[#FFFFFF] mt-1">
              Personalized Ayurvedic care plan
            </h2>
          </div>

          {/* 4 Care Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-2 bg-[#131209] border-b border-[#313131]">
            {CARE_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`landing-focus landing-press flex items-center justify-center gap-2 py-2 px-2 rounded-lg button-xsm cursor-pointer border ${
                    active
                      ? "bg-[#FFFFFF] text-[#000000] border-[#FFFFFF]"
                      : "bg-transparent text-[#A3A3A3] border-transparent hover:text-[#FFFFFF] hover:bg-[#1F1F1F]"
                  }`}
                >
                  {tab.icon}
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-6 flex-1 flex flex-col gap-4">
            <div className="body-5 text-[#D4D4D4] whitespace-pre-line">
              {result.recommendations[activeTab]}
            </div>

            {/* Dynamic Lifestyle Modifiers */}
            {result.lifestyle_modifiers.length > 0 && (
              <div className="pt-4 border-t border-[#313131] flex flex-col gap-3">
                <div className="flex items-center gap-2 caption-3 text-[#D4A359]">
                  <Warning size={15} weight="bold" aria-hidden="true" />
                  <span>Personalized modifiers from your 9 lifestyle responses</span>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {result.lifestyle_modifiers.map((mod) => (
                    <div
                      key={mod.trigger}
                      className="p-3 rounded-xl bg-[#131209] border border-[#D4A359]/35 flex flex-col gap-1"
                    >
                      <div className="caption-3 text-[#FFFFFF] flex items-center justify-between gap-2">
                        <span>{mod.trigger}</span>
                        <span className="caption-5 landing-mono text-[#D4A359]">{mod.pillar}</span>
                      </div>
                      <p className="caption-4 text-[#A3A3A3]">{mod.advice}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* WHO ICD-11 Cross-Disciplinary Clinical Mappings */}
        <div className="lg:col-span-5 rounded-3xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="caption-5 landing-mono uppercase tracking-wider text-[#D4A359]">
                  Integrative allopathic bridge
                </span>
                <h2 className="heading-5 text-[#FFFFFF] mt-1">
                  WHO ICD 11 predispositions
                </h2>
              </div>
              <Stethoscope size={20} weight="bold" className="text-[#52B788] shrink-0" aria-hidden="true" />
            </div>

            <div className="flex flex-col gap-3">
              {result.icd11_mappings.map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-2xl bg-[#1F1F1F]/70 border border-[#313131] flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="title-4 text-[#FFFFFF]">{m.ayurvedic}</span>
                    <span className="landing-mono caption-5 px-2 py-0.5 rounded bg-[#131209] border border-[#D4A359]/45 text-[#D4A359]">
                      ICD-11 {m.icd11_code}
                    </span>
                  </div>
                  <div className="caption-3 text-[#52B788]">
                    → {m.allopathic} <span className="text-[#A3A3A3]">({m.specialty})</span>
                  </div>
                  <p className="caption-4 text-[#A3A3A3]">{m.integrative_guidance}</p>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenRagWithContext(result.dominant_dosha)}
            className="no-print landing-focus landing-press w-full py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Open ICD 11 RAG assistant with {result.display_dosha} context</span>
            <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Row 5: Human-in-the-Loop Practitioner Sign-Off */}
      <section className="no-print rounded-3xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#272727] border border-[#313131] text-[#52B788] flex items-center justify-center shrink-0">
              <UserCheck size={20} weight="bold" aria-hidden="true" />
            </div>
            <div>
              <h3 className="title-3 text-[#FFFFFF]">
                Practitioner clinical review &amp; sign off (Human in the loop)
              </h3>
              <p className="caption-4 text-[#A3A3A3]">
                Enforces licensed Ayurvedic doctor verification prior to prescribing therapy.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 caption-5 landing-mono text-[#52B788] bg-[#131209] border border-[#313131] px-3 py-1 rounded-lg">
            <ShieldCheck size={14} weight="fill" aria-hidden="true" />
            <span>SLAMC oversight</span>
          </span>
        </div>

        {result.assessment_id ? (
          <div className="grid md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3 flex flex-col gap-1">
              <label className="caption-5 landing-mono uppercase tracking-wider text-[#A3A3A3]">
                Verification decision
              </label>
              <select
                value={signoffStatus}
                onChange={(e) => setSignoffStatus(e.target.value as "pending" | "verified" | "adjusted")}
                className="landing-focus w-full py-2 px-3 rounded-lg bg-[#1F1F1F] border border-[#313131] body-5 text-[#FFFFFF]"
              >
                <option value="verified" className="bg-[#181818]">Verified (Agree with AI)</option>
                <option value="adjusted" className="bg-[#181818]">Adjusted (Clinical Override)</option>
                <option value="pending" className="bg-[#181818]">Pending Further Pariksha</option>
              </select>
            </div>

            {signoffStatus === "adjusted" && (
              <div className="md:col-span-2 flex flex-col gap-1">
                <label className="caption-5 landing-mono uppercase tracking-wider text-[#A3A3A3]">
                  Clinician Dosha
                </label>
                <select
                  value={overrideDosha}
                  onChange={(e) => setOverrideDosha(e.target.value)}
                  className="landing-focus w-full py-2 px-3 rounded-lg bg-[#1F1F1F] border border-[#313131] body-5 text-[#FFFFFF]"
                >
                  <option value="" className="bg-[#181818]">Select...</option>
                  <option value="Vata" className="bg-[#181818]">Vata</option>
                  <option value="Pitta" className="bg-[#181818]">Pitta</option>
                  <option value="Kapha" className="bg-[#181818]">Kapha</option>
                  <option value="Vata-Pitta" className="bg-[#181818]">Vata Pitta</option>
                  <option value="Vata-Kapha" className="bg-[#181818]">Vata Kapha</option>
                  <option value="Pitta-Kapha" className="bg-[#181818]">Pitta Kapha</option>
                </select>
              </div>
            )}

            <div className={signoffStatus === "adjusted" ? "md:col-span-5 flex flex-col gap-1" : "md:col-span-7 flex flex-col gap-1"}>
              <label className="caption-5 landing-mono uppercase tracking-wider text-[#A3A3A3]">
                Clinical observation / Nadi &amp; Jihva Pariksha notes
              </label>
              <input
                type="text"
                value={signoffNotes}
                onChange={(e) => setSignoffNotes(e.target.value)}
                placeholder="e.g. Confirmed via pulse examination; initiate cooling Pitta Ahara for 3 weeks."
                className="landing-focus w-full py-2 px-3 rounded-lg bg-[#1F1F1F] border border-[#313131] body-5 text-[#FFFFFF] placeholder:text-[#737373]"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="button"
                disabled={savingSignoff}
                onClick={handleSaveSignoff}
                className="landing-focus landing-press w-full py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-sm disabled:opacity-50 cursor-pointer"
              >
                {savingSignoff ? "Saving..." : "Record sign off"}
              </button>
            </div>
          </div>
        ) : (
          <p className="caption-2 text-[#A3A3A3]">
            Enable &ldquo;Save visit&rdquo; in the wizard to persist this report to the Zero PII Longitudinal Vikriti
            Registry and attach practitioner sign off notes.
          </p>
        )}

        {signoffSavedMsg && (
          <div role="status" className="caption-3 text-[#52B788] flex items-center gap-2">
            <CheckCircle size={16} weight="fill" aria-hidden="true" />
            <span>{signoffSavedMsg}</span>
          </div>
        )}
      </section>
    </div>
  );
}
