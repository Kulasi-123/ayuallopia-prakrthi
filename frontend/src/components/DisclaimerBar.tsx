"use client";

import { Scales, ShieldCheck } from "@phosphor-icons/react";

export function DisclaimerBar() {
  return (
    <footer className="no-print border-t border-[#313131] bg-[#000000]/80 backdrop-blur-sm mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3 max-w-3xl">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#181818] border border-[#313131] text-[#52B788] shrink-0">
            <ShieldCheck size={16} weight="bold" aria-hidden="true" />
          </span>
          <p className="caption-2 text-[#A3A3A3]">
            <span className="text-[#FFFFFF] font-semibold">Clinical Decision Support Boundary (LESP &amp; SLAMC):</span>{" "}
            AyuAllopia Prakrthi AI assists licensed Ayurvedic practitioners by providing calibrated constitutional
            probabilities and explainable trait attributions. It does <strong className="text-[#FFFFFF]">not</strong>{" "}
            constitute an independent medical diagnosis or prescription.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-2 py-1 px-3 rounded-lg bg-[#181818] text-[#D4D4D4] caption-4 border border-[#313131]">
            <Scales size={14} weight="bold" className="text-[#52B788]" aria-hidden="true" />
            <span>Zero PII · PDPA 2022 &amp; UK GDPR</span>
          </span>
          <span className="py-1 px-3 rounded-lg bg-[#131209] text-[#D4A359] caption-4 landing-mono border border-[#313131]">
            Class 1 Ethics · UN SDG 3 &amp; 10
          </span>
        </div>
      </div>
    </footer>
  );
}
