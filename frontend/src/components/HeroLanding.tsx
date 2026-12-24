"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Brain,
  Compass,
  Sparkles,
  BookOpen,
  Layers,
  CheckCircle2,
  BarChart3,
  History,
  ShieldCheck,
} from "lucide-react";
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
    detail: "29 categorical traits across 5 clinical domains — Core 20 anatomical predictors + 9 lifestyle Vikriti modifiers.",
    accent: "text-[#4A689A]",
  },
  {
    num: "02",
    title: "Dual-Dosha ML Engine",
    sanskrit: "6-Class Tridosha",
    detail: "Upgraded 5-Seed Bagged MLP with 12 Ayurvedic affinity features & prior-adjusted decoding (80.0% unseen Acc, 0.959 AUROC).",
    accent: "text-forest",
  },
  {
    num: "03",
    title: "Calibration & XAI",
    sanskrit: "Transparent Trust",
    detail: "Brier < 0.05 calibration, ECE 0.064, confidence tiers, and Top-10 Marginal SHAP physiological feature attributions.",
    accent: "text-saffron",
  },
  {
    num: "04",
    title: "SLAMC + ICD-11 RAG",
    sanskrit: "Integrative Care",
    detail: "Deterministic TF-IDF cosine retrieval synthesizing Ahara, Vihara, Aushadha & Yoga cross-mapped to WHO ICD-11.",
    accent: "text-pitta",
  },
];

