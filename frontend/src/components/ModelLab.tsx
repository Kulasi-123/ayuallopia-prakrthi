"use client";

import { useEffect, useState } from "react";
import {
  ChartBar,
  CheckCircle,
  Cpu,
  Medal,
  ShieldWarning,
  Sparkle,
  Stack,
  Warning,
} from "@phosphor-icons/react";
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
  upgraded_dual_dosha_mlp: "Upgraded Dual Dosha MLP",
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div
          role="alert"
          className="rounded-2xl bg-[#131209] border border-[#E07A5F]/50 p-6 body-5 text-[#E07A5F] flex items-center gap-3"
        >
          <Warning size={18} weight="bold" className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading dual protocol ML evaluation metrics"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6"
      >
        <div className="h-12 w-80 rounded-xl bg-[#181818] border border-[#313131] landing-skeleton" />
        <div className="h-24 w-full rounded-2xl bg-[#181818] border border-[#313131] landing-skeleton" />
        <div className="h-64 w-full rounded-2xl bg-[#181818] border border-[#313131] landing-skeleton" />
      </div>
    );
  }

  const classes = data.dataset.classes;
  const activeModelObj = data.models[selectedModel];
  const activeMetrics = activeModelObj ? activeModelObj[protocol] : null;
  const isUnseen = protocol === "unseen_patient_group_5fold";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
      {/* Header + Protocol Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="flex flex-col gap-2">
          <div className="inline-flex items-center gap-2 caption-3 landing-mono uppercase tracking-wider text-[#D4A359]">
            <ChartBar size={14} weight="bold" aria-hidden="true" />
            <span>Dual protocol empirical evaluation · 5 persisted models</span>
          </div>
          <h1 className="heading-3 text-[#FFFFFF]">
            ML model benchmark &amp; calibration lab
          </h1>
          <p className="body-5 text-[#A3A3A3] max-w-2xl">
            Comparing Standard Stratified 5 Fold CV against Leakage Free StratifiedGroup 5 Fold CV (grouped by the 100
            unique 20 trait base profiles discovered during the dataset audit).
          </p>
        </div>

        {/* Protocol Toggle */}
        <div className="inline-flex p-1 rounded-xl bg-[#131209] border border-[#313131] self-start lg:self-auto gap-1">
          <button
            type="button"
            onClick={() => setProtocol("unseen_patient_group_5fold")}
            className={`landing-focus landing-press px-3 py-2 rounded-lg button-xsm cursor-pointer ${
              isUnseen
                ? "bg-[#FFFFFF] text-[#000000]"
                : "text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#1F1F1F]"
            }`}
          >
            Protocol B: Unseen Group CV
          </button>
          <button
            type="button"
            onClick={() => setProtocol("standard_stratified_5fold")}
            className={`landing-focus landing-press px-3 py-2 rounded-lg button-xsm cursor-pointer ${
              !isUnseen
                ? "bg-[#FFFFFF] text-[#000000]"
                : "text-[#A3A3A3] hover:text-[#FFFFFF] hover:bg-[#1F1F1F]"
            }`}
          >
            Protocol A: Standard 5 Fold CV
          </button>
        </div>
      </div>

      {/* Dataset Audit Insight Banner */}
      <div className="rounded-2xl bg-[#131209]/82 backdrop-blur-sm border border-[#313131] p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#272727] border border-[#313131] text-[#D4A359] flex items-center justify-center shrink-0 mt-0.5">
            <ShieldWarning size={20} weight="bold" aria-hidden="true" />
          </div>
          <div>
            <h3 className="title-3 text-[#FFFFFF]">
              Dataset Audit Discovery: {data.dataset.total_rows.toLocaleString()} Rows ={" "}
              {data.dataset.unique_base_profiles} Unique Base Profiles × 12
            </h3>
            <p className="caption-2 text-[#A3A3A3] mt-1 max-w-3xl">
              Chi square independence tests confirm all <strong className="text-[#FFFFFF]">Core 20</strong> classical
              Prakriti traits are strongly predictive (p &lt; 10⁻²³, led by{" "}
              <strong className="text-[#FFFFFF]">Body Weight</strong> χ² = 889.2), while the{" "}
              <strong className="text-[#FFFFFF]">9 appended lifestyle traits</strong> have p &gt; 0.08 and are reserved
              for RAG Vikriti guidance. Only <strong className="text-[#FFFFFF]">4 unique base patients</strong> exist
              each for Pitta+Kapha and Vata+Kapha.
            </p>
          </div>
        </div>
        <span className="landing-mono caption-5 px-3 py-1.5 rounded-lg bg-[#181818] border border-[#D4A359]/45 text-[#D4A359] shrink-0">
          {isUnseen ? "100% Unseen Patients" : "Proposal Slide 12 Benchmark"}
        </span>
      </div>

      {/* Main Comparison Table */}
      <div className="rounded-2xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#313131] flex flex-wrap items-center justify-between gap-2 bg-[#131209]/70">
          <div className="flex items-center gap-2">
            <Medal size={16} weight="fill" className="text-[#D4A359]" aria-hidden="true" />
            <h2 className="title-3 text-[#FFFFFF]">
              Quantitative Performance Matrix ·{" "}
              {isUnseen ? "Leakage Free Unseen Patient Group 5 Fold CV" : "Standard Stratified 5 Fold CV"}
            </h2>
          </div>
          <span className="caption-5 text-[#A3A3A3]">
            Click any model row to inspect its Confusion Matrix &amp; Per Class F1
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse caption-4">
            <thead>
              <tr className="border-b border-[#313131] bg-[#131209]/60 landing-mono caption-5 uppercase tracking-wider text-[#A3A3A3]">
                <th className="py-3 px-4">Model</th>
                <th className="py-3 px-3 text-right">Accuracy</th>
                <th className="py-3 px-3 text-right">Macro F1</th>
                <th className="py-3 px-3 text-right">AUROC</th>
                <th className="py-3 px-3 text-right">Brier ↓</th>
                <th className="py-3 px-3 text-right">ECE ↓</th>
                <th className="py-3 px-3 text-right">Log Loss ↓</th>
                <th className="py-3 px-3 text-right">Size</th>
                <th className="py-3 px-4 text-right">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#313131]/70">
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
                    className={`cursor-pointer transition-colors duration-200 ${
                      isSelected
                        ? "bg-[#272727]/80"
                        : isWinner
                          ? "bg-[#131209]/70 hover:bg-[#1F1F1F]"
                          : "hover:bg-[#1F1F1F]/70"
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            isWinner ? "bg-[#D4A359]" : isSelected ? "bg-[#52B788]" : "bg-[#737373]"
                          }`}
                        />
                        <div>
                          <div className="title-4 text-[#FFFFFF] flex items-center gap-2">
                            <span>{MODEL_SHORT[key]}</span>
                            {isWinner && (
                              <span className="caption-5 landing-mono px-2 py-0.5 rounded bg-[#D4A359] text-[#000000] font-semibold">
                                #1 WINNER
                              </span>
                            )}
                          </div>
                          <div className="caption-5 text-[#A3A3A3]">{m.family}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right landing-mono font-semibold text-[#FFFFFF]">
                      {(met.accuracy * 100).toFixed(2)}%
                    </td>
                    <td className="py-3.5 px-3 text-right landing-mono font-semibold text-[#52B788]">
                      {met.macro_f1.toFixed(4)}
                    </td>
                    <td className="py-3.5 px-3 text-right landing-mono text-[#D4D4D4]">
                      {met.macro_auroc.toFixed(4)}
                    </td>
                    <td className="py-3.5 px-3 text-right landing-mono text-[#D4D4D4]">
                      {met.brier_score.toFixed(4)}
                    </td>
                    <td className="py-3.5 px-3 text-right landing-mono text-[#D4A359]">
                      {met.ece.toFixed(4)}
                    </td>
                    <td className="py-3.5 px-3 text-right landing-mono text-[#D4D4D4]">
                      {met.log_loss.toFixed(4)}
                    </td>
                    <td className="py-3.5 px-3 text-right landing-mono text-[#A3A3A3]">
                      {m.model_size_kb.toFixed(0)} KB
                    </td>
                    <td className="py-3.5 px-4 text-right landing-mono text-[#A3A3A3]">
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
        <div className="lg:col-span-5 min-w-0 rounded-2xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] p-6 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="caption-5 landing-mono uppercase tracking-wider text-[#D4A359]">
                6 class discrimination
              </span>
              <h3 className="heading-5 text-[#FFFFFF] mt-1">
                {MODEL_SHORT[selectedModel]}
              </h3>
            </div>
            <Cpu size={20} weight="bold" className="text-[#D4A359] shrink-0" aria-hidden="true" />
          </div>

          <div className="flex flex-col gap-3">
            {classes.map((cls) => {
              const f1 = activeMetrics?.per_class_f1?.[cls] ?? 0;
              const isRare = cls === "Pitta+Kapha" || cls === "Vata+Kapha";
              return (
                <div key={cls}>
                  <div className="flex items-center justify-between caption-4 mb-1">
                    <span className="text-[#FFFFFF] flex items-center gap-2">
                      <span>{cls.replace("+", " · ")}</span>
                      {isRare && (
                        <span className="caption-5 landing-mono uppercase px-2 py-0.5 rounded bg-[#131209] text-[#E07A5F] border border-[#E07A5F]/40">
                          Rare Dual (4%)
                        </span>
                      )}
                    </span>
                    <span className="landing-mono text-[#D4D4D4]">{(f1 * 100).toFixed(1)}% F1</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#272727] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left ${
                        f1 >= 0.75
                          ? "bg-[#52B788]"
                          : f1 >= 0.5
                            ? "bg-[#D4A359]"
                            : f1 > 0
                              ? "bg-[#E07A5F]"
                              : "bg-[#313131]"
                      }`}
                      style={{ transform: `scaleX(${Math.max(0.02, f1)})` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dual-Dosha Upgrade Comparison Callout */}
          <div className="p-4 rounded-xl bg-[#131209] border border-[#313131] flex flex-col gap-3">
            <div className="flex items-center gap-2 caption-3 text-[#FFFFFF]">
              <Sparkle size={14} weight="fill" className="text-[#D4A359]" aria-hidden="true" />
              <span>Dual dosha optimization gain (Unseen Group CV)</span>
            </div>
            <div className="grid grid-cols-2 gap-2 caption-5">
              <div className="bg-[#181818] rounded-lg p-3 border border-[#313131]">
                <div className="text-[#A3A3A3]">Pitta+Kapha Recall</div>
                <div className="landing-mono font-semibold text-[#52B788] mt-0.5">27.1% → 75.0%</div>
              </div>
              <div className="bg-[#181818] rounded-lg p-3 border border-[#313131]">
                <div className="text-[#A3A3A3]">Vata+Kapha Recall</div>
                <div className="landing-mono font-semibold text-[#52B788] mt-0.5">8.3% → 75.0%</div>
              </div>
              <div className="bg-[#181818] rounded-lg p-3 border border-[#313131]">
                <div className="text-[#A3A3A3]">Macro F1 Lift</div>
                <div className="landing-mono font-semibold text-[#FFFFFF] mt-0.5">0.568 → 0.751 (+32%)</div>
              </div>
              <div className="bg-[#181818] rounded-lg p-3 border border-[#313131]">
                <div className="text-[#A3A3A3]">Calibration ECE</div>
                <div className="landing-mono font-semibold text-[#D4A359] mt-0.5">0.093 → 0.064 (#1)</div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Confusion Matrix Heatmap */}
        <div className="lg:col-span-7 min-w-0 rounded-2xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="caption-5 landing-mono uppercase tracking-wider text-[#D4A359]">
                Out of fold confusion matrix (N = 1,200)
              </span>
              <h3 className="heading-5 text-[#FFFFFF] mt-1">
                True class (Rows) vs predicted class (Columns)
              </h3>
            </div>
            <span className="caption-4 landing-mono px-3 py-1 rounded-lg bg-[#131209] border border-[#313131] text-[#D4A359]">
              Acc: {((activeMetrics?.accuracy ?? 0) * 100).toFixed(1)}%
            </span>
          </div>

          {activeMetrics?.confusion_matrix && (
            <div className="overflow-x-auto">
              <table className="w-full text-center border-separate border-spacing-1 caption-5">
                <thead>
                  <tr>
                    <th className="p-2 text-left landing-mono text-[#A3A3A3]">True \ Pred</th>
                    {classes.map((c) => (
                      <th key={c} className="p-2 landing-mono text-[#D4D4D4]">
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
                        <td className="p-2 text-left text-[#FFFFFF] font-semibold whitespace-nowrap">
                          {classes[ri].replace("+", " · ")}
                        </td>
                        {row.map((val, ci) => {
                          const ratio = val / rowSum;
                          const isDiag = ri === ci;
                          const cellClass =
                            val === 0
                              ? "bg-[#1F1F1F]/60 text-[#737373]"
                              : isDiag
                                ? ratio > 0.75
                                  ? "bg-[#52B788] text-[#000000] font-semibold"
                                  : "bg-[#52B788]/35 text-[#FFFFFF] font-semibold border border-[#52B788]/50"
                                : ratio > 0.25
                                  ? "bg-[#E07A5F]/75 text-[#000000] font-semibold"
                                  : "bg-[#E07A5F]/20 text-[#E07A5F]";
                          return (
                            <td key={ci} className={`p-2 rounded-lg landing-mono ${cellClass}`}>
                              <div>{val}</div>
                              {val > 0 && (
                                <div className="text-[10px] opacity-80">{Math.round(ratio * 100)}%</div>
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
          <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-[#313131]">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 caption-3 text-[#FFFFFF]">
                <CheckCircle size={15} weight="fill" className="text-[#52B788]" aria-hidden="true" />
                <span>Top 5 core Prakriti predictors (χ²)</span>
              </div>
              <div className="flex flex-col gap-2">
                {data.dataset.top_5_chi2_features.map((f) => (
                  <div
                    key={f.feature}
                    className="flex items-center justify-between caption-4 bg-[#1F1F1F]/70 border border-[#313131] px-3 py-2 rounded-lg"
                  >
                    <span className="text-[#D4D4D4]">{f.feature}</span>
                    <span className="landing-mono text-[#52B788] font-semibold">χ² {f.chi2.toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 caption-3 text-[#A3A3A3]">
                <Warning size={15} weight="bold" className="text-[#D4A359]" aria-hidden="true" />
                <span>Lowest signal lifestyle traits (RAG only)</span>
              </div>
              <div className="flex flex-col gap-2">
                {data.dataset.bottom_5_chi2_features.map((f) => (
                  <div
                    key={f.feature}
                    className="flex items-center justify-between caption-4 bg-[#1F1F1F]/70 border border-[#313131] px-3 py-2 rounded-lg"
                  >
                    <span className="text-[#A3A3A3]">{f.feature}</span>
                    <span className="landing-mono text-[#737373]">p = {f.p_value.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Methodology Note */}
      <div className="rounded-2xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] p-5 flex items-start gap-3 caption-2 text-[#A3A3A3]">
        <Stack size={18} weight="bold" className="text-[#D4A359] shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong className="text-[#FFFFFF]">Design Science Rigor:</strong> Upgrading from the baseline 29 feature
          models to <strong className="text-[#FFFFFF]">DualDoshaBaggedMLP</strong> (Core 20 feature selection + 12 in
          fold Tridosha affinity and dual co activation terms + 5 seed L2 regularized MLP bagging + τ=0.5 prior
          adjustment) resolves majority class collapse into Vata+Pitta while maintaining{" "}
          <strong className="text-[#FFFFFF]">866 KB</strong> disk footprint and{" "}
          <strong className="text-[#FFFFFF]">&lt;10 ms</strong> inference latency.
        </p>
      </div>
    </div>
  );
}
