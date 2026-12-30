"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpenText,
  Brain,
  ChartBar,
  CheckCircle,
  ClockCounterClockwise,
  Compass,
  ShieldCheck,
  Sparkle,
  Stack,
} from "@phosphor-icons/react";
import { TridoshaMandala } from "./TridoshaMandala";
import type { AppView } from "./Header";

interface HeroLandingProps {
  onNavigate: (view: AppView) => void;
  onStartDemoPreset: (presetKey: string) => void;
}

const ARCH_LAYERS = [
  {
    num: "01",
    title: "Clinical Ingestion",
    sanskrit: "Trividha Pariksha",
    detail:
      "29 categorical traits across 5 clinical domains combining Core 20 anatomical predictors and 9 lifestyle Vikriti modifiers.",
    accent: "text-[#7C9CBF]",
  },
  {
    num: "02",
    title: "Dual Dosha ML Engine",
    sanskrit: "6 Class Tridosha",
    detail:
      "Upgraded 5 seed Bagged MLP with 12 Ayurvedic affinity features and prior adjusted decoding (80.0% unseen accuracy, 0.959 AUROC).",
    accent: "text-[#52B788]",
  },
  {
    num: "03",
    title: "Calibration & XAI",
    sanskrit: "Transparent Trust",
    detail:
      "Brier below 0.05 calibration, 0.064 ECE, confidence tiers, and Top 10 Marginal SHAP physiological feature attributions.",
    accent: "text-[#D4A359]",
  },
  {
    num: "04",
    title: "SLAMC + ICD 11 RAG",
    sanskrit: "Integrative Care",
    detail:
      "Deterministic TF IDF cosine retrieval synthesizing Ahara, Vihara, Aushadha, and Yoga cross mapped to WHO ICD 11.",
    accent: "text-[#E07A5F]",
  },
];

