"use client";

import { useEffect, useRef, useState } from "react";
import { Leaf, Pause, Play, Sparkle } from "@phosphor-icons/react";

interface LivingMediaFrameProps {
  src: string;
  alt: string;
  eyebrow: string;
  caption: string;
  variant?: "a" | "b";
  aspectClass?: string;
}

/**
 * Editorial moving photograph frame:
 * Combines GPU composited Ken Burns drift with a rAF throttled scroll parallax shift
 * using only transform and opacity, respecting prefers-reduced-motion.
 */
export function LivingMediaFrame({
  src,
  alt,
  eyebrow,
  caption,
  variant = "a",
  aspectClass = "aspect-[16/9]",
}: LivingMediaFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let rafId: number | null = null;

    const updateParallax = () => {
      rafId = null;
      const el = frameRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight || 800;
      const centerProgress = (rect.top + rect.height / 2 - viewportH / 2) / viewportH;
      const clamped = Math.max(-1, Math.min(1, centerProgress));
      const nextY = Math.round(clamped * 18);
      setParallaxY((prev) => (prev === nextY ? prev : nextY));
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <figure
      ref={frameRef}
      className="group rounded-3xl bg-[#181818] border border-[#313131] p-3 flex flex-col gap-3"
    >
      {/* Nested radius: outer 24px - 12px padding = 12px (rounded-xl) */}
      <div className={`relative w-full ${aspectClass} rounded-xl overflow-hidden bg-[#131209] border border-[#313131]`}>
        <div
          className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translate3d(0, ${parallaxY}px, 0) scale(1.06)` }}
        >
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            className={`w-full h-full object-cover ${variant === "a" ? "ken-burns-a" : "ken-burns-b"}`}
          />
        </div>

        <div className="absolute top-3 left-3 inline-flex items-center gap-2 py-1 px-3 rounded-lg bg-[#181818]/90 backdrop-blur-md border border-[#313131] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5">
          <Leaf size={14} weight="fill" className="text-[#52B788]" aria-hidden="true" />
          <span className="caption-3 text-[#FFFFFF] landing-mono">{eyebrow}</span>
        </div>
      </div>

      <figcaption className="px-2 pb-1 flex items-center justify-between gap-4">
        <span className="caption-2 text-[#A3A3A3]">{caption}</span>
        <span className="caption-5 text-[#D4A359] landing-mono shrink-0">Ayurvedic plate</span>
      </figcaption>
    </figure>
  );
}

interface HeroReelSlide {
  id: string;
  src: string;
  alt: string;
  label: string;
  note: string;
}

const HERO_REEL_SLIDES: HeroReelSlide[] = [
  {
    id: "apothecary",
    src: "/images/modern-ayurveda/06-29-lakshana-botanical-evidence.svg",
    alt: "Modernized Ayurveda diagnostic matrix displaying 20 anatomical specimen wells and 9 lifestyle modifier facets projecting luminous optical threads into a triple-frond emerald botanical crown on dark obsidian",
    label: "Classical Materia Medica",
    note: "29 Lakshana traits grounded in botanical evidence",
  },
  {
    id: "tridosha",
    src: "/images/modern-ayurveda/07-pure-dual-dosha-equilibrium.svg",
    alt: "Hexagonal sacred lotus mandala suspending three pure dosha glass orbs in slate blue, saffron gold, and emerald alternating with three dual-tone orbiting spheres around an equilibrium core",
    label: "Tridosha harmony",
    note: "Pure and dual dosha equilibrium across six clinical classes",
  },
  {
    id: "laboratory",
    src: "/images/modern-ayurveda/08-brier-calibration-shap-clarity.svg",
    alt: "Backlit emerald botanical leaf feeding optical light through a glass-box crystal prism into a calibrated diagonal Brier reliability curve paired with ten diverging Marginal SHAP glass attribution bars",
    label: "Calibrated clinical lab",
    note: "0.0498 Brier calibration paired with Marginal SHAP clarity",
  },
];

/**
 * Crossfading living photographic showcase for the Hero section.
 * Uses opacity and subtle transform transitions only on the base curve.
 */
export function HeroEditorialReel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_REEL_SLIDES.length);
    }, 5500);

    return () => window.clearInterval(timer);
  }, [paused]);

  const activeSlide = HERO_REEL_SLIDES[activeIndex];

  return (
    <div className="rounded-2xl bg-[#181818]/90 backdrop-blur-sm border border-[#313131] p-2 flex flex-col gap-2">
      {/* Nested radius: 16px - 8px = 8px (rounded-lg) */}
      <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden bg-[#131209] border border-[#313131]">
        {HERO_REEL_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              className="absolute inset-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: isCurrent ? 1 : 0,
                transform: isCurrent ? "scale(1)" : "scale(1.05)",
                pointerEvents: isCurrent ? "auto" : "none",
              }}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                className={`w-full h-full object-cover ${idx % 2 === 0 ? "ken-burns-a" : "ken-burns-b"}`}
              />
            </div>
          );
        })}

        <div className="absolute top-2 left-2 inline-flex items-center gap-2 py-1 px-2 rounded-md bg-[#181818]/90 backdrop-blur-md border border-[#313131]">
          <Sparkle size={12} weight="fill" className="text-[#D4A359]" aria-hidden="true" />
          <span className="caption-4 text-[#FFFFFF]">{activeSlide.label}</span>
        </div>

        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-label={paused ? "Resume editorial motion reel" : "Pause editorial motion reel"}
          className="landing-focus landing-press absolute top-2 right-2 inline-flex items-center justify-center w-8 h-8 rounded-md bg-[#181818]/90 backdrop-blur-md border border-[#313131] text-[#D4D4D4] hover:text-[#FFFFFF] cursor-pointer"
        >
          {paused ? (
            <Play size={12} weight="fill" aria-hidden="true" />
          ) : (
            <Pause size={12} weight="fill" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Controls & caption bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-1">
        <p className="caption-4 text-[#D4D4D4]">{activeSlide.note}</p>
        <div className="flex items-center gap-1" role="tablist" aria-label="Choose editorial visual">
          {HERO_REEL_SLIDES.map((slide, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`View ${slide.label}`}
                onClick={() => setActiveIndex(idx)}
                className={`landing-focus landing-press py-1 px-2 rounded-md caption-5 cursor-pointer ${
                  isCurrent
                    ? "bg-[#FFFFFF] text-[#000000]"
                    : "bg-[#272727] text-[#A3A3A3] hover:text-[#FFFFFF]"
                }`}
              >
                0{idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const KINETIC_PLATES = [
  {
    src: "/images/modern-ayurveda/01-shareera-lakshana.svg",
    alt: "Vitruvian anatomical silhouette mapping twenty luminous Shareera Lakshana constitutional nodes with radial Nadi pulse rings, optical scan beam, and Tulsi botanicals on dark obsidian",
    title: "Shareera Lakshana",
    meta: "20 anatomical predictors",
  },
  {
    src: "/images/modern-ayurveda/02-tridosha-synthesis.svg",
    alt: "Three luminous glass elemental orbs representing Vata air waves, Pitta solar radiance, and Kapha botanical geometry converging into a central faceted glass synthesis prism",
    title: "Tridosha synthesis",
    meta: "6 pure and dual classes",
  },
  {
    src: "/images/modern-ayurveda/05-slamc-materia-medica.svg",
    alt: "Classical Sri Lankan palm-leaf Ola manuscript plates bound in brass at the center of a fiber-optic botanical knowledge graph linking six glass specimen dishes",
    title: "SLAMC Materia Medica",
    meta: "Deterministic care plans",
  },
  {
    src: "/images/modern-ayurveda/11-practitioner-workflow.svg",
    alt: "Three-stage luminous clinical workflow moving from a five-domain Trividha Pariksha intake dial through a vibrant five-ring consensus core to an emerald-and-gold clinician sign-off shield",
    title: "Trividha Pariksha",
    meta: "Structured five step intake",
  },
  {
    src: "/images/modern-ayurveda/04-calibrated-benchmarks.svg",
    alt: "Five aligned borosilicate laboratory flasks with brass collars and luminous botanical extracts intersected by an optical calibration laser beam before a glowing Macro AUROC curve",
    title: "Calibrated benchmarks",
    meta: "0.9593 Macro AUROC",
  },
  {
    src: "/images/modern-ayurveda/03-vikriti-continuity.svg",
    alt: "Longitudinal Tridosha trajectory waves stabilizing above a hammered-bronze vessel, glass pipette droplet, concentric glowing ripples, and a dewy medicinal leaf",
    title: "Vikriti continuity",
    meta: "Zero PII return tracking",
  },
];

/**
 * Continuous moving Ayurvedic editorial gallery strip.
 * Pauses on hover/focus and renders cleanly under prefers-reduced-motion.
 */
export function BotanicalKineticStrip() {
  const repeated = [...KINETIC_PLATES, ...KINETIC_PLATES];

  return (
    <section
      aria-label="Ayurvedic visual monograph strip"
      className="w-full max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <p className="caption-3 text-[#D4A359] landing-mono">Ayurvedic visual monograph</p>
        <p className="caption-5 text-[#A3A3A3]">Hover any frame to pause motion</p>
      </div>

      <div className="kinetic-strip-viewport w-full overflow-hidden rounded-2xl">
        <div className="kinetic-strip-track gap-4">
          {repeated.map((plate, index) => (
            <article
              key={`${plate.title}-${index}`}
              aria-hidden={index >= KINETIC_PLATES.length}
              className="w-72 sm:w-80 shrink-0 rounded-2xl bg-[#181818]/90 backdrop-blur-sm border border-[#313131] p-2 flex flex-col gap-3"
            >
              {/* Nested radius: 16px - 8px = 8px (rounded-lg) */}
              <div className="w-full aspect-[16/10] rounded-lg overflow-hidden bg-[#131209] border border-[#313131]">
                <img
                  src={plate.src}
                  alt={plate.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105"
                />
              </div>
              <div className="px-2 pb-2 flex items-center justify-between gap-2">
                <span className="title-4 text-[#FFFFFF]">{plate.title}</span>
                <span className="caption-5 text-[#A3A3A3] landing-mono">{plate.meta}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Kinetic sacred geometry Tridosha orbital visual (pure SVG transform & opacity only).
 */
export function TridoshaOrbitVisual() {
  return (
    <div
      className="rounded-3xl bg-[#181818] border border-[#313131] p-6 flex flex-col items-center justify-center gap-4"
      aria-label="Animated Tridosha orbital geometry showing Vata, Pitta, and Kapha balance"
    >
      <svg viewBox="0 0 280 280" className="w-full max-w-[260px] h-auto" role="img" aria-hidden="true">
        <g className="orbit-cw">
          <circle
            cx="140"
            cy="140"
            r="116"
            fill="none"
            stroke="#313131"
            strokeWidth="1.2"
            strokeDasharray="4 6"
          />
          <circle cx="140" cy="24" r="5" fill="#7C9CBF" />
          <circle cx="240" cy="198" r="5" fill="#D4A359" />
          <circle cx="40" cy="198" r="5" fill="#52B788" />
        </g>

        <g className="orbit-ccw">
          <circle cx="140" cy="140" r="84" fill="none" stroke="#313131" strokeWidth="1" />
          <polygon
            points="140,56 213,182 67,182"
            fill="none"
            stroke="#D4A359"
            strokeOpacity="0.6"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </g>

        <g className="breath-node">
          <circle cx="140" cy="140" r="44" fill="#1F1F1F" stroke="#313131" strokeWidth="1.2" />
          <circle cx="140" cy="140" r="14" fill="#D4A359" fillOpacity="0.25" />
          <circle cx="140" cy="140" r="5" fill="#FFFFFF" />
        </g>
      </svg>

      <div className="grid grid-cols-3 gap-2 w-full">
        {[
          { name: "Vata", role: "Air ether", color: "#7C9CBF" },
          { name: "Pitta", role: "Fire water", color: "#D4A359" },
          { name: "Kapha", role: "Earth water", color: "#52B788" },
        ].map((item) => (
          <div
            key={item.name}
            className="rounded-lg bg-[#1F1F1F] border border-[#313131] p-2 flex flex-col items-center text-center gap-1"
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="title-5 text-[#FFFFFF]">{item.name}</span>
            <span className="caption-5 text-[#A3A3A3]">{item.role}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
