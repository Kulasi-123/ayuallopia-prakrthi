"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  Award,
  AlertTriangle,
  Cpu,
  CheckCircle2,
  Layers,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { api, type BenchmarkData } from "@/lib/api";

type ProtocolKey = "unseen_patient_group_5fold" | "standard_stratified_5fold";

const MODEL_ORDER = [
  "upgraded_dual_dosha_mlp",
  "mlp_neural_net",
  "svm_rbf",
  "random_forest",
  "gradient_boosting",
] as const;

const MODEL_SHORT: Record<string, string> = {
  upgraded_dual_dosha_mlp: "Upgraded Dual-Dosha MLP",
  mlp_neural_net: "Regularized MLP (Base)",
  svm_rbf: "SVM (RBF Kernel)",
  random_forest: "Random Forest (300)",
  gradient_boosting: "Gradient Boosting (Reg)",
};

export function ModelLab() {
  const [data, setData] = useState<BenchmarkData | null>(null);
  const [protocol, setProtocol] = useState<ProtocolKey>("unseen_patient_group_5fold");
  const [selectedModel, setSelectedModel] = useState<string>("upgraded_dual_dosha_mlp");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .benchmark()
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load benchmark data"));
  }, []);

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="atelier-card rounded-2xl p-6 text-sm text-pitta">{error}</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-ink-muted">
        Loading dual-protocol ML evaluation metrics...
      </div>
    );
  }

  const classes = data.dataset.classes;
  const activeModelObj = data.models[selectedModel];
  const activeMetrics = activeModelObj ? activeModelObj[protocol] : null;
  const isUnseen = protocol === "unseen_patient_group_5fold";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header + Protocol Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-saffron font-semibold">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Dual-Protocol Empirical Evaluation · 5 Persisted Models</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest mt-1">
            ML Model Benchmark &amp; Calibration Lab
          </h1>
          <p className="text-sm text-ink-muted mt-1 max-w-2xl">
            Comparing Standard Stratified 5-Fold CV against Leakage-Free StratifiedGroup 5-Fold CV
            (grouped by the 100 unique 20-trait base profiles discovered during the dataset audit).
          </p>
        </div>

        {/* Protocol Toggle */}
        <div className="inline-flex p-1 rounded-2xl bg-alabaster border border-forest/15 self-start lg:self-auto">
          <button
            onClick={() => setProtocol("unseen_patient_group_5fold")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              isUnseen
                ? "bg-forest text-parchment shadow-sm"
                : "text-ink-muted hover:text-forest"
            }`}
          >
            Protocol B: Unseen Group CV
          </button>
          <button
            onClick={() => setProtocol("standard_stratified_5fold")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              !isUnseen
                ? "bg-forest text-parchment shadow-sm"
                : "text-ink-muted hover:text-forest"
            }`}
          >
            Protocol A: Standard 5-Fold CV
          </button>
        </div>
      </div>

      {/* Dataset Audit Insight Banner */}
      <div className="atelier-card-warm rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-saffron/15 text-[#8E6114] flex items-center justify-center shrink-0 mt-0.5">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-forest">
              Dataset Audit Discovery: {data.dataset.total_rows.toLocaleString()} Rows = {data.dataset.unique_base_profiles} Unique Base Profiles × 12
            </h3>
            <p className="text-xs text-ink-muted mt-0.5 leading-relaxed max-w-3xl">
              Chi-square independence tests confirm all <strong>Core 20</strong> classical Prakriti traits are strongly
              predictive (<em>p</em> &lt; 10⁻²³, led by <strong>Body Weight</strong> χ² = 889.2), while the{" "}
              <strong>9 appended lifestyle traits</strong> have <em>p</em> &gt; 0.08 and are reserved for RAG Vikriti guidance.
              Only <strong>4 unique base patients</strong> exist each for <em>Pitta+Kapha</em> and <em>Vata+Kapha</em>.
            </p>
          </div>
        </div>
        <span className="font-mono text-[11px] px-3 py-1.5 rounded-full bg-forest text-parchment shrink-0">
          {isUnseen ? "100% Unseen Patients" : "Proposal Slide 12 Benchmark"}
        </span>
      </div>

      {/* Main Comparison Table */}
      <div className="atelier-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-forest/10 flex flex-wrap items-center justify-between gap-2 bg-alabaster/50">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-saffron" />
            <h2 className="font-semibold text-sm text-forest">
              Quantitative Performance Matrix —{" "}
              {isUnseen ? "Leakage-Free Unseen-Patient Group 5-Fold CV" : "Standard Stratified 5-Fold CV"}
            </h2>
          </div>
          <span className="text-[11px] text-ink-muted">Click any model row to inspect its Confusion Matrix &amp; Per-Class F1</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-forest/10 bg-alabaster/70 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                <th className="py-3 px-4">Model</th>
                <th className="py-3 px-3 text-right">Accuracy</th>
                <th className="py-3 px-3 text-right">Macro-F1</th>
                <th className="py-3 px-3 text-right">AUROC</th>
                <th className="py-3 px-3 text-right">Brier ↓</th>
                <th className="py-3 px-3 text-right">ECE ↓</th>
                <th className="py-3 px-3 text-right">Log Loss ↓</th>
                <th className="py-3 px-3 text-right">Size</th>
                <th className="py-3 px-4 text-right">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/8">
              {MODEL_ORDER.map((key) => {
                const m = data.models[key];
                if (!m) return null;
                const met = m[protocol];
                const isWinner = key === "upgraded_dual_dosha_mlp";
                const isSelected = key === selectedModel;
                return (
                  <tr
                    key={key}
                    onClick={() => setSelectedModel(key)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-forest/8"
                        : isWinner
                        ? "bg-saffron-soft/35 hover:bg-saffron-soft/55"
                        : "hover:bg-alabaster/60"
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isWinner ? "bg-saffron" : isSelected ? "bg-forest" : "bg-forest/25"
                          }`}
                        />
                        <div>
                          <div className="font-semibold text-forest flex items-center gap-2">
                            <span>{MODEL_SHORT[key]}</span>
                            {isWinner && (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-forest text-parchment">
                                #1 WINNER
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-ink-muted">{m.family}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-forest">
                      {(met.accuracy * 100).toFixed(2)}%
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-semibold text-forest">
                      {met.macro_f1.toFixed(4)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono">{met.macro_auroc.toFixed(4)}</td>
                    <td className="py-3.5 px-3 text-right font-mono">{met.brier_score.toFixed(4)}</td>
                    <td className="py-3.5 px-3 text-right font-mono">{met.ece.toFixed(4)}</td>
                    <td className="py-3.5 px-3 text-right font-mono">{met.log_loss.toFixed(4)}</td>
                    <td className="py-3.5 px-3 text-right font-mono text-ink-muted">
                      {m.model_size_kb.toFixed(0)} KB
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-ink-muted">
                      {m.inference_latency_ms.toFixed(1)} ms
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dual-Dosha Breakthrough + Per-Class F1 + Confusion Matrix */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Per-Class F1 Breakdown for Selected Model */}
        <div className="lg:col-span-5 min-w-0 atelier-card rounded-2xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-saffron font-semibold">
                6-Class Discrimination
              </span>
              <h3 className="font-serif text-2xl font-semibold text-forest">
                {MODEL_SHORT[selectedModel]}
              </h3>
            </div>
            <Cpu className="w-5 h-5 text-forest/50" />
          </div>

          <div className="space-y-3">
            {classes.map((cls) => {
              const f1 = activeMetrics?.per_class_f1?.[cls] ?? 0;
              const isRare = cls === "Pitta+Kapha" || cls === "Vata+Kapha";
              return (
                <div key={cls}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-forest flex items-center gap-1.5">
                      <span>{cls.replace("+", "–")}</span>
                      {isRare && (
                        <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 rounded bg-pitta/10 text-pitta border border-pitta/20">
                          Rare Dual (4%)
                        </span>
                      )}
                    </span>
                    <span className="font-mono font-bold text-ink">{(f1 * 100).toFixed(1)}% F1</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-alabaster overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        f1 >= 0.75
                          ? "bg-kapha"
                          : f1 >= 0.5
                          ? "bg-saffron"
                          : f1 > 0
                          ? "bg-pitta"
                          : "bg-ink-muted/30"
                      }`}
                      style={{ width: `${Math.max(2, f1 * 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dual-Dosha Upgrade Comparison Callout */}
          <div className="p-4 rounded-xl bg-forest/6 border border-forest/12 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-forest">
              <Sparkles className="w-3.5 h-3.5 text-saffron" />
              <span>Dual-Dosha Optimization Gain (Unseen Group CV)</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="bg-white/80 rounded-lg p-2 border border-forest/8">
                <div className="text-ink-muted">Pitta+Kapha Recall</div>
                <div className="font-mono font-bold text-kapha">27.1% → 75.0%</div>
              </div>
              <div className="bg-white/80 rounded-lg p-2 border border-forest/8">
                <div className="text-ink-muted">Vata+Kapha Recall</div>
                <div className="font-mono font-bold text-kapha">8.3% → 75.0%</div>
              </div>
              <div className="bg-white/80 rounded-lg p-2 border border-forest/8">
                <div className="text-ink-muted">Macro-F1 Lift</div>
                <div className="font-mono font-bold text-forest">0.568 → 0.751 (+32%)</div>
              </div>
              <div className="bg-white/80 rounded-lg p-2 border border-forest/8">
                <div className="text-ink-muted">Calibration ECE</div>
                <div className="font-mono font-bold text-[#8E6114]">0.093 → 0.064 (#1)</div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Confusion Matrix Heatmap */}
        <div className="lg:col-span-7 min-w-0 atelier-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-saffron font-semibold">
                Out-of-Fold Confusion Matrix (N = 1,200)
              </span>
              <h3 className="font-serif text-2xl font-semibold text-forest">
                True Class (Rows) vs Predicted Class (Columns)
              </h3>
            </div>
            <span className="text-xs font-mono text-ink-muted">
              Acc: {((activeMetrics?.accuracy ?? 0) * 100).toFixed(1)}%
            </span>
          </div>

          {activeMetrics?.confusion_matrix && (
            <div className="overflow-x-auto">
              <table className="w-full text-center border-separate border-spacing-1 text-[11px]">
                <thead>
                  <tr>
                    <th className="p-2 text-left font-mono text-[10px] text-ink-muted">True \ Pred</th>
                    {classes.map((c) => (
                      <th key={c} className="p-2 font-mono text-[10px] text-forest">
                        {c.replace("Vata", "V").replace("Pitta", "P").replace("Kapha", "K")}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {activeMetrics.confusion_matrix.map((row, ri) => {
                    const rowSum = row.reduce((a, b) => a + b, 0) || 1;
                    return (
                      <tr key={classes[ri]}>
                        <td className="p-2 text-left font-semibold text-forest whitespace-nowrap">
                          {classes[ri].replace("+", "–")}
                        </td>
                        {row.map((val, ci) => {
                          const ratio = val / rowSum;
                          const isDiag = ri === ci;
                          const bg =
                            val === 0
                              ? "bg-alabaster/60 text-ink-muted/40"
                              : isDiag
                              ? ratio > 0.75
                                ? "bg-forest text-parchment font-bold"
                                : "bg-kapha/75 text-white font-bold"
                              : ratio > 0.25
                              ? "bg-pitta/70 text-white font-semibold"
                              : "bg-pitta/20 text-[#9B3B16]";
                          return (
                            <td key={ci} className={`p-2.5 rounded-lg font-mono ${bg}`}>
                              <div>{val}</div>
                              {val > 0 && (
                                <div className="text-[9px] opacity-80">{Math.round(ratio * 100)}%</div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Top vs Bottom Chi-Square Feature Signal Audit */}
          <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-forest/10">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-forest mb-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-kapha" />
                <span>Top 5 Core Prakriti Predictors (χ²)</span>
              </div>
              <div className="space-y-1.5">
                {data.dataset.top_5_chi2_features.map((f) => (
                  <div key={f.feature} className="flex items-center justify-between text-xs bg-alabaster/70 px-2.5 py-1.5 rounded-lg">
                    <span className="font-medium text-ink">{f.feature}</span>
                    <span className="font-mono text-kapha font-semibold">χ² {f.chi2.toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted mb-2">
                <AlertTriangle className="w-3.5 h-3.5 text-saffron" />
                <span>Lowest Signal Lifestyle Traits (RAG Only)</span>
              </div>
              <div className="space-y-1.5">
                {data.dataset.bottom_5_chi2_features.map((f) => (
                  <div key={f.feature} className="flex items-center justify-between text-xs bg-alabaster/70 px-2.5 py-1.5 rounded-lg">
                    <span className="text-ink-muted">{f.feature}</span>
                    <span className="font-mono text-ink-muted">p = {f.p_value.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Methodology Note */}
      <div className="atelier-card rounded-2xl p-5 flex items-start gap-3 text-xs text-ink-muted">
        <Layers className="w-4 h-4 text-forest shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-forest">Design Science Rigor:</strong> Upgrading from the baseline 29-feature
          models to <strong>DualDoshaBaggedMLP</strong> (Core 20 feature selection + 12 in-fold Tridosha affinity &amp;
          dual co-activation terms + 5-seed L2-regularized MLP bagging + τ=0.5 prior adjustment) resolves majority
          class collapse into <em>Vata+Pitta</em> while maintaining <strong>866 KB</strong> disk footprint and{" "}
          <strong>&lt;10 ms</strong> inference latency.
        </p>
      </div>
    </div>
  );
}
