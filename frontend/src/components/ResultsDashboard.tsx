"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Printer,
  Download,
  RefreshCw,
  Sparkles,
  Brain,
  Salad,
  Activity,
  Leaf,
  Heart,
  Stethoscope,
  ShieldCheck,
  UserCheck,
  Cpu,
  AlertTriangle,
  ArrowUpRight,
  SlidersHorizontal,
} from "lucide-react";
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
  { key: "diet", label: "Ahara · Diet", icon: <Salad className="w-4 h-4" /> },
  { key: "lifestyle", label: "Vihara · Lifestyle", icon: <Activity className="w-4 h-4" /> },
  { key: "herbs", label: "Aushadha · Herbs", icon: <Leaf className="w-4 h-4" /> },
  { key: "yoga", label: "Yoga & Pranayama", icon: <Heart className="w-4 h-4" /> },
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
  const maxAbsImpact = Math.max(
    1,
    ...result.xai.top_drivers.map((d) => d.abs_impact)
  );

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
      setSignoffSavedMsg("Clinical sign-off recorded in Zero-PII registry.");
    } catch {
      setSignoffSavedMsg("Could not save sign-off. Ensure backend is active.");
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
      ? "bg-kapha/15 text-[#145C46] border-kapha/30"
      : result.confidence >= 60
      ? "bg-saffron-soft text-[#7E5510] border-saffron/35"
      : "bg-pitta/12 text-[#9B3B16] border-pitta/30";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      {/* Top Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest text-parchment font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 text-saffron" />
            Clinical Report Ready
          </span>
          {result.patient_code && (
            <span className="font-mono px-2.5 py-1 rounded-full bg-alabaster text-forest border border-forest/15">
              ID: {result.patient_code}
            </span>
          )}
          <span className="font-mono text-[11px] hidden sm:inline">
            Pipeline: {result.total_pipeline_ms} ms ({result.inference_latency_ms} ms ML)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-parchment border border-forest/15 text-xs font-semibold text-forest hover:bg-alabaster cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
          <button
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-parchment border border-forest/15 text-xs font-semibold text-forest hover:bg-alabaster cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            onClick={onRetake}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-forest text-parchment text-xs font-semibold hover:bg-forest-deep cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>New Assessment</span>
          </button>
        </div>
      </div>

      {/* Hero Constitutional Summary Card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="atelier-card-warm rounded-3xl p-6 sm:p-8 grid lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-7 min-w-0 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-forest text-parchment font-semibold">
              {result.is_dual_dosha ? "Dual-Dosha Constitution" : "Pure Single-Dosha Constitution"}
            </span>
            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${tierStyle}`}>
              {result.calibration_tier}
            </span>
          </div>

          {/* Identified Prakriti Type & Overall Percentage Callout */}
          <div className="rounded-2xl bg-white/85 border border-forest/15 p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#8E6114] font-semibold">
                  Identified Prakriti Type
                </p>
                <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-forest leading-tight mt-0.5">
                  {result.display_dosha}{" "}
                  <span className="italic text-[#B57B1E]">Prakriti</span>
                </h1>
              </div>

              <div className="sm:text-right shrink-0 rounded-xl bg-parchment/90 border border-saffron/30 px-4 py-2.5">
                <div className="font-mono text-3xl sm:text-4xl font-bold text-forest leading-none">
                  {result.confidence.toFixed(1)}%
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#8E6114] font-semibold mt-1">
                  Overall Match
                </div>
              </div>
            </div>

            {/* Subtle visual confidence progress bar */}
            <div className="space-y-1.5">
              <div className="h-2 rounded-full bg-alabaster overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-forest via-kapha to-saffron transition-all duration-700"
                  style={{ width: `${Math.min(100, Math.max(4, result.confidence))}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-ink-muted">
                <span>
                  Elements: <strong className="text-forest">{result.elements}</strong>
                </span>
                <span>
                  {result.display_dosha} Elemental Share:{" "}
                  <strong className="text-forest">{combinedDominantShare}%</strong>
                </span>
              </div>
            </div>
          </div>

          <p className="text-sm text-ink leading-relaxed">{result.dosha_description}</p>

          {/* Classical Gunas (Qualities) */}
          <div className="flex flex-wrap gap-1.5">
            {result.qualities.map((q) => (
              <span
                key={q}
                className="text-[11px] px-2.5 py-1 rounded-full bg-white/80 border border-saffron/25 text-forest font-medium"
              >
                {q}
              </span>
            ))}
          </div>

          {/* Vikriti Status Box */}
          <div className="p-4 rounded-2xl bg-white/85 border border-forest/12 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-forest flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-saffron" />
                <span>Transient Vikrthi State</span>
              </span>
              <span className="font-mono text-[11px] text-ink-muted">
                Spread: {result.imbalance_spread} pts
              </span>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">{result.vikrthi_state}</p>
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
          <div className="w-full grid grid-cols-3 gap-2 mt-3">
            {[
              { name: "Vata", val: result.vata_score, cls: "text-vata bg-vata/8 border-vata/20", ring: "ring-vata/40" },
              { name: "Pitta", val: result.pitta_score, cls: "text-pitta bg-pitta/8 border-pitta/20", ring: "ring-pitta/40" },
              { name: "Kapha", val: result.kapha_score, cls: "text-kapha bg-kapha/8 border-kapha/20", ring: "ring-kapha/40" },
            ].map((d) => {
              const isPrimary = dominantParts.includes(d.name.toLowerCase());
              return (
                <div
                  key={d.name}
                  className={`rounded-xl p-2.5 text-center border transition-all ${d.cls} ${
                    isPrimary ? `ring-2 ${d.ring} shadow-xs` : "opacity-80"
                  }`}
                >
                  <div className="text-[10px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1">
                    <span>{d.name}</span>
                    {isPrimary && <span className="w-1.5 h-1.5 rounded-full bg-current" title="Primary dosha" />}
                  </div>
                  <div className="font-mono text-base font-bold">{d.val}%</div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Row 2: 6-Class Calibrated Distribution + Live 5-Model Consensus */}
      <section className="grid lg:grid-cols-12 gap-6">
        {/* 6-Class Calibrated Probabilities */}
        <div className="lg:col-span-6 min-w-0 atelier-card rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-saffron font-semibold">
                Layer 3 · Calibrated 6-Class Output
              </span>
              <h2 className="font-serif text-2xl font-semibold text-forest">
                Constitutional Probability Spectrum
              </h2>
            </div>
            <span className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-alabaster text-forest">
              ECE {result.calibration_metrics.unseen_ece}
            </span>
          </div>

          <div className="space-y-3">
            {sortedClasses.map(([cls, pct], idx) => {
              const isPred = cls === result.dominant_dosha;
              return (
                <div key={cls}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className={`font-semibold ${isPred ? "text-forest" : "text-ink-muted"}`}>
                      {cls.replace("+", "–")}
                      {isPred && (
                        <span className="ml-2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-forest text-parchment">
                          PREDICTED
                        </span>
                      )}
                    </span>
                    <span className="font-mono font-bold text-ink">{pct.toFixed(1)}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-alabaster overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        idx === 0 ? "bg-gradient-to-r from-forest to-saffron" : "bg-forest/35"
                      }`}
                      style={{ width: `${Math.max(1.5, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-forest/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
            <span>{result.calibration_note}</span>
            <span className="font-mono text-forest">
              Std Brier {result.calibration_metrics.standard_brier} · AUROC {result.calibration_metrics.unseen_auroc}
            </span>
          </div>
        </div>

        {/* Live 5-Model Consensus Verification */}
        <div className="lg:col-span-6 min-w-0 atelier-card rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-saffron font-semibold">
                Layer 2 · Multi-Model Cross-Check
              </span>
              <h2 className="font-serif text-2xl font-semibold text-forest">
                Live 5-Model Clinical Consensus
              </h2>
            </div>
            <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-forest/10 text-forest">
              {result.model_consensus.agreement_count}/{result.model_consensus.total_models} Agree
            </span>
          </div>

          <div className="space-y-2">
            {result.model_consensus.models.map((m) => {
              const isPrimary = m.model_key === result.model_key;
              return (
                <div
                  key={m.model_key}
                  className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-all ${
                    isPrimary
                      ? "bg-forest text-parchment border-forest"
                      : "bg-parchment/80 border-forest/10 hover:border-saffron/50"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Cpu className={`w-3.5 h-3.5 shrink-0 ${isPrimary ? "text-saffron" : "text-forest/60"}`} />
                      <span className="text-xs font-semibold truncate">{m.short_label}</span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                          isPrimary ? "bg-parchment/15 text-parchment" : "bg-alabaster text-ink-muted"
                        }`}
                      >
                        {m.badge}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="text-right">
                      <div className={`text-xs font-bold ${isPrimary ? "text-saffron" : "text-forest"}`}>
                        {m.predicted_dosha}
                      </div>
                      <div className={`font-mono text-[10px] ${isPrimary ? "text-parchment/75" : "text-ink-muted"}`}>
                        {m.confidence}% · {m.latency_ms} ms
                      </div>
                    </div>
                    {!isPrimary && (
                      <button
                        type="button"
                        disabled={switchingModel}
                        onClick={() => onSwitchModel(m.model_key)}
                        className="no-print text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-forest/15 text-forest hover:bg-alabaster cursor-pointer"
                      >
                        Inspect
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-ink-muted">
            Click <strong>Inspect</strong> on any persisted model to re-run local SHAP attributions and calibration
            curves through that specific algorithm in real time.
          </p>
        </div>
      </section>

      {/* Row 3: XAI Top-10 Physiological Trait Drivers (SHAP Attribution Waterfall) */}
      <section className="atelier-card rounded-3xl p-6 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-saffron font-semibold">
              <Brain className="w-3.5 h-3.5" />
              <span>Layer 3 · Explainable AI (RQ3 — Clinical Trust)</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest mt-0.5">
              Top 10 Physiological Drivers of {result.display_dosha}
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              {result.xai.method} — showing exact percentage-point probability shift contributed by each observed trait.
            </p>
          </div>

          {result.xai.tridosha_domain_profile && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono bg-alabaster px-3 py-2 rounded-xl border border-forest/10">
              <span className="text-ink-muted">In-Fold Tridosha Affinity:</span>
              <span className="text-vata font-bold">V {result.xai.tridosha_domain_profile.vata_affinity_pct}%</span>
              <span className="text-pitta font-bold">P {result.xai.tridosha_domain_profile.pitta_affinity_pct}%</span>
              <span className="text-kapha font-bold">K {result.xai.tridosha_domain_profile.kapha_affinity_pct}%</span>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Top-10 Diverging Bar List */}
          <div className="lg:col-span-8 space-y-2.5">
            {result.xai.top_drivers.map((drv, idx) => {
              const widthPct = Math.min(100, (drv.abs_impact / maxAbsImpact) * 100);
              const positive = drv.impact >= 0;
              return (
                <div
                  key={drv.feature}
                  className="p-3 rounded-xl bg-parchment/80 border border-forest/8 hover:border-saffron/40 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[10px] text-ink-muted w-4">#{idx + 1}</span>
                      <span className="font-semibold text-forest">{drv.feature}</span>
                      <span className="font-serif italic text-xs text-[#8E6114] hidden sm:inline">
                        ({drv.sanskrit})
                      </span>
                      {drv.trait_affinity && (
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-alabaster text-ink-muted">
                          {drv.trait_affinity} trait
                        </span>
                      )}
                    </div>
                    <span
                      className={`font-mono font-bold text-xs ${
                        positive ? "text-kapha" : "text-pitta"
                      }`}
                    >
                      {positive ? "+" : ""}
                      {drv.impact.toFixed(2)} pts
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 rounded-full bg-alabaster overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          positive
                            ? "bg-gradient-to-r from-forest to-kapha"
                            : "bg-gradient-to-r from-pitta/70 to-pitta"
                        }`}
                        style={{ width: `${Math.max(4, widthPct)}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-ink-muted truncate max-w-[200px]" title={drv.observed_value}>
                      {drv.observed_value}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Domain Share Summary */}
          <div className="lg:col-span-4 space-y-4">
            <div className="p-5 rounded-2xl bg-alabaster/75 border border-forest/10 space-y-3">
              <h3 className="text-xs font-mono uppercase tracking-wider text-forest font-semibold flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-saffron" />
                <span>Attribution by Clinical Domain</span>
              </h3>
              <div className="space-y-2.5">
                {result.xai.domain_breakdown.map((db) => (
                  <div key={db.domain}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-forest">{db.domain}</span>
                      <span className="font-mono font-semibold text-ink">{db.share_pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white overflow-hidden">
                      <div
                        className="h-full rounded-full bg-saffron"
                        style={{ width: `${db.share_pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {result.xai.tridosha_domain_profile && (
              <div className="p-5 rounded-2xl bg-forest text-parchment space-y-2.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-saffron">
                  Dual-Dosha Co-Activation Index
                </div>
                <div className="space-y-2 text-xs">
                  {Object.entries(result.xai.tridosha_domain_profile.dual_coactivation).map(
                    ([pair, score]) => (
                      <div key={pair} className="flex items-center justify-between">
                        <span className="text-parchment/85">{pair}</span>
                        <span className="font-mono font-bold text-saffron">{score.toFixed(1)}%</span>
                      </div>
                    )
                  )}
                </div>
                <p className="text-[11px] text-parchment/70 leading-relaxed pt-1">
                  Computed strictly from in-fold pure single-dosha trait likelihoods (zero leakage).
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Row 4: Personalized 4-Tab SLAMC Care Plan + 9-Lifestyle Modifiers */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 atelier-card rounded-3xl overflow-hidden flex flex-col">
          <div className="p-5 sm:p-6 border-b border-forest/10 bg-alabaster/50">
            <span className="text-[11px] font-mono uppercase tracking-wider text-saffron font-semibold">
              Layer 4 · SLAMC-Aligned Therapeutic Synthesis
            </span>
            <h2 className="font-serif text-2xl font-semibold text-forest mt-0.5">
              Personalized Ayurvedic Care Plan
            </h2>
          </div>

          {/* 4 Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-forest/10 bg-parchment/70">
            {CARE_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center justify-center gap-1.5 py-3 px-2 text-xs font-semibold transition-all cursor-pointer border-b-2 ${
                    active
                      ? "border-forest bg-white text-forest"
                      : "border-transparent text-ink-muted hover:text-forest"
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-6 flex-1 space-y-4">
            <div className="text-sm text-ink leading-relaxed whitespace-pre-line">
              {result.recommendations[activeTab]}
            </div>

            {/* Dynamic Lifestyle Modifiers from the 9 Lifestyle Wizard Features */}
            {result.lifestyle_modifiers.length > 0 && (
              <div className="pt-4 border-t border-forest/10 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8E6114]">
                  <AlertTriangle className="w-3.5 h-3.5 text-saffron" />
                  <span>Personalized Modifiers from Your 9 Lifestyle Responses</span>
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {result.lifestyle_modifiers.map((mod) => (
                    <div
                      key={mod.trigger}
                      className="p-3 rounded-xl bg-saffron-soft/45 border border-saffron/25 text-xs"
                    >
                      <div className="font-semibold text-forest flex items-center justify-between gap-1 mb-1">
                        <span>{mod.trigger}</span>
                        <span className="text-[10px] font-mono text-[#8E6114]">{mod.pillar}</span>
                      </div>
                      <p className="text-[11px] text-ink-muted leading-relaxed">{mod.advice}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* WHO ICD-11 Cross-Disciplinary Clinical Mappings */}
        <div className="lg:col-span-5 atelier-card rounded-3xl p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-saffron font-semibold">
                  Integrative Allopathic Bridge
                </span>
                <h2 className="font-serif text-2xl font-semibold text-forest mt-0.5">
                  WHO ICD-11 Predispositions
                </h2>
              </div>
              <Stethoscope className="w-5 h-5 text-forest/60 shrink-0" />
            </div>

            <div className="space-y-3">
              {result.icd11_mappings.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-2xl bg-parchment/85 border border-forest/10 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-forest">{m.ayurvedic}</span>
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-forest text-parchment">
                      ICD-11 {m.icd11_code}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-pitta">
                    → {m.allopathic} <span className="text-ink-muted">({m.specialty})</span>
                  </div>
                  <p className="text-[11px] text-ink-muted leading-relaxed">{m.integrative_guidance}</p>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onOpenRagWithContext(result.dominant_dosha)}
            className="no-print w-full py-3 px-4 rounded-xl bg-alabaster hover:bg-forest hover:text-parchment text-forest font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Open ICD-11 RAG Assistant with {result.display_dosha} Context</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Row 5: Human-in-the-Loop Practitioner Sign-Off (Responsible AI Boundary) */}
      <section className="no-print atelier-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-forest/10 text-forest flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-forest">
                Practitioner Clinical Review &amp; Sign-Off (Human-in-the-Loop)
              </h3>
              <p className="text-xs text-ink-muted">
                Enforces licensed Ayurvedic doctor verification prior to prescribing therapy (Proposal Risk #3 mitigation).
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-forest bg-alabaster px-3 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5 text-kapha" />
            SLAMC Oversight
          </span>
        </div>

        {result.assessment_id ? (
          <div className="grid md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3">
              <label className="block text-[10px] font-mono uppercase tracking-wider text-ink-muted mb-1">
                Verification Decision
              </label>
              <select
                value={signoffStatus}
                onChange={(e) =>
                  setSignoffStatus(e.target.value as "pending" | "verified" | "adjusted")
                }
                className="w-full px-3 py-2.5 rounded-xl bg-parchment border border-forest/15 text-xs font-semibold text-forest"
              >
                <option value="verified">Verified (Agree with AI)</option>
                <option value="adjusted">Adjusted (Clinical Override)</option>
                <option value="pending">Pending Further Pariksha</option>
              </select>
            </div>

            {signoffStatus === "adjusted" && (
              <div className="md:col-span-2">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-ink-muted mb-1">
                  Clinician Dosha
                </label>
                <select
                  value={overrideDosha}
                  onChange={(e) => setOverrideDosha(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-parchment border border-forest/15 text-xs font-semibold text-forest"
                >
                  <option value="">Select...</option>
                  <option value="Vata">Vata</option>
                  <option value="Pitta">Pitta</option>
                  <option value="Kapha">Kapha</option>
                  <option value="Vata-Pitta">Vata–Pitta</option>
                  <option value="Vata-Kapha">Vata–Kapha</option>
                  <option value="Pitta-Kapha">Pitta–Kapha</option>
                </select>
              </div>
            )}

            <div className={signoffStatus === "adjusted" ? "md:col-span-5" : "md:col-span-7"}>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-ink-muted mb-1">
                Clinical Observation / Nadi &amp; Jihva Pariksha Notes
              </label>
              <input
                type="text"
                value={signoffNotes}
                onChange={(e) => setSignoffNotes(e.target.value)}
                placeholder="e.g. Confirmed via pulse examination; initiate cooling Pitta Ahara for 3 weeks."
                className="w-full px-3.5 py-2.5 rounded-xl bg-parchment border border-forest/15 text-xs text-ink"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="button"
                disabled={savingSignoff}
                onClick={handleSaveSignoff}
                className="w-full py-2.5 px-4 rounded-xl bg-forest text-parchment font-semibold text-xs hover:bg-forest-deep disabled:opacity-50 cursor-pointer"
              >
                {savingSignoff ? "Saving..." : "Record Sign-Off"}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-ink-muted">
            Enable &ldquo;Save Visit&rdquo; in the wizard to persist this report to the Zero-PII Longitudinal Vikriti
            Registry and attach practitioner sign-off notes.
          </p>
        )}

        {signoffSavedMsg && (
          <div className="text-xs font-medium text-kapha flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>{signoffSavedMsg}</span>
          </div>
        )}
      </section>
    </div>
  );
}
