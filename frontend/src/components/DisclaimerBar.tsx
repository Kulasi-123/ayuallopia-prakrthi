"use client";

import { ShieldCheck, Scale } from "lucide-react";

export function DisclaimerBar() {
  return (
    <footer className="no-print border-t border-forest/10 bg-alabaster/75 backdrop-blur-sm mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-ink-muted">
        <div className="flex items-start gap-2.5 max-w-3xl">
          <ShieldCheck className="w-4 h-4 text-forest shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <span className="font-semibold text-forest">Clinical Decision-Support Boundary (LESP &amp; SLAMC):</span>{" "}
            AyuAllopia Prakrthi AI assists licensed Ayurvedic practitioners by providing calibrated constitutional
            probabilities and explainable trait attributions. It does <strong>not</strong> constitute an independent
            medical diagnosis or prescription.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-forest/8 text-forest font-medium border border-forest/15">
            <Scale className="w-3.5 h-3.5" />
            Zero-PII · PDPA 2022 &amp; UK GDPR
          </span>
          <span className="px-2.5 py-1 rounded-full bg-saffron-soft text-[#7E5510] font-medium border border-saffron/25">
            Class 1 Ethics · UN SDG 3 &amp; 10
          </span>
        </div>
      </div>
    </footer>
  );
}