export function HeroLanding({ onNavigate, onStartDemoPreset }: HeroLandingProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Main Hero Grid */}
      <section className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-7 min-w-0 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-saffron-soft/90 border border-saffron/30 text-xs font-medium text-[#7E5510]">
            <Sparkles className="w-3.5 h-3.5 text-saffron" />
            <span>BSc (Hons) Computer Science · 6COSC023W · Calibrated Ayurvedic AI</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold text-forest leading-[1.08] tracking-tight">
            Precision{" "}
            <span className="italic text-[#B57B1E]">Prakriti &amp; Vikriti</span>{" "}
            Analysis for Clinical Ayurveda
          </h1>

          <p className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-2xl">
            Standardize constitutional diagnosis across all <strong>6 pure &amp; dual-dosha</strong>{" "}
            phenotypes using a calibrated neural-domain ensemble, real-time{" "}
            <strong>SHAP physiological explanations</strong>, longitudinal Vikriti tracking, and{" "}
            <strong>WHO ICD-11</strong> integrative care plans.
          </p>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => onNavigate("assess")}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-forest text-parchment font-semibold text-sm shadow-md hover:bg-forest-deep transition-all cursor-pointer group"
            >
              <Compass className="w-4 h-4 text-saffron" />
              <span>Start 5-Step Clinical Assessment</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <button
              onClick={() => onNavigate("lab")}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-parchment border border-forest/20 text-forest font-semibold text-sm hover:bg-alabaster transition-colors cursor-pointer"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Explore ML Benchmark Lab</span>
            </button>
          </div>

          {/* Quick Viva Demo Triggers */}
          <div className="pt-2">
            <p className="text-[11px] font-mono uppercase tracking-wider text-ink-muted mb-2.5">
              Instant Viva Clinical Case Previews:
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { key: "Vata+Pitta", label: "Vata–Pitta (Dual)", dot: "bg-vata" },
                { key: "Pitta+Kapha", label: "Pitta–Kapha (Rare Dual)", dot: "bg-pitta" },
                { key: "Vata+Kapha", label: "Vata–Kapha (Rare Dual)", dot: "bg-kapha" },
                { key: "Kapha", label: "Pure Kapha", dot: "bg-forest" },
              ].map((demo) => (
                <button
                  key={demo.key}
                  onClick={() => onStartDemoPreset(demo.key)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-white/80 border border-forest/12 hover:border-saffron/50 hover:bg-saffron-soft/40 text-ink transition-all cursor-pointer"
                >
                  <span className={`w-2 h-2 rounded-full ${demo.dot}`} />
                  <span>{demo.label}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Right Interactive Botanical Mandala Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="lg:col-span-5 min-w-0"
        >
          <div className="atelier-card-warm rounded-3xl p-6 sm:p-7 flex flex-col items-center relative overflow-hidden">
            <div className="w-full flex items-center justify-between text-xs mb-2">
              <span className="font-mono uppercase tracking-widest text-[#8E6114] font-semibold">
                Tridosha Compass
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-forest/10 text-forest font-mono text-[11px]">
                6-Class Dual-Dosha
              </span>
            </div>

            <TridoshaMandala
              vata={44.2}
              pitta={38.6}
              kapha={17.2}
              size={280}
              centerLabel="Vata–Pitta Equilibrium"
              subLabel="Dual-Dosha represents >60% of real clinical cohorts"
            />

            {/* Research Headline Metrics Strip */}
            <div className="w-full grid grid-cols-3 gap-2.5 mt-5 pt-5 border-t border-saffron/20">
              <div className="text-center">
                <div className="font-mono text-lg font-bold text-forest">80.0%</div>
                <div className="text-[10px] text-ink-muted leading-tight mt-0.5">Unseen Acc<br />(99.5% Std CV)</div>
              </div>
              <div className="text-center border-x border-saffron/20">
                <div className="font-mono text-lg font-bold text-[#B57B1E]">0.959</div>
                <div className="text-[10px] text-ink-muted leading-tight mt-0.5">Macro AUROC<br />(0.064 ECE)</div>
              </div>
              <div className="text-center">
                <div className="font-mono text-lg font-bold text-kapha">75%</div>
                <div className="text-[10px] text-ink-muted leading-tight mt-0.5">Rare Dual Recall<br />(P+K &amp; V+K)</div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 4-Layer Architecture Strip (Proposal Slide 9) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-saffron font-semibold">
              <Layers className="w-3.5 h-3.5" />
              <span>4-Layer Clinical AI Architecture</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest mt-1">
              Closing All Four Evidenced Literature Gaps
            </h2>
          </div>
          <p className="text-xs text-ink-muted max-w-md">
            Trained &amp; audited on 1,200 clinical records (100 unique 20-trait base profiles × 12) across 29 features with leakage-free Group CV.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ARCH_LAYERS.map((layer, idx) => (
            <motion.div
              key={layer.num}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.06 }}
              className="atelier-card rounded-2xl p-5 flex flex-col justify-between hover:border-saffron/40 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-alabaster text-ink-muted">
                    LAYER {layer.num}
                  </span>
                  <span className={`font-serif italic text-sm font-medium ${layer.accent}`}>
                    {layer.sanskrit}
                  </span>
                </div>
                <h3 className="font-semibold text-base text-forest mb-1.5">{layer.title}</h3>
                <p className="text-xs text-ink-muted leading-relaxed">{layer.detail}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Quick Feature Portals */}
      <section className="grid md:grid-cols-3 gap-4">
        <button
          onClick={() => onNavigate("lab")}
          className="atelier-card rounded-2xl p-5 text-left hover:border-forest/30 transition-all group cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-forest/10 text-forest flex items-center justify-center mb-3 group-hover:bg-forest group-hover:text-parchment transition-colors">
            <Brain className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-forest flex items-center justify-between">
            <span>5-Model Benchmark Lab</span>
            <ArrowRight className="w-4 h-4 text-ink-muted group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
            Compare Standard 5-Fold CV vs Leakage-Free Group CV, confusion matrices, and the Dual-Dosha MLP breakthrough.
          </p>
        </button>

        <button
          onClick={() => onNavigate("rag")}
          className="atelier-card rounded-2xl p-5 text-left hover:border-forest/30 transition-all group cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-pitta/10 text-pitta flex items-center justify-center mb-3 group-hover:bg-pitta group-hover:text-white transition-colors">
            <BookOpen className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-forest flex items-center justify-between">
            <span>Ayurvedic–ICD-11 RAG</span>
            <ArrowRight className="w-4 h-4 text-ink-muted group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
            Query curated SLAMC &amp; Charaka Samhita mappings to Western medical specialties with zero hallucination.
          </p>
        </button>

        <button
          onClick={() => onNavigate("history")}
          className="atelier-card rounded-2xl p-5 text-left hover:border-forest/30 transition-all group cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-saffron-soft text-[#8E6114] flex items-center justify-center mb-3 group-hover:bg-saffron group-hover:text-white transition-colors">
            <History className="w-5 h-5" />
          </div>
          <h3 className="font-semibold text-forest flex items-center justify-between">
            <span>Longitudinal Vikriti Tracker</span>
            <ArrowRight className="w-4 h-4 text-ink-muted group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">
            Track transient doshic shifts across sequential consultations using Zero-PII anonymous codes &amp; practitioner sign-offs.
          </p>
        </button>
      </section>

      {/* Responsible AI & Ethics Callout */}
      <section className="rounded-2xl bg-forest text-parchment p-6 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-saffron">
            <ShieldCheck className="w-4 h-4" />
            <span>Doctor-First Responsible AI Governance (LESP)</span>
          </div>
          <h3 className="font-serif text-2xl font-semibold">
            Built to Prevent Automation Bias &amp; Preserve Clinical Oversight
          </h3>
          <p className="text-xs sm:text-sm text-parchment/80 leading-relaxed">
            Every prediction displays calibrated confidence tiers, 5-model consensus agreement, Top-10 physiological
            drivers, and a dedicated Practitioner Verification workflow — aligned with Sri Lanka PDPA No. 9 of 2022,
            UK GDPR, and SLAMC guidelines.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 text-xs shrink-0">
          {[
            "Zero PII (Anonymous Patient Codes)",
            "Sub-10ms Local Neural Inference (Green AI)",
            "Human-in-the-Loop Clinical Sign-Off",
          ].map((item) => (
            <div key={item} className="flex items-center gap-2 text-parchment/90">
              <CheckCircle2 className="w-4 h-4 text-saffron shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