export function HeroLanding({ onNavigate, onStartDemoPreset }: HeroLandingProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col gap-12">
      {/* Main Hero Grid */}
      <section className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7 min-w-0 flex flex-col items-start gap-6"
        >
          <div className="inline-flex items-center gap-2 py-1 px-3 rounded-full bg-[#181818]/85 border border-[#313131]">
            <Sparkle size={14} weight="fill" className="text-[#D4A359]" aria-hidden="true" />
            <span className="caption-4 text-[#D4D4D4] landing-mono">
              BSc Hons Computer Science · 6COSC023W · Calibrated Ayurvedic AI
            </span>
          </div>

          <h1 className="landing-hero-title max-w-[680px]">
            <span className="hero-heading-gradient">Precision Prakriti &amp; Vikriti</span>{" "}
            <span className="text-[#D4A359]">Analysis</span>{" "}
            <span className="hero-heading-gradient">for Clinical Ayurveda</span>
          </h1>

          <p className="body-3 text-[#A3A3A3] max-w-[680px]">
            Standardize constitutional diagnosis across all{" "}
            <strong className="text-[#FFFFFF] font-semibold">6 pure &amp; dual dosha</strong> phenotypes using a
            calibrated neural domain ensemble, real time{" "}
            <strong className="text-[#FFFFFF] font-semibold">SHAP physiological explanations</strong>, longitudinal
            Vikriti tracking, and{" "}
            <strong className="text-[#FFFFFF] font-semibold">WHO ICD 11</strong> integrative care plans.
          </p>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate("assess")}
              className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] button-md cursor-pointer group"
            >
              <Compass size={16} weight="bold" className="text-[#000000]" aria-hidden="true" />
              <span>Start 5 step clinical assessment</span>
              <ArrowRight
                size={16}
                weight="bold"
                className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => onNavigate("lab")}
              className="landing-focus landing-press inline-flex items-center gap-2 py-2 px-3 rounded-lg bg-[#181818]/85 border border-[#313131] text-[#FFFFFF] hover:bg-[#272727] button-md cursor-pointer"
            >
              <ChartBar size={16} weight="bold" className="text-[#D4A359]" aria-hidden="true" />
              <span>Explore ML benchmark lab</span>
            </button>
          </div>

          {/* Quick Viva Demo Triggers */}
          <div className="pt-2 flex flex-col gap-3 w-full">
            <p className="caption-5 landing-mono uppercase tracking-wider text-[#A3A3A3]">
              Instant viva clinical case previews
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { key: "Vata+Pitta", label: "Vata Pitta (Dual)", dot: "bg-[#7C9CBF]" },
                { key: "Pitta+Kapha", label: "Pitta Kapha (Rare Dual)", dot: "bg-[#D4A359]" },
                { key: "Vata+Kapha", label: "Vata Kapha (Rare Dual)", dot: "bg-[#52B788]" },
                { key: "Kapha", label: "Pure Kapha", dot: "bg-[#FFFFFF]" },
              ].map((demo) => (
                <button
                  key={demo.key}
                  type="button"
                  onClick={() => onStartDemoPreset(demo.key)}
                  className="landing-focus landing-press inline-flex items-center gap-2 py-1 px-3 rounded-lg caption-4 bg-[#181818]/80 backdrop-blur-sm border border-[#313131] hover:border-[#D4A359] hover:bg-[#1F1F1F] text-[#D4D4D4] hover:text-[#FFFFFF] cursor-pointer"
                >
                  <span className={`w-2 h-2 rounded-full ${demo.dot}`} aria-hidden="true" />
                  <span>{demo.label}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Right Interactive Obsidian Tridosha Mandala Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 min-w-0"
        >
          <div className="rounded-3xl bg-[#131209]/80 backdrop-blur-sm border border-[#313131] p-6 flex flex-col items-center relative overflow-hidden">
            <div className="w-full flex items-center justify-between gap-2 mb-2">
              <span className="caption-3 landing-mono uppercase tracking-wider text-[#D4A359]">
                Tridosha compass
              </span>
              <span className="py-0.5 px-2 rounded bg-[#181818] border border-[#313131] text-[#D4D4D4] caption-5 landing-mono">
                6 class dual dosha
              </span>
            </div>

            <TridoshaMandala
              vata={44.2}
              pitta={38.6}
              kapha={17.2}
              size={280}
              centerLabel="Vata Pitta Equilibrium"
              subLabel="Dual dosha represents >60% of real clinical cohorts"
            />

            {/* Research Headline Metrics Strip */}
            <div className="w-full grid grid-cols-3 gap-2 mt-6 pt-4 border-t border-[#313131]">
              <div className="text-center">
                <div className="title-2 landing-mono text-[#FFFFFF]">80.0%</div>
                <div className="caption-5 text-[#A3A3A3] mt-0.5">
                  Unseen Acc
                  <br />
                  (99.5% Std CV)
                </div>
              </div>
              <div className="text-center border-x border-[#313131]">
                <div className="title-2 landing-mono text-[#D4A359]">0.959</div>
                <div className="caption-5 text-[#A3A3A3] mt-0.5">
                  Macro AUROC
                  <br />
                  (0.064 ECE)
                </div>
              </div>
              <div className="text-center">
                <div className="title-2 landing-mono text-[#52B788]">75%</div>
                <div className="caption-5 text-[#A3A3A3] mt-0.5">
                  Rare Dual Recall
                  <br />
                  (P+K &amp; V+K)
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 4-Layer Architecture Strip */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 caption-3 landing-mono uppercase tracking-wider text-[#D4A359]">
              <Stack size={15} weight="bold" aria-hidden="true" />
              <span>4 layer clinical AI architecture</span>
            </div>
            <h2 className="heading-4 text-[#FFFFFF]">
              Closing all four evidenced literature gaps
            </h2>
          </div>
          <p className="caption-2 text-[#A3A3A3] max-w-md">
            Trained and audited on 1,200 clinical records (100 unique 20 trait base profiles × 12) across 29 features
            with leakage free Group CV.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ARCH_LAYERS.map((layer, idx) => (
            <motion.div
              key={layer.num}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + idx * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] hover:border-[#D4A359]/60 p-6 flex flex-col justify-between gap-4 transition-colors duration-300"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="caption-5 landing-mono px-2 py-0.5 rounded bg-[#1F1F1F] border border-[#313131] text-[#D4D4D4]">
                    LAYER {layer.num}
                  </span>
                  <span className={`caption-4 landing-mono ${layer.accent}`}>
                    {layer.sanskrit}
                  </span>
                </div>
                <h3 className="title-3 text-[#FFFFFF]">{layer.title}</h3>
                <p className="caption-2 text-[#A3A3A3]">{layer.detail}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Quick Feature Portals */}
      <section className="grid md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate("lab")}
          className="landing-focus landing-press rounded-2xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] hover:border-[#D4A359]/60 p-6 text-left group cursor-pointer flex flex-col gap-3"
        >
          <div className="w-10 h-10 rounded-lg bg-[#272727] border border-[#313131] text-[#D4A359] flex items-center justify-center group-hover:bg-[#D4A359] group-hover:text-[#000000] transition-colors duration-300">
            <Brain size={20} weight="bold" aria-hidden="true" />
          </div>
          <h3 className="title-3 text-[#FFFFFF] flex items-center justify-between gap-2">
            <span>5 model benchmark lab</span>
            <ArrowRight
              size={16}
              weight="bold"
              className="text-[#A3A3A3] group-hover:text-[#FFFFFF] group-hover:translate-x-1 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              aria-hidden="true"
            />
          </h3>
          <p className="caption-2 text-[#A3A3A3]">
            Compare Standard 5 Fold CV vs Leakage Free Group CV, confusion matrices, and the Dual Dosha MLP
            breakthrough.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("rag")}
          className="landing-focus landing-press rounded-2xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] hover:border-[#52B788]/60 p-6 text-left group cursor-pointer flex flex-col gap-3"
        >
          <div className="w-10 h-10 rounded-lg bg-[#272727] border border-[#313131] text-[#52B788] flex items-center justify-center group-hover:bg-[#52B788] group-hover:text-[#000000] transition-colors duration-300">
            <BookOpenText size={20} weight="bold" aria-hidden="true" />
          </div>
          <h3 className="title-3 text-[#FFFFFF] flex items-center justify-between gap-2">
            <span>Ayurvedic ICD 11 RAG</span>
            <ArrowRight
              size={16}
              weight="bold"
              className="text-[#A3A3A3] group-hover:text-[#FFFFFF] group-hover:translate-x-1 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              aria-hidden="true"
            />
          </h3>
          <p className="caption-2 text-[#A3A3A3]">
            Query curated SLAMC &amp; Charaka Samhita mappings to Western medical specialties with zero hallucination.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("history")}
          className="landing-focus landing-press rounded-2xl bg-[#181818]/78 backdrop-blur-sm border border-[#313131] hover:border-[#7C9CBF]/60 p-6 text-left group cursor-pointer flex flex-col gap-3"
        >
          <div className="w-10 h-10 rounded-lg bg-[#272727] border border-[#313131] text-[#7C9CBF] flex items-center justify-center group-hover:bg-[#7C9CBF] group-hover:text-[#000000] transition-colors duration-300">
            <ClockCounterClockwise size={20} weight="bold" aria-hidden="true" />
          </div>
          <h3 className="title-3 text-[#FFFFFF] flex items-center justify-between gap-2">
            <span>Longitudinal Vikriti tracker</span>
            <ArrowRight
              size={16}
              weight="bold"
              className="text-[#A3A3A3] group-hover:text-[#FFFFFF] group-hover:translate-x-1 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              aria-hidden="true"
            />
          </h3>
          <p className="caption-2 text-[#A3A3A3]">
            Track transient doshic shifts across sequential consultations using anonymous patient codes and practitioner
            sign offs.
          </p>
        </button>
      </section>

      {/* Responsible AI & Ethics Callout */}
      <section className="rounded-3xl bg-[#131209]/82 backdrop-blur-sm border border-[#313131] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col gap-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 caption-3 landing-mono uppercase tracking-wider text-[#D4A359]">
            <ShieldCheck size={16} weight="bold" aria-hidden="true" />
            <span>Doctor first responsible AI governance (LESP)</span>
          </div>
          <h3 className="heading-5 text-[#FFFFFF]">
            Built to prevent automation bias and preserve clinical oversight
          </h3>
          <p className="body-6 text-[#A3A3A3]">
            Every prediction displays calibrated confidence tiers, 5 model consensus agreement, Top 10 physiological
            drivers, and a dedicated Practitioner Verification workflow aligned with Sri Lanka PDPA No. 9 of 2022, UK
            GDPR, and SLAMC guidelines.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 shrink-0">
          {[
            "Zero PII (Anonymous Patient Codes)",
            "Sub 10ms Local Neural Inference (Green AI)",
            "Human in the Loop Clinical Sign Off",
          ].map((item) => (
            <div key={item} className="flex items-center gap-2 caption-4 text-[#D4D4D4]">
              <CheckCircle size={16} weight="fill" className="text-[#52B788] shrink-0" aria-hidden="true" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
